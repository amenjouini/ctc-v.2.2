/**
 * The admin API, for the /admin dashboard.
 *
 *   GET /api/admin/themes   every theme, and which are on
 *   PUT /api/admin/themes   change which are on, and the default
 *
 * Until player accounts exist, the admin proves who they are with a long
 * secret, ADMIN_KEY, set only on the server and sent as
 * "Authorization: Bearer <key>". Once accounts are connected this becomes
 * "the signed-in account is on the admin list, with 2-step verification",
 * and these routes keep their shape.
 *
 * Guards, in order: admin is off entirely unless a strong key is set; an
 * address that keeps sending wrong keys is locked out for a while before
 * its key is even looked at; the key is compared in constant time; changes
 * must come from the game's own page; bodies are capped; every change is
 * written to the log.
 */
import type http from "node:http";
import crypto from "node:crypto";
import { THEME_IDS, THEME_INFO } from "../shared/themes";
import { WindowLimit } from "./limits";
import type { SettingsStore } from "./settings";

/** Shorter keys are refused: they could be guessed. */
export const ADMIN_KEY_MIN = 24;
const BODY_MAX = 8 * 1024;

export interface AdminDeps {
  settings: SettingsStore;
  key: string | undefined;
  /** the caller's address (proxy-aware) */
  ip: string;
  /** may this request's Origin make changes? */
  sameOrigin: boolean;
  fails: WindowLimit;
  now?: number;
}

const digest = (s: string) => crypto.createHash("sha256").update(s).digest();

/** Constant-time: how much of the key matched never shows in the timing. */
export function keyMatches(given: string | undefined, key: string | undefined): boolean {
  if (!key || key.length < ADMIN_KEY_MIN || !given) return false;
  return crypto.timingSafeEqual(digest(given), digest(key));
}

function bearer(req: http.IncomingMessage): string | undefined {
  const h = req.headers.authorization;
  return h?.startsWith("Bearer ") ? h.slice(7).trim() : undefined;
}

function json(res: http.ServerResponse, status: number, body?: unknown) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(body === undefined ? undefined : JSON.stringify(body));
}

function readBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk: string) => {
      body += chunk;
      if (body.length > BODY_MAX) {
        reject(new Error("too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("bad json"));
      }
    });
    req.on("error", reject);
  });
}

/** Handles /api/admin/*. Returns false when the path is not an admin route. */
export async function handleAdmin(req: http.IncomingMessage, res: http.ServerResponse, pathname: string, d: AdminDeps): Promise<boolean> {
  if (!pathname.startsWith("/api/admin/")) return false;
  const now = d.now ?? Date.now();

  // Admin is switched off unless a strong key is configured.
  if (!d.key || d.key.length < ADMIN_KEY_MIN) return void json(res, 404), true;
  // Too many wrong keys from this address: refuse before even looking.
  if (d.fails.blocked(d.ip, now)) return void json(res, 429, { error: "locked" }), true;
  if (!keyMatches(bearer(req), d.key)) {
    d.fails.hit(d.ip, now);
    return void json(res, 401, { error: "key" }), true;
  }

  if (pathname === "/api/admin/themes") {
    if (req.method === "GET") {
      json(res, 200, {
        ...d.settings.themes,
        all: THEME_IDS.map((id) => ({ id, pack: THEME_INFO[id].pack, critters: THEME_INFO[id].critters })),
      });
      return true;
    }
    if (req.method === "PUT") {
      if (!d.sameOrigin) return void json(res, 403), true;
      if (!String(req.headers["content-type"] ?? "").startsWith("application/json")) return void json(res, 415), true;
      let body: unknown;
      try {
        body = await readBody(req);
      } catch {
        return void json(res, 400), true;
      }
      const saved = d.settings.setThemes(body);
      console.log(`[crack-the-code] admin themes ${JSON.stringify(saved)}`);
      json(res, 200, saved);
      return true;
    }
    res.writeHead(405, { Allow: "GET, PUT" }).end();
    return true;
  }
  json(res, 404);
  return true;
}
