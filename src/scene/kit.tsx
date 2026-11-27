import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";

/* ============================================================
   The scene kit: everything the places are drawn with.

   Every layer is drawn in ART PIXELS and shown at a fixed screen size
   per art pixel (P: 4px, 3px on phones). The ridges are SVG patterns,
   so they repeat sideways for as wide as the screen is: a phone and a
   wide monitor get the same chunky pixels, not one picture stretched
   to fit both.
   ============================================================ */

export function usePixelScale(): number {
  const query = "(max-width: 640px)";
  const [p, setP] = useState(() => (typeof window !== "undefined" && window.matchMedia(query).matches ? 3 : 4));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setP(mq.matches ? 3 : 4);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return p;
}

/** A small seeded random, so the stars stay put between renders. */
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

/* ---------- pixel sprites ---------- */

export type Pal = Record<string, string>;

/** Rows of characters, one per art pixel, as merged SVG rects. Rows
 *  shorter than the widest are padded with transparency. `cls` wraps the
 *  pixels of one colour in a class (a flickering window, say). */
export function pixRects(rows: string[], pal: Pal, cls: Record<string, string> = {}, ox = 0, oy = 0, key = "") {
  const w = Math.max(...rows.map((r) => r.length));
  const groups: Record<string, JSX.Element[]> = {};
  rows.forEach((raw, y) => {
    const row = raw.padEnd(w, ".");
    for (let x = 0; x < w;) {
      const ch = row[x];
      let n = 1;
      while (x + n < w && row[x + n] === ch) n++;
      if (ch !== "." && pal[ch]) {
        (groups[ch] ??= []).push(<rect key={`${key}${x},${y}`} x={ox + x} y={oy + y} width={n} height={1} fill={pal[ch]} />);
      }
      x += n;
    }
  });
  return Object.entries(groups).map(([ch, rects]) =>
    cls[ch] ? <g key={`${key}g${ch}`} className={cls[ch]}>{rects}</g> : <g key={`${key}g${ch}`}>{rects}</g>,
  );
}

export function size(rows: string[]) {
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length };
}

/** A sprite as its own little SVG, sized at P screen pixels per art pixel. */
export function Sprite({ rows, pal, P, cls, style, className }: {
  rows: string[]; pal: Pal; P: number; cls?: Record<string, string>; style?: CSSProperties; className?: string;
}) {
  const { w, h } = size(rows);
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} width={w * P} height={h * P} style={style} shapeRendering="crispEdges" aria-hidden="true">
      {pixRects(rows, pal, cls)}
    </svg>
  );
}

