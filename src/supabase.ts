import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const configured = Boolean(url && key && url.startsWith('https://'));
export const db = createClient(url || 'https://example.supabase.co', key || 'placeholder', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
export type Raffle = { id: string; title: string; description: string | null; prize: string; starts_at: string; ends_at: string; draw_at: string | null; status: 'draft'|'active'|'closed'|'drawn'; rules: string|null; created_at: string };
export type Participant = { id:string; raffle_id:string; full_name:string; phone:string; city:string; state:string; expected_due_date:string|null; created_at:string; consent_at:string };
export type Winner = { id:string; raffle_id:string; participant_id:string; drawn_at:string; participant?:{full_name:string;phone:string;city:string;state:string}|null };
