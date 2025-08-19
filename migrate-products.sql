-- Product Data Migration Script
-- Run this in your Supabase SQL Editor to populate the products table

-- Insert product data from the existing JavaScript products array
INSERT INTO products (id, title, price, description, image_url, category, rating, stock, created_at, updated_at) VALUES
(1, 'Premium Wireless Headphones', 199.99, 'Experience crystal-clear sound with our premium wireless headphones. Features noise cancellation and 30-hour battery life.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Electronics', 4.8, 15, NOW(), NOW()),

(2, 'Smart Fitness Watch', 149.99, 'Track your fitness goals with our advanced smart watch. Monitors heart rate, sleep patterns, and includes GPS tracking.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Electronics', 4.5, 20, NOW(), NOW()),

(3, 'Ergonomic Office Chair', 249.99, 'Work in comfort with our ergonomic office chair. Adjustable height, lumbar support, and breathable mesh back.', 'https://images.unsplash.com/photo-1505843513577-22bb7d21e455?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Furniture', 4.7, 8, NOW(), NOW()),

(4, 'Organic Cotton T-Shirt', 29.99, 'Stay comfortable and eco-friendly with our 100% organic cotton t-shirt. Available in multiple colors and sizes.', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Clothing', 4.3, 50, NOW(), NOW()),

(5, 'Professional DSLR Camera', 899.99, 'Capture stunning photos with our professional DSLR camera. Includes 24.1MP sensor and 4K video recording.', 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Electronics', 4.9, 5, NOW(), NOW()),

(6, 'Stainless Steel Water Bottle', 24.99, 'Stay hydrated with our insulated stainless steel water bottle. Keeps drinks cold for 24 hours or hot for 12 hours.', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Accessories', 4.6, 30, NOW(), NOW()),

(7, 'Handcrafted Ceramic Mug', 19.99, 'Enjoy your morning coffee in our beautiful handcrafted ceramic mug. Each piece is unique and made by local artisans.', 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Home', 4.4, 25, NOW(), NOW()),

(8, 'Bluetooth Portable Speaker', 79.99, 'Take your music anywhere with our waterproof Bluetooth speaker. Features 12-hour battery life and rich, immersive sound.', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 'Electronics', 4.5, 18, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  price = EXCLUDED.price,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  category = EXCLUDED.category,
  rating = EXCLUDED.rating,
  stock = EXCLUDED.stock,
  updated_at = NOW();

-- Update the sequence to continue from the highest ID
SELECT setval('products_id_seq', (SELECT MAX(id) FROM products));

-- Verify the data was inserted correctly
SELECT id, title, price, category, stock FROM products ORDER BY id;