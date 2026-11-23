import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Anton";
import { Backdrop, Building, Camera25D, Cine, FPS, HudPointer, NEON, POSE, Scene3D, Stand, Toon } from "../../../src/core";

const { fontFamily: ANTON } = loadFont();
const MONO = "Consolas, monospace";
const RED = "#ff3b4e";
const AMB = "#ffb800";
const VIO = "#b48aff";
export const OV = 8;

type SP = { from: number; d: number };
const useT = (from: number) => (from + useCurrentFrame()) / FPS;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const Wrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, OV], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};
const Panel: React.FC<{ top: number; children: React.ReactNode; color?: string; left?: number; right?: number; opacity?: number }> = ({ top, children, color = NEON, left = 60, right = 60, opacity = 1 }) => (
  <div style={{ position: "absolute", top, left, right, opacity, border: `1px solid ${color}`, background: "#0b1522d9", color, fontFamily: MONO, padding: "14px 22px", textShadow: `0 0 14px ${color}`, fontVariantNumeric: "tabular-nums" }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 28 }) => <div style={{ fontSize: size, letterSpacing: 4, textAlign: "center" }}>{children}</div>;
const Big: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 100 }) => <div style={{ fontFamily: ANTON, fontSize: size, textAlign: "center", lineHeight: 1.1 }}>{children}</div>;

/* ---------------------------------------------------------------- cenários (fundo desfocado) */
const Ilha: React.FC<{ blur?: number }> = ({ blur = 3 }) => (
  <Backdrop blur={blur}>
    <Scene3D mood="dourado" ground="grass" trees={6} rocks={1} fogDensity={0.02} cam={[0, 2.4, 10]} look={[0, 2.6, 0]} />
  </Backdrop>
);
const Mansao: React.FC<{ blur?: number }> = ({ blur = 3 }) => (
  <Backdrop blur={blur}>
    <Scene3D mood="noite" ground="stone" trees={0} rocks={0} fogDensity={0.03} cam={[0, 2.4, 10]} look={[0, 2.6, 0]}>
      {[-10, -6, -2.5, 2.5, 6, 10].map((x, i) => (
        <Building key={i} position={[x, 0, -8 - (i % 2) * 2.5]} size={[1.6, 5 + (i % 3) * 0.8, 1.6]} kind="stone" />
      ))}
    </Scene3D>
  </Backdrop>
);
const Salao: React.FC<{ blur?: number; mood?: "crepusculo" | "dourado" }> = ({ blur = 3, mood = "crepusculo" }) => (
  <Backdrop blur={blur}>
    <Scene3D mood={mood} ground="stone" trees={0} rocks={0} fogDensity={0.02} cam={[0, 2.4, 10]} look={[0, 3, 0]}>
      {[-9, -4.5, 0, 4.5, 9].map((x, i) => (
        <Building key={i} position={[x, 0, -9]} size={[3, 4 + (i % 2) * 2, 3]} kind="stone" />
      ))}
    </Scene3D>
  </Backdrop>
);
const Carmesim: React.FC<{ blur?: number }> = ({ blur = 4 }) => (
  <Backdrop blur={blur}>
    <Scene3D mood="carmesim" ground="stone" trees={0} rocks={4} fogDensity={0.02} cam={[0, 2.4, 10]} look={[0, 2.6, 0]} />
  </Backdrop>
);

/* ---------------------------------------------------------------- enquadramentos de close */
const HeadShot: React.FC<{ cx: number; cy: number; size: number; children: React.ReactNode }> = ({ cx, cy, size, children }) => {
  const w = (size * 400) / 450;
  return <div style={{ position: "absolute", left: cx - ((300 - 100) / 400) * w, top: cy - ((215 + 90) / 450) * size }}>{children}</div>;
};

