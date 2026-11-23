import React from "react";
import * as THREE from "three";

/**
 * Texturas procedurais (determinísticas — mesmo resultado em todo frame/render).
 * Todas retornam THREE.CanvasTexture; cacheie com useMemo no componente.
 */

const rng = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
};

const makeCanvas = (size: number) => {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return { c, g: c.getContext("2d")! };
};

const finish = (c: HTMLCanvasElement, repeat = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

/** Ruído por valor suave, soma de oitavas — usado como base de relevo. */
const noiseField = (size: number, seed: number, octaves = 5) => {
  const r = rng(seed);
  const grids = Array.from({ length: octaves }, (_, o) => {
    const n = 4 * 2 ** o;
    return { n, v: Array.from({ length: (n + 1) * (n + 1) }, () => r()) };
  });
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const sample = (x: number, y: number) => {
    let sum = 0,
      amp = 1,
      tot = 0;
    for (const { n, v } of grids) {
      const gx = (x / size) * n,
        gy = (y / size) * n;
      const x0 = Math.floor(gx) % n,
        y0 = Math.floor(gy) % n;
      const fx = smooth(gx - Math.floor(gx)),
        fy = smooth(gy - Math.floor(gy));
      const i = (a: number, b: number) => v[(b % (n + 1)) * (n + 1) + (a % (n + 1))];
      const top = i(x0, y0) * (1 - fx) + i(x0 + 1, y0) * fx;
      const bot = i(x0, y0 + 1) * (1 - fx) + i(x0 + 1, y0 + 1) * fx;
      sum += (top * (1 - fy) + bot * fy) * amp;
      tot += amp;
      amp *= 0.5;
    }
    return sum / tot;
  };
  return sample;
};

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** Rocha rugosa: ruído multi-oitava + rachaduras escuras. */
export const rockTexture = (seed = 7, base: [number, number, number] = [112, 104, 98], size = 512) => {
  const { c, g } = makeCanvas(size);
  const n = noiseField(size, seed);
  const img = g.createImageData(size, size);
  const dark = [base[0] * 0.45, base[1] * 0.45, base[2] * 0.45];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = n(x, y);
      const col = mix(dark, base as number[], Math.min(1, v * 1.5));
      const k = (y * size + x) * 4;
      img.data[k] = col[0];
      img.data[k + 1] = col[1];
      img.data[k + 2] = col[2];
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const r = rng(seed + 1);
  g.strokeStyle = "rgba(20,16,14,.45)";
  g.lineWidth = 1.5;
  for (let i = 0; i < 28; i++) {
    let x = r() * size,
      y = r() * size;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (r() - 0.5) * 70;
      y += (r() - 0.5) * 70;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return finish(c, 2);
};

/** Madeira (tábuas com veios) ou pedra arquitetônica (blocos com argamassa). */
export const architecturalTexture = (kind: "wood" | "stone" = "stone", seed = 3, size = 512) => {
  const { c, g } = makeCanvas(size);
  const r = rng(seed);
  if (kind === "wood") {
    const planks = 8,
      h = size / planks;
    for (let p = 0; p < planks; p++) {
      const tone = 88 + r() * 40;
      g.fillStyle = `rgb(${tone + 40},${tone},${tone - 38})`;
      g.fillRect(0, p * h, size, h);
      g.strokeStyle = "rgba(50,28,12,.35)";
      for (let l = 0; l < 14; l++) {
        const y = p * h + r() * h;
        g.lineWidth = 0.6 + r();
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(size * 0.3, y + (r() - 0.5) * 8, size * 0.7, y + (r() - 0.5) * 8, size, y);
        g.stroke();
      }
      g.fillStyle = "rgba(25,12,4,.7)";
      g.fillRect(0, p * h, size, 2);
    }
  } else {
    g.fillStyle = "#3b3935";
    g.fillRect(0, 0, size, size);
    const rows = 8,
      h = size / rows;
    for (let row = 0; row < rows; row++) {
      let x = -(r() * 60);
      while (x < size) {
        const w = 70 + r() * 70;
        const t = 120 + r() * 50;
        g.fillStyle = `rgb(${t},${t - 6},${t - 14})`;
        g.fillRect(x + 3, row * h + 3, w - 6, h - 6);
        // leve sombreado do bloco
        const grad = g.createLinearGradient(x, row * h, x, row * h + h);
        grad.addColorStop(0, "rgba(255,255,255,.12)");
        grad.addColorStop(1, "rgba(0,0,0,.22)");
        g.fillStyle = grad;
        g.fillRect(x + 3, row * h + 3, w - 6, h - 6);
        x += w;
      }
    }
  }
  return finish(c, 1);
};

/** Grama estilizada: base verde + lâminas curtas em tons variados. */
export const grassTexture = (seed = 11, size = 512) => {
  const { c, g } = makeCanvas(size);
  const r = rng(seed);
  g.fillStyle = "#3f7a2e";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 4500; i++) {
    const x = r() * size,
      y = r() * size;
    const l = 6 + r() * 12;
    const hue = 85 + r() * 40,
      light = 24 + r() * 28;
    g.strokeStyle = `hsl(${hue} 55% ${light}%)`;
    g.lineWidth = 1 + r() * 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (r() - 0.5) * 6, y - l * 0.6, x + (r() - 0.5) * 10, y - l);
    g.stroke();
  }
  return finish(c, 1);
};

/** Céu em degradê vertical (nunca preto chapado). */
export type SkyMood = "crepusculo" | "dourado" | "noite" | "carmesim";
export const SKY_STOPS: Record<SkyMood, string[]> = {
  crepusculo: ["#1c2b5e", "#6a4a8c", "#d9728a", "#ffb27a"],
  dourado: ["#4f8fd6", "#9cc3e6", "#ffd89a", "#ffb04a"],
  noite: ["#0a1030", "#17285a", "#2c4580", "#5b78b0"],
  carmesim: ["#2a0a14", "#7a1426", "#c2402f", "#ff8a4a"],
};
export const skyTexture = (mood: SkyMood = "crepusculo", size = 1024) => {
  const { c, g } = makeCanvas(size);
  const grad = g.createLinearGradient(0, 0, 0, size);
  SKY_STOPS[mood].forEach((col, i, a) => grad.addColorStop(i / (a.length - 1), col));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/**
 * Filtro SVG de textura fina de papel/linho. Coloque <PaperFilterDefs /> uma vez e
 * aplique `style={{ filter: "url(#paper-grain)" }}` — ou use <PaperOverlay /> sobre a cena.
 * (Nunca é blur: feTurbulence só adiciona grão.)
 */
export const PaperFilterDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <defs>
      <filter id="paper-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.7" numOctaves={3} seed={4} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0.9 -0.28" result="g" />
        <feComposite in="g" in2="SourceGraphic" operator="in" result="gin" />
        <feBlend in="SourceGraphic" in2="gin" mode="multiply" />
      </filter>
      <filter id="linen-weave" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.9" numOctaves={2} seed={9} result="n" />
        <feColorMatrix in="n" type="saturate" values="0" result="m" />
        <feBlend in="SourceGraphic" in2="m" mode="soft-light" />
      </filter>
    </defs>
  </svg>
);

/** Camada de grão de papel sobre qualquer cena 2D (overlay, pointer-events none). */
export const PaperOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.35 }) => (
  <>
    <PaperFilterDefs />
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
        mixBlendMode: "multiply",
        background: "#e9dfc9",
        filter: "url(#paper-grain)",
      }}
    />
  </>
);
