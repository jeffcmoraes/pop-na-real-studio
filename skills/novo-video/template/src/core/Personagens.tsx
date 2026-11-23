import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { PaperFilterDefs } from "./Textures";

/**
 * Rigs paper-craft 2.5D (vetoriais, SEM contorno preto, degradês direcionais + rim light,
 * grão de papel via filtro `paper-grain`). Figura de corpo inteiro em viewBox 600x1200.
 * Poses: `armL`/`armR` em graus (0 = braço caído; positivo = abre para fora).
 * Personagens originais de Jujutsu Kaisen (Gege Akutami) redesenhados à mão como fan art.
 */

export type PoseName = "neutral" | "pointing" | "arms-crossed" | "shocked" | "turning-back" | "action-punch";

/** Parâmetros de uma pose (graus). Ombro: 0 = braço caído, + = abre para fora. Cotovelo: + = para fora, − = dobra para dentro. */
type PoseDef = {
  armL: number;
  armR: number;
  elL: number;
  elR: number;
  /** escala do braço (alcance em direção à câmera) */
  reachL: number;
  reachR: number;
  /** inclinação do tronco a partir do quadril (+ = para a direita da tela) */
  lean: number;
  /** inclinação da cabeça */
  tilt: number;
  /** 0 = de frente, 1 = de costas (rotação em Y simulada) */
  turn: number;
  /** tremor (susto/impacto) */
  shake: number;
};
const POSES: Record<PoseName, PoseDef> = {
  neutral: { armL: 4, armR: 4, elL: 0, elR: 0, reachL: 1, reachR: 1, lean: 0, tilt: 0, turn: 0, shake: 0 },
  pointing: { armL: 6, armR: 96, elR: -6, elL: 0, reachL: 1, reachR: 1, lean: -3, tilt: -3, turn: 0, shake: 0 },
  "arms-crossed": { armL: 8, armR: 8, elL: -118, elR: -104, reachL: 1, reachR: 1, lean: 0, tilt: 2, turn: 0, shake: 0 },
  shocked: { armL: 22, armR: 22, elL: -152, elR: -152, reachL: 1, reachR: 1, lean: -6, tilt: -5, turn: 0, shake: 1 },
  "turning-back": { armL: 6, armR: 6, elL: 0, elR: 0, reachL: 1, reachR: 1, lean: 0, tilt: 0, turn: 1, shake: 0 },
  "action-punch": { armL: 56, armR: 14, elL: -104, elR: 0, reachL: 1, reachR: 1.28, lean: 8, tilt: 4, turn: 0, shake: 0.35 },
};
const NUMERIC_KEYS = Object.keys(POSES.neutral) as (keyof PoseDef)[];

export type PoseProps = {
  /** pose-alvo (transição suave a partir de `from`) */
  pose?: PoseName;
  /** pose anterior; se omitida, a pose é aplicada direto */
  from?: PoseName;
  /** frame local em que a transição começa */
  at?: number;
  /** duração da transição em frames */
  dur?: number;
  /** zoom atual da câmera (escala a sombra projetada no chão) */
  camZoom?: number;
  /** rabo de macaco ondulante (Saiyajins) */
  tail?: boolean;
  /** sobrescreve o ombro da pose (compatibilidade) */
  armL?: number;
  armR?: number;
  /** braços extras (Sukuna) */
  arm2L?: number;
  arm2R?: number;
  flip?: boolean;
  sway?: boolean;
  size?: number; // altura em px
  style?: React.CSSProperties;
};

type FigureProps = PoseProps & {
  k: string;
  skin?: [string, string];
  coat: [string, string];
  rim: string;
  pants: [string, string];
  hair: [string, string];
  hairBack?: React.ReactNode;
  hairFront?: React.ReactNode;
  face?: React.ReactNode;
  chest?: React.ReactNode;
  neckWear?: React.ReactNode;
  extraArms?: boolean;
  coatShape?: "jacket" | "robe";
  /** automail: braço (esq. da tela) e perna (dir. da tela) em aço */
  steelArm?: boolean;
  steelLeg?: boolean;
  /** centros Y dos olhos (piscar) */
  eyes?: number[];
};


