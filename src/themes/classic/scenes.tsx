import { useMemo, type CSSProperties } from "react";
import {
  Bat, CABIN, CASTLE, CLOUD_BIG, CLOUD_SMALL, CROSS, Cloud, DEAD_TREE, Disc, FIN, Glints, Ground, HOUSE, Haze, Motes, PALM, PINE, PUMPKIN, Prop, RING, Ridge, SNOWMAN, SNOW_PINE, STREAK, Sprite, Stars, TOMB, profile,
} from "@/scene/kit";

/* ============================================================
   The classic pack: the game's first four scenes, kept exactly as
   they were. Off for players by default; the admin can switch any of
   them back on (shared/themes.ts, the admin dashboard).
   ============================================================ */

export function Dusk({ P }: { P: number }) {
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

export function Beach({ P }: { P: number }) {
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

export function Snow({ P }: { P: number }) {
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

export function Halloween({ P }: { P: number }) {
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

