import { type NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { sendEmail, getStatusUpdateEmail, getDeliveryConfirmationEmail } from "@/lib/email";

interface TrackingUpdateBody {
  orderId: string | number;
  status: string;
  location?: string;
  description?: string;
}

interface OrderWithEmail {
  id: number;
  tracking_number: string;
  recipient_name: string;
  delivered_at: string | null;
  email: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as TrackingUpdateBody;
    const { orderId, status, location, description } = body;

    console.log("[TRACKING API] Received update:", { orderId, status, location, description });

    // ✅ Input validation
    if (!orderId || !status) {
      console.error("[TRACKING API] Missing required fields:", { orderId, status });
      return NextResponse.json({ error: "Order ID and status are required" }, { status: 400 });
    }

    // ✅ Step 1: Insert into tracking history
    try {
      console.log("[TRACKING API] Inserting tracking history...");
      await query(
        `
        INSERT INTO tracking_history (order_id, status, location, description, created_at)
        VALUES (?, ?, ?, ?, NOW())
        `,
        [orderId, status, location || null, description || null]
      );
      console.log("[TRACKING API] Tracking history inserted successfully");
    } catch (error) {
      console.error("[TRACKING API] Error inserting tracking history:", error);
      return NextResponse.json({ error: "Failed to insert tracking history" }, { status: 500 });
    }

    // ✅ Step 2: Update order status and location
    try {
      console.log("[TRACKING API] Updating order status...");
      await query(
        `
        UPDATE orders 
        SET status = ?, current_location = ?, updated_at = NOW()
        WHERE id = ?
        `,
        [status, location || null, orderId]
      );
      console.log("[TRACKING API] Order updated successfully");
    } catch (error) {
      console.error("[TRACKING API] Error updating order:", error);
      return NextResponse.json({ error: "Failed to update order status" }, { status: 500 });
    }

    // ✅ Step 3: Set timestamps for delivered/cancelled orders
    if (status === "delivered" || status === "cancelled") {
      const column = status === "delivered" ? "delivered_at" : "cancelled_at";
      try {
        await query(`UPDATE orders SET ${column} = NOW() WHERE id = ?`, [orderId]);
        console.log(`[TRACKING API] ${column} timestamp set`);
      } catch (error) {
        console.error(`[TRACKING API] Error setting ${column}:`, error);
      }
    }

    // ✅ Step 4: Fetch order + user email
    let order: OrderWithEmail | null = null;
    try {
      console.log("[TRACKING API] Fetching order and user data...");
      const orders = (await query(
        `
        SELECT o.id, o.tracking_number, o.recipient_name, o.delivered_at, u.email
        FROM orders o
        JOIN users u ON o.user_id = u.id
        WHERE o.id = ?
        `,
        [orderId]
      )) as OrderWithEmail[];

      if (orders && orders.length > 0) {
        order = orders[0];
        console.log("[TRACKING API] Found order data:", order);
      } else {
        console.warn("[TRACKING API] No order found for ID:", orderId);
      }
    } catch (error) {
      console.error("[TRACKING API] Error fetching order data:", error);
    }

    // ✅ Step 5: Send notification email (non-blocking)
    if (order) {
      try {
        let emailHtml = "";
        let subject = "";

        if (status === "delivered" && order.delivered_at) {
          subject = `Package Delivered - ${order.tracking_number}`;
          emailHtml = getDeliveryConfirmationEmail({
            tracking_number: order.tracking_number,
            recipient_name: order.recipient_name,
            delivered_at: order.delivered_at,
          });
        } else {
          subject = `Shipment Update - ${order.tracking_number}`;
          emailHtml = getStatusUpdateEmail({
            tracking_number: order.tracking_number,
            recipient_name: order.recipient_name,
            status,
            location,
            description,
          });
        }

        console.log("[TRACKING API] Sending email to:", order.email);
        await sendEmail({
          to: order.email,
          subject,
          html: emailHtml,
        });

        console.log("[TRACKING API] Email sent successfully");
      } catch (emailError) {
        console.error("[TRACKING API] Error sending email:", emailError);
        // Non-blocking — the tracking update should still succeed
      }
    }

    console.log("[TRACKING API] Tracking update completed successfully");
    return NextResponse.json({ success: true, message: "Tracking updated successfully" });
  } catch (error) {
    console.error("[TRACKING API] Fatal error:", error);
    return NextResponse.json(
      { error: "Failed to update tracking information", details: (error as Error).message },
      { status: 500 }
    );
  }
}
