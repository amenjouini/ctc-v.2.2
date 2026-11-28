/* ============================================================
   The things that stand in the illustrated scenes. Each is one SVG,
   drawn in its own viewBox and sized by the Thing that holds it.
   Light comes from the scene's sun or moon: soft gradients, a warm
   glow round anything lit from inside.
   ============================================================ */

type P = { id: string };

/** A warm glow round a light source, drawn inside a prop. */
function Halo({ cx, cy, r, color, cls = "s-flicker" }: { cx: number; cy: number; r: number; color: string; cls?: string }) {
  return <circle className={cls} cx={cx} cy={cy} r={r} fill={`url(#halo-${color.replace("#", "")})`} />;
}
function HaloDef({ color }: { color: string }) {
  return (
    <radialGradient id={`halo-${color.replace("#", "")}`}>
      <stop offset="0" stopColor={color} stopOpacity=".55" />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );
}

/* ---------- Christmas ---------- */

/** A log cabin in the snow: lit windows, string lights, smoke. */
export function Cabin({ id }: P) {
  const bulbs = ["#ffd36a", "#e8333a", "#7fd08a", "#ffd36a", "#e8333a", "#7fd08a", "#ffd36a", "#e8333a", "#7fd08a"];
  return (
    <svg className="smooth" viewBox="0 0 140 112" aria-hidden="true">
      <defs>
        <HaloDef color="#ffb84a" />
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5434" /><stop offset="1" stopColor="#4e2c1a" /></linearGradient>
        <linearGradient id={`${id}-snow`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c9d4f2" /></linearGradient>
        <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1b8" /><stop offset="1" stopColor="#ffab3d" /></linearGradient>
      </defs>
      <Halo cx={60} cy={74} r={62} color="#ffb84a" />
      <g className="s-smoke" fill="#dfe3f2">
        <circle cx="98" cy="18" r="5" opacity=".5" /><circle cx="103" cy="9" r="6.5" opacity=".35" /><circle cx="110" cy="1" r="8" opacity=".2" />
      </g>
      <rect x="92" y="22" width="12" height="22" fill="#5a3324" />
      <rect x="90" y="19" width="16" height="6" rx="3" fill={`url(#${id}-snow)`} />
      <rect x="22" y="50" width="96" height="52" fill={`url(#${id}-wall)`} />
      <g stroke="#3e2214" strokeWidth="1.2" opacity=".55">
        {[58, 66, 74, 82, 90, 98].map((y) => <line key={y} x1="22" x2="118" y1={y} y2={y} />)}
      </g>
      <path d="M10 56 L70 14 L130 56 Z" fill="#3a2216" />
      <path d="M6 58 Q8 46 22 44 L70 10 L118 44 Q132 46 134 58 Q124 52 112 56 Q100 50 88 55 Q76 49 64 55 Q50 49 38 55 Q24 50 6 58 Z" fill={`url(#${id}-snow)`} />
      <path d="M10 56 Q40 66 70 58 Q100 66 130 56" fill="none" stroke="#2a1a12" strokeWidth=".8" />
      {bulbs.map((c, i) => {
        const x = 14 + i * 14, y = 60 + Math.sin(i * 1.3) * 2.2;
        return <circle key={i} className={`s-bulb ${i % 2 ? "alt" : ""}`} cx={x} cy={y} r="2" fill={c} style={{ filter: `drop-shadow(0 0 3px ${c})` }} />;
      })}
      <rect x="32" y="66" width="22" height="20" rx="1.5" fill={`url(#${id}-win)`} />
      <rect x="86" y="66" width="22" height="20" rx="1.5" fill={`url(#${id}-win)`} />
      <g stroke="#5a3324" strokeWidth="2"><line x1="43" x2="43" y1="66" y2="86" /><line x1="32" x2="54" y1="76" y2="76" /><line x1="97" x2="97" y1="66" y2="86" /><line x1="86" x2="108" y1="76" y2="76" /></g>
      <path d="M62 102 L62 76 Q70 68 78 76 L78 102 Z" fill="#3a1f14" />
      <circle cx="74" cy="90" r="1.3" fill="#e8b85a" />
      <path d="M58 102 Q70 98 82 102 L84 108 L56 108 Z" fill={`url(#${id}-snow)`} />
      <path d="M0 106 Q30 98 60 104 Q100 96 140 104 L140 112 L0 112 Z" fill={`url(#${id}-snow)`} />
    </svg>
  );
}

/** The village Christmas tree: snowy tiers, warm lights, red baubles,
 *  a gold star, presents underneath. Colours from the theme palette. */
export function XmasTree({ id }: P) {
  const tiers = [[50, 22, 16, 44], [50, 40, 24, 66], [50, 60, 32, 90], [50, 82, 40, 116]] as const;
  const lights: [number, number][] = [[46, 34], [56, 40], [42, 52], [58, 56], [36, 70], [50, 66], [64, 74], [30, 92], [44, 86], [60, 94], [72, 88], [26, 110], [40, 106], [56, 112], [70, 108], [80, 112]];
  const baubles: [number, number][] = [[52, 48], [40, 62], [62, 66], [34, 84], [54, 80], [68, 100], [42, 100], [24, 104], [78, 102]];
  return (
    <svg className="smooth" viewBox="0 0 100 150" aria-hidden="true">
      <defs>
        <HaloDef color="#ffcf7a" />
        <linearGradient id={`${id}-pine`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a7356" /><stop offset=".55" stopColor="#1C543F" /><stop offset="1" stopColor="#0f2e22" /></linearGradient>
        <radialGradient id={`${id}-red`} cx="35%" cy="35%"><stop offset="0" stopColor="#e2404a" /><stop offset="1" stopColor="#920110" /></radialGradient>
        <radialGradient id={`${id}-star`}><stop offset="0" stopColor="#fff6d0" /><stop offset="1" stopColor="#e0a84e" /></radialGradient>
      </defs>
      <Halo cx={50} cy={72} r={70} color="#ffcf7a" />
      <rect x="45" y="116" width="10" height="16" fill="#4a2a1a" />
      {tiers.map(([cx, top, half, bottom], i) => (
        <g key={i}>
          <path d={`M${cx} ${top} Q${cx - half * 0.4} ${(top + bottom) / 2} ${cx - half} ${bottom} Q${cx} ${bottom + 6} ${cx + half} ${bottom} Q${cx + half * 0.4} ${(top + bottom) / 2} ${cx} ${top} Z`} fill={`url(#${id}-pine)`} />
          <path d={`M${cx - half} ${bottom} Q${cx - half * 0.5} ${bottom - 4} ${cx - half * 0.2} ${bottom + 1} Q${cx + half * 0.2} ${bottom - 3} ${cx + half * 0.55} ${bottom + 1} Q${cx + half * 0.8} ${bottom - 3} ${cx + half} ${bottom} Q${cx} ${bottom + 6} ${cx - half} ${bottom} Z`} fill="#eef3ff" />
        </g>
      ))}
      {lights.map(([x, y], i) => <circle key={`l${i}`} className={`s-bulb ${i % 3 === 0 ? "alt" : ""}`} cx={x} cy={y} r="1.6" fill="#ffe08a" style={{ filter: "drop-shadow(0 0 3px #ffcf5a)" }} />)}
      {baubles.map(([x, y], i) => <circle key={`b${i}`} cx={x} cy={y} r="3.2" fill={`url(#${id}-red)`} />)}
      <path className="s-star-top" d="M50 6 L53.5 15 L63 15.5 L55.5 21 L58.5 30 L50 24.5 L41.5 30 L44.5 21 L37 15.5 L46.5 15 Z" fill={`url(#${id}-star)`} style={{ filter: "drop-shadow(0 0 6px #ffd88a)" }} />
      <rect x="18" y="122" width="22" height="18" rx="2" fill="#920110" /><rect x="27" y="122" width="4" height="18" fill="#e0b060" /><rect x="18" y="129" width="22" height="4" fill="#e0b060" />
      <rect x="62" y="126" width="18" height="14" rx="2" fill="#1C543F" /><rect x="69" y="126" width="4" height="14" fill="#e0b060" />
      <rect x="44" y="130" width="14" height="10" rx="2" fill="#e0b060" /><rect x="49" y="130" width="3" height="10" fill="#920110" />
    </svg>
  );
}

/** A snowy (or plain) pine. */
export function Pine({ id, dark = "#173a33", light = "#2c5e4e", snow = true }: P & { dark?: string; light?: string; snow?: boolean }) {
  return (
    <svg className="smooth" viewBox="0 0 40 90" aria-hidden="true">
      <defs><linearGradient id={`${id}-p`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} /></linearGradient></defs>
      <rect x="18" y="74" width="4" height="16" fill="#3a2a22" />
      {[[4, 26, 0], [16, 34, 6], [30, 38, 12], [46, 40, 18]].map(([top, , half], i) => {
        const h = [24, 26, 28, 30][i], hw = [8, 12, 15, 18][i];
        return (
          <g key={i}>
            <path d={`M20 ${top} L${20 - hw} ${top + h} Q20 ${top + h + 4} ${20 + hw} ${top + h} Z`} fill={`url(#${id}-p)`} />
            {snow && <path d={`M20 ${top} L${20 - hw * 0.45} ${top + h * 0.45} Q20 ${top + h * 0.38} ${20 + hw * 0.45} ${top + h * 0.45} Z M${20 - hw} ${top + h} Q${20 - hw * 0.5} ${top + h - 3} 20 ${top + h + 2} Q${20 + hw * 0.5} ${top + h - 3} ${20 + hw} ${top + h} Q20 ${top + h + 4} ${20 - hw} ${top + h} Z`} fill="#eef3ff" />}
            {void half}
          </g>
        );
      })}
    </svg>
  );
}

/** A lamp post with a warm lantern. */
export function LampPost({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 30 100" aria-hidden="true">
      <defs><HaloDef color="#ffc86a" /><linearGradient id={`${id}-l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2c0" /><stop offset="1" stopColor="#ffb44a" /></linearGradient></defs>
      <Halo cx={15} cy={18} r={22} color="#ffc86a" />
      <rect x="13.5" y="26" width="3" height="72" rx="1.5" fill="#2a2a38" />
      <rect x="9" y="94" width="12" height="5" rx="2" fill="#2a2a38" />
      <path d="M8 12 L22 12 L20 26 L10 26 Z" fill={`url(#${id}-l)`} stroke="#2a2a38" strokeWidth="1.6" />
      <path d="M6 12 L15 5 L24 12 Z" fill="#2a2a38" />
      <path d="M7 11 Q15 2 23 11" fill="none" stroke="#fff" strokeWidth="2" opacity=".85" />
    </svg>
  );
}

/** Lit houses far off on the hill: a village at night. */
export function Village() {
  const houses = [[0, 14, 18], [20, 10, 14], [36, 16, 20], [58, 12, 15], [76, 18, 22], [100, 11, 14], [116, 15, 18], [136, 9, 12]] as const;
  return (
    <svg className="smooth" viewBox="0 0 150 40" aria-hidden="true">
      <defs><HaloDef color="#ffb84a" /></defs>
      {houses.map(([x, h, w], i) => (
        <g key={i}>
          <Halo cx={x + w / 2} cy={40 - h / 2} r={w * 0.9} color="#ffb84a" cls="" />
          <path d={`M${x} ${40 - h} L${x + w / 2} ${40 - h - w * 0.4} L${x + w} ${40 - h} L${x + w} 40 L${x} 40 Z`} fill="#3a3a5e" />
          <path d={`M${x - 1} ${40 - h + 0.5} L${x + w / 2} ${40 - h - w * 0.42} L${x + w + 1} ${40 - h + 0.5}`} fill="none" stroke="#e8ecff" strokeWidth="1.6" />
          <rect x={x + w * 0.25} y={40 - h * 0.65} width={w * 0.2} height={h * 0.25} fill="#ffcf6a" />
          <rect x={x + w * 0.58} y={40 - h * 0.65} width={w * 0.2} height={h * 0.25} fill="#ffcf6a" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Scary ---------- */

/** The haunted house on the hill, two windows lit. */
export function HauntedHouse({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 140 120" aria-hidden="true">
      <defs><HaloDef color="#ffc34a" /><linearGradient id={`${id}-h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1c44" /><stop offset="1" stopColor="#140c26" /></linearGradient></defs>
      <Halo cx={52} cy={74} r={34} color="#ffc34a" />
      <Halo cx={104} cy={44} r={20} color="#ffc34a" />
      <path d="M20 120 L20 62 L14 62 L46 30 L78 62 L72 62 L72 120 Z M72 120 L72 70 L118 70 L118 120 Z M92 70 L92 34 L88 34 L104 6 L120 34 L116 34 L116 70 Z" fill={`url(#${id}-h)`} />
      <path d="M14 62 L46 30 L78 62 M88 34 L104 6 L120 34" fill="none" stroke="#6a4a9e" strokeWidth="1.4" opacity=".8" />
      <g className="s-flicker" fill="#ffcf6a">
        <path d="M42 66 L54 66 L54 82 L42 82 Z" /><path d="M99 36 Q104 30 109 36 L109 50 L99 50 Z" /><rect x="80" y="84" width="10" height="12" />
      </g>
      <g stroke="#140c26" strokeWidth="1.6"><line x1="48" x2="48" y1="66" y2="82" /><line x1="42" x2="54" y1="74" y2="74" /></g>
      <path d="M36 120 L36 100 Q44 92 52 100 L52 120 Z" fill="#0b0618" />
      <path d="M44 24 L48 10 L52 24" fill="#140c26" />
    </svg>
  );
}

/** A bare, twisted tree, black against the moonlit sky. */
export function DeadTree({ id, color = "#120a1e" }: P & { color?: string }) {
  void id;
  return (
    <svg className="smooth" viewBox="0 0 100 130" aria-hidden="true">
      <path d="M46 130 Q48 100 44 84 Q38 66 22 56 Q12 50 6 38 M44 84 Q50 64 64 54 Q78 44 86 26 M64 54 Q74 56 88 52 M30 60 Q26 46 30 30 Q32 20 26 10 M58 98 Q70 92 80 80 M44 84 Q46 70 46 56 Q46 40 54 28 Q58 22 56 12"
        fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
      <path d="M40 130 L46 96 L54 96 L58 130 Z" fill={color} />
      <path d="M6 38 Q2 32 4 26 M86 26 Q90 20 88 14 M26 10 Q22 6 24 2 M88 52 Q94 50 96 46" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** A crow perched (or flying, with `fly`). */
export function Crow({ fly }: { fly?: boolean }) {
  return fly ? (
    <svg className="smooth" viewBox="0 0 40 20" aria-hidden="true">
      <g fill="#120c1c"><path className="s-wing" d="M20 12 Q10 0 0 4 Q10 6 16 14 Z M20 12 Q30 0 40 4 Q30 6 24 14 Z" /><ellipse cx="20" cy="13" rx="6" ry="3.5" /><circle cx="26" cy="11" r="2.5" /><path d="M28 11 L32 12 L28 13 Z" fill="#3a3040" /></g>
    </svg>
  ) : (
    <svg className="smooth" viewBox="0 0 30 26" aria-hidden="true">
      <g fill="#120c1c"><path d="M4 18 Q2 10 10 8 Q18 6 22 10 L18 20 Z" /><circle cx="21" cy="8" r="4.5" /><path d="M25 7 L30 8.5 L25 10 Z" fill="#3a3040" /><path d="M4 18 L0 24 L8 20 Z" /><path d="M12 20 L11 26 M16 20 L16 26" stroke="#120c1c" strokeWidth="1.4" /></g>
      <circle cx="22" cy="7" r="1" fill="#c8ff5a" />
    </svg>
  );
}

/** A gravestone, rounded, lit along its edge by the moon. */
export function Grave({ id, cross }: P & { cross?: boolean }) {
  return (
    <svg className="smooth" viewBox="0 0 30 36" aria-hidden="true">
      <defs><linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a80a8" /><stop offset="1" stopColor="#3e3658" /></linearGradient></defs>
      {cross ? (
        <path d="M12 2 L18 2 L18 10 L26 10 L26 16 L18 16 L18 34 L12 34 L12 16 L4 16 L4 10 L12 10 Z" fill={`url(#${id}-g)`} />
      ) : (
        <>
          <path d="M4 34 L4 12 Q4 2 15 2 Q26 2 26 12 L26 34 Z" fill={`url(#${id}-g)`} />
          <path d="M9 14 L21 14 M9 19 L21 19" stroke="#2e2846" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="15" cy="35" rx="14" ry="2" fill="#0e0c1c" opacity=".6" />
    </svg>
  );
}

/** Three candles with flickering flames and a warm glow. */
export function Candles({ id }: P) {
  const c = [[8, 20, 22], [20, 12, 30], [32, 22, 20]] as const;
  return (
    <svg className="smooth" viewBox="0 0 40 44" aria-hidden="true">
      <defs><HaloDef color="#ffc04a" /><linearGradient id={`${id}-w`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff6e0" /><stop offset="1" stopColor="#d8c8a8" /></linearGradient></defs>
      <Halo cx={20} cy={14} r={24} color="#ffc04a" />
      {c.map(([x, top, h], i) => (
        <g key={i}>
          <rect x={x - 3.5} y={top} width="7" height={h} rx="2" fill={`url(#${id}-w)`} />
          <path className="s-flame" d={`M${x} ${top - 9} Q${x + 3.5} ${top - 3} ${x} ${top - 0.5} Q${x - 3.5} ${top - 3} ${x} ${top - 9} Z`} fill="#ffcf4a" style={{ filter: "drop-shadow(0 0 3px #ffb02e)" }} />
        </g>
      ))}
      <ellipse cx="20" cy="42" rx="18" ry="2" fill="#000" opacity=".4" />
    </svg>
  );
}

/** A bat, wings beating. */
export function Bat() {
  return (
    <svg className="smooth" viewBox="0 0 40 18" aria-hidden="true">
      <g fill="#0e0818"><path className="s-wing" d="M20 9 Q12 0 2 3 Q6 6 4 10 Q10 8 14 12 Z M20 9 Q28 0 38 3 Q34 6 36 10 Q30 8 26 12 Z" /><ellipse cx="20" cy="10" rx="4" ry="4.5" /><path d="M17 6 L18 3 L19.5 6 M20.5 6 L22 3 L23 6" /></g>
    </svg>
  );
}

/* ---------- Sakura ---------- */

/** A cherry tree in full bloom. */
export function CherryTree({ id, tone = "pink" }: P & { tone?: "pink" | "deep" }) {
  const [a, b, c] = tone === "pink" ? ["#ffd9e6", "#ffb3cc", "#f08ab0"] : ["#ffc4d8", "#f78fb6", "#d8628f"];
  const blobs: [number, number, number][] = [[40, 46, 22], [64, 34, 26], [92, 30, 28], [118, 40, 24], [136, 56, 18], [26, 62, 16], [58, 58, 22], [90, 56, 26], [118, 64, 18], [76, 18, 16]];
  return (
    <svg className="smooth" viewBox="0 0 160 140" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-b`} cx="40%" cy="30%" r="80%"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7a4a4a" /><stop offset="1" stopColor="#4a2a2e" /></linearGradient>
      </defs>
      <path d="M74 140 Q78 112 72 96 Q64 80 44 70 M72 96 Q86 80 108 70 M76 112 Q92 100 110 96 M70 96 Q72 74 80 56" fill="none" stroke={`url(#${id}-t)`} strokeWidth="7" strokeLinecap="round" />
      <path d="M66 140 L72 108 L82 108 L86 140 Z" fill={`url(#${id}-t)`} />
      <g fill={`url(#${id}-b)`}>{blobs.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
      <g fill="#fff4f8" opacity=".75">{blobs.slice(0, 6).map(([x, y, r], i) => <circle key={i} cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.22} />)}</g>
      <g fill={c} opacity=".85"><circle cx="40" cy="96" r="2" /><circle cx="112" cy="104" r="2.2" /><circle cx="94" cy="120" r="1.8" /><circle cx="56" cy="122" r="1.6" /></g>
    </svg>
  );
}

/** A red torii gate. */
export function Torii({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 120 100" aria-hidden="true">
      <defs><linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ef4a44" /><stop offset="1" stopColor="#b8222a" /></linearGradient></defs>
      <path d="M2 12 Q60 2 118 12 L116 20 Q60 12 4 20 Z" fill="#2a1a1a" />
      <path d="M8 20 Q60 14 112 20 L110 28 L10 28 Z" fill={`url(#${id}-r)`} />
      <rect x="14" y="38" width="92" height="7" rx="1" fill={`url(#${id}-r)`} />
      <rect x="56" y="28" width="8" height="10" fill={`url(#${id}-r)`} />
      <path d="M24 28 L32 28 L34 96 L22 96 Z M88 28 L96 28 L98 96 L86 96 Z" fill={`url(#${id}-r)`} />
      <rect x="20" y="92" width="16" height="6" rx="1" fill="#2a1a1a" /><rect x="84" y="92" width="16" height="6" rx="1" fill="#2a1a1a" />
    </svg>
  );
}

/** A stone lantern by the path. */
export function StoneLantern({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 30 50" aria-hidden="true">
      <defs><linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c9c4cf" /><stop offset="1" stopColor="#8a8494" /></linearGradient></defs>
      <path d="M2 14 Q15 4 28 14 L26 17 L4 17 Z" fill={`url(#${id}-s)`} />
      <rect x="7" y="17" width="16" height="12" fill={`url(#${id}-s)`} /><rect x="11" y="20" width="8" height="6" fill="#ffe6a8" />
      <rect x="5" y="29" width="20" height="4" fill={`url(#${id}-s)`} /><rect x="11" y="33" width="8" height="12" fill={`url(#${id}-s)`} />
      <rect x="6" y="45" width="18" height="5" rx="1" fill={`url(#${id}-s)`} />
    </svg>
  );
}

/* ---------- Autumn ---------- */

/** A round tree in autumn colours. */
export function RoundTree({ id, hue = "orange" }: P & { hue?: "orange" | "red" | "gold" }) {
  const c = { orange: ["#ffc46a", "#f28a2a", "#c25a1a"], red: ["#ff9a6a", "#e0482a", "#9e2a1a"], gold: ["#fff0a0", "#f2c23a", "#c98a1a"] }[hue];
  return (
    <svg className="smooth" viewBox="0 0 100 120" aria-hidden="true">
      <defs><radialGradient id={`${id}-c`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor={c[0]} /><stop offset=".55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient></defs>
      <path d="M46 120 L48 70 Q40 60 32 58 M48 76 Q58 64 66 62" fill="none" stroke="#5a3a24" strokeWidth="6" strokeLinecap="round" />
      <g fill={`url(#${id}-c)`}><circle cx="50" cy="44" r="32" /><circle cx="26" cy="56" r="20" /><circle cx="74" cy="56" r="21" /><circle cx="50" cy="66" r="20" /></g>
      <ellipse cx="50" cy="119" rx="24" ry="3" fill="#6a3a12" opacity=".3" />
    </svg>
  );
}

/** A red barn. */
export function Barn({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 100 80" aria-hidden="true">
      <defs><linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d24a32" /><stop offset="1" stopColor="#9e2e22" /></linearGradient></defs>
      <path d="M10 34 L50 8 L90 34 L90 80 L10 80 Z" fill={`url(#${id}-b)`} />
      <path d="M4 36 L50 4 L96 36" fill="none" stroke="#5a2a1e" strokeWidth="6" strokeLinejoin="round" />
      <rect x="36" y="46" width="28" height="34" fill="#fff3de" /><rect x="39" y="49" width="22" height="31" fill="#8a2a1e" />
      <path d="M39 49 L61 80 M61 49 L39 80" stroke="#fff3de" strokeWidth="2.5" />
      <rect x="44" y="24" width="12" height="10" fill="#fff3de" /><rect x="46" y="26" width="8" height="6" fill="#ffd27a" />
    </svg>
  );
}

/** A round hay bale. */
export function HayBale({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 50 34" aria-hidden="true">
      <defs><linearGradient id={`${id}-h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8d270" /><stop offset="1" stopColor="#c9952e" /></linearGradient></defs>
      <rect x="2" y="4" width="34" height="28" rx="6" fill={`url(#${id}-h)`} />
      <ellipse cx="36" cy="18" rx="12" ry="14" fill="#e8b850" /><ellipse cx="36" cy="18" rx="7" ry="8.5" fill="none" stroke="#b9852a" strokeWidth="1.5" /><ellipse cx="36" cy="18" rx="2.5" ry="3" fill="none" stroke="#b9852a" strokeWidth="1.2" />
    </svg>
  );
}

/** A stretch of wooden fence. */
export function Fence({ id, color = "#8a5a36" }: P & { color?: string }) {
  void id;
  return (
    <svg className="smooth" viewBox="0 0 120 30" aria-hidden="true">
      <g fill={color}>{[4, 34, 64, 94].map((x) => <rect key={x} x={x} y="2" width="6" height="28" rx="2" />)}</g>
      <rect x="0" y="8" width="120" height="4" rx="2" fill={color} /><rect x="0" y="18" width="120" height="4" rx="2" fill={color} />
    </svg>
  );
}

/* ---------- Panda ---------- */

/** A clump of bamboo. */
export function Bamboo({ id, tone = "near" }: P & { tone?: "near" | "far" }) {
  const [hi, mid, lo, leaf] = tone === "near" ? ["#9ad86a", "#5aa848", "#3a7a34", "#4e9a3e"] : ["#a8d8a0", "#78b48a", "#5a9474", "#6aa88a"];
  const stalks = [[10, 0, 4.5], [24, 12, 5], [38, 4, 4], [50, 20, 4.5]] as const;
  return (
    <svg className="smooth" viewBox="0 0 60 260" aria-hidden="true">
      <defs><linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={hi} /><stop offset=".5" stopColor={mid} /><stop offset="1" stopColor={lo} /></linearGradient></defs>
      {stalks.map(([x, top, w], i) => (
        <g key={i}>
          <rect x={x} y={top} width={w} height={260 - top} rx={w / 2} fill={`url(#${id}-s)`} />
          {Array.from({ length: 6 }, (_, k) => top + 30 + k * 38).map((y) => <rect key={y} x={x - 0.6} y={y} width={w + 1.2} height="2.4" rx="1.2" fill={lo} />)}
        </g>
      ))}
      <g fill={leaf}>
        {[[14, 60, -30], [28, 96, 25], [42, 40, -20], [54, 120, 30], [12, 150, -35], [40, 180, 20], [26, 30, 30], [52, 70, -25]].map(([x, y, rot], i) => (
          <ellipse key={i} cx={x} cy={y} rx="11" ry="2.6" transform={`rotate(${rot} ${x} ${y})`} />
        ))}
      </g>
    </svg>
  );
}

/** A red paper lantern, glowing. */
export function Lantern({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 30 46" aria-hidden="true">
      <defs><HaloDef color="#ff9a4a" /><radialGradient id={`${id}-l`} cx="40%" cy="40%"><stop offset="0" stopColor="#ff8a5a" /><stop offset="1" stopColor="#c8302a" /></radialGradient></defs>
      <Halo cx={15} cy={24} r={20} color="#ff9a4a" />
      <line x1="15" y1="0" x2="15" y2="8" stroke="#2a1a14" strokeWidth="1.2" />
      <rect x="10" y="8" width="10" height="4" rx="1" fill="#e0a84e" />
      <ellipse cx="15" cy="24" rx="12" ry="12" fill={`url(#${id}-l)`} />
      <path d="M8 16 Q15 24 8 32 M22 16 Q15 24 22 32 M15 12 L15 36" fill="none" stroke="#9a1e1a" strokeWidth=".8" opacity=".6" />
      <rect x="10" y="35" width="10" height="4" rx="1" fill="#e0a84e" />
      <path d="M13 39 L13 46 M15 39 L15 46 M17 39 L17 46" stroke="#e0a84e" strokeWidth="1" />
    </svg>
  );
}

/** A small pavilion with a curved red roof. */
export function Pavilion({ id }: P) {
  return (
    <svg className="smooth" viewBox="0 0 100 80" aria-hidden="true">
      <defs><linearGradient id={`${id}-r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2e3a3a" /><stop offset="1" stopColor="#1e2828" /></linearGradient></defs>
      <path d="M2 30 Q20 30 30 18 L70 18 Q80 30 98 30 Q90 36 78 34 L22 34 Q10 36 2 30 Z" fill={`url(#${id}-r)`} />
      <path d="M40 18 L50 6 L60 18 Z" fill="#2e3a3a" /><circle cx="50" cy="5" r="2.5" fill="#e0a84e" />
      <rect x="24" y="34" width="52" height="5" fill="#c8302a" />
      <rect x="27" y="39" width="5" height="34" fill="#c8302a" /><rect x="68" y="39" width="5" height="34" fill="#c8302a" /><rect x="47" y="39" width="5" height="34" fill="#b02824" opacity=".7" />
      <rect x="18" y="72" width="64" height="8" rx="1" fill="#8a8a84" />
    </svg>
  );
}
