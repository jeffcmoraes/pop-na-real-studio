import React from "react";
import { useCurrentFrame } from "remotion";
import { PaperFilterDefs } from "./Textures";

/**
 * Rig "Toon" — personagens de cabeça grande, rosto simples e expressivo, sombreamento cel em degraus
 * (base / sombra / luz de recorte), SEM contorno preto externo. Inspirado no estilo das referências de TikTok
 * (formas planas, membros simples, grão de papel). O CABELO segue o design real do anime, e cada personagem
 * tem silhueta própria. Coordenadas: viewBox base 600×1000, pés em y≈970, cabeça centrada em (300,215).
 */

type C3 = [string, string, string]; // base, sombra, luz de recorte
type P = [number, number];

/* ----------------------------------------------------------------- utilidades de cel shading */
export const Cel: React.FC<{ id: string; c: C3; at?: number }> = ({ id, c, at = 0.62 }) => (
  <linearGradient id={id} x1="0.05" y1="0" x2="0.95" y2="1">
    <stop offset="0" stopColor={c[2]} />
    <stop offset="0.08" stopColor={c[2]} />
    <stop offset="0.08" stopColor={c[0]} />
    <stop offset={at} stopColor={c[0]} />
    <stop offset={at} stopColor={c[1]} />
    <stop offset="1" stopColor={c[1]} />
  </linearGradient>
);

