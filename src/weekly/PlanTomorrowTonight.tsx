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
import captions from "./plan-tomorrow-tonight.json";
import { WordCaptions } from "../WordCaptions";

const FPS = 30;
const at = (ms: number) => Math.round((ms / 1000) * FPS);
const TOTAL = at(captions[captions.length - 1].endMs + 1100);
const FONT = "Arial Black, Arial, Helvetica, sans-serif";
const INK = "#10181c";
const NIGHT = "#1d2a6b";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const usePop = (delay = 0, damping = 11) =>
  spring({ frame: useCurrentFrame() - delay, fps: FPS, config: { damping, stiffness: 170 } });

const Big: React.FC<{ children: string; delay?: number; size?: number; color?: string; top: number; tilt?: number }> = ({
  children, delay = 0, size = 220, color = INK, top, tilt = 0,
}) => {
  const p = usePop(delay);
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color, letterSpacing: -4, opacity: Math.min(1, p * 2), scale: String(interpolate(p, [0, 1], [2.4, 1])), rotate: `${tilt * p}deg` }}>
      {children}
    </div>
  );
};

// 1. "Your best morning..." - a sun coming up over a hill
const Sunrise: React.FC = () => {
  const f = useCurrentFrame();
  const rise = interpolate(f, [0, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sy = interpolate(rise, [0, 1], [720, 330]);
  return (
    <>
      <Big top={250} size={150}>YOUR BEST</Big>
      <Big top={410} size={170} color="#fff" delay={5}>MORNING</Big>
      <svg viewBox="0 0 1080 640" width={1080} height={640} style={{ position: "absolute", top: 600 }}>
        <g transform={`translate(540 ${sy}) rotate(${f * 1.5})`}>
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-14} y={-290} width={28} height={70} rx={14} fill="#fff4df" opacity={rise} transform={`rotate(${i * 30})`} />)}
        </g>
        <circle cx={540} cy={sy} r={190} fill="#fff4df" />
        <path d="M0 480 Q270 420 540 470 T1080 450 V640 H0 Z" fill="#1fa971" />
        <path d="M0 560 Q300 510 620 560 T1080 540 V640 H0 Z" fill="#17875a" />
      </svg>
    </>
  );
};

// 2. "...starts the night before." - moon and stars
const STARS = [[120, 120], [300, 60], [880, 90], [980, 260], [90, 380], [760, 40], [200, 560], [940, 520], [470, 40], [640, 560]];
const Night: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(4, 12);
  return (
    <>
      <Big top={250} size={150} color="#fff">THE NIGHT</Big>
      <Big top={410} size={170} color="#ffc94d" delay={5}>BEFORE</Big>
      <svg viewBox="0 0 1080 640" width={1080} height={640} style={{ position: "absolute", top: 600 }}>
        {STARS.map(([x, y], i) => (
          <path key={i} d="M0 -34 L9 -9 L34 0 L9 9 L0 34 L-9 9 L-34 0 L-9 -9 Z" fill="#fff4df" opacity={0.35 + 0.65 * Math.abs(Math.sin(f / 6 + i))} transform={`translate(${x} ${y}) scale(${interpolate(f, [i * 2, i * 2 + 8], [0, 1], clamp)})`} />
        ))}
        <g transform={`translate(540 320) scale(${p}) rotate(${Math.sin(f / 10) * 8 - 15})`}>
          <circle r={210} fill="#fff4df" />
          <circle cx={90} cy={-60} r={190} fill={NIGHT} />
        </g>
      </svg>
    </>
  );
};

