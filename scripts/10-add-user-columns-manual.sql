-- Add missing columns to users table for admin functionality (only if they don't exist)
-- Using ALTER TABLE IGNORE to avoid errors if columns already exist (may work in some MySQL versions)
-- If your MySQL version doesn't support IF NOT EXISTS, you might need to add columns one by one

-- Attempt to add the columns individually, ignoring errors if they exist
-- First, let's try the safe approach with separate statements:

-- Add status column if it doesn't exist
-- Note: This requires MySQL 8.0.29+ for CREATE TABLE ... IF NOT EXISTS for alter operations
-- For older versions, you might need to check manually first

-- Check what columns exist
SELECT COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'users';

-- Add missing columns one by one with safe checks
-- Since MySQL doesn't have ALTER TABLE IF NOT EXISTS, you'll need to run these individually:

-- To add status column (run only if it doesn't exist):
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS status ENUM('active', 'inactive', 'banned') DEFAULT 'active';

-- To add last_login column (run only if it doesn't exist):
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP NULL;

-- To add is_verified column (run only if it doesn't exist):
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;