type P = [number, number];
type LockDef = [P, P, P, number?];
/** Mecha de cabelo: base (a→b) afunilando até a ponta t, com curvatura `bend` (px). */
const lockPath = (a: P, b: P, t: P, bend = 10) => {
  const mx = (a[0] + b[0]) / 2,
    my = (a[1] + b[1]) / 2;
  const dx = t[0] - mx,
    dy = t[1] - my;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L,
    ny = dx / L;
  const c1 = [(a[0] + t[0]) / 2 + nx * bend, (a[1] + t[1]) / 2 + ny * bend];
  const c2 = [(b[0] + t[0]) / 2 + nx * bend * 0.6, (b[1] + t[1]) / 2 + ny * bend * 0.6];
  return `M${a[0]} ${a[1]} Q${c1[0]} ${c1[1]} ${t[0]} ${t[1]} Q${c2[0]} ${c2[1]} ${b[0]} ${b[1]} Z`;
};
const lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** Metade sombreada da mecha (corte rígido ao longo do eixo central → cel shading). */
const lockShadePath = (a: P, b: P, t: P, bend = 10) => {
  const mx = (a[0] + b[0]) / 2,
    my = (a[1] + b[1]) / 2;
  const dx = t[0] - mx,
    dy = t[1] - my;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L,
    ny = dx / L;
  const cm: P = [mx + dx * 0.5 + nx * bend * 0.8, my + dy * 0.5 + ny * bend * 0.8];
  const c2: P = [(b[0] + t[0]) / 2 + nx * bend * 0.6, (b[1] + t[1]) / 2 + ny * bend * 0.6];
  return `M${mx} ${my} Q${cm[0]} ${cm[1]} ${t[0]} ${t[1]} Q${c2[0]} ${c2[1]} ${b[0]} ${b[1]} Z`;
};
/** Fio de luz fino junto à borda "a" da mecha (brilho de anime). */
const lockShinePath = (a: P, b: P, t: P, bend = 10) => {
  const mx = (a[0] + b[0]) / 2,
    my = (a[1] + b[1]) / 2;
  const dx = t[0] - mx,
    dy = t[1] - my;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L,
    ny = dx / L;
  const a2 = lerp(a, [mx, my], 0.5);
  const tt = lerp([mx, my], t, 0.78);
  const c1: P = [(a[0] + tt[0]) / 2 + nx * bend, (a[1] + tt[1]) / 2 + ny * bend];
  const c2: P = [(a2[0] + tt[0]) / 2 + nx * bend * 0.7, (a2[1] + tt[1]) / 2 + ny * bend * 0.7];
  return `M${a[0]} ${a[1]} Q${c1[0]} ${c1[1]} ${tt[0]} ${tt[1]} Q${c2[0]} ${c2[1]} ${a2[0]} ${a2[1]} Z`;
};
/** Mechas afiadas em 3 camadas: base, sombra de corte rígida e brilho. Sem contorno. */
const Locks: React.FC<{ k: string; items: LockDef[]; fill?: string; wind?: number }> = ({ k, items, fill, wind = 1 }) => {
  const f = useCurrentFrame();
  return (
  <>
    {items.map(([a, b, t0, bend0], i) => {
    const bend = (bend0 ?? 10) * 1.9;
    // ondulação fluida: a ponta oscila (seno defasado por mecha), proporcional ao comprimento
    const len = Math.hypot(t0[0] - a[0], t0[1] - a[1]);
    const w = (len / 100) * wind;
    const t: P = [t0[0] + Math.sin(f / 13 + i * 0.9) * 4.5 * w, t0[1] + Math.cos(f / 17 + i * 1.3) * 3 * w];
    return (
      <g key={i}>
        <path d={lockPath(a, b, t, bend)} fill={fill ?? `url(#${k}-hair)`} />
        {!fill && (
          <>
            <path d={lockShadePath(a, b, t, bend)} fill="#0b0820" fillOpacity={0.3} />
            <path d={lockShinePath(a, b, t, bend)} fill="#ffffff" fillOpacity={0.32} />
          </>
        )}
      </g>
    );
  })}
  </>
  );
};
/** Calota do cabelo: contorna o topo da cabeça um pouco além do crânio. */
const CAP = "M214 238 C204 150 246 100 300 98 C354 100 396 150 386 238 C380 198 358 174 300 172 C242 174 220 198 214 238 Z";

/** Volume do cabelo: calota + sombra de corte rígida (lado oposto à luz) + faixa de brilho. */
const HairCap: React.FC<{ k: string }> = ({ k }) => (
  <>
    <path d={CAP} fill={`url(#${k}-hair)`} />
    <g clipPath={`url(#${k}-capclip)`}>
      <path d="M318 90 C352 130 340 190 372 250 L420 250 L420 90 Z" fill="#0b0820" fillOpacity={0.32} />
      <path d="M226 200 C228 150 262 112 296 104 C262 126 244 160 244 214 Z" fill="#ffffff" fillOpacity={0.34} />
    </g>
  </>
);

const HEAD = "M225 215 C225 150 262 128 300 128 C338 128 375 150 375 215 C375 270 350 325 300 335 C250 325 225 270 225 215 Z";
const ARM = "M-42 6 C-36 -18 24 -20 38 6 C22 96 10 226 2 350 L-54 350 C-62 214 -54 90 -42 6 Z";

const ELBOW_Y = 190;
const ELBOW_X = -26;
/** Braço articulado: ombro (pivô na origem) → cotovelo (pivô) → mão. */
const Arm: React.FC<{
  x: number;
  y: number;
  angle: number;
  elbow?: number;
  reach?: number;
  mirror?: boolean;
  coatId: string;
  skinId: string;
  elbowColor?: string;
  cuff?: string;
  clipId?: string;
  partIds?: [string, string];
  rim?: string;
}> = ({ x, y, angle, elbow = 0, reach = 1, mirror, coatId, skinId, elbowColor, cuff = "#0000001f", clipId, partIds, rim }) => {
  const inner = (
    <>
      <path d={ARM} fill={`url(#${coatId})`} />
      {clipId && (
        <g clipPath={`url(#${clipId})`}>
          {/* sombra de corte rígida + dobras do cotovelo/punho + luz de recorte */}
          <path d="M-12 -20 C-6 90 -2 230 2 350 L40 350 L40 -20 Z" fill="#0b0820" fillOpacity={0.3} />
          <path d="M-50 150 C-36 160 -20 162 -4 156 C-18 172 -38 172 -52 164 Z" fill="#0b0820" fillOpacity={0.3} />
          <path d="M-52 250 C-38 258 -22 258 -6 252 C-20 268 -40 268 -54 262 Z" fill="#0b0820" fillOpacity={0.26} />
          {rim && <path d="M-46 0 C-60 120 -66 240 -58 350 L-48 350 C-54 240 -48 120 -36 10 Z" fill={rim} fillOpacity={0.55} />}
        </g>
      )}
      <path d="M-58 318 L-4 320 L-4 352 L-56 350 Z" fill={cuff} />
      <ellipse cx={-31} cy={372} rx={24} ry={30} fill={`url(#${skinId})`} />
      <path d="M-12 372 C-10 350 -24 344 -31 344 C-14 346 -6 358 -7 380 C-8 392 -18 400 -26 400 C-16 396 -12 386 -12 372 Z" fill="#0b0820" fillOpacity={0.2} />
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) ${mirror ? "scale(-1 1)" : ""} rotate(${angle}) scale(${reach})`}>
      {partIds ? (
        <>
          <g clipPath={`url(#${partIds[0]})`}>{inner}</g>
          <g transform={`rotate(${elbow} ${ELBOW_X} ${ELBOW_Y})`}>
            <g clipPath={`url(#${partIds[1]})`}>{inner}</g>
          </g>
          {/* junta do cotovelo */}
          <circle cx={ELBOW_X} cy={ELBOW_Y} r={Math.abs(elbow) > 6 ? 27 : 0} fill={elbowColor ?? `url(#${coatId})`} />
        </>
      ) : (
        inner
      )}
    </g>
  );
};

