import { NextResponse } from "next/server"
import pool from "@/lib/db"

// GET all orders with chat messages (for admin)
export async function GET() {
  try {
    const [orders] = await pool.query(`
      SELECT DISTINCT o.*, u.name as customer_name, u.email as customer_email,
        (SELECT COUNT(*) FROM chat_messages WHERE order_id = o.id) as message_count
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE EXISTS (SELECT 1 FROM chat_messages WHERE order_id = o.id)
      ORDER BY o.updated_at DESC
    `)

    return NextResponse.json({ orders })
  } catch (error) {
    console.error("Get chat orders error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
