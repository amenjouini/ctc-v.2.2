import { useMemo, type CSSProperties } from "react";
import {
  CLOUD_BIG, CLOUD_SMALL, CROSS, Cloud, DEAD_TREE, Disc, Ground, HOUSE, Haze, Motes, PUMPKIN, Prop,
  ROUND_TREE, Ridge, SNOW_PINE, STREAK, Sprite, Stars, TOMB, profile, Glints, Bat,
} from "@/scene/kit";

/* ============================================================
   The main pack: the five themes players get by default.
   Same kit and the same rules as the classic scenes: art pixels at a
   fixed size, ridges that repeat sideways, haze for depth.
   ============================================================ */

/* ---------- sprites of the main pack ---------- */

const CANDLES = [
  "..f.......f..",
  ".fFf.....fFf.",
  "..k...f...k..",
  ".www.fFf.www.",
  ".wws..k..wws.",
  ".wws.www.wws.",
  ".wwswwwswwws.",
  ".wwswwwswwws.",
  "sssssssssssss",
];
const CROW_PERCHED = [
  "......xx...",
  ".....xxebb.",
  "....xxxx...",
  "..xxxxxx...",
  ".xxxxxxx...",
  "xxxxxxx....",
  "x...k.k....",
];
const CROW_UP = [
  "x.........x",
  "xx.......xx",
  ".xxx.x.xxx.",
  "...xxxxx...",
  ".....eb....",
];
const CROW_DOWN = [
  "...........",
  "....xxx....",
  "..xxxxxxx..",
  ".xxx.eb.xxx",
  "xx.......xx",
];
const XMAS_HOUSE = [
  "....ssssss....",
  "..ssssssssss..",
  ".ssssssssssss.",
  "ssrrrrrrrrrrss",
  ".rRRRRRRRRRRr.",
  ".wwwwwwwwwwww.",
  ".wyywwwwwwyyw.",
  ".wyywwddwwyyw.",
  ".wwwwwddwwwww.",
  ".WWWWWddWWWWW.",
];
const XMAS_TREE = [
  "......y......",
  ".....yYy.....",
  "......g......",
  ".....sgs.....",
  "....gggrg....",
  "...sgbgggs...",
  ".....ggg.....",
  "....gyggGg...",
  "...gggggrGg..",
  "..sgggbgggGs.",
  "....gggggG...",
  "...ggrgggyGg.",
  "..gggggbgggGg",
  ".sgygggggrgGs",
  "ggggggggggggG",
  ".....ttt.....",
  ".....ttt.....",
];
const GIFTS = [
  "....yy.......",
  "..rryyrr.....",
  "..rrrrrr.bbyb",
  "..yyyyyy.bbyb",
  "..rryyrr.yyyy",
  "..rryyrr.bbyb",
  "..RRRRRR.BBYB",
];
const SLEIGH = [
  ".x.x....x.x....x.x............",
  "..xx.....xx.....xx.........x..",
  ".xxxxx..xxxxx..xxxxx......xx..",
  "xxxxx..xxxxx..xxxxx..xxxxxxx..",
  ".x.x...x.x....x.x....xxxxxxxx.",
  "......................xxxxxx..",
  "........................x..x..",
];
const BLOSSOM = [
  "....hhhh.....",
  "..hhpppphh...",
  ".hpppppppps..",
  "hpppphpppppss",
  "hppppppphppss",
  ".pppppppppss.",
  "..spppppssp..",
  "....sstss....",
  "......t......",
  ".....tt......",
  ".....t.......",
  ".....tt......",
  "....ttt......",
];
const TORII = [
  "kkkkkkkkkkkkkkkk",
  ".rrrrrrrrrrrrrr.",
  "..RRRRRRRRRRRR..",
  "...rr......rr...",
  "..rrrrrrrrrrrr..",
  "...rr..rr..rr...",
  "...rr......rr...",
  "...rr......rr...",
  "...rr......rr...",
  "...rr......rr...",
  "...rr......rr...",
  "...rr......rr...",
  "..kkkk....kkkk..",
];
const BAMBOO = [
  ".l.....",
  "lll....",
  ".bB.l..",
  ".bBlll.",
  ".bB....",
  ".nn....",
  ".bB....",
  "lbB....",
  "lll....",
  ".bB....",
  ".nn..l.",
  ".bB.lll",
  ".bBl...",
  ".bB....",
  ".bB....",
  ".nn....",
  ".bB....",
  ".bB....",
  ".bB....",
];
const LANTERN = [
  "..k..",
  ".rrr.",
  "rYyyr",
  "ryYyr",
  "rYyyr",
  ".rrr.",
  "..k..",
];

