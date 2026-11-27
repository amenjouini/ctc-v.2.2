/**
 * Every theme the game knows, in two packs:
 *
 *   main     the current set, on for everyone by default
 *   classic  the first five scenes, kept as they were. Off by default;
 *            the admin can switch any of them back on for players.
 *
 * Which themes players can pick is decided by the server (an admin
 * setting), never by the browser: the client only offers what
 * GET /api/themes lists.
 */

export const THEME_IDS = [
  // main
  "scary", "christmas", "sakura", "autumn", "panda",
  // classic
  "dusk", "beach", "snow", "halloween",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];
export type ThemePack = "main" | "classic";

export interface ThemeInfo {
  pack: ThemePack;
  /** the critters that live in it: one is picked each time one appears */
  critters: readonly string[];
}

export const THEME_INFO: Record<ThemeId, ThemeInfo> = {
  scary: { pack: "main", critters: ["ghost"] },
  christmas: { pack: "main", critters: ["santa", "reindeer"] },
  sakura: { pack: "main", critters: ["crane"] },
  autumn: { pack: "main", critters: ["fox"] },
  panda: { pack: "main", critters: ["panda"] },
  dusk: { pack: "classic", critters: ["owl"] },
  beach: { pack: "classic", critters: ["crab"] },
  snow: { pack: "classic", critters: ["penguin"] },
  halloween: { pack: "classic", critters: ["ghost"] },
};

/** What a fresh install offers: the main pack. */
export const DEFAULT_ENABLED: readonly ThemeId[] = THEME_IDS.filter((id) => THEME_INFO[id].pack === "main");
export const DEFAULT_THEME: ThemeId = "autumn";

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && (THEME_IDS as readonly string[]).includes(v);
}

/** The settings the admin controls for themes. */
export interface ThemeSettings {
  enabled: ThemeId[];
  /** the theme a new player starts on; always one of `enabled` */
  default: ThemeId;
}

/** Cleans settings read from storage or sent by the admin page: unknown
 *  ids are dropped, at least one theme stays on, the default is one of them. */
export function normaliseThemeSettings(v: unknown): ThemeSettings {
  const o = (v && typeof v === "object" ? v : {}) as Partial<Record<keyof ThemeSettings, unknown>>;
  const list = Array.isArray(o.enabled) ? o.enabled.filter(isThemeId) : [...DEFAULT_ENABLED];
  const enabled = [...new Set(list)];
  if (!enabled.length) enabled.push(DEFAULT_THEME);
  const def = isThemeId(o.default) && enabled.includes(o.default) ? o.default : enabled.includes(DEFAULT_THEME) ? DEFAULT_THEME : enabled[0];
  return { enabled, default: def };
}
