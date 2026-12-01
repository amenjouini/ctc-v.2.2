import type { CSSProperties, ReactNode } from "react";
import { Cloud, Glow, Layer, Lights, Mist, Orb, Range, Sky, Stars, Thing } from "./kit";
import {
  Bamboo, Barn, Bat, Cabin, Candles, CherryTree, Crow, DeadTree, Fence, Grave, HauntedHouse, HayBale,
  LampPost, Lantern, Pavilion, Pine, RoundTree, StoneLantern, Torii, Village, XmasTree,
} from "./props";

/* ============================================================
   The main pack: five illustrated places, one look each.

   Composition, bottom up: the near ground (covered by the key tray on
   a phone), then the middle ground where the props stand (seen between
   the guesses and the keys), then far ranges and the sky. Key props sit
   between 24vh and 40vh from the bottom so a phone still shows them.
   ============================================================ */

/** Something flying across the sky on a loop. */
export function Flyer({ top, dur, delay, w, children }: { top: string; dur: number; delay: number; w: number; children: ReactNode }) {
  return (
    <div className="s-flyer" style={{ top, width: `${w}vh`, "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties}>{children}</div>
  );
}

/* ---------- Scary: the graveyard under a huge moon ---------- */
export function Scary() {
  return (
    <>
      <Sky stops={[["#0a0820", 0], ["#191338", 30], ["#2e1c52", 55], ["#53285e", 75], ["#8a3e62", 92], ["#a8506a", 100]]} />
      <Stars seed={31} count={70} height={50} color="#efe6ff" />
      <Orb id="sc-moon" x="58%" top="7%" size={24} core="#fbf8de" edge="#d8d2a8" halo="rgba(232, 226, 186, .42)" craters />
      <Cloud id="sc-c1" kind="wisp" x="44%" top="20%" width={36} light="#4a3470" shade="#241a40" opacity={0.85} drift={70} />
      <Cloud id="sc-c2" kind="wisp" x="-6%" top="32%" width={40} light="#3e2c62" shade="#20163a" opacity={0.7} drift={90} delay={-30} flip />
      <Flyer top="16%" dur={26} delay={-4} w={4}><Bat /></Flyer>
      <Flyer top="27%" dur={34} delay={-18} w={3}><Bat /></Flyer>
      <Flyer top="11%" dur={42} delay={-28} w={4}><Crow fly /></Flyer>
      <Range id="sc-far" pts={[[0, 55], [140, 40], [300, 52], [460, 34], [620, 48], [780, 30], [900, 44], [1000, 38]]}
        height={30} bottom={34} top="#3a2560" bottomColor="#22163e" rim="#7a5aa8" depth={4} />
      <Mist bottom={36} height={10} color="rgba(190, 160, 230, .16)" />
      <Range id="sc-mid" pts={[[0, 40], [180, 30], [360, 46], [560, 26], [760, 40], [1000, 30]]}
        height={24} bottom={24} top="#1e1434" bottomColor="#130c24" rim="#4a3470" depth={8} />
      <Thing at={8} bottom={44} h={16} depth={8}><HauntedHouse id="sc-house" /></Thing>
      <Thing at={2} side="right" bottom={38} h={20} depth={9}><DeadTree id="sc-t1" /></Thing>
      <Thing at={14} side="right" bottom={53} h={3} depth={9}><Crow /></Thing>
      <Thing at={-2} bottom={30} h={22} depth={11} className="s-flip"><DeadTree id="sc-t2" color="#0e0818" /></Thing>
      <Range id="sc-near" pts={[[0, 34], [220, 24], [480, 32], [720, 22], [1000, 30]]}
        height={34} bottom={0} top="#1c1830" bottomColor="#0c0a16" rim="#3a3058" depth={12} />
      <Thing at={22} bottom={27} h={5} depth={12}><Grave id="sc-g1" /></Thing>
      <Thing at={30} side="right" bottom={28} h={5.5} depth={12}><Grave id="sc-g2" cross /></Thing>
      <Thing at={44} bottom={25} h={4} depth={12}><Grave id="sc-g3" /></Thing>
      <Thing at={12} side="right" bottom={25} h={6} depth={13}><Candles id="sc-c" /></Thing>
      <Thing at={6} bottom={22} h={5} depth={13}><Candles id="sc-c2" /></Thing>
      <Mist bottom={22} height={12} color="rgba(200, 190, 240, .14)" />
      <Mist bottom={30} height={8} color="rgba(200, 190, 240, .1)" slow />
      <Lights seed={13} count={10} top={50} height={30} color="#b8ff7a" />
    </>
  );
}

/* ---------- Christmas: a snowy village at night ---------- */
export function Christmas() {
  return (
    <>
      <Sky stops={[["#0a1230", 0], ["#142048", 30], ["#243068", 55], ["#3e4888", 75], ["#6e6aa8", 90], ["#9a88b8", 100]]} />
      <Stars seed={41} count={80} height={50} />
      <Orb id="xm-moon" x="74%" top="6%" size={13} core="#fff4cf" edge="#f2cf7a" halo="rgba(255, 226, 150, .4)" crescent />
      <Cloud id="xm-c1" kind="wisp" x="4%" top="24%" width={30} light="#4a5490" shade="#2a3266" opacity={0.6} drift={80} />
      <Range id="xm-far" kind="peaks" pts={[[0, 62], [120, 40], [220, 52], [360, 16], [480, 44], [600, 30], [720, 50], [860, 22], [1000, 48]]}
        height={34} bottom={34} top="#4a5898" bottomColor="#2a3468" rim="#9aa8e8" depth={3}
        snow={{ line: 40, light: "#ffffff", shade: "#b8c4ee" }} />
      <Mist bottom={36} height={9} color="rgba(180, 190, 240, .22)" />
      <Range id="xm-mid" pts={[[0, 46], [200, 34], [420, 42], [640, 28], [840, 38], [1000, 32]]}
        height={22} bottom={28} top="#dfe6fb" bottomColor="#a8b6e2" rim="#ffffff" depth={7}>
      </Range>
      <Thing at={30} side="right" bottom={44} h={4} depth={7}><Village /></Thing>
      <Thing at={4} side="right" bottom={39} h={11} depth={8}><Pine id="xm-p1" /></Thing>
      <Thing at={46} side="right" bottom={40} h={9} depth={8}><Pine id="xm-p2" /></Thing>
      <Thing at={-2} bottom={36} h={13} depth={8}><Pine id="xm-p3" /></Thing>
      <Range id="xm-near" pts={[[0, 30], [260, 20], [520, 28], [760, 18], [1000, 26]]}
        height={32} bottom={0} top="#f2f5ff" bottomColor="#bccaee" rim="#ffffff" depth={12} />
      <Thing at={6} bottom={26} h={15} depth={12}><Cabin id="xm-cabin" /></Thing>
      <Thing at={6} side="right" bottom={25} h={21} depth={13}><XmasTree id="xm-tree" /></Thing>
      <Thing at={38} bottom={25} h={9} depth={13}><LampPost id="xm-lamp" /></Thing>
      <Glow x="50%" y="70%" size="70vh" color="rgba(255, 200, 120, .16)" />
    </>
  );
}

/* ---------- Sakura: spring in bloom by the water ---------- */
export function Sakura() {
  return (
    <>
      <Sky stops={[["#6fa8e6", 0], ["#93c2f0", 28], ["#bcd8f4", 52], ["#e2e6f4", 72], ["#ffe2e8", 88], ["#ffd2dc", 100]]} />
      <Orb id="sk-sun" x="16%" top="5%" size={10} core="#fffdf2" edge="#ffe8c8" halo="rgba(255, 240, 214, .7)" />
      <Cloud id="sk-c1" x="58%" top="9%" width={40} light="#ffffff" shade="#f6d8e6" drift={90} />
      <Cloud id="sk-c2" kind="small" x="-4%" top="22%" width={26} light="#ffffff" shade="#f2d6e4" drift={70} delay={-20} />
      <Cloud id="sk-c3" kind="wisp" x="40%" top="30%" width={30} light="#ffffff" shade="#ecdcef" opacity={0.85} drift={110} delay={-50} />
      <Range id="sk-fuji" kind="peaks" pts={[[0, 80], [180, 72], [380, 58], [470, 20], [520, 16], [570, 21], [660, 58], [860, 72], [1000, 78]]}
        height={36} bottom={32} top="#a8b8e6" bottomColor="#c8d0ee" rim="#e8ecfb" depth={3}
        snow={{ line: 34, light: "#ffffff", shade: "#dfe4f6" }} />
      <Mist bottom={32} height={10} color="rgba(255, 236, 244, .45)" />
      <Range id="sk-mid" pts={[[0, 40], [200, 30], [420, 40], [650, 26], [850, 36], [1000, 30]]}
        height={20} bottom={26} top="#a6dc8a" bottomColor="#78bf62" rim="#d4f2b8" depth={7} />
      <Layer bottom={24} height={6} depth={9}>
        <div className="s-pond" />
      </Layer>
      <Thing at={-4} bottom={32} h={18} depth={9}><CherryTree id="sk-t1" /></Thing>
      <Thing at={-6} side="right" bottom={33} h={22} depth={9}><CherryTree id="sk-t2" tone="deep" /></Thing>
      <Thing at={34} bottom={36} h={10} depth={8}><CherryTree id="sk-t3" /></Thing>
      <Thing at={16} side="right" bottom={30} h={13} depth={10}><Torii id="sk-torii" /></Thing>
      <Range id="sk-near" pts={[[0, 32], [240, 22], [500, 30], [760, 20], [1000, 28]]}
        height={30} bottom={0} top="#8ed072" bottomColor="#5aa04e" rim="#c4ec9e" depth={12} />
      <Thing at={22} bottom={24} h={6} depth={12}><StoneLantern id="sk-lantern" /></Thing>
      <Lights seed={19} count={8} top={30} height={40} color="#fff0f6" size={3} />
    </>
  );
}

/* ---------- Autumn: golden fields in the late sun ---------- */
export function Autumn() {
  return (
    <>
      <Sky stops={[["#e88a5a", 0], ["#f2a866", 25], ["#f8c47e", 50], ["#fcdc9e", 72], ["#ffe8b8", 88], ["#ffd894", 100]]} />
      <Orb id="au-sun" x="68%" top="22%" size={16} core="#fffbe8" edge="#ffd890" halo="rgba(255, 226, 160, .75)" />
      <Cloud id="au-c1" x="4%" top="10%" width={38} light="#fff2dc" shade="#f6b68a" drift={90} />
      <Cloud id="au-c2" kind="small" x="62%" top="6%" width={24} light="#fff2dc" shade="#f2aa7a" drift={70} delay={-30} />
      <Range id="au-far" pts={[[0, 50], [160, 36], [340, 46], [520, 30], [700, 42], [880, 28], [1000, 38]]}
        height={30} bottom={32} top="#e6a06a" bottomColor="#d0844e" rim="#ffd2a0" depth={3} opacity={0.9} />
      <Mist bottom={34} height={8} color="rgba(255, 226, 180, .4)" />
      <Range id="au-mid" pts={[[0, 40], [220, 26], [440, 38], [660, 24], [860, 34], [1000, 28]]}
        height={22} bottom={26} top="#f2b24a" bottomColor="#d48a2e" rim="#ffdc8a" depth={7} />
      <Thing at={30} side="right" bottom={40} h={10} depth={8}><Barn id="au-barn" /></Thing>
      <Thing at={-3} bottom={34} h={18} depth={9}><RoundTree id="au-t1" /></Thing>
      <Thing at={10} bottom={36} h={13} depth={9}><RoundTree id="au-t2" hue="red" /></Thing>
      <Thing at={2} side="right" bottom={34} h={17} depth={9}><RoundTree id="au-t3" hue="gold" /></Thing>
      <Thing at={36} bottom={34} h={4} depth={9}><Fence id="au-f1" /></Thing>
      <Range id="au-near" pts={[[0, 30], [260, 20], [520, 28], [780, 18], [1000, 26]]}
        height={32} bottom={0} top="#f6c25a" bottomColor="#c8862a" rim="#ffe29a" depth={12} />
      <Thing at={14} bottom={25} h={5} depth={12}><HayBale id="au-h1" /></Thing>
      <Thing at={20} side="right" bottom={26} h={4} depth={12}><HayBale id="au-h2" /></Thing>
      <Lights seed={9} count={12} top={30} height={40} color="#fff2c0" size={3} />
    </>
  );
}

/* ---------- Panda: a misty bamboo valley among tall green peaks ---------- */
export function Panda() {
  return (
    <>
      <Sky stops={[["#8ccab8", 0], ["#aad8c6", 28], ["#cce6d6", 52], ["#e6f2e2", 74], ["#f8f6e2", 90], ["#fff2d8", 100]]} />
      <Orb id="pa-sun" x="20%" top="8%" size={11} core="#fffdf0" edge="#ffeec8" halo="rgba(255, 248, 220, .75)" />
      <Cloud id="pa-c1" kind="wisp" x="50%" top="14%" width={36} light="#ffffff" shade="#e2f0e8" opacity={0.85} drift={100} />
      <Range id="pa-far" pts={[[0, 60], [60, 22], [120, 58], [200, 30], [260, 12], [330, 52], [420, 26], [480, 60], [560, 18], [640, 50], [720, 28], [800, 8], [880, 46], [950, 24], [1000, 50]]}
        height={40} bottom={32} top="#b4d6c6" bottomColor="#d4e8dc" depth={3} opacity={0.9} />
      <Mist bottom={32} height={14} color="rgba(255, 255, 248, .55)" />
      <Range id="pa-mid" pts={[[0, 54], [90, 26], [170, 52], [300, 34], [380, 14], [470, 48], [600, 30], [700, 50], [820, 20], [930, 46], [1000, 36]]}
        height={30} bottom={28} top="#7fb49a" bottomColor="#a8d0b8" rim="#c8e8d4" depth={6} />
      <Mist bottom={28} height={10} color="rgba(255, 255, 246, .5)" slow />
      <Thing at={32} side="right" bottom={38} h={8} depth={8}><Pavilion id="pa-pav" /></Thing>
      <Range id="pa-near" pts={[[0, 32], [240, 22], [500, 30], [760, 20], [1000, 28]]}
        height={30} bottom={0} top="#7ec46a" bottomColor="#4e8e42" rim="#b8e69a" depth={12} />
      <Thing at={-2} bottom={10} h={46} depth={13}><Bamboo id="pa-b1" /></Thing>
      <Thing at={6} bottom={22} h={30} depth={11}><Bamboo id="pa-b2" tone="far" /></Thing>
      <Thing at={-3} side="right" bottom={12} h={50} depth={13}><Bamboo id="pa-b3" /></Thing>
      <Thing at={8} side="right" bottom={24} h={28} depth={11}><Bamboo id="pa-b4" tone="far" /></Thing>
      <Thing at={18} bottom={44} h={7} depth={12} className="s-sway"><Lantern id="pa-l1" /></Thing>
      <Thing at={20} side="right" bottom={48} h={6} depth={12} className="s-sway alt"><Lantern id="pa-l2" /></Thing>
      <Lights seed={27} count={10} top={30} height={40} color="#fffbe0" size={3} />
    </>
  );
}
