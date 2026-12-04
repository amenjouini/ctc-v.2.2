/**
 * Supabase in the browser: sign-in (Google, Facebook) and the player's own
 * rows. Only the publishable key lives here; Row Level Security in the
 * database decides what it may read or write. Unset env = no accounts, and
 * the game plays as a guest exactly as before.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL = import.meta.env.VITE_SUPABASE_URL?.trim();
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const supabase: SupabaseClient | null =
  URL && KEY ? createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

/** The signed-in player's access token, for the game server; null for guests. */
export async function accessToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
