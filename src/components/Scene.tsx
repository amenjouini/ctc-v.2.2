import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Theme } from "@/hooks/useTheme";

/* ============================================================
   The scene behind the game.

   Back to front: a smooth sky (CSS, on .scene) with its light source,
   then three ridge layers of real pixel art, then the ground and its
   props, with haze between the layers for depth and drifting light
   on top.

   Every layer is drawn in ART PIXELS and shown at a fixed screen size
   per art pixel (P: 4px, 3px on phones). The ridges are SVG patterns,
   so they repeat sideways for as wide as the screen is: a phone and a
   wide monitor get the same chunky pixels, not one picture stretched
   to fit both.
   ============================================================ */

/** Screen pixels per art pixel. Matches --px in index.css. */
function usePixelScale(): number {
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
function rng(seed: number) {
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

type Pal = Record<string, string>;

/** Rows of characters, one per art pixel, as merged SVG rects. Rows
 *  shorter than the widest are padded with transparency. `cls` wraps the
 *  pixels of one colour in a class (a flickering window, say). */
function pixRects(rows: string[], pal: Pal, cls: Record<string, string> = {}, ox = 0, oy = 0, key = "") {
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

function size(rows: string[]) {
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length };
}

/** A sprite as its own little SVG, sized at P screen pixels per art pixel. */
function Sprite({ rows, pal, P, cls, style, className }: {
  rows: string[]; pal: Pal; P: number; cls?: Record<string, string>; style?: CSSProperties; className?: string;
}) {
  const { w, h } = size(rows);
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} width={w * P} height={h * P} style={style} shapeRendering="crispEdges" aria-hidden="true">
      {pixRects(rows, pal, cls)}
    </svg>
  );
}

