import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { CritterKind } from "@/world/sprites";

/* ============================================================
   The main pack's critters, drawn smooth to match its scenes.

   Each is a 32x32 picture (the same box and the same feet as its pixel
   twin, so the world moves it the same way), facing right, lit from the
   top-left. The markup follows the pixel sprites: an <svg class=
   "pixel-art smooth"> with one <g class="frame" data-img="base"> (the
   frame player only ever needs "base"), a <g class="lids"> flashed to
   blink, and an empty <g class="outfit">. Walking is a soft waddle in CSS.
   ============================================================ */

function useUid() {
  return useId().replace(/[^a-zA-Z0-9]/g, "");
}

function Shell({ children, lids, defs }: { children: React.ReactNode; lids: React.ReactNode; defs: React.ReactNode }) {
  const [blinkDelay] = useState(() => `${(-Math.random() * 4).toFixed(2)}s`);
  return (
    <svg className="pixel-art smooth" viewBox="0 0 32 32" style={{ "--blink-delay": blinkDelay } as CSSProperties} aria-hidden="true">
      <defs>{defs}</defs>
      <g className="frame" data-img="base">{children}</g>
      <g className="lids">{lids}</g>
      <g className="outfit" />
    </svg>
  );
}

const INK = "rgba(20, 14, 30, .55)";

