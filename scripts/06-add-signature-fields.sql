USE courier_service;

-- Add signature and delivery fields to orders table
ALTER TABLE orders 
ADD COLUMN signature_url VARCHAR(255) NULL AFTER amount,
ADD COLUMN delivery_date TIMESTAMP NULL AFTER delivered_at,
ADD COLUMN delivery_notes TEXT NULL AFTER delivery_date;

-- Create index for delivered orders
CREATE INDEX idx_orders_delivered ON orders(status, delivered_at);
