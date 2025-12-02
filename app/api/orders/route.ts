import { type NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { sendEmail, getOrderConfirmationEmail } from "@/lib/email";
import { z } from "zod";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

// 🔹 Zod schema for order validation
const orderSchema = z.object({
  userId: z.union([z.number(), z.string().regex(/^\d+$/)]).transform((val) => 
    typeof val === "string" ? Number(val) : val
  ),
  senderName: z.string().min(2).max(100),
  senderAddress: z.string().min(5).max(500),
  senderPhone: z.string().regex(/^\+?[\d\s-()]+$/).max(20),
  recipientName: z.string().min(2).max(100),
  recipientAddress: z.string().min(5).max(500),
  recipientPhone: z.string().regex(/^\+?[\d\s-()]+$/).max(20),
  packageWeight: z.number().positive().max(1000).optional(),
  packageDescription: z.string().min(1).max(1000),
  deliveryType: z.string().min(1).max(50),
  amount: z.union([z.number(), z.string()]).transform((val) => 
    typeof val === "string" ? Number(val) || 0 : val
  ).default(0)
});

/**
 * ✅ GET — Fetch Orders
 * Admin → all orders
 * User → own orders
 */
export async function GET(request: NextRequest) {
  try {
    const url = request.nextUrl;
    const userId = url.searchParams.get("userId");
    const roleParam = url.searchParams.get("role");
    const roleHeader = request.headers.get("x-user-role");
    const role = roleHeader || roleParam || "user";

    // 🔹 ADMIN: fetch all orders with full details
    if (role === "admin") {
      console.log("[ORDERS API] Admin fetching all orders");

      const [orders] = await pool.query<RowDataPacket[]>(`
        SELECT 
          id,
          tracking_number,
          sender_name,
          sender_address,
          sender_phone,
          recipient_name,
          recipient_address,
          recipient_phone,
          package_weight,
          package_description,
          delivery_type,
          amount,
          status,
          current_location,
          created_at,
          updated_at
        FROM orders
        ORDER BY created_at DESC
      `);

      return NextResponse.json({ success: true, orders });
    }

    // 🔹 USER: must provide userId
    if (!userId) {
      console.warn("[ORDERS API] Missing userId for user request");
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    console.log("[ORDERS API] Fetching orders for user:", userId);

    const [orders] = await pool.query<RowDataPacket[]>(
      `
      SELECT 
        id,
        tracking_number,
        sender_name,
        sender_address,
        sender_phone,
        recipient_name,
        recipient_address,
        recipient_phone,
        package_weight,
        package_description,
        delivery_type,
        amount,
        status,
        current_location,
        created_at,
        updated_at
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
      `,
      [Number(userId)]
    );

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("[ORDERS API] Error fetching orders:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * ✅ POST — Create New Order
 */
export async function POST(request: NextRequest) {
  try {
    const rawData = await request.json();

    // 🔹 Validate input data using Zod
    const validatedData = orderSchema.parse(rawData);

    // 🔹 Generate tracking number
    const trackingNumber = `TRK${Date.now().toString().slice(-8)}`;

    // 🔹 Insert order into database
    const [result] = await pool.query<ResultSetHeader>(
      `
      INSERT INTO orders (
        user_id,
        tracking_number,
        sender_name,
        sender_address,
        sender_phone,
        recipient_name,
        recipient_address,
        recipient_phone,
        package_weight,
        package_description,
        delivery_type,
        amount,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        validatedData.userId,
        trackingNumber,
        validatedData.senderName,
        validatedData.senderAddress,
        validatedData.senderPhone,
        validatedData.recipientName,
        validatedData.recipientAddress,
        validatedData.recipientPhone,
        validatedData.packageWeight ?? null,
        validatedData.packageDescription,
        validatedData.deliveryType,
        validatedData.amount,
        "pending",
      ]
    );

    const orderId = result.insertId;

    // 🔹 Fetch user email for confirmation
    const [users] = await pool.query<RowDataPacket[]>(
      "SELECT email FROM users WHERE id = ?",
      [validatedData.userId]
    );
    
    const userEmail = users.length > 0 ? String(users[0].email ?? "") : "";

    // 🔹 Send confirmation email if user has an email
    if (userEmail) {
      const emailHtml = getOrderConfirmationEmail({
        tracking_number: trackingNumber,
        recipient_name: validatedData.recipientName,
        delivery_type: validatedData.deliveryType,
        amount: validatedData.amount,
      });

      await sendEmail({
        to: userEmail,
        subject: `Order Confirmed - ${trackingNumber}`,
        html: emailHtml,
      });
    }

    // 🔹 Return success response
    return NextResponse.json({
      success: true,
      orderId,
      trackingNumber,
    });
  } catch (error) {
    // 🔹 Handle Zod validation errors specifically
    if (error instanceof z.ZodError) {
      console.warn("[ORDERS API] Validation error:", error.errors);
      return NextResponse.json(
        { 
          error: "Validation failed", 
          details: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message
          }))
        }, 
        { status: 400 }
      );
    }

    console.error("[ORDERS API] Error creating order:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}