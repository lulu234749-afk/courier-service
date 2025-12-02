import type { Order } from "./orders-context";

// Sanitize HTML content to prevent XSS
function sanitizeHtml(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

export function generateReceipt(order: Order, userName: string) {
  // Validate inputs
  if (!order || !order.trackingNumber) {
    console.error("Invalid order data provided for receipt generation");
    return;
  }

  // Create a simple HTML-based receipt that can be printed or saved as PDF
  const receiptWindow = window.open("", "_blank");

  if (!receiptWindow) {
    alert("Please allow popups to download the receipt");
    return;
  }

  // Sanitize all user-provided data
  const sanitizedTrackingNumber = sanitizeHtml(order.trackingNumber);
  const sanitizedUserName = sanitizeHtml(userName);
  const sanitizedSenderName = sanitizeHtml(order.senderName || '');
  const sanitizedSenderPhone = sanitizeHtml(order.senderPhone || '');
  const sanitizedSenderAddress = sanitizeHtml(order.senderAddress || '');
  const sanitizedRecipientName = sanitizeHtml(order.recipientName || '');
  const sanitizedRecipientPhone = sanitizeHtml(order.recipientPhone || '');
  const sanitizedRecipientAddress = sanitizeHtml(order.recipientAddress || '');
  const sanitizedPackageDescription = sanitizeHtml(order.packageDescription || '');
  const sanitizedDeliveryType = sanitizeHtml(order.deliveryType || '');

  const receiptHTML = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Receipt - ${sanitizedTrackingNumber}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          padding: 10px;
          background: #f5f5f5;
          color: #333;
        }
        
        .receipt {
          max-width: 600px;
          margin: 0 auto;
          background: white;
          padding: 20px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          font-size: 12px;
        }
        
        .header {
          text-align: center;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 15px;
          margin-bottom: 20px;
        }
        
        .logo {
          font-size: 24px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 5px;
        }
        
        .subtitle {
          color: #666;
          font-size: 12px;
        }
        
        .receipt-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 15px;
          color: #333;
          text-align: center;
        }
        
        .info-section {
          margin-bottom: 15px;
        }
        
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          border-bottom: 1px solid #eee;
        }
        
        .info-label {
          font-weight: 600;
          color: #555;
          flex: 0 0 45%;
        }
        
        .info-value {
          color: #333;
          flex: 0 0 55%;
          text-align: right;
        }
        
        .section-title {
          font-size: 14px;
          font-weight: bold;
          color: #2563eb;
          margin: 15px 0 10px 0;
          padding-bottom: 5px;
          border-bottom: 2px solid #2563eb;
        }
        
        .address-box {
          background: #f9fafb;
          padding: 10px;
          border-radius: 6px;
          margin-bottom: 10px;
        }
        
        .address-box h4 {
          font-size: 12px;
          color: #2563eb;
          margin-bottom: 5px;
        }
        
        .address-box p {
          color: #555;
          font-size: 11px;
          line-height: 1.4;
        }
        
        .total-section {
          background: #2563eb;
          color: white;
          padding: 15px;
          border-radius: 6px;
          margin-top: 20px;
          text-align: center;
        }
        
        .total-label {
          font-size: 12px;
          margin-bottom: 5px;
        }
        
        .total-amount {
          font-size: 24px;
          font-weight: bold;
        }
        
        .footer {
          margin-top: 20px;
          padding-top: 15px;
          border-top: 2px solid #eee;
          text-align: center;
          color: #666;
          font-size: 10px;
        }
        
        .status-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
        }
        
        .status-delivered {
          background: #dcfce7;
          color: #166534;
        }
        
        .print-button {
          background: #2563eb;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          margin: 15px auto;
          display: block;
        }
        
        .print-button:hover {
          background: #1d4ed8;
        }
        
        /* Mobile responsiveness */
        @media (max-width: 480px) {
          .receipt {
            padding: 15px;
            font-size: 10px;
          }
          
          .info-row {
            flex-direction: column;
          }
          
          .info-label,
          .info-value {
            text-align: left;
            flex: none;
          }
          
          .logo {
            font-size: 20px;
          }
          
          .receipt-title {
            font-size: 16px;
          }
          
          .total-amount {
            font-size: 20px;
          }
        }
        
        @media print {
          body {
            background: white;
            padding: 0;
          }
          
          .receipt {
            box-shadow: none;
            padding: 15px;
            max-width: 100%;
          }
          
          .print-button {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="header">
          <div class="logo">Jingo Express Delivery</div>
          <div class="subtitle">Courier Service Receipt</div>
        </div>
        
        <div class="receipt-title">Payment Receipt</div>
        
        <div class="info-section">
          <div class="info-row">
            <span class="info-label">Receipt Date:</span>
            <span class="info-value">${new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Tracking Number:</span>
            <span class="info-value">${sanitizedTrackingNumber}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Customer Name:</span>
            <span class="info-value">${sanitizedUserName}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Order Date:</span>
            <span class="info-value">${new Date(order.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Status:</span>
            <span class="info-value">
              <span class="status-badge status-delivered">Delivered</span>
            </span>
          </div>
        </div>
        
        <div class="section-title">Shipment Details</div>
        
        <div class="address-box">
          <h4>From (Sender)</h4>
          <p><strong>${sanitizedSenderName}</strong></p>
          <p>${sanitizedSenderPhone}</p>
          <p>${sanitizedSenderAddress}</p>
        </div>
        
        <div class="address-box">
          <h4>To (Recipient)</h4>
          <p><strong>${sanitizedRecipientName}</strong></p>
          <p>${sanitizedRecipientPhone}</p>
          <p>${sanitizedRecipientAddress}</p>
        </div>
        
        <div class="section-title">Package Information</div>
        
        <div class="info-section">
          <div class="info-row">
            <span class="info-label">Package Weight:</span>
            <span class="info-value">${order.packageWeight} kg</span>
          </div>
          <div class="info-row">
            <span class="info-label">Delivery Type:</span>
            <span class="info-value" style="text-transform: capitalize;">${sanitizedDeliveryType}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Description:</span>
            <span class="info-value">${sanitizedPackageDescription}</span>
          </div>
        </div>
        
        <div class="total-section">
          <div class="total-label">Total Amount Paid</div>
          <div class="total-amount">$${order.amount?.toFixed(2) || '0.00'}</div>
        </div>
        
        <button class="print-button" onclick="window.print()">Print Receipt</button>
        
        <div class="footer">
          <p>Thank you for choosing Jingo Express Courier Service</p>
          <p>For support, contact us at jingoexpressdelivery@gmail.com</p>
          <p style="margin-top: 8px;">This is a computer-generated receipt and does not require a signature.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  receiptWindow.document.write(receiptHTML);
  receiptWindow.document.close();
}