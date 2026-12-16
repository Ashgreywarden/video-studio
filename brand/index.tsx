// Channel art for 2-Minute Wins.
// npx remotion still brand/index.tsx Avatar brand/avatar.png   (or Banner brand/banner.png)
import { AbsoluteFill, registerRoot, Still } from "remotion";

const INK = "#10181c";
const FONT = "Arial Black, Arial, Helvetica, sans-serif";

const Watch: React.FC<{ size: number; left: number; top: number }> = ({ size, left, top }) => (
  <svg viewBox="0 0 900 900" style={{ position: "absolute", left, top, width: size, height: size }}>
    <rect x={400} y={30} width={100} height={90} rx={20} fill={INK} />
    <circle cx={450} cy={480} r={380} fill={INK} />
    <circle cx={450} cy={480} r={310} fill="#fff4df" />
    <circle cx={450} cy={480} r={310} fill="none" stroke="#ff4b33" strokeWidth={60} strokeDasharray="1460 1948" transform="rotate(-90 450 480)" />
    <path d="M315 490 L415 590 L595 385" fill="none" stroke="#1fa971" strokeWidth={76} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Avatar: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#ffc94d" }}>
    <Watch size={580} left={110} top={95} />
  </AbsoluteFill>
);

const CARDS: [string, string, number, number, number][] = [
  ["Reply to Sam", "#ffc94d", 180, 130, -6],
  ["Wash cup", "#ff7a59", 820, 90, 4],
  ["Pay bill", "#7ad7c4", 1440, 150, -4],
  ["Book dentist", "#ffffff", 240, 910, 5],
  ["Water plants", "#ffc94d", 850, 960, -3],
  ["Fix lamp", "#ff7a59", 1420, 900, 6],
];

const Banner: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2f5bff", fontFamily: FONT }}>
    {CARDS.map(([text, color, left, top, tilt]) => (
      <div key={text} style={{ position: "absolute", left, top, width: 420, height: 84, borderRadius: 20, backgroundColor: color, color: INK, display: "flex", alignItems: "center", gap: 20, paddingLeft: 24, boxSizing: "border-box", fontSize: 34, rotate: `${tilt}deg` }}>
        <div style={{ width: 34, height: 34, border: `6px solid ${INK}`, borderRadius: 10, boxSizing: "border-box" }} />
        {text}
      </div>
    ))}
    <Watch size={290} left={440} top={425} />
    <div style={{ position: "absolute", left: 770, top: 462, color: "#fff", whiteSpace: "nowrap" }}>
      <div style={{ fontSize: 100, lineHeight: 1, letterSpacing: -4 }}>2-Minute Wins</div>
      <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 42, marginTop: 26, color: "#ffc94d" }}>Tiny habits. One new win every week.</div>
    </div>
  </AbsoluteFill>
);

registerRoot(() => (
  <>
    <Still id="Avatar" component={Avatar} width={800} height={800} />
    <Still id="Banner" component={Banner} width={2048} height={1152} />
  </>
));