const PINE = [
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
const SNOW_PINE = [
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
const ROUND_TREE = [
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
const CABIN = [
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
const HOUSE = [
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
const DEAD_TREE = [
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
const TOMB = [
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
const CROSS = [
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
const PUMPKIN = [
  "....g....",
  "..ooOoo..",
  ".ooyOyoo.",
  "oooOoOooo",
  "ooyyyyyoo",
  ".oOoOoOo.",
  "..ooooo..",
];
const SNOWMAN = [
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
const CASTLE = [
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
const RING = [
  "..rrwwrr..",
  ".rwwrrwwr.",
  "rr......rr",
  "ww......ww",
  ".rwwrrwwr.",
  "..rrwwrr..",
];
const FIN = [
  "...f..",
  "..ff..",
  "..ffl.",
  ".fffl.",
  ".ffffl",
  "wwwwwww",
];
const PALM = [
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
const BAT_UP = [
  "x.......x",
  "xx..x..xx",
  ".xxxxxxx.",
  "...x.x...",
];
const BAT_DOWN = [
  "....x....",
  "..xxxxx..",
  ".xxx.xxx.",
  "xx.....xx",
];
const CLOUD_BIG = [
  ".........hhhh...........",
  "......hhhwwwwhh.........",
  "....hhwwwwwwwwwh..hhh...",
  "..hhwwwwwwwwwwwwwhwwwh..",
  ".hwwwwwwwwwwwwwwwwwwwwh.",
  "hwwwwwwwwwwwwwwwwwwwwwwh",
  "swwwwwwwwwwwwwwwwwwwwwws",
  ".ssssssssssssssssssssss.",
];
const CLOUD_SMALL = [
  ".....hhh........",
  "...hhwwwhh.hh...",
  ".hhwwwwwwwhwwh..",
  "hwwwwwwwwwwwwwwh",
  "swwwwwwwwwwwwwws",
  ".ssssssssssssss.",
];
const STREAK = [
  "..hhhhhhhhhhhhhhhhhh........",
  "hhwwwwwwwwwwwwwwwwwwhhhhhh..",
  ".sssssssssssssssssssssssssss",
];

/* ---------- ridges: hills and mountains that repeat sideways ---------- */

type Part = [amp: number, freq: number, phase: number];
/** Column heights, periodic over the width so the tile seams vanish.
 *  Sine parts make hills; peak parts (a folded triangle wave) make
 *  mountains with sharp tops. */
function profile(width: number, base: number, hills: Part[], peaks: Part[] = []): number[] {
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

interface Deco { rows: string[]; pal: Pal; x: number; dy?: number; cls?: Record<string, string> }

function Ridge({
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
function Ground({ id, P, height, base, top, band, line, speck, tuft, bottom = 0 }: {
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
function Disc({ P, r, core, edge, spots, halo, style, depth = 3 }: {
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

function Stars({ seed, count, tint }: { seed: number; count: number; tint?: string }) {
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
function Motes({ seed, count, top = 40, bottom = 95 }: { seed: number; count: number; top?: number; bottom?: number }) {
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
function Glints({ seed, count, top, height }: { seed: number; count: number; top: string; height: string }) {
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

function Cloud({ rows, pal, P, top, dur, delay, opacity = 1 }: { rows: string[]; pal: Pal; P: number; top: string; dur: number; delay: number; opacity?: number }) {
  return (
    <div className="cloud" style={{ top, left: 0, opacity, "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties}>
      <Sprite rows={rows} pal={pal} P={P} />
    </div>
  );
}

function Haze({ bottom, height, color, strength = 55 }: { bottom: number; height: number; color: string; strength?: number }) {
  return <div className="scene-haze" style={{ bottom, height, background: `linear-gradient(to top, color-mix(in srgb, ${color} ${strength}%, transparent), transparent)` }} />;
}

/** A prop standing on the ground, placed from the left or right edge. */
function Prop({ children, side, at, bottom, depth = 20, style }: { children: ReactNode; side: "left" | "right"; at: string; bottom: number; depth?: number; style?: CSSProperties }) {
  return (
    <div className="scene-layer" style={{ left: side === "left" ? at : "auto", right: side === "right" ? at : "auto", bottom, "--depth-x": `${depth}px`, "--depth-y": `${depth / 4}px`, ...style } as CSSProperties}>
      {children}
    </div>
  );
}

function Bat({ P, top, dur, delay }: { P: number; top: string; dur: number; delay: number }) {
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

/* ---------- the five places ---------- */

function Dusk({ P }: { P: number }) {
  const G = 26;
  const far = useMemo(() => profile(160, 26, [[4, 2, 0.1], [3, 5, 0.3]], [[26, 3, 0.15], [14, 5, 0.6]]), []);
  const mid = useMemo(() => profile(128, 18, [[6, 2, 0.4], [3, 6, 0.1]]), []);
  const near = useMemo(() => profile(96, 10, [[3, 3, 0.2], [2, 7, 0.5]]), []);
  const treePal = { d: "#1c1030", l: "#3b2050", t: "#140a20" };
  const nearTree = { d: "#120a1e", l: "#28163a", t: "#0c0614" };
  const cabin = { r: "#2a1638", R: "#1a0e26", w: "#24142f", W: "#190d22", y: "#ffd27a", k: "#1a0e26", d: "#140a1c" };
  return (
    <>
      <Stars seed={11} count={46} />
      <Cloud rows={STREAK} pal={{ h: "#a5507a", w: "#7a3a6e", s: "#e98a66" }} P={P} top="30%" dur={210} delay={-60} opacity={0.6} />
      <Cloud rows={STREAK} pal={{ h: "#a5507a", w: "#7a3a6e", s: "#e98a66" }} P={P} top="22%" dur={260} delay={-170} opacity={0.45} />
      <Disc P={P} r={14} core="#ffe2a8" edge="#ffb36b" halo="rgba(255, 170, 110, .55)"
        style={{ position: "absolute", left: `calc(86% - ${14 * P}px)`, bottom: (G + 42) * P }} depth={2} />
      <Ridge id="dusk-far" P={P} height={64} heights={far} fill="#3e2156" rim="#c8607a" bottom={(G + 14) * P} depth={4} />
      <Haze bottom={(G + 8) * P} height={30 * P} color="var(--haze)" strength={35} />
      <Ridge id="dusk-mid" P={P} height={44} heights={mid} fill="#27153c" rim="#6a3460" bottom={(G + 4) * P} depth={9}
        decos={[{ rows: PINE, pal: treePal, x: 14 }, { rows: PINE, pal: treePal, x: 26 }, { rows: CABIN, pal: cabin, x: 58, cls: { y: "hw-window" } },
          { rows: PINE, pal: treePal, x: 80 }, { rows: PINE, pal: treePal, x: 104 }, { rows: PINE, pal: treePal, x: 113 }]} />
      <Haze bottom={(G - 2) * P} height={16 * P} color="var(--sky-4)" strength={40} />
      <Ridge id="dusk-near" P={P} height={30} heights={near} fill="#170c24" rim="#2e1840" bottom={(G - 3) * P} depth={14}
        decos={[{ rows: PINE, pal: nearTree, x: 6 }, { rows: PINE, pal: nearTree, x: 40 }, { rows: PINE, pal: nearTree, x: 70 }]} />
      <Ground id="dusk-ground" P={P} height={G} base="var(--ground-1)" top="var(--ground-4)" band="var(--ground-3)" line="var(--ground-0)" speck="var(--ground-2)" tuft="#2a1630" />
      <Motes seed={5} count={18} top={56} bottom={94} />
    </>
  );
}

function Beach({ P }: { P: number }) {
  const G = 30;
  const SEA = 26;
  const islands = useMemo(() => profile(160, 3, [[2, 3, 0.1]], [[14, 2, 0.2], [8, 3, 0.65]]), []);
  const cloud = { h: "#ffffff", w: "#ffffff", s: "#cfe6f7" };
  const castle = { s: "#f2d79c", S: "#d4b06c", d: "#9a7440", p: "#7a5a30", f: "#e8402e" };
  const ring = { r: "#e8402e", w: "#ffffff" };
  const fin = { f: "#3d5c72", l: "#7a9bb2", w: "#e8fbff" };
  const palm = { g: "#3fae5a", G: "#2a8a48", t: "#a0703c", T: "#7a5028", c: "#6b4423" };
  return (
    <>
      <Disc P={P} r={11} core="#fffbe0" edge="#ffe27a" halo="rgba(255, 246, 190, .8)"
        style={{ position: "absolute", left: `calc(44% - ${11 * P}px)`, top: "2%" }} depth={2} />
      <Cloud rows={CLOUD_BIG} pal={cloud} P={P} top="12%" dur={150} delay={-40} />
      <Cloud rows={CLOUD_SMALL} pal={cloud} P={P} top="24%" dur={190} delay={-120} />
      <Cloud rows={CLOUD_BIG} pal={cloud} P={P} top="32%" dur={230} delay={-190} opacity={0.85} />
      <Ridge id="beach-isles" P={P} height={22} heights={islands} fill="#5e9e94" rim="#9bd2c0" bottom={(G + SEA) * P - P} depth={4} />
      {/* the sea: deep at the horizon, bright near the shore, with pixel wave lines */}
      <div className="scene-layer" style={{ bottom: G * P, height: SEA * P, "--depth-x": "10px" } as CSSProperties}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, var(--sea-1) 0, var(--sea-1) ${P * 2}px, var(--sea-2) ${P * 6}px, var(--sea-3) 70%, var(--sea-4) 100%)` }} />
        <svg width="100%" height={SEA * P} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
          <defs>
            <pattern id="beach-waves" width={40} height={SEA} patternUnits="userSpaceOnUse" patternTransform={`scale(${P})`}>
              <rect x={3} y={6} width={6} height={1} fill="var(--sea-3)" /><rect x={22} y={9} width={8} height={1} fill="var(--sea-3)" />
              <rect x={10} y={13} width={9} height={1} fill="var(--sea-4)" /><rect x={30} y={16} width={7} height={1} fill="var(--sea-4)" />
              <rect x={2} y={20} width={10} height={1} fill="#c8f6fb" /><rect x={24} y={22} width={12} height={1} fill="#e8fdff" />
            </pattern>
          </defs>
          <rect className="wave-line" x={-40} width="110%" height="100%" fill="url(#beach-waves)" />
        </svg>
        <div className="shark" style={{ position: "absolute", left: 0, top: 4 * P }}><Sprite rows={FIN} pal={fin} P={P} /></div>
        <div className="ring-bob" style={{ position: "absolute", right: "14%", top: 11 * P }}><Sprite rows={RING} pal={ring} P={P} /></div>
        <Glints seed={3} count={22} top="0" height="100%" />
      </div>
      {/* the shoreline: foam over wet sand */}
      <div className="scene-layer" style={{ bottom: G * P - P, height: P * 2, background: "#f4fbff", "--depth-x": "14px" } as CSSProperties} />
      <Ground id="beach-ground" P={P} height={G} base="var(--ground-3)" top="var(--ground-2)" band="var(--ground-4)" line="var(--ground-2)" speck="var(--ground-1)" />
      <Prop side="left" at="3%" bottom={(G - 4) * P} depth={22}><Sprite rows={PALM} pal={palm} P={P} /></Prop>
      <Prop side="right" at="4%" bottom={(G - 12) * P} depth={24}><Sprite rows={CASTLE} pal={castle} P={P} /></Prop>
    </>
  );
}

function Snow({ P }: { P: number }) {
  const G = 28;
  const far = useMemo(() => profile(160, 22, [[3, 4, 0.2]], [[34, 2, 0.3], [20, 5, 0.1]]), []);
  const mid = useMemo(() => profile(128, 16, [[5, 2, 0.6], [2, 7, 0.2]]), []);
  const near = useMemo(() => profile(96, 8, [[3, 2, 0.1], [2, 5, 0.4]]), []);
  const pine = { s: "#eaf4ff", d: "#173a56", l: "#24527a", t: "#1d1a2e" };
  const pineNear = { s: "#ffffff", d: "#0f2c44", l: "#1a4466", t: "#14111f" };
  const snowman = { h: "#241c30", w: "#ffffff", s: "#b8cdea", k: "#241c30", o: "#e8862c", r: "#d94a62", b: "#6b4526" };
  return (
    <>
      <Stars seed={21} count={60} />
      <div className="aurora"><i /><i /><i /></div>
      <Disc P={P} r={9} core="#f4f6ff" edge="#c9d4f2" spots="#d9e0f6" halo="rgba(190, 210, 255, .45)"
        style={{ position: "absolute", left: `calc(42% - ${9 * P}px)`, top: "3%" }} depth={2} />
      <Ridge id="snow-far" P={P} height={64} heights={far} fill="#1e2858" rim="#33427e" light={-1}
        caps={{ from: 30, snow: "#e6eefc", shade: "#93a8d8" }} bottom={(G + 14) * P} depth={4} />
      <Ridge id="snow-mid" P={P} height={40} heights={mid} fill="var(--ground-1)" rim="var(--ground-3)" light={-1} bottom={(G + 2) * P} depth={9}
        decos={[{ rows: SNOW_PINE, pal: pine, x: 10 }, { rows: SNOW_PINE, pal: pine, x: 20 }, { rows: SNOW_PINE, pal: pine, x: 52 },
          { rows: SNOW_PINE, pal: pine, x: 84 }, { rows: SNOW_PINE, pal: pine, x: 93 }, { rows: SNOW_PINE, pal: pine, x: 112 }]} />
      <Ridge id="snow-near" P={P} height={24} heights={near} fill="var(--ground-2)" rim="var(--ground-4)" light={-1} bottom={(G - 3) * P} depth={14}
        decos={[{ rows: SNOW_PINE, pal: pineNear, x: 30 }, { rows: SNOW_PINE, pal: pineNear, x: 74 }]} />
      <Ground id="snow-ground" P={P} height={G} base="var(--ground-3)" top="var(--ground-4)" band="var(--ground-4)" line="var(--ground-2)" speck="var(--ground-2)" />
      <Glints seed={8} count={16} top="88%" height="12%" />
      <Prop side="right" at="6%" bottom={(G - 6) * P} depth={22}><Sprite rows={SNOWMAN} pal={snowman} P={P} /></Prop>
    </>
  );
}

function Autumn({ P }: { P: number }) {
  const G = 26;
  const far = useMemo(() => profile(160, 22, [[7, 2, 0.3], [4, 5, 0.1]]), []);
  const mid = useMemo(() => profile(128, 16, [[6, 2, 0.1], [3, 5, 0.7]]), []);
  const near = useMemo(() => profile(96, 8, [[3, 3, 0.3], [2, 6, 0.1]]), []);
  const red = { h: "#ff8a5c", a: "#d4482a", s: "#962a1e", t: "#4c2e20" };
  const orange = { h: "#ffc35a", a: "#e3862a", s: "#a8521c", t: "#4c2e20" };
  const gold = { h: "#ffe58a", a: "#e8b23a", s: "#b0761e", t: "#4c2e20" };
  const darkRed = { h: "#b8402a", a: "#8a2c22", s: "#5e1c18", t: "#2e1810" };
  const pumpkin = { g: "#3c6b2a", o: "#e8701a", O: "#b8500e", y: "#e8701a" };
  return (
    <>
      <Disc P={P} r={16} core="#fff4cc" edge="#ffd480" halo="rgba(255, 220, 140, .7)"
        style={{ position: "absolute", left: `calc(84% - ${16 * P}px)`, bottom: (G + 30) * P }} depth={2} />
      <Cloud rows={CLOUD_SMALL} pal={{ h: "#fff0c8", w: "#f7d8a0", s: "#e2a264" }} P={P} top="14%" dur={200} delay={-50} opacity={0.9} />
      <Cloud rows={STREAK} pal={{ h: "#fde9a6", w: "#f0be6a", s: "#d08868" }} P={P} top="26%" dur={260} delay={-150} opacity={0.8} />
      <Ridge id="autumn-far" P={P} height={52} heights={far} fill="#b06a72" rim="#e09a7a" bottom={(G + 12) * P} depth={4} />
      <Haze bottom={(G + 6) * P} height={30 * P} color="var(--haze)" strength={50} />
      <Ridge id="autumn-mid" P={P} height={40} heights={mid} fill="#7a3e2a" rim="#c06a3a" bottom={(G + 2) * P} depth={9}
        decos={[{ rows: ROUND_TREE, pal: red, x: 8 }, { rows: ROUND_TREE, pal: gold, x: 22 }, { rows: ROUND_TREE, pal: orange, x: 48 },
          { rows: ROUND_TREE, pal: red, x: 76 }, { rows: ROUND_TREE, pal: orange, x: 98 }, { rows: ROUND_TREE, pal: gold, x: 110 }]} />
      <Ridge id="autumn-near" P={P} height={26} heights={near} fill="#4a2618" rim="#8a4a24" bottom={(G - 3) * P} depth={14}
        decos={[{ rows: ROUND_TREE, pal: darkRed, x: 18 }, { rows: ROUND_TREE, pal: darkRed, x: 64 }]} />
      <Ground id="autumn-ground" P={P} height={G} base="var(--ground-1)" top="var(--ground-4)" band="var(--ground-3)" line="var(--ground-0)" speck="#c9531f" tuft="#d4622a" />
      <Prop side="left" at="7%" bottom={(G - 6) * P} depth={22}><Sprite rows={PUMPKIN} pal={pumpkin} P={P} /></Prop>
      <Motes seed={9} count={14} top={30} bottom={80} />
    </>
  );
}

function Halloween({ P }: { P: number }) {
  const G = 26;
  const far = useMemo(() => profile(160, 18, [[5, 2, 0.5], [3, 6, 0.2]], [[10, 3, 0.1]]), []);
  const mid = useMemo(() => profile(128, 14, [[5, 2, 0.15], [2, 5, 0.6]]), []);
  const near = useMemo(() => profile(96, 6, [[2, 3, 0.4]]), []);
  const house = { x: "#0e0818", y: "#ffb84a", z: "#2a1530" };
  const tree = { x: "#0b0612" };
  const stone = { l: "#6f6884", s: "#4e4860", d: "#36304a" };
  const pumpkin = { g: "#3c6b2a", o: "#e8701a", O: "#b8500e", y: "#ffd25a" };
  const fenceH = 18;
  return (
    <>
      <Stars seed={31} count={50} tint="#e6dcff" />
      <Disc P={P} r={17} core="#f2eecb" edge="#d8d2a6" spots="#ddd6ad" halo="rgba(236, 232, 190, .45)"
        style={{ position: "absolute", left: `calc(50% - ${17 * P}px)`, top: "8%" }} depth={2} />
      <Cloud rows={STREAK} pal={{ h: "#2a1838", w: "#1a1028", s: "#120a1c" }} P={P} top="17%" dur={180} delay={-70} opacity={0.85} />
      <Bat P={P} top="16%" dur={22} delay={-4} />
      <Bat P={P} top="27%" dur={30} delay={-17} />
      <Bat P={P} top="10%" dur={36} delay={-26} />
      <Ridge id="hw-far" P={P} height={44} heights={far} fill="#2a1438" rim="#4a2050" bottom={(G + 10) * P} depth={4} />
      <Haze bottom={(G + 4) * P} height={26 * P} color="var(--sky-6)" strength={35} />
      <Ridge id="hw-mid" P={P} height={52} heights={mid} fill="#160c22" rim="#2e1840" bottom={(G + 1) * P} depth={9}
        decos={[{ rows: DEAD_TREE, pal: tree, x: 10 }, { rows: HOUSE, pal: house, x: 50, cls: { y: "hw-window" } }, { rows: DEAD_TREE, pal: tree, x: 100 }]} />
      {/* the iron fence along the graveyard */}
      <div className="scene-layer" style={{ bottom: (G - 1) * P, height: fenceH * P, "--depth-x": "12px" } as CSSProperties}>
        <svg width="100%" height={fenceH * P} aria-hidden="true">
          <defs>
            <pattern id="hw-fence" width={8} height={fenceH} patternUnits="userSpaceOnUse" patternTransform={`scale(${P})`}>
              <rect x={3} y={2} width={1} height={fenceH - 2} fill="#0b0612" />
              <rect x={2} y={1} width={3} height={1} fill="#0b0612" /><rect x={3} y={0} width={1} height={1} fill="#0b0612" />
              <rect x={0} y={6} width={8} height={1} fill="#0b0612" /><rect x={0} y={13} width={8} height={1} fill="#0b0612" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hw-fence)" opacity="0.9" />
        </svg>
      </div>
      <Ridge id="hw-near" P={P} height={20} heights={near} fill="var(--ground-2)" rim="var(--ground-3)" bottom={(G - 3) * P} depth={14}
        decos={[{ rows: TOMB, pal: stone, x: 12 }, { rows: CROSS, pal: stone, x: 40 }, { rows: TOMB, pal: stone, x: 70 }]} />
      <Ground id="hw-ground" P={P} height={G} base="var(--ground-1)" top="var(--ground-3)" band="var(--ground-2)" line="var(--ground-0)" speck="var(--ground-3)" tuft="#2f3a28" />
      <Prop side="left" at="9%" bottom={(G - 8) * P} depth={22}>
        <span style={{ position: "absolute", inset: -12 * P, background: "radial-gradient(circle, rgba(255, 122, 26, .4), transparent 60%)" }} className="pumpkin-glow" />
        <Sprite rows={PUMPKIN} pal={pumpkin} P={P} cls={{ y: "pumpkin-face" }} style={{ position: "relative" }} />
      </Prop>
      <Prop side="right" at="11%" bottom={(G - 14) * P} depth={24}>
        <span style={{ position: "absolute", inset: -12 * P, background: "radial-gradient(circle, rgba(255, 122, 26, .4), transparent 60%)" }} className="pumpkin-glow" />
        <Sprite rows={PUMPKIN} pal={pumpkin} P={P} cls={{ y: "pumpkin-face" }} style={{ position: "relative" }} />
      </Prop>
      <div className="scene-layer fog" style={{ bottom: (G - 4) * P, height: 14 * P, background: "linear-gradient(to top, transparent, rgba(201, 184, 238, .12) 50%, transparent)", "--depth-x": "16px" } as CSSProperties} />
      <div className="scene-layer fog fog-slow" style={{ bottom: (G + 6) * P, height: 10 * P, background: "linear-gradient(to top, transparent, rgba(201, 184, 238, .08) 50%, transparent)" } as CSSProperties} />
      <Motes seed={13} count={12} top={60} bottom={92} />
    </>
  );
}

const PLACES: Record<Theme, (p: { P: number }) => JSX.Element> = {
  dusk: Dusk, beach: Beach, snow: Snow, autumn: Autumn, halloween: Halloween,
};

export function Scene({ theme }: { theme: Theme }) {
  const P = usePixelScale();
  const ref = useRef<HTMLDivElement>(null);

  // On a desktop the layers lean a little towards the mouse: the far
  // hills barely, the ground most, which is what makes them read as
  // distances. Nothing moves on touch screens or with reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty("--mx", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--my", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const Place = PLACES[theme];
  return (
    <div ref={ref} className="scene" aria-hidden="true">
      <Place P={P} />
    </div>
  );
}

/** Falling snow / leaves. Two nested elements per particle: the outer drives
 *  the fall path, the inner spins — one element cannot own two transforms. */
export function Weather({ theme }: { theme: Theme }) {
  const bits = useMemo(() => {
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    if (theme === "snow") {
      return Array.from({ length: 46 }, (_, i) => ({
        id: i, left: rand(-2, 100), dur: rand(7, 16), delay: -rand(0, 16),
        size: Math.round(rand(2, 5)), spin: rand(2, 4.5), op: rand(0.55, 1),
      }));
    }
    if (theme === "autumn") {
      return Array.from({ length: 20, }, (_, i) => ({
        id: i, left: rand(-2, 100), dur: rand(9, 19), delay: -rand(0, 19),
        size: Math.round(rand(11, 20)), spin: rand(1.8, 4.2), op: 1,
      }));
    }
    return [];
  }, [theme]);

  if (!bits.length) return null;

  return (
    <div className="weather" aria-hidden="true">
      {bits.map((b) =>
        theme === "snow" ? (
          <span key={b.id} className="flake"
            style={{ left: `${b.left}vw`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}>
            <i style={{ width: b.size, height: b.size, animationDuration: `${b.spin}s`, opacity: b.op }} />
          </span>
        ) : (
          <span key={b.id} className="leaf"
            style={{ left: `${b.left}vw`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}>
            <i style={{ animationDuration: `${b.spin}s` }}>
              <svg width={b.size} height={b.size} viewBox="0 0 9 9">
                <rect x="2" y="1" width="5" height="1" fill="#c9531f" />
                <rect x="1" y="2" width="7" height="3" fill="#d4622a" />
                <rect x="2" y="5" width="5" height="1" fill="#b34521" />
                <rect x="4" y="2" width="1" height="6" fill="#7a3414" />
              </svg>
            </i>
          </span>
        ),
      )}
    </div>
  );
}