export const PINE = [
  "....d....",
  "....d....",
  "...ddl...",
  "...ddl...",
  "..dddll..",
  "...ddl...",
  "..dddll..",
  ".ddddlll.",
  "..dddll..",
  ".ddddlll.",
  "ddddddlll",
  "....t....",
  "....t....",
];
export const SNOW_PINE = [
  "....s....",
  "....s....",
  "...ssl...",
  "...ddl...",
  "..ssdls..",
  "...ddl...",
  "..sddls..",
  ".ssddlls.",
  "..dddll..",
  ".sdddlls.",
  "ddddddlll",
  "....t....",
  "....t....",
];
export const ROUND_TREE = [
  "...hhhh....",
  "..hhaaaas..",
  ".hhaaaaaas.",
  ".haaaaaaass",
  "haaaaaaaass",
  "haaaaaaasss",
  ".aaaaaaasss",
  ".aaaaaassss",
  "..sssssss..",
  "....tt.....",
  "....tt.....",
  "....tt.....",
  "...tttt....",
];
export const CABIN = [
  ".........k...",
  ".....rrrrk...",
  "....rrrrrrr..",
  "...rrrrrrrrr.",
  "..RRRRRRRRRRR",
  "...wwwwwwwW..",
  "...wyywwddW..",
  "...wyywwddW..",
  "...wwwwwddW..",
  "...WWWWWWWW..",
];
export const HOUSE = [
  "..................x.....",
  ".................xxx....",
  ".................xxx....",
  "................xxxxx...",
  "................xxxxx...",
  ".......x........xyxxx...",
  "......xxx.......xxxxx...",
  ".....xxxxx......xxxxx...",
  "....xxxxxxx.....xxxxx...",
  "...xxxxxxxxx....xxxxx...",
  "..xxxxxxxxxxxxxxxxxxxx..",
  ".xxxxxxxxxxxxxxxxxxxxxx.",
  "xxxxxxxxxxxxxxxxxxxxxxxx",
  "..xxxxxxxxxxxxxxxxxxxx..",
  "..xxyyxxxxxxxxxxxyyxxx..",
  "..xxyyxxxxxxxxxxxyyxxx..",
  "..xxxxxxxxxxxxxxxxxxxx..",
  "..xxxxxxxzzzzxxxxxxxxx..",
  "..xxyyxxxzzzzxxxxyyxxx..",
  "..xxyyxxxzzzzxxxxyyxxx..",
  "..xxxxxxxzzzzxxxxxxxxx..",
  "..xxxxxxxzzzzxxxxxxxxx..",
];
export const DEAD_TREE = [
  ".......x.....",
  "..x....x...x.",
  "..x...xx..x..",
  "...x..x..x...",
  "x..xx.x.xx...",
  ".x..xxx.x....",
  "..x..xxx.....",
  "...xxxx......",
  ".....xx......",
  ".....xx......",
  ".....xx......",
  ".....xxx.....",
  "....xxxxx....",
];
export const TOMB = [
  "..llll..",
  ".lsssssd",
  "lssssssd",
  "lsddddsd",
  "lssssssd",
  "lsddddsd",
  "lssssssd",
  "lssssssd",
  "lssssssd",
  "dddddddd",
];
export const CROSS = [
  "..ll...",
  "..lsd..",
  "llssssd",
  "dddsddd",
  "..lsd..",
  "..lsd..",
  "..lsd..",
  "..lsd..",
  ".ddddd.",
];
export const PUMPKIN = [
  "....g....",
  "..ooOoo..",
  ".ooyOyoo.",
  "oooOoOooo",
  "ooyyyyyoo",
  ".oOoOoOo.",
  "..ooooo..",
];
export const SNOWMAN = [
  "....hhhh....",
  "....hhhh....",
  "...hhhhhh...",
  "....wwww....",
  "...wkwwkw...",
  "...wwoowws..",
  "....wwws....",
  "..rrrrrrrr..",
  "...wrrwws...",
  "b.wwwkwwwws.b",
  ".bwwwwwwwwsb.",
  "..wwwkwwwws..",
  ".wwwwwwwwwwss",
  ".wwwwwkwwwwss",
  ".wwwwwwwwwwss",
  "..wwwwwwwwss.",
  "...sssssss...",
];
export const CASTLE = [
  "......p.........",
  "......pff.......",
  "......pf........",
  "......p.........",
  ".....sss........",
  ".s.s.sSs.s.s....",
  ".sssssSsssss....",
  ".ssssssssssS....",
  ".sssddsssssS.s.s",
  ".sssddsssssSssss",
  "ssssssssssssSsss",
  "SSSSSSSSSSSSSSSS",
];
export const RING = [
  "..rrwwrr..",
  ".rwwrrwwr.",
  "rr......rr",
  "ww......ww",
  ".rwwrrwwr.",
  "..rrwwrr..",
];
export const FIN = [
  "...f..",
  "..ff..",
  "..ffl.",
  ".fffl.",
  ".ffffl",
  "wwwwwww",
];
export const PALM = [
  "..gg......GG..",
  ".gggg...GGGGG.",
  "ggg.gg.GG..GGG",
  "g....gGGc....G",
  "......tcc.....",
  ".....gtgGG....",
  "....gg.t.GG...",
  "...g...t...G..",
  ".......T......",
  ".......t......",
  "......tT......",
  "......tT......",
  "......tT......",
  ".....tT.......",
  ".....tT.......",
  ".....tT.......",
  "....ttTT......",
];
export const BAT_UP = [
  "x.......x",
  "xx..x..xx",
  ".xxxxxxx.",
  "...x.x...",
];
export const BAT_DOWN = [
  "....x....",
  "..xxxxx..",
  ".xxx.xxx.",
  "xx.....xx",
];
export const CLOUD_BIG = [
  ".........hhhh...........",
  "......hhhwwwwhh.........",
  "....hhwwwwwwwwwh..hhh...",
  "..hhwwwwwwwwwwwwwhwwwh..",
  ".hwwwwwwwwwwwwwwwwwwwwh.",
  "hwwwwwwwwwwwwwwwwwwwwwwh",
  "swwwwwwwwwwwwwwwwwwwwwws",
  ".ssssssssssssssssssssss.",
];
export const CLOUD_SMALL = [
  ".....hhh........",
  "...hhwwwhh.hh...",
  ".hhwwwwwwwhwwh..",
  "hwwwwwwwwwwwwwwh",
  "swwwwwwwwwwwwwws",
  ".ssssssssssssss.",
];
export const STREAK = [
  "..hhhhhhhhhhhhhhhhhh........",
  "hhwwwwwwwwwwwwwwwwwwhhhhhh..",
  ".sssssssssssssssssssssssssss",
];

