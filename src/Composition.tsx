import type { Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import captions from "./captions.json";
import { WordCaptions } from "./WordCaptions";

const FPS = 30;

export const MyComposition = () => {
  return (
    <Composition
      id="TestVideo"
      component={TestVideo}
      durationInFrames={15 * FPS}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};

// Replace public/scene.png to change the picture.
const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <Img
      src={staticFile("scene.png")}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        scale: interpolate(frame, [0, durationInFrames], [1, 1.12], {
          easing: Easing.inOut(Easing.sin),
        }),
      }}
    />
  );
};

export const TestVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c2a30" }}>
      <Scene />
      <Audio src={staticFile("voiceover.mp3")} />
      <WordCaptions captions={captions as Caption[]} />
    </AbsoluteFill>
  );
};
