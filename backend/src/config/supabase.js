import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

export const hasSupabase =
  Boolean(env.supabase.url) && Boolean(env.supabase.serviceRoleKey);

export const supabase = hasSupabase
  ? createClient(env.supabase.url, env.supabase.serviceRoleKey, {
      auth: { persistSession: false },
    })
  : null;

export default supabase;