/** Rabo de macaco: polígono afunilado com onda contínua (sem contorno). */
const Tail: React.FC<{ color?: [string, string] }> = ({ color = ["#8a5a34", "#4e301b"] }) => {
  const f = useCurrentFrame();
  const N = 14;
  const pts: P[] = [];
  let x = 420,
    y = 800,
    ang = 0.35;
  for (let i = 0; i <= N; i++) {
    pts.push([x, y]);
    ang += Math.sin(f / 11 - i * 0.55) * 0.075 + 0.055;
    x += Math.cos(ang) * 30;
    y += Math.sin(ang) * 30;
  }
  const left: string[] = [],
    right: string[] = [];
  pts.forEach(([px, py], i) => {
    const w = 24 - (i / N) * 17;
    const nxt = pts[Math.min(i + 1, N)];
    const prv = pts[Math.max(i - 1, 0)];
    const dx = nxt[0] - prv[0],
      dy = nxt[1] - prv[1];
    const L = Math.hypot(dx, dy) || 1;
    left.push(`${px - (dy / L) * w} ${py + (dx / L) * w}`);
    right.unshift(`${px + (dy / L) * w} ${py - (dx / L) * w}`);
  });
  return (
    <>
      <defs>
        <linearGradient id="tail-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={color[0]} />
          <stop offset="1" stopColor={color[1]} />
        </linearGradient>
      </defs>
      <path d={`M${left.join(" L")} L${right.join(" L")} Z`} fill="url(#tail-g)" />
    </>
  );
};