/* ---------- ridges: hills and mountains that repeat sideways ---------- */

export type Part = [amp: number, freq: number, phase: number];
/** Column heights, periodic over the width so the tile seams vanish.
 *  Sine parts make hills; peak parts (a folded triangle wave) make
 *  mountains with sharp tops. */
export function profile(width: number, base: number, hills: Part[], peaks: Part[] = []): number[] {
  return Array.from({ length: width }, (_, x) => {
    const t = x / width;
    let h = base;
    for (const [a, f, p] of hills) h += a * Math.sin(2 * Math.PI * (f * t + p));
    for (const [a, f, p] of peaks) {
      const u = (f * t + p) % 1;
      h += a * (1 - 2 * Math.abs(u - 0.5)) ** 1.6;
    }
    return Math.max(1, Math.round(h));
  });
}

export interface Deco { rows: string[]; pal: Pal; x: number; dy?: number; cls?: Record<string, string> }

export function Ridge({
  id, P, height, heights, fill, rim, light = 1, caps, decos = [], bottom, depth, children, opacity,
}: {
  id: string; P: number; height: number; heights: number[]; fill: string; rim?: string;
  /** which way the light comes from: 1 = from the right */
  light?: 1 | -1;
  /** snow on the peaks: anything above `from` gets the cap colours */
  caps?: { from: number; snow: string; shade: string };
  decos?: Deco[]; bottom: number; depth: number; children?: ReactNode; opacity?: number;
}) {
  const width = heights.length;
  const body = useMemo(() => {
    const out: JSX.Element[] = [];
    // the body, one column per art pixel, equal neighbours merged
    for (let x = 0; x < width;) {
      let n = 1;
      while (x + n < width && heights[x + n] === heights[x]) n++;
      out.push(<rect key={`b${x}`} x={x} y={height - heights[x]} width={n} height={heights[x]} fill={fill} />);
      x += n;
    }
    // snow caps, shaded on the side away from the light
    if (caps) {
      for (let x = 0; x < width; x++) {
        const h = heights[x];
        if (h <= caps.from) continue;
        const low = Math.min(heights[(x + 1) % width], heights[(x - 1 + width) % width]);
        const depthCap = Math.min(h - caps.from, Math.max(0, h - low) + 3 + ((x * 7) % 4));
        const next = heights[(x + light + width) % width];
        const lit = h >= next;
        out.push(<rect key={`c${x}`} x={x} y={height - h} width={1} height={depthCap} fill={lit ? caps.snow : caps.shade} />);
      }
    }
    // rim light: the top of every slope that faces the light, and the
    // face of every step down towards it
    if (rim) {
      for (let x = 0; x < width; x++) {
        const h = heights[x];
        const toward = heights[(x + light + width) % width];
        const away = heights[(x - light + width) % width];
        if (h > toward) out.push(<rect key={`r${x}`} x={x} y={height - h} width={1} height={Math.min(h - toward, 6)} fill={rim} />);
        else if (h >= away && h === toward) out.push(<rect key={`r${x}`} x={x} y={height - h} width={1} height={1} fill={rim} opacity={0.55} />);
      }
    }
    for (const [i, d] of decos.entries()) {
      const { h: sh } = size(d.rows);
      const ground = heights[Math.min(width - 1, Math.max(0, d.x + 2))];
      out.push(...pixRects(d.rows, d.pal, d.cls, d.x, height - ground - sh + 1 + (d.dy ?? 0), `d${i}-`));
    }
    return out;
  }, [width, height, heights, fill, rim, light, caps, decos]);

  return (
    <div className="scene-layer" style={{ bottom, opacity, "--depth-x": `${depth}px`, "--depth-y": `${depth / 3}px` } as CSSProperties}>
      <svg className="strip" height={height * P} aria-hidden="true">
        <defs>
          <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" patternTransform={`scale(${P})`}>
            {body}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      {children}
    </div>
  );
}

