import { type NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { query } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const { paymentIntentId, orderId } = await request.json()

    if (!paymentIntentId || !orderId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Verify payment with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status === "succeeded") {
      // Update order with payment information
      await query(
        `UPDATE orders 
         SET payment_status = 'paid', 
             payment_intent_id = ?,
             updated_at = NOW()
         WHERE id = ?`,
        [paymentIntentId, orderId],
      )

      return NextResponse.json({ success: true, status: "paid" })
    } else {
      return NextResponse.json({ success: false, status: paymentIntent.status })
    }
  } catch (error) {
    console.error("[v0] Confirm payment error:", error)
    return NextResponse.json({ error: "Failed to confirm payment" }, { status: 500 })
  }
}
