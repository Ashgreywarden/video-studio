import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import captions from "./short-captions.json";
import { WordCaptions } from "./WordCaptions";

const FPS = 30;
const at = (ms: number) => Math.round((ms / 1000) * FPS);
const TOTAL = at(captions[captions.length - 1].endMs + 1100);
const FONT = "Arial Black, Arial, Helvetica, sans-serif";
const INK = "#10181c";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const usePop = (delay = 0, damping = 11) =>
  spring({ frame: useCurrentFrame() - delay, fps: FPS, config: { damping, stiffness: 170 } });

const Big: React.FC<{ children: string; delay?: number; size?: number; color?: string; top: number; tilt?: number }> = ({
  children, delay = 0, size = 220, color = INK, top, tilt = 0,
}) => {
  const p = usePop(delay);
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color, letterSpacing: -6, opacity: Math.min(1, p * 2), scale: String(interpolate(p, [0, 1], [2.4, 1])), rotate: `${tilt * p}deg` }}>
      {children}
    </div>
  );
};

const NotLazy: React.FC = () => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [16, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <Big top={420} size={190}>YOU'RE</Big>
      <Big top={640} size={230} color="#fff" delay={5}>NOT</Big>
      <Big top={900} size={260} delay={11} tilt={-4}>LAZY</Big>
      <div style={{ position: "absolute", top: 1015, left: 170, height: 34, width: 740 * strike, backgroundColor: "#ff4b33", rotate: "-5deg", borderRadius: 17 }} />
    </>
  );
};

const TASKS = ["Reply to Sam", "Wash cup", "Pay bill", "Book dentist", "Water plants", "Send invoice", "Fix lamp", "Call mum"];
const COLORS = ["#ffc94d", "#ff7a59", "#7ad7c4", "#ffffff"];