/** The ground: a lit top edge, a dithered band under it, then darker
 *  strata with stones and tufts scattered through them. */
export function Ground({ id, P, height, base, top, band, line, speck, tuft, bottom = 0 }: {
  id: string; P: number; height: number; base: string; top: string; band: string; line: string; speck: string; tuft?: string; bottom?: number;
}) {
  const W = 64;
  const body = useMemo(() => {
    const r = rng(id.length * 97 + height);
    const out: JSX.Element[] = [
      <rect key="base" x={0} y={0} width={W} height={height} fill={base} />,
      <rect key="top" x={0} y={0} width={W} height={1} fill={top} />,
    ];
    for (let y = 1; y < 3; y++) for (let x = (y % 2); x < W; x += 2) out.push(<rect key={`d${x},${y}`} x={x} y={y} width={1} height={1} fill={band} />);
    for (const y of [7, 14, 23]) if (y < height) out.push(<rect key={`l${y}`} x={0} y={y} width={W} height={1} fill={line} />);
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(r() * W);
      const y = 3 + Math.floor(r() * (height - 4));
      out.push(<rect key={`s${i}`} x={x} y={y} width={r() > 0.7 ? 2 : 1} height={1} fill={speck} />);
    }
    if (tuft) {
      for (let i = 0; i < 7; i++) {
        const x = Math.floor(r() * (W - 3));
        out.push(<rect key={`t${i}a`} x={x} y={-1} width={1} height={1} fill={tuft} />,
          <rect key={`t${i}b`} x={x + 2} y={-2} width={1} height={2} fill={tuft} />,
          <rect key={`t${i}c`} x={x + 1} y={0} width={3} height={1} fill={tuft} />);
      }
    }
    return out;
  }, [id, height, base, top, band, line, speck, tuft]);
  return (
    <div className="scene-layer" style={{ bottom, "--depth-x": "20px", "--depth-y": "4px" } as CSSProperties}>
      <svg className="strip" height={(height + 2) * P} aria-hidden="true">
        <defs>
          <pattern id={id} width={W} height={height + 2} y={0} patternUnits="userSpaceOnUse" patternTransform={`scale(${P}) translate(0 2)`}>
            {body}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}

/** A disc of light: sun or moon, its edge stepped in pixel rows, with a
 *  soft halo behind it. */
export function Disc({ P, r, core, edge, spots, halo, style, depth = 3 }: {
  P: number; r: number; core: string; edge: string; spots?: string; halo: string; style: CSSProperties; depth?: number;
}) {
  const rows = useMemo(() => {
    const out: string[] = [];
    for (let y = 0; y < r * 2; y++) {
      let line = "";
      for (let x = 0; x < r * 2; x++) {
        const dx = x + 0.5 - r, dy = y + 0.5 - r;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) line += ".";
        else if (d > r - 1.2) line += "e";
        else if (spots && ((x * 3 + y * 5) % 17 === 0 || (x - r * 0.6) ** 2 + (y - r * 0.7) ** 2 < r * 0.5)) line += "s";
        else line += "c";
      }
      out.push(line);
    }
    return out;
  }, [r, spots]);
  return (
    <div className="celestial" style={{
      ...style, width: r * 2 * P, height: r * 2 * P,
      transform: `translate3d(calc(var(--mx, 0) * ${depth}px), calc(var(--my, 0) * ${depth}px), 0)`,
    }}>
      <span className="halo" style={{ "--halo": halo } as CSSProperties} />
      <Sprite rows={rows} pal={{ c: core, e: edge, s: spots ?? core }} P={P} style={{ position: "relative" }} />
    </div>
  );
}

