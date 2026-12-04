/**
 * The daily puzzle, checked on the server.
 *
 * The day's code is made from a secret only the server holds (HMAC of the
 * day), so it never reaches a browser and nobody can work out today's or
 * tomorrow's code from the game's files. The browser sends guesses; the
 * server answers with verdicts.
 *
 * No database is needed: the player's board travels as a signed token
 * (day, first-guess time, guesses). The server re-checks the signature on
 * every guess, so the board, the tries and the time cannot be edited.
 * When accounts arrive, the first solve per player per day is what counts.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { CODE_LENGTH, generateCode, isValidCode, scoreGuess, type Code, type Verdict } from "../shared/engine";
import { dayKey } from "../shared/daily";

/** A day's board can't grow past this; nobody needs 40 tries. */
export const DAILY_MAX_GUESSES = 40;

export interface DailyTurn {
  guess: string;
  verdict: Verdict;
}

export interface DailyReply {
  day: string;
  token: string;
  turns: DailyTurn[];
  solved: boolean;
  /** ms from the first guess to the solving one; only once solved */
  ms: number | null;
}

export type DailyError = "bad_guess" | "bad_token" | "new_day" | "solved" | "too_many";

interface Board {
  /** day key, UTC */
  d: string;
  /** server time of the first guess, ms */
  s: number | null;
  /** server time of the solving guess, ms */
  e: number | null;
  /** guesses so far */
  g: string[];
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const unb64 = (s: string) => Buffer.from(s, "base64url").toString();

/** The secret: DAILY_SECRET, else one kept in DATA_DIR so restarts keep the same codes. */
export function loadDailySecret(dir = process.env.DATA_DIR ?? path.resolve("data")): string {
  const env = process.env.DAILY_SECRET;
  if (env && env.length >= 24) return env;
  if (env) console.warn("[crack-the-code] DAILY_SECRET is shorter than 24 characters; ignoring it");
  const file = path.join(dir, "daily-secret");
  try {
    const s = fs.readFileSync(file, "utf8").trim();
    if (s.length >= 24) return s;
  } catch {
    /* first run */
  }
  const s = crypto.randomBytes(32).toString("hex");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, s, { mode: 0o600 });
  console.warn(`[crack-the-code] made a new daily secret in ${file}. Set DAILY_SECRET on hosts whose disk is wiped on deploy.`);
  return s;
}

export class DailyService {
  constructor(private readonly secret: string) {}

  /** The day's code. Only ever used on the server. */
  codeFor(day: string): Code {
    const bytes = crypto.createHmac("sha512", this.secret).update(`daily:${day}`).digest();
    let i = 0;
    // numbers in [0,1) from the HMAC, 4 bytes each: 16 of them, more than a shuffle uses
    return generateCode(() => {
      const n = bytes.readUInt32BE((i++ % 16) * 4);
      return n / 4294967296;
    });
  }

  private sign(body: string): string {
    return crypto.createHmac("sha256", this.secret).update(`board:${body}`).digest("base64url");
  }

  private pack(b: Board): string {
    const body = b64(JSON.stringify(b));
    return `${body}.${this.sign(body)}`;
  }

  private unpack(token: string): Board | null {
    const [body, sig] = token.split(".");
    if (!body || !sig) return null;
    const want = Buffer.from(this.sign(body));
    const got = Buffer.from(sig);
    if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
    try {
      const b = JSON.parse(unb64(body)) as Board;
      if (typeof b.d !== "string" || !Array.isArray(b.g)) return null;
      return b;
    } catch {
      return null;
    }
  }

  private reply(b: Board): DailyReply {
    const code = this.codeFor(b.d);
    const turns = b.g.map((g) => ({ guess: g, verdict: scoreGuess([...g] as Code, code) }));
    const solved = turns.some((t) => t.verdict.exact === CODE_LENGTH);
    return {
      day: b.d,
      token: this.pack(b),
      turns,
      solved,
      ms: solved && b.s !== null && b.e !== null ? b.e - b.s : null,
    };
  }

  /** Today's board from a token (or a fresh one), without guessing. */
  board(token: unknown, now = Date.now()): DailyReply {
    const today = dayKey(new Date(now));
    const b = typeof token === "string" ? this.unpack(token) : null;
    return this.reply(b && b.d === today ? b : { d: today, s: null, e: null, g: [] });
  }

  /** One guess on today's board. */
  guess(token: unknown, guess: unknown, now = Date.now()): DailyReply | DailyError {
    const today = dayKey(new Date(now));
    if (typeof guess !== "string" || !isValidCode([...guess] as Code)) return "bad_guess";
    let b: Board = { d: today, s: null, e: null, g: [] };
    if (token !== undefined && token !== null && token !== "") {
      const got = typeof token === "string" ? this.unpack(token) : null;
      if (!got) return "bad_token";
      if (got.d !== today) return "new_day";
      b = got;
    }
    const code = this.codeFor(today);
    if (b.g.some((g) => scoreGuess([...g] as Code, code).exact === CODE_LENGTH)) return "solved";
    if (b.g.length >= DAILY_MAX_GUESSES) return "too_many";
    b = { ...b, g: [...b.g, guess], s: b.s ?? now };
    if (scoreGuess([...guess] as Code, code).exact === CODE_LENGTH) b.e = now;
    return this.reply(b);
  }
}
