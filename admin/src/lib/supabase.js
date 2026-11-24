import { createClient } from '@supabase/supabase-js';
const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
let client = null;
try {
  if (url && key && /^https:\/\/[a-z0-9.-]+\.supabase\.co\/?$/i.test(url)) {
    client = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  }
} catch { client = null; }
export const configured = Boolean(client);
export const supabase = client;
export const errMsg = error => error?.message || error?.error_description || String(error || 'Erro desconhecido');
