import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROOM_CODE_LENGTH, isRoomCode, makeRoomCode, normaliseRoom } from "@shared/engine";
import { NAME_MAX } from "@shared/protocol";
import { Masthead } from "@/components/Chrome";
import { readName, saveName } from "@/hooks/usePlayerName";
import type { Theme } from "@/hooks/useTheme";
import { dailyStatus } from "@/hooks/useDailyGame";
import { triesText, useLang, useT } from "@/i18n";

export function Home({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const nav = useNavigate();
  const t = useT();
  const [join, setJoin] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [name, setName] = useState(readName);
  const lang = useLang();
  const [daily] = useState(dailyStatus);

  const remember = (v: string) => {
    setName(v);
    saveName(v);
  };

  const host = () => nav(`/room/${makeRoomCode()}`, { state: { create: true } });
  const enter = () => {
    const c = normaliseRoom(join);
    if (c.length < ROOM_CODE_LENGTH) return setJoinError(t("err_code_short"));
    if (!isRoomCode(c)) return setJoinError(t("err_code_bad"));
    nav(`/room/${c}`);
  };

  return (
    <div className="shell relative mx-auto w-full max-w-[680px]">
      <Masthead theme={theme} setTheme={setTheme} hero />

      <div className="shell-scroll mt-4">
        <div className="frame home p-4 sm:p-6">
          <button type="button" className="btn btn-hero daily-hero w-full" onClick={() => nav("/daily")}
            aria-label={t("daily_n", { n: daily.number })}>
            <span className="cal" aria-hidden="true"><small>{t("cal_label")}</small><b>{daily.number}</b></span>
            <span className="what">
              <span>{t("daily_title")}</span>
              <small>
                {daily.solved
                  ? t("daily_done", { tries: triesText(lang, daily.tries ?? 0) })
                  : t("daily_tagline")}
                {daily.streak > 0 && (
                  <span className="streak-chip" title={t("streak")}>
                    <svg viewBox="0 0 3 4" shapeRendering="crispEdges" aria-hidden="true">
                      <path d="M1 0h1v1h1v3H0V1h1z" fill="currentColor" /><path d="M1 2h1v2H1z" fill="#fff6c8" />
                    </svg>
                    {daily.streak}
                  </span>
                )}
              </small>
            </span>
            <svg className="go" viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">
              <path d="M2 0h1v1h1v1h1v1h1v1H5v1H4v1H3v1H2V6h1V5h1V4H0V3h4V2H3V1H2z" />
            </svg>
          </button>
          <button type="button" className="btn-wood btn-big btn-icon mt-3 w-full" onClick={() => nav("/solo")}>
            <svg viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M2 0h5v1h1v3H7v1H2V4H1V1h1z" fill="var(--paper-5)" />
              <path d="M3 2h1v1H3zM5 2h1v1H5z" fill="var(--ink)" />
              <path d="M1 6h7v1h1v2H0V7h1z" fill="var(--brass-4)" />
            </svg>
            <span>{t("play_solo")}</span>
          </button>

          <div className="inset mt-4 p-4">
            <p className="eyebrow friend-head mb-3">
              <svg viewBox="0 0 13 9" shapeRendering="crispEdges" aria-hidden="true">
                <path d="M1 0h4v1h1v3H5v1H1V4H0V1h1z" fill="var(--paper-4)" />
                <path d="M8 0h4v1h1v3h-1v1H8V4H7V1h1z" fill="var(--brass-4)" />
                <path d="M0 6h6v3H0zM7 6h6v3H7z" fill="var(--key-hi)" />
              </svg>
              {t("play_friend")}
            </p>
            <label className="field-label" htmlFor="player-name">{t("your_name")}</label>
            <input id="player-name" className="field field-text mb-3 w-full"
              maxLength={NAME_MAX} autoComplete="nickname" enterKeyHint="done"
              value={name} onChange={(e) => remember(e.target.value)} />
            <button type="button" className="btn-wood w-full" onClick={host}>{t("create_table")}</button>
            <div className="or-rule" aria-hidden="true">·</div>
            <label className="field-label" htmlFor="join-code">{t("join_with_code")}</label>
            <div className="flex gap-2">
              <input id="join-code" className="field min-w-0 flex-1" placeholder={t("code_placeholder")} maxLength={ROOM_CODE_LENGTH}
                autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go"
                aria-invalid={Boolean(joinError)} aria-describedby={joinError ? "join-error" : undefined}
                value={join} onChange={(e) => { setJoin(normaliseRoom(e.target.value)); setJoinError(null); }}
                onKeyDown={(e) => e.key === "Enter" && enter()} />
              <button type="button" className="btn-wood" onClick={enter} disabled={join.length === 0}>{t("join")}</button>
            </div>
            {joinError && <p id="join-error" className="field-error mt-2" role="alert">{joinError}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
