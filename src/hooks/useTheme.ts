import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_ENABLED, DEFAULT_THEME, THEME_IDS, THEME_INFO, isThemeId, normaliseThemeSettings, type ThemeId, type ThemeSettings } from "@shared/themes";

export type Theme = ThemeId;
/** Every theme the game can draw, on or off. */
export const ALL_THEMES = THEME_IDS;

const KEY = "ctc.theme";
const AVAILABLE_KEY = "ctc.themes";

function readSaved(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return isThemeId(v) ? v : null;
  } catch {
    return null;
  }
}

/** The last list the server sent, so a reload (or no network) shows the
 *  right picker straight away instead of the defaults. */
function readAvailable(): ThemeSettings {
  try {
    return normaliseThemeSettings(JSON.parse(localStorage.getItem(AVAILABLE_KEY) ?? "null") ?? { enabled: DEFAULT_ENABLED, default: DEFAULT_THEME });
  } catch {
    return normaliseThemeSettings({ enabled: DEFAULT_ENABLED, default: DEFAULT_THEME });
  }
}

function pick(saved: Theme | null, available: ThemeSettings): Theme {
  return saved && available.enabled.includes(saved) ? saved : available.default;
}

/**
 * Theme lives on <html data-theme>, so CSS owns the whole palette swap.
 * Which themes can be picked comes from the server (an admin setting): a
 * saved choice that has since been switched off falls back to the default.
 */
export function useTheme() {
  const [available, setAvailable] = useState<ThemeSettings>(readAvailable);
  const [theme, setThemeState] = useState<Theme>(() => pick(readSaved(), readAvailable()));

  useEffect(() => {
    let live = true;
    fetch("/api/themes", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        if (!live || !body) return;
        const next = normaliseThemeSettings(body);
        setAvailable(next);
        setThemeState((t) => pick(t, next));
        try {
          localStorage.setItem(AVAILABLE_KEY, JSON.stringify(next));
        } catch {
          /* private mode */
        }
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    // the main pack plays on the floating glass layout, the classic pack
    // on the board it was designed with
    document.documentElement.setAttribute("data-pack", THEME_INFO[theme].pack);
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* private mode */
    }
  }, [theme]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  return { theme, setTheme, themes: available.enabled };
}

/** Does this theme use the floating glass layout? */
export const floats = (theme: Theme) => THEME_INFO[theme].pack === "main";

/** The themes players may pick right now, for the theme picker. */
export const AvailableThemes = createContext<readonly Theme[]>(DEFAULT_ENABLED);
export const useAvailableThemes = () => useContext(AvailableThemes);
