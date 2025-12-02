-- Add missing columns to users table for admin functionality (only if they don't exist)
-- Check and add status column if it doesn't exist
SET @col_exists = (SELECT COUNT(*) FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'status' 
                   AND table_schema = DATABASE());

SET @sql = IF(@col_exists = 0, 
              'ALTER TABLE users ADD COLUMN status ENUM(''active'', ''inactive'', ''banned'') DEFAULT ''active''', 
              'SELECT ''Column status already exists'' as message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Check and add last_login column if it doesn't exist
SET @col_exists = (SELECT COUNT(*) FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'last_login' 
                   AND table_schema = DATABASE());

SET @sql = IF(@col_exists = 0, 
              'ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL', 
              'SELECT ''Column last_login already exists'' as message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Check and add is_verified column if it doesn't exist
SET @col_exists = (SELECT COUNT(*) FROM information_schema.columns 
                   WHERE table_name = 'users' AND column_name = 'is_verified' 
                   AND table_schema = DATABASE());

SET @sql = IF(@col_exists = 0, 
              'ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT FALSE', 
              'SELECT ''Column is_verified already exists'' as message');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;