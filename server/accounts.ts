/**
 * The game server's side of accounts: who is this player (from their
 * Supabase access token), and saving ranked results. Writes use the secret
 * key, which only this server holds; the database refuses them from browsers.
 *
 * Unset SUPABASE_URL / SUPABASE_SECRET_KEY = no accounts: everyone is a guest
 * and nothing is saved.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export class Accounts {
  private db: SupabaseClient | null;

  constructor(url = process.env.SUPABASE_URL, secret = process.env.SUPABASE_SECRET_KEY) {
    this.db = url && secret ? createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
    if (!this.db) console.warn("[crack-the-code] accounts off: set SUPABASE_URL and SUPABASE_SECRET_KEY to save results");
  }

  get enabled() {
    return this.db !== null;
  }

  /** The player behind an "Authorization: Bearer <token>" header, or null for a guest. */
  async userFrom(header: string | undefined): Promise<string | null> {
    if (!this.db || !header?.startsWith("Bearer ")) return null;
    const { data, error } = await this.db.auth.getUser(header.slice(7));
    return error || !data.user ? null : data.user.id;
  }

  /** Record a daily solve. The first one for a player and day is kept; later ones are ignored. */
  async saveDaily(userId: string, day: string, tries: number, ms: number): Promise<void> {
    if (!this.db) return;
    const { data: p } = await this.db.from("profiles").select("banned").eq("id", userId).maybeSingle();
    if (!p || p.banned) return;
    const { error } = await this.db
      .from("daily_results")
      .upsert({ user_id: userId, day, tries, ms }, { onConflict: "user_id,day", ignoreDuplicates: true });
    if (error) console.error(`[crack-the-code] daily save failed: ${error.message}`);
  }
}