const Figure: React.FC<FigureProps> = ({
  k,
  skin = ["#f6dcc6", "#d4a07f"],
  coat,
  rim,
  pants,
  hair,
  hairBack,
  hairFront,
  face,
  chest,
  neckWear,
  extraArms,
  coatShape = "jacket",
  steelArm,
  steelLeg,
  eyes,
  pose = "neutral",
  from,
  at = 0,
  dur = 14,
  camZoom = 1,
  tail,
  armL,
  armR,
  arm2L = 12,
  arm2R = 12,
  flip,
  sway = true,
  size = 1100,
  style,
}) => {
  const f = useCurrentFrame();
  const bump = (period: number, offset: number, width: number) => {
    const m = (((f + offset) % period) + period) % period;
    return m < width ? Math.sin((m / width) * Math.PI) : 0;
  };
  // --- pose atual: interpolação suave entre `from` e `pose` ---
  const target = POSES[pose];
  const base = from ? POSES[from] : target;
  const tt = from
    ? interpolate(f, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) })
    : 1;
  const pz = {} as PoseDef;
  NUMERIC_KEYS.forEach((key) => {
    pz[key] = base[key] + (target[key] - base[key]) * tt;
  });
  const seed = k.length * 17;
  // --- idle: respiração, balanço de ombros/cabeça, micro-ênfase e piscar ---
  const on = sway ? 1 : 0;
  const breath = Math.sin(f / 22) * on;
  const bob = breath * 3;
  const chestS = 1 + 0.012 * breath;
  const upDy = -(800 - 400) * (chestS - 1); // tronco expande: ombros/cabeça sobem
  const shoulderBob = Math.sin(f / 22 + 0.6) * 2 * on;
  const nod = bump(96, seed, 14) * on;
  const headRot = pz.tilt + (Math.sin(f / 41 + seed) * 1.1 + nod * 3) * on;
  const headDy = (Math.sin(f / 22 + 1) * 1.5 + nod * 4) * on;
  const blink = bump(118, seed * 3, 6) > 0.02 ? Math.min(1, bump(118, seed * 3, 6) * 1.6) : 0;
  const shakeX = Math.sin(f * 2.9) * 3 * pz.shake;
  const shakeY = Math.cos(f * 3.7) * 2 * pz.shake;
  // rotação 3D simulada: escala X (cos) e, passando de 90°, mostra as costas
  const turnCos = Math.cos(pz.turn * Math.PI);
  const sx = Math.abs(turnCos) < 0.1 ? (turnCos < 0 ? -0.1 : 0.1) : turnCos;
  const back = pz.turn > 0.5;
  const armSwayL = Math.sin(f / 30 + 0.5) * 1.6 * on;
  const armSwayR = Math.sin(f / 30 + 2.1) * 1.6 * on;
  const ground = Math.max(0.55, Math.min(2.2, camZoom));
  const torso =
    coatShape === "robe"
      ? "M150 412 C150 385 200 375 245 372 L355 372 C400 375 450 385 450 412 L486 1010 L114 1010 Z"
      : "M158 436 C150 392 205 374 250 370 L350 370 C395 374 450 392 442 436 L430 600 C428 690 446 760 460 812 L140 812 C154 760 172 690 170 600 Z";
  return (
    <svg
      viewBox="0 0 600 1200"
      style={{ height: size, width: size / 2, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, ...style }}
    >
      <PaperFilterDefs />
      <defs>
        <linearGradient id={`${k}-coat`} x1="0" x2="1" y1="0.1" y2="0.9">
          <stop offset="0" stopColor={rim} />
          <stop offset="0.07" stopColor={coat[0]} />
          <stop offset="0.65" stopColor={coat[1]} />
          <stop offset="1" stopColor={coat[1]} />
        </linearGradient>
        <linearGradient id={`${k}-skin`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={skin[0]} />
          <stop offset="1" stopColor={skin[1]} />
        </linearGradient>
        {/* cabelo em 2 tons de corte rígido (cel shading) */}
        <linearGradient id={`${k}-hair`} gradientUnits="userSpaceOnUse" x1="200" y1="20" x2="410" y2="280">
          <stop offset="0" stopColor={hair[0]} />
          <stop offset="0.5" stopColor={hair[0]} />
          <stop offset="0.52" stopColor={hair[1]} />
          <stop offset="1" stopColor={hair[1]} />
        </linearGradient>
        <linearGradient id={`${k}-steel`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f2f6fb" />
          <stop offset="0.35" stopColor="#aab6c6" />
          <stop offset="1" stopColor="#4a5568" />
        </linearGradient>
        <clipPath id={`${k}-capclip`}>
          <path d={CAP} />
        </clipPath>
        <clipPath id={`${k}-headclip`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`${k}-torsoclip`}>
          <path d={torso} />
        </clipPath>
        <clipPath id={`${k}-armclip`}>
          <path d={ARM} />
        </clipPath>
        <clipPath id={`${k}-upper`}>
          <rect x={-120} y={-60} width={240} height={ELBOW_Y + 66} />
        </clipPath>
        <clipPath id={`${k}-fore`}>
          <rect x={-120} y={ELBOW_Y} width={240} height={340} />
        </clipPath>
        <radialGradient id={`${k}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.5" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${k}-pants`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={rim} />
          <stop offset="0.12" stopColor={pants[0]} />
          <stop offset="1" stopColor={pants[1]} />
        </linearGradient>
      </defs>
      {/* sombra projetada no chão: escala/opacidade seguem o zoom da câmera e a inclinação */}
      <ellipse
        cx={300 + pz.lean * 5 + 8}
        cy={1150}
        rx={185 * ground * Math.abs(sx < 0 ? -sx : sx) ** 0.35}
        ry={22 * ground}
        fill={`url(#${k}-shadow)`}
        opacity={Math.min(0.75, 0.5 / Math.sqrt(ground) + 0.12)}
      />
      <g filter="url(#paper-grain)" transform={`translate(${shakeX} ${shakeY + bob}) translate(300 0) scale(${sx} 1) translate(-300 0) rotate(${pz.lean} 300 800)`} stroke="none">
        <g transform={`rotate(${Math.sin(f / 24 + seed) * 1.6} 300 220)`}>{hairBack}</g>
        {tail && <Tail />}
        {extraArms && (
          <>
            <Arm x={168} y={520} angle={arm2L} coatId={`${k}-skin`} skinId={`${k}-skin`} cuff="#00000010" />
            <Arm x={432} y={520} angle={arm2R} mirror coatId={`${k}-skin`} skinId={`${k}-skin`} cuff="#00000010" />
          </>
        )}
        {/* pernas */}
        {coatShape === "jacket" && (
          <>
            <path d="M170 790 L292 790 L282 1120 L186 1120 Z" fill={`url(#${k}-pants)`} />
            <path d="M308 790 L430 790 L414 1120 L318 1120 Z" fill={steelLeg ? `url(#${k}-steel)` : `url(#${k}-pants)`} />
            <path d="M178 1112 L290 1112 L296 1150 L160 1150 Z" fill="#161a26" />
            <path d="M312 1112 L420 1112 L446 1150 L304 1150 Z" fill="#161a26" />
            {/* sombra de corte nas pernas + dobras de joelho/virilha */}
            <path d="M246 790 C250 900 250 1020 262 1120 L282 1120 L292 790 Z" fill="#0b0820" fillOpacity={0.28} />
            <path d="M376 790 C380 900 380 1020 392 1120 L414 1120 L430 790 Z" fill="#0b0820" fillOpacity={0.28} />
            <path d="M178 900 C210 912 250 912 284 902 C250 926 208 928 178 916 Z" fill="#0b0820" fillOpacity={0.26} />
            <path d="M316 902 C350 912 392 912 424 900 C392 926 350 928 316 916 Z" fill="#0b0820" fillOpacity={0.26} />
            <path d="M176 800 L186 800 L196 1120 L186 1120 Z" fill={rim} fillOpacity={0.4} />
          </>
        )}
        {/* tronco */}
        <g transform={`translate(0 800) scale(1 ${chestS}) translate(0 -800)`}>
        <path d={torso} fill={`url(#${k}-coat)`} />
        <g clipPath={`url(#${k}-torsoclip)`}>
          {coatShape === "robe" ? (
            <>
              <path d="M338 372 C362 600 350 800 384 1010 L520 1010 L520 360 Z" fill="#0b0820" fillOpacity={0.3} />
              <path d="M0 360 L172 360 C160 600 146 800 118 1010 L0 1010 Z" fill={rim} fillOpacity={0.5} />
              <path d="M210 640 C226 760 224 880 238 1010 L252 1010 C238 880 244 760 224 640 Z" fill="#0b0820" fillOpacity={0.22} />
              <path d="M270 700 C282 800 284 900 292 1010 L304 1010 C296 900 298 800 284 700 Z" fill="#0b0820" fillOpacity={0.2} />
              <path d="M170 760 C190 880 186 960 196 1010 L206 1010 C198 960 204 880 182 760 Z" fill="#0b0820" fillOpacity={0.18} />
            </>
          ) : (
            <>
              <path d="M336 370 C366 470 348 620 372 812 L470 812 L470 360 Z" fill="#0b0820" fillOpacity={0.3} />
              <path d="M0 360 L180 360 C170 560 178 700 150 812 L0 812 Z" fill={rim} fillOpacity={0.5} />
              {/* dobras vetorizadas: axilas, cintura e barra */}
              <path d="M198 540 C226 580 246 628 242 700 L250 700 C256 630 236 576 204 532 Z" fill="#0b0820" fillOpacity={0.26} />
              <path d="M404 540 C378 580 360 628 364 700 L356 700 C350 630 370 576 398 532 Z" fill="#0b0820" fillOpacity={0.26} />
              <path d="M176 700 C230 720 372 720 426 700 C372 740 230 740 176 700 Z" fill="#0b0820" fillOpacity={0.22} />
              <path d="M150 790 C240 806 360 806 450 790 L452 812 L148 812 Z" fill="#0b0820" fillOpacity={0.22} />
            </>
          )}
        </g>
        {/* ombros marcados: luz no topo + sombra sob o deltoide */}
        <path d="M160 432 C154 396 204 376 250 372 C204 392 180 410 172 446 Z" fill={rim} fillOpacity={0.6} />
        <path d="M440 432 C446 396 396 376 350 372 C396 392 420 410 428 446 Z" fill="#0b0820" fillOpacity={0.22} />
        {!back && chest}
        </g>
        {/* braços articulados: ombro → cotovelo → mão */}
        <g transform={`translate(0 ${upDy + shoulderBob})`}>
          <Arm x={168} y={420} angle={(armL ?? pz.armL) + armSwayL} elbow={pz.elL} reach={pz.reachL} coatId={steelArm ? `${k}-steel` : `${k}-coat`} skinId={steelArm ? `${k}-steel` : `${k}-skin`} clipId={`${k}-armclip`} partIds={[`${k}-upper`, `${k}-fore`]} elbowColor={coat[0]} rim={rim} />
          <Arm x={432} y={420} angle={(armR ?? pz.armR) + armSwayR} elbow={pz.elR} reach={pz.reachR} mirror coatId={`${k}-coat`} skinId={`${k}-skin`} clipId={`${k}-armclip`} partIds={[`${k}-upper`, `${k}-fore`]} elbowColor={coat[0]} rim={rim} />
        </g>
        {/* pescoço + cabeça (pivô no pescoço, micro-movimentos de ênfase) */}
        <g transform={`translate(0 ${upDy + shoulderBob * 0.5 + headDy}) rotate(${headRot} 300 335)`}>
        <path d="M268 318 L332 318 L338 385 L300 398 L262 385 Z" fill={`url(#${k}-skin)`} />
        <path d="M268 318 L332 318 L336 372 C312 392 288 392 264 372 Z" fill="#0b0820" fillOpacity={0.16} />
        {!back && neckWear}
        <path d={HEAD} fill={`url(#${k}-skin)`} />
        <g clipPath={`url(#${k}-headclip)`}>
          {/* sombra de corte do rosto + sombra projetada da franja + luz de recorte */}
          <path d="M326 128 C352 200 346 290 296 340 L400 340 L400 128 Z" fill="#0b0820" fillOpacity={0.14} />
          <path d="M220 196 C256 222 344 222 380 196 L380 120 L220 120 Z" fill="#0b0820" fillOpacity={0.2} />
          <path d="M226 200 C222 260 244 312 282 332 C250 310 232 262 232 208 Z" fill={rim} fillOpacity={0.5} />
        </g>
        <path d="M222 235 C214 232 212 262 232 266 Z" fill={`url(#${k}-skin)`} />
        <path d="M378 235 C386 232 388 262 368 266 Z" fill={`url(#${k}-skin)`} />
        {!back && face}
        {!back && eyes && blink > 0 &&
          eyes.flatMap((ey) => [268, 332].map((ex) => <ellipse key={`${ex}-${ey}`} cx={ex} cy={ey} rx={17} ry={15 * blink} fill={`url(#${k}-skin)`} />))}
        {back && <path d={HEAD} fill={`url(#${k}-hair)`} />}
        <g>{hairFront}</g>
        </g>
      </g>
    </svg>
  );
};

const Mouth: React.FC<{ smile?: number; color?: string }> = ({ smile = 1, color = "#a85a5e" }) => (
  <path
    d={`M278 ${304} C292 ${304 + 9 * smile} 312 ${304 + 9 * smile} 324 ${304 - 2} C314 ${322 + 4 * smile} 290 ${322 + 4 * smile} 278 304 Z`}
    fill={color}
  />
);
const Nose: React.FC = () => <path d="M297 258 C302 270 306 280 308 286 C300 292 290 290 288 284 C294 278 296 268 297 258 Z" fill="#00000026" />;

/* ===================== GOJO ===================== */
export const Gojo: React.FC<PoseProps> = (p) => (
  <Figure
    k="gojo"
    coat={["#34406a", "#0e1322"]}
    rim="#9fdcff"
    pants={["#222a46", "#0b0f1c"]}
    hair={["#ffffff", "#aebbe0"]}
    skin={["#fbe3d0", "#dcaa8c"]}
    neckWear={<path d="M236 372 L252 318 L300 346 L348 318 L364 372 L300 394 Z" fill="#161c32" />}
    chest={<path d="M298 394 L302 800 L296 800 Z" fill="#9fdcff55" />}
    face={
      <>
        <Nose />
        <Mouth smile={1.2} />
        <path d="M218 204 C250 194 350 194 382 204 L383 250 C350 242 250 242 217 250 Z" fill="#12141c" />
        <path d="M224 210 C256 202 344 202 376 210 L376 216 C344 209 256 209 224 216 Z" fill="#ffffff22" />
      </>
    }
    hairFront={
      <>
        <HairCap k="gojo" />
        <Locks
          k="gojo"
          items={[
            [[220,178],[240,128],[160,70],-34],
            [[232,150],[270,108],[198,10],-30],
            [[256,122],[298,102],[238,-18],-26],
            [[284,106],[330,100],[300,-30],24],
            [[316,102],[360,112],[392,-6],30],
            [[346,114],[388,150],[452,56],30],
            [[370,160],[394,214],[458,206],18],
            [[218,178],[232,236],[158,262],-18],
            [[262,120],[318,112],[270,26],-16],
            [[300,114],[350,124],[356,24],18],
            [[240,140],[282,122],[222,52],-14],
            [[236,172],[274,164],[246,212],14],
            [[268,166],[310,162],[294,216],-10],
            [[304,162],[346,166],[342,212],14],
            [[338,168],[376,178],[376,210],-12],
          ]}
        />
        <Locks k="gojo" fill="#8e84bd88" items={[[[300,150],[304,150],[286,40],10],[[330,140],[334,140],[352,48],-10],[[262,140],[266,140],[236,70],8],[[286,176],[290,174],[266,214],-6],[[330,174],[334,174],[348,212],6],[[356,150],[360,152],[406,96],-8]]} />
      </>
    }
    {...p}
  />
);

/* ===================== NANAMI ===================== */
export const Nanami: React.FC<PoseProps> = (p) => (
  <Figure
    k="nanami"
    eyes={[228]}
    coat={["#e0cb9c", "#8a7650"]}
    rim="#fff1c8"
    pants={["#cdb88c", "#7b6a48"]}
    hair={["#dad492", "#98975a"]}
    skin={["#f6dcc6", "#d0997a"]}
    neckWear={<path d="M250 380 L300 340 L350 380 L300 420 Z" fill="#f4f0e6" />}
    chest={
      <>
        <path d="M262 380 L300 560 L338 380 L300 420 Z" fill="#f4f0e6" />
        <path d="M292 395 L308 395 L318 540 L300 566 L282 540 Z" fill="#d9a62a" />
        <path d="M290 430 L312 436 L314 450 L288 444 Z" fill="#00000022" />
      </>
    }
    face={
      <>
        <Nose />
        <Mouth smile={0.1} color="#9c5a58" />
        <ellipse cx={268} cy={228} rx={8} ry={6} fill="#1b1f2e" />
        <ellipse cx={332} cy={228} rx={8} ry={6} fill="#1b1f2e" />
        <path d="M244 214 L292 214 L292 246 L244 246 Z M308 214 L356 214 L356 246 L308 246 Z" fill="#2a1f12" fillOpacity={0.9} />
        <path d="M249 219 L287 219 L287 241 L249 241 Z M313 219 L351 219 L351 241 L313 241 Z" fill="#cfe9ff" fillOpacity={0.35} />
        <path d="M292 224 L308 224 L308 229 L292 229 Z" fill="#2a1f12" />
        <path d="M246 200 C260 194 280 194 290 200 L290 206 C278 202 262 202 246 206 Z" fill="#7a5a22" />
        <path d="M310 200 C320 194 340 194 354 200 L354 206 C338 202 322 202 310 206 Z" fill="#7a5a22" />
      </>
    }
    hairFront={
      <>
        <HairCap k="nanami" />
        <Locks
          k="nanami"
          items={[
            [[226,176],[250,136],[238,122],-6],
            [[246,134],[290,112],[324,98],-8],
            [[284,110],[336,108],[394,124],10],
            [[330,110],[380,150],[418,180],10],
            [[238,172],[286,162],[250,200],6],
            [[280,164],[334,162],[318,198],-6],
            [[326,164],[372,176],[368,208],8],
            [[220,178],[228,230],[222,254],0],
            [[374,178],[380,230],[386,254],0],
          ]}
        />
        <Locks k="nanami" fill="#6e6d3e77" items={[[[252,140],[256,140],[330,112],-6],[[262,156],[266,156],[352,134],-6],[[240,160],[244,160],[290,126],-5],[[300,126],[304,126],[392,150],-6]]} />
      </>
    }
    {...p}
  />
);

/* ===================== ITADORI ===================== */
export const Itadori: React.FC<PoseProps> = (p) => (
  <Figure
    k="itadori"
    eyes={[232]}
    coat={["#3a4aa6", "#141a4c"]}
    rim="#ffb4c2"
    pants={["#2b3470", "#10153a"]}
    hair={["#ffb0bb", "#c8607a"]}
    skin={["#f9dcc2", "#d49a78"]}
    neckWear={<path d="M226 376 C250 330 350 330 374 376 C350 404 250 404 226 376 Z" fill="#d12f45" />}
    chest={<path d="M240 372 L300 410 L360 372 L340 360 L300 392 L260 360 Z" fill="#8f1c2f" />}
    face={
      <>
        <Nose />
        <path d="M274 300 C294 330 314 330 330 298 C316 312 290 312 274 300 Z" fill="#ffffff" />
        <Mouth smile={1.1} color="#8f3a3a" />
        <ellipse cx={268} cy={232} rx={9} ry={8} fill="#3a1f1c" />
        <ellipse cx={332} cy={232} rx={9} ry={8} fill="#3a1f1c" />
        <path d="M246 208 C258 200 278 200 290 210 L288 216 C276 210 260 210 248 216 Z" fill="#a24a5a" />
        <path d="M310 210 C322 200 342 200 354 208 L352 216 C340 210 324 210 312 216 Z" fill="#a24a5a" />
      </>
    }
    hairFront={
      <>
        <HairCap k="itadori" />
        <Locks
          k="itadori"
          items={[
            [[226,172],[246,128],[206,90],-8],
            [[240,132],[276,108],[248,62],-6],
            [[270,110],[306,102],[290,50],6],
            [[300,104],[338,106],[344,54],8],
            [[332,108],[368,122],[396,76],8],
            [[360,122],[390,168],[424,128],6],
            [[250,126],[290,112],[266,76],-6],
            [[220,178],[230,230],[190,232],-4],
            [[372,176],[384,230],[422,234],4],
            [[234,172],[262,164],[244,214],4],
            [[258,166],[290,162],[276,216],-4],
            [[286,162],[318,162],[310,208],4],
            [[314,162],[346,166],[344,216],-4],
            [[340,168],[374,176],[366,216],4],
          ]}
        />
        <Locks k="itadori" fill="#ffe6ea99" items={[[[262,130],[266,130],[250,84],4],[[300,122],[304,122],[322,76],-4],[[338,132],[342,132],[372,104],4],[[240,150],[244,150],[226,112],4]]} />
      </>
    }
    {...p}
  />
);

/* ===================== SUKUNA ===================== */
export const Sukuna: React.FC<PoseProps> = (p) => (
  <Figure
    k="sukuna"
    eyes={[234, 264]}
    coat={["#efe8d8", "#a39680"]}
    rim="#ff8a6a"
    pants={["#efe8d8", "#a39680"]}
    hair={["#ffb0bb", "#c25a74"]}
    skin={["#f3d3b6", "#c98c6a"]}
    coatShape="robe"
    extraArms
    chest={
      <>
        <path d="M232 372 L300 640 L368 372 L340 372 L300 470 L260 372 Z" fill="#e6bf9c" />
        <path d="M150 660 L450 660 L458 720 L142 720 Z" fill="#14121a" />
        <path d="M140 724 L460 724 L466 744 L134 744 Z" fill="#a62535" />
      </>
    }
    face={
      <>
        <Nose />
        <path d="M268 296 C290 330 316 330 336 292 C316 312 288 312 268 296 Z" fill="#ffffff" />
        <Mouth smile={1.4} color="#7a2530" />
        <path d="M250 232 C264 224 284 226 292 236 C278 242 260 242 250 232 Z" fill="#c4202e" />
        <path d="M308 236 C316 226 336 224 350 232 C340 242 322 242 308 236 Z" fill="#c4202e" />
        <ellipse cx={272} cy={234} rx={5} ry={5} fill="#1a0a0c" />
        <ellipse cx={328} cy={234} rx={5} ry={5} fill="#1a0a0c" />
        {/* segundo par de olhos */}
        <path d="M252 262 C264 256 280 258 286 266 C274 272 260 272 252 262 Z" fill="#c4202e" />
        <path d="M314 266 C320 258 336 256 348 262 C340 272 326 272 314 266 Z" fill="#c4202e" />
        {/* marcas faciais */}
        <path d="M228 238 C250 250 264 262 272 282 C262 272 246 262 228 250 Z" fill="#14121a" />
        <path d="M372 238 C350 250 336 262 328 282 C338 272 354 262 372 250 Z" fill="#14121a" />
        <path d="M284 138 L316 138 L312 150 L288 150 Z" fill="#14121a" />
        <path d="M256 160 L344 160 L342 168 L258 168 Z" fill="#14121a" />
      </>
    }
    hairFront={
      <>
        <HairCap k="sukuna" />
        <Locks
          k="sukuna"
          items={[
            [[224,176],[244,132],[200,104],-16],
            [[238,136],[264,112],[232,74],-16],
            [[258,118],[288,104],[268,56],-12],
            [[280,108],[314,102],[306,50],12],
            [[308,104],[340,108],[350,56],16],
            [[334,110],[364,122],[394,70],16],
            [[356,124],[388,160],[436,100],14],
            [[222,180],[230,236],[190,250],-10],
            [[374,176],[384,236],[424,244],10],
            [[240,170],[270,164],[254,194],6],
            [[268,166],[300,162],[290,192],-6],
            [[298,162],[330,164],[326,192],6],
            [[326,164],[362,172],[354,198],-6],
          ]}
        />
        <Locks k="sukuna" fill="#ffe8ec99" items={[[[262,130],[266,130],[240,50],6],[[290,120],[294,120],[282,28],-4],[[320,122],[324,122],[344,34],4],[[348,134],[352,134],[392,70],6],[[246,150],[250,150],[206,82],6]]} />
      </>
    }
    {...p}
  />
);

/* ===================== KENJAKU ===================== */
export const Kenjaku: React.FC<PoseProps> = (p) => (
  <Figure
    k="kenjaku"
    eyes={[236]}
    coat={["#3a2e46", "#120d1a"]}
    rim="#c9a6ff"
    pants={["#2a2236", "#0e0a14"]}
    hair={["#35484d", "#0b1316"]}
    skin={["#f3d6bf", "#caa086"]}
    coatShape="robe"
    hairBack={
      <>
        <path d="M214 200 C196 280 206 400 236 470 C246 400 250 330 262 280 L338 280 C350 330 356 400 364 470 C396 400 404 280 386 200 Z" fill="url(#kenjaku-hair)" />
        <Locks k="kenjaku" items={[[[216,220],[240,240],[132,470],-26],[[384,220],[362,240],[478,486],26],[[222,260],[250,270],[176,520],-14],[[378,260],[352,270],[430,530],14],[[236,300],[262,300],[226,560],8],[[364,300],[340,300],[372,566],-8]]} />
      </>
    }
    chest={
      <>
        <path d="M242 376 L430 420 L470 1010 L380 1010 Z" fill="#e9dfc6" />
        <path d="M262 392 L420 430 L428 452 L268 414 Z" fill="#b8903a" />
        <path d="M300 520 L440 560 L444 580 L296 540 Z" fill="#00000018" />
      </>
    }
    face={
      <>
        <Nose />
        <Mouth smile={1.3} color="#b06a6c" />
        <path d="M246 232 C262 226 282 228 292 236 C280 240 260 240 246 232 Z" fill="#1c1624" />
        <path d="M308 236 C318 228 338 226 354 232 C340 240 320 240 308 236 Z" fill="#1c1624" />
        {/* costura na testa */}
        <g transform="translate(0 24)">
        <path d="M226 168 C262 176 338 176 374 168 L374 173 C338 182 262 182 226 173 Z" fill="#241a2c" />
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} d={`M${240 + i * 12} 160 L${243 + i * 12} 160 L${246 + i * 12} 188 L${243 + i * 12} 188 Z`} fill="#241a2c" />
        ))}
        </g>
      </>
    }
    hairFront={
      <>
        {/* coque: mechas orgânicas enroladas em vez de elipse */}
        <Locks
          k="kenjaku"
          items={[
            [[262, 112], [300, 104], [252, 52], -12],
            [[284, 108], [326, 106], [292, 30], 6],
            [[312, 106], [346, 114], [352, 40], 12],
            [[274, 108], [338, 108], [316, 56], -8],
          ]}
        />
        <path d="M258 96 C280 82 320 82 342 96 L340 106 C320 96 280 96 260 106 Z" fill="#b8903a" />
        <HairCap k="kenjaku" />
        <Locks
          k="kenjaku"
          items={[
            [[226,176],[268,166],[212,334],-14],
            [[222,186],[252,172],[236,404],10],
            [[332,168],[374,176],[394,352],14],
            [[350,170],[380,188],[366,424],-10],
            [[270,166],[302,152],[260,252],-8],
            [[298,152],[332,168],[354,254],8],
            [[232,176],[272,168],[248,246],8],
            [[328,168],[368,174],[350,246],-8],
          ]}
        />
      </>
    }
    {...p}
  />
);

