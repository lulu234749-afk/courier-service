import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import pool from "@/lib/db";
import { createSession } from "@/lib/auth";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

/**
 * POST /api/auth/signup
 * Request: { name, email, password }
 * Success: { success: true, user: user_data, redirectUrl: "/en/dashboard" }
 * Failure: { success: false, message: "Error message" }
 */
export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json();

    // ✅ Validate input fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

    // ✅ Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
        { status: 400 }
      );
    }

    // ✅ Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // ✅ Check if user already exists
    const [existingUsers] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (Array.isArray(existingUsers) && existingUsers.length > 0) {
      return NextResponse.json(
        { success: false, message: "Email already exists" },
        { status: 400 }
      );
    }

    // ✅ Insert user with plain-text password (for development use only)
    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim().toLowerCase(), password, "customer"]
    );

    const userId = result.insertId;

    // ✅ Create session for the new user
    const sessionId = await createSession(userId);
    if (!sessionId) {
      return NextResponse.json(
        { success: false, message: "Session creation failed" },
        { status: 500 }
      );
    }

    // ✅ Set the session cookie
    const cookieStore = await cookies();
    cookieStore.set("session_id", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    // ✅ Get user data for response (excluding password)
    const user = {
      id: userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: "customer",
    };

    // ✅ FIXED: Added locale prefix to redirect URL
    return NextResponse.json(
      {
        success: true,
        message: "Signup successful",
        user,
        redirectUrl: "/en/dashboard", // ✅ Now includes locale prefix
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error during signup",
        error: (error as Error).message,
      },
      { status: 500 }
    );
  }
}