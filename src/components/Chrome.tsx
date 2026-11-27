import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { setSetting, useSettings } from "@/hooks/useSettings";
import { LANGS, useT, type Key, type Lang } from "@/i18n";
import { useAvailableThemes, type Theme } from "@/hooks/useTheme";
import { report } from "@/telemetry";
import { useInstall } from "@/pwa";
import { BarLegend, Modal } from "./Rail";

/* Each scene as a 12x12 postcard: big flat shapes, no detail. */
export const SWATCH: Record<Theme, JSX.Element> = {
  scary: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#1b0f2c" />
      <rect y="6" width="12" height="2" fill="#3a2452" />
      <rect x="7" y="1" width="3" height="3" fill="#eef0d6" />
      <rect x="1" y="5" width="1" height="4" fill="#0b0612" /><rect x="2" y="4" width="2" height="1" fill="#0b0612" />
      <rect x="3" y="3" width="2" height="1" fill="#14101c" /><rect x="4" y="2" width="1" height="1" fill="#14101c" />
      <rect y="8" width="12" height="4" fill="#1e2519" />
      <rect x="7" y="8" width="1" height="2" fill="#e8e0c8" /><rect x="9" y="7" width="1" height="3" fill="#e8e0c8" />
      <rect x="7" y="7" width="1" height="1" fill="#ffd25a" /><rect x="9" y="6" width="1" height="1" fill="#ffd25a" />
    </svg>
  ),
  christmas: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#1d2a5a" />
      <rect x="8" y="1" width="2" height="2" fill="#fff8e0" />
      <rect y="8" width="12" height="4" fill="#eef4ff" />
      <rect x="3" y="2" width="1" height="1" fill="#ffe27a" />
      <rect x="2" y="3" width="3" height="2" fill="#2a7a4a" /><rect x="1" y="5" width="5" height="2" fill="#2a7a4a" /><rect x="0" y="7" width="7" height="1" fill="#2a7a4a" />
      <rect x="3" y="8" width="1" height="1" fill="#5a3a2a" />
      <rect x="2" y="4" width="1" height="1" fill="#ff4a4a" /><rect x="4" y="6" width="1" height="1" fill="#5ab4ff" />
      <rect x="8" y="6" width="3" height="2" fill="#7a4a36" /><rect x="8" y="5" width="3" height="1" fill="#f4f8ff" /><rect x="9" y="6" width="1" height="1" fill="#ffc25a" />
    </svg>
  ),
  sakura: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#bfe0f6" />
      <rect y="5" width="12" height="3" fill="#ffe6ee" />
      <rect x="4" y="3" width="4" height="2" fill="#b4a4d6" /><rect x="5" y="2" width="2" height="1" fill="#ffffff" />
      <rect y="8" width="12" height="4" fill="#8fcf72" />
      <rect x="0" y="0" width="4" height="3" fill="#ff9ec0" /><rect x="1" y="0" width="2" height="1" fill="#ffd6e4" />
      <rect x="8" y="7" width="4" height="1" fill="#d8333a" /><rect x="8" y="8" width="1" height="3" fill="#d8333a" /><rect x="11" y="8" width="1" height="3" fill="#d8333a" />
      <rect x="2" y="9" width="1" height="1" fill="#ffb3cc" /><rect x="5" y="10" width="1" height="1" fill="#ffb3cc" />
    </svg>
  ),
  panda: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#d6ecd8" />
      <rect x="2" y="1" width="2" height="2" fill="#fffbe8" />
      <rect y="5" width="12" height="3" fill="#9ec4b0" />
      <rect y="8" width="12" height="4" fill="#5e9a6a" />
      <rect x="1" y="2" width="1" height="10" fill="#5aa04a" /><rect x="10" y="3" width="1" height="9" fill="#5aa04a" />
      <rect x="1" y="6" width="1" height="1" fill="#2e5a2a" /><rect x="10" y="7" width="1" height="1" fill="#2e5a2a" />
      <rect x="5" y="7" width="3" height="3" fill="#f2f0f7" /><rect x="5" y="6" width="1" height="1" fill="#2b2935" /><rect x="7" y="6" width="1" height="1" fill="#2b2935" />
      <rect x="5" y="8" width="1" height="1" fill="#2b2935" /><rect x="7" y="8" width="1" height="1" fill="#2b2935" />
    </svg>
  ),
  dusk: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#2a1a46" />
      <rect y="5" width="12" height="2" fill="#663a64" />
      <rect y="7" width="12" height="1" fill="#dc8b5e" />
      <rect y="8" width="12" height="4" fill="#1d0d1c" />
      <rect x="8" y="1" width="3" height="3" fill="#fff4d2" />
      <rect x="1" y="1" width="1" height="1" fill="#fffae6" /><rect x="4" y="3" width="1" height="1" fill="#fffae6" />
      <rect x="2" y="6" width="1" height="1" fill="#10313e" /><rect x="1" y="7" width="3" height="1" fill="#10313e" />
      <rect x="6" y="5" width="1" height="1" fill="#10313e" /><rect x="5" y="6" width="3" height="2" fill="#10313e" />
    </svg>
  ),
  beach: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#4fa5ee" />
      <rect x="7" y="1" width="3" height="3" fill="#ffe76b" />
      <rect x="1" y="2" width="3" height="1" fill="#ffffff" />
      <rect y="6" width="12" height="3" fill="#2093c4" />
      <rect x="2" y="7" width="2" height="1" fill="#7fe3f0" /><rect x="7" y="6" width="3" height="1" fill="#7fe3f0" />
      <rect y="9" width="12" height="3" fill="#f5dea0" />
      <rect x="3" y="9" width="2" height="1" fill="#e8502c" /><rect x="3" y="10" width="1" height="1" fill="#e8502c" /><rect x="4" y="10" width="1" height="1" fill="#e8502c" />
    </svg>
  ),
  snow: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#202856" />
      <rect x="8" y="1" width="2" height="2" fill="#ffffff" />
      <rect x="2" y="1" width="1" height="1" fill="#ffffff" /><rect x="5" y="3" width="1" height="1" fill="#ffffff" />
      <rect x="1" y="5" width="1" height="1" fill="#ffffff" /><rect x="10" y="5" width="1" height="1" fill="#ffffff" />
      <rect y="8" width="12" height="4" fill="#e4f0ff" />
      <rect x="6" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="5" y="5" width="3" height="1" fill="#16564f" /><rect x="4" y="6" width="5" height="2" fill="#16564f" />
      <rect x="2" y="9" width="3" height="1" fill="#93afd6" /><rect x="8" y="10" width="3" height="1" fill="#93afd6" />
    </svg>
  ),
  autumn: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#d28d6c" />
      <rect y="4" width="12" height="4" fill="#efbc69" />
      <rect y="8" width="12" height="4" fill="#6b4c2e" />
      <rect x="6" y="2" width="4" height="4" fill="#c9531f" /><rect x="7" y="1" width="2" height="1" fill="#c9531f" />
      <rect x="5" y="3" width="1" height="2" fill="#c9531f" /><rect x="10" y="3" width="1" height="2" fill="#c9531f" />
      <rect x="8" y="2" width="1" height="1" fill="#ffc061" />
      <rect x="7" y="6" width="2" height="3" fill="#41100f" />
      <rect x="2" y="5" width="1" height="1" fill="#c9531f" /><rect x="3" y="9" width="1" height="1" fill="#ff8f1f" /><rect x="1" y="10" width="1" height="1" fill="#c9531f" />
    </svg>
  ),
  halloween: (
    <svg viewBox="0 0 12 12">
      <rect width="12" height="12" fill="#1b0f2c" />
      <rect y="6" width="12" height="2" fill="#5e1e4e" />
      <rect x="7" y="1" width="3" height="3" fill="#f2eecb" /><rect x="8" y="2" width="1" height="1" fill="#d8d2a6" />
      <rect x="2" y="2" width="1" height="1" fill="#120a1e" /><rect x="1" y="1" width="1" height="1" fill="#120a1e" /><rect x="3" y="1" width="1" height="1" fill="#120a1e" />
      <rect x="1" y="5" width="3" height="3" fill="#0e0818" /><rect x="2" y="4" width="1" height="1" fill="#0e0818" />
      <rect x="2" y="6" width="1" height="1" fill="#ffb84a" />
      <rect y="8" width="12" height="4" fill="#1e2519" />
      <rect x="6" y="8" width="4" height="3" fill="#ff7a1a" /><rect x="7" y="7" width="1" height="1" fill="#3c6b2a" />
      <rect x="7" y="9" width="1" height="1" fill="#ffe08a" /><rect x="9" y="9" width="1" height="1" fill="#ffe08a" />
    </svg>
  ),
};

