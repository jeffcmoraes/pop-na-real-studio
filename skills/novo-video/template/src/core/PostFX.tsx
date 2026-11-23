import React, { useMemo } from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { STUDIO } from "../studio.config";

const Particles: React.FC<{ count?: number }> = ({ count = 36 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ps = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: random(`x${i}`) * width,
        y: random(`y${i}`) * height,
        r: 1 + random(`r${i}`) * 2.5,
        s: 0.15 + random(`s${i}`) * 0.5,
        o: 0.15 + random(`o${i}`) * 0.3,
        ph: random(`p${i}`) * 6.28,
      })),
    [count, width, height],
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {ps.map((p, i) => {
        const y = (((p.y - frame * p.s * 2) % height) + height) % height;
        const x = p.x + Math.sin(frame / 40 + p.ph) * 14;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: p.r, height: p.r, borderRadius: "50%", background: "#fff", opacity: p.o }} />
        );
      })}
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.7 }) => (
  <AbsoluteFill
    style={{ pointerEvents: "none", background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)` }}
  />
);

export const Watermark: React.FC<{ opacity?: number }> = ({ opacity = STUDIO.marcaDagua }) => (
  <Img src={staticFile(STUDIO.logo)} style={{ position: "absolute", top: 70, right: 50, width: 150, opacity }} />
);

/** Pós-processamento global: vinheta + partículas + marca d'água. Nunca aplica blur. */
export const PostFX: React.FC<{ children?: React.ReactNode; watermark?: boolean; particles?: boolean }> = ({
  children,
  watermark = true,
  particles = true,
}) => (
  <AbsoluteFill>
    {children}
    {particles && <Particles />}
    <Vignette />
    {watermark && STUDIO.marcaDagua > 0 && <Watermark />}
  </AbsoluteFill>
);
