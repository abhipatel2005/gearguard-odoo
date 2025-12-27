-- Fix RLS Policies to prevent infinite recursion
-- Run this in Supabase SQL Editor if you're getting recursion errors

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;

-- Recreate simple policies that don't cause recursion
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

-- Users can insert their own profile (for registration)
CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Note: The trigger function handle_new_user() uses SECURITY DEFINER
-- which allows it to bypass RLS when creating profiles automatically.
-- The backend uses service_role key which also bypasses RLS.

