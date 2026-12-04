import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidCode } from "../shared/engine";
import { DailyService, DAILY_MAX_GUESSES, type DailyReply } from "../server/daily";

const svc = new DailyService("a-test-secret-that-is-long-enough-123");
const other = new DailyService("another-secret-that-is-long-enough-456");
const T = Date.UTC(2027, 0, 5, 10, 0, 0);
const ok = (r: DailyReply | string) => {
  if (typeof r === "string") throw new Error(r);
  return r;
};

test("daily codes are legal, stable per day, and depend on the secret", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 200; i++) {
    const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    const c = svc.codeFor(day);
    assert.ok(isValidCode(c), `${day}: ${c.join("")}`);
    assert.deepEqual(svc.codeFor(day), c);
    seen.add(c.join(""));
  }
  assert.ok(seen.size > 190);
  assert.notDeepEqual(svc.codeFor("2027-01-05"), other.codeFor("2027-01-05"));
});

test("the board never carries the code, and a solve is timed from the first guess", () => {
  const code = svc.codeFor("2027-01-05").join("");
  const wrong = code === "1234" ? "5678" : "1234";
  const a = ok(svc.guess(undefined, wrong, T));
  assert.equal(a.solved, false);
  assert.equal(a.ms, null);
  const b = ok(svc.guess(a.token, code, T + 4321));
  assert.equal(b.solved, true);
  assert.equal(b.turns.length, 2);
  assert.equal(b.ms, 4321);
  assert.equal(svc.guess(b.token, wrong, T + 5000), "solved");
});

test("a tampered or foreign token is refused, and yesterday's board is a new day", () => {
  const a = ok(svc.guess(undefined, "1234", T));
  const [body, sig] = a.token.split(".");
  const edited = Buffer.from(JSON.stringify({ d: "2027-01-05", s: T, e: null, g: [] })).toString("base64url");
  assert.equal(svc.guess(`${edited}.${sig}`, "5678", T), "bad_token");
  assert.equal(svc.guess(`${body}.x${sig.slice(1)}`, "5678", T), "bad_token");
  assert.equal(other.guess(a.token, "5678", T), "bad_token");
  assert.equal(svc.guess(a.token, "5678", T + 86_400_000), "new_day");
  assert.equal(svc.board(a.token, T + 86_400_000).turns.length, 0);
});

test("bad guesses and endless boards are refused", () => {
  assert.equal(svc.guess(undefined, "12", T), "bad_guess");
  assert.equal(svc.guess(undefined, 1234, T), "bad_guess");
  const code = svc.codeFor("2027-01-05").join("");
  const wrong = ["1234", "5678", "9012"].find((g) => g !== code)!;
  let tok: string | undefined;
  for (let i = 0; i < DAILY_MAX_GUESSES; i++) tok = ok(svc.guess(tok, wrong, T + i)).token;
  assert.equal(svc.guess(tok, code, T + 99), "too_many");
});
