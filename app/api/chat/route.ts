import { type NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

/**
 * GET messages for an order
 */
export async function GET(request: NextRequest) {
  try {
    const orderId = request.nextUrl.searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const [messages] = await pool.query<RowDataPacket[]>(
      `SELECT cm.*, u.name as sender_name 
       FROM chat_messages cm 
       JOIN users u ON cm.sender_id = u.id 
       WHERE cm.order_id = ? 
       ORDER BY cm.created_at ASC`,
      [orderId],
    );

    // messages is RowDataPacket[]
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Get messages error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST new message
 */
export async function POST(request: NextRequest) {
  try {
    const raw = (await request.json()) as unknown;

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const body = raw as Record<string, unknown>;

    const orderId = typeof body.orderId === "string" || typeof body.orderId === "number"
      ? String(body.orderId)
      : "";
    const senderId = typeof body.senderId === "number" ? body.senderId : (typeof body.senderId === "string" && /^\d+$/.test(body.senderId) ? Number(body.senderId) : NaN);
    const senderRole = typeof body.senderRole === "string" ? body.senderRole.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!orderId || Number.isNaN(senderId) || !senderRole || !message) {
      return NextResponse.json({ error: "All fields are required and must be valid" }, { status: 400 });
    }

    const [result] = await pool.query<ResultSetHeader>(
      "INSERT INTO chat_messages (order_id, sender_id, sender_role, message) VALUES (?, ?, ?, ?)",
      [orderId, senderId, senderRole, message],
    );

    const messageId = result.insertId as number;

    return NextResponse.json({
      success: true,
      messageId,
    });
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
