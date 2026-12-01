import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Lights, rng } from "./kit";
import { Bat } from "./props";
import { Flyer } from "./scenes";

/* ============================================================
   Painted scenes: a theme drawn as real artwork (public/themes/<id>),
   brought to life with effects pinned to spots on the painting.

   The painting sits in a "cover" box: the box keeps the image's own
   proportions and is sized to fill the screen (cropping the overflow),
   so a spot given in % of the image lands on the same thing on every
   screen. Phones get the tall painting in layers that drift apart with
   depth; wider screens get the wide painting.
   ============================================================ */

type Pt = [x: number, y: number];

export interface PaintedArt {
  w: number;
  h: number;
  /** back to front; depth = how far it leans with the mouse, px */
  layers: { src: string; depth: number }[];
  /** index of the layer that falling snow goes behind (0 = none) */
  snowBehind?: number;
  /** warm lights that breathe: windows, lamps */
  glows?: { at: Pt; r: number; color: string; flicker?: boolean }[];
  /** a decorated tree: a soft glow and twinkling lights over it */
  tree?: { at: Pt; w: number; h: number };
  /** a star or light that glints */
  glints?: { at: Pt; size: number }[];
  /** smoke rising from a chimney */
  smoke?: Pt;
  /** where twinkling stars may appear (top band of the sky), % */
  sky?: number;
}