/* ===================== EDWARD ELRIC (Fullmetal Alchemist) ===================== */
/** Referência: arte oficial do mangá (wiki FMA): cabelo loiro com ahoge, franja longa com 2 mechas laterais, trança baixa. */
const EdHair: React.FC<{ k: string }> = ({ k }) => (
  <>
    <HairCap k={k} />
    <Locks
      k={k}
      items={[
        [[222,178],[240,126],[170,70],-18],
        [[238,140],[276,110],[214,30],-14],
        [[270,114],[310,100],[262,6],10],
        [[300,100],[338,106],[360,-26],18],
        [[330,106],[368,124],[408,40],14],
        [[366,140],[392,200],[450,176],12],
        [[286,104],[300,100],[318,-70],10],
        [[226,172],[236,236],[196,300],-10],
        [[372,176],[384,240],[420,312],10],
        [[240,168],[276,160],[254,214],6],
        [[274,162],[308,160],[300,216],-6],
        [[304,160],[338,164],[340,212],6],
        [[336,166],[372,176],[366,214],-6],
      ]}
    />
    <Locks k={k} fill="#fff2b399" items={[[[262,130],[266,130],[240,60],6],[[320,120],[324,120],[346,30],-4],[[350,134],[354,134],[400,76],6]]} />
  </>
);
export const Edward: React.FC<PoseProps & { steel?: boolean }> = ({ steel = true, ...p }) => (
  <Figure
    k="edward"
    coat={["#d8323a", "#7c0f1c"]}
    rim="#ffd1b0"
    pants={["#2a2a34", "#0c0c14"]}
    hair={["#ffe27a", "#d49a2c"]}
    skin={["#fbe0c8", "#d8a07c"]}
    steelArm={steel}
    steelLeg={steel}
    neckWear={<path d="M240 372 L254 322 L300 350 L346 322 L360 372 L300 396 Z" fill="#14141c" />}
    chest={
      <>
        <path d="M262 380 L300 600 L338 380 L300 420 Z" fill="#14141c" />
        <path d="M150 770 C240 786 360 786 450 770 L452 800 L148 800 Z" fill="#c9852e" />
        <rect x="286" y="772" width="28" height="26" rx="4" fill="#f2c36a" />
      </>
    }
    face={
      <>
        <Nose />
        <path d="M280 304 C292 312 312 312 322 302 C314 316 290 316 280 304 Z" fill="#b86a60" />
        <ellipse cx={268} cy={236} rx={11} ry={9} fill="#ffcc3a" />
        <ellipse cx={332} cy={236} rx={11} ry={9} fill="#ffcc3a" />
        <ellipse cx={268} cy={237} rx={5} ry={7} fill="#5a3200" />
        <ellipse cx={332} cy={237} rx={5} ry={7} fill="#5a3200" />
        <path d="M246 214 C260 204 280 204 292 214 L290 220 C278 214 262 214 248 222 Z" fill="#c4902c" />
        <path d="M308 214 C320 204 340 204 354 214 L352 222 C338 214 322 214 310 220 Z" fill="#c4902c" />
      </>
    }
    hairBack={
      <>
        <path d="M232 220 C206 290 216 380 242 452 C262 400 268 330 272 280 Z" fill="url(#edward-hair)" />
        {/* trança baixa */}
        <path d="M256 300 C236 340 232 400 246 470 C262 480 276 470 270 440 C262 400 266 350 272 306 Z" fill="url(#edward-hair)" />
        <path d="M246 360 L272 366 M244 400 L272 406 M246 440 L270 446" stroke="#a8761c" strokeWidth="6" fill="none" />
        <circle cx="256" cy="476" r="9" fill="#d8323a" />
      </>
    }
    hairFront={<EdHair k="edward" />}
    {...p}
  />
);