/** Mecha/spike afunilado: base a→b, ponta t, curvatura `bend`. */
const spike = (a: P, b: P, t: P, bend = 10) => {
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
type SpikeDef = [P, P, P, number?];
export const Spikes: React.FC<{ items: SpikeDef[]; fill: string }> = ({ items, fill }) => (
  <>
    {items.map(([a, b, t, bend], i) => (
      <path key={i} d={spike(a, b, t, bend ?? 10)} fill={fill} />
    ))}
  </>
);

/* ----------------------------------------------------------------- expressões */
export type ExprName = "serene" | "neutral" | "serious" | "shocked" | "smirk" | "angry" | "sad" | "calm" | "grin";
type Expr = { eye: "std" | "wide" | "narrow" | "closed" | "six"; brow: number; raise: number; mouth: "flat" | "smile" | "grin" | "o" | "frown" | "smirk" };
const EXPR: Record<ExprName, Expr> = {
  neutral: { eye: "std", brow: 0, raise: 0, mouth: "flat" },
  serious: { eye: "narrow", brow: 10, raise: -4, mouth: "flat" },
  shocked: { eye: "wide", brow: -8, raise: 14, mouth: "o" },
  smirk: { eye: "std", brow: 6, raise: 0, mouth: "smirk" },
  angry: { eye: "narrow", brow: 22, raise: -6, mouth: "frown" },
  sad: { eye: "std", brow: -16, raise: 4, mouth: "frown" },
  calm: { eye: "std", brow: -4, raise: 2, mouth: "smile" },
  grin: { eye: "std", brow: 4, raise: 4, mouth: "grin" },
  serene: { eye: "closed", brow: -4, raise: 2, mouth: "smile" },
};

/* ----------------------------------------------------------------- membros (2 segmentos, estilo "macarrão") */
const rad = (d: number) => (d * Math.PI) / 180;
export type ArmPose = { a: number; el: number };
export const Limb: React.FC<{ x: number; y: number; a: number; el: number; dir: 1 | -1; l1?: number; l2?: number; w?: number; c: C3; hand?: C3 | null; handR?: number; foot?: C3 }> = ({ x, y, a, el, dir, l1 = 150, l2 = 140, w = 54, c, hand, handR, foot }) => {
  const p1: P = [x + dir * Math.sin(rad(a)) * l1, y + Math.cos(rad(a)) * l1];
  const b = a - el;
  const p2: P = [p1[0] + dir * Math.sin(rad(b)) * l2, p1[1] + Math.cos(rad(b)) * l2];
  const pts = `${x},${y} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`;
  const common = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const r = handR ?? w * 0.62;
  return (
    <g>
      <polyline points={pts} stroke={c[1]} strokeWidth={w} {...common} />
      <polyline points={pts} stroke={c[0]} strokeWidth={w * 0.78} transform={`translate(${-w * 0.09} ${-w * 0.06})`} {...common} />
      <polyline points={pts} stroke={c[2]} strokeWidth={w * 0.16} strokeOpacity={0.55} transform={`translate(${-w * 0.3} ${-w * 0.1})`} {...common} />
      {hand && (
        <g>
          <circle cx={p2[0]} cy={p2[1]} r={r} fill={hand[1]} />
          <circle cx={p2[0] - r * 0.12} cy={p2[1] - r * 0.1} r={r * 0.82} fill={hand[0]} />
          <ellipse cx={p2[0] - dir * r * 0.55} cy={p2[1] - r * 0.05} rx={r * 0.3} ry={r * 0.5} fill={hand[0]} />
        </g>
      )}
      {foot && (
        <g>
          <ellipse cx={p2[0] + dir * 14} cy={p2[1] + 12} rx={52} ry={26} fill={foot[1]} />
          <ellipse cx={p2[0] + dir * 10} cy={p2[1] + 8} rx={46} ry={21} fill={foot[0]} />
        </g>
      )}
    </g>
  );
};

/* ----------------------------------------------------------------- rosto */
const Eyes: React.FC<{ k: string; e: Expr; iris: string; look: P; blink: number; skin: C3; glow: number }> = ({ k, e, iris, look, blink, skin, glow }) => {
  const mk = (cx: number, side: number) => {
    const cy = 218;
    if (e.eye === "closed") return <path key={side} d={`M${cx - 22} ${cy + 4} Q${cx} ${cy + 20} ${cx + 22} ${cy + 4}`} stroke={skin[1]} strokeWidth={6} strokeLinecap="round" fill="none" />;
    const six = e.eye === "six";
    const big = e.eye === "wide" ? 1.2 : 1;
    const ry = (e.eye === "narrow" ? 15 : 26) * big * blink;
    const rx = 22 * big;
    const ir = (six ? 17 : e.eye === "wide" ? 11 : 13) * (e.eye === "narrow" ? 0.9 : 1) * (iris === "#101018" ? 1.55 : 1);
    return (
      <g key={side}>
        <clipPath id={`${k}-ec${side}`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={Math.max(1, ry)} />
        </clipPath>
        <ellipse cx={cx} cy={cy} rx={rx} ry={Math.max(1, ry)} fill={six ? "#f4fbff" : "#ffffff"} style={six ? { filter: `drop-shadow(0 0 ${14 * glow}px #7fe3ff)` } : undefined} />
        <g clipPath={`url(#${k}-ec${side})`}>
          <circle cx={cx + look[0]} cy={cy + 2 + look[1]} r={ir} fill={six ? "url(#six-iris)" : iris} />
          {!six && <circle cx={cx + look[0]} cy={cy + 2 + look[1]} r={ir * 0.5} fill="#1a1020" />}
          {six && <circle cx={cx + look[0]} cy={cy + 2 + look[1]} r={ir * 0.36} fill="#0a2a5a" />}
          <circle cx={cx + look[0] + 5} cy={cy + look[1] - 5} r={4} fill="#ffffff" />
          <path d={`M${cx - rx} ${cy - ry * 0.2} Q${cx} ${cy - ry * 1.2} ${cx + rx} ${cy - ry * 0.2} L${cx + rx} ${cy - ry * 1.6} L${cx - rx} ${cy - ry * 1.6} Z`} fill="#000" opacity={0.12} />
        </g>
        <path d={`M${cx - rx - 2} ${cy - ry * 0.35} Q${cx} ${cy - ry * 1.18} ${cx + rx + 2} ${cy - ry * 0.35}`} stroke={skin[1]} strokeWidth={4} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  return (
    <>
      {mk(252, 1)}
      {mk(348, -1)}
    </>
  );
};

const Brows: React.FC<{ e: Expr; color: string }> = ({ e, color }) => (
  <>
    <g transform={`translate(250 ${178 - e.raise}) rotate(${e.brow})`}>
      <rect x={-30} y={-6.5} width={60} height={13} rx={6.5} fill={color} />
    </g>
    <g transform={`translate(350 ${178 - e.raise}) rotate(${-e.brow})`}>
      <rect x={-30} y={-6.5} width={60} height={13} rx={6.5} fill={color} />
    </g>
  </>
);

const Mouth: React.FC<{ kind: Expr["mouth"] }> = ({ kind }) => {
  const col = "#8a3a30";
  switch (kind) {
    case "smile":
      return <path d="M268 284 Q300 318 332 284" stroke={col} strokeWidth={7} strokeLinecap="round" fill="none" />;
    case "grin":
      return (
        <g>
          <path d="M260 280 Q300 334 340 280 Z" fill="#5a1a1a" />
          <path d="M268 282 Q300 296 332 282 L328 292 Q300 302 272 292 Z" fill="#ffffff" />
        </g>
      );
    case "o":
      return <ellipse cx={300} cy={298} rx={13} ry={17} fill="#5a1a1a" />;
    case "frown":
      return <path d="M272 302 Q300 278 328 302" stroke={col} strokeWidth={7} strokeLinecap="round" fill="none" />;
    case "smirk":
      return <path d="M272 294 Q308 308 336 276" stroke={col} strokeWidth={7} strokeLinecap="round" fill="none" />;
    default:
      return <path d="M276 292 Q300 296 324 292" stroke={col} strokeWidth={7} strokeLinecap="round" fill="none" />;
  }
};

const HEAD = "M172 215 C172 140 228 96 300 96 C372 96 428 140 428 215 C428 285 372 334 300 334 C228 334 172 285 172 215 Z";
const CAP = "M170 220 C160 130 220 86 300 86 C380 86 440 130 430 220 C418 172 372 146 300 146 C228 146 182 172 170 220 Z";

/* ----------------------------------------------------------------- personagens */
export type ToonWho = "gojo" | "edward" | "alphonse" | "npc" | "nanami" | "itadori" | "sukuna" | "kenjaku" | "gon" | "killua" | "illumi" | "alluka";
export type ToonProps = {
  who: ToonWho;
  /** variação do figurante */
  i?: number;
  /** altura em px do SVG inteiro */
  size?: number;
  view?: "full" | "bust" | "head";
  expr?: ExprName;
  look?: P;
  armL?: ArmPose;
  armR?: ArmPose;
  /** Sukuna: bracos extras */
  arm2L?: ArmPose;
  arm2R?: ArmPose;
  legSpread?: number;
  tilt?: number;
  /** Gojo: 0 = venda no rosto, 1 = venda removida */
  off?: number;
  /** Edward: automail (braço esq. da tela e perna dir. da tela) */
  steel?: boolean;
  flip?: boolean;
  sway?: boolean;
  glow?: number;
  style?: React.CSSProperties;
};
export const FEET = 0.972; // fração da altura em que ficam os pés (view full)
const VB = { full: [-40, -90, 680, 1090], bust: [40, -90, 520, 640], head: [100, -90, 400, 450] } as const;
export const toonAspect = (v: keyof typeof VB) => VB[v][2] / VB[v][3];

export const POSE = {
  idle: { armL: { a: 7, el: 14 }, armR: { a: 7, el: 14 } },
  cross: { armL: { a: -15, el: 102 }, armR: { a: -15, el: 98 } },
  shock: { armL: { a: 40, el: 30 }, armR: { a: 40, el: 30 } },
  point: { armL: { a: 7, el: 14 }, armR: { a: 85, el: 4 } },
  hips: { armL: { a: 32, el: -75 }, armR: { a: 32, el: -75 } },
} as const;

const NPC_SKIN: C3[] = [
  ["#f4d2b4", "#d29c78", "#fff0e0"],
  ["#d9a47c", "#a8714e", "#f2c8a0"],
  ["#a8714e", "#7a4a30", "#d09a74"],
  ["#f8dcc4", "#d6a888", "#fff4e8"],
];
const NPC_SHIRT: C3[] = [
  ["#c0525e", "#6e2230", "#ff9aa6"],
  ["#4d78c8", "#1f3566", "#9ac0ff"],
  ["#d6a24a", "#7a5420", "#ffe0a0"],
  ["#5aa88a", "#245a48", "#a0f0cc"],
  ["#9a6ac8", "#4a2a78", "#d8b0ff"],
  ["#d8d8e8", "#6a6a86", "#ffffff"],
];
const NPC_HAIR: C3[] = [
  ["#2a1c16", "#120a08", "#6a5040"],
  ["#5a3a22", "#2a1a0e", "#a07850"],
  ["#14121a", "#050408", "#4a4a6a"],
  ["#8a5a30", "#4a2a10", "#c89a60"],
];

export const Toon: React.FC<ToonProps> = ({ who, i = 0, size = 900, view = "full", expr = "neutral", look = [0, 0], armL, armR, arm2L = { a: 22, el: 30 }, arm2R = { a: 22, el: 30 }, legSpread = 5, tilt = 0, off = 0, steel = true, flip, sway = true, glow = 1, style }) => {
  const f = useCurrentFrame();
  const bob = sway ? Math.sin(f / 24 + i) * 3 : 0;
  const hairSway = sway ? Math.sin(f / 30 + i * 2) * 1.2 : 0;
  const blinkM = (((f + i * 37) % 150) + 150) % 150;
  const blink = blinkM < 6 ? 1 - Math.sin((blinkM / 6) * Math.PI) * 0.92 : 1;
  const e = EXPR[expr];
  const k = `${who}${who === "npc" ? i % 24 : ""}`;
  const base = POSE.idle;
  const aL = armL ?? base.armL;
  const aR = armR ?? base.armR;

  /* paletas */
  let skin: C3 = ["#fbe0cc", "#e0a888", "#fff3e6"];
  let hairC: C3 = ["#f7f9ff", "#b7c1e8", "#ffffff"];
  let cloth: C3 = ["#252c4a", "#10142a", "#6a86d8"];
  let pants: C3 = ["#1e2440", "#0c1020", "#5a74c8"];
  let shoe: C3 = ["#14141c", "#07070c", "#4a4a6a"];
  let iris = "#7a4a2a";
  let browC = "#3a2a22";
  if (who === "edward") {
    skin = ["#fbe0c4", "#dfa982", "#fff0dc"];
    hairC = ["#ffe27a", "#d9a02e", "#fff6c0"];
    cloth = ["#e23a3a", "#9a1a2a", "#ff9a8a"];
    pants = ["#2a2a34", "#14141c", "#6a6a8a"];
    iris = "#ffb81c";
    browC = "#b8841c";
  } else if (who === "alphonse") {
    skin = ["#fbe3cc", "#dca584", "#fff4e8"];
    hairC = ["#d6b070", "#a07c40", "#f0d8a0"];
    cloth = ["#f4efe4", "#c8bfa8", "#fffaf0"];
    pants = ["#4a5c8c", "#26325a", "#8aa0d8"];
    iris = "#8a6a2a";
    browC = "#8a6430";
  } else if (who === "nanami") {
    skin = ["#f6dcc4", "#d9a888", "#fff0e0"];
    hairC = ["#f2e3a0", "#c4ae5c", "#fff6c8"];
    cloth = ["#e9d6a6", "#b59f6c", "#fff1c8"];
    pants = ["#d8c490", "#a08c58", "#f2e4b0"];
    shoe = ["#3a2a1c", "#1a1008", "#7a5a3a"];
    iris = "#5a4a2a";
    browC = "#9a8440";
  } else if (who === "itadori") {
    skin = ["#f4d0b0", "#d09870", "#fff0e0"];
    hairC = ["#ff9fb0", "#d65c78", "#ffd0d8"];
    cloth = ["#2c3a78", "#141c48", "#7a8ee8"];
    pants = ["#222c66", "#10153a", "#5a6ee0"];
    iris = "#7a3a1a";
    browC = "#b8506a";
  } else if (who === "sukuna") {
    skin = ["#f3d3b6", "#c98c6a", "#ffe8d0"];
    hairC = ["#ffb0bb", "#c25a74", "#ffe0e6"];
    cloth = ["#efe8d8", "#a39680", "#fffaf0"];
    pants = ["#efe8d8", "#a39680", "#fffaf0"];
    iris = "#c4202e";
    browC = "#7a2a3a";
  } else if (who === "kenjaku") {
    skin = ["#f3d6bf", "#caa086", "#ffeede"];
    hairC = ["#35484d", "#0b1316", "#7a9aa0"];
    cloth = ["#3a2e46", "#120d1a", "#c9a6ff"];
    pants = ["#2a2236", "#0e0a14", "#8a6ad8"];
    iris = "#2a1a30";
    browC = "#1c2a2e";
  } else if (who === "gon") {
    skin = ["#f2c9a0", "#d09868", "#ffe6c8"];
    hairC = ["#2a2d46", "#10121f", "#5f8a78"];
    cloth = ["#58b24a", "#2f7a2c", "#a8f090"];
    pants = ["#2f7a3c", "#154a22", "#6ac078"];
    shoe = ["#6a3a1c", "#2e1608", "#a8683a"];
    iris = "#e0a020";
    browC = "#14162a";
  } else if (who === "killua") {
    skin = ["#fbe8dc", "#e0b8a8", "#fff6ee"];
    hairC = ["#f4f3ff", "#b8b4e0", "#ffffff"];
    cloth = ["#eceaf8", "#a8a4c8", "#ffffff"];
    pants = ["#3a4470", "#181e3c", "#8a9ae0"];
    shoe = ["#2a3060", "#10143a", "#6a78d8"];
    iris = "#8a90e8";
    browC = "#9a96c8";
  } else if (who === "illumi") {
    skin = ["#f2e8ee", "#d0c0cc", "#fff8fa"];
    hairC = ["#1a1824", "#06050a", "#5a5a82"];
    cloth = ["#26232f", "#0a0910", "#7a78a8"];
    pants = ["#201e2a", "#08070e", "#6a68a0"];
    iris = "#101018";
    browC = "#14121c";
  } else if (who === "alluka") {
    skin = ["#f6dcc6", "#d8a888", "#fff0e0"];
    hairC = ["#1f1c2a", "#08070c", "#5a5a7a"];
    cloth = ["#e8dcf4", "#a898c8", "#ffffff"];
    pants = ["#e8dcf4", "#a898c8", "#ffffff"];
    iris = "#5a3a8a";
    browC = "#14121c";
  } else if (who === "npc") {
    skin = NPC_SKIN[i % 4];
    hairC = NPC_HAIR[(i * 3) % 4];
    cloth = NPC_SHIRT[i % 6];
    pants = i % 2 ? ["#2b3470", "#10153a", "#6a78c8"] : ["#3a3a46", "#16161e", "#7a7a96"];
    browC = hairC[1];
  } else {
    browC = "#c8d0ee";
  }
  const steelC: C3 = ["#f2f6fb", "#8794aa", "#ffffff"];
  const glove: C3 = ["#ffffff", "#c4cedd", "#ffffff"];

  const vb = VB[view];
  const w = (size * vb[2]) / vb[3];
  const eLook: P = look;

  /* gradientes */
  const defs = (
    <defs>
      <Cel id={`${k}-skin`} c={skin} at={1} />
      <Cel id={`${k}-hair`} c={hairC} at={0.62} />
      <Cel id={`${k}-cloth`} c={cloth} at={0.72} />
      <Cel id={`${k}-pants`} c={pants} at={0.7} />
      <Cel id={`${k}-steel`} c={steelC} at={0.7} />
      <Cel id={`${k}-black`} c={["#1c1c26", "#0a0a12", "#5a5a82"]} />
      <Cel id={`${k}-navy`} c={["#2c3478", "#12183e", "#6a78d8"]} />
      <Cel id={`${k}-orange`} c={["#e0762a", "#9a4012", "#ffb878"]} />
      <Cel id={`${k}-brown`} c={["#8a5a2c", "#4a2a10", "#c89458"]} />
      <Cel id={`${k}-robe`} c={["#e9dfc6", "#b8a276", "#fffae8"]} />
      <Cel id={`${k}-red`} c={["#d12f45", "#8f1c2f", "#ff8a9a"]} />
      <Cel id={`${k}-white`} c={["#f6f2e8", "#c9c0aa", "#ffffff"]} />
      <Cel id={`${k}-belt`} c={["#e0952e", "#9a5a14", "#ffd890"]} />
      <radialGradient id="six-iris" cx="0.5" cy="0.45" r="0.6">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.35" stopColor="#bff0ff" />
        <stop offset="0.8" stopColor="#4cc4ff" />
        <stop offset="1" stopColor="#1a6fe0" />
      </radialGradient>
    </defs>
  );

  /* ---- cabelo / acessórios de cabeça por personagem ---- */
  const gojoHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes
        fill={`url(#${k}-hair)`}
        items={[
          [[178, 200], [190, 150], [96, 118], -18],
          [[188, 160], [222, 118], [132, 28], -16],
          [[212, 128], [256, 98], [196, -26], -14],
          [[246, 104], [296, 92], [262, -52], -10],
          [[286, 94], [336, 96], [330, -70], 10],
          [[324, 98], [372, 112], [408, -30], 14],
          [[360, 118], [406, 150], [476, 52], 16],
          [[396, 150], [426, 206], [500, 150], 14],
        ]}
      />
    </g>
  );
  const gojoBangs = (
    <Spikes
      fill={`url(#${k}-hair)`}
      items={[
        [[186, 176], [248, 150], [226, 206], 14],
        [[236, 150], [300, 146], [286, 214], -12],
        [[290, 146], [352, 150], [344, 208], 12],
        [[336, 150], [396, 166], [404, 204], -12],
        [[250, 148], [276, 146], [262, 196], 6],
      ]}
    />
  );
  const edHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes
        fill={`url(#${k}-hair)`}
        items={[
          [[200, 160], [236, 112], [170, 56], -12],
          [[234, 116], [274, 96], [232, 14], -10],
          [[270, 98], [318, 96], [300, 6], 10],
          [[314, 98], [362, 112], [380, 20], 12],
          [[352, 116], [404, 152], [456, 76], 12],
        ]}
      />
      <path d="M296 104 C268 40 336 26 316 -50 C356 22 330 62 320 108 Z" fill={`url(#${k}-hair)`} />
    </g>
  );
  const edBangs = (
    <g>
      <Spikes
        fill={`url(#${k}-hair)`}
        items={[
          [[192, 176], [230, 150], [212, 244], 6],
          [[226, 150], [268, 146], [260, 226], -6],
          [[262, 148], [304, 146], [296, 212], 4],
          [[300, 146], [342, 148], [340, 210], -4],
          [[336, 150], [378, 158], [372, 232], 6],
          [[372, 158], [408, 184], [406, 252], -6],
          [[168, 200], [200, 186], [172, 352], -10],
          [[402, 186], [432, 202], [436, 352], 10],
        ]}
      />
    </g>
  );
  const alHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes
        fill={`url(#${k}-hair)`}
        items={[
          [[196, 164], [236, 122], [190, 84], -10],
          [[232, 126], [280, 104], [250, 62], -8],
          [[278, 106], [326, 104], [312, 58], 8],
          [[322, 106], [372, 122], [392, 78], 10],
          [[362, 124], [408, 160], [440, 120], 8],
          [[198, 168], [236, 150], [220, 214], 6],
          [[236, 152], [280, 150], [272, 204], -6],
          [[280, 150], [322, 150], [330, 206], 6],
          [[320, 150], [366, 156], [372, 212], -6],
          [[364, 158], [404, 180], [400, 226], 6],
        ]}
      />
    </g>
  );
  const npcHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      {i % 3 === 1 && <Spikes fill={`url(#${k}-hair)`} items={[[[210, 140], [260, 104], [230, 50], -8], [[270, 102], [330, 100], [310, 40], 8], [[330, 104], [390, 140], [420, 70], 8]]} />}
      {i % 3 === 2 && <path d="M168 220 C150 300 170 360 196 380 C196 330 200 280 212 240 Z M432 220 C450 300 430 360 404 380 C404 330 400 280 388 240 Z" fill={`url(#${k}-hair)`} />}
    </g>
  );

  const nanHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes fill={`url(#${k}-hair)`} items={[[[204, 162], [248, 118], [200, 80], -8], [[244, 118], [296, 100], [270, 56], -6], [[292, 100], [350, 108], [346, 60], 8], [[346, 108], [402, 146], [420, 96], 8], [[196, 172], [246, 150], [212, 228], 8], [[240, 150], [296, 146], [260, 216], -8], [[290, 146], [352, 150], [328, 202], 8]]} />
    </g>
  );
  const itaHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes fill={`url(#${k}-hair)`} items={[[[200, 160], [236, 116], [186, 66], -10], [[236, 120], [282, 100], [258, 44], -8], [[282, 100], [332, 102], [332, 38], 8], [[326, 104], [372, 120], [408, 66], 10], [[360, 124], [408, 162], [446, 116], 10], [[216, 160], [262, 146], [238, 200], 6], [[262, 146], [318, 146], [298, 204], -6], [[316, 148], [374, 160], [360, 206], 6]]} />
    </g>
  );
  const sukHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes fill={`url(#${k}-hair)`} items={[[[186, 176], [216, 126], [130, 84], -14], [[214, 128], [250, 104], [186, 24], -14], [[246, 106], [290, 96], [262, -20], -10], [[286, 96], [334, 98], [338, -30], 10], [[330, 100], [372, 114], [418, 10], 14], [[362, 122], [406, 154], [472, 88], 14], [[396, 160], [428, 214], [490, 190], 12], [[210, 160], [256, 148], [234, 214], 6], [[262, 148], [320, 148], [304, 210], -6], [[316, 148], [376, 160], [364, 214], 6]]} />
    </g>
  );
  const kenHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <circle cx={300} cy={72} r={46} fill={`url(#${k}-hair)`} />
      <rect x={262} y={104} width={76} height={14} rx={6} fill="#c8a24a" />
      <Spikes fill={`url(#${k}-hair)`} items={[[[196, 170], [240, 150], [204, 250], 8], [[236, 150], [296, 146], [268, 226], -8], [[290, 146], [352, 150], [336, 214], 8], [[346, 152], [406, 180], [404, 254], 8]]} />
    </g>
  );
  const kenBack = who === "kenjaku" ? <path d="M176 210 C130 330 146 500 196 640 C214 520 214 380 232 270 Z M424 210 C470 330 454 500 404 640 C386 520 386 380 368 270 Z" fill={`url(#${k}-hair)`} /> : null;
  const sukArms =
    who === "sukuna" ? (
      <g>
        <Limb x={214} y={500} a={arm2L.a} el={arm2L.el} dir={-1} c={skin} hand={skin} w={50} />
        <Limb x={386} y={500} a={arm2R.a} el={arm2R.el} dir={1} c={skin} hand={skin} w={50} />
      </g>
    ) : null;

  const gonHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes fill={`url(#${k}-hair)`} items={[[[196, 170], [226, 124], [150, 70], -12], [[226, 126], [262, 104], [196, 24], -12], [[258, 106], [306, 98], [262, -30], -8], [[302, 98], [350, 102], [352, -36], 8], [[346, 104], [392, 128], [430, 0], 12], [[386, 136], [420, 184], [482, 118], 12], [[176, 210], [196, 168], [118, 190], -10], [[208, 170], [244, 150], [226, 200], -4], [[240, 150], [282, 146], [262, 198], 4], [[276, 146], [322, 146], [304, 198], -4], [[316, 148], [362, 152], [348, 200], 4], [[352, 154], [398, 172], [384, 208], -4]]} />
    </g>
  );
  const kilHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <Spikes fill={`url(#${k}-hair)`} items={[[[190, 176], [220, 120], [128, 100], -14], [[216, 122], [254, 100], [170, 40], -14], [[250, 104], [300, 92], [240, 10], -10], [[298, 94], [352, 98], [330, 6], 10], [[346, 100], [392, 124], [430, 24], 14], [[384, 136], [424, 186], [480, 130], 14], [[200, 170], [250, 148], [204, 244], 10], [[244, 148], [296, 146], [276, 196], -8], [[292, 146], [350, 150], [322, 196], 8], [[344, 152], [404, 176], [406, 246], 10], [[176, 210], [202, 196], [172, 312], -8], [[402, 196], [428, 212], [434, 314], 8]]} />
    </g>
  );
  const illHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <path d="M172 210 C146 340 156 560 184 710 L228 700 C214 560 222 400 234 252 Z" fill={`url(#${k}-hair)`} />
      <path d="M428 210 C454 340 444 560 416 710 L372 700 C386 560 378 400 366 252 Z" fill={`url(#${k}-hair)`} />
      <Spikes fill={`url(#${k}-hair)`} items={[[[196, 170], [296, 144], [240, 188], 6], [[304, 144], [404, 170], [360, 188], -6]]} />
      <path d="M300 112 L300 160" stroke={hairC[2]} strokeWidth={4} strokeOpacity={0.6} />
    </g>
  );
  const illBack = who === "illumi" ? <path d="M176 220 C140 400 150 700 190 860 L260 840 C236 640 236 420 250 280 Z M424 220 C460 400 450 700 410 860 L340 840 C364 640 364 420 350 280 Z" fill={`url(#${k}-hair)`} /> : null;
  const allHair = (
    <g>
      <path d={CAP} fill={`url(#${k}-hair)`} />
      <path d="M168 220 C146 320 160 420 190 470 C200 400 204 320 212 250 Z M432 220 C454 320 440 420 410 470 C400 400 396 320 388 250 Z" fill={`url(#${k}-hair)`} />
      <Spikes fill={`url(#${k}-hair)`} items={[[[196, 170], [300, 144], [256, 206], 6], [[300, 144], [404, 170], [346, 206], -6]]} />
    </g>
  );

  /* ---- corpo ---- */
  const legL = <Limb x={255} y={640} a={legSpread} el={-2} dir={-1} l1={165} l2={165} w={74} c={who === "edward" ? ["#2a2a34", "#14141c", "#6a6a8a"] : who === "gon" || who === "killua" || who === "alluka" ? skin : pants} foot={shoe} />;
  const legR = (
    <Limb x={345} y={640} a={legSpread} el={-2} dir={1} l1={165} l2={165} w={74} c={who === "edward" && steel ? steelC : who === "gon" || who === "killua" || who === "alluka" ? skin : pants} foot={who === "edward" && steel ? steelC : shoe} />
  );

  let torso: React.ReactNode;
  let armLNode: React.ReactNode;
  let armRNode: React.ReactNode;
  if (who === "gojo") {
    torso = (
      <g>
        <path d="M188 382 C188 346 244 332 300 332 C356 332 412 346 412 382 L404 676 L196 676 Z" fill={`url(#${k}-cloth)`} />
        <path d="M300 372 L300 676" stroke={cloth[2]} strokeWidth={4} strokeOpacity={0.5} />
        <path d="M214 560 C250 590 350 590 386 560" stroke={cloth[1]} strokeWidth={9} strokeOpacity={0.5} fill="none" />
        <path d="M236 352 L246 306 C276 322 324 322 354 306 L364 352 C340 378 260 378 236 352 Z" fill={`url(#${k}-cloth)`} />
        <path d="M246 306 C276 322 324 322 354 306 L356 316 C324 332 276 332 244 316 Z" fill={cloth[2]} fillOpacity={0.35} />
      </g>
    );
    armLNode = <Limb x={200} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={400} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  } else if (who === "edward") {
    torso = (
      <g>
        <path d="M176 386 C176 352 238 338 300 338 C362 338 424 352 424 386 L456 706 L144 706 Z" fill={`url(#${k}-cloth)`} />
        <path d="M262 342 C262 440 288 560 300 640 C312 560 338 440 338 342 C320 360 280 360 262 342 Z" fill={`url(#${k}-black)`} />
        <path d="M262 342 L300 372 L338 342 L330 318 L300 346 L270 318 Z" fill={`url(#${k}-black)`} />
        <path d="M150 640 L450 640 L456 676 L144 676 Z" fill={`url(#${k}-belt)`} />
        <rect x={284} y={638} width={32} height={40} rx={6} fill="#f2c36a" />
        <path d="M176 386 L206 700 M424 386 L394 700" stroke={cloth[1]} strokeWidth={6} strokeOpacity={0.45} />
        <path d="M206 352 L172 330 L170 386 L206 392 Z M394 352 L428 330 L430 386 L394 392 Z" fill={`url(#${k}-cloth)`} />
      </g>
    );
    armLNode = <Limb x={196} y={394} a={aL.a} el={aL.el} dir={-1} c={steel ? steelC : cloth} hand={steel ? steelC : glove} w={56} />;
    armRNode = <Limb x={404} y={394} a={aR.a} el={aR.el} dir={1} c={cloth} hand={glove} w={56} />;
  } else if (who === "alphonse") {
    torso = (
      <g>
        <path d="M196 384 C196 350 246 336 300 336 C354 336 404 350 404 384 L398 672 L202 672 Z" fill={`url(#${k}-cloth)`} />
        <path d="M262 342 C270 366 330 366 338 342 L330 330 C310 348 290 348 270 330 Z" fill={`url(#${k}-cloth)`} />
        <path d="M200 560 C250 584 350 584 400 560" stroke={cloth[1]} strokeWidth={8} strokeOpacity={0.4} fill="none" />
      </g>
    );
    armLNode = <Limb x={204} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={396} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  } else if (who === "gon") {
    torso = (
      <g>
        <path d="M194 384 C194 350 246 336 300 336 C354 336 406 350 406 384 L402 650 L198 650 Z" fill={`url(#${k}-cloth)`} />
        <path d="M300 372 L300 650" stroke={cloth[2]} strokeWidth={4} strokeOpacity={0.5} />
        <path d="M214 350 L250 340 L262 650 L224 650 Z M386 350 L350 340 L338 650 L376 650 Z" fill={`url(#${k}-brown)`} />
        <path d="M200 628 L400 628 L416 748 L184 748 Z" fill={`url(#${k}-pants)`} />
        <path d="M300 640 L300 748" stroke={pants[1]} strokeWidth={5} strokeOpacity={0.6} />
      </g>
    );
    armLNode = <Limb x={202} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={398} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  } else if (who === "killua") {
    torso = (
      <g>
        <path d="M196 384 C196 350 246 336 300 336 C354 336 404 350 404 384 L398 640 L202 640 Z" fill={`url(#${k}-cloth)`} />
        <path d="M200 632 L400 632 L412 740 L188 740 Z" fill={`url(#${k}-pants)`} />
        <path d="M206 560 C250 584 350 584 394 560" stroke={cloth[1]} strokeWidth={8} strokeOpacity={0.4} fill="none" />
      </g>
    );
    armLNode = <Limb x={204} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={396} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  } else if (who === "illumi") {
    torso = (
      <g>
        <path d="M176 384 C176 350 240 338 300 338 C360 338 424 350 424 384 L452 966 L148 966 Z" fill={`url(#${k}-cloth)`} />
        <path d="M300 372 L300 966" stroke={cloth[2]} strokeWidth={4} strokeOpacity={0.45} />
        <path d="M236 350 L252 300 C282 318 318 318 348 300 L364 350 C336 380 264 380 236 350 Z" fill={`url(#${k}-cloth)`} />
      </g>
    );
    armLNode = <Limb x={184} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} w={58} />;
    armRNode = <Limb x={416} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} w={58} />;
  } else if (who === "alluka") {
    torso = (
      <g>
        <path d="M204 384 C204 350 248 336 300 336 C352 336 396 350 396 384 L392 560 L430 790 L170 790 L208 560 Z" fill={`url(#${k}-cloth)`} />
        <path d="M208 560 C250 584 350 584 392 560" stroke={cloth[1]} strokeWidth={8} strokeOpacity={0.4} fill="none" />
      </g>
    );
    armLNode = <Limb x={208} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={392} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  } else if (who === "nanami") {
    torso = (
      <g>
        <path d="M186 382 C186 346 244 332 300 332 C356 332 414 346 414 382 L408 690 L192 690 Z" fill={`url(#${k}-cloth)`} />
        <path d="M262 338 L300 580 L338 338 L300 372 Z" fill={`url(#${k}-white)`} />
        <path d="M290 372 L310 372 L318 560 L300 588 L282 560 Z" fill="#d9a62a" />
        <path d="M236 346 L264 338 L290 520 L240 470 Z M364 346 L336 338 L310 520 L360 470 Z" fill={cloth[1]} fillOpacity={0.55} />
      </g>
    );
    armLNode = <Limb x={198} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={402} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  } else if (who === "itadori") {
    torso = (
      <g>
        <path d="M194 384 C194 350 246 336 300 336 C354 336 406 350 406 384 L400 676 L200 676 Z" fill={`url(#${k}-cloth)`} />
        <path d="M262 340 L300 560 L338 340 C318 362 282 362 262 340 Z" fill={`url(#${k}-red)`} />
        <path d="M300 372 L300 676" stroke={cloth[2]} strokeWidth={4} strokeOpacity={0.5} />
      </g>
    );
    armLNode = <Limb x={202} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={398} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  } else if (who === "sukuna") {
    torso = (
      <g>
        <path d="M196 384 C196 350 248 336 300 336 C352 336 404 350 404 384 L398 640 L202 640 Z" fill={`url(#${k}-skin)`} />
        <path d="M224 408 C250 470 270 520 300 580 C330 520 350 470 376 408 M262 400 L300 470 L338 400 M232 540 C262 560 338 560 368 540" stroke="#1a1418" strokeWidth={9} strokeLinecap="round" fill="none" />
        <path d="M168 620 L432 620 L456 780 L144 780 Z" fill={`url(#${k}-cloth)`} />
        <path d="M172 612 L428 612 L430 652 L170 652 Z" fill="#1c1418" />
        <path d="M172 652 L428 652 L430 668 L170 668 Z" fill="#a62535" />
        <path d="M216 336 L264 340 L300 402 L336 340 L384 336 L370 372 L300 440 L230 372 Z" fill={`url(#${k}-cloth)`} />
      </g>
    );
    armLNode = <Limb x={204} y={392} a={aL.a} el={aL.el} dir={-1} c={skin} hand={skin} w={56} />;
    armRNode = <Limb x={396} y={392} a={aR.a} el={aR.el} dir={1} c={skin} hand={skin} w={56} />;
  } else if (who === "kenjaku") {
    torso = (
      <g>
        <path d="M168 386 C168 350 240 338 300 338 C360 338 432 350 432 386 L474 966 L126 966 Z" fill={`url(#${k}-cloth)`} />
        <path d="M232 350 L432 446 L474 966 L396 966 Z" fill={`url(#${k}-robe)`} />
        <path d="M240 352 L432 448" stroke="#c8a24a" strokeWidth={10} />
        <path d="M300 372 L300 966" stroke={cloth[2]} strokeWidth={4} strokeOpacity={0.4} />
      </g>
    );
    armLNode = <Limb x={178} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} w={62} />;
    armRNode = <Limb x={422} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} w={62} />;
  } else {
    torso = (
      <g>
        <path d="M200 384 C200 350 248 336 300 336 C352 336 400 350 400 384 L394 668 L206 668 Z" fill={`url(#${k}-cloth)`} />
        {i % 2 === 0 && <path d="M200 520 L400 520 L398 548 L202 548 Z" fill="#ffffff" fillOpacity={0.35} />}
      </g>
    );
    armLNode = <Limb x={206} y={392} a={aL.a} el={aL.el} dir={-1} c={cloth} hand={skin} />;
    armRNode = <Limb x={394} y={392} a={aR.a} el={aR.el} dir={1} c={cloth} hand={skin} />;
  }

  /* ---- trança do Edward (atrás do corpo) ---- */
  const braid =
    who === "edward" ? (
      <g>
        {Array.from({ length: 6 }, (_, n) => (
          <g key={n}>
            <ellipse cx={186 - n * 3 + Math.sin(f / 26 + n) * 2} cy={330 + n * 46} rx={28 - n * 1.5} ry={30} fill={hairC[1]} />
            <ellipse cx={183 - n * 3 + Math.sin(f / 26 + n) * 2} cy={326 + n * 46} rx={24 - n * 1.5} ry={26} fill={hairC[0]} />
          </g>
        ))}
        <circle cx={172} cy={604} r={11} fill="#d8323a" />
        <path d="M156 610 L172 660 L190 610 Z" fill={hairC[0]} />
      </g>
    ) : null;

  /* ---- venda do Gojo ---- */
  const blind =
    who === "gojo" ? (
      <g transform={`translate(0 ${-off * 120}) rotate(${-off * 14} 300 180)`} opacity={1 - off * 0.9}>
        <path d="M168 192 C230 172 370 172 432 192 L434 246 C370 262 230 262 166 246 Z" fill={`url(#${k}-black)`} />
        <path d="M176 196 C236 180 364 180 424 196" stroke="#6a6a96" strokeWidth={3} strokeOpacity={0.6} fill="none" />
      </g>
    ) : null;

  const headBlock = (
    <g transform={`rotate(${tilt} 300 330)`}>
      {who === "gojo" || who === "edward" ? null : null}
      <ellipse cx={170} cy={232} rx={22} ry={30} fill={`url(#${k}-skin)`} />
      <ellipse cx={430} cy={232} rx={22} ry={30} fill={`url(#${k}-skin)`} />
      <path d={HEAD} fill={`url(#${k}-skin)`} />
      <path d="M428 215 C428 285 372 334 300 334 C344 306 388 262 398 196 C414 200 424 206 428 215 Z" fill={skin[1]} opacity={0.5} />
      <path d="M176 230 C180 280 222 322 262 332 C226 318 196 280 182 232 Z" fill={skin[2]} opacity={0.5} />
      <ellipse cx={226} cy={268} rx={26} ry={14} fill="#ff7a6a" opacity={0.22} />
      <ellipse cx={374} cy={268} rx={26} ry={14} fill="#ff7a6a" opacity={0.22} />
      <path d="M294 248 Q304 262 298 268" stroke={skin[1]} strokeWidth={5} strokeLinecap="round" fill="none" />
      <Eyes k={k} e={who === "gojo" && off > 0.05 ? { ...e, eye: "six" } : who === "gojo" ? { ...e, eye: "six" } : e} iris={iris} look={eLook} blink={blink} skin={skin} glow={glow * (who === "gojo" ? 0.4 + off : 1)} />
      {who !== "gojo" || off > 0.4 ? <Brows e={e} color={browC} /> : null}
      <Mouth kind={e.mouth} />
      {who === "nanami" && (
        <g>
          <rect x={218} y={194} width={68} height={50} rx={12} fill="#2a1f10" fillOpacity={0.22} stroke="#3a2a14" strokeWidth={5} />
          <rect x={314} y={194} width={68} height={50} rx={12} fill="#2a1f10" fillOpacity={0.22} stroke="#3a2a14" strokeWidth={5} />
          <path d="M286 212 L314 212" stroke="#3a2a14" strokeWidth={5} />
        </g>
      )}
      {who === "sukuna" && (
        <g>
          <ellipse cx={252} cy={274} rx={16} ry={9} fill="#ffffff" />
          <ellipse cx={348} cy={274} rx={16} ry={9} fill="#ffffff" />
          <circle cx={252} cy={274} r={6} fill="#c4202e" />
          <circle cx={348} cy={274} r={6} fill="#c4202e" />
          <path d="M214 226 C236 240 252 262 262 296 C248 270 232 252 212 238 Z M386 226 C364 240 348 262 338 296 C352 270 368 252 388 238 Z" fill="#14121a" />
          <path d="M244 152 L356 152 L352 164 L248 164 Z M284 112 L316 112 L312 134 L288 134 Z" fill="#14121a" />
        </g>
      )}
      {who === "kenjaku" && (
        <g>
          <path d="M222 164 C262 176 338 176 378 164" stroke="#241a2c" strokeWidth={6} fill="none" />
          {Array.from({ length: 10 }, (_, n) => (
            <path key={n} d={`M${236 + n * 14} 154 L${236 + n * 14} 180`} stroke="#241a2c" strokeWidth={5} />
          ))}
        </g>
      )}
      {blind}
      <g transform={`rotate(${hairSway} 300 150)`}>
        {who === "gojo" && (
          <>
            {gojoHair}
            {gojoBangs}
          </>
        )}
        {who === "edward" && (
          <>
            {edHair}
            {edBangs}
          </>
        )}
        {who === "alphonse" && alHair}
        {who === "npc" && npcHair}
        {who === "nanami" && nanHair}
        {who === "itadori" && itaHair}
        {who === "sukuna" && sukHair}
        {who === "kenjaku" && kenHair}
        {who === "gon" && gonHair}
        {who === "killua" && kilHair}
        {who === "illumi" && illHair}
        {who === "alluka" && allHair}
      </g>
    </g>
  );

  return (
    <svg viewBox={`${vb[0]} ${vb[1]} ${vb[2]} ${vb[3]}`} style={{ width: w, height: size, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, ...style }}>
      <PaperFilterDefs />
      {defs}
      <g filter="url(#paper-grain)" stroke="none" transform={`translate(0 ${bob})`}>
        {kenBack}
        {illBack}
        {braid}
        {sukArms}
        {legL}
        {legR}
        {torso}
        {aL.a <= 100 && armLNode}
        {aR.a <= 100 && armRNode}
        <path d="M268 322 L332 322 L336 372 C312 386 288 386 264 372 Z" fill={`url(#${k}-skin)`} />
        {who === "gojo" && <path d="M240 356 L248 316 C276 332 324 332 352 316 L360 356 C336 380 264 380 240 356 Z" fill={`url(#${k}-cloth)`} />}
        {who === "gon" && <path d="M232 352 C240 318 360 318 368 352 C348 384 252 384 232 352 Z" fill={`url(#${k}-orange)`} />}
        {who === "killua" && <path d="M240 352 C250 312 350 312 360 352 C340 388 260 388 240 352 Z" fill={`url(#${k}-navy)`} />}
        {who === "itadori" && <path d="M222 352 C232 314 368 314 378 352 C358 388 242 388 222 352 Z" fill={`url(#${k}-red)`} />}
        {who === "nanami" && <path d="M250 350 L262 322 L300 372 L338 322 L350 350 L300 384 Z" fill={`url(#${k}-white)`} />}
        {who === "edward" && <path d="M246 352 L254 318 C278 336 322 336 346 318 L354 352 C330 376 270 376 246 352 Z" fill={`url(#${k}-black)`} />}
        {headBlock}
        {aL.a > 100 && armLNode}
        {aR.a > 100 && armRNode}
      </g>
    </svg>
  );
};

