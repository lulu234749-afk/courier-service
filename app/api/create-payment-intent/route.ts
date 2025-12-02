import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

// --- ✅ Initialize Stripe safely ---
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.error("❌ STRIPE_SECRET_KEY is not set in environment variables");
}

// Strict typing without using `any`
const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, {
      apiVersion: "2025-09-30.clover" satisfies Stripe.LatestApiVersion,
    })
  : null;

// --- ✅ Route handler ---
export async function POST(request: NextRequest) {
  try {
    // 1️⃣ Ensure Stripe is initialized
    if (!stripe) {
      return NextResponse.json(
        {
          error: "Payment service not configured. Please contact support.",
          details: "STRIPE_SECRET_KEY is missing or invalid.",
        },
        { status: 500 }
      );
    }

    // 2️⃣ Parse and validate request body
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const { amount, orderId, customerEmail } = body;

    if (!orderId || typeof orderId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'orderId' field" },
        { status: 400 }
      );
    }

    if (amount === undefined || isNaN(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json(
        { error: "Missing or invalid 'amount' field" },
        { status: 400 }
      );
    }

    const numericAmount = Math.round(Number(amount) * 100); // convert to cents

    console.log(
      `💳 Creating payment intent for order ${orderId} → $${Number(amount)} (${numericAmount}¢)`
    );

    // 3️⃣ Create Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: numericAmount,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      metadata: { orderId },
      ...(customerEmail && { receipt_email: customerEmail }), // only if valid email provided
    });

    console.log(`✅ Payment intent created: ${paymentIntent.id}`);

    // 4️⃣ Return result to frontend
    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error: unknown) {
    console.error("❌ [Stripe Payment Intent Error]:", error);

    // --- Stripe-specific errors ---
    if (error instanceof Stripe.errors.StripeError) {
      return NextResponse.json(
        {
          error: "Payment service error",
          details: error.message,
          type: error.type,
        },
        { status: 500 }
      );
    }

    // --- Generic errors ---
    if (error instanceof Error) {
      return NextResponse.json(
        {
          error: "Failed to create payment intent",
          details: error.message,
        },
        { status: 500 }
      );
    }

    // --- Unknown type fallback ---
    return NextResponse.json(
      { error: "Unexpected unknown error" },
      { status: 500 }
    );
  }
}