export function Stars({ seed, count, tint }: { seed: number; count: number; tint?: string }) {
  const stars = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => ({
      left: r() * 100, top: r() * 100, big: r() > 0.88, tw: 1.6 + r() * 3, td: -r() * 4, key: i,
    }));
  }, [seed, count]);
  return (
    <div className="stars">
      {stars.map((s) => (
        <i key={s.key} className={`star ${s.big ? "big" : ""}`}
          style={{ left: `${s.left}%`, top: `${s.top}%`, background: tint, "--tw": `${s.tw}s`, "--td": `${s.td}s` } as CSSProperties} />
      ))}
    </div>
  );
}

/** Drifting light in the lower part of the scene: fireflies, dust in
 *  the sun, will-o'-wisps. */
export function Motes({ seed, count, top = 40, bottom = 95 }: { seed: number; count: number; top?: number; bottom?: number }) {
  const motes = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => ({
      key: i, left: r() * 100, top: top + r() * (bottom - top), dur: 6 + r() * 8, glow: 1.4 + r() * 2.4,
      delay: -r() * 10, dx: (r() - 0.5) * 80, dy: -20 - r() * 50,
    }));
  }, [seed, count, top, bottom]);
  return (
    <div className="motes">
      {motes.map((m) => (
        <i key={m.key} className="mote" style={{
          left: `${m.left}%`, top: `${m.top}%`, "--dur": `${m.dur}s`, "--glow-t": `${m.glow}s`,
          "--delay": `${m.delay}s`, "--dx": `${m.dx}px`, "--dy": `${m.dy}px`,
        } as CSSProperties} />
      ))}
    </div>
  );
}

/** Sun glitter on water or snow: short flashes, here and there. */
export function Glints({ seed, count, top, height }: { seed: number; count: number; top: string; height: string }) {
  const g = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => ({ key: i, left: r() * 100, top: r() * 100, dur: 2 + r() * 4, delay: -r() * 6 }));
  }, [seed, count]);
  return (
    <div className="motes" style={{ top, height, bottom: "auto" }}>
      {g.map((x) => (
        <i key={x.key} className="glint" style={{ left: `${x.left}%`, top: `${x.top}%`, "--dur": `${x.dur}s`, "--delay": `${x.delay}s` } as CSSProperties} />
      ))}
    </div>
  );
}

export function Cloud({ rows, pal, P, top, dur, delay, opacity = 1 }: { rows: string[]; pal: Pal; P: number; top: string; dur: number; delay: number; opacity?: number }) {
  return (
    <div className="cloud" style={{ top, left: 0, opacity, "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties}>
      <Sprite rows={rows} pal={pal} P={P} />
    </div>
  );
}

export function Haze({ bottom, height, color, strength = 55 }: { bottom: number; height: number; color: string; strength?: number }) {
  return <div className="scene-haze" style={{ bottom, height, background: `linear-gradient(to top, color-mix(in srgb, ${color} ${strength}%, transparent), transparent)` }} />;
}

/** A prop standing on the ground, placed from the left or right edge. */
export function Prop({ children, side, at, bottom, depth = 20, style }: { children: ReactNode; side: "left" | "right"; at: string; bottom: number; depth?: number; style?: CSSProperties }) {
  return (
    <div className="scene-layer" style={{ left: side === "left" ? at : "auto", right: side === "right" ? at : "auto", bottom, "--depth-x": `${depth}px`, "--depth-y": `${depth / 4}px`, ...style } as CSSProperties}>
      {children}
    </div>
  );
}

export function Bat({ P, top, dur, delay }: { P: number; top: string; dur: number; delay: number }) {
  const pal = { x: "#0b0612" };
  return (
    <div className="bat" style={{ position: "absolute", top, left: 0, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
      <div style={{ position: "relative", width: 9 * P, height: 4 * P }}>
        <Sprite className="bat-wing-up" rows={BAT_UP} pal={pal} P={P} style={{ position: "absolute", inset: 0 }} />
        <Sprite className="bat-wing-down" rows={BAT_DOWN} pal={pal} P={P} style={{ position: "absolute", inset: 0 }} />
      </div>
    </div>
  );
}

