import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Captions } from "./Captions";
import { PostFX } from "./PostFX";
import { CTA } from "./CTA";
import { CTA_SECONDS, FPS, Timeline } from "./theme";

export type Cena = { from: number; duration: number; node: React.ReactNode };

/** Duração total = áudio + CTA. */
export const episodioFrames = (tl: Timeline) => Math.ceil((tl.duration + 0.5) * FPS) + CTA_SECONDS * FPS;

/** Esqueleto de episódio: cenas + legendas + PostFX + áudio + CTA final. */
export const EpisodioBase: React.FC<{ ep: string; timeline: Timeline; cenas: Cena[] }> = ({ ep, timeline, cenas }) => {
  const narFrames = Math.ceil((timeline.duration + 0.5) * FPS);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={narFrames}>
        <PostFX>
          {cenas.map((c, i) => (
            <Sequence key={i} from={c.from} durationInFrames={c.duration}>
              {c.node}
            </Sequence>
          ))}
        </PostFX>
        <Captions words={timeline.words} />
        <Audio src={staticFile(`ep${ep}/narracao.mp3`)} />
      </Sequence>
      <Sequence from={narFrames} durationInFrames={CTA_SECONDS * FPS}>
        <CTA />
      </Sequence>
    </AbsoluteFill>
  );
};
