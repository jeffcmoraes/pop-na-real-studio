import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { HUD_BG, NEON } from "./theme";

/** Fundo de cena científica: #0b1522 + grade neon fina. */
export const HudBackground: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: HUD_BG }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${NEON}14 1px, transparent 1px), linear-gradient(90deg, ${NEON}14 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: `0 ${frame * 0.4}px`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** Contador numérico com dígitos tabulares. */
export const Counter: React.FC<{
  from?: number;
  to: number;
  frames: number;
  decimals?: number;
  suffix?: string;
  color?: string;
  size?: number;
}> = ({ from = 0, to, frames, decimals = 0, suffix = "", color = NEON, size = 140 }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [0, frames], [from, to], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        fontVariantNumeric: "tabular-nums",
        fontFamily: "Consolas, monospace",
        fontSize: size,
        color,
        textShadow: `0 0 24px ${color}`,
      }}
    >
      {v.toFixed(decimals)}
      {suffix}
    </div>
  );
};

/** Ponteiro fino de HUD apontando para (x,y) com rótulo. */
export const HudPointer: React.FC<{
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  label: string;
  delay?: number;
}> = ({ x, y, dx = 200, dy = -120, label, delay = 0 }) => {
  const f = useCurrentFrame() - delay;
  const p = Math.max(0, Math.min(1, f / 15));
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      <circle cx={x} cy={y} r={8} fill="none" stroke={NEON} strokeWidth={2} opacity={p} />
      <polyline
        points={`${x},${y} ${x + dx * p},${y + dy * p} ${x + dx * p + 160},${y + dy * p}`}
        fill="none"
        stroke={NEON}
        strokeWidth={2}
      />
      <text x={x + dx + 10} y={y + dy - 12} fill={NEON} fontSize={38} fontFamily="Consolas, monospace" opacity={p}>
        {label}
      </text>
    </svg>
  );
};