/* ---------------------------------------------------------------- arte vetorial local */
const Formiga: React.FC<{ size?: number; glow?: number }> = ({ size = 900, glow = 1 }) => (
  <svg viewBox="0 0 400 500" style={{ width: size * 0.8, height: size, overflow: "visible", opacity: 0.92 }}>
    <defs>
      <linearGradient id="fm-b" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7a1c2c" />
        <stop offset="0.6" stopColor="#2a0a12" />
        <stop offset="1" stopColor="#10030a" />
      </linearGradient>
    </defs>
    <path d="M150 120 C110 40 150 -20 200 -50 M250 120 C290 40 250 -20 200 -50" stroke="#3a0c14" strokeWidth={12} strokeLinecap="round" fill="none" />
    <path d="M40 500 C20 360 80 280 200 260 C320 280 380 360 360 500 Z" fill="url(#fm-b)" />
    <ellipse cx={200} cy={210} rx={120} ry={110} fill="url(#fm-b)" />
    <path d="M120 290 C90 330 110 380 160 392 C140 350 150 320 170 300 Z M280 290 C310 330 290 380 240 392 C260 350 250 320 230 300 Z" fill="#3a0c14" />
    <ellipse cx={150} cy={200} rx={22} ry={14} fill="#ff3b4e" style={{ filter: `drop-shadow(0 0 ${16 * glow}px #ff3b4e)` }} />
    <ellipse cx={250} cy={200} rx={22} ry={14} fill="#ff3b4e" style={{ filter: `drop-shadow(0 0 ${16 * glow}px #ff3b4e)` }} />
  </svg>
);

const Nanika: React.FC<{ size?: number; glow?: number }> = ({ size = 900, glow = 1 }) => (
  <svg viewBox="0 0 300 500" style={{ width: size * 0.6, height: size, overflow: "visible" }}>
    <defs>
      <radialGradient id="nk-b" cx="0.5" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#3a2a5a" />
        <stop offset="1" stopColor="#07050e" />
      </radialGradient>
    </defs>
    <path d="M40 500 C10 300 40 120 150 100 C260 120 290 300 260 500 Z" fill="url(#nk-b)" />
    <ellipse cx={104} cy={220} rx={26} ry={34} fill="#ffffff" style={{ filter: `drop-shadow(0 0 ${22 * glow}px #d8c8ff)` }} />
    <ellipse cx={196} cy={220} rx={26} ry={34} fill="#ffffff" style={{ filter: `drop-shadow(0 0 ${22 * glow}px #d8c8ff)` }} />
    <circle cx={104} cy={226} r={9} fill="#07050e" />
    <circle cx={196} cy={226} r={9} fill="#07050e" />
    <path d="M90 300 Q150 360 210 300" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" fill="none" />
  </svg>
);

/* ------------------------------------------------------------------ CENA 1 · 0–5 · duas vidas (tela dividida) */
const Half: React.FC<{ side: "l" | "r"; shift: number; children: React.ReactNode }> = ({ side, shift, children }) => (
  <div style={{ position: "absolute", top: 0, height: 1920, width: 540, left: side === "l" ? 0 : 540, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -270 + (side === "l" ? shift : -shift), top: 0, width: 1080, height: 1920 }}>{children}</div>
  </div>
);

export const Cena1: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.1]} pan={[0, 0]} panY={[0, -40]} tilt={0} duration={d}>
        <Half side="l" shift={0}>
          <Ilha />
          <Stand x={440} size={800} opacity={ramp(t, 2.0, 2.8)}>
            <Toon who="gon" size={800} expr="grin" armR={{ a: 80, el: -20 }} />
          </Stand>
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: ramp(t, 2.2, 3.0) }}>
            <line x1={721} y1={957} x2={800} y2={600} stroke="#6a4a2a" strokeWidth={8} strokeLinecap="round" />
            <path d="M800 600 Q840 760 800 900" stroke="#ffffff" strokeWidth={2} fill="none" opacity={0.8} />
          </svg>
        </Half>
        <Half side="r" shift={0}>
          <Mansao />
          <Stand x={540} size={840} opacity={ramp(t, 4.3, 5.0)}>
            <Toon who="killua" size={840} expr="serious" {...POSE.cross} />
          </Stand>
        </Half>
        <div style={{ position: "absolute", left: 538, top: 0, width: 4, height: 1920, background: NEON, boxShadow: `0 0 24px ${NEON}` }} />
      </Camera25D>
      <Cine grade="warm" shafts />
      <Panel top={190} left={200} right={200} opacity={ramp(t, 0.9, 1.4)}>
        <Big size={96}>12 ANOS</Big>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 2 · 5–10.2 · e se nunca se encontrassem */
