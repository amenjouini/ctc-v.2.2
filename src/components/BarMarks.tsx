import { motion, useReducedMotion } from "framer-motion";
import type { Verdict } from "@shared/engine";

/** The guess row slides in over 0.22s; the marks wait for it to land. */
const AFTER_ROW = 0.3;

/* A peg is a 7x7 pixel LED drawn at 2x: a lit body with a glint in its
   top-left and a shaded rim bottom-right. Right-spot pegs are solid,
   wrong-spot pegs are rings with a faint glow inside — shape as well as
   colour, so the difference survives colour blindness. */
const DISC = "M2 0h3v1h1v1h1v3h-1v1h-1v1H2v-1H1v-1H0V2h1V1h1z";
const RING = "M2 0h3v1h1v1h1v3h-1v1h-1v1H2v-1H1v-1H0V2h1V1h1zM2 2v3h3V2z";
const RING_FILL = "M2 2h3v3H2z";

export function Peg({ kind }: { kind: "exact" | "near" }) {
  return (
    <svg className={`peg ${kind}`} viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true">
      {kind === "exact" ? (
        <>
          <path className="p-body" d={DISC} />
          <path className="p-lo" d="M6 3h1v2h-1v1h-1v1H3v-1h2v-1h1z" />
          <path className="p-hi" d="M2 1h2v1H2zM1 2h1v1H1z" />
        </>
      ) : (
        <>
          <path className="p-fill" d={RING_FILL} />
          <path className="p-body" d={RING} fillRule="evenodd" />
          <path className="p-hi" d="M2 0h2v1H2zM0 2h1v2H0z" />
        </>
      )}
    </svg>
  );
}

/**
 * Only what was earned: one peg per hit — solid for right slot, a ring
 * for wrong slot — and nothing for a miss. No hits at all reads as an
 * unlit socket with one dash, never as empty slots.
 *
 * The pegs still pack two over two, never in a line: a row of marks beside
 * a row of four digits gets read as "this mark is that digit", which it is
 * not. The socket grows with what it holds.
 *
 * On a new guess the pegs light up one by one (a flash, then they settle)
 * after the row has landed; with reduced motion they are simply there.
 */
export function BarMarks({ verdict, animate = true }: { verdict: Verdict; animate?: boolean }) {
  const reduce = useReducedMotion();
  const kinds: Array<"exact" | "near"> = [...Array(verdict.exact).fill("exact"), ...Array(verdict.misplaced).fill("near")];
  const pop = animate && !reduce;

  if (!kinds.length) {
    return (
      <span className="bars is-empty" aria-hidden="true">
        <span className="bars-none">&ndash;</span>
      </span>
    );
  }

  return (
    <span className="bars" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${Math.min(2, kinds.length)}, var(--peg))` }}>
      {kinds.map((kind, i) => (
        <motion.span
          key={i}
          style={{ display: "block", lineHeight: 0 }}
          initial={pop ? { scale: 0, filter: "brightness(3)" } : false}
          animate={{ scale: pop ? [0, 1.45, 1] : 1, filter: "brightness(1)" }}
          transition={pop ? { duration: 0.34, times: [0, 0.55, 1], delay: AFTER_ROW + i * 0.16, ease: "easeOut" } : { duration: 0 }}
        >
          <Peg kind={kind} />
        </motion.span>
      ))}
    </span>
  );
}

export function BarSwatch({ kind }: { kind: "exact" | "near" | "absent" }) {
  return kind === "absent" ? <span className="bars-none" style={{ flex: "none" }} /> : <Peg kind={kind} />;
}
