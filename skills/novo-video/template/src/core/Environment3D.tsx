import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { SkyMood, SKY_STOPS, architecturalTexture, grassTexture, rockTexture, skyTexture } from "./Textures";

/** Céu atmosférico: esfera invertida com degradê (nunca preto chapado). */
export const Sky: React.FC<{ mood?: SkyMood }> = ({ mood = "crepusculo" }) => {
  const map = useMemo(() => skyTexture(mood), [mood]);
  // estrelas como pontos 3D nítidos (a textura do céu é ampliada demais para desenhá-las)
  const stars = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const az = random(`sa${i}`) * Math.PI * 2;
      const el = 0.08 + random(`se${i}`) * 1.0; // acima do horizonte
      arr[i * 3] = Math.cos(az) * Math.cos(el) * 85;
      arr[i * 3 + 1] = Math.sin(el) * 85;
      arr[i * 3 + 2] = Math.sin(az) * Math.cos(el) * 85;
    }
    return arr;
  }, []);
  return (
    <>
      <mesh>
        <sphereGeometry args={[90, 32, 24]} />
        <meshBasicMaterial map={map} side={THREE.BackSide} fog={false} />
      </mesh>
      {mood === "noite" && (
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[stars, 3]} />
          </bufferGeometry>
          <pointsMaterial color="#ffffff" size={3} sizeAttenuation={false} fog={false} transparent opacity={0.85} />
        </points>
      )}
    </>
  );
};

/** Árvore estilizada: tronco + aglomerado de esferas sombreadas. */
export const Tree: React.FC<{ position: [number, number, number]; scale?: number; seed?: number; leaf?: string }> = ({
  position,
  scale = 1,
  seed = 1,
  leaf = "#3f8f3a",
}) => {
  const blobs = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        p: [(random(`tx${seed}${i}`) - 0.5) * 1.6, 1.8 + random(`ty${seed}${i}`) * 1.3, (random(`tz${seed}${i}`) - 0.5) * 1.6] as [number, number, number],
        r: 0.7 + random(`tr${seed}${i}`) * 0.55,
        shade: 0.75 + random(`ts${seed}${i}`) * 0.5,
      })),
    [seed],
  );
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.26, 1.8, 10]} />
        <meshStandardMaterial color="#5a3b22" roughness={1} />
      </mesh>
      {blobs.map((b, i) => (
        <mesh key={i} position={b.p} castShadow>
          <sphereGeometry args={[b.r, 20, 16]} />
          <meshStandardMaterial color={new THREE.Color(leaf).multiplyScalar(b.shade)} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
};

/** Rocha 3D esculpida: icosaedro deformado por ruído, com textura rugosa. */
export const Rock: React.FC<{ position: [number, number, number]; scale?: number; seed?: number }> = ({
  position,
  scale = 1,
  seed = 1,
}) => {
  const tex = useMemo(() => rockTexture(seed + 7), [seed]);
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 3);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = random(`rk${seed}${Math.round(v.x * 4)}${Math.round(v.y * 4)}${Math.round(v.z * 4)}`);
      v.multiplyScalar(0.82 + n * 0.3);
      v.y *= 0.8;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }, [seed]);
  return (
    <mesh geometry={geo} position={position} scale={scale} castShadow receiveShadow>
      <meshStandardMaterial map={tex} roughness={0.95} flatShading />
    </mesh>
  );
};

/** Chão: grama estilizada ou pedra arquitetônica. */
export const Ground: React.FC<{ kind?: "grass" | "stone" | "wood" }> = ({ kind = "grass" }) => {
  const map = useMemo(
    () => (kind === "grass" ? grassTexture() : architecturalTexture(kind === "wood" ? "wood" : "stone")),
    [kind],
  );
  map.repeat.set(kind === "grass" ? 28 : 10, kind === "grass" ? 28 : 10);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  );
};

/** Parede/estrutura arquitetônica texturizada (substitui "casa de retângulo + triângulo"). */
export const Building: React.FC<{
  position: [number, number, number];
  size?: [number, number, number];
  kind?: "wood" | "stone";
}> = ({ position, size = [3, 2.4, 3], kind = "stone" }) => {
  const map = useMemo(() => architecturalTexture(kind, 5), [kind]);
  return (
    <group position={position}>
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial map={map} roughness={0.9} />
      </mesh>
      <mesh position={[0, size[1] + 0.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[Math.max(size[0], size[2]) * 0.78, 1.3, 4]} />
        <meshStandardMaterial color="#7a3b2a" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
};

/** Posiciona e aponta a câmera a CADA render (determinístico por frame; evita tremida/flicker). */
const CamRig: React.FC<{ pos: [number, number, number]; look: [number, number, number] }> = ({ pos, look }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.updateMatrixWorld();
  return null;
};

export type EnvConfig = {
  mood?: SkyMood;
  ground?: "grass" | "stone" | "wood";
  fogDensity?: number;
  trees?: number;
  rocks?: number;
  children?: React.ReactNode;
};

const SUN: Record<SkyMood, string> = { crepusculo: "#ffb27a", dourado: "#ffd08a", noite: "#9db8ff", carmesim: "#ff7a4a" };

/** Cena 3D completa: céu + chão + árvores + rochas + luz direcional quente + FogExp2. */
export const Scene3D: React.FC<EnvConfig & { cam?: [number, number, number]; look?: [number, number, number] }> = ({
  mood = "crepusculo",
  ground = "grass",
  fogDensity = 0.022,
  trees = 14,
  rocks = 6,
  cam = [0, 2.2, 9],
  look = [0, 1.6, 0],
  children,
}) => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const fogColor = SKY_STOPS[mood][2];
  const drift = Math.sin(frame / 90) * 0.4;
  const items = useMemo(
    () => ({
      trees: Array.from({ length: trees }, (_, i) => ({
        p: [(random(`T${i}`) - 0.5) * 40, 0, -4 - random(`Tz${i}`) * 26] as [number, number, number],
        s: 0.8 + random(`Ts${i}`) * 0.9,
      })),
      rocks: Array.from({ length: rocks }, (_, i) => ({
        p: [(random(`R${i}`) - 0.5) * 24, 0.3, -1 - random(`Rz${i}`) * 14] as [number, number, number],
        s: 0.4 + random(`Rs${i}`) * 0.9,
      })),
    }),
    [trees, rocks],
  );
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ position: [cam[0] + drift, cam[1], cam[2]], fov: 45, near: 0.5, far: 200 }}>
      <CamRig pos={[cam[0] + drift, cam[1], cam[2]]} look={look} />
      <fogExp2 attach="fog" args={[fogColor, fogDensity]} />
      <Sky mood={mood} />
      <ambientLight intensity={mood === "noite" ? 0.55 : 0.6} color={mood === "noite" ? "#7088c8" : "#ffe9d0"} />
      <directionalLight position={[8, 10, 6]} intensity={mood === "noite" ? 1.1 : 2.2} color={SUN[mood]} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.05} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-near={1} shadow-camera-far={80} />
      <hemisphereLight args={[SKY_STOPS[mood][1], "#2a2418", 0.5]} />
      <Ground kind={ground} />
      {items.trees.map((t, i) => (
        <Tree key={i} position={t.p} scale={t.s} seed={i} />
      ))}
      {items.rocks.map((r, i) => (
        <Rock key={i} position={r.p} scale={r.s} seed={i} />
      ))}
      {children}
    </ThreeCanvas>
  );
};
