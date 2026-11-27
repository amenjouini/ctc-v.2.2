import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { ThemeId, ThemePack } from "@shared/themes";
import { SWATCH } from "@/components/Chrome";
import { useT, type Key } from "@/i18n";

/**
 * The admin dashboard. Themes work now; the other sections arrive with
 * player accounts. The admin key is kept for this browser tab only
 * (sessionStorage): closing the tab signs you out.
 */

const KEY_STORE = "ctc.adminKey";

interface ThemesState {
  enabled: ThemeId[];
  default: ThemeId;
  all: { id: ThemeId; pack: ThemePack; critters: string[] }[];
}

function readKey(): string {
  try {
    return sessionStorage.getItem(KEY_STORE) ?? "";
  } catch {
    return "";
  }
}

async function api<T>(key: string, method: "GET" | "PUT", body?: unknown): Promise<{ status: number; data?: T }> {
  const res = await fetch("/api/admin/themes", {
    method,
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: res.ok ? ((await res.json()) as T) : undefined };
}

const SECTIONS = ["Themes", "Players", "Rankings", "Daily puzzle", "Live tables", "Reports"] as const;

export function Admin() {
  const t = useT();
  const [key, setKey] = useState(readKey);
  const [typed, setTyped] = useState("");
  const [data, setData] = useState<ThemesState | null>(null);
  const [enabled, setEnabled] = useState<ThemeId[]>([]);
  const [def, setDef] = useState<ThemeId | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const signOut = useCallback((why?: string) => {
    try {
      sessionStorage.removeItem(KEY_STORE);
    } catch {
      /* private mode */
    }
    setKey("");
    setData(null);
    setMsg(why ?? null);
  }, []);

  const load = useCallback(async (k: string) => {
    setBusy(true);
    try {
      const r = await api<ThemesState>(k, "GET");
      if (r.status === 401) return signOut("That key is not right.");
      if (r.status === 429) return signOut("Too many wrong keys from here. Try again in 15 minutes.");
      if (r.status === 404) return signOut("The admin is switched off on this server (no ADMIN_KEY set).");
      if (!r.data) return setMsg("The server did not answer. Try again.");
      try {
        sessionStorage.setItem(KEY_STORE, k);
      } catch {
        /* private mode */
      }
      setKey(k);
      setData(r.data);
      setEnabled(r.data.enabled);
      setDef(r.data.default);
      setMsg(null);
    } catch {
      setMsg("The server could not be reached.");
    } finally {
      setBusy(false);
    }
  }, [signOut]);

  useEffect(() => {
    if (key) void load(key);
    // only on arrival: later loads are explicit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (id: ThemeId) =>
    setEnabled((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const save = async () => {
    if (!enabled.length) return setMsg("Keep at least one theme on.");
    const body = { enabled, default: def && enabled.includes(def) ? def : enabled[0] };
    setBusy(true);
    try {
      const r = await api<{ enabled: ThemeId[]; default: ThemeId }>(key, "PUT", body);
      if (r.status === 401 || r.status === 429) return signOut("Signed out: the key was refused.");
      if (!r.data) return setMsg("Not saved. Try again.");
      setEnabled(r.data.enabled);
      setDef(r.data.default);
      setData((d) => (d ? { ...d, ...r.data } : d));
      setMsg("Saved. Players get the new list the next time they open the game.");
    } catch {
      setMsg("The server could not be reached.");
    } finally {
      setBusy(false);
    }
  };

  const dirty = data && (data.default !== def || data.enabled.length !== enabled.length || data.enabled.some((x) => !enabled.includes(x)));

  return (
    <div className="shell relative mx-auto w-full max-w-[860px]">
      <header className="masthead">
        <Link to="/" className="title masthead-title" aria-label="Crack the Code">Crack the Code</Link>
        {key && data && <button type="button" className="btn-wood" onClick={() => signOut()}>Sign out</button>}
      </header>

      <div className="shell-scroll">
        <div className="frame admin p-4 sm:p-6">
          <p className="eyebrow mb-1">Admin</p>
          {!data ? (
            <form className="admin-login" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) void load(typed.trim()); }}>
              <label className="field-label" htmlFor="admin-key">Admin key</label>
              <input id="admin-key" className="field field-text w-full" type="password" autoComplete="current-password"
                value={typed} onChange={(e) => setTyped(e.target.value)} />
              {msg && <p className="field-error mt-2" role="alert">{msg}</p>}
              <button type="submit" className="btn btn-big mt-3 w-full" disabled={busy || !typed.trim()}>
                {busy ? "Checking..." : "Open the dashboard"}
              </button>
              <p className="copy muted mt-3" style={{ fontSize: 14 }}>
                The key is the ADMIN_KEY set on the server. It is kept for this tab only.
              </p>
            </form>
          ) : (
            <>
              <nav className="admin-tabs" aria-label="Sections">
                {SECTIONS.map((s) => (
                  <button key={s} type="button" className={s === "Themes" ? "btn" : "btn-wood"} disabled={s !== "Themes"}
                    aria-current={s === "Themes" ? "page" : undefined} title={s === "Themes" ? undefined : "Arrives with player accounts"}>
                    {s}
                  </button>
                ))}
              </nav>

              {(["main", "classic"] as const).map((pack) => (
                <section key={pack} className="mt-5">
                  <h2 className="eyebrow mb-1">{pack === "main" ? "Main themes" : "Classic themes"}</h2>
                  <p className="copy muted mb-3" style={{ fontSize: 14 }}>
                    {pack === "main" ? "The current set." : "The first scenes, kept as they were. Off unless you switch them on."}
                  </p>
                  <ul className="admin-themes">
                    {data.all.filter((x) => x.pack === pack).map((x) => {
                      const on = enabled.includes(x.id);
                      return (
                        <li key={x.id} data-theme-id={x.id} className={`inset admin-theme ${on ? "is-on" : ""}`}>
                          <span className="admin-swatch" aria-hidden="true">{SWATCH[x.id]}</span>
                          <span className="admin-name">
                            <b>{t(`theme_${x.id}` as Key)}</b>
                            <small>{x.critters.join(", ")}</small>
                          </span>
                          <label className="admin-default">
                            <input type="radio" name="default-theme" checked={def === x.id} disabled={!on}
                              onChange={() => setDef(x.id)} />
                            Default
                          </label>
                          <button type="button" className="toggle admin-toggle" aria-pressed={on}
                            aria-label={`${t(`theme_${x.id}` as Key)}: ${on ? "on" : "off"}`} onClick={() => toggle(x.id)}>
                            <span>{on ? "On" : "Off"}</span><i />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}

              {msg && <p className="copy mt-4" role="status">{msg}</p>}
              <button type="button" className="btn btn-big mt-4 w-full" disabled={busy || !dirty} onClick={save}>
                {busy ? "Saving..." : dirty ? "Save changes" : "No changes"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
