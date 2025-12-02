USE courier_service;

-- Add payment fields to orders table
ALTER TABLE orders 
ADD COLUMN payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending' AFTER amount,
ADD COLUMN payment_intent_id VARCHAR(255) NULL AFTER payment_status,
ADD COLUMN payment_method VARCHAR(50) NULL AFTER payment_intent_id;

-- Create index for payment queries
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