export const Cena2: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  const close = ramp(t, 5.6, 9.6) * 150;
  const flash = ramp(t, 9.5, 9.7) * (1 - ramp(t, 9.7, 10.2));
  return (
    <Wrap>
      <Camera25D zoom={[1.1, 1.22]} pan={[0, 0]} panY={[-40, -60]} tilt={0} duration={d}>
        <Half side="l" shift={close}>
          <Ilha />
          <Stand x={440} size={800}>
            <Toon who="gon" size={800} expr="neutral" />
          </Stand>
        </Half>
        <Half side="r" shift={close}>
          <Mansao />
          <Stand x={540} size={840}>
            <Toon who="killua" size={840} expr="neutral" {...POSE.cross} />
          </Stand>
        </Half>
        <div style={{ position: "absolute", left: 538, top: 0, width: 4, height: 1920, background: NEON, boxShadow: `0 0 24px ${NEON}` }} />
      </Camera25D>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #ffffff, #ffffff00 60%)", opacity: flash }} />
      <Cine grade="cool" shafts />
      <Panel top={190} left={90} right={90} color={AMB} opacity={ramp(t, 7.0, 7.6)}>
        <Big size={80}>E SE NUNCA SE ENCONTRASSEM?</Big>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 3 · 10.2–17.3 · quem são */
export const Cena3: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.14]} pan={[0, 0]} panY={[0, -50]} tilt={0} duration={d}>
        <Salao />
        <Stand x={330} size={880} opacity={ramp(t, 10.4, 11.2)}>
          <Toon who="gon" size={880} expr="grin" {...POSE.point} />
        </Stand>
        <Stand x={770} size={900} opacity={ramp(t, 13.4, 14.2)}>
          <Toon who="killua" size={900} expr="serious" flip {...POSE.cross} />
        </Stand>
      </Camera25D>
      <Cine grade="warm" shafts />
      <Panel top={190} left={70} right={70} color={AMB}>
        <div style={{ display: "flex", justifyContent: "space-around", fontFamily: ANTON, fontSize: 64 }}>
          <span style={{ opacity: ramp(t, 10.8, 11.3) }}>GON · HUNTER?</span>
          <span style={{ opacity: ramp(t, 13.9, 14.4) }}>KILLUA · FUGA</span>
        </div>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 4 · 17.3–24 · o primeiro amigo */
export const Cena4: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  const pulse = 1 + Math.sin(t * 8) * 0.04;
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.2]} pan={[0, 0]} panY={[0, -70]} tilt={0} duration={d}>
        <Salao mood="dourado" />
        <Stand x={340} size={1000}>
          <Toon who="gon" size={1000} expr="grin" armR={{ a: 70, el: 6 }} />
        </Stand>
        <Stand x={760} size={1020}>
          <Toon who="killua" size={1020} expr={t < 20.8 ? "shocked" : t < 22.4 ? "neutral" : "calm"} flip />
        </Stand>
      </Camera25D>
      {t > 22.5 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: ANTON, fontSize: 150, color: AMB, textShadow: `0 0 36px ${AMB}`, transform: `scale(${pulse})`, opacity: ramp(t, 22.5, 23.1) }}>AMIGO · 01</div>
      )}
      <Cine grade="gold" shafts />
      <Panel top={190} left={90} right={90} color={AMB} opacity={ramp(t, 17.5, 18.1)}>
        <Label>EXAME HUNTER</Label>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 5 · 24–31.5 · a agulha (close extremo) */
export const Cena5: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  const needle = ramp(t, 28.0, 29.2);
  const hit = Math.round(29.1 * FPS - from);
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.12]} pan={[0, 0]} panY={[0, 0]} tilt={0} duration={d} shake={14} shakeFrames={[hit, hit + 20]}>
        <Mansao blur={9} />
        <HeadShot cx={540} cy={900} size={1500}>
          <Toon who="killua" view="head" size={1500} expr={t < 28.0 ? "serious" : "neutral"} look={[needle > 0.6 ? 0 : -8, 0]} />
        </HeadShot>
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: needle }}>
          <defs>
            <linearGradient id="nd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#bfe8ff" stopOpacity={0} />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
          </defs>
          <line x1={940} y1={260} x2={940 - 400 * needle} y2={260 + 520 * needle} stroke="url(#nd)" strokeWidth={10} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 16px #7fe3ff)" }} />
          <circle cx={540} cy={780} r={30 + 120 * ramp(t, 29.1, 30.2)} fill="none" stroke="#7fe3ff" strokeWidth={4} opacity={needle * (1 - ramp(t, 29.1, 30.4))} />
        </svg>
      </Camera25D>
      <Cine grade="cool" shafts shaftColor="150,200,255" vignette={0.7} />
      <Panel top={190} left={90} right={90} color={NEON} opacity={ramp(t, 24.3, 24.9)}>
        <Label>{t < 27.0 ? "SEM O GON · CONTINUA PRESO" : "A AGULHA DO ILLUMI"}</Label>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 6 · 31.5–38.5 · um assassino perfeito */