/* ----------------------------------------------------------------- Alphonse armadura (mesmo estilo) */
export const ToonArmor: React.FC<{ size?: number; view?: "full" | "bust" | "head"; eyes?: number; flip?: boolean; armL?: ArmPose; armR?: ArmPose; style?: React.CSSProperties }> = ({ size = 900, view = "full", eyes = 1, flip, armL = { a: 10, el: 10 }, armR = { a: 10, el: 10 }, style }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 30) * 2;
  const vb = VB[view];
  const w = (size * vb[2]) / vb[3];
  const st: C3 = ["#e6ecf6", "#7b879e", "#ffffff"];
  const dk: C3 = ["#9aa6bc", "#4a5570", "#dfe8f6"];
  const HELM = "M162 230 C162 140 222 84 300 84 C378 84 438 140 438 230 C438 312 380 352 300 352 C220 352 162 312 162 230 Z";
  return (
    <svg viewBox={`${vb[0]} ${vb[1]} ${vb[2]} ${vb[3]}`} style={{ width: w, height: size, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, ...style }}>
      <PaperFilterDefs />
      <defs>
        <Cel id="ar-st" c={st} />
        <Cel id="ar-dk" c={dk} />
        <Cel id="ar-red" c={["#d8323a", "#7a0c18", "#ff9a8a"]} />
        <radialGradient id="ar-eye" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.4" stopColor="#ffb070" />
          <stop offset="1" stopColor="#ff4a2a" />
        </radialGradient>
      </defs>
      <g filter="url(#paper-grain)" stroke="none" transform={`translate(0 ${bob})`}>
        <Limb x={232} y={640} a={4} el={-2} dir={-1} l1={170} l2={170} w={92} c={dk} foot={dk} />
        <Limb x={368} y={640} a={4} el={-2} dir={1} l1={170} l2={170} w={92} c={dk} foot={dk} />
        <path d="M150 396 C150 350 230 334 300 334 C370 334 450 350 450 396 L430 690 L170 690 Z" fill="url(#ar-st)" />
        <path d="M170 560 C240 600 360 600 430 560 L430 590 C360 636 240 636 170 590 Z" fill="url(#ar-dk)" />
        <path d="M160 660 L440 660 L436 704 L164 704 Z" fill="url(#ar-dk)" />
        <Limb x={170} y={400} a={armL.a} el={armL.el} dir={-1} l1={150} l2={140} w={84} c={st} hand={st} handR={52} />
        <Limb x={430} y={400} a={armR.a} el={armR.el} dir={1} l1={150} l2={140} w={84} c={st} hand={st} handR={52} />
        <ellipse cx={168} cy={410} rx={66} ry={48} fill="url(#ar-st)" />
        <ellipse cx={432} cy={410} rx={66} ry={48} fill="url(#ar-st)" />
        <path d="M250 330 L350 330 L356 392 L300 410 L244 392 Z" fill="url(#ar-dk)" />
        {/* crista e chifres */}
        <path d="M264 100 C244 30 300 -10 322 -80 C332 -4 352 56 340 104 Z" fill="url(#ar-red)" />
        <path d="M168 210 C124 190 106 140 118 92 C146 134 176 150 196 160 Z" fill="url(#ar-st)" />
        <path d="M432 210 C476 190 494 140 482 92 C454 134 424 150 404 160 Z" fill="url(#ar-st)" />
        <path d={HELM} fill="url(#ar-st)" />
        <path d="M222 232 L378 232 L372 268 L228 268 Z" fill="#0c0f18" />
        <ellipse cx={262} cy={250} rx={19} ry={9} fill="url(#ar-eye)" opacity={eyes} style={{ filter: `drop-shadow(0 0 ${14 * eyes}px #ff7a3a)` }} />
        <ellipse cx={338} cy={250} rx={19} ry={9} fill="url(#ar-eye)" opacity={eyes} style={{ filter: `drop-shadow(0 0 ${14 * eyes}px #ff7a3a)` }} />
        <path d="M244 284 L356 284 L346 336 L254 336 Z" fill="#0c0f18" fillOpacity={0.5} />
        <path d="M300 90 L300 232" stroke="#7b879e" strokeWidth={6} strokeOpacity={0.6} />
        <path d="M176 262 C200 300 240 322 262 338 M424 262 C400 300 360 322 338 338" stroke="#7b879e" strokeWidth={6} strokeOpacity={0.6} fill="none" />
        <path d="M268 286 L268 334 M300 286 L300 336 M332 286 L332 334" stroke="#9aa6bc" strokeWidth={5} strokeOpacity={0.7} />
      </g>
    </svg>
  );
};
