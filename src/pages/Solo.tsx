import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { playVerdict } from "@/sound";
import type { Code } from "@shared/engine";
import { Masthead } from "@/components/Chrome";
import { Cheer, Critters } from "@/components/Critters";
import { Ledger } from "@/components/GuessRow";
import { Keypad } from "@/components/Keypad";
import { Celebrate, Modal, NotesPad, QuitButton, RailCards } from "@/components/Rail";
import { Reels } from "@/components/Reels";
import { useDraft, useGameKeys } from "@/hooks/useDraft";
import { useSoloGame, REVEALS_PER_DAY } from "@/hooks/useSoloGame";
import { floats, type Theme } from "@/hooks/useTheme";
import { triesText, useLang, useT, verdictText } from "@/i18n";
import type { SoloTurn } from "@/hooks/useSoloGame";

type Draft = ReturnType<typeof useDraft>;

/**
 * The board one player solves alone: the free game and the daily puzzle
 * both use it. `extra` is the button under the keypad, `headNote` the text
 * on the right of the board's heading.
 */
export function SoloBoard({
  theme, game, draft, fire, readout, alert, headNote, extra,
}: {
  theme: Theme;
  game: { turns: SoloTurn[]; solved: boolean; ruledOut: Record<string, boolean>; toggleRuledOut: (d: string) => void };
  draft: Draft;
  fire: () => void;
  readout: string;
  /** the readout says something the bars do not, so it is shown */
  alert: boolean;
  headNote: ReactNode;
  extra: ReactNode;
}) {
  const t = useT();
  // A sound for each new result, not for a board restored on load.
  const count = useRef(game.turns.length);
  useEffect(() => {
    const n = game.turns.length;
    if (n > count.current) playVerdict(game.turns[n - 1].verdict, game.solved);
    count.current = n;
  }, [game.turns, game.solved]);
  return (
    <main className="shell-stage stage-solo">
      <section className="frame board" aria-label={t("your_board")}>
        {/* the critters' table: the whole board, or on the floating
            layout the key tray they stand on */}
        <Critters theme={theme} table={floats(theme) ? ".board-controls" : undefined} />

        <div className="board-log">
          <div className="board-head">
            <p className="eyebrow">{t("your_guesses")}</p>
            <p className="eyebrow">{headNote}</p>
          </div>

          <Ledger turns={game.turns} onLoad={game.solved ? undefined : draft.load} label={t("your_guesses")}
            empty={<p className="eyebrow">{t("four_digits")}</p>} />

          {/* Shown only when it says something the bars do not. */}
          <p className={alert ? "parchment readout is-alert" : "readout sr-only"} aria-live="polite">
            {readout}
          </p>
        </div>

        <div className="board-controls">
          <div className="reels-well">
            <Reels slots={draft.slots} active={draft.slot} locked={game.solved} onFocusSlot={draft.setSlot} />
          </div>

          <Keypad
            isBlocked={draft.isBlocked} ruledOut={game.ruledOut} used={draft.used} disabled={game.solved}
            canErase={draft.used.length > 0} canSubmit={draft.complete && !game.solved} submitLabel={t("crack_it")}
            onPlace={draft.place} onErase={draft.erase} onSubmit={fire}
            onRuleOut={game.toggleRuledOut}
          />

          {extra}
        </div>
      </section>

      <aside className="rail max-lg:hidden">
        <RailCards ruledOut={game.ruledOut} onToggle={game.toggleRuledOut} />
      </aside>
    </main>
  );
}

