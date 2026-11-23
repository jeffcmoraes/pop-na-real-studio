import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Câmera 2.5D: zoom + pan + leve rotação 3D, com dolly zoom (vertigo) e screen shake opcionais.
 * Nunca usa blur.
 */
export const Camera25D: React.FC<{
  children: React.ReactNode;
  duration?: number; // frames da cena (default: duração da composição)
  zoom?: [number, number];
  pan?: [number, number]; // deslocamento X em px (início -> fim)
  panY?: [number, number];
  tilt?: number; // graus de rotateY no fim
  /** Dolly zoom: perspectiva e escala variam em sentidos opostos (efeito "vertigo"). 0 = off. */
  dolly?: number;
  /** Screen shake em px; usa `shakeFrames` [início, fim] (default: cena toda). */
  shake?: number;
  shakeFrames?: [number, number];
}> = ({ children, duration, zoom = [1.04, 1.16], pan = [-30, 30], panY = [0, -20], tilt = 1.5, dolly = 0, shake = 0, shakeFrames }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, duration ?? durationInFrames);
  const k = (a: [number, number]) => interpolate(frame, [0, d], a, { extrapolateRight: "clamp" });

  const prog = Math.min(1, frame / d);
  const persp = 1800 * (1 - dolly * 0.6 * prog); // perspectiva fecha enquanto o zoom recua
  const dollyScale = 1 + dolly * 0.35 * prog;

  const [s0, s1] = shakeFrames ?? [0, d];
  const on = shake > 0 && frame >= s0 && frame <= s1;
  const decay = on ? 1 - (frame - s0) / Math.max(1, s1 - s0) * 0.7 : 0;
  const sx = on ? (random(`sx${frame}`) - 0.5) * 2 * shake * decay : 0;
  const sy = on ? (random(`sy${frame}`) - 0.5) * 2 * shake * decay : 0;
  const sr = on ? (random(`sr${frame}`) - 0.5) * 0.6 * (shake / 10) * decay : 0;

  return (
    <AbsoluteFill style={{ perspective: persp, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${k(pan) + sx}px, ${k(panY) + sy}px, 0) scale(${k(zoom) / dollyScale}) rotateY(${k([-tilt, tilt])}deg) rotateZ(${sr}deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