function useTall() {
  const q = "(max-aspect-ratio: 3/4)";
  const [tall, setTall] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setTall(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return tall;
}

const pct = ([x, y]: Pt) => ({ left: `${x}%`, top: `${y}%` });

function BackSnow({ seed }: { seed: number }) {
  const bits = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 34 }, (_, i) => ({ i, left: r() * 100, dur: 12 + r() * 12, delay: -r() * 24, size: 1.5 + r() * 2, op: 0.35 + r() * 0.35 }));
  }, [seed]);
  return (
    <div className="p-snow" aria-hidden="true">
      {bits.map((b) => (
        <span key={b.i} className="flake" style={{ left: `${b.left}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}>
          <i style={{ width: b.size, height: b.size, opacity: b.op, animationDuration: "3.4s" }} />
        </span>
      ))}
    </div>
  );
}

function Twinkles({ seed, band }: { seed: number; band: number }) {
  const stars = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 14 }, (_, i) => ({ i, x: 4 + r() * 92, y: 2 + r() * band, s: 6 + r() * 8, d: -r() * 6, t: 2.6 + r() * 3 }));
  }, [seed, band]);
  return (
    <>
      {stars.map((s) => (
        <i key={s.i} className="p-twinkle" style={{ ...pct([s.x, s.y]), width: s.s, height: s.s, "--d": `${s.d}s`, "--t": `${s.t}s` } as CSSProperties} />
      ))}
    </>
  );
}

function TreeLights({ at, w, h, seed }: { at: Pt; w: number; h: number; seed: number }) {
  const bulbs = useMemo(() => {
    const r = rng(seed);
    // spread inside the tree's triangle: narrower towards the top
    return Array.from({ length: 22 }, (_, i) => {
      const v = r();
      const half = (w / 2) * (0.15 + 0.85 * v);
      return { i, x: at[0] + (r() * 2 - 1) * half * 0.85, y: at[1] - h / 2 + v * h, d: -r() * 3, t: 1.2 + r() * 1.8 };
    });
  }, [at, w, h, seed]);
  return (
    <>
      <i className="p-glow tree" style={{ ...pct(at), width: `${w * 1.6}%`, aspectRatio: "1" }} />
      {bulbs.map((b) => (
        <i key={b.i} className="p-bulb" style={{ ...pct([b.x, b.y]), "--d": `${b.d}s`, "--t": `${b.t}s` } as CSSProperties} />
      ))}
    </>
  );
}

function Painting({ art }: { art: PaintedArt }) {
  const front = art.layers.length - 1;
  return (
    <div className="p-box" style={{ "--ar": `${art.w} / ${art.h}` } as CSSProperties}>
      {art.layers.map((l, i) => (
        <div key={l.src} style={{ display: "contents" }}>
          {art.snowBehind === i && <BackSnow seed={7} />}
          <img className={`p-layer ${i === front && art.layers.length > 1 ? "front" : ""}`} src={l.src} alt="" decoding="async" draggable={false}
            style={{ "--dx": `${l.depth}px`, "--dy": `${l.depth / 3}px`, "--drift": `${l.depth / 4}px` } as CSSProperties} />
          {i === 0 && art.sky !== undefined && <Twinkles seed={3} band={art.sky} />}
        </div>
      ))}
      <div className="p-fx">
        {art.glows?.map((g, i) => (
          <i key={i} className={g.flicker ? "p-glow flicker" : "p-glow"} style={{ ...pct(g.at), width: `${g.r}%`, aspectRatio: "1", "--c": g.color, "--d": `${-i * 0.7}s` } as CSSProperties} />
        ))}
        {art.tree && <TreeLights {...art.tree} seed={11} />}
        {art.glints?.map((g, i) => <i key={i} className="p-glint" style={{ ...pct(g.at), width: `${g.size}%`, aspectRatio: "1" }} />)}
        {art.smoke && [0, 1, 2].map((k) => <i key={k} className="p-smoke" style={{ ...pct(art.smoke!), "--d": `${-k * 1.6}s` } as CSSProperties} />)}
      </div>
    </div>
  );
}

/** A painted place: the tall layered painting on phones, the wide one elsewhere. */
export function Painted({ tall, wide }: { tall: PaintedArt; wide: PaintedArt }) {
  const isTall = useTall();
  return <Painting art={isTall ? tall : wide} />;
}

/* ---------- Christmas ---------- */

const XMAS = "/themes/christmas";
const warm = "rgba(255, 196, 96, .55)";

export function ChristmasPainted() {
  return (
    <Painted
      tall={{
        w: 864, h: 1821, sky: 34,
        layers: [{ src: `${XMAS}/phone.webp`, depth: 6 }],
        glows: [
          { at: [11.1, 70.9], r: 16, color: warm }, { at: [30.4, 71.8], r: 18, color: warm },
          { at: [30.4, 63.9], r: 10, color: warm }, { at: [74.6, 55.7], r: 40, color: "rgba(255, 196, 96, .3)" },
        ],
        tree: { at: [82.4, 72.8], w: 22.4, h: 16.2 },
        glints: [{ at: [82.4, 62.8], size: 12 }],
        smoke: [17.6, 55.2],
      }}
      wide={{
        w: 1672, h: 941, sky: 22,
        layers: [{ src: `${XMAS}/wide.webp`, depth: 6 }],
        glows: [
          { at: [14.2, 41.4], r: 8, color: warm }, { at: [28, 50], r: 10, color: warm },
          { at: [53, 40], r: 14, color: "rgba(255, 196, 96, .35)" }, { at: [98, 59.5], r: 7, color: warm },
        ],
        tree: { at: [76, 57.4], w: 15.5, h: 46.8 },
        glints: [{ at: [76, 31.9], size: 6 }],
        smoke: [30.9, 40.4],
      }}
    />
  );
}

/* ---------- Scary ---------- */

const SCARY = "/themes/scary";
const win = "rgba(255, 206, 96, .6)";
const candle = "rgba(255, 190, 90, .5)";
const moon = "rgba(240, 232, 200, .22)";

export function ScaryPainted() {
  return (
    <>
    <Painted
      tall={{
        w: 864, h: 1548, sky: 14,
        layers: [{ src: `${SCARY}/phone.webp`, depth: 6 }],
        glows: [
          { at: [50, 24], r: 125, color: moon },
          { at: [41, 35.5], r: 9, color: win }, { at: [67.8, 39.1], r: 8, color: win },
          { at: [56.2, 44], r: 14, color: win },
          { at: [26.7, 76.5], r: 20, color: candle, flicker: true }, { at: [42.3, 72], r: 17, color: candle, flicker: true },
          { at: [64.3, 73], r: 17, color: candle, flicker: true }, { at: [80, 76.5], r: 15, color: candle, flicker: true },
        ],
      }}
      wide={{
        w: 1680, h: 1127, sky: 14,
        layers: [{ src: `${SCARY}/wide.webp`, depth: 6 }],
        glows: [
          { at: [50, 23], r: 62, color: moon },
          { at: [44.7, 36.4], r: 4.5, color: win }, { at: [58.4, 41.4], r: 4, color: win },
          { at: [52.5, 47.7], r: 7, color: win },
          { at: [33, 80.5], r: 10, color: candle, flicker: true }, { at: [42.8, 73.8], r: 9, color: candle, flicker: true },
          { at: [60, 76.8], r: 9, color: candle, flicker: true }, { at: [70.3, 82], r: 8, color: candle, flicker: true },
        ],
      }}
    />
    {/* live over the painting: a few bats crossing the sky, fireflies over the graves */}
    <Flyer top="14%" dur={26} delay={-4} w={4}><Bat /></Flyer>
    <Flyer top="24%" dur={34} delay={-18} w={3}><Bat /></Flyer>
    <Flyer top="9%" dur={40} delay={-30} w={3.5}><Bat /></Flyer>
    <Lights seed={13} count={10} top={58} height={30} color="#b8ff7a" />
    </>
  );
}
