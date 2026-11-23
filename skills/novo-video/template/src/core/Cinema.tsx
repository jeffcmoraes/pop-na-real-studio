import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/**
 * Kit de cinematografia: profundidade de campo (desfoque SÓ no fundo), grão de filme, raios de luz,
 * vinheta, grade de cor e sombra de contato. Nunca aplicar blur em personagens de primeiro plano.
 */

/** Fundo desfocado (profundidade de campo). Envolve Scene3D/cenário; personagens ficam FORA dele. */
export const Backdrop: React.FC<{ blur?: number; children: React.ReactNode; grade?: string }> = ({ blur = 3, children, grade }) => (
  <AbsoluteFill style={{ filter: `blur(${blur}px) ${grade ?? ""}`, transform: "scale(1.05)" }}>{children}</AbsoluteFill>
);

export type Grade = "warm" | "cool" | "night" | "red" | "gold" | "none";
const GRADE: Record<Grade, string> = {
  warm: "linear-gradient(180deg, rgba(255,150,60,0.22), rgba(120,40,90,0.18))",
  cool: "linear-gradient(180deg, rgba(60,140,255,0.2), rgba(20,20,80,0.25))",
  night: "linear-gradient(180deg, rgba(40,70,200,0.22), rgba(5,5,40,0.3))",
  red: "linear-gradient(180deg, rgba(255,40,60,0.25), rgba(60,0,20,0.3))",
  gold: "linear-gradient(180deg, rgba(255,200,110,0.26), rgba(150,70,30,0.2))",
  none: "none",
};

const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.16 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity, pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id="film-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#film-grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const Shafts: React.FC<{ color?: string; opacity?: number }> = ({ color = "255,226,170", opacity = 0.11 }) => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 90) * 30;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity, pointerEvents: "none", overflow: "hidden" }}>
      {[
        { l: 120, w: 260, r: 20 },
        { l: 430, w: 180, r: 16 },
        { l: 700, w: 300, r: 22 },
      ].map((s, n) => (
        <div
          key={n}
          style={{
            position: "absolute",
            top: -300,
            left: s.l + drift * (n % 2 ? -1 : 1),
            width: s.w,
            height: 2600,
            transform: `rotate(${s.r}deg)`,
            background: `linear-gradient(90deg, rgba(${color},0), rgba(${color},0.75), rgba(${color},0))`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Camada final: grade + raios + grão + vinheta. Colocar POR CIMA da cena (e por cima dos personagens). */
export const Cine: React.FC<{ grade?: Grade; shafts?: boolean; shaftColor?: string; vignette?: number; grain?: number }> = ({ grade = "none", shafts = false, shaftColor, vignette = 0.55, grain = 0.16 }) => (
  <>
    {grade !== "none" && <AbsoluteFill style={{ background: GRADE[grade], mixBlendMode: "soft-light", pointerEvents: "none" }} />}
    {shafts && <Shafts color={shaftColor} />}
    <Grain opacity={grain} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vignette}) 100%)`, pointerEvents: "none" }} />
  </>
);

/** Sombra de contato sob os pés (ancora o personagem no chão). x = centro, y = linha do chão. */
export const Contact: React.FC<{ x: number; y: number; w?: number; opacity?: number }> = ({ x, y, w = 360, opacity = 0.5 }) => (
  <div
    style={{
      position: "absolute",
      left: x - w / 2,
      top: y - w * 0.07,
      width: w,
      height: w * 0.16,
      borderRadius: "50%",
      background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,${opacity}), rgba(0,0,0,0) 70%)`,
      pointerEvents: "none",
    }}
  />
);

export const GROUND = 1380;
/** Personagem de corpo inteiro: centro x, pés na linha do chão (GROUND), com sombra de contato. */
export const Stand: React.FC<{ x: number; size: number; children: React.ReactNode; opacity?: number; filter?: string; dy?: number; shadow?: number }> = ({ x, size, children, opacity = 1, filter, dy = 0, shadow = 0.5 }) => {
  const w = (size * 680) / 1090;
  return (
    <>
      <Contact x={x} y={GROUND + dy} w={size * 0.62} opacity={shadow * opacity} />
      <div style={{ position: "absolute", left: x - w / 2, top: GROUND + dy - size * 0.972, opacity, filter }}>{children}</div>
    </>
  );
};