export function Solo({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  const game = useSoloGame();
  const t = useT();
  const lang = useLang();
  const draft = useDraft();
  const [askNew, setAskNew] = useState(false);
  /** the win card was closed to look back over the board */
  const [reviewing, setReviewing] = useState(false);

  const inProgress = game.turns.length > 0 && !game.solved;

  const fire = useCallback(() => {
    if (!draft.complete || game.solved) return;
    game.submit(draft.slots as Code);
    draft.clear();
  }, [draft, game]);

  const fresh = useCallback(() => {
    game.newGame();
    draft.clear();
    setReviewing(false);
    setAskNew(false);
  }, [game, draft]);

  useGameKeys(draft, fire, !game.solved);

  const spent = REVEALS_PER_DAY - game.revealsLeft;
  const readout =
    game.revealed && !game.solved
      ? t("revealed_readout", { code: game.code.join("") })
      : game.turns.length === 0
        ? ""
        : verdictText(lang, game.turns[game.turns.length - 1].verdict);
  const savedWarning = t("saved_warning");
  const tries = triesText(lang, game.turns.length);
  const showCode = game.revealed && !game.solved;

  return (
    <div className="shell relative mx-auto w-full max-w-[1160px]">
      <Masthead theme={theme} setTheme={setTheme} lead
        menuExtra={(close) => (
          <>
            {/* On a phone the header row is given to the board, so the
                game's own actions live here. */}
            <section className="menu-section sm:hidden">
              <p className="eyebrow mb-3">{t("this_game")}</p>
              <div className="grid gap-2.5">
                <button type="button" className="btn-wood w-full" onClick={() => { close(); if (inProgress) setAskNew(true); else fresh(); }}>{t("new_code")}</button>
                {!game.solved && (
                  <button type="button" className="btn-wood w-full" disabled={game.revealed || game.revealsLeft <= 0}
                    onClick={() => { game.reveal(); close(); }}>
                    {game.revealed ? t("code_shown") : t("show_code_left", { n: game.revealsLeft })}
                  </button>
                )}
                <QuitButton className="btn-quiet w-full" confirm={inProgress} warning={savedWarning} />
              </div>
            </section>
            <section className="menu-section lg:hidden">
              <NotesPad ruledOut={game.ruledOut} onToggle={game.toggleRuledOut} />
            </section>
          </>
        )}
        right={
        <>
          <div className="gauge max-sm:hidden" data-world="box" data-world-id="tries"><span>{t("tries")}</span><b>{game.turns.length}</b></div>
          <div className="gauge" data-world="box" data-world-id="best"><span>{t("best")}</span><b style={{ color: "var(--brass-3)" }}>{game.best ?? "--"}</b></div>
          <button type="button" className="btn-wood" data-world="box" data-world-id="new-code" onClick={() => (inProgress ? setAskNew(true) : fresh())}>{t("new_code")}</button>
          <QuitButton worldBox confirm={inProgress} warning={savedWarning} />
        </>
      } />

      <SoloBoard theme={theme} game={game} draft={draft} fire={fire} readout={readout} alert={showCode}
        headNote={<><span className="sm:hidden">{t("best")} {game.best ?? "--"} &middot; </span>{tries}</>}
        extra={game.solved ? (
          <button type="button" className="btn btn-big board-extra w-full" onClick={fresh}>{t("next_code")}</button>
        ) : (
          <button type="button" className="btn-wood board-extra flex w-full items-center justify-center gap-3.5 max-sm:hidden"
            disabled={game.revealed || game.revealsLeft <= 0}
            onClick={game.reveal}>
            <span>
              {game.revealed ? t("code_shown")
                : game.revealsLeft <= 0 ? t("no_reveals")
                : t("show_code")}
            </span>
            <span className="flex gap-1" aria-label={t("reveals_left", { n: game.revealsLeft, max: REVEALS_PER_DAY })}>
              {Array.from({ length: REVEALS_PER_DAY }).map((_, i) => (
                <span key={i} className={`pip ${i < spent ? "spent" : ""}`} />
              ))}
            </span>
          </button>
        )} />

      <Modal open={askNew} onClose={() => setAskNew(false)} labelledBy="new-title">
        <h2 className="title mb-3 text-center" style={{ fontSize: 24 }} id="new-title">{t("new_q")}</h2>
        <p className="copy text-center" style={{ color: "var(--paper-3)" }}>
          {t("new_warning")}
        </p>
        <div className="mt-6 grid gap-2.5">
          <button type="button" className="btn btn-big w-full" onClick={fresh}>{t("new_code")}</button>
          <button type="button" className="btn-quiet w-full" onClick={() => setAskNew(false)} autoFocus>{t("keep_this")}</button>
        </div>
      </Modal>

      <Modal open={game.solved && !reviewing} tone="result" labelledBy="solved-title" onClose={() => setReviewing(true)}
        decor={<Celebrate />}>
        <div className="result-card text-center">
          <span className="rays" aria-hidden="true" />
          <Cheer theme={theme} />
          <h2 className="title result-title mb-3" style={{ fontSize: 24 }} id="solved-title">{t("cracked")}</h2>
          {game.newBest && <div><p className="badge mb-3">{t("new_best")}</p></div>}
          <p className="copy" style={{ color: "var(--paper-4)" }}>
            {t("code_was", { tries })}
          </p>
          <div className="code-reveal my-5">
            {game.code.map((d, i) => <span key={i} className="digit is-gold" style={{ "--i": i } as React.CSSProperties}>{d}</span>)}
          </div>
          {game.revealed && (
            <p className="copy mb-3" style={{ fontSize: 15, color: "var(--rose-4)" }}>
              {t("revealed_note")}
            </p>
          )}
          <button type="button" className="btn btn-big w-full" onClick={fresh} autoFocus>{t("next_code")}</button>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button type="button" className="btn-wood" onClick={() => setReviewing(true)}>{t("see_board")}</button>
            <QuitButton label={t("menu")} confirm={false} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
