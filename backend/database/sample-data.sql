-- Sample Data for POS System
-- Run this after the main schema has been created

-- Sample Products
INSERT INTO products (name, sku, barcode, description, category, unit_price, cost_price, tax_rate) VALUES
('Coca Cola 500ml', 'COKE-500', '8901234567890', 'Coca Cola soft drink 500ml bottle', 'Beverages', 2.50, 1.80, 5.00),
('Lays Chips Classic', 'LAYS-CLS', '8901234567891', 'Lays Classic potato chips 50g', 'Snacks', 1.50, 1.00, 5.00),
('Milk 1L', 'MILK-1L', '8901234567892', 'Fresh whole milk 1 liter', 'Dairy', 3.00, 2.20, 2.00),
('White Bread', 'BREAD-WHT', '8901234567893', 'Fresh white bread loaf', 'Bakery', 2.00, 1.30, 2.00),
('Eggs 12pc', 'EGG-12', '8901234567894', 'Farm fresh eggs pack of 12', 'Dairy', 4.50, 3.20, 2.00),
('Rice 5kg', 'RICE-5KG', '8901234567895', 'Premium basmati rice 5kg', 'Groceries', 15.00, 11.00, 5.00),
('Olive Oil 1L', 'OIL-OLV-1L', '8901234567896', 'Extra virgin olive oil 1 liter', 'Cooking', 12.00, 9.00, 5.00),
('Tomato Ketchup', 'KTCP-TOM', '8901234567897', 'Heinz tomato ketchup 500g', 'Condiments', 3.50, 2.50, 5.00),
('Coffee Powder 200g', 'COFF-200', '8901234567898', 'Premium coffee powder 200g', 'Beverages', 8.00, 6.00, 5.00),
('Sugar 1kg', 'SUGR-1KG', '8901234567899', 'White refined sugar 1kg', 'Groceries', 2.50, 1.80, 2.00),
('Tea Bags 100pc', 'TEA-100', '8901234567800', 'Premium tea bags pack of 100', 'Beverages', 5.00, 3.50, 5.00),
('Butter 500g', 'BUTR-500', '8901234567801', 'Salted butter 500g pack', 'Dairy', 6.00, 4.50, 2.00),
('Mineral Water 1L', 'WATR-1L', '8901234567802', 'Packaged drinking water 1L', 'Beverages', 1.00, 0.60, 5.00),
('Chocolate Bar', 'CHOC-BAR', '8901234567803', 'Dairy milk chocolate bar 50g', 'Snacks', 2.00, 1.40, 5.00),
('Biscuits Pack', 'BISC-PCK', '8901234567804', 'Assorted biscuits 200g pack', 'Snacks', 3.00, 2.10, 5.00);

-- Initialize inventory for all products
INSERT INTO inventory (product_id, quantity, min_stock_level, max_stock_level)
SELECT 
    id,
    FLOOR(RANDOM() * 100 + 50)::INTEGER as quantity,
    10 as min_stock_level,
    1000 as max_stock_level
FROM products;

-- Add initial inventory history records
INSERT INTO inventory_history (product_id, quantity_change, quantity_after, transaction_type, notes, created_by)
SELECT 
    p.id,
    i.quantity,
    i.quantity,
    'stock_in',
    'Initial stock',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
FROM products p
JOIN inventory i ON i.product_id = p.id;

-- Sample barcode mappings (additional barcodes for products)
INSERT INTO barcode_mappings (product_id, barcode, barcode_type, is_primary)
SELECT 
    id,
    barcode,
    'EAN-13',
    true
FROM products
WHERE barcode IS NOT NULL;

-- Note: Orders will be created through the application
-- The above provides a good starting point for testing

-- Set some products to low stock for testing alerts
UPDATE inventory SET quantity = 5 
WHERE product_id IN (
    SELECT id FROM products 
    WHERE sku IN ('COKE-500', 'LAYS-CLS', 'WATR-1L')
);

-- Update inventory history for low stock items
INSERT INTO inventory_history (product_id, quantity_change, quantity_after, transaction_type, notes, created_by)
SELECT 
    i.product_id,
    5 - (SELECT quantity FROM inventory WHERE product_id = i.product_id),
    5,
    'adjustment',
    'Adjusted for testing low stock alerts',
    (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
FROM inventory i
WHERE i.product_id IN (
    SELECT id FROM products 
    WHERE sku IN ('COKE-500', 'LAYS-CLS', 'WATR-1L')
);
