USE courier_service;

-- Insert default admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@courier.com', 'admin123', 'admin');

-- Insert default pricing settings
INSERT INTO settings (setting_key, setting_value) VALUES
('price_standard', '10.00'),
('price_express', '25.00'),
('price_overnight', '50.00'),
('tax_rate', '0.00');

-- Insert sample customer (password: customer123)
INSERT INTO users (name, email, password, role) VALUES
('John Doe', 'customer@example.com', 'customer123', 'customer');
