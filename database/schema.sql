-- ============================================================
-- SmashCraft Burgers & Sliders - MySQL Database Setup Script
-- Database: foodhub
-- ============================================================

CREATE DATABASE IF NOT EXISTS foodhub;
USE foodhub;

-- Drop tables if re-running from scratch (order matters due to foreign keys)
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS dishes;
DROP TABLE IF EXISTS users;

-- 0. Users Table (Admin Role)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin'
);

INSERT INTO users (username, password, role) VALUES
  ('admin', 'admin123', 'admin');

-- 1. Dishes Table
CREATE TABLE dishes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255) NOT NULL,
  price INT NOT NULL,
  category VARCHAR(50) NOT NULL,
  image_url VARCHAR(500) NULL,
  available TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Orders Table
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  total INT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Order Items Table
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  dish_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE RESTRICT
);

-- ============================================================
-- Seed Data: 10 Dishes across 5 Categories (Rs. prices)
-- ============================================================
INSERT INTO dishes (name, description, price, category, image_url, available) VALUES
  ('Classic Crunch Zinger', 'Crispy spiced chicken thigh, iceberg lettuce, and signature garlic mayo in a toasted brioche bun.', 650, 'Zinger Burgers', 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', 1),
  ('Jalapeno Melt Zinger', 'Fiery zinger fillet topped with melted cheddar, pickled jalapenos, and chipotle sauce.', 750, 'Zinger Burgers', 'https://images.unsplash.com/photo-1513185158878-8d8c2a2a3da3?auto=format&fit=crop&w=800&q=80', 1),

  ('Double Oklahoma Smash', 'Two lacy-edged smashed beef patties seared with thin onions, double American cheese, and house burger sauce.', 950, 'Beef Smash', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', 1),
  ('Truffle Mushroom Smash', 'Juicy smashed beef patty, sauteed button mushrooms, swiss cheese, and roasted garlic aioli.', 1100, 'Beef Smash', 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80', 1),
  ('Classic Single Smash', 'Crispy-edged smashed beef patty with cheddar, dill pickles, diced onions, and mustard-ketchup glaze.', 720, 'Beef Smash', 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80', 1),

  ('Crispy Chicken Cheese', 'Golden fried chicken breast layered with double cheddar slice, coleslaw, and smoky mayo.', 680, 'Chicken Cheese', 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80', 1),
  ('Smokey BBQ Chicken Cheese', 'Char-grilled chicken fillet glazed in hickory BBQ sauce with mozzarella and crispy onion rings.', 740, 'Chicken Cheese', 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80', 0),

  ('Beef Slider Trio', 'Three mini smashed beef sliders with melted cheddar, caramelized onions, and house pickle.', 850, 'Mini Sliders', 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=800&q=80', 1),
  ('Zinger Mini Sliders', 'Three bite-sized crispy zinger sliders drizzled with spicy dynamite sauce and slaw.', 780, 'Mini Sliders', 'https://images.unsplash.com/photo-1521305916504-4a1121188589?auto=format&fit=crop&w=800&q=80', 1),

  ('Loaded Cajun Fries', 'Crispy skin-on fries tossed in cajun spice, topped with warm cheese sauce and jalapenos.', 420, 'Sides & Drinks', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80', 1);

-- Quick verification queries
SELECT * FROM dishes;
SELECT * FROM orders;
SELECT * FROM order_items;