const Card: React.FC<{ i: number; leaving?: boolean }> = ({ i, leaving }) => {
  const f = useCurrentFrame();
  const drop = spring({ frame: f - i * 10, fps: FPS, config: { damping: 13, stiffness: 120 } });
  const out = leaving ? interpolate(f, [(7 - i) * 3, (7 - i) * 3 + 14], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
  const y = 1150 - i * 122;
  const tilt = [-5, 4, -3, 6, -6, 3, -4, 5][i];
  const dir = i % 2 ? 1 : -1;
  return (
    <div style={{ position: "absolute", left: 190 + [0, 40, -30, 20, -10, 45, -35, 10][i], top: leaving ? y : interpolate(drop, [0, 1], [-300, y]), width: 700, height: 130, borderRadius: 28, backgroundColor: COLORS[i % 4], boxShadow: "0 12px 30px rgba(0,0,0,0.25)", display: "flex", alignItems: "center", gap: 30, paddingLeft: 36, boxSizing: "border-box", fontFamily: FONT, fontSize: 56, color: INK, rotate: `${tilt + out * dir * 60}deg`, translate: `${out * dir * 1200}px ${-out * 300}px` }}>
      <div style={{ width: 56, height: 56, borderRadius: 14, border: `8px solid ${INK}`, boxSizing: "border-box", backgroundColor: leaving ? INK : "transparent" }} />
      {TASKS[i]}
    </div>
  );
};
const Pile: React.FC<{ leaving?: boolean }> = ({ leaving }) => <>{TASKS.map((t, i) => <Card key={t} i={i} leaving={leaving} />)}</>;

const Clock: React.FC<{ spin: boolean }> = ({ spin }) => {
  const f = useCurrentFrame();
  const p = usePop(0, 10);
  const left = spin ? interpolate(f, [0, 75], [1, 0], clamp) : 1;
  const C = 2 * Math.PI * 330;
  const shake = spin ? Math.sin(f * 1.6) * interpolate(f, [40, 75], [0, 7], clamp) : 0;
  const s = Math.ceil(left * 120);
  return (
    <svg viewBox="0 0 900 900" width={900} height={900} style={{ position: "absolute", left: 90, top: 330, scale: String(spin ? 1 : p), rotate: `${spin ? shake : (1 - p) * -180}deg` }}>
      <rect x={400} y={10} width={100} height={90} rx={20} fill={INK} />
      <circle cx={450} cy={470} r={400} fill={INK} />
      <circle cx={450} cy={470} r={330} fill="#fff4df" />
      <circle cx={450} cy={470} r={330} fill="none" stroke="#ff4b33" strokeWidth={60} strokeDasharray={C} strokeDashoffset={C * (1 - left)} transform="rotate(-90 450 470)" />
      <text x={450} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={200} fill={INK}>{`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}</text>
    </svg>
  );
};

const Bubble: React.FC<{ delay: number; mine?: boolean; top: number; children: string }> = ({ delay, mine, top, children }) => {
  const p = usePop(delay);
  return (
    <div style={{ position: "absolute", top, [mine ? "right" : "left"]: 90, maxWidth: 780, padding: "44px 56px", borderRadius: 64, [mine ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 10, backgroundColor: mine ? "#ffc94d" : "#fff", color: INK, fontFamily: FONT, fontSize: 76, scale: String(p), transformOrigin: mine ? "100% 100%" : "0% 100%" }}>
      {children}
    </div>
  );
};

const Cup: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop();
  const clean = interpolate(f, [8, 26], [0, 1], clamp);
  return (
    <svg viewBox="0 0 1080 1100" width={1080} height={1100} style={{ position: "absolute", top: 260, scale: String(p), rotate: `${Math.sin(f / 2.5) * 6}deg` }}>
      <path d="M740 430 q190 0 190 150 t-210 160" fill="none" stroke="#fff" strokeWidth={60} />
      <path d="M270 340 H760 L715 850 Q705 910 640 910 H390 Q325 910 315 850 Z" fill="#fff" />
      <g fill="#8a5a3c" opacity={1 - clean}><circle cx={420} cy={520} r={50} /><circle cx={590} cy={690} r={66} /><circle cx={450} cy={780} r={34} /></g>
      {Array.from({ length: 14 }, (_, i) => {
        const t = (f * 1.4 + i * 9) % 60;
        return <circle key={i} cx={220 + ((i * 167) % 640)} cy={900 - t * 13} r={18 + (i % 4) * 14} fill="rgba(255,255,255,0.35)" stroke="#fff" strokeWidth={6} opacity={interpolate(t, [0, 8, 50, 60], [0, 1, 1, 0])} />;
      })}
      {[[300, 260], [800, 300], [520, 210]].map(([x, y], i) => (
        <path key={x} d="M0 -70 L16 -16 L70 0 L16 16 L0 70 L-16 16 L-70 0 L-16 -16 Z" fill="#ffc94d" transform={`translate(${x} ${y}) scale(${interpolate(f, [22 + i * 3, 30 + i * 3], [0, 1.2], clamp)}) rotate(${f * 4})`} />
      ))}
    </svg>
  );
};

const Check: React.FC<{ start: number; color: string; width?: number }> = ({ start, color, width = 46 }) => {
  const f = useCurrentFrame();
  return <path d="M-90 5 L-25 70 L95 -65" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={300} strokeDashoffset={interpolate(f, [start, start + 9], [300, 0], clamp)} />;
};

const Calendar: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop();
  const mark = interpolate(f, [12, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <svg viewBox="0 0 900 900" width={900} height={900} style={{ position: "absolute", left: 90, top: 340, scale: String(p), rotate: `${(1 - p) * 25 - 3}deg` }}>
      <rect x={50} y={80} width={800} height={780} rx={60} fill="#fff" />
      <path d="M50 270 V140 Q50 80 110 80 H790 Q850 80 850 140 V270 Z" fill="#ff4b33" />
      <rect x={220} y={20} width={50} height={130} rx={25} fill={INK} /><rect x={630} y={20} width={50} height={130} rx={25} fill={INK} />
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={110 + (i % 5) * 142} y={320 + Math.floor(i / 5) * 130} width={112} height={100} rx={20} fill="#e6e2d8" />)}
      <g transform={`translate(592 500) scale(${mark * 1.15})`}><circle r={150} fill="#1fa971" /><Check start={16} color="#fff" /></g>
    </svg>
  );
};

const Calm: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(0, 18);
  return (
    <svg viewBox="0 0 1080 1300" width={1080} height={1300} style={{ position: "absolute", top: 120 }}>
      {[0, 1, 2, 3].map((i) => {
        const t = (f / 45 + i / 4) % 1;
        return <circle key={i} cx={540} cy={680} r={240 + t * 560} fill="none" stroke="#fff" strokeWidth={10} opacity={(1 - t) * 0.6} />;
      })}
      <g transform={`translate(540 ${680 + Math.sin(f / 9) * 18}) scale(${p})`}>
        <circle r={260} fill="#ffc94d" />
        <path d="M-150 -30 q45 50 90 0 M60 -30 q45 50 90 0" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
        <path d="M-80 85 q80 80 160 0" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      </g>
    </svg>
  );
};

const Question: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(0, 8);
  return (
    <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: FONT, fontSize: 1000, lineHeight: 1, color: INK, scale: String(p * (1 + Math.sin(f / 4) * 0.03)), rotate: `${Math.sin(f / 5) * 9}deg` }}>?</div>
  );
};

const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(2, 9);
  return (
    <>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 760) rotate(${f * 0.8})`}>
          {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0 L-130 -1700 L130 -1700 Z" fill="#ffd977" transform={`rotate(${i * 22.5})`} />)}
        </g>
        <g transform={`translate(540 760) scale(${p * 2.1})`}><circle r={150} fill="#1fa971" /><Check start={6} color="#fff" /></g>
        {Array.from({ length: 44 }, (_, i) => {
          const a = i * 2.4;
          const d = interpolate(f, [4, 34], [0, 420 + ((i * 97) % 620)], { ...clamp, easing: Easing.out(Easing.cubic) });
          return <rect key={i} x={-16} y={-26} width={32} height={52} rx={6} fill={["#ff4b33", "#2f5bff", "#fff", "#1fa971"][i % 4]} opacity={f < 4 ? 0 : 1} transform={`translate(${540 + Math.cos(a) * d} ${760 + Math.sin(a) * d + f * f * 0.18}) rotate(${f * 9 + i * 40})`} />;
        })}
      </svg>
    </>
  );
};

const SCENES: [number, string, React.ReactNode][] = [
  [0, "#ffc94d", <NotLazy />],
  [1613, "#2f5bff", <Pile />],
  [5358, "#7ad7c4", <Clock spin={false} />],
  [6920, "#ffc94d", <Clock spin />],
  [9684, "#2f5bff", <><Bubble delay={0} top={440}>You free Friday?</Bubble><Bubble delay={12} top={760} mine>Yes! See you 🎉</Bubble></>],
  [11025, "#19a5b8", <Cup />],
  [12527, "#ffc94d", <Calendar />],
  [14249, "#2f5bff", <Pile leaving />],
  [15711, "#1fa971", <Calm />],
  [17173, "#ff7a59", <Question />],
  [18575, "#ffc94d", <Finale />],
];

const Scene: React.FC<{ color: string; first: boolean; children: React.ReactNode }> = ({ color, first, children }) => {
  const f = useCurrentFrame();
  const r = first ? 120 : interpolate(f, [0, 9], [0, 120], { ...clamp, easing: Easing.out(Easing.quad) });
  return <AbsoluteFill style={{ backgroundColor: color, clipPath: `circle(${r}% at 50% 42%)` }}>{children}</AbsoluteFill>;
};

const Animated: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    {SCENES.map(([ms, color, node], i) => {
      const from = Math.max(0, at(ms) - (i ? 3 : 0));
      const end = i < SCENES.length - 1 ? at(SCENES[i + 1][0]) + 9 : TOTAL;
      return (
        <Sequence key={ms} from={from} durationInFrames={end - from}>
          <Scene color={color} first={i === 0}>{node}</Scene>
          {i > 0 ? <Audio src={staticFile("whoosh.wav")} volume={0.35} /> : null}
        </Sequence>
      );
    })}
    {[1700, 2030, 2370, 2700, 3030, 3370, 3700, 4030, 9750, 10100, 13000, 18750].map((ms) => (
      <Sequence key={ms} from={at(ms)} durationInFrames={6}><Audio src={staticFile("pop.wav")} volume={0.3} /></Sequence>
    ))}
    <Audio src={staticFile("short-voiceover.mp3")} />
    <WordCaptions captions={captions as Caption[]} fontSize={84} padding="0 80px 400px" boxed />
  </AbsoluteFill>
);

export const AnimatedComposition = () => (
  <Composition id="TwoMinuteRuleAnimated" component={Animated} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
