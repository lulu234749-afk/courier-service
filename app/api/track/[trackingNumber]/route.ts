import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import type { RowDataPacket } from "mysql2"

interface Order extends RowDataPacket {
  id: number;
  tracking_number: string;
  sender_name: string;
  sender_address: string;
  recipient_name: string;
  recipient_address: string;
  package_weight: number | null;
  package_description: string;
  delivery_type: string;
  status: string;
  amount: number;
  current_location: string | null;
  estimated_delivery: string | null;
  created_at: string;
  updated_at: string;
  delivered_at: string | null;
  customer_name: string | null;
  customer_email: string | null;
}

interface TrackingHistory extends RowDataPacket {
  status: string;
  location: string | null;
  description: string | null;
  created_at: string;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ trackingNumber: string }> }) {
  try {
    const { trackingNumber } = await params

    // Get order details
    const orders = await query<Order[]>(
      `SELECT
        o.id,
        o.tracking_number,
        o.sender_name,
        o.sender_address,
        o.recipient_name,
        o.recipient_address,
        o.package_weight,
        o.package_description,
        o.delivery_type,
        o.status,
        o.amount,
        o.current_location,
        o.estimated_delivery,
        o.created_at,
        o.updated_at,
        o.delivered_at,
        u.name as customer_name,
        u.email as customer_email
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE o.tracking_number = ?`,
      [trackingNumber],
    )

    if (!orders || orders.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const order = orders[0]

    // Get tracking history
    const history = await query<TrackingHistory[]>(
      `SELECT
        status,
        location,
        description,
        created_at
      FROM tracking_history
      WHERE order_id = ?
      ORDER BY created_at DESC`,
      [order.id],
    )

    return NextResponse.json({
      order,
      history: history || [],
    })
  } catch (error) {
    console.error("[v0] Track order error:", error)
    return NextResponse.json({ error: "Failed to fetch tracking information" }, { status: 500 })
  }
}
