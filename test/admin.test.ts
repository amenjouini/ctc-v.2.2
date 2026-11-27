import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { handleAdmin, keyMatches } from "../server/admin";
import { SettingsStore } from "../server/settings";
import { WindowLimit } from "../server/limits";

const KEY = "a-long-admin-key-for-the-tests-0123456789";

/** A tiny server around handleAdmin; `sameOrigin` is what the real server
 *  works out from the Origin header. */
async function serve(opts: { key?: string; sameOrigin?: boolean } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ctc-admin-"));
  const settings = new SettingsStore(dir);
  const fails = new WindowLimit(5, 15 * 60_000);
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://x").pathname;
    void handleAdmin(req, res, pathname, {
      settings, key: "key" in opts ? opts.key : KEY, ip: "1.2.3.4", sameOrigin: opts.sameOrigin ?? true, fails,
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const call = (method: string, key: string | null, body?: unknown) =>
    fetch(`${base}/api/admin/themes`, {
      method,
      headers: { ...(key ? { Authorization: `Bearer ${key}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  return { settings, dir, call, close: () => new Promise((r) => server.close(r)) };
}

test("the key check refuses short, missing and wrong keys", () => {
  assert.equal(keyMatches(KEY, KEY), true);
  assert.equal(keyMatches("nope", KEY), false);
  assert.equal(keyMatches(undefined, KEY), false);
  assert.equal(keyMatches("short", "short"), false, "a key under 24 characters never works");
});

test("without a strong ADMIN_KEY the admin does not exist", async () => {
  const s = await serve({ key: "too-short" });
  assert.equal((await s.call("GET", "too-short")).status, 404);
  await s.close();
});

test("the right key reads the themes; a wrong one is refused", async () => {
  const s = await serve();
  assert.equal((await s.call("GET", null)).status, 401);
  assert.equal((await s.call("GET", "wrong-key-wrong-key-wrong-key")).status, 401);
  const ok = await s.call("GET", KEY);
  assert.equal(ok.status, 200);
  const body = (await ok.json()) as { enabled: string[]; all: { id: string; pack: string }[] };
  assert.ok(body.enabled.includes("sakura"));
  assert.ok(body.all.some((t) => t.id === "dusk" && t.pack === "classic"));
  await s.close();
});

test("an address that keeps guessing is locked out, even with the right key", async () => {
  const s = await serve();
  for (let i = 0; i < 5; i++) assert.equal((await s.call("GET", `guess-${i}-guess-guess-guess-guess`)).status, 401);
  assert.equal((await s.call("GET", KEY)).status, 429);
  await s.close();
});

test("changes must come from the game's own page", async () => {
  const s = await serve({ sameOrigin: false });
  assert.equal((await s.call("PUT", KEY, { enabled: ["dusk"], default: "dusk" })).status, 403);
  await s.close();
});

test("saving cleans the list and keeps it on disk", async () => {
  const s = await serve();
  const r = await s.call("PUT", KEY, { enabled: ["dusk", "sakura", "made-up", "dusk"], default: "nope" });
  assert.equal(r.status, 200);
  const saved = (await r.json()) as { enabled: string[]; default: string };
  assert.deepEqual(saved.enabled, ["dusk", "sakura"]);
  assert.ok(saved.enabled.includes(saved.default), "the default is always one that is on");
  // a fresh store (a restart) reads the same thing back
  assert.deepEqual(new SettingsStore(s.dir).themes, saved);
  // nothing on at all is refused: one theme always stays
  const empty = (await (await s.call("PUT", KEY, { enabled: [] })).json()) as { enabled: string[] };
  assert.equal(empty.enabled.length, 1);
  await s.close();
});
