import React from "react";
import { Composition } from "remotion";
import { HairPreview, PosePreview } from "./Preview";
import { Toon } from "./core";
import { Camera25D, Captions, Counter, CTA, episodioFrames, FPS, HudBackground, PostFX, Scene3D, Timeline, Word } from "./core";
import { STUDIO } from "./studio.config";
// Episódio de exemplo (referência de cenas completas)
import { Ep06 } from "../exemplos/06 - E se o Gon nunca tivesse sido amigo do Killua/cenas/Ep06";
import tlExemplo from "../public/ep06/timeline.json";

const demoWords: Word[] = `Isso é só um teste do kit do canal — ${STUDIO.canal}!`
  .split(" ")
  .map((w, i) => ({ word: w, start: i * 0.4, end: i * 0.4 + 0.35 }));

const Demo: React.FC = () => (
  <>
    <PostFX>
      <Camera25D>
        <HudBackground>
          <div style={{ position: "absolute", top: 500, width: "100%", display: "flex", justifyContent: "center" }}>
            <Counter to={98.6} decimals={1} frames={90} suffix=" °C" />
          </div>
        </HudBackground>
      </Camera25D>
    </PostFX>
    <Captions words={demoWords} />
  </>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Core-Demo" component={Demo} durationInFrames={FPS * 5} fps={FPS} width={1080} height={1920} />
    <Composition id="Core-Scene3D" component={() => <PostFX><Scene3D mood="crepusculo" /></PostFX>} durationInFrames={FPS * 3} fps={FPS} width={1080} height={1920} />
    <Composition id="Core-CTA" component={CTA} durationInFrames={FPS * 4} fps={FPS} width={1080} height={1920} />
    <Composition id="Hair-Preview" component={HairPreview} durationInFrames={1} fps={30} width={2200} height={560} />
    <Composition id="Pose-Preview" component={PosePreview} durationInFrames={120} fps={30} width={1800} height={1280} />
    <Composition id="Toon-Preview" component={() => (
      <div style={{ width: 2400, height: 1500, background: "linear-gradient(#cfc3a8,#7a6a52)", display: "flex", alignItems: "flex-end", justifyContent: "space-around", padding: "0 20px" }}>
        <Toon who="gon" size={760} expr="grin" />
        <Toon who="killua" size={780} expr="serious" />
        <Toon who="illumi" size={940} expr="neutral" />
        <Toon who="alluka" size={700} expr="calm" />
      </div>
    )} durationInFrames={1} fps={30} width={2400} height={1500} />
    <Composition id="Exemplo-Gon-Killua" component={() => <Ep06 timeline={tlExemplo as Timeline} />} durationInFrames={episodioFrames(tlExemplo as Timeline)} fps={FPS} width={1080} height={1920} />
    {/* === EPISÓDIOS (/novo-video etapa 5 registra aqui: import + <Composition id="Episodio-XX" .../>) === */}
  </>
);
