-- =========================================================================
-- Electricity Board (EB) Billing System - Database Schema (MySQL 8)
-- =========================================================================

CREATE DATABASE IF NOT EXISTS `eb_billing_db`;
USE `eb_billing_db`;

-- Users Table
CREATE TABLE IF NOT EXISTS `users` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `email` VARCHAR(100) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20),
    `role` VARCHAR(20) NOT NULL,
    `active` BOOLEAN DEFAULT TRUE,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Customers Table
CREATE TABLE IF NOT EXISTS `customers` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `customer_number` VARCHAR(50) NOT NULL UNIQUE,
    `user_id` BIGINT UNIQUE,
    `full_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `address` VARCHAR(255) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `state` VARCHAR(100) NOT NULL,
    `pincode` VARCHAR(10) NOT NULL,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Meters Table
CREATE TABLE IF NOT EXISTS `meters` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `meter_number` VARCHAR(50) NOT NULL UNIQUE,
    `customer_id` BIGINT NOT NULL,
    `connection_type` VARCHAR(20) NOT NULL,
    `phase_type` VARCHAR(20) NOT NULL,
    `sanctioned_load_kw` DOUBLE NOT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    `installation_date` DATE NOT NULL,
    `initial_reading` DOUBLE DEFAULT 0.0,
    `current_reading` DOUBLE DEFAULT 0.0,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE
);

-- Tariff Slabs Table
CREATE TABLE IF NOT EXISTS `tariff_slabs` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `connection_type` VARCHAR(20) NOT NULL,
    `from_unit` INT NOT NULL,
    `to_unit` INT NOT NULL,
    `rate_per_unit` DOUBLE NOT NULL,
    `fixed_charge` DOUBLE DEFAULT 0.0,
    `tax_percentage` DOUBLE DEFAULT 5.0,
    `subsidy_per_unit` DOUBLE DEFAULT 0.0,
    `description` VARCHAR(255),
    `active` BOOLEAN DEFAULT TRUE
);

-- Meter Readings Table
CREATE TABLE IF NOT EXISTS `meter_readings` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `meter_id` BIGINT NOT NULL,
    `previous_reading` DOUBLE NOT NULL,
    `current_reading` DOUBLE NOT NULL,
    `units_consumed` DOUBLE NOT NULL,
    `reading_date` DATE NOT NULL,
    `billing_month` VARCHAR(10) NOT NULL,
    `recorded_by` VARCHAR(100),
    `notes` VARCHAR(255),
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`meter_id`) REFERENCES `meters`(`id`) ON DELETE CASCADE
);

-- Bills Table
CREATE TABLE IF NOT EXISTS `bills` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `bill_number` VARCHAR(50) NOT NULL UNIQUE,
    `customer_id` BIGINT NOT NULL,
    `meter_id` BIGINT NOT NULL,
    `reading_id` BIGINT,
    `billing_month` VARCHAR(10) NOT NULL,
    `bill_date` DATE NOT NULL,
    `due_date` DATE NOT NULL,
    `previous_reading` DOUBLE NOT NULL,
    `current_reading` DOUBLE NOT NULL,
    `units_consumed` DOUBLE NOT NULL,
    `energy_charges` DOUBLE NOT NULL,
    `fixed_charges` DOUBLE NOT NULL,
    `tax_amount` DOUBLE NOT NULL,
    `subsidy_amount` DOUBLE DEFAULT 0.0,
    `late_fee` DOUBLE DEFAULT 0.0,
    `total_amount` DOUBLE NOT NULL,
    `paid_amount` DOUBLE DEFAULT 0.0,
    `balance_amount` DOUBLE NOT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    `slab_breakdown_json` TEXT,
    `paid_at` DATETIME,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`meter_id`) REFERENCES `meters`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`reading_id`) REFERENCES `meter_readings`(`id`) ON DELETE SET NULL
);

-- Payments Table
CREATE TABLE IF NOT EXISTS `payments` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `transaction_id` VARCHAR(100) NOT NULL UNIQUE,
    `receipt_number` VARCHAR(50) NOT NULL UNIQUE,
    `bill_id` BIGINT NOT NULL,
    `customer_id` BIGINT NOT NULL,
    `amount` DOUBLE NOT NULL,
    `payment_method` VARCHAR(30) NOT NULL,
    `payment_status` VARCHAR(20) NOT NULL DEFAULT 'SUCCESS',
    `razorpay_order_id` VARCHAR(100),
    `razorpay_payment_id` VARCHAR(100),
    `razorpay_signature` VARCHAR(255),
    `remarks` VARCHAR(255),
    `paid_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`bill_id`) REFERENCES `bills`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE
);

-- Complaints Table
CREATE TABLE IF NOT EXISTS `complaints` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `ticket_number` VARCHAR(50) NOT NULL UNIQUE,
    `customer_id` BIGINT NOT NULL,
    `meter_id` BIGINT,
    `category` VARCHAR(30) NOT NULL,
    `subject` VARCHAR(150) NOT NULL,
    `description` TEXT NOT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    `priority` VARCHAR(20) DEFAULT 'MEDIUM',
    `admin_remarks` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `resolved_at` DATETIME,
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`meter_id`) REFERENCES `meters`(`id`) ON DELETE SET NULL
);
