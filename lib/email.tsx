import nodemailer from "nodemailer";
import { z } from "zod";

// Email validation schema
const emailSchema = z.string().email("Invalid email address");

// Create reusable transporter with enhanced error handling
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: parseInt(process.env.SMTP_PORT || "587", 10) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
  // Add connection timeout for reliability
  connectionTimeout: 30000, // 30 seconds
  greetingTimeout: 30000,   // 30 seconds
  socketTimeout: 30000,     // 30 seconds
});

// Verify transporter configuration on startup
transporter.verify((error: Error | null) => {
  if (error) {
    console.error("[EMAIL] Transporter configuration error:", error);
  } else {
    console.log("[EMAIL] Transporter configured successfully");
  }
});

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<{
  success: boolean;
  messageId?: string;
  error?: unknown;
}> {
  try {
    // Validate email address
    emailSchema.parse(to);

    const info = await transporter.sendMail({
      from: `"JINGO EXPRESS DELIVERY" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });

    console.log("[EMAIL] Email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("[EMAIL] Send error:", error);
    
    // Specific error handling
    if (error instanceof z.ZodError) {
      return { success: false, error: "Invalid email address format" };
    }
    
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error occurred" 
    };
  }
}

// Email Templates
export function getOrderConfirmationEmail(order: {
  trackingNumber: string;
  recipientName: string;
  deliveryType: string;
  amount: number;
  estimatedDelivery?: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Order Confirmation</title>
      <style>
        body { 
          font-family: 'Poppins', Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f5f5f5;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          padding: 20px; 
          background-color: white;
        }
        .header { 
          background: #FF4800; 
          color: white; 
          padding: 30px; 
          text-align: center; 
          border-radius: 8px 8px 0 0; 
        }
        .content { 
          padding: 30px; 
        }
        .tracking-box { 
          background: #f0f8ff; 
          padding: 20px; 
          margin: 20px 0; 
          border-left: 4px solid #FF4800; 
          border-radius: 4px; 
        }
        .tracking-number { 
          font-size: 24px; 
          font-weight: bold; 
          color: #FF4800; 
        }
        .details { 
          margin: 20px 0; 
        }
        .details-row { 
          display: flex; 
          justify-content: space-between; 
          padding: 10px 0; 
          border-bottom: 1px solid #eee; 
        }
        .button { 
          display: inline-block; 
          background: #FF4800; 
          color: white; 
          padding: 12px 30px; 
          text-decoration: none; 
          border-radius: 4px; 
          margin: 20px 0; 
        }
        .footer { 
          text-align: center; 
          padding: 20px; 
          color: #666; 
          font-size: 12px; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Order Confirmed!</h1>
          <p>Your shipment is being processed</p>
        </div>
        <div class="content">
          <p>Dear ${order.recipientName},</p>
          <p>Thank you for choosing JINGO EXPRESS DELIVERY. Your order has been confirmed and is being prepared for shipment.</p>
          
          <div class="tracking-box">
            <p style="margin: 0; color: #666;">Tracking Number</p>
            <div class="tracking-number">${order.trackingNumber}</div>
          </div>

          <div class="details">
            <div class="details-row">
              <span><strong>Delivery Type:</strong></span>
              <span style="text-transform: capitalize;">${order.deliveryType}</span>
            </div>
            <div class="details-row">
              <span><strong>Amount:</strong></span>
              <span>$${order.amount.toFixed(2)}</span>
            </div>
            ${
              order.estimatedDelivery
                ? `
            <div class="details-row">
              <span><strong>Estimated Delivery:</strong></span>
              <span>${new Date(order.estimatedDelivery).toLocaleDateString()}</span>
            </div>
            `
                : ""
            }
          </div>

          <center>
            <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/track/${order.trackingNumber}" class="button" target="_blank">
              Track Your Shipment
            </a>
          </center>

          <p style="margin-top: 30px;">You can track your shipment anytime using the tracking number above.</p>
          
          <p>If you have any questions, please don't hesitate to contact our support team.</p>
          
          <p>Best regards,<br><strong>JINGO EXPRESS DELIVERY Team</strong></p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} JINGO EXPRESS DELIVERY. All rights reserved.</p>
          <p>123 Street, New York, USA | +012 345 6789 | info@jingoexpressdelivery.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getStatusUpdateEmail(order: {
  trackingNumber: string;
  recipientName: string;
  status: string;
  location?: string;
  description?: string;
}): string {
  const statusMessages: Record<string, { title: string; message: string }> = {
    approved: {
      title: "Order Approved",
      message: "Your order has been approved and will be picked up soon.",
    },
    "in-transit": {
      title: "In Transit",
      message: "Your package is on its way!",
    },
    "out-for-delivery": {
      title: "Out for Delivery",
      message: "Your package is out for delivery and will arrive soon.",
    },
    delivered: {
      title: "Delivered",
      message: "Your package has been successfully delivered!",
    },
    cancelled: {
      title: "Order Cancelled",
      message: "Your order has been cancelled.",
    },
  };

  const statusInfo = statusMessages[order.status] || {
    title: "Status Update",
    message: "Your order status has been updated.",
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Status Update: ${statusInfo.title}</title>
      <style>
        body { 
          font-family: 'Poppins', Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f5f5f5;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          padding: 20px; 
          background-color: white;
        }
        .header { 
          background: #FF4800; 
          color: white; 
          padding: 30px; 
          text-align: center; 
          border-radius: 8px 8px 0 0; 
        }
        .content { 
          padding: 30px; 
        }
        .status-box { 
          background: #fff8e1; 
          padding: 20px; 
          margin: 20px 0; 
          border-left: 4px solid #FF4800; 
          border-radius: 4px; 
        }
        .status-title { 
          font-size: 24px; 
          font-weight: bold; 
          color: #FF4800; 
        }
        .tracking-number { 
          font-size: 18px; 
          color: #666; 
          margin-top: 10px; 
        }
        .button { 
          display: inline-block; 
          background: #FF4800; 
          color: white; 
          padding: 12px 30px; 
          text-decoration: none; 
          border-radius: 4px; 
          margin: 20px 0; 
        }
        .footer { 
          text-align: center; 
          padding: 20px; 
          color: #666; 
          font-size: 12px; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${statusInfo.title}</h1>
        </div>
        <div class="content">
          <p>Dear ${order.recipientName},</p>
          <p>${statusInfo.message}</p>
          
          <div class="status-box">
            <div class="status-title">${order.status.replace(/-/g, " ").toUpperCase()}</div>
            ${order.location ? `<p style="margin: 10px 0;"><strong>Current Location:</strong> ${order.location}</p>` : ""}
            ${order.description ? `<p style="margin: 10px 0;">${order.description}</p>` : ""}
            <div class="tracking-number">Tracking: ${order.trackingNumber}</div>
          </div>

          <center>
            <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/track/${order.trackingNumber}" class="button" target="_blank">
              View Tracking Details
            </a>
          </center>

          <p style="margin-top: 30px;">Thank you for choosing JINGO EXPRESS DELIVERY.</p>
          
          <p>Best regards,<br><strong>JINGO EXPRESS DELIVERY Team</strong></p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} JINGO EXPRESS DELIVERY. All rights reserved.</p>
          <p>123 Street, New York, USA | +012 345 6789 | info@jingoexpressdelivery.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function getDeliveryConfirmationEmail(order: {
  trackingNumber: string;
  recipientName: string;
  deliveredAt: string;
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Package Delivered!</title>
      <style>
        body { 
          font-family: 'Poppins', Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
          background-color: #f5f5f5;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          padding: 20px; 
          background-color: white;
        }
        .header { 
          background: #28a745; 
          color: white; 
          padding: 30px; 
          text-align: center; 
          border-radius: 8px 8px 0 0; 
        }
        .content { 
          padding: 30px; 
        }
        .success-icon { 
          font-size: 60px; 
          margin: 20px 0; 
          text-align: center; 
          color: #28a745;
        }
        .tracking-number { 
          font-size: 18px; 
          color: #666; 
          margin: 20px 0; 
          text-align: center;
        }
        .button { 
          display: inline-block; 
          background: #FF4800; 
          color: white; 
          padding: 12px 30px; 
          text-decoration: none; 
          border-radius: 4px; 
          margin: 20px 0; 
        }
        .footer { 
          text-align: center; 
          padding: 20px; 
          color: #666; 
          font-size: 12px; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">✓</div>
          <h1>Package Delivered!</h1>
        </div>
        <div class="content">
          <p>Dear ${order.recipientName},</p>
          <p>Great news! Your package has been successfully delivered.</p>
          
          <div style="background: white; padding: 20px; margin: 20px 0; border-radius: 4px; text-align: center;">
            <p style="margin: 0;"><strong>Delivered to:</strong> ${order.recipientName}</p>
            <p style="margin: 10px 0;"><strong>Delivery Time:</strong> ${new Date(order.deliveredAt).toLocaleString()}</p>
            <div class="tracking-number">Tracking: ${order.trackingNumber}</div>
          </div>

          <p>We hope you're satisfied with our service. If you have any feedback or concerns, please don't hesitate to reach out.</p>

          <center>
            <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard/orders" class="button" target="_blank">
              View Order History
            </a>
          </center>

          <p style="margin-top: 30px;">Thank you for choosing JINGO EXPRESS DELIVERY. We look forward to serving you again!</p>
          
          <p>Best regards,<br><strong>JINGO EXPRESS DELIVERY Team</strong></p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} JINGO EXPRESS DELIVERY. All rights reserved.</p>
          <p>123 Street, New York, USA | +012 345 6789 | info@jingoexpressdelivery.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}