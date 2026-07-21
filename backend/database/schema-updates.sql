-- Optional schema updates for Jeevansathi backend
-- Run in MySQL: USE jeevansathi_db; then execute as needed

-- Blog banner image
ALTER TABLE blogs ADD COLUMN banner VARCHAR(255) DEFAULT NULL AFTER image;
ALTER TABLE members
  ADD COLUMN profile_for VARCHAR(50) DEFAULT 'Self' AFTER occupation_id;

-- Ensure contact_us table exists for help form
CREATE TABLE IF NOT EXISTS contact_us (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
