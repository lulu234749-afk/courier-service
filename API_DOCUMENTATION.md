# JINGO EXPRESS DELIVERY API Documentation

## Overview

This document provides comprehensive documentation for all API endpoints in the JINGO EXPRESS DELIVERY courier service platform.

**Base URL:** `http://localhost:3000/api` (Development)  
**Production URL:** `https://your-domain.com/api`

---

## Authentication APIs

### 1. User Signup

**Endpoint:** `POST /api/auth/signup`

**Description:** Register a new user account

**Request Body:**
\`\`\`json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
\`\`\`

**Error Responses:**
- `400` - Email already exists
- `500` - Internal server error

---

### 2. User Login

**Endpoint:** `POST /api/auth/login`

**Description:** Authenticate user and create session

**Request Body:**
\`\`\`json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
\`\`\`

**Error Responses:**
- `401` - Invalid credentials
- `500` - Internal server error

---

## Order Management APIs

### 3. Create Order

**Endpoint:** `POST /api/orders`

**Description:** Create a new courier order

**Request Body:**
\`\`\`json
{
  "userId": 1,
  "senderName": "John Doe",
  "senderAddress": "123 Main St, New York, NY 10001",
  "senderPhone": "+1 (555) 123-4567",
  "recipientName": "Jane Smith",
  "recipientAddress": "456 Oak Ave, Los Angeles, CA 90001",
  "recipientPhone": "+1 (555) 987-6543",
  "packageWeight": "2.5",
  "packageDescription": "Electronics",
  "deliveryType": "express",
  "amount": 27.50
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "orderId": 123,
  "trackingNumber": "TRK12345678"
}
\`\`\`

**Notes:**
- Automatically generates unique tracking number
- Sends order confirmation email to user
- Creates initial tracking history entry
- Delivery types: `standard`, `express`, `overnight`

---

### 4. Get Orders

**Endpoint:** `GET /api/orders?userId={userId}&role={role}`

**Description:** Retrieve orders for a user (customers see their orders, admins see all)

**Query Parameters:**
- `userId` (required): User ID
- `role` (optional): User role (`customer` or `admin`)

**Response:**
\`\`\`json
{
  "orders": [
    {
      "id": 123,
      "tracking_number": "TRK12345678",
      "sender_name": "John Doe",
      "recipient_name": "Jane Smith",
      "status": "in-transit",
      "amount": 27.50,
      "payment_status": "paid",
      "created_at": "2025-01-15T10:30:00Z",
      "estimated_delivery": "2025-01-17"
    }
  ]
}
\`\`\`

---

### 5. Update Order

**Endpoint:** `PUT /api/orders/{id}`

**Description:** Update order details (admin only)

**Request Body:**
\`\`\`json
{
  "status": "delivered",
  "amount": 30.00
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

---

### 6. Cancel Order

**Endpoint:** `DELETE /api/orders/{id}`

**Description:** Cancel an order

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

---

## Tracking APIs

### 7. Track Order (Public)

**Endpoint:** `GET /api/track/{trackingNumber}`

**Description:** Get order details and tracking history by tracking number (public endpoint)

**Response:**
\`\`\`json
{
  "order": {
    "id": 123,
    "tracking_number": "TRK12345678",
    "sender_name": "John Doe",
    "recipient_name": "Jane Smith",
    "status": "in-transit",
    "current_location": "Chicago Distribution Center",
    "estimated_delivery": "2025-01-17",
    "amount": 27.50
  },
  "history": [
    {
      "status": "in-transit",
      "location": "Chicago Distribution Center",
      "description": "Package is in transit",
      "created_at": "2025-01-16T08:00:00Z"
    },
    {
      "status": "approved",
      "location": "New York Warehouse",
      "description": "Order approved and picked up",
      "created_at": "2025-01-15T14:00:00Z"
    }
  ]
}
\`\`\`

**Error Responses:**
- `404` - Order not found

---

### 8. Update Tracking (Admin)

**Endpoint:** `POST /api/admin/tracking`

**Description:** Update order status and location (admin only)

**Request Body:**
\`\`\`json
{
  "orderId": 123,
  "status": "out-for-delivery",
  "location": "Los Angeles Distribution Center",
  "description": "Package is out for delivery"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

**Notes:**
- Creates tracking history entry
- Updates order status and location
- Sends status update email to customer
- Status options: `pending`, `approved`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`

---

## Payment APIs

### 9. Create Payment Intent

**Endpoint:** `POST /api/create-payment-intent`

**Description:** Create a Stripe payment intent for order payment

