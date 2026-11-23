import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

/**
 * Cidade 3D texturizada (arranha-céus com janelas acesas, cruzamento, letreiros neon).
 * Texturas procedurais e determinísticas. Complementa Environment3D (Scene3D, Sky, Ground).
 */

const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
};

const tex = (c: HTMLCanvasElement, rx = 1, ry = 1, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

const WINDOW_TONES = ["#ffd9a0", "#ffc27a", "#9fe8ff", "#ffb0c8", "#fff1c8"];

/** Fachada + mapa emissivo (só as janelas acesas brilham). */
const facade = (seed: number, cols: number, rows: number, tint: string) => {
  const W = 64 * cols,
    H = 64 * rows;
  const a = mk(W, H);
  const e = mk(W, H);
  const grad = a.g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, tint);
  grad.addColorStop(1, "#0f1422");
  a.g.fillStyle = grad;
  a.g.fillRect(0, 0, W, H);
  e.g.fillStyle = "#000";
  e.g.fillRect(0, 0, W, H);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = c * 64 + 10,
        y = r * 64 + 12;
      const lit = random(`w${seed}-${r}-${c}`) > 0.42;
      const tone = WINDOW_TONES[Math.floor(random(`t${seed}-${r}-${c}`) * WINDOW_TONES.length)];
      a.g.fillStyle = lit ? tone : "#1a2236";
      a.g.fillRect(x, y, 44, 38);
      if (lit) {
        e.g.fillStyle = tone;
        e.g.fillRect(x, y, 44, 38);
      }
      a.g.fillStyle = "rgba(0,0,0,.35)";
      a.g.fillRect(x, y + 36, 44, 2);
    }
  return { map: tex(a.c), emissive: tex(e.c) };
};

/** Arranha-céu texturizado com janelas acesas e topo iluminado. */
export const Tower: React.FC<{
  position: [number, number, number];
  size?: [number, number, number];
  seed?: number;
  tint?: string;
}> = ({ position, size = [4, 12, 4], seed = 1, tint = "#3a4668" }) => {
  const f = useMemo(
    () => facade(seed, Math.max(2, Math.round(size[0] * 1.2)), Math.max(3, Math.round(size[1] * 0.9)), tint),
    [seed, size, tint],
  );
  return (
    <group position={position}>
      <mesh position={[0, size[1] / 2, 0]}>
        <boxGeometry args={size} />
        <meshStandardMaterial map={f.map} emissiveMap={f.emissive} emissive="#ffffff" emissiveIntensity={1.15} roughness={0.8} />
      </mesh>
      <mesh position={[0, size[1] + 0.25, 0]}>
        <boxGeometry args={[size[0] * 0.8, 0.5, size[2] * 0.8]} />
        <meshStandardMaterial color="#2a3350" roughness={0.9} />
      </mesh>
      <mesh position={[size[0] * 0.25, size[1] + 1.1, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.6, 6]} />
        <meshStandardMaterial color="#ff3b3b" emissive="#ff3b3b" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
};

/** Asfalto com faixas do cruzamento diagonal estilo "scramble". */
export const CrossingRoad: React.FC<{ size?: number }> = ({ size = 46 }) => {
  const map = useMemo(() => {
    const { c, g } = mk(1024, 1024);
    g.fillStyle = "#23262d";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 9000; i++) {
      const v = 30 + random(`as${i}`) * 26;
      g.fillStyle = `rgba(${v},${v},${v + 4},.55)`;
      g.fillRect(random(`ax${i}`) * 1024, random(`ay${i}`) * 1024, 2, 2);
    }
    g.fillStyle = "#e9e6dc";
    // faixas de pedestre nos quatro lados
    for (let k = 0; k < 11; k++) {
      g.fillRect(300 + k * 42, 40, 26, 190);
      g.fillRect(300 + k * 42, 794, 26, 190);
      g.fillRect(40, 300 + k * 42, 190, 26);
      g.fillRect(794, 300 + k * 42, 190, 26);
    }
    // diagonais do scramble
    g.save();
    g.translate(512, 512);
    g.rotate(Math.PI / 4);
    for (let k = -5; k <= 5; k++) g.fillRect(-300, k * 52 - 13, 600, 26);
    g.restore();
    return tex(c);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={map} roughness={0.85} />
    </mesh>
  );
};

/** Letreiro neon (emissivo) com texto. */
export const NeonSign: React.FC<{
  position: [number, number, number];
  text: string;
  color?: string;
  w?: number;
  h?: number;
  rotY?: number;
}> = ({ position, text, color = "#ff3d81", w = 4, h = 1.2, rotY = 0 }) => {
  const map = useMemo(() => {
    const { c, g } = mk(512, 160);
    g.fillStyle = "#0b0d16";
    g.fillRect(0, 0, 512, 160);
    g.strokeStyle = color;
    g.lineWidth = 6;
    g.strokeRect(8, 8, 496, 144);
    g.fillStyle = color;
    g.font = "bold 92px Impact, Arial Black, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 86);
    return tex(c);
  }, [text, color]);
  return (
    <mesh position={position} rotation={[0, rotY, 0]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={1.4} />
    </mesh>
  );
};

/** Quarteirão de Shibuya: ruas em cruz com torres dos dois lados e letreiros. */
export const ShibuyaBlock: React.FC<{ tint?: string }> = ({ tint = "#4a3a63" }) => {
  const towers = useMemo(() => {
    const list: { p: [number, number, number]; s: [number, number, number]; seed: number }[] = [];
    let seed = 1;
    for (const sx of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const h = 9 + random(`h${sx}${i}`) * 18;
        list.push({ p: [sx * (16 + random(`o${sx}${i}`) * 2), 0, -14 - i * 7], s: [5 + random(`w${sx}${i}`) * 2, h, 5.5], seed: seed++ });
        list.push({ p: [sx * (17 + random(`q${sx}${i}`) * 2), 0, 14 + i * 7], s: [5, h * 0.85, 5.5], seed: seed++ });
      }
    for (let i = 0; i < 7; i++) {
      list.push({ p: [-15 + i * 5.2, 0, -48 - (i % 2) * 1.4], s: [4.4, 14 + random(`b${i}`) * 16, 4.4], seed: seed++ });
    }
    return list;
  }, []);
  return (
    <>
      <CrossingRoad />
      {towers.map((t, i) => (
        <Tower key={i} position={t.p} size={t.s} seed={t.seed} tint={tint} />
      ))}
      <NeonSign position={[-13.4, 5.5, -9]} rotY={Math.PI / 2} text="SHIBUYA" color="#ff3d81" w={6} h={1.9} />
      <NeonSign position={[13.4, 7.2, -14]} rotY={-Math.PI / 2} text="SCRAMBLE" color="#38e8ff" w={6} h={1.9} />
      <NeonSign position={[-13.4, 9.5, -22]} rotY={Math.PI / 2} text="TOKYO" color="#ffb800" w={5} h={1.6} />
    </>
  );
};
