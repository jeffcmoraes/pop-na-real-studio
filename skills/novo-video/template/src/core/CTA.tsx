import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Anton";
import { AMBER } from "./theme";
import { STUDIO } from "../studio.config";

const { fontFamily } = loadFont();

export const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame, fps, config: { damping: 12 } });
  const btnIn = spring({ frame: frame - 12, fps, config: { damping: 10 } });
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  const click = frame > fps * 2.2 ? interpolate(frame, [fps * 2.2, fps * 2.3, fps * 2.45], [1, 0.92, 1], { extrapolateRight: "clamp" }) : 1;
  const followed = frame > fps * 2.4;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #1a2a44, #05080f)", alignItems: "center", justifyContent: "center", gap: 70 }}>
      <Img src={staticFile(STUDIO.logo)} style={{ width: 520, transform: `scale(${logoIn})`, opacity: logoIn }} />
      <div
        style={{
          fontFamily,
          fontSize: 82,
          textTransform: "uppercase",
          padding: "34px 90px",
          borderRadius: 24,
          background: followed ? "#2b2b2b" : AMBER,
          color: followed ? "#fff" : "#111",
          transform: `scale(${btnIn * pulse * click})`,
          boxShadow: `0 0 ${followed ? 0 : 60}px ${AMBER}88`,
        }}
      >
        {followed ? STUDIO.ctaSeguindo : STUDIO.ctaSeguir}
      </div>
    </AbsoluteFill>
  );
};