**Request Body:**
\`\`\`json
{
  "amount": 27.50,
  "orderId": 123,
  "customerEmail": "john@example.com"
}
\`\`\`

**Response:**
\`\`\`json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentIntentId": "pi_xxx"
}
\`\`\`

---

### 10. Confirm Payment

**Endpoint:** `POST /api/confirm-payment`

**Description:** Confirm payment status and update order

**Request Body:**
\`\`\`json
{
  "paymentIntentId": "pi_xxx",
  "orderId": 123
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "status": "paid"
}
\`\`\`

---

## Admin APIs

### 11. Get Admin Statistics

**Endpoint:** `GET /api/admin/stats`

**Description:** Get dashboard statistics (admin only)

**Response:**
\`\`\`json
{
  "totalOrders": 1250,
  "pendingOrders": 45,
  "inTransitOrders": 120,
  "deliveredOrders": 1050,
  "totalRevenue": 125000.00,
  "monthlyRevenue": 15000.00
}
\`\`\`

---

### 12. Get All Users

**Endpoint:** `GET /api/admin/users`

**Description:** Get list of all registered users (admin only)

**Response:**
\`\`\`json
{
  "users": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer",
      "created_at": "2025-01-10T12:00:00Z"
    }
  ]
}
\`\`\`

---

## Settings APIs

### 13. Get Settings

**Endpoint:** `GET /api/settings`

**Description:** Get system settings (pricing, tax rates)

**Response:**
\`\`\`json
{
  "settings": {
    "price_standard": "10.00",
    "price_express": "25.00",
    "price_overnight": "50.00",
    "tax_rate": "8.5"
  }
}
\`\`\`

---

### 14. Update Settings

**Endpoint:** `POST /api/settings`

**Description:** Update system settings (admin only)

**Request Body:**
\`\`\`json
{
  "price_standard": "12.00",
  "price_express": "28.00",
  "price_overnight": "55.00",
  "tax_rate": "9.0"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true
}
\`\`\`

---

## Chat/Support APIs

### 15. Get Chat Messages

**Endpoint:** `GET /api/chat?orderId={orderId}`

**Description:** Get chat messages for an order

**Response:**
\`\`\`json
{
  "messages": [
    {
      "id": 1,
      "sender_role": "customer",
      "message": "When will my package arrive?",
      "created_at": "2025-01-16T10:00:00Z"
    },
    {
      "id": 2,
      "sender_role": "admin",
      "message": "Your package will arrive tomorrow.",
      "created_at": "2025-01-16T10:15:00Z"
    }
  ]
}
\`\`\`

---

### 16. Send Chat Message

**Endpoint:** `POST /api/chat`

**Description:** Send a chat message

**Request Body:**
\`\`\`json
{
  "orderId": 123,
  "senderId": 1,
  "senderRole": "customer",
  "message": "When will my package arrive?"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "messageId": 1
}
\`\`\`

---

### 17. Get User Orders for Chat

**Endpoint:** `GET /api/chat/orders?userId={userId}`

**Description:** Get user's orders for chat selection

**Response:**
\`\`\`json
{
  "orders": [
    {
      "id": 123,
      "tracking_number": "TRK12345678",
      "status": "in-transit"
    }
  ]
}
\`\`\`

---

## Error Handling

All API endpoints follow a consistent error response format:

\`\`\`json
{
  "error": "Error message description"
}
\`\`\`

**Common HTTP Status Codes:**
- `200` - Success
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

Currently, no rate limiting is implemented. For production deployment, consider implementing rate limiting using middleware or a service like Upstash Rate Limit.

---

## Authentication

The application uses session-based authentication stored in localStorage. For production, consider implementing:
- JWT tokens with refresh tokens
- HTTP-only cookies for session management
- CSRF protection

---

## Webhooks

### Stripe Webhook

**Endpoint:** `POST /api/webhooks/stripe`

**Description:** Handle Stripe payment events

**Events Handled:**
- `payment_intent.succeeded`
- `payment_intent.payment_failed`

---

## Testing

Use tools like Postman or cURL to test API endpoints:

\`\`\`bash
# Example: Create order
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "senderName": "John Doe",
    "recipientName": "Jane Smith",
    "amount": 27.50
  }'
\`\`\`

---

## Production Considerations

1. **Security:**
   - Implement proper authentication middleware
   - Add CORS configuration
   - Use HTTPS only
   - Sanitize all inputs
   - Implement rate limiting

2. **Performance:**
   - Add database connection pooling
   - Implement caching (Redis)
   - Use CDN for static assets
   - Optimize database queries with indexes

3. **Monitoring:**
   - Set up error tracking (Sentry)
   - Implement logging (Winston, Pino)
   - Add performance monitoring
   - Set up uptime monitoring

4. **Scalability:**
   - Use load balancers
   - Implement horizontal scaling
   - Consider microservices architecture
   - Use message queues for async tasks
