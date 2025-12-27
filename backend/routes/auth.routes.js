import express from 'express';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';
import { authenticateToken } from '../middleware/auth.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from backend/.env
dotenv.config({ path: join(__dirname, '..', '.env') });

const router = express.Router();

// Validate environment variables
if (!process.env.SUPABASE_URL) {
  throw new Error('Missing SUPABASE_URL environment variable. Please check your .env file.');
}
if (!process.env.SUPABASE_KEY) {
  throw new Error('Missing SUPABASE_KEY environment variable. Please check your .env file.');
}
// Check for either SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SERVICE_KEY
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
if (!serviceRoleKey) {
  throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SERVICE_KEY environment variable. Please check your .env file.');
}

// Create Supabase client for auth operations (uses anon key)
const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: false,
    },
  }
);

// Create Supabase service role client (bypasses RLS)
const supabaseService = createClient(
  process.env.SUPABASE_URL,
  serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Real login using Supabase Auth
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Sign in with Supabase Auth
    const { data: authData, error: authError } = await supabaseAuth.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return res.status(401).json({ error: authError.message || 'Invalid credentials' });
    }

    if (!authData.user) {
      return res.status(401).json({ error: 'Authentication failed' });
    }

    // Use service role client to bypass RLS when checking/creating profiles
    // Get user profile with role from user_profiles table
    let { data: profile, error: profileError } = await supabaseService
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      // If profile doesn't exist, wait a moment for trigger to create it
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Retry with service role
      const { data: retryProfile, error: retryError } = await supabaseService
        .from('user_profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (retryError || !retryProfile) {
        // Profile still doesn't exist, create one with default role using service role
        const { data: newProfile, error: createError } = await supabaseService
          .from('user_profiles')
          .insert([
            {
              id: authData.user.id,
              name: authData.user.email?.split('@')[0] || 'User',
              email: authData.user.email,
              role: 'user',
            },
          ])
          .select()
          .single();

        if (createError || !newProfile) {
          console.error('Error creating user profile:', createError);
          return res.status(500).json({ error: 'Failed to create user profile' });
        }
        
        profile = newProfile;
      } else {
        profile = retryProfile;
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: authData.user.id,
        email: authData.user.email,
        role: profile.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: authData.user.id,
        name: profile.name,
        email: authData.user.email,
        role: profile.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Register new user using Supabase Auth
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role = 'user' } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Validate role
    const validRoles = ['user', 'technician', 'manager', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be: user, technician, manager, or admin' });
    }

    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabaseAuth.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role,
        },
      },
    });

    if (authError) {
      return res.status(400).json({ error: authError.message || 'Registration failed' });
    }

    if (!authData.user) {
      return res.status(400).json({ error: 'Failed to create user' });
    }

    // User profile will be created automatically by the trigger
    // Wait a moment for trigger, then use service role to check/create if needed
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if profile exists (using service role to bypass RLS)
    const { data: existingProfile } = await supabaseService
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    // If profile doesn't exist, create it using service role
    if (!existingProfile) {
      const { error: createError } = await supabaseService
        .from('user_profiles')
        .insert([
          {
            id: authData.user.id,
            name,
            email,
            role,
          },
        ]);

      if (createError && createError.code !== '23505') {
        // Ignore duplicate key error (profile might have been created by trigger)
        console.error('Error creating user profile:', createError);
      }
    }

    res.json({
      message: 'Registration successful. Please check your email to verify your account.',
      user: {
        id: authData.user.id,
        name,
        email,
        role,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Get current user (requires authentication)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    // Get user from JWT token (set by authenticateToken middleware)
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Get user profile from database
    const { data: profile, error } = await supabaseAuth
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !profile) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    res.json({
      user: {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

export default router;