export const Cena6: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  const pulse = 1 + Math.sin(t * 7) * 0.03;
  return (
    <Wrap>
      <Camera25D dolly={0.2} zoom={[1.0, 1.1]} pan={[0, 0]} panY={[0, -30]} tilt={0} duration={d}>
        <Mansao blur={4} />
        <Stand x={700} size={1280} opacity={ramp(t, 31.7, 32.6)}>
          <Toon who="illumi" size={1280} expr="neutral" />
        </Stand>
        <Stand x={290} size={640}>
          <Toon who="killua" size={640} expr="sad" />
        </Stand>
      </Camera25D>
      {t > 37.2 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: ANTON, fontSize: 112, color: RED, textShadow: `0 0 30px ${RED}`, transform: `scale(${pulse})`, opacity: ramp(t, 37.2, 37.8), lineHeight: 1.05 }}>
          UM ASSASSINO
          <br />
          PERFEITO
        </div>
      )}
      <Cine grade="night" shafts shaftColor="170,150,255" vignette={0.65} />
      <Panel top={190} left={90} right={90} color={VIO} opacity={ramp(t, 31.7, 32.3)}>
        <Label>SEM UM AMIGO · A AGULHA FICA</Label>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 7 · 38.5–44.3 · sozinho */
export const Cena7: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  return (
    <Wrap>
      <Camera25D dolly={0.15} zoom={[1.0, 1.12]} pan={[0, 0]} panY={[0, -20]} tilt={0} duration={d}>
        <Carmesim />
        <Stand x={400} size={860} opacity={ramp(t, 38.6, 39.4)}>
          <Toon who="gon" size={860} expr="serious" look={[10, 0]} />
        </Stand>
      </Camera25D>
      {t > 42.3 && <HudPointer x={430} y={780} dx={160} dy={-190} label="IMPULSIVO" delay={Math.round(42.4 * FPS - from)} />}
      {t > 41.4 && <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "right", paddingRight: 70, fontFamily: ANTON, fontSize: 130, color: "#ffffff", textShadow: `0 0 28px ${RED}`, opacity: ramp(t, 41.4, 42.0) }}>SOZINHO</div>}
      <Cine grade="red" shafts shaftColor="255,120,100" />
      <Panel top={190} left={90} right={90} color={RED} opacity={ramp(t, 38.7, 39.3)}>
        <Label>SEM O KILLUA · TUDO SOZINHO</Label>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 8 · 44.3–49.3 · formigas-quimera */