// 3. "Tonight, take two minutes." - an hourglass flips and drains
const Hourglass: React.FC = () => {
  const f = useCurrentFrame();
  const flip = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 120 } });
  const t = interpolate(f, [14, 60], [0, 1], clamp);
  const y = interpolate(t, [0, 1], [200, 440]);
  const w = (440 - y) * 0.55;
  const h = t * 230;
  return (
    <>
      <svg viewBox="0 0 700 900" width={700} height={900} style={{ position: "absolute", left: 190, top: 220, rotate: `${(1 - flip) * 180}deg` }}>
        <rect x={110} y={30} width={480} height={56} rx={28} fill={INK} />
        <rect x={110} y={814} width={480} height={56} rx={28} fill={INK} />
        <path d="M150 86 H550 Q550 300 370 450 Q550 600 550 814 H150 Q150 600 330 450 Q150 300 150 86 Z" fill="rgba(255,255,255,0.55)" />
        {t < 1 ? <path d={`M${350 - w} ${y} H${350 + w} L350 444 Z`} fill="#ff7a59" /> : null}
        {f > 14 && t < 1 ? <rect x={344} y={445} width={12} height={370 - h} fill="#ff7a59" /> : null}
        <path d={`M175 814 H525 L350 ${814 - h} Z`} fill="#ff7a59" />
        <path d="M150 86 H550 Q550 300 370 450 Q550 600 550 814 H150 Q150 600 330 450 Q150 300 150 86 Z" fill="none" stroke={INK} strokeWidth={20} />
      </svg>
      <Big top={1080} size={150} delay={8} tilt={-3}>2 MIN</Big>
    </>
  );
};

// A notepad page for tomorrow, used for the list and the closing question
const Paper: React.FC<{ items: string[]; starts: number[]; cursor?: boolean }> = ({ items, starts, cursor }) => {
  const f = useCurrentFrame();
  const p = usePop(0, 13);
  return (
    <div style={{ position: "absolute", left: 140, top: 270, width: 800, height: 920, borderRadius: 40, backgroundColor: "#fff", overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.25)", scale: String(p), rotate: `${(1 - p) * -20 - 2}deg` }}>
      <div style={{ height: 180, backgroundColor: "#ff4b33", color: "#fff", fontFamily: FONT, fontSize: 92, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: -2 }}>TOMORROW</div>
      {[0, 1, 2].map((i) => {
        const s = starts[i] ?? 9999;
        const shown = interpolate(f, [s, s + 6], [0, 1], clamp);
        const text = (items[i] ?? "").slice(0, Math.max(0, Math.floor((f - s) * 1.8)));
        const active = cursor && i === 0;
        return (
          <div key={i} style={{ position: "absolute", top: 250 + i * 220, left: 60, right: 60, height: 150, display: "flex", alignItems: "center", gap: 36, borderBottom: "6px solid #e6e2d8", fontFamily: FONT, fontSize: 70, color: INK }}>
            <div style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: shown > 0 || active ? "#2f5bff" : "#e6e2d8", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, scale: String(active ? 1 : 0.4 + 0.6 * shown) }}>{i + 1}</div>
            <span>{text}</span>
            {active ? <div style={{ width: 12, height: 90, backgroundColor: INK, opacity: Math.floor(f / 10) % 2 ? 0 : 1 }} /> : null}
          </div>
        );
      })}
    </div>
  );
};

const Pencil: React.FC<{ x: number; y: number; wiggle: number }> = ({ x, y, wiggle }) => (
  <svg viewBox="-60 -320 120 360" width={120} height={360} style={{ position: "absolute", left: x - 60, top: y - 320, rotate: `${25 + wiggle}deg`, transformOrigin: "50% 89%" }}>
    <rect x={-40} y={-300} width={80} height={60} rx={14} fill="#ff7a59" />
    <rect x={-40} y={-250} width={80} height={200} fill="#ffc94d" stroke={INK} strokeWidth={8} />
    <path d="M-40 -50 L40 -50 L0 30 Z" fill="#fff4df" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-12 6 L12 6 L0 30 Z" fill={INK} />
  </svg>
);