/* ===================== ALPHONSE (corpo humano restaurado) ===================== */
export const AlphonseCorpo: React.FC<PoseProps> = (p) => (
  <Figure
    k="alphonse"
    coat={["#e8e2d2", "#9a937f"]}
    rim="#fff6d8"
    pants={["#4a5a86", "#1f2a4a"]}
    hair={["#e8c47a", "#b08a3c"]}
    skin={["#fbe3cc", "#d8a07c"]}
    face={
      <>
        <Nose />
        <Mouth smile={1.1} />
        <ellipse cx={268} cy={236} rx={10} ry={9} fill="#8a6a2a" />
        <ellipse cx={332} cy={236} rx={10} ry={9} fill="#8a6a2a" />
        <circle cx={266} cy={233} r={3} fill="#ffffff" />
        <circle cx={330} cy={233} r={3} fill="#ffffff" />
      </>
    }
    hairFront={
      <>
        <HairCap k="alphonse" />
        <Locks
          k="alphonse"
          items={[
            [[226,176],[250,132],[214,96],-8],
            [[246,134],[286,112],[262,70],-8],
            [[282,112],[322,106],[310,60],8],
            [[316,108],[356,120],[380,76],8],
            [[352,122],[388,160],[420,130],8],
            [[236,172],[270,164],[250,216],6],
            [[266,164],[302,160],[290,218],-6],
            [[300,160],[336,164],[332,214],6],
            [[332,164],[372,176],[364,214],-6],
          ]}
        />
      </>
    }
    {...p}
  />
);
