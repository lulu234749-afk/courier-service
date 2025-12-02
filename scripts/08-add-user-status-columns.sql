-- Add missing columns to users table for admin functionality
ALTER TABLE users 
ADD COLUMN status ENUM('active', 'inactive', 'banned') DEFAULT 'active',
ADD COLUMN last_login TIMESTAMP NULL,
ADD COLUMN is_verified BOOLEAN DEFAULT FALSE;