/**
 * The daily puzzle: one code per calendar day, the same for every player, so
 * people can compare and share how they did. Pure functions only.
 *
 * The day's code itself is NOT here: the server makes it from a secret
 * (server/daily.ts) and checks every guess, so it never reaches a browser.
 * Days are UTC, so the whole world plays the same puzzle at the same time.
 */
import { CODE_LENGTH, type Verdict } from "./engine";

/** Puzzle #1. Never change it: every later number is counted from it. */
export const DAILY_EPOCH = "2026-11-17";

/** A day as YYYY-MM-DD in UTC: one puzzle for the whole world, changing at midnight UTC. */
export function dayKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function dayIndex(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** The puzzle's number: #1 on the first day, counting up from there. */
export function dailyNumber(key: string): number {
  return dayIndex(key) - dayIndex(DAILY_EPOCH) + 1;
}

/** Days from one day to another (negative when `b` is earlier). */
export function daysBetween(a: string, b: string): number {
  return dayIndex(b) - dayIndex(a);
}

/** Milliseconds until the next midnight UTC, when a new puzzle opens. */
export function msUntilNextDay(now: Date = new Date()): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return next - now.getTime();
}

/** At most this many rows in a shared result; a long hunt ends with "…". */
export const SHARE_ROWS = 10;

/**
 * One row of squares per try: green for each right digit in the right slot,
 * yellow for each right digit in the wrong slot, black for the rest. Counts
 * only, never positions, exactly like the bars on the board.
 */
export function shareRow(v: Verdict): string {
  return "🟩".repeat(v.exact) + "🟨".repeat(v.misplaced) + "⬛".repeat(CODE_LENGTH - v.exact - v.misplaced);
}

export function shareGrid(verdicts: Verdict[]): string {
  const rows = verdicts.slice(0, SHARE_ROWS).map(shareRow);
  if (verdicts.length > SHARE_ROWS) rows.push("…");
  return rows.join("\n");
}

export interface DailyStats {
  played: number;
  streak: number;
  maxStreak: number;
  /** average tries over every solved day, one decimal */
  average: number | null;
  /** how many days were solved in 1–3, 4, 5, … 9, and 10 or more tries */
  spread: { label: string; count: number }[];
}

export const SPREAD = ["1-3", "4", "5", "6", "7", "8", "9", "10+"];

function bucket(tries: number): number {
  if (tries <= 3) return 0;
  if (tries >= 10) return SPREAD.length - 1;
  return tries - 3;
}

/**
 * Statistics from the record of solved days (day key -> tries). The current
 * streak survives until the end of the day after the last solve, so it does
 * not drop to zero in the morning before today's puzzle is played.
 */
export function dailyStats(history: Record<string, number>, today: string): DailyStats {
  const days = Object.keys(history).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
  const spread = SPREAD.map((label) => ({ label, count: 0 }));
  let total = 0;
  let maxStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of days) {
    const n = history[d];
    total += n;
    spread[bucket(n)].count++;
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    maxStreak = Math.max(maxStreak, run);
    prev = d;
  }
  const last = days[days.length - 1];
  const streak = last && daysBetween(last, today) <= 1 ? run : 0;
  return {
    played: days.length,
    streak,
    maxStreak,
    average: days.length ? Math.round((total / days.length) * 10) / 10 : null,
    spread,
  };
}
