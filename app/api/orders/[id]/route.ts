// app/api/orders/[id]/route.ts
import { type NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import type { ResultSetHeader } from "mysql2";

/**
 * PATCH - Update order status (and optional amount)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const raw = (await request.json()) as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const body = raw as Record<string, unknown>;
    const status = typeof body.status === "string" ? body.status.trim() : "";
    const rawAmount = body.amount;
    const amount =
      typeof rawAmount === "number"
        ? rawAmount
        : typeof rawAmount === "string" && rawAmount.trim() !== ""
        ? Number(rawAmount)
        : undefined;

    const { id: orderIdParam } = await params;
    // validate order id (must be numeric)
    const orderId = typeof orderIdParam === "string" && /^\d+$/.test(orderIdParam) ? Number(orderIdParam) : NaN;
    if (Number.isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
    }

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    // Build query with safe param types
    let sql = "UPDATE orders SET status = ?";
    const queryParams: unknown[] = [status];

    if (status === "delivered") {
      sql += ", delivered_at = NOW()";
    } else if (status === "cancelled") {
      sql += ", cancelled_at = NOW()";
    }

    // Allow admin to update amount (only when amount is a finite number)
    if (typeof amount === "number" && Number.isFinite(amount)) {
      sql += ", amount = ?";
      queryParams.push(amount);
    }

    sql += " WHERE id = ?";
    queryParams.push(orderId);

    await pool.query<ResultSetHeader>(sql, queryParams);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update order error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * DELETE - Cancel order
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: orderIdParam } = await params;
    const orderId = typeof orderIdParam === "string" && /^\d+$/.test(orderIdParam) ? Number(orderIdParam) : NaN;
    if (Number.isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
    }

    await pool.query<ResultSetHeader>(
      "UPDATE orders SET status = ?, cancelled_at = NOW() WHERE id = ?",
      ["cancelled", orderId],
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cancel order error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
