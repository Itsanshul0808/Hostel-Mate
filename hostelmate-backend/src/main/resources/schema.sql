-- =============================================
-- HOSTELMATE Database Schema
-- MySQL 8.0+ Compatible
-- =============================================

CREATE DATABASE IF NOT EXISTS hostelmatedb;
USE hostelmatedb;

-- ── Users ──────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    phone       VARCHAR(15),
    role        ENUM('STUDENT', 'ADMIN') NOT NULL DEFAULT 'STUDENT',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Hostels ────────────────────────────────
CREATE TABLE IF NOT EXISTS hostels (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    address         TEXT NOT NULL,
    city            VARCHAR(100) NOT NULL,
    description     TEXT,
    amenities       TEXT,
    price_per_month DECIMAL(10,2) NOT NULL,
    total_rooms     INT NOT NULL DEFAULT 0,
    available_rooms INT NOT NULL DEFAULT 0,
    gender_type     ENUM('MALE','FEMALE','CO-ED') NOT NULL DEFAULT 'CO-ED',
    image_url       VARCHAR(500),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Rooms ──────────────────────────────────
CREATE TABLE IF NOT EXISTS rooms (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    hostel_id   BIGINT NOT NULL,
    room_number VARCHAR(20) NOT NULL,
    room_type   ENUM('SINGLE','DOUBLE','TRIPLE','DORMITORY') NOT NULL DEFAULT 'SINGLE',
    floor_no    INT DEFAULT 1,
    price       DECIMAL(10,2) NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_room_hostel FOREIGN KEY (hostel_id) REFERENCES hostels(id) ON DELETE CASCADE
);

-- ── Mess Plans ─────────────────────────────
CREATE TABLE IF NOT EXISTS mess_plans (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    plan_name        VARCHAR(100) NOT NULL,
    plan_type        ENUM('VEG','NON_VEG','BOTH') NOT NULL DEFAULT 'VEG',
    price_per_month  DECIMAL(10,2) NOT NULL,
    meals_per_day    INT NOT NULL DEFAULT 3,
    menu_description TEXT,
    is_active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Rental Items ───────────────────────────
CREATE TABLE IF NOT EXISTS rental_items (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    item_name       VARCHAR(150) NOT NULL,
    category        VARCHAR(100),
    description     TEXT,
    price_per_day   DECIMAL(8,2) NOT NULL,
    total_stock     INT NOT NULL DEFAULT 0,
    available_stock INT NOT NULL DEFAULT 0,
    image_url       VARCHAR(500),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Payments ───────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    amount          DECIMAL(10,2) NOT NULL,
    payment_method  VARCHAR(50) DEFAULT 'ONLINE',
    status          ENUM('PENDING','SUCCESS','FAILED') NOT NULL DEFAULT 'PENDING',
    transaction_id  VARCHAR(100) UNIQUE,
    description     TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ── Bookings ───────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    room_id     BIGINT NOT NULL,
    payment_id  BIGINT,
    check_in    DATE NOT NULL,
    check_out   DATE,
    total_amount DECIMAL(10,2),
    status      ENUM('PENDING','CONFIRMED','CANCELLED','COMPLETED') NOT NULL DEFAULT 'PENDING',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_user    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    CONSTRAINT fk_booking_room    FOREIGN KEY (room_id)    REFERENCES rooms(id)    ON DELETE CASCADE,
    CONSTRAINT fk_booking_payment FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE SET NULL
);

-- ── Subscriptions ──────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT NOT NULL,
    mess_plan_id BIGINT NOT NULL,
    payment_id   BIGINT,
    start_date   DATE NOT NULL,
    end_date     DATE NOT NULL,
    total_amount DECIMAL(10,2),
    status       ENUM('ACTIVE','EXPIRED','CANCELLED') NOT NULL DEFAULT 'ACTIVE',
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sub_user     FOREIGN KEY (user_id)      REFERENCES users(id)      ON DELETE CASCADE,
    CONSTRAINT fk_sub_plan     FOREIGN KEY (mess_plan_id) REFERENCES mess_plans(id) ON DELETE CASCADE,
    CONSTRAINT fk_sub_payment  FOREIGN KEY (payment_id)   REFERENCES payments(id)   ON DELETE SET NULL
);

-- ── Rentals ────────────────────────────────
CREATE TABLE IF NOT EXISTS rentals (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT NOT NULL,
    rental_item_id BIGINT NOT NULL,
    payment_id     BIGINT,
    start_date     DATE NOT NULL,
    end_date       DATE NOT NULL,
    total_cost     DECIMAL(10,2) NOT NULL,
    status         ENUM('PENDING','ACTIVE','RETURNED','CANCELLED') NOT NULL DEFAULT 'PENDING',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rental_user    FOREIGN KEY (user_id)        REFERENCES users(id)        ON DELETE CASCADE,
    CONSTRAINT fk_rental_item    FOREIGN KEY (rental_item_id) REFERENCES rental_items(id) ON DELETE CASCADE,
    CONSTRAINT fk_rental_payment FOREIGN KEY (payment_id)     REFERENCES payments(id)     ON DELETE SET NULL
);

-- ── Indexes ────────────────────────────────
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_room   ON bookings(room_id);
CREATE INDEX IF NOT EXISTS idx_rentals_user    ON rentals(user_id);
CREATE INDEX IF NOT EXISTS idx_subs_user       ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user   ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_rooms_hostel    ON rooms(hostel_id);