export const Cena8: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  const loss = ramp(t, 47.2, 49.2);
  const hit = Math.round(46.6 * FPS - from);
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.14]} pan={[0, 0]} panY={[0, -30]} tilt={0} duration={d} shake={16} shakeFrames={[hit, hit + 26]}>
        <Carmesim blur={6} />
        <div style={{ position: "absolute", left: 420, top: 140, opacity: ramp(t, 44.5, 45.6) }}>
          <Formiga size={1100} />
        </div>
        <Stand x={330} size={960}>
          <Toon who="gon" size={960} expr="angry" armR={{ a: 100, el: 70 }} armL={{ a: 20, el: 30 }} tilt={-4} />
        </Stand>
      </Camera25D>
      <Panel top={190} left={70} right={70} color={RED}>
        <div style={{ textAlign: "center", fontFamily: MONO, letterSpacing: 4, fontSize: 28, marginBottom: 10 }}>FORMIGAS-QUIMERA · GON</div>
        <div style={{ height: 26, border: `1px solid ${RED}`, background: "#0b1522" }}>
          <div style={{ height: "100%", width: `${(1 - loss) * 100}%`, background: `${RED}aa`, boxShadow: `0 0 16px ${RED}` }} />
        </div>
        <div style={{ textAlign: "right", fontFamily: MONO, fontSize: 30, marginTop: 6 }}>CORPO {Math.round((1 - loss) * 100)}%</div>
      </Panel>
      <Cine grade="red" shafts shaftColor="255,80,80" vignette={0.65} />
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 9 · 49.3–54.5 · a cura */
export const Cena9: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  const nan = ramp(t, 52.4, 53.3);
  const heal = ramp(t, 53.4, 54.4);
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.12]} pan={[0, 0]} panY={[0, -30]} tilt={0} duration={d}>
        <Backdrop blur={6}>
          <Scene3D mood="noite" ground="stone" trees={0} rocks={3} fogDensity={0.02} cam={[0, 2.4, 10]} look={[0, 2.6, 0]} />
        </Backdrop>
        <Stand x={360} size={1000} opacity={ramp(t, 49.4, 50.2)}>
          <Toon who="killua" size={1000} expr="sad" armL={{ a: 40, el: 104 }} armR={{ a: 40, el: 104 }} />
        </Stand>
        <div style={{ position: "absolute", left: 360 - 260, top: 700, width: 520, transform: `rotate(-78deg)`, transformOrigin: "50% 50%", opacity: ramp(t, 50.0, 50.8) }}>
          <Toon who="gon" size={520} expr="sad" sway={false} />
        </div>
        <div style={{ position: "absolute", left: 640, top: 350, opacity: nan }}>
          <Nanika size={820} glow={1 + heal} />
        </div>
        <Stand x={900} size={700} opacity={nan}>
          <Toon who="alluka" size={700} expr="calm" />
        </Stand>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 45% 60%, #ffe9a8, #ffb27a00 60%)", opacity: heal * 0.6 }} />
      </Camera25D>
      <Cine grade="gold" shafts />
      <Panel top={190} left={90} right={90} color={AMB} opacity={ramp(t, 49.6, 50.2)}>
        <Label>{t < 52.2 ? "KILLUA LEVA O GON" : "ALLUKA · NANIKA"}</Label>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 10 · 54.5–62.9 · sem querer */
export const Cena10: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  const near = ramp(t, 58.4, 60.8);
  const gx = lerp(250, 380, near);
  const kx = lerp(830, 720, near);
  const happy = t > 60.7;
  const pulse = 1 + Math.sin(t * 8) * 0.04;
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.14]} pan={[0, 0]} panY={[0, -40]} tilt={0} duration={d}>
        <Salao mood="dourado" blur={5} />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #ffe9a8, #ffb27a00 65%)", opacity: 0.4 + 0.4 * near }} />
        <Stand x={gx} size={940}>
          <Toon who="gon" size={940} expr={happy ? "grin" : "sad"} style={{ filter: "drop-shadow(0 0 26px #ffcc88)" }} />
        </Stand>
        <Stand x={kx} size={960}>
          <Toon who="killua" size={960} expr={happy ? "calm" : "sad"} flip style={{ filter: "drop-shadow(0 0 26px #ffcc88)" }} />
        </Stand>
      </Camera25D>
      {t > 62.3 && <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: ANTON, fontSize: 150, color: AMB, textShadow: `0 0 36px ${AMB}`, transform: `scale(${pulse})`, opacity: ramp(t, 62.3, 62.8) }}>SEM QUERER</div>}
      <Cine grade="gold" shafts />
      <Panel top={190} left={70} right={70} color={AMB} opacity={ramp(t, 54.8, 55.4)}>
        <Big size={64}>{t < 57 ? "SEM ESSA AMIZADE" : t < 60.5 ? "UM VIRARIA ARMA · O OUTRO, PERDIDO" : "DOIS QUE SE SALVARAM"}</Big>
      </Panel>
    </Wrap>
  );
};

/* ------------------------------------------------------------------ CENA 11 · 62.9–fim · fecho */
export const Cena11: React.FC<SP> = ({ from, d }) => {
  const t = useT(from);
  return (
    <Wrap>
      <Camera25D zoom={[1.0, 1.16]} pan={[0, 0]} panY={[0, -60]} tilt={0} duration={d}>
        <Ilha blur={6} />
        <Stand x={350} size={1120}>
          <Toon who="gon" size={1120} expr="grin" />
        </Stand>
        <Stand x={760} size={1140}>
          <Toon who="killua" size={1140} expr="calm" flip />
        </Stand>
      </Camera25D>
      <Cine grade="gold" shafts />
      <Panel top={190} left={90} right={90} color={AMB} opacity={ramp(t, 63.4, 64.0)}>
        <Big size={70}>QUAL AMIGO MUDOU A SUA VIDA?</Big>
      </Panel>
    </Wrap>
  );
};