export function ThemePicker({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const t = useT();
  const themes = useAvailableThemes();
  return (
    <div className="theme-picker" role="group" aria-label={t("scene")}>
      {themes.map((name) => (
        <button key={name} type="button" className="swatch" aria-pressed={theme === name} onClick={() => setTheme(name)}>
          {SWATCH[name]}
          <span>{t(`theme_${name}` as Key)}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * Everything that is not the game itself, behind one button: how to play,
 * the scene, settings. `extra` is whatever the current page wants to add
 * (the solo board puts its notes here on a phone).
 */
function Menu({
  open, onClose, theme, setTheme, extra,
}: { open: boolean; onClose: () => void; theme: Theme; setTheme: (t: Theme) => void; extra?: MenuExtra }) {
  const settings = useSettings();
  const t = useT();
  return (
    <Modal open={open} onClose={onClose} labelledBy="menu-title" panelClass="menu-panel">
      {/* pinned to the top while the menu scrolls, so the way back to the
          table is always one tap away */}
      <div className="menu-head">
        <p className="eyebrow" id="menu-title">{t("menu")}</p>
        <button type="button" className="btn-wood menu-close" onClick={onClose}>
          <svg viewBox="0 0 8 8" aria-hidden="true" shapeRendering="crispEdges">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <g key={i} fill="currentColor">
                <rect x={i} y={i} width="1" height="1" /><rect x={7 - i} y={i} width="1" height="1" />
              </g>
            ))}
          </svg>
          {t("close")}
        </button>
      </div>
      {typeof extra === "function" ? extra(onClose) : extra}
      <section className="menu-section">
        <p className="eyebrow mb-3">{t("how_to_play")}</p>
        <p className="copy mb-3" style={{ fontSize: 15 }}>
          {t("how_rule")}
        </p>
        <BarLegend />
        <p className="copy muted mt-3" style={{ fontSize: 14 }}>
          {t("how_bars")}
        </p>
      </section>
      <section className="menu-section">
        <p className="eyebrow mb-3">{t("scene")}</p>
        <ThemePicker theme={theme} setTheme={setTheme} />
      </section>
      <section className="menu-section">
        <p className="eyebrow mb-3">{t("settings")}</p>
        <button type="button" className="toggle" aria-pressed={settings.critters}
          onClick={() => setSetting("critters", !settings.critters)}>
          <span>{t("characters")}</span><i />
        </button>
        <button type="button" className="toggle mt-2.5" aria-pressed={settings.sound}
          onClick={() => setSetting("sound", !settings.sound)}>
          <span>{t("sound")}</span><i />
        </button>
        <div className="lang-picker mt-2.5" role="group" aria-label={t("language")}>
          {(Object.keys(LANGS) as Lang[]).map((l) => (
            <button key={l} type="button" className={settings.lang === l ? "btn" : "btn-wood"} aria-pressed={settings.lang === l}
              lang={l} onClick={() => setSetting("lang", l)}>
              {LANGS[l]}
            </button>
          ))}
        </div>
      </section>
      <InstallSection />
      <Feedback />
      <nav className="menu-links" aria-label={t("about")}>
        <Link to="/privacy" onClick={onClose}>{t("privacy")}</Link>
        <Link to="/terms" onClick={onClose}>{t("terms")}</Link>
      </nav>
      <button type="button" className="btn-wood mt-5 w-full" onClick={onClose}>{t("close")}</button>
    </Modal>
  );
}

/** Offered only where the browser can install the game and it is not yet. */
function InstallSection() {
  const t = useT();
  const { way, install } = useInstall();
  if (!way) return null;
  return (
    <section className="menu-section">
      {way === "prompt" ? (
        <button type="button" className="btn-wood w-full" onClick={() => void install()}>{t("install")}</button>
      ) : (
        <p className="copy muted" style={{ fontSize: 15 }}>{t("install_ios")}</p>
      )}
    </section>
  );
}

/** A short note to the makers, sent to the game's own server. */
function Feedback() {
  const t = useT();
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const send = async () => {
    const message = text.trim();
    if (!message) return;
    setState("sending");
    const ok = await report("feedback", { message });
    setState(ok ? "sent" : "failed");
    if (ok) setText("");
  };
  return (
    <section className="menu-section">
      <p className="eyebrow mb-3"><label htmlFor="feedback">{t("feedback")}</label></p>
      {state === "sent" ? (
        <p className="copy" role="status">{t("feedback_thanks")}</p>
      ) : (
        <>
          <textarea id="feedback" className="field field-text feedback-box w-full" rows={3} maxLength={1000}
            placeholder={t("feedback_hint")} value={text} onChange={(e) => setText(e.target.value)} />
          {state === "failed" && <p className="field-error mt-2" role="alert">{t("feedback_failed")}</p>}
          <button type="button" className="btn-wood mt-2.5 w-full" disabled={!text.trim() || state === "sending"} onClick={send}>
            {state === "sending" ? t("sending") : t("send")}
          </button>
        </>
      )}
    </section>
  );
}

/** What a page adds to the menu: sections of its own. A function gets
 *  `close`, for actions that should shut the menu behind them. */
export type MenuExtra = React.ReactNode | ((close: () => void) => React.ReactNode);

/**
 * Title, page tools, menu button. One row on a desktop; on anything
 * narrower the tools drop to their own full-width row so the title never
 * wraps.
 */
export function Masthead({
  theme, setTheme, right, lead, hero, menuExtra,
}: {
  theme: Theme; setTheme: (t: Theme) => void; right?: React.ReactNode;
  /** sits directly above a board, so leaves headroom for its critter */
  lead?: boolean;
  /** the front door: the name big and centred, with a strapline */
  hero?: boolean;
  menuExtra?: MenuExtra;
}) {
  const [menu, setMenu] = useState(false);
  const t = useT();
  return (
    <header className={`masthead ${lead ? "stage-lead" : ""} ${hero ? "is-hero" : ""}`}>
      <Link to="/" className="title masthead-title" aria-label="Crack the Code">
        {/* one element per letter, so the critters can hang from them */}
        {Array.from("Crack the Code").map((ch, i) =>
          ch === " " ? <span key={i}> </span>
            : <span key={i} data-world="letter" aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>{ch}</span>,
        )}
      </Link>
      {hero && (
        <p className="tagline">
          {t("tagline")}
        </p>
      )}
      {right && <div className="toolbar">{right}</div>}
      <button type="button" className="menu-btn" aria-label={t("menu")} aria-haspopup="dialog"
        data-world="box" data-world-id="menu" onClick={() => setMenu(true)}>
        <svg viewBox="0 0 10 10" aria-hidden="true" shapeRendering="crispEdges">
          <rect x="1" y="1" width="8" height="2" fill="currentColor" />
          <rect x="1" y="4" width="8" height="2" fill="currentColor" />
          <rect x="1" y="7" width="8" height="2" fill="currentColor" />
        </svg>
      </button>
      <Menu open={menu} onClose={() => setMenu(false)} theme={theme} setTheme={setTheme} extra={menuExtra} />
    </header>
  );
}

export type LinkState = "connecting" | "live" | "lost" | "closed";

const LINK_LABEL: Record<LinkState, string> = {
  connecting: "Connecting", live: "Connected", lost: "Reconnecting", closed: "Offline",
};

/** The table code with the connection light beside it. */
export function RoomBadge({ code, link }: { code: string; link: LinkState }) {
  const t = useT();
  return (
    <div className="gauge" title={LINK_LABEL[link]} data-world="box" data-world-id="table-code">
      <span className={`link-dot ${link}`} role="img" aria-label={LINK_LABEL[link]} />
      <span className="gauge-label max-sm:sr-only">{t("table")}</span>
      <b>{code}</b>
    </div>
  );
}

/** One short message at a time, pinned to the top where it covers nothing
 *  that matters and never shifts the layout. */
export function Toast({ message, tone = "warn" }: { message: string | null; tone?: "warn" | "info" }) {
  return (
    <div className="toast-layer" aria-live="assertive">
      <AnimatePresence>
        {message && (
          <motion.p key={message} className={`toast ${tone}`}
            initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.18 }}>
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
