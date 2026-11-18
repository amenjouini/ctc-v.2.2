import { useEffect, useRef, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { CODE_LENGTH, type Code, type Verdict } from "@shared/engine";
import { useLang, useT, verdictText } from "@/i18n";
import { BarMarks } from "./BarMarks";

interface Props {
  guess: Code;
  verdict: Verdict;
  ordinal: number;
  /** an opponent's attempt on your code, rendered a shade cooler */
  theirs?: boolean;
  /** the newest try: its tiles flip in and its socket glows */
  latest?: boolean;
  onLoad?: (guess: Code) => void;
}

export function GuessRow({ guess, verdict, ordinal, theirs, latest, onLoad }: Props) {
  const t = useT();
  const lang = useLang();
  const won = verdict.exact === CODE_LENGTH;
  const dud = verdict.exact + verdict.misplaced === 0;
  const label = t("try_label", { n: ordinal, guess: guess.join(" "), verdict: verdictText(lang, verdict) });
  const clickable = Boolean(onLoad) && !won;

  const body = (
    <>
      <span className="row-n" aria-hidden="true">{ordinal}</span>
      <span className="row-digits">
        {guess.map((d, i) => (
          <span className="digit" key={i} style={{ "--i": i } as CSSProperties}>
            {d}
          </span>
        ))}
      </span>
      <BarMarks verdict={verdict} />
    </>
  );

  const cls = `row ${won ? "is-win" : ""} ${theirs ? "is-them" : ""} ${latest ? "is-latest" : ""} ${dud ? "is-dud" : ""}`;

  return (
    <motion.div
      role="listitem"
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 32, mass: 0.7 }}
    >
      {clickable ? (
        <button type="button" className={cls} aria-label={`${label} ${t("reuse")}`}
          title={t("reuse_short")} onClick={() => onLoad?.(guess)}>
          {body}
        </button>
      ) : (
        <div className={cls} aria-label={label}>
          {body}
        </div>
      )}
    </motion.div>
  );
}

/**
 * The guess history. Newest at the bottom, and it scrolls itself there
 * whenever a row arrives — on a phone only a few rows fit, and the one
 * that just landed is the one the player needs to read.
 */
export function Ledger({
  turns, empty, theirs, onLoad, label,
}: {
  turns: { guess: Code; verdict: Verdict }[];
  empty: React.ReactNode;
  theirs?: boolean;
  onLoad?: (guess: Code) => void;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: turns.length > 1 ? "smooth" : "auto" });
  }, [turns.length]);

  return (
    <div ref={ref} className="inset ledger" role="list" aria-label={label}>
      {turns.length === 0 ? (
        <div className="ledger-empty" role="listitem">
          <span className="ghost-tiles" aria-hidden="true">
            {Array.from({ length: CODE_LENGTH }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}
          </span>
          {empty}
        </div>
      ) : (
        turns.map((t, i) => (
          <GuessRow key={i} guess={t.guess} verdict={t.verdict} ordinal={i + 1} theirs={theirs}
            latest={i === turns.length - 1} onLoad={onLoad} />
        ))
      )}
    </div>
  );
}
