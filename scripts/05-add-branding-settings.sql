USE courier_service;
ALTER TABLE settings 
  ADD UNIQUE KEY unique_setting_key (setting_key);
SELECT * FROM settings WHERE setting_key LIKE 'company_%' OR setting_key LIKE '%_url' OR setting_key='primary_color';
DESCRIBE orders;

-- Add branding settings
INSERT INTO settings (setting_key, setting_value) VALUES
('company_name', 'JINGO EXPRESS DELIVERY'),
('company_tagline', 'Fast & Reliable Logistics Solutions'),
('company_email', 'info@faster.com'),
('company_phone', '+012 345 6789'),
('company_address', '123 Logistics Ave, Shipping City, SC 12345'),
('company_about', 'We provide comprehensive logistics solutions with a focus on speed, safety, and reliability.'),
('company_logo_url', '/logo.png'),
('primary_color', '#FF4800'),
('facebook_url', 'https://facebook.com'),
('twitter_url', 'https://twitter.com'),
('linkedin_url', 'https://linkedin.com'),
('instagram_url', 'https://instagram.com'),
('youtube_url', 'https://youtube.com')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
