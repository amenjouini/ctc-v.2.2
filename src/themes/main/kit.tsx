import { useMemo, type CSSProperties, type ReactNode } from "react";

/* ============================================================
   The illustrated scene kit for the main pack.

   Smooth, painted-looking layers: a gradient sky, a glowing sun or
   moon, soft clouds, ranges of hills and mountains that fade into the
   distance, and props standing on the ground. Sizes are in vh (height
   of the screen) so a phone and a desktop get the same composition;
   ranges stretch to the screen's width, so a phone still sees every peak.

   Every layer leans a little towards the mouse on a desktop (the
   --mx/--my set by Scene.tsx), far layers less than near ones.
   ============================================================ */

/** A small seeded random, so stars and grass stay put between renders. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];

/** A smooth line through the points (Catmull-Rom as cubic Béziers). */
function curve(pts: Pt[]): string {
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/** Straight slopes with softly rounded peaks and valleys: mountains. */
function peaks(pts: Pt[], r = 10): string {
  let d = "";
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], next = pts[i + 1];
    if (!next) { d += ` L${x1},${y1}`; break; }
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, len2 = Math.hypot(next[0] - x1, next[1] - y1) || 1;
    const k = Math.min(r / len, 0.45), k2 = Math.min(r / len2, 0.45);
    d += ` L${(x1 - (x1 - x0) * k).toFixed(1)},${(y1 - (y1 - y0) * k).toFixed(1)}`;
    d += ` Q${x1},${y1} ${(x1 + (next[0] - x1) * k2).toFixed(1)},${(y1 + (next[1] - y1) * k2).toFixed(1)}`;
  }
  return d;
}

/** A layer of the scene, anchored to the bottom, that leans with the mouse. */
export function Layer({ bottom = 0, height, depth = 6, children, style, className = "" }: {
  bottom?: number; height?: number; depth?: number; children: ReactNode; style?: CSSProperties; className?: string;
}) {
  return (
    <div className={`s-layer ${className}`} style={{
      bottom: `${bottom}vh`, height: height === undefined ? undefined : `${height}vh`,
      "--dx": `${depth}px`, "--dy": `${depth / 3}px`, ...style,
    } as CSSProperties}>
      {children}
    </div>
  );
}

/** The sky: a vertical gradient, top to horizon. */
export function Sky({ stops }: { stops: [string, number][] }) {
  return <div className="s-sky" style={{ background: `linear-gradient(180deg, ${stops.map(([c, p]) => `${c} ${p}%`).join(", ")})` }} />;
}

/** Soft light: a radial glow anywhere on the screen. */
export function Glow({ x, y, size, color, className = "" }: { x: string; y: string; size: string; color: string; className?: string }) {
  return <div className={`s-glow ${className}`} style={{ left: x, top: y, width: size, height: size, background: `radial-gradient(circle, ${color} 0%, transparent 68%)` }} />;
}

/** The sun or the moon: a glowing disc with a wide halo; a crescent when
 *  asked, with a few soft craters on a full moon. */
export function Orb({ id, x, top, size, core, edge, halo, crescent, craters, depth = 3 }: {
  id: string; x: string; top: string; size: number; core: string; edge: string; halo: string; crescent?: boolean; craters?: boolean; depth?: number;
}) {
  return (
    <div className="s-orb" style={{ left: x, top, width: `${size}vh`, height: `${size}vh`, "--dx": `${depth}px`, "--dy": `${depth}px` } as CSSProperties}>
      <span className="s-orb-halo" style={{ background: `radial-gradient(circle, ${halo} 0%, transparent 64%)` }} />
      <svg className="smooth" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}-orb`} cx="40%" cy="38%" r="65%">
            <stop offset="0" stopColor={core} />
            <stop offset="1" stopColor={edge} />
          </radialGradient>
          {crescent && (
            <mask id={`${id}-cut`}>
              <rect width="100" height="100" fill="#fff" />
              <circle cx="66" cy="38" r="40" fill="#000" />
            </mask>
          )}
        </defs>
        <circle cx="50" cy="50" r="46" fill={`url(#${id}-orb)`} mask={crescent ? `url(#${id}-cut)` : undefined} />
        {craters && !crescent && (
          <g fill={edge} opacity=".35">
            <circle cx="36" cy="40" r="7" /><circle cx="60" cy="62" r="9" /><circle cx="62" cy="32" r="4" /><circle cx="40" cy="66" r="3.5" />
          </g>
        )}
      </svg>
    </div>
  );
}

