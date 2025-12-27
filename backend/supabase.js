import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get the directory of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file from backend directory
dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const supabaseAnonKey = process.env.SUPABASE_KEY;

// Validate required environment variables
if (!supabaseUrl) {
  console.error('❌ Error: SUPABASE_URL is missing in .env file');
  console.error('📝 Please create a .env file in the backend directory with your Supabase credentials');
  console.error('📋 Copy backend/.env.example to backend/.env and fill in your values');
  throw new Error('Missing SUPABASE_URL in .env file. Please check your .env file.');
}

if (!supabaseServiceKey) {
  console.error('❌ Error: SUPABASE_SERVICE_KEY is missing in .env file');
  console.error('📝 Get your service role key from Supabase Dashboard → Settings → API');
  throw new Error('Missing SUPABASE_SERVICE_KEY in .env file. Please check your .env file.');
}

if (!supabaseAnonKey) {
  console.warn('⚠️  Warning: SUPABASE_KEY (anon key) not found. Some features may not work.');
}

// Create Supabase client with service role key for admin operations
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Create Supabase client with anon key for user operations (optional)
export const supabaseAnon = supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
      },
    })
  : null;

