import { NextResponse } from "next/server"
import pool from "@/lib/db"
import type { RowDataPacket } from "mysql2"

interface OrderStats {
  total_orders: number;
  pending_orders: number;
  approved_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
}

interface UserStats {
  total_users: number;
}

export async function GET() {
  try {
    // Get order statistics
    const [orderStats] = await pool.query<RowDataPacket[]>(
      `SELECT
        COUNT(*) as total_orders,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_orders,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_orders
      FROM orders
    `
    )

    // Get user count
    const [userStats] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) as total_users FROM users WHERE role = 'customer'"
    )

    const orderData = Array.isArray(orderStats) && orderStats[0] ? orderStats[0] as OrderStats : {
      total_orders: 0,
      pending_orders: 0,
      approved_orders: 0,
      delivered_orders: 0,
      cancelled_orders: 0
    }

    const userData = Array.isArray(userStats) && userStats[0] ? userStats[0] as UserStats : { total_users: 0 }

    return NextResponse.json({
      stats: {
        totalOrders: Number(orderData.total_orders) || 0,
        pendingOrders: Number(orderData.pending_orders) || 0,
        approvedOrders: Number(orderData.approved_orders) || 0,
        deliveredOrders: Number(orderData.delivered_orders) || 0,
        cancelledOrders: Number(orderData.cancelled_orders) || 0,
        totalUsers: Number(userData.total_users) || 0,
      },
    })
  } catch (error) {
    console.error("Get admin stats error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