/** Twinkling stars in the upper sky. */
export function Stars({ seed, count, height = 55, color = "#fff" }: { seed: number; count: number; height?: number; color?: string }) {
  const stars = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => ({ i, x: r() * 100, y: r() * height, s: r() > 0.85 ? 3 : r() > 0.5 ? 2 : 1.4, tw: 2 + r() * 3, td: -r() * 5 }));
  }, [seed, count, height]);
  return (
    <div className="s-stars">
      {stars.map((s) => (
        <i key={s.i} className={s.s === 3 ? "big" : ""} style={{
          left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, background: color,
          "--tw": `${s.tw}s`, "--td": `${s.td}s`,
        } as CSSProperties} />
      ))}
    </div>
  );
}

/** A fluffy cloud built from overlapping puffs, lit from above. */
const PUFFS: Record<"bank" | "small" | "wisp", [number, number, number][]> = {
  bank: [[38, 58, 22], [62, 42, 28], [96, 34, 34], [132, 44, 26], [158, 56, 20], [80, 56, 22], [118, 58, 22]],
  small: [[40, 54, 18], [64, 40, 22], [90, 46, 20], [110, 56, 14]],
  wisp: [[30, 52, 10], [52, 46, 13], [78, 44, 15], [104, 46, 13], [128, 50, 10], [150, 53, 8]],
};
export function Cloud({ id, kind = "bank", x, top, width, light, shade, opacity = 1, drift = 40, delay = 0, flip }: {
  id: string; kind?: keyof typeof PUFFS; x: string; top: string; width: number; light: string; shade: string;
  opacity?: number; drift?: number; delay?: number; flip?: boolean;
}) {
  const puffs = PUFFS[kind];
  return (
    <div className="s-cloud" style={{ left: x, top, width: `${width}vh`, opacity, "--drift": `${drift}s`, "--delay": `${delay}s`, transform: flip ? "scaleX(-1)" : undefined } as CSSProperties}>
      <svg className="smooth" viewBox="0 0 190 80" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-c`} x1="0" y1="10" x2="0" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0.15" stopColor={light} />
            <stop offset="1" stopColor={shade} />
          </linearGradient>
        </defs>
        <g fill={`url(#${id}-c)`}>
          {puffs.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
          <rect x={puffs[0][0]} y="52" width={puffs[puffs.length - 1][0] - puffs[0][0]} height="24" rx="12" />
        </g>
      </svg>
    </div>
  );
}

/** A range of hills (smooth) or mountains (peaked), with a lit rim,
 *  optional snow above a line, and things standing along its top. */
export function Range({ id, pts, kind = "hills", height, bottom = 0, top, bottomColor, rim, snow, depth = 6, opacity, children }: {
  id: string; pts: Pt[]; kind?: "hills" | "peaks"; height: number; bottom?: number;
  top: string; bottomColor: string; rim?: string; snow?: { line: number; light: string; shade: string };
  depth?: number; opacity?: number; children?: ReactNode;
}) {
  const line = useMemo(() => (kind === "peaks" ? peaks(pts) : curve(pts)), [pts, kind]);
  const body = `M0,100 L${pts[0][0]},${pts[0][1]}${line} L1000,100 Z`;
  // Snow: on mountains, a cap down each peak's slopes with a ragged lower
  // edge; on hills, everything above the snow line.
  const snowEdge = useMemo(() => {
    if (!snow) return "";
    const r = rng(id.length * 31 + snow.line);
    if (kind === "peaks") {
      let d = "";
      for (let i = 1; i < pts.length - 1; i++) {
        const [x, y] = pts[i], L = pts[i - 1], R = pts[i + 1];
        if (!(y < L[1] && y < R[1]) || y > snow.line) continue;
        const k = Math.min(0.55, (snow.line - y) / Math.max(1, Math.max(L[1], R[1]) - y));
        const lx = x + (L[0] - x) * k, ly = y + (L[1] - y) * k, rx = x + (R[0] - x) * k, ry = y + (R[1] - y) * k;
        d += `M${lx.toFixed(1)},${ly.toFixed(1)} L${x},${y - 1} L${rx.toFixed(1)},${ry.toFixed(1)}`;
        const n = 5;
        for (let j = 1; j <= n; j++) {
          const t = j / n, px = rx + (lx - rx) * t, py = ry + (ly - ry) * t;
          d += ` L${(px + (r() - 0.5) * 6).toFixed(1)},${(py + (j % 2 ? 4 + r() * 5 : r() * 2)).toFixed(1)}`;
        }
        d += " Z ";
      }
      return d;
    }
    let d = `M0,0 L0,${snow.line}`;
    for (let x = 0; x <= 1000; x += 18) d += ` Q${x + 9},${snow.line + 3 + r() * 9} ${x + 18},${snow.line + r() * 3}`;
    return `${d} L1000,0 Z`;
  }, [snow, id, kind, pts]);
  return (
    <Layer bottom={bottom} height={height} depth={depth} style={{ opacity }}>
      <svg className="smooth s-fill" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottomColor} />
          </linearGradient>
          {snow && (
            <>
              <clipPath id={`${id}-clip`}><path d={body} /></clipPath>
              <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={snow.light} />
                <stop offset="1" stopColor={snow.shade} />
              </linearGradient>
            </>
          )}
        </defs>
        <path d={body} fill={`url(#${id}-g)`} />
        {snow && <path d={snowEdge} fill={`url(#${id}-s)`} clipPath={`url(#${id}-clip)`} />}
        {rim && <path d={`M${pts[0][0]},${pts[0][1]}${line}`} fill="none" stroke={rim} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />}
      </svg>
      {children}
    </Layer>
  );
}

/** Something standing in the scene: positioned from the left or right
 *  edge (in % of the width) and the bottom, sized by its height. */
export function Thing({ at, side = "left", bottom, h, depth = 10, children, className = "", style }: {
  at: number; side?: "left" | "right"; bottom: number; h: number; depth?: number; children: ReactNode; className?: string; style?: CSSProperties;
}) {
  return (
    <div className={`s-thing ${className}`} style={{
      [side]: `${at}%`, bottom: `${bottom}vh`, height: `${h}vh`,
      "--dx": `${depth}px`, "--dy": `${depth / 4}px`, ...style,
    } as CSSProperties}>
      {children}
    </div>
  );
}

/** Drifting points of light: fireflies, wisps, dust in the sun. */
export function Lights({ seed, count, top, height, color, size = 4 }: { seed: number; count: number; top: number; height: number; color: string; size?: number }) {
  const bits = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => ({
      i, x: r() * 100, y: top + r() * height, dur: 7 + r() * 8, glow: 1.6 + r() * 2.4, delay: -r() * 10,
      dx: (r() - 0.5) * 90, dy: -20 - r() * 60, s: size * (0.6 + r() * 0.7),
    }));
  }, [seed, count, top, height, size]);
  return (
    <div className="s-lights">
      {bits.map((b) => (
        <i key={b.i} style={{
          left: `${b.x}%`, top: `${b.y}%`, width: b.s, height: b.s, "--c": color,
          "--dur": `${b.dur}s`, "--glow-t": `${b.glow}s`, "--delay": `${b.delay}s`, "--mx2": `${b.dx}px`, "--my2": `${b.dy}px`,
        } as CSSProperties} />
      ))}
    </div>
  );
}

/** A band of mist that drifts slowly sideways. */
export function Mist({ bottom, height, color, slow }: { bottom: number; height: number; color: string; slow?: boolean }) {
  return (
    <div className={`s-mist ${slow ? "slow" : ""}`} style={{
      bottom: `${bottom}vh`, height: `${height}vh`,
      background: `linear-gradient(to top, transparent, ${color} 45%, ${color} 55%, transparent)`,
    }} />
  );
}
