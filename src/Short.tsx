import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import captions from "./short-captions.json";
import { WordCaptions } from "./WordCaptions";

const FPS = 30;
const lastWordMs = captions[captions.length - 1].endMs;

export const ShortComposition = () => {
  return (
    <Composition
      id="TwoMinuteRule"
      component={Short}
      durationInFrames={Math.ceil((lastWordMs / 1000 + 1) * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};

const RADIUS = 270;
const LENGTH = 2 * Math.PI * RADIUS;

// A two-minute timer that runs down over the length of the video.
const Timer: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const left = interpolate(frame, [0, durationInFrames - 20], [1, 0], {
    extrapolateRight: "clamp",
  });
  const seconds = Math.ceil(left * 120);
  const label = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div style={{ position: "absolute", top: 300, left: 220, width: 640 }}>
      <svg viewBox="0 0 640 640" width={640} height={640}>
        <circle
          cx={320}
          cy={320}
          r={RADIUS}
          fill="none"
          stroke="#1d4b52"
          strokeWidth={34}
        />
        <circle
          cx={320}
          cy={320}
          r={RADIUS}
          fill="none"
          stroke="#ffc94d"
          strokeWidth={34}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - left)}
          opacity={left > 0 ? 1 : 0}
          transform="rotate(-90 320 320)"
        />
        <text
          x={320}
          y={372}
          textAnchor="middle"
          fill="white"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight={800}
          fontSize={150}
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {label}
        </text>
      </svg>
    </div>
  );
};

export const Short: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c2a30" }}>
      <Timer />
      <Audio src={staticFile("short-voiceover.mp3")} />
      <WordCaptions
        captions={captions as Caption[]}
        fontSize={104}
        padding="0 90px 520px"
      />
    </AbsoluteFill>
  );
};