// 4. "Write tomorrow's top three tasks."
const LIST_STARTS = [25, 33, 40];
const ListScene: React.FC = () => {
  const f = useCurrentFrame();
  const row = f < 33 ? 0 : f < 40 ? 1 : 2;
  const into = interpolate(f, [0, 14], [400, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <Paper items={["Draft slides", "Gym at 7", "Call Alex"]} starts={LIST_STARTS} />
      <Pencil x={830 + into} y={590 + row * 220} wiggle={Math.sin(f * 1.3) * 8} />
    </>
  );
};

// 5. "Lay out your clothes." - clothes drop onto a made bed
const Clothes: React.FC = () => {
  const f = useCurrentFrame();
  const drop = (d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 12, stiffness: 130 } });
  const a = drop(0), b = drop(6), c = drop(12);
  return (
    <svg viewBox="0 0 1080 960" width={1080} height={960} style={{ position: "absolute", top: 270 }}>
      <rect x={110} y={120} width={860} height={300} rx={40} fill="#8a5a3c" />
      <rect x={70} y={380} width={940} height={360} rx={50} fill="#fff4df" />
      <rect x={70} y={560} width={940} height={180} rx={0} fill="#2f5bff" />
      <rect x={70} y={540} width={940} height={40} fill="#ffc94d" />
      <rect x={90} y={740} width={60} height={140} rx={16} fill="#8a5a3c" />
      <rect x={930} y={740} width={60} height={140} rx={16} fill="#8a5a3c" />
      <g transform={`translate(310 ${interpolate(a, [0, 1], [-500, 470])}) rotate(${(1 - a) * -40 - 6})`}>
        <path d="M-150 -130 L-60 -165 Q0 -125 60 -165 L150 -130 L215 0 L140 35 L115 -20 L115 160 L-115 160 L-115 -20 L-140 35 L-215 0 Z" fill="#ff4b33" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      </g>
      <g transform={`translate(640 ${interpolate(b, [0, 1], [-500, 480])}) rotate(${(1 - b) * 40 + 5})`}>
        <path d="M-100 -170 H100 L120 175 H35 L0 -30 L-35 175 H-120 Z" fill="#3a3f6b" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <rect x={-100} y={-170} width={200} height={34} fill="#ffc94d" />
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${845 + i * 70} ${interpolate(c, [0, 1], [-500, 420])}) rotate(${(1 - c) * 60 + i * 8})`}>
          <path d="M-25 -90 H25 V40 Q25 70 55 70 H70 Q95 70 95 100 Q95 125 70 125 H-5 Q-25 125 -25 100 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-25} y={-90} width={50} height={22} fill="#1fa971" />
        </g>
      ))}
    </svg>
  );
};

// 6. "Put your keys by the door." - keys swing onto a hook beside the door
const Keys: React.FC = () => {
  const f = useCurrentFrame();
  const drop = spring({ frame: f - 6, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const swing = f > 12 ? 28 * Math.exp(-(f - 12) / 14) * Math.cos((f - 12) / 3.2) : 0;
  const door = usePop(0, 14);
  return (
    <svg viewBox="0 0 1080 980" width={1080} height={980} style={{ position: "absolute", top: 250 }}>
      <g transform={`translate(760 960) scale(1 ${door}) translate(-760 -960)`}>
        <rect x={560} y={70} width={400} height={890} rx={20} fill="#8a5a3c" stroke={INK} strokeWidth={12} />
        <rect x={610} y={130} width={300} height={330} rx={16} fill="none" stroke="#6b4329" strokeWidth={14} />
        <rect x={610} y={520} width={300} height={380} rx={16} fill="none" stroke="#6b4329" strokeWidth={14} />
        <circle cx={620} cy={520} r={26} fill="#ffc94d" stroke={INK} strokeWidth={8} />
      </g>
      <rect x={250} y={300} width={170} height={50} rx={16} fill={INK} />
      <path d="M335 340 V380 q0 26 26 26" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
      <g transform={`translate(340 ${interpolate(drop, [0, 1], [-450, 390])}) rotate(${swing})`}>
        <circle cx={0} cy={60} r={52} fill="none" stroke="#c9ced6" strokeWidth={16} />
        <g transform="translate(-20 100) rotate(18)">
          <circle cx={0} cy={50} r={52} fill="#ffc94d" stroke={INK} strokeWidth={10} />
          <circle cx={0} cy={40} r={14} fill="#ffc94d" stroke={INK} strokeWidth={8} />
          <rect x={-14} y={98} width={28} height={200} fill="#ffc94d" stroke={INK} strokeWidth={10} />
          <path d="M14 220 h40 v24 h-40 M14 262 h28 v24 h-28" fill="#ffc94d" stroke={INK} strokeWidth={8} />
        </g>
        <g transform="translate(30 100) rotate(-20)">
          <circle cx={0} cy={50} r={46} fill="#7ad7c4" stroke={INK} strokeWidth={10} />
          <rect x={-13} y={92} width={26} height={170} fill="#c9ced6" stroke={INK} strokeWidth={10} />
          <path d="M13 200 h34 v22 h-34" fill="#c9ced6" stroke={INK} strokeWidth={8} />
        </g>
      </g>
    </svg>
  );
};

// 7. "Then close the notebook..." - the cover swings shut
const CloseBook: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(0, 14);
  const a = interpolate(f, [10, 22], [0, Math.PI], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sx = Math.cos(a);
  const lines = (x: number) => [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={x} y={150 + i * 70} width={i === 5 ? 160 : 300} height={14} rx={7} fill="#c9ced6" />);
  return (
    <>
      <Big top={230} size={130}>DONE FOR</Big>
      <Big top={370} size={150} color="#fff" delay={22}>TODAY</Big>
      <svg viewBox="0 0 1000 700" width={1000} height={700} style={{ position: "absolute", left: 40, top: 540, scale: String(p) }}>
        <rect x={100} y={60} width={400} height={560} rx={20} fill="#fff" stroke={INK} strokeWidth={10} />
        {lines(150)}
        <g transform={`translate(500 0) scale(${sx} 1)`}>
          {sx > 0 ? (
            <>
              <rect x={0} y={60} width={400} height={560} rx={20} fill="#fff" stroke={INK} strokeWidth={10} />
              {lines(50)}
            </>
          ) : (
            <>
              <rect x={0} y={60} width={400} height={560} rx={20} fill="#ff4b33" stroke={INK} strokeWidth={10} />
              <rect x={60} y={60} width={40} height={560} fill="#d13a26" />
            </>
          )}
        </g>
        {[[80, 40], [920, 90], [870, 640]].map(([x, y], i) => (
          <path key={x} d="M0 -50 L12 -12 L50 0 L12 12 L0 50 L-12 12 L-50 0 L-12 -12 Z" fill="#ffc94d" transform={`translate(${x} ${y}) scale(${interpolate(f, [22 + i * 2, 28 + i * 2], [0, 1], clamp)}) rotate(${f * 4})`} />
        ))}
      </svg>
    </>
  );
};

// 8. "...and rest." - a sleepy moon with floating Zs
const Rest: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(0, 14);
  return (
    <svg viewBox="0 0 1080 1000" width={1080} height={1000} style={{ position: "absolute", top: 230 }}>
      {STARS.map(([x, y], i) => <circle key={i} cx={x} cy={y + 300} r={8} fill="#fff4df" opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 7 + i))} />)}
      <g transform={`translate(460 ${620 + Math.sin(f / 9) * 14}) scale(${p})`}>
        <circle r={270} fill="#ffc94d" />
        <path d="M-150 -10 q50 45 100 0 M50 -10 q50 45 100 0" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
        <path d="M-50 110 q50 30 100 0" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <circle cx={-170} cy={70} r={34} fill="#ff7a59" opacity={0.6} />
        <circle cx={170} cy={70} r={34} fill="#ff7a59" opacity={0.6} />
      </g>
      {[0, 1, 2].map((i) => {
        const t = (f / 36 + i / 3) % 1;
        return (
          <text key={i} x={760 + t * 120 + i * 20} y={420 - t * 340} fontFamily={FONT} fontSize={80 + i * 30} fill="#fff" opacity={interpolate(t, [0, 0.15, 0.8, 1], [0, 1, 1, 0])}>Z</text>
        );
      })}
    </svg>
  );
};

// 9. "Tomorrow, you wake up..." - a ringing alarm clock
const Alarm: React.FC = () => {
  const f = useCurrentFrame();
  const p = usePop(0, 11);
  const ring = interpolate(f, [0, 30], [1, 0.3], clamp);
  const shake = Math.sin(f * 2.2) * 7 * ring;
  return (
    <>
      <Big top={220} size={140} color="#fff">TOMORROW</Big>
      <svg viewBox="0 0 900 870" width={900} height={870} style={{ position: "absolute", left: 90, top: 370, scale: String(p), rotate: `${shake}deg` }}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <circle cx={450 + s * 210} cy={210} r={95} fill="#ff4b33" stroke={INK} strokeWidth={14} />
            {[0, 1].map((k) => <path key={k} d={`M${450 + s * (330 + k * 60)} ${120 - k * 30} q${s * 40} 60 0 120`} fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" opacity={Math.floor(f / 4) % 2 ? 1 : 0.25} />)}
          </g>
        ))}
        <path d="M290 760 L240 840 M610 760 L660 840" stroke={INK} strokeWidth={28} strokeLinecap="round" />
        <circle cx={450} cy={500} r={300} fill="#ff4b33" stroke={INK} strokeWidth={14} />
        <circle cx={450} cy={500} r={235} fill="#fff4df" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={444} y={285} width={12} height={i % 3 ? 22 : 40} rx={6} fill={INK} transform={`rotate(${i * 30} 450 500)`} />)}
        <path d="M450 500 L450 330" stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <path d="M450 500 L370 640" stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <circle cx={450} cy={500} r={22} fill={INK} />
      </svg>
    </>
  );
};

// 10. "...and just start." - a rocket lifts off
const Rocket: React.FC = () => {
  const f = useCurrentFrame();
  const lift = interpolate(f, [10, 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ry = interpolate(lift, [0, 1], [700, 560]) + (f > 30 ? Math.sin(f / 5) * 10 : 0);
  const flame = 0.8 + 0.3 * Math.abs(Math.sin(f * 1.7)) + lift * 0.5;
  return (
    <>
      <Big top={250} size={220} color="#fff" delay={12} tilt={-6}>GO!</Big>
      <svg viewBox="0 0 1080 1000" width={1080} height={1000} style={{ position: "absolute", top: 240 }}>
        {Array.from({ length: 9 }, (_, i) => {
          const g = interpolate(f, [8 + i, 30 + i], [0, 1], clamp);
          return <circle key={i} cx={540 + (i - 4) * 70 * (0.5 + g)} cy={940 - Math.abs(i - 4) * 10 - g * 30} r={50 + g * 50 - Math.abs(i - 4) * 6} fill="#fff" opacity={g * 0.9} />;
        })}
        <g transform={`translate(540 ${ry})`}>
          <path d={`M-45 150 Q0 ${150 + 230 * flame} 45 150 Z`} fill="#ffc94d" />
          <path d={`M-22 150 Q0 ${150 + 130 * flame} 22 150 Z`} fill="#fff4df" />
          <path d="M-80 60 L-150 170 L-70 150 Z M80 60 L150 170 L70 150 Z" fill="#ff4b33" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <path d="M0 -230 Q95 -120 80 150 H-80 Q-95 -120 0 -230 Z" fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          <circle cx={0} cy={-40} r={46} fill="#2f5bff" stroke={INK} strokeWidth={12} />
          <path d="M-58 -150 Q0 -175 58 -150" fill="none" stroke="#ff4b33" strokeWidth={24} strokeLinecap="round" />
        </g>
      </svg>
    </>
  );
};

// 11. "No guessing, no scrambling." - both get crossed out
const NoSign: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const p = usePop(start - 4, 12);
  const ring = interpolate(f, [start, start + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const slash = interpolate(f, [start + 5, start + 11], [0, 1], clamp);
  const C = 2 * Math.PI * 200;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <rect x={-170} y={-170} width={340} height={340} rx={50} fill="#fff" />
      {children}
      <circle r={200} fill="none" stroke="#ff4b33" strokeWidth={40} strokeDasharray={C} strokeDashoffset={C * (1 - ring)} transform="rotate(-120)" />
      <path d="M-141 -141 L141 141" stroke="#ff4b33" strokeWidth={40} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - slash)} />
    </g>
  );
};
const NoMess: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1080 1000" width={1080} height={1000} style={{ position: "absolute", top: 240 }}>
      <NoSign x={310} y={260} start={6}>
        <text x={0} y={95} textAnchor="middle" fontFamily={FONT} fontSize={270} fill={INK} transform={`rotate(${Math.sin(f / 4) * 8})`}>?</text>
      </NoSign>
      <NoSign x={770} y={720} start={32}>
        <path d="M-110 -40 C-60 -140 40 -100 -10 -20 S-130 90 -40 80 S100 -120 110 -10 S20 120 -60 110 S120 40 90 100" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" transform={`rotate(${f * 3})`} />
      </NoSign>
    </svg>
  );
};

// 12. "So, what's the first thing on your list for tomorrow?"
const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const q = usePop(26, 8);
  return (
    <>
      <Paper items={[]} starts={[]} cursor />
      <div style={{ position: "absolute", left: 845, top: 150, width: 190, height: 190, borderRadius: 95, backgroundColor: "#2f5bff", color: "#fff", fontFamily: FONT, fontSize: 145, display: "flex", alignItems: "center", justifyContent: "center", scale: String(q * (1 + Math.sin(f / 4) * 0.04)), rotate: `${Math.sin(f / 6) * 10}deg` }}>?</div>
      <Pencil x={800} y={600} wiggle={Math.sin(f / 5) * 10} />
    </>
  );
};

const SCENES: [number, string, React.ReactNode][] = [
  [0, "#ff9d5c", <Sunrise />],
  [1032, NIGHT, <Night />],
  [2753, "#7ad7c4", <Hourglass />],
  [4694, "#2f5bff", <ListScene />],
  [7156, "#ff7a59", <Clothes />],
  [8717, "#ffc94d", <Keys />],
  [10639, "#19a5b8", <CloseBook />],
  [12140, NIGHT, <Rest />],
  [13201, "#ffc94d", <Alarm />],
  [14662, "#1fa971", <Rocket />],
  [16243, "#7ad7c4", <NoMess />],
  [18965, "#ffc94d", <Ask />],
];

const Scene: React.FC<{ color: string; first: boolean; children: React.ReactNode }> = ({ color, first, children }) => {
  const f = useCurrentFrame();
  const r = first ? 120 : interpolate(f, [0, 9], [0, 120], { ...clamp, easing: Easing.out(Easing.quad) });
  return <AbsoluteFill style={{ backgroundColor: color, clipPath: `circle(${r}% at 50% 42%)` }}>{children}</AbsoluteFill>;
};

const Plan: React.FC = () => (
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
    {[5435, 5695, 5935, 9098, 11270, 15022, 16333, 17200, 19846].map((ms) => (
      <Sequence key={ms} from={at(ms)} durationInFrames={6}><Audio src={staticFile("pop.wav")} volume={0.3} /></Sequence>
    ))}
    <Audio src={staticFile("weekly/plan-tomorrow-tonight.mp3")} />
    <WordCaptions captions={captions as Caption[]} fontSize={84} padding="0 80px 400px" boxed />
  </AbsoluteFill>
);

export const PlanTomorrowTonightComposition = () => (
  <Composition id="PlanTomorrowTonight" component={Plan} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
