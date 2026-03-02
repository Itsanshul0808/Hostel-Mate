-- =============================================
-- HOSTELMATE Seed Data
-- =============================================

USE hostelmatedb;

-- Admin user (password: Admin@123 BCrypt encoded)
INSERT IGNORE INTO users (name, email, password, phone, role) VALUES
('Admin User', 'admin@hostelmate.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh1q', '9999999999', 'ADMIN');

-- Sample Students (password: Student@123 BCrypt encoded)
INSERT IGNORE INTO users (name, email, password, phone, role) VALUES
('Arjun Sharma',   'arjun@student.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh1q', '9876543210', 'STUDENT'),
('Priya Patel',    'priya@student.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh1q', '9876543211', 'STUDENT'),
('Rahul Verma',    'rahul@student.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh1q', '9876543212', 'STUDENT');

-- Sample Hostels
INSERT IGNORE INTO hostels (name, address, city, description, amenities, price_per_month, total_rooms, available_rooms, gender_type) VALUES
('Sunrise PG', '12, MG Road', 'Bangalore', 'Premium PG with AC rooms, 24/7 security, and home-cooked meals.', 'WiFi,AC,Laundry,CCTV,Meals', 8500.00, 20, 14, 'CO-ED'),
('Green Valley Hostel', '45, SV Nagar', 'Pune', 'Budget-friendly hostel near universities with all basic amenities.', 'WiFi,Laundry,CCTV,Gym', 5500.00, 30, 22, 'MALE'),
('Elite Women PG', '88, Civil Lines', 'Delhi', 'Safe and secure PG exclusively for women students.', 'WiFi,AC,CCTV,Meals,Security', 9500.00, 15, 8, 'FEMALE'),
('Campus View Hostel', '3, University Road', 'Hyderabad', 'Student hostel 200m from campus. Walking distance to college.', 'WiFi,Laundry,Study Room,Cafeteria', 6000.00, 25, 18, 'CO-ED'),
('Comfort Stay PG', '77, Koramangala', 'Bangalore', 'Modern PG with fully furnished rooms and great amenities.', 'WiFi,AC,Gym,Laundry,CCTV', 11000.00, 12, 5, 'CO-ED');

-- Sample Rooms for Hostel 1
INSERT IGNORE INTO rooms (hostel_id, room_number, room_type, floor_no, price, is_available) VALUES
(1, '101', 'SINGLE', 1, 8500.00, TRUE),
(1, '102', 'DOUBLE', 1, 7000.00, TRUE),
(1, '103', 'DOUBLE', 1, 7000.00, FALSE),
(1, '201', 'SINGLE', 2, 8500.00, TRUE),
(1, '202', 'TRIPLE', 2, 5500.00, TRUE);

-- Sample Rooms for Hostel 2
INSERT IGNORE INTO rooms (hostel_id, room_number, room_type, floor_no, price, is_available) VALUES
(2, '101', 'SINGLE', 1, 5500.00, TRUE),
(2, '102', 'DOUBLE', 1, 4500.00, TRUE),
(2, '201', 'DORMITORY', 2, 3000.00, TRUE),
(2, '202', 'DORMITORY', 2, 3000.00, FALSE);

-- Sample Rooms for Hostel 3
INSERT IGNORE INTO rooms (hostel_id, room_number, room_type, floor_no, price, is_available) VALUES
(3, '101', 'SINGLE', 1, 9500.00, TRUE),
(3, '102', 'DOUBLE', 1, 8000.00, TRUE),
(3, '201', 'SINGLE', 2, 9500.00, FALSE);

-- Mess Plans
INSERT IGNORE INTO mess_plans (plan_name, plan_type, price_per_month, meals_per_day, menu_description) VALUES
('Veg Basic', 'VEG', 2000.00, 2, 'Breakfast & Dinner. Dal, Rice, Roti, Sabzi, Salad'),
('Veg Premium', 'VEG', 3000.00, 3, 'Breakfast, Lunch & Dinner. Full vegetarian menu with desserts on Sunday'),
('Non-Veg Standard', 'NON_VEG', 3500.00, 3, 'Breakfast, Lunch & Dinner. Includes chicken/fish thrice a week'),
('Special Diet Plan', 'BOTH', 4000.00, 3, 'Customizable daily menu. South Indian & North Indian options. Diet-friendly');

-- Rental Items
INSERT IGNORE INTO rental_items (item_name, category, description, price_per_day, total_stock, available_stock) VALUES
('Refrigerator (Single Door)', 'Appliance',    'Energy-efficient 165L single door refrigerator', 15.00, 10, 8),
('Refrigerator (Double Door)', 'Appliance',    '280L double door refrigerator with freezer',     25.00,  5, 4),
('Single Mattress',            'Furniture',    'Comfortable 5-inch orthopedic foam mattress',    10.00, 20, 16),
('Double Mattress',            'Furniture',    'Premium 6-inch double bed mattress',             17.00, 10, 7),
('Study Table',                'Furniture',    'Wooden study table with drawer and shelf',       12.00, 15, 11),
('Study Chair',                'Furniture',    'Ergonomic cushioned study chair',                 8.00, 20, 14),
('Table Fan',                  'Appliance',    'High-speed 3-blade table fan',                    5.00, 15, 10),
('Wardrobe (2-door)',          'Furniture',    'Steel 2-door wardrobe with lock',                18.00,  8, 5),
('Bucket & Mug Set',           'Accessories',  'Plastic bucket 20L + mug set',                   2.00, 30, 28),
('Water Purifier',             'Appliance',    'RO water purifier with UV filter',               20.00,  6, 4);