/** A crow crossing the sky, wings beating like the bats'. */
function Crow({ P, top, dur, delay }: { P: number; top: string; dur: number; delay: number }) {
  const pal = { x: "#14101c", e: "#c8ff5a", b: "#3a3440" };
  return (
    <div className="bat" style={{ position: "absolute", top, left: 0, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
      <div style={{ position: "relative", width: 11 * P, height: 5 * P }}>
        <Sprite className="bat-wing-up" rows={CROW_UP} pal={pal} P={P} style={{ position: "absolute", inset: 0 }} />
        <Sprite className="bat-wing-down" rows={CROW_DOWN} pal={pal} P={P} style={{ position: "absolute", inset: 0 }} />
      </div>
    </div>
  );
}

function Glow({ P, color, size = 12 }: { P: number; color: string; size?: number }) {
  return <span className="pumpkin-glow" style={{ position: "absolute", inset: -size * P, background: `radial-gradient(circle, ${color}, transparent 60%)` }} />;
}

/* ---------- the places ---------- */

/** Scary: the graveyard under the moon, lit by candles; crows on the
 *  branches and in the sky instead of jack-o'-lanterns. */
export function Scary({ P }: { P: number }) {
  const G = 26;
  const far = useMemo(() => profile(160, 18, [[5, 2, 0.5], [3, 6, 0.2]], [[10, 3, 0.1]]), []);
  const mid = useMemo(() => profile(128, 14, [[5, 2, 0.15], [2, 5, 0.6]]), []);
  const near = useMemo(() => profile(96, 6, [[2, 3, 0.4]]), []);
  const house = { x: "#0e0818", y: "#ffb84a", z: "#2a1530" };
  const tree = { x: "#0b0612" };
  const stone = { l: "#6f6884", s: "#4e4860", d: "#36304a" };
  const crow = { x: "#14101c", e: "#c8ff5a", b: "#3a3440", k: "#3a3440" };
  const candles = { w: "#e8e0c8", s: "#9e9480", f: "#ffd25a", F: "#ff8a2a", k: "#2a2430" };
  const fenceH = 18;
  return (
    <>
      <Stars seed={31} count={50} tint="#e6dcff" />
      <Disc P={P} r={17} core="#eef0d6" edge="#cfd2b0" spots="#d9dbbd" halo="rgba(220, 236, 200, .4)"
        style={{ position: "absolute", left: `calc(50% - ${17 * P}px)`, top: "8%" }} depth={2} />
      <Cloud rows={STREAK} pal={{ h: "#2a1838", w: "#1a1028", s: "#120a1c" }} P={P} top="17%" dur={180} delay={-70} opacity={0.85} />
      <Crow P={P} top="15%" dur={26} delay={-4} />
      <Crow P={P} top="24%" dur={34} delay={-19} />
      <Bat P={P} top="9%" dur={36} delay={-26} />
      <Ridge id="scary-far" P={P} height={44} heights={far} fill="#22163a" rim="#3e2a5a" bottom={(G + 10) * P} depth={4} />
      <Haze bottom={(G + 4) * P} height={26 * P} color="#4a3a6e" strength={30} />
      <Ridge id="scary-mid" P={P} height={52} heights={mid} fill="#140c22" rim="#2a1a40" bottom={(G + 1) * P} depth={9}
        decos={[{ rows: DEAD_TREE, pal: tree, x: 10 }, { rows: CROW_PERCHED, pal: crow, x: 15, dy: -13 },
          { rows: HOUSE, pal: house, x: 50, cls: { y: "hw-window" } }, { rows: DEAD_TREE, pal: tree, x: 100 },
          { rows: CROW_PERCHED, pal: crow, x: 103, dy: -11 }]} />
      <div className="scene-layer" style={{ bottom: (G - 1) * P, height: fenceH * P, "--depth-x": "12px" } as CSSProperties}>
        <svg className="strip" height={fenceH * P} aria-hidden="true">
          <defs>
            <pattern id="scary-fence" width={8} height={fenceH} patternUnits="userSpaceOnUse" patternTransform={`scale(${P})`}>
              <rect x={3} y={2} width={1} height={fenceH - 2} fill="#0b0612" />
              <rect x={2} y={1} width={3} height={1} fill="#0b0612" /><rect x={3} y={0} width={1} height={1} fill="#0b0612" />
              <rect x={0} y={6} width={8} height={1} fill="#0b0612" /><rect x={0} y={13} width={8} height={1} fill="#0b0612" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#scary-fence)" opacity="0.9" />
        </svg>
      </div>
      <Ridge id="scary-near" P={P} height={20} heights={near} fill="#1a2018" rim="#2c3626" bottom={(G - 3) * P} depth={14}
        decos={[{ rows: TOMB, pal: stone, x: 12 }, { rows: CROSS, pal: stone, x: 40 }, { rows: TOMB, pal: stone, x: 70 }]} />
      <Ground id="scary-ground" P={P} height={G} base="var(--ground-1)" top="var(--ground-3)" band="var(--ground-2)" line="var(--ground-0)" speck="var(--ground-3)" tuft="#2f3a28" />
      <Prop side="left" at="8%" bottom={(G - 9) * P} depth={22}>
        <Glow P={P} color="rgba(255, 196, 90, .45)" />
        <Sprite rows={CANDLES} pal={candles} P={P} cls={{ f: "candle-flame", F: "candle-flame" }} style={{ position: "relative" }} />
      </Prop>
      <Prop side="right" at="10%" bottom={(G - 15) * P} depth={24}>
        <Glow P={P} color="rgba(255, 196, 90, .45)" />
        <Sprite rows={CANDLES} pal={candles} P={P} cls={{ f: "candle-flame", F: "candle-flame" }} style={{ position: "relative" }} />
      </Prop>
      <div className="scene-layer fog" style={{ bottom: (G - 4) * P, height: 14 * P, background: "linear-gradient(to top, transparent, rgba(201, 214, 238, .13) 50%, transparent)", "--depth-x": "16px" } as CSSProperties} />
      <div className="scene-layer fog fog-slow" style={{ bottom: (G + 6) * P, height: 10 * P, background: "linear-gradient(to top, transparent, rgba(201, 214, 238, .09) 50%, transparent)" } as CSSProperties} />
      <Motes seed={13} count={10} top={60} bottom={92} />
    </>
  );
}

/** Christmas: a snowed-in village at night, every window lit, a tree
 *  in the square, and the sleigh crossing the moon now and then. */
export function Christmas({ P }: { P: number }) {
  const G = 28;
  const far = useMemo(() => profile(160, 16, [[4, 2, 0.3], [2, 5, 0.1]], [[14, 3, 0.2]]), []);
  const mid = useMemo(() => profile(128, 12, [[4, 2, 0.6], [2, 6, 0.2]]), []);
  const near = useMemo(() => profile(96, 7, [[3, 2, 0.1], [2, 5, 0.4]]), []);
  const pine = { s: "#eaf4ff", d: "#1d4a3a", l: "#2c6a50", t: "#2a1d18" };
  const house = { s: "#f4f8ff", r: "#6a2a22", R: "#4a1a16", w: "#7a4a36", W: "#5a3424", y: "#ffc25a", d: "#3a2018" };
  const tree = { y: "#ffe27a", Y: "#fff6c0", g: "#2a7a4a", G: "#1c5a36", s: "#f4f8ff", r: "#ff4a4a", b: "#5ab4ff", t: "#5a3a2a" };
  const gifts = { r: "#e8403a", R: "#a82a22", y: "#ffd24a", b: "#3a8ad8", B: "#2a6aa8", Y: "#c8a030" };
  return (
    <>
      <Stars seed={41} count={44} />
      <Disc P={P} r={12} core="#fff8e0" edge="#e8dcb0" spots="#efe4c0" halo="rgba(255, 240, 200, .45)"
        style={{ position: "absolute", left: `calc(70% - ${12 * P}px)`, top: "5%" }} depth={2} />
      <Cloud rows={SLEIGH} pal={{ x: "#141a3a" }} P={P} top="9%" dur={70} delay={-12} />
      <Ridge id="xmas-far" P={P} height={44} heights={far} fill="#9fb4dc" rim="#d8e4f8" light={-1} bottom={(G + 12) * P} depth={4} />
      <Haze bottom={(G + 6) * P} height={24 * P} color="#c8d8f2" strength={30} />
      <Ridge id="xmas-mid" P={P} height={34} heights={mid} fill="#dbe6f7" rim="#ffffff" light={-1} bottom={(G + 1) * P} depth={9}
        decos={[{ rows: SNOW_PINE, pal: pine, x: 6 }, { rows: XMAS_HOUSE, pal: house, x: 18, cls: { y: "hw-window" } },
          { rows: SNOW_PINE, pal: pine, x: 40 }, { rows: XMAS_HOUSE, pal: house, x: 60, cls: { y: "hw-window" } },
          { rows: SNOW_PINE, pal: pine, x: 84 }, { rows: XMAS_HOUSE, pal: house, x: 98, cls: { y: "hw-window" } }, { rows: SNOW_PINE, pal: pine, x: 118 }]} />
      <Ridge id="xmas-near" P={P} height={20} heights={near} fill="#eef4ff" rim="#ffffff" light={-1} bottom={(G - 3) * P} depth={14} />
      <Ground id="xmas-ground" P={P} height={G} base="var(--ground-3)" top="var(--ground-4)" band="var(--ground-4)" line="var(--ground-2)" speck="var(--ground-2)" />
      <Glints seed={18} count={16} top="86%" height="14%" />
      <Prop side="left" at="5%" bottom={(G - 6) * P} depth={22}>
        <Glow P={P} color="rgba(255, 220, 120, .35)" size={10} />
        <Sprite rows={XMAS_TREE} pal={tree} P={P} cls={{ r: "tree-light", b: "tree-light alt", y: "tree-light" }} style={{ position: "relative" }} />
      </Prop>
      <Prop side="right" at="7%" bottom={(G - 12) * P} depth={24}><Sprite rows={GIFTS} pal={gifts} P={P} /></Prop>
    </>
  );
}

/** Sakura: spring in full bloom, a snow-capped peak far off, a torii
 *  gate on the path, petals on the wind. */
export function Sakura({ P }: { P: number }) {
  const G = 26;
  const far = useMemo(() => profile(160, 10, [[2, 3, 0.2]], [[46, 1, 0.5]]), []);
  const mid = useMemo(() => profile(128, 14, [[5, 2, 0.3], [3, 5, 0.1]]), []);
  const near = useMemo(() => profile(96, 8, [[3, 3, 0.2], [2, 6, 0.5]]), []);
  const blossom = { h: "#ffd6e4", p: "#ff9ec0", s: "#e06a98", t: "#5a3a3a" };
  const blossomDeep = { h: "#ffb8d0", p: "#f07aa6", s: "#c04a7a", t: "#4a2e2e" };
  const torii = { k: "#2a1a1a", r: "#d8333a", R: "#9e1f24" };
  return (
    <>
      <Cloud rows={CLOUD_BIG} pal={{ h: "#ffffff", w: "#fff6fa", s: "#f2d6e2" }} P={P} top="10%" dur={180} delay={-30} opacity={0.9} />
      <Cloud rows={CLOUD_SMALL} pal={{ h: "#ffffff", w: "#fff6fa", s: "#f2d6e2" }} P={P} top="22%" dur={220} delay={-140} opacity={0.85} />
      <Disc P={P} r={10} core="#fff6ea" edge="#ffd8c0" halo="rgba(255, 226, 210, .6)"
        style={{ position: "absolute", left: `calc(30% - ${10 * P}px)`, top: "4%" }} depth={2} />
      <Ridge id="sakura-far" P={P} height={58} heights={far} fill="#b4a4d6" rim="#d6c8ee" light={-1}
        caps={{ from: 40, snow: "#ffffff", shade: "#e2dcf2" }} bottom={(G + 12) * P} depth={4} />
      <Haze bottom={(G + 6) * P} height={26 * P} color="#ffe6ee" strength={45} />
      <Ridge id="sakura-mid" P={P} height={40} heights={mid} fill="#8fcf72" rim="#b8e69a" light={-1} bottom={(G + 2) * P} depth={9}
        decos={[{ rows: BLOSSOM, pal: blossom, x: 8 }, { rows: BLOSSOM, pal: blossom, x: 26 }, { rows: BLOSSOM, pal: blossomDeep, x: 52 },
          { rows: BLOSSOM, pal: blossom, x: 80 }, { rows: BLOSSOM, pal: blossomDeep, x: 104 }]} />
      <Ridge id="sakura-near" P={P} height={26} heights={near} fill="#6ab452" rim="#8fd070" light={-1} bottom={(G - 3) * P} depth={14}
        decos={[{ rows: BLOSSOM, pal: blossomDeep, x: 30 }, { rows: BLOSSOM, pal: blossom, x: 70 }]} />
      <Ground id="sakura-ground" P={P} height={G} base="var(--ground-1)" top="var(--ground-4)" band="var(--ground-3)" line="var(--ground-0)" speck="#ffb3cc" tuft="#5a9a44" />
      <Prop side="right" at="6%" bottom={(G - 8) * P} depth={22}><Sprite rows={TORII} pal={torii} P={P} /></Prop>
      <Prop side="left" at="4%" bottom={(G - 6) * P} depth={22}><Sprite rows={BLOSSOM} pal={blossom} P={P} /></Prop>
    </>
  );
}

/** Panda: a misty bamboo forest in the hills, paper lanterns, the
 *  morning light coming through. */
export function Panda({ P }: { P: number }) {
  const G = 26;
  const far = useMemo(() => profile(160, 14, [[3, 3, 0.1]], [[30, 4, 0.2], [18, 7, 0.55]]), []);
  const mid = useMemo(() => profile(128, 14, [[5, 2, 0.7], [3, 5, 0.2]]), []);
  const near = useMemo(() => profile(96, 8, [[3, 3, 0.6], [2, 7, 0.1]]), []);
  const bamboo = { b: "#5aa04a", B: "#3e7a36", n: "#2e5a2a", l: "#7ac85a" };
  const bambooFar = { b: "#4a8a5a", B: "#3a6e4a", n: "#2e5a3e", l: "#5aa46a" };
  const lantern = { k: "#2a1a14", r: "#c8402b", Y: "#fff0b0", y: "#ffc25a" };
  return (
    <>
      <Disc P={P} r={13} core="#fffbe8" edge="#ffe8b0" halo="rgba(255, 244, 210, .6)"
        style={{ position: "absolute", left: `calc(24% - ${13 * P}px)`, top: "5%" }} depth={2} />
      <Cloud rows={STREAK} pal={{ h: "#ffffff", w: "#eef6ee", s: "#d4e6d6" }} P={P} top="18%" dur={220} delay={-60} opacity={0.8} />
      <Ridge id="panda-far" P={P} height={60} heights={far} fill="#9ec4b0" rim="#c6e2d2" light={-1} bottom={(G + 14) * P} depth={4} />
      <Haze bottom={(G + 6) * P} height={34 * P} color="#eef6ee" strength={55} />
      <Ridge id="panda-mid" P={P} height={44} heights={mid} fill="#5e9a6a" rim="#8cc49a" light={-1} bottom={(G + 2) * P} depth={9}
        decos={[{ rows: BAMBOO, pal: bambooFar, x: 6 }, { rows: BAMBOO, pal: bambooFar, x: 11 }, { rows: BAMBOO, pal: bambooFar, x: 38 },
          { rows: BAMBOO, pal: bambooFar, x: 64 }, { rows: BAMBOO, pal: bambooFar, x: 69 }, { rows: BAMBOO, pal: bambooFar, x: 98 }, { rows: BAMBOO, pal: bambooFar, x: 116 }]} />
      <Ridge id="panda-near" P={P} height={30} heights={near} fill="#3e7a46" rim="#5aa05e" light={-1} bottom={(G - 3) * P} depth={14}
        decos={[{ rows: BAMBOO, pal: bamboo, x: 14 }, { rows: BAMBOO, pal: bamboo, x: 19 }, { rows: BAMBOO, pal: bamboo, x: 58 }, { rows: BAMBOO, pal: bamboo, x: 84 }]} />
      <Ground id="panda-ground" P={P} height={G} base="var(--ground-1)" top="var(--ground-4)" band="var(--ground-3)" line="var(--ground-0)" speck="var(--ground-2)" tuft="#4a8a3e" />
      <Prop side="left" at="9%" bottom={(G - 2) * P} depth={22}>
        <Glow P={P} color="rgba(255, 196, 110, .4)" size={8} />
        <Sprite rows={LANTERN} pal={lantern} P={P} cls={{ Y: "hw-window" }} style={{ position: "relative" }} />
      </Prop>
      <Prop side="right" at="8%" bottom={(G - 10) * P} depth={24}>
        <Sprite rows={BAMBOO} pal={bamboo} P={P} />
      </Prop>
      <Motes seed={27} count={12} top={35} bottom={85} />
    </>
  );
}

/** Autumn: harvest gold, carried over unchanged. */
export function Autumn({ P }: { P: number }) {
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

