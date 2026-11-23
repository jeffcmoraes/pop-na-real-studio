import React from "react";
import { AbsoluteFill } from "remotion";
import { Gojo, Nanami, Itadori, Sukuna, Kenjaku } from "./core/Personagens";
import type { PoseName } from "./core/Personagens";
const POSES: PoseName[] = ["neutral", "pointing", "arms-crossed", "shocked", "action-punch", "turning-back"];
const CHARS = [Gojo, Itadori, Nanami];
/** Pré-visualização: grade de poses (Gojo) + elenco com tail. Remova antes de produzir, se quiser. */
export const PosePreview: React.FC = () => (
  <AbsoluteFill style={{ background: "#7b7f86", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start" }}>
    {POSES.map((p, i) => {
      const C = CHARS[i % 3];
      return (
        <div key={p} style={{ width: 600, height: 660, position: "relative", overflow: "hidden" }}>
          <C pose={p} size={640} sway tail={i === 1} camZoom={i === 4 ? 1.6 : 1} style={{ position: "absolute", left: 140, top: 20 }} />
          <div style={{ position: "absolute", left: 10, top: 6, fontSize: 28, color: "#fff", fontFamily: "monospace" }}>{p}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);
export const HairPreview: React.FC = () => (
  <AbsoluteFill style={{ background: "#6a6a6a", flexDirection: "row", alignItems: "flex-start", justifyContent: "space-around" }}>
    {[Gojo, Nanami, Itadori, Sukuna, Kenjaku].map((C, i) => (
      <div key={i} style={{ width: 420, height: 520 }}>
        <div style={{ marginLeft: -120 }}><C size={1500} sway={false} /></div>
      </div>
    ))}
  </AbsoluteFill>
);
