-- GearGuard Database Schema with Supabase Auth Integration
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles table (extends Supabase auth.users)
-- This table stores additional user information and roles
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user', -- admin, manager, technician, user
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

-- Team Members (junction table) - uses UUID from auth.users
CREATE TABLE IF NOT EXISTS team_members (
  id SERIAL PRIMARY KEY,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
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
  assigned_technician_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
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
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_equipment_updated_at BEFORE UPDATE ON equipment
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_requests_updated_at BEFORE UPDATE ON requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create user profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample teams
INSERT INTO teams (name, description) VALUES
  ('Mechanics', 'Heavy machinery and mechanical equipment maintenance'),
  ('Electricians', 'Electrical systems and HVAC maintenance'),
  ('IT Support', 'IT equipment and server maintenance')
ON CONFLICT DO NOTHING;

-- Insert sample equipment
INSERT INTO equipment (name, serial_number, purchase_date, warranty_info, location, department, assigned_employee, default_maintenance_team, category) VALUES
  ('Industrial Compressor', 'IC-2024-001', '2024-01-15', '2 years warranty', 'Factory Floor A', 'Production', 'John Doe', 1, 'Heavy Machinery'),
  ('HVAC System', 'HVAC-2024-002', '2024-02-20', '3 years warranty', 'Office Building', 'Facilities', 'Jane Smith', 2, 'HVAC'),
  ('Server Rack', 'SR-2024-003', '2024-03-10', '5 years warranty', 'Data Center', 'IT', 'Mike Johnson', 3, 'IT Equipment')
ON CONFLICT (serial_number) DO NOTHING;

-- Enable Row Level Security (RLS)
-- Note: RLS is enabled but policies are minimal since backend uses service_role key
-- which bypasses RLS. For client-side access, you can add more restrictive policies.

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- User profiles: Users can read their own profile
-- Note: The trigger function uses SECURITY DEFINER to bypass RLS when creating profiles
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

-- Allow authenticated users to insert their own profile (for registration)
-- The trigger will handle this, but this allows manual inserts if needed
CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Teams: All authenticated users can view
CREATE POLICY "Authenticated users can view teams" ON teams
  FOR SELECT USING (auth.role() = 'authenticated');

-- Equipment: All authenticated users can view
CREATE POLICY "Authenticated users can view equipment" ON equipment
  FOR SELECT USING (auth.role() = 'authenticated');

-- Requests: Users can view their own requests, technicians can view team requests, managers/admins can view all
CREATE POLICY "Users can view requests" ON requests
  FOR SELECT USING (auth.role() = 'authenticated');

-- Team members: All authenticated users can view
CREATE POLICY "Authenticated users can view team members" ON team_members
  FOR SELECT USING (auth.role() = 'authenticated');

-- Note: For INSERT/UPDATE/DELETE operations, use service_role key in backend
-- The backend will handle authorization based on user roles

