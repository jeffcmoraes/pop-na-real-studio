import React from "react";
import { Cena, EpisodioBase, FPS, Timeline } from "../../../src/core";
import { Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9, Cena10, Cena11, OV } from "./Cenas";

/** Limites das cenas em segundos (alinhados ao timeline.json). A última vai até o fim da narração. */
const CUTS = [0, 5.0, 10.2, 17.3, 24.0, 31.5, 38.5, 44.3, 49.3, 54.5, 62.9];
const COMPONENTS = [Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9, Cena10, Cena11];

export const Ep06: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const narFrames = Math.ceil((timeline.duration + 0.5) * FPS);
  const cenas: Cena[] = COMPONENTS.map((C, i) => {
    const start = Math.round(CUTS[i] * FPS);
    const end = i + 1 < CUTS.length ? Math.round(CUTS[i + 1] * FPS) : narFrames;
    const from = Math.max(0, start - OV);
    const duration = end - from;
    return { from, duration, node: <C from={from} d={duration} /> };
  });
  return <EpisodioBase ep="06" timeline={timeline} cenas={cenas} />;
};
