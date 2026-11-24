import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const configured = Boolean(url && key && url.startsWith('https://'));
export const db = createClient(url || 'https://example.supabase.co', key || 'placeholder', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
export type PublicStatus = { status: string; registration_closes_at: string | null; title?: string; rules_notes?: string | null };
export type RegistrationResult = { existing: boolean; raffle_number: number; protocol: string };
