import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CODE_LENGTH, isValidCode, type Code, type Verdict } from "@shared/engine";
import { dailyNumber, dailyStats, dayKey } from "@shared/daily";
import type { SoloTurn } from "./useSoloGame";
import { accessToken } from "@/lib/supabase";

const KEY = "ctc.daily";

interface Stored {
  /** day key -> tries, for every daily solved on this device */
  history: Record<string, number>;
  /** today's board as the server last signed it, so a refresh picks up where it was */
  current?: { day: string; token: string; ruledOut: Record<string, boolean> };
}

interface Reply {
  day: string;
  token: string;
  turns: { guess: string; verdict: Verdict }[];
  solved: boolean;
  ms: number | null;
}

export type DailyProblem = "offline" | "busy" | "new_day" | null;

function read(): Stored {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Stored>;
    const history: Record<string, number> = {};
    for (const [k, v] of Object.entries(s.history ?? {})) if (Number.isInteger(v) && v > 0) history[k] = v;
    const c = s.current;
    return { history, current: c && typeof c.token === "string" ? c : undefined };
  } catch {
    return { history: {} };
  }
}

function write(s: Stored) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: this visit only */
  }
}

async function call(body: { token?: string; guess?: string }): Promise<Reply | { error: string }> {
  const auth = await accessToken();
  const res = await fetch("/api/daily", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
    body: JSON.stringify(body),
  });
  return res.json();
}

const asTurns = (r: Reply): SoloTurn[] =>
  r.turns.map((t) => ({ guess: [...t.guess] as Code, verdict: t.verdict }));

/** Today's daily on this device: tried, solved, or not started. */
export function dailyStatus(): { number: number; solved: boolean; tries: number | null; streak: number } {
  const today = dayKey();
  const s = read();
  return { number: dailyNumber(today), solved: today in s.history, tries: s.history[today] ?? null, streak: dailyStats(s.history, today).streak };
}

/**
 * The daily puzzle: everyone's code for today, checked by the server. The
 * code never comes to this device; each guess goes to the server and the
 * verdict comes back. Needs a connection.
 */
export function useDailyGame() {
  const [today, setToday] = useState(dayKey);
  const [stored, setStored] = useState(read);
  const token = useRef<string | undefined>(stored.current?.day === today ? stored.current.token : undefined);
  const [turns, setTurns] = useState<SoloTurn[]>([]);
  const [ms, setMs] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<DailyProblem>(null);
  const [ruledOut, setRuledOut] = useState<Record<string, boolean>>(() =>
    stored.current?.day === today ? stored.current.ruledOut ?? {} : {},
  );

  const solved = turns.some((t) => t.verdict.exact === CODE_LENGTH);

  const save = useCallback((patch: (prev: Stored) => Stored) => {
    setStored((prev) => {
      const next = patch(prev);
      write(next);
      return next;
    });
  }, []);

  const apply = useCallback(
    (r: Reply) => {
      token.current = r.token;
      setToday(r.day);
      setTurns(asTurns(r));
      setMs(r.ms);
      save((prev) => {
        const history = r.solved && !(r.day in prev.history) ? { ...prev.history, [r.day]: r.turns.length } : prev.history;
        const keep = prev.current?.day === r.day ? prev.current.ruledOut : {};
        return { history, current: { day: r.day, token: r.token, ruledOut: keep } };
      });
    },
    [save],
  );

  // Load today's board from the server (the stored token is only a claim until it checks it).
  useEffect(() => {
    let live = true;
    call({ token: token.current })
      .then((r) => {
        if (!live) return;
        if ("error" in r) setProblem("busy");
        else {
          if (r.day !== stored.current?.day) setRuledOut({});
          apply(r);
          setProblem(null);
        }
      })
      .catch(() => live && setProblem("offline"))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // once, on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    save((prev) => (prev.current ? { ...prev, current: { ...prev.current, ruledOut } } : prev));
  }, [ruledOut, save]);

  const submit = useCallback(
    (guess: Code) => {
      if (solved || pending || loading || !isValidCode(guess)) return;
      setPending(true);
      call({ token: token.current, guess: guess.join("") })
        .then((r) => {
          if ("error" in r) {
            setProblem(r.error === "new_day" ? "new_day" : "busy");
            return;
          }
          apply(r);
          setProblem(null);
        })
        .catch(() => setProblem("offline"))
        .finally(() => setPending(false));
    },
    [solved, pending, loading, apply],
  );

  const toggleRuledOut = useCallback((d: string) => {
    setRuledOut((prev) => ({ ...prev, [d]: !prev[d] }));
  }, []);

  const stats = useMemo(() => dailyStats(stored.history, today), [stored.history, today]);
  const last = turns[turns.length - 1];

  return {
    /** the code, known only once solved: it is the solving guess */
    code: solved && last ? last.guess : null,
    turns,
    solved,
    ruledOut,
    toggleRuledOut,
    submit,
    today,
    number: dailyNumber(today),
    tries: solved ? turns.length : null,
    /** ms from the first guess to the solve, timed by the server */
    ms,
    loading,
    pending,
    problem,
    stats,
  };
}
