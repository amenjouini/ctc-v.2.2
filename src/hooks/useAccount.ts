import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type Provider = "google" | "facebook";

export interface Account {
  /** accounts are configured for this build */
  enabled: boolean;
  /** still finding out whether someone is signed in */
  loading: boolean;
  userId: string | null;
  name: string | null;
  signIn: (p: Provider) => void;
  signOut: () => void;
}

/** Who is signed in, kept up to date as they sign in and out. */
export function useAccount(): Account {
  const [session, setSession] = useState<Session | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const id = session?.user.id;
    if (!supabase || !id) return setName(null);
    supabase.from("profiles").select("name").eq("id", id).maybeSingle()
      .then(({ data }) => setName((data?.name as string | undefined) ?? null));
  }, [session?.user.id]);

  return {
    enabled: Boolean(supabase),
    loading,
    userId: session?.user.id ?? null,
    name,
    signIn: (provider) => {
      void supabase?.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.href } });
    },
    signOut: () => {
      void supabase?.auth.signOut();
    },
  };
}