function Ghost() {
  const u = useUid();
  return (
    <Shell
      defs={<radialGradient id={`${u}g`} cx="35%" cy="25%" r="80%"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#ebe6fb" /><stop offset="1" stopColor="#c4b8ec" /></radialGradient>}
      lids={<g fill="#ece7fb"><ellipse cx="13" cy="15" rx="1.6" ry="2.2" /><ellipse cx="19.5" cy="15" rx="1.6" ry="2.2" /></g>}>
      <ellipse cx="5.6" cy="18.5" rx="2" ry="1.4" fill={`url(#${u}g)`} stroke={INK} strokeWidth=".4" />
      <ellipse cx="26.4" cy="18" rx="2" ry="1.4" fill={`url(#${u}g)`} stroke={INK} strokeWidth=".4" />
      <path d="M6.5 18 C6.5 10 10.5 6 16 6 C21.5 6 25.5 10 25.5 18 L25.5 27 Q24 29.6 22.2 27.6 Q20.2 30 18.2 27.6 Q16.2 30 14.2 27.6 Q12.2 30 10.2 27.6 Q8.4 29.6 6.5 27 Z"
        fill={`url(#${u}g)`} stroke={INK} strokeWidth=".45" />
      <ellipse cx="13" cy="15" rx="1.4" ry="2" fill="#2a2140" /><ellipse cx="19.5" cy="15" rx="1.4" ry="2" fill="#2a2140" />
      <circle cx="13.5" cy="14.2" r=".5" fill="#fff" /><circle cx="20" cy="14.2" r=".5" fill="#fff" />
      <ellipse cx="16.3" cy="19.6" rx="1.1" ry="1.4" fill="#2a2140" />
      <ellipse cx="10.6" cy="18" rx="1.4" ry=".8" fill="#ffb0c8" opacity=".7" /><ellipse cx="22" cy="18" rx="1.4" ry=".8" fill="#ffb0c8" opacity=".7" />
    </Shell>
  );
}

function Fox() {
  const u = useUid();
  return (
    <Shell
      defs={<>
        <radialGradient id={`${u}o`} cx="35%" cy="25%" r="85%"><stop offset="0" stopColor="#ffb860" /><stop offset=".6" stopColor="#f2862e" /><stop offset="1" stopColor="#c8581c" /></radialGradient>
        <linearGradient id={`${u}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff8ec" /><stop offset="1" stopColor="#f2dcc0" /></linearGradient>
      </>}
      lids={<g fill="#f2862e"><ellipse cx="14.4" cy="14" rx="1.2" ry="1.6" /><ellipse cx="19.6" cy="14" rx="1.2" ry="1.6" /></g>}>
      <path d="M9 27 Q2 25 3 17 Q4 11 8 10 Q6 16 9 20 Q11 23 12 26 Z" fill={`url(#${u}o)`} stroke={INK} strokeWidth=".4" />
      <path d="M3.4 15 Q4 11 8 10 Q6.4 12.4 6.6 15 Q5 15.6 3.4 15 Z" fill={`url(#${u}c)`} />
      <ellipse cx="17" cy="23.5" rx="7.5" ry="6.5" fill={`url(#${u}o)`} stroke={INK} strokeWidth=".4" />
      <ellipse cx="17" cy="25" rx="4.2" ry="4.4" fill={`url(#${u}c)`} />
      <ellipse cx="13.6" cy="29.6" rx="2" ry="1.1" fill="#5a2a14" /><ellipse cx="20.6" cy="29.6" rx="2" ry="1.1" fill="#5a2a14" />
      <path d="M11 11 L11.4 4.6 L15.4 8.6 Z M19 8.6 L23 4.6 L23.4 11 Z" fill={`url(#${u}o)`} stroke={INK} strokeWidth=".4" strokeLinejoin="round" />
      <path d="M12 9.6 L12.2 6.4 L14.2 8.6 Z M20 8.6 L22.2 6.4 L22.4 9.6 Z" fill="#ffb8b0" />
      <circle cx="17.2" cy="13.6" r="7" fill={`url(#${u}o)`} stroke={INK} strokeWidth=".4" />
      <path d="M11 15 Q13 20 17.2 20.4 Q21.4 20 23.4 15 Q20 17.6 17.2 16.4 Q14.4 17.6 11 15 Z" fill={`url(#${u}c)`} />
      <ellipse cx="14.4" cy="14" rx="1.1" ry="1.5" fill="#2a1710" /><ellipse cx="19.6" cy="14" rx="1.1" ry="1.5" fill="#2a1710" />
      <circle cx="14.8" cy="13.4" r=".4" fill="#fff" /><circle cx="20" cy="13.4" r=".4" fill="#fff" />
      <ellipse cx="17.2" cy="17.1" rx="1" ry=".7" fill="#2a1710" />
    </Shell>
  );
}

function Santa() {
  const u = useUid();
  return (
    <Shell
      defs={<>
        <radialGradient id={`${u}r`} cx="35%" cy="25%" r="85%"><stop offset="0" stopColor="#e84a4a" /><stop offset=".6" stopColor="#c21a24" /><stop offset="1" stopColor="#920110" /></radialGradient>
        <linearGradient id={`${u}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d8dcea" /></linearGradient>
        <radialGradient id={`${u}f`} cx="40%" cy="35%"><stop offset="0" stopColor="#ffe0c4" /><stop offset="1" stopColor="#f2b896" /></radialGradient>
      </>}
      lids={<g fill="#ffd8bc"><circle cx="15" cy="11.6" r=".9" /><circle cx="18.6" cy="11.6" r=".9" /></g>}>
      <ellipse cx="13.2" cy="30" rx="2.4" ry="1.3" fill="#1e1a22" /><ellipse cx="20" cy="30" rx="2.4" ry="1.3" fill="#1e1a22" />
      <ellipse cx="7.8" cy="21" rx="2.2" ry="3.6" fill={`url(#${u}r)`} stroke={INK} strokeWidth=".4" />
      <ellipse cx="25.2" cy="21" rx="2.2" ry="3.6" fill={`url(#${u}r)`} stroke={INK} strokeWidth=".4" />
      <circle cx="7.8" cy="24.6" r="1.6" fill="#1C543F" /><circle cx="25.2" cy="24.6" r="1.6" fill="#1C543F" />
      <ellipse cx="16.5" cy="23" rx="8.4" ry="6.6" fill={`url(#${u}r)`} stroke={INK} strokeWidth=".4" />
      <rect x="15.4" y="17" width="2.2" height="11.6" fill={`url(#${u}w)`} />
      <rect x="8.4" y="23.6" width="16.2" height="2.4" rx="1" fill="#1e1a22" />
      <rect x="15" y="23.2" width="3" height="3.2" rx=".6" fill="none" stroke="#e0b060" strokeWidth=".9" />
      <circle cx="16.8" cy="12.2" r="4.8" fill={`url(#${u}f)`} />
      <g fill={`url(#${u}w)`}>
        <circle cx="12.6" cy="15" r="2.4" /><circle cx="15" cy="17" r="2.6" /><circle cx="18.4" cy="17" r="2.6" /><circle cx="21" cy="15" r="2.4" /><circle cx="16.8" cy="18.6" r="2.4" />
      </g>
      <path d="M13.4 14 Q15.2 13 16.8 14 Q18.4 13 20.2 14 Q18.4 15.4 16.8 14.6 Q15.2 15.4 13.4 14 Z" fill="#ffffff" />
      <circle cx="15" cy="11.6" r=".75" fill="#2b1a14" /><circle cx="18.6" cy="11.6" r=".75" fill="#2b1a14" />
      <circle cx="16.8" cy="13" r=".9" fill="#ee8a78" />
      <path d="M11.6 9.6 Q12.4 4 17 3.6 Q22 3 24.4 5.6 Q20.6 5.4 20.8 9.6 Z" fill={`url(#${u}r)`} stroke={INK} strokeWidth=".4" />
      <rect x="11" y="8.6" width="11.6" height="2.6" rx="1.3" fill={`url(#${u}w)`} />
      <circle cx="25" cy="5.6" r="1.9" fill={`url(#${u}w)`} />
    </Shell>
  );
}

function Crane() {
  const u = useUid();
  return (
    <Shell
      defs={<radialGradient id={`${u}w`} cx="40%" cy="25%" r="80%"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#eef0f8" /><stop offset="1" stopColor="#c8ccdc" /></radialGradient>}
      lids={<circle cx="24.6" cy="5.8" r=".75" fill="#f6f6fb" />}>
      <g stroke="#3a3640" strokeWidth=".8" strokeLinecap="round" fill="none">
        <path d="M12 23 L12.4 27 L11.6 30.6" /><path d="M15.4 23 L15.8 27 L15 30.6" />
        <path d="M9.8 30.8 L13.4 30.8 M13.2 30.8 L16.8 30.8" />
      </g>
      <path d="M7 18.4 Q2 18.6 1.8 22.6 Q5 22.2 6 24 Q7 21.6 9 21.6 Z" fill="#26222e" />
      <ellipse cx="13.6" cy="19.6" rx="7.6" ry="4.6" fill={`url(#${u}w)`} stroke="rgba(40,40,60,.35)" strokeWidth=".4" />
      <path d="M8 18 Q12 15.4 18 16.6 Q14 19 8 18 Z" fill="#ffffff" />
      <path d="M18.4 17.6 Q22.6 14 21.6 9.6 Q21 6.6 23 5.6" fill="none" stroke="#26222e" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="6" r="2.3" fill={`url(#${u}w)`} />
      <circle cx="23.8" cy="4.2" r="1.2" fill="#e8303a" />
      <circle cx="24.6" cy="5.8" r=".7" fill="#121119" />
      <path d="M26 6 L30.6 7.2 L26 7.6 Z" fill="#c9b46a" />
    </Shell>
  );
}

function Panda() {
  const u = useUid();
  return (
    <Shell
      defs={<radialGradient id={`${u}w`} cx="38%" cy="28%" r="80%"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#f2f0f6" /><stop offset="1" stopColor="#cdc8da" /></radialGradient>}
      lids={<g fill="#2b2935"><circle cx="13.6" cy="12.4" r="1" /><circle cx="18.6" cy="12.4" r="1" /></g>}>
      <circle cx="10.4" cy="6.6" r="2.7" fill="#2b2935" /><circle cx="21.6" cy="6.6" r="2.7" fill="#2b2935" />
      <ellipse cx="12" cy="29.4" rx="2.8" ry="1.8" fill="#2b2935" /><ellipse cx="20" cy="29.4" rx="2.8" ry="1.8" fill="#2b2935" />
      <ellipse cx="16" cy="23.6" rx="8" ry="6.6" fill={`url(#${u}w)`} stroke={INK} strokeWidth=".4" />
      <path d="M8.4 19.6 Q16 23 23.6 19.6 L23.4 18 Q16 20.6 8.6 18 Z" fill="#2b2935" />
      <ellipse cx="8.8" cy="22.4" rx="2.3" ry="3.6" fill="#2b2935" /><ellipse cx="23.2" cy="22.2" rx="2.3" ry="3.6" fill="#2b2935" />
      <path d="M24 20 L28 14.6" stroke="#5aa848" strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="27.6" cy="15.4" rx="2" ry=".7" fill="#7ac85a" transform="rotate(-40 27.6 15.4)" />
      <circle cx="16" cy="12.6" r="7.6" fill={`url(#${u}w)`} stroke={INK} strokeWidth=".4" />
      <ellipse cx="13.2" cy="12.9" rx="1.9" ry="2.5" fill="#2b2935" transform="rotate(25 13.2 12.9)" />
      <ellipse cx="18.8" cy="12.9" rx="1.9" ry="2.5" fill="#2b2935" transform="rotate(-25 18.8 12.9)" />
      <circle cx="13.6" cy="12.4" r=".85" fill="#fff" /><circle cx="18.6" cy="12.4" r=".85" fill="#fff" />
      <ellipse cx="16" cy="15.6" rx="1" ry=".7" fill="#2b2935" />
      <path d="M15 16.6 Q16 17.4 17 16.6" fill="none" stroke="#2b2935" strokeWidth=".4" />
      <ellipse cx="10.4" cy="15.4" rx="1.2" ry=".7" fill="#f2a0b4" opacity=".8" /><ellipse cx="21.6" cy="15.4" rx="1.2" ry=".7" fill="#f2a0b4" opacity=".8" />
    </Shell>
  );
}

/** The smooth twins, by kind. Kinds without one fall back to pixel art. */
export const SMOOTH_ART: Partial<Record<CritterKind, () => JSX.Element>> = {
  ghost: Ghost, fox: Fox, santa: Santa, crane: Crane, panda: Panda,
};

/* ---------- Santa's sleigh ride ---------- */

function Reindeer({ x, lead, phase }: { x: number; lead?: boolean; phase: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className={`s-gallop ${phase ? "alt" : ""}`} stroke="#5a3420" strokeWidth="2" strokeLinecap="round">
        <path className="leg-a" d="M8 30 L4 40 M20 30 L26 39" /><path className="leg-b" d="M10 30 L12 41 M18 30 L16 41" />
      </g>
      <ellipse cx="14" cy="26" rx="11" ry="6" fill="#9a5a32" />
      <ellipse cx="14" cy="29" rx="7" ry="2.6" fill="#d8a878" />
      <path d="M22 24 Q26 16 28 12" stroke="#9a5a32" strokeWidth="5" strokeLinecap="round" fill="none" />
      <ellipse cx="31" cy="11" rx="5" ry="3.4" fill="#9a5a32" />
      <ellipse cx="34.4" cy="12" rx="2.4" ry="2" fill="#d8a878" />
      <circle cx="36.6" cy="11.4" r={lead ? 1.9 : 1.2} fill={lead ? "#ff3a3a" : "#3a2014"} style={lead ? { filter: "drop-shadow(0 0 3px #ff4a4a)" } : undefined} />
      <circle cx="31" cy="10" r=".8" fill="#1a0f0a" />
      <path d="M28 8 Q26 2 22 1 M27 6 Q24 5 23 3 M31 7 Q32 1 36 0 M32 4 Q35 4 36 3" stroke="#e8d2a8" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <path d="M2 24 Q0 22 1 20" stroke="#d8a878" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17 22 Q20 26 26 22" stroke="#1C543F" strokeWidth="1.6" fill="none" />
      <circle cx="21.6" cy="25" r="1.1" fill="#e0b060" />
    </g>
  );
}

/** Santa rides across the sky behind his reindeer, waving, and is gone.
 *  He flies behind the game (with the weather), never over the guesses. */
export function SleighRide({ onDone }: { onDone: () => void }) {
  const u = useUid();
  return createPortal((
    <div className="s-sleigh" onAnimationEnd={(e) => e.target === e.currentTarget && onDone()} aria-hidden="true">
      <svg className="smooth" viewBox="0 0 250 64">
        <defs>
          <linearGradient id={`${u}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8202c" /><stop offset="1" stopColor="#920110" /></linearGradient>
        </defs>
        <g className="s-trail" fill="#ffe8a8">
          {[[2, 44, 1.6], [12, 40, 1.2], [20, 46, 1], [8, 50, 0.9], [26, 42, 0.8]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        </g>
        <path d="M70 40 Q110 30 150 26 M70 40 Q120 34 196 20" stroke="#e0b060" strokeWidth=".8" fill="none" opacity=".8" />
        <g transform="translate(30 10)">
          <path d="M8 38 Q4 46 14 48 L58 48 Q66 48 68 42" fill="none" stroke="#A8753E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M10 24 L52 24 Q60 24 60 32 L58 40 L14 40 Q6 40 8 30 Z" fill={`url(#${u}s)`} />
          <path d="M10 24 L52 24" stroke="#e0b060" strokeWidth="1.6" />
          <ellipse cx="18" cy="20" rx="8" ry="6" fill="#8a6a3a" />
          <circle cx="40" cy="16" r="9" fill="#c21a24" />
          <circle cx="44" cy="8" r="4.5" fill="#ffd8bc" />
          <g fill="#ffffff"><circle cx="42" cy="12" r="3" /><circle cx="45.5" cy="12.6" r="3" /><circle cx="44" cy="15" r="2.6" /></g>
          <path d="M39 6 Q42 -1 50 1 Q48 3 49 6 Z" fill="#c21a24" /><rect x="39" y="5" width="11" height="2.4" rx="1.2" fill="#fff" /><circle cx="50.6" cy="1.6" r="1.6" fill="#fff" />
          <g className="s-wave"><path d="M48 14 L56 4" stroke="#c21a24" strokeWidth="3.4" strokeLinecap="round" /><circle cx="56.6" cy="3.4" r="2" fill="#1C543F" /></g>
        </g>
        <Reindeer x={106} phase={1} /><Reindeer x={150} phase={0} /><Reindeer x={194} lead phase={1} />
      </svg>
    </div>
  ), document.body);
}

/** Every so often, when no critter is out, the sleigh crosses the sky. */
export function useSleigh(active: boolean, busy: boolean) {
  const [riding, setRiding] = useState(false);
  const rides = useRef(0);
  const busyRef = useRef(busy);
  busyRef.current = busy;
  useEffect(() => {
    if (riding || !active || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const next = (ms: number) => {
      timer = window.setTimeout(() => {
        if (document.hidden || busyRef.current) return next(6000);
        setRiding(true);
      }, ms);
    };
    next(rides.current++ ? 40000 + Math.random() * 30000 : 12000 + Math.random() * 8000);
    return () => window.clearTimeout(timer);
  }, [active, riding]);
  return { riding, done: () => setRiding(false) };
}
