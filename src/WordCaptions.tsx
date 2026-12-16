import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

// Shows a short phrase at a time and highlights each word while it is spoken.
export const WordCaptions: React.FC<{
  captions: Caption[];
  fontSize?: number;
  padding?: string;
  boxed?: boolean;
}> = ({ captions, fontSize = 84, padding = "0 160px 130px", boxed = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeMs = (frame / fps) * 1000;
  const pages = useMemo(
    () =>
      createTikTokStyleCaptions({
        captions,
        combineTokensWithinMilliseconds: 1800,
      }).pages,
    [captions],
  );
  const page = pages.filter((p) => p.startMs <= timeMs).at(-1);
  if (!page) {
    return null;
  }

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        padding,
      }}
    >
      <div
        style={{
          fontFamily: "Arial, Helvetica, sans-serif",
          fontWeight: 800,
          fontSize,
          lineHeight: 1.15,
          textAlign: "center",
          whiteSpace: "pre-wrap",
          color: "white",
          textShadow: "0 4px 24px rgba(0, 0, 0, 0.65)",
          ...(boxed ? { backgroundColor: "#10181c", borderRadius: 36, padding: "22px 44px", textShadow: "none" } : {}),
        }}
      >
        {page.tokens.map((token, i) => {
          const next = page.tokens[i + 1]?.fromMs ?? Infinity;
          const active = timeMs >= token.fromMs && timeMs < next;
          return (
            <span
              key={token.fromMs}
              style={{ color: active ? "#ffc94d" : undefined }}
            >
              {i === 0 ? token.text.trimStart() : token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
