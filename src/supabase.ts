import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Falhas na configuração jamais devem impedir a interface de aparecer.
const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
let client: SupabaseClient | null = null;
let configurationError = '';
try {
  if (!url || !key) {
    configurationError = 'Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não configuradas na Vercel.';
  } else {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) {
      throw new Error('A URL precisa ser a Project URL do Supabase, no formato https://...supabase.co');
    }
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
} catch (error) {
  configurationError = error instanceof Error ? error.message : 'Configuração inválida do Supabase.';
}
export const db = client;
export const configured = Boolean(client);
export const configMessage = configurationError;
export type PublicStatus = { status: string; registration_closes_at: string | null; title?: string; rules_notes?: string | null };
export type RegistrationResult = { existing: boolean; raffle_number: number; protocol: string };
