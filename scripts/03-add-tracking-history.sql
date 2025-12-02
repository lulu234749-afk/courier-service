USE courier_service;
 SELECT id, name, email, password, role FROM users;
 
-- Tracking history table for real-time status updates
CREATE TABLE IF NOT EXISTS tracking_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  status ENUM('pending', 'approved', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled') NOT NULL,
  location VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Create index for better performance
CREATE INDEX idx_tracking_order_id ON tracking_history(order_id);

-- Update orders table to add more status options
ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'approved', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled') DEFAULT 'pending';

-- Add estimated delivery date
ALTER TABLE orders ADD COLUMN estimated_delivery DATE NULL AFTER amount;

-- Add current location for real-time tracking
ALTER TABLE orders ADD COLUMN current_location VARCHAR(255) NULL AFTER estimated_delivery;
