-- Create NIN Verification Database
CREATE DATABASE IF NOT EXISTS nin_verification_db;
USE nin_verification_db;

-- Roles Table
CREATE TABLE IF NOT EXISTS roles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) UNIQUE NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  organization VARCHAR(100),
  role_id INT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- NIN Records Table
CREATE TABLE IF NOT EXISTS nin_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nin VARCHAR(20) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  last_name VARCHAR(100) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(10),
  phone_number VARCHAR(20),
  email VARCHAR(100),
  address VARCHAR(255),
  photo_path VARCHAR(255),
  registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_nin (nin)
);

-- Verification Logs Table
CREATE TABLE IF NOT EXISTS verification_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  nin VARCHAR(20) NOT NULL,
  verification_type VARCHAR(50),
  status VARCHAR(20),
  ip_address VARCHAR(45),
  user_agent TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Permissions Table
CREATE TABLE IF NOT EXISTS permissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) UNIQUE NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Role Permissions Table
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT NOT NULL,
  permission_id INT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id),
  FOREIGN KEY (permission_id) REFERENCES permissions(id)
);

-- Insert default roles
INSERT IGNORE INTO roles (id, name, description) VALUES 
(1, 'NCRA_ADMIN', 'NCRA Administrator - Full system access'),
(2, 'BANK_OFFICER', 'Bank Officer - Can verify NINs'),
(3, 'TELECOM_OFFICER', 'Telecom Officer - Can verify NINs'),
(4, 'SUPER_ADMIN', 'Super Admin - System owner with complete control');

-- Insert default permissions
INSERT IGNORE INTO permissions (name, description) VALUES 
('view_nin', 'Can view NIN records'),
('verify_nin', 'Can verify NIN'),
('add_nin', 'Can add NIN records'),
('edit_nin', 'Can edit NIN records'),
('delete_nin', 'Can delete NIN records'),
('view_logs', 'Can view verification logs'),
('manage_users', 'Can manage users'),
('manage_roles', 'Can manage roles'),
('export_data', 'Can export data');

-- Insert default role permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES 
(2, 1), (2, 3),
(3, 1), (3, 3),
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9),
(4, 1), (4, 2), (4, 3), (4, 4), (4, 5), (4, 6), (4, 7), (4, 8), (4, 9);
