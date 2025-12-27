-- GearGuard Database Schema for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (if not using Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user', -- admin, manager, technician, user
  password_hash VARCHAR(255), -- if using custom auth
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Teams table
CREATE TABLE IF NOT EXISTS teams (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Team Members (junction table)
CREATE TABLE IF NOT EXISTS team_members (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- Equipment table
CREATE TABLE IF NOT EXISTS equipment (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  serial_number VARCHAR(255) UNIQUE NOT NULL,
  purchase_date DATE,
  warranty_info TEXT,
  location VARCHAR(255) NOT NULL,
  department VARCHAR(255),
  assigned_employee VARCHAR(255),
  default_maintenance_team INTEGER REFERENCES teams(id),
  category VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active', -- active, inactive, scrapped
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Maintenance Requests table
CREATE TABLE IF NOT EXISTS requests (
  id SERIAL PRIMARY KEY,
  subject VARCHAR(255) NOT NULL,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- corrective, preventive
  scheduled_date DATE NOT NULL,
  duration DECIMAL(10, 2), -- in hours
  status VARCHAR(50) NOT NULL DEFAULT 'new', -- new, in_progress, repaired, scrap
  maintenance_team INTEGER NOT NULL REFERENCES teams(id),
  assigned_technician_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_equipment_team ON equipment(default_maintenance_team);
CREATE INDEX IF NOT EXISTS idx_requests_equipment ON requests(equipment_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_team ON requests(maintenance_team);
CREATE INDEX IF NOT EXISTS idx_requests_technician ON requests(assigned_technician_id);
CREATE INDEX IF NOT EXISTS idx_requests_scheduled_date ON requests(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_team_members_team ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user ON team_members(user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_equipment_updated_at BEFORE UPDATE ON equipment
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_requests_updated_at BEFORE UPDATE ON requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample users
INSERT INTO users (name, email, role) VALUES
  ('Admin User', 'admin@example.com', 'admin'),
  ('John Manager', 'manager@example.com', 'manager'),
  ('Tom Technician', 'technician@example.com', 'technician'),
  ('Jane User', 'user@example.com', 'user'),
  ('Sarah Connor', 'sarah@example.com', 'technician'),
  ('David Lee', 'david@example.com', 'technician'),
  ('Alex Chen', 'alex@example.com', 'technician')
ON CONFLICT (email) DO NOTHING;

-- Insert sample teams
INSERT INTO teams (name, description) VALUES
  ('Mechanics', 'Heavy machinery and mechanical equipment maintenance'),
  ('Electricians', 'Electrical systems and HVAC maintenance'),
  ('IT Support', 'IT equipment and server maintenance')
ON CONFLICT DO NOTHING;

-- Insert sample team members (assuming user IDs start from 1)
INSERT INTO team_members (team_id, user_id) VALUES
  (1, 2), -- Tom Technician in Mechanics
  (1, 4), -- Sarah Connor in Mechanics
  (2, 5), -- David Lee in Electricians
  (3, 6)  -- Alex Chen in IT Support
ON CONFLICT DO NOTHING;

-- Insert sample equipment
INSERT INTO equipment (name, serial_number, purchase_date, warranty_info, location, department, assigned_employee, default_maintenance_team, category) VALUES
  ('Industrial Compressor', 'IC-2024-001', '2024-01-15', '2 years warranty', 'Factory Floor A', 'Production', 'John Doe', 1, 'Heavy Machinery'),
  ('HVAC System', 'HVAC-2024-002', '2024-02-20', '3 years warranty', 'Office Building', 'Facilities', 'Jane Smith', 2, 'HVAC'),
  ('Server Rack', 'SR-2024-003', '2024-03-10', '5 years warranty', 'Data Center', 'IT', 'Mike Johnson', 3, 'IT Equipment')
ON CONFLICT (serial_number) DO NOTHING;

-- Insert sample requests
INSERT INTO requests (subject, equipment_id, type, scheduled_date, status, maintenance_team, assigned_technician_id, duration) VALUES
  ('Compressor overheating', 1, 'corrective', '2024-12-20', 'new', 1, NULL, NULL),
  ('Monthly HVAC inspection', 2, 'preventive', '2024-12-25', 'new', 2, NULL, NULL),
  ('Server maintenance', 3, 'preventive', '2024-12-28', 'in_progress', 3, 6, NULL),
  ('Electrical panel repair', 2, 'corrective', '2024-12-18', 'repaired', 2, 5, 2.5)
ON CONFLICT DO NOTHING;

-- Enable Row Level Security (RLS) - Optional but recommended
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Create policies (adjust based on your security requirements)
-- For now, allow all operations for authenticated users
CREATE POLICY "Allow all for authenticated users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON teams FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON equipment FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON requests FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated users" ON team_members FOR ALL USING (true);

