import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import pool from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required" },
        { status: 400 }
      );
    }

    // Check if user exists
    const [rows] = await pool.execute(
      "SELECT id, name, email, role, password FROM users WHERE email = ?",
      [email]
    );

    const users = Array.isArray(rows) ? rows : [];
    if (users.length === 0) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    const user = users[0] as {
      id: number;
      name: string;
      email: string;
      role: string;
      password: string;
    };

    // Plain text password comparison (for development only)
    if (password !== user.password) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Create session
    const sessionId = await createSession(user.id);
    if (!sessionId) {
      return NextResponse.json(
        { success: false, message: "Session creation failed" },
        { status: 500 }
      );
    }

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set("session_id", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    // Exclude password from returned user data
    const { password: _, ...safeUser } = user;

    return NextResponse.json({
      success: true,
      message: "Login successful",
      user: {
        ...safeUser,
        id: String(safeUser.id)
      },
      // Include redirect URL for frontend
      redirectUrl: user.role === "admin" ? "/admin" : "/dashboard"
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}