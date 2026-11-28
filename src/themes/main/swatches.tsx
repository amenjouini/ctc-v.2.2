/* ============================================================
   The main pack's postcards for the theme picker: each theme's place
   in miniature, drawn like its scene (gradient sky, glowing light,
   soft shapes). 48x48, shown with rounded corners.
   ============================================================ */

function Sky({ id, top, bottom }: { id: string; top: string; bottom: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
      </defs>
      <rect width="48" height="48" fill={`url(#${id})`} />
    </>
  );
}

function Glow({ id, cx, cy, r, color }: { id: string; cx: number; cy: number; r: number; color: string }) {
  return (
    <>
      <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity=".7" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient></defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </>
  );
}

export const MAIN_SWATCH = {
  christmas: (
    <svg className="smooth" viewBox="0 0 48 48">
      <Sky id="sw-x-sky" top="#0e1636" bottom="#4a4f90" />
      {[[6, 6], [14, 12], [22, 5], [30, 10], [40, 18], [8, 18], [26, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".7" fill="#fff" />)}
      <Glow id="sw-x-moon" cx={37} cy={9} r={9} color="#ffd88a" />
      <path d="M39.5 4.5 A5 5 0 1 0 41 13 A4 4 0 1 1 39.5 4.5 Z" fill="#ffe6a8" />
      <path d="M0 30 Q12 24 24 28 Q36 24 48 29 L48 48 L0 48 Z" fill="#dfe6fb" />
      <path d="M0 36 Q14 31 26 35 Q38 31 48 35 L48 48 L0 48 Z" fill="#f4f7ff" />
      <Glow id="sw-x-tree" cx={33} cy={28} r={11} color="#ffcf7a" />
      <path d="M33 14 L40 34 Q33 36 26 34 Z" fill="#1C543F" />
      <path d="M33 14 L37 24 Q33 25 29 24 Z" fill="#2a7356" />
      <circle cx="33" cy="13.6" r="1.6" fill="#ffd86a" />
      {[[31, 22], [35, 26], [30, 30], [36, 31]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.1" fill="#d0343c" />)}
      {[[34, 20], [32, 27], [37, 29], [29, 33]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".7" fill="#ffe08a" />)}
      <rect x="6" y="28" width="12" height="9" fill="#7a4a30" />
      <path d="M4 29 L12 22 L20 29 Z" fill="#f4f7ff" />
      <rect x="8.5" y="31" width="3" height="3" fill="#ffc25a" /><rect x="13" y="31" width="3" height="3" fill="#ffc25a" />
    </svg>
  ),
  scary: (
    <svg className="smooth" viewBox="0 0 48 48">
      <Sky id="sw-s-sky" top="#0c0822" bottom="#7a3462" />
      <Glow id="sw-s-moon" cx={30} cy={15} r={16} color="#e8e2b8" />
      <circle cx="30" cy="15" r="9" fill="#f6f2d6" />
      <circle cx="27" cy="13" r="1.8" fill="#dcd6b0" /><circle cx="33" cy="18" r="2.2" fill="#dcd6b0" />
      <path d="M0 34 Q14 26 26 31 Q38 27 48 32 L48 48 L0 48 Z" fill="#1c1430" />
      <path d="M6 32 L6 22 L4 22 L11 15 L18 22 L16 22 L16 31 Z" fill="#120a20" />
      <rect x="9" y="24" width="3" height="3.4" fill="#ffcf6a" />
      <path d="M38 34 Q39 26 37 20 M38 26 Q42 22 44 18 M37.5 22 Q34 19 33 15" stroke="#0e0818" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M0 40 Q16 36 30 39 Q40 36 48 38 L48 48 L0 48 Z" fill="#0e0c1a" />
      <path d="M20 40 L20 35 Q22 33 24 35 L24 40 Z" fill="#6a6290" />
      <Glow id="sw-s-candle" cx={31} cy={39} r={6} color="#ffc04a" />
      <rect x="30" y="38" width="1.6" height="4" fill="#f2ead2" /><rect x="32.4" y="39" width="1.6" height="3" fill="#f2ead2" />
      <circle cx="30.8" cy="37.4" r=".8" fill="#ffcf4a" /><circle cx="33.2" cy="38.4" r=".8" fill="#ffcf4a" />
      <path d="M8 9 Q10 7.5 12 9 Q14 7.5 16 9 Q14 8.6 12 10 Q10 8.6 8 9 Z" fill="#0e0818" />
    </svg>
  ),
  sakura: (
    <svg className="smooth" viewBox="0 0 48 48">
      <Sky id="sw-k-sky" top="#7fb4ea" bottom="#ffe0e8" />
      <ellipse cx="34" cy="10" rx="8" ry="3.4" fill="#fff" opacity=".9" />
      <path d="M8 34 L22 15 Q24 13 26 15 L40 34 Z" fill="#aebde8" />
      <path d="M19.5 18.4 L22 15 Q24 13 26 15 L28.5 18.4 L26 20 L24 18.6 L22 20 Z" fill="#fff" />
      <path d="M0 36 Q14 30 26 34 Q38 30 48 34 L48 48 L0 48 Z" fill="#8ed072" />
      <ellipse cx="25" cy="39" rx="9" ry="2.4" fill="#a6cdee" />
      <path d="M8 44 L9 34 M9 36 L13 31" stroke="#6a4040" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {[[6, 27, 6], [12, 24, 6], [16, 29, 5], [5, 33, 4], [11, 31, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? "#ffb3cc" : "#ff9cbe"} />)}
      <circle cx="9" cy="24" r="2" fill="#ffd9e6" />
      <path d="M33 26 Q38.5 24.4 44 26 L43.6 27.6 L33.4 27.6 Z" fill="#2a1a1a" />
      <rect x="34" y="27.6" width="9" height="1.6" fill="#e2363c" /><rect x="34.4" y="30" width="8.2" height="1.2" fill="#e2363c" />
      <rect x="35" y="29" width="1.4" height="10" fill="#e2363c" /><rect x="40.6" y="29" width="1.4" height="10" fill="#e2363c" />
      {[[22, 10], [28, 24], [44, 16], [18, 22]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx=".9" ry=".6" fill="#ffb8d0" />)}
    </svg>
  ),
  autumn: (
    <svg className="smooth" viewBox="0 0 48 48">
      <Sky id="sw-a-sky" top="#ea8c5a" bottom="#ffe4b0" />
      <Glow id="sw-a-sun" cx={33} cy={18} r={14} color="#fff0c0" />
      <circle cx="33" cy="18" r="6" fill="#fff8e0" />
      <path d="M0 30 Q12 24 24 28 Q36 23 48 27 L48 48 L0 48 Z" fill="#e2a05a" />
      <path d="M0 35 Q14 30 26 33 Q38 29 48 33 L48 48 L0 48 Z" fill="#f2b24a" />
      <path d="M28 27 L33 23 L38 27 L38 33 L28 33 Z" fill="#d24a32" />
      <rect x="31" y="28.6" width="4" height="4.4" fill="#fff3de" />
      <path d="M31 28.6 L35 33 M35 28.6 L31 33" stroke="#9e2e22" strokeWidth=".7" />
      <rect x="9.2" y="30" width="1.6" height="8" fill="#5a3a24" />
      <circle cx="10" cy="26" r="6" fill="#f28a2a" /><circle cx="7" cy="28" r="3.6" fill="#f2a24a" />
      <rect x="18.4" y="31" width="1.4" height="6" fill="#5a3a24" />
      <circle cx="19" cy="28.6" r="4.4" fill="#e0482a" />
      <path d="M0 41 Q16 38 30 40 Q40 38 48 40 L48 48 L0 48 Z" fill="#d9952e" />
      <rect x="38" y="37" width="6" height="4" rx="2" fill="#f2c86a" />
      {[[22, 14], [14, 10], [42, 30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="1" ry=".6" fill="#e8742a" transform={`rotate(30 ${x} ${y})`} />)}
    </svg>
  ),
  panda: (
    <svg className="smooth" viewBox="0 0 48 48">
      <Sky id="sw-p-sky" top="#8ccab8" bottom="#fff2d8" />
      <Glow id="sw-p-sun" cx={16} cy={12} r={12} color="#fffbe0" />
      <circle cx="16" cy="12" r="5" fill="#fffdf0" />
      <path d="M2 34 Q4 18 10 18 Q15 18 16 34 Z M14 34 Q17 12 24 12 Q30 12 31 34 Z M28 34 Q31 20 36 20 Q41 20 44 34 Z" fill="#a8cebc" />
      <rect x="0" y="28" width="48" height="8" fill="#eef6ee" opacity=".7" />
      <path d="M0 38 Q14 33 26 36 Q38 33 48 37 L48 48 L0 48 Z" fill="#7ec46a" />
      <path d="M20 33 Q24 29 28 33 Z" fill="#2e3a3a" /><rect x="21" y="33" width="1.2" height="4" fill="#c8302a" /><rect x="25.8" y="33" width="1.2" height="4" fill="#c8302a" />
      {[3, 7, 41, 45].map((x, i) => (
        <g key={i}>
          <rect x={x} y={i % 2 ? 10 : 6} width="2" height="42" rx="1" fill={i % 2 ? "#5aa848" : "#4e9a3e"} />
          <rect x={x - 0.3} y={24} width="2.6" height=".8" fill="#2e5a2a" />
          <ellipse cx={x + (i < 2 ? 4 : -3)} cy={i % 2 ? 16 : 12} rx="4" ry="1" fill="#7ac85a" transform={`rotate(${i < 2 ? -25 : 25} ${x} 14)`} />
        </g>
      ))}
      <Glow id="sw-p-lantern" cx={34} cy={14} r={6} color="#ff9a4a" />
      <line x1="34" y1="6" x2="34" y2="10" stroke="#2a1a14" strokeWidth=".5" />
      <ellipse cx="34" cy="14" rx="3.4" ry="4" fill="#d83a2a" />
      <rect x="32.4" y="9.6" width="3.2" height="1" fill="#e0a84e" /><rect x="32.4" y="17.6" width="3.2" height="1" fill="#e0a84e" />
    </svg>
  ),
};
