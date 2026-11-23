import React from "react";
import { useCurrentFrame } from "remotion";
import { PaperFilterDefs } from "./Textures";
import { Cel, Limb, Spikes } from "./Toon";

/**
 * Criaturas/personagens especiais no estilo Toon (cel em degraus, sem contorno preto externo):
 * Tony Tony Chopper (forma normal e Monster Point) e Paracelso. viewBox -40 -90 680 1090 (igual ao Toon "full").
 */
type C3 = [string, string, string];

const VB = "-40 -90 680 1090";
const dims = (size: number) => ({ w: (size * 680) / 1090, h: size });

export const ToonChopper: React.FC<{ size?: number; monster?: boolean; happy?: boolean; armL?: number; armR?: number; flip?: boolean; sway?: boolean; style?: React.CSSProperties }> = ({ size = 800, monster = false, happy = true, armL = 8, armR = 8, flip, sway = true, style }) => {
  const f = useCurrentFrame();
  const bob = sway ? Math.sin(f / 22) * 4 : 0;
  const { w, h } = dims(size);
  const fur: C3 = monster ? ["#7a4a28", "#3e2210", "#c89258"] : ["#a8702e", "#6a4016", "#e0a860"];
  const face: C3 = ["#efc790", "#c28a50", "#fff0d0"];
  const hat: C3 = ["#ff8fb8", "#c8507a", "#ffd0e0"];
  const horn: C3 = ["#d8b070", "#8a6230", "#f6dca0"];
  const blink = (((f % 150) + 150) % 150) < 6 ? 0.15 : 1;

  if (monster) {
    return (
      <svg viewBox={VB} style={{ width: w * 1.1, height: h, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, ...style }}>
        <PaperFilterDefs />
        <defs>
          <Cel id="cm-fur" c={fur} />
          <Cel id="cm-face" c={["#9a6a3a", "#4a2a10", "#d8a870"]} />
          <Cel id="cm-horn" c={horn} />
          <Cel id="cm-mane" c={["#f4efe4", "#b8ad98", "#ffffff"]} at={0.6} />
        </defs>
        <g filter="url(#paper-grain)" stroke="none" transform={`translate(0 ${bob})`}>
          <Limb x={230} y={700} a={10} el={-4} dir={-1} l1={150} l2={150} w={110} c={fur} foot={fur} />
          <Limb x={370} y={700} a={10} el={-4} dir={1} l1={150} l2={150} w={110} c={fur} foot={fur} />
          <path d="M90 420 C90 330 220 290 300 290 C380 290 510 330 510 420 L490 760 C440 800 160 800 110 760 Z" fill="url(#cm-fur)" />
          <path d="M130 360 L300 600 L470 360 L440 330 L300 480 L160 330 Z" fill="url(#cm-mane)" />
          <Spikes fill="url(#cm-mane)" items={[[[130, 380], [190, 380], [150, 520], 10], [[200, 420], [260, 430], [220, 580], 10], [[340, 430], [400, 420], [380, 580], -10], [[410, 380], [470, 380], [450, 520], -10]]} />
          <Limb x={110} y={400} a={14} el={20} dir={-1} l1={170} l2={170} w={118} c={fur} hand={fur} handR={86} />
          <Limb x={490} y={400} a={14} el={20} dir={1} l1={170} l2={170} w={118} c={fur} hand={fur} handR={86} />
          <ellipse cx={300} cy={300} rx={150} ry={140} fill="url(#cm-face)" />
          <Spikes fill="url(#cm-mane)" items={[[[160, 250], [200, 180], [110, 120], -12], [[200, 190], [260, 160], [190, 70], -10], [[340, 160], [400, 190], [410, 70], 10], [[400, 180], [440, 250], [490, 120], 12]]} />
          <path d="M170 210 C110 160 90 80 130 20 C140 90 170 130 210 160 Z" fill="url(#cm-horn)" />
          <path d="M430 210 C490 160 510 80 470 20 C460 90 430 130 390 160 Z" fill="url(#cm-horn)" />
          <ellipse cx={246} cy={270} rx={26} ry={30} fill="#fff" />
          <ellipse cx={354} cy={270} rx={26} ry={30} fill="#fff" />
          <circle cx={248} cy={274} r={14} fill="#c4202e" style={{ filter: "drop-shadow(0 0 10px #ff3b4e)" }} />
          <circle cx={352} cy={274} r={14} fill="#c4202e" style={{ filter: "drop-shadow(0 0 10px #ff3b4e)" }} />
          <path d="M206 226 L274 252 M394 226 L326 252" stroke="#2a1408" strokeWidth={12} strokeLinecap="round" />
          <circle cx={300} cy={330} r={22} fill="#2a78d8" />
          <path d="M240 372 Q300 420 360 372 L350 400 Q300 440 250 400 Z" fill="#4a0a14" />
          <path d="M256 380 L268 404 L280 384 M320 384 L332 404 L344 380" fill="#fff" stroke="#fff" strokeWidth={3} />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox={VB} style={{ width: w, height: h, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined, ...style }}>
      <PaperFilterDefs />
      <defs>
        <Cel id="ch-fur" c={fur} />
        <Cel id="ch-face" c={face} at={1} />
        <Cel id="ch-hat" c={hat} />
        <Cel id="ch-horn" c={horn} />
        <Cel id="ch-blue" c={["#4aa0f0", "#1f58b0", "#b0dcff"]} />
        <Cel id="ch-white" c={["#ffffff", "#d0d8e8", "#ffffff"]} />
      </defs>
      <g filter="url(#paper-grain)" stroke="none" transform={`translate(0 ${bob})`}>
        {/* pernas curtas com cascos */}
        <Limb x={262} y={760} a={4} el={-2} dir={-1} l1={100} l2={100} w={78} c={fur} foot={["#3a2a1c", "#1a1008", "#7a5a3a"]} />
        <Limb x={338} y={760} a={4} el={-2} dir={1} l1={100} l2={100} w={78} c={fur} foot={["#3a2a1c", "#1a1008", "#7a5a3a"]} />
        {/* corpo e bermuda azul */}
        <path d="M196 540 C196 500 250 484 300 484 C350 484 404 500 404 540 L398 800 L202 800 Z" fill="url(#ch-fur)" />
        <path d="M262 500 C280 540 320 540 338 500 L350 600 L250 600 Z" fill="url(#ch-white)" />
        <path d="M200 720 L400 720 L408 830 L192 830 Z" fill="url(#ch-blue)" />
        <Limb x={204} y={560} a={armL} el={10} dir={-1} l1={120} l2={110} w={64} c={fur} hand={["#3a2a1c", "#1a1008", "#7a5a3a"]} handR={36} />
        <Limb x={396} y={560} a={armR} el={10} dir={1} l1={120} l2={110} w={64} c={fur} hand={["#3a2a1c", "#1a1008", "#7a5a3a"]} handR={36} />
        {/* chifres atrás do chapéu */}
        <path d="M168 190 C120 160 96 100 120 40 C132 76 150 98 184 120 C170 100 176 80 190 70 C182 110 200 150 214 172 Z" fill="url(#ch-horn)" />
        <path d="M432 190 C480 160 504 100 480 40 C468 76 450 98 416 120 C430 100 424 80 410 70 C418 110 400 150 386 172 Z" fill="url(#ch-horn)" />
        {/* orelhas */}
        <ellipse cx={130} cy={330} rx={34} ry={44} fill="url(#ch-fur)" />
        <ellipse cx={470} cy={330} rx={34} ry={44} fill="url(#ch-fur)" />
        {/* cabeça */}
        <ellipse cx={300} cy={330} rx={170} ry={160} fill="url(#ch-face)" />
        <path d="M470 330 C470 410 400 480 300 490 C370 450 430 390 438 270 C456 286 470 308 470 330 Z" fill={face[1]} opacity={0.45} />
        {/* chapéu rosa com cruz */}
        <path d="M130 250 C130 130 220 80 300 80 C380 80 470 130 470 250 C420 220 180 220 130 250 Z" fill="url(#ch-hat)" />
        <path d="M120 250 C190 226 410 226 480 250 L476 276 C410 252 190 252 124 276 Z" fill={hat[1]} />
        <path d="M280 110 L320 110 L320 150 L360 150 L360 190 L320 190 L320 230 L280 230 L280 190 L240 190 L240 150 L280 150 Z" fill="#ffffff" />
        {/* rosto */}
        <ellipse cx={232} cy={330} rx={34} ry={happy ? 40 * blink : 40} fill="#2a1a2a" />
        <ellipse cx={368} cy={330} rx={34} ry={happy ? 40 * blink : 40} fill="#2a1a2a" />
        <circle cx={222} cy={316} r={11} fill="#fff" />
        <circle cx={358} cy={316} r={11} fill="#fff" />
        {!happy && <path d="M196 280 L262 296 M404 280 L338 296" stroke="#6a4016" strokeWidth={10} strokeLinecap="round" />}
        <ellipse cx={176} cy={390} rx={26} ry={14} fill="#ff7a8a" opacity={0.4} />
        <ellipse cx={424} cy={390} rx={26} ry={14} fill="#ff7a8a" opacity={0.4} />
        <circle cx={300} cy={378} r={30} fill="url(#ch-blue)" />
        <circle cx={290} cy={368} r={8} fill="#fff" opacity={0.7} />
        {happy ? (
          <path d="M236 410 Q300 480 364 410 Q300 440 236 410 Z" fill="#8a2a30" />
        ) : (
          <path d="M254 440 Q300 410 346 440" stroke="#6a4016" strokeWidth={8} strokeLinecap="round" fill="none" />
        )}
      </g>
    </svg>
  );
};

export const ToonParacelso: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 760, style }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 26) * 3;
  const { w, h } = dims(size);
  const skin: C3 = ["#eccaa8", "#c0906a", "#ffe8d0"];
  const beard: C3 = ["#6a5a4a", "#2e241c", "#b8a890"];
  const robe: C3 = ["#2c2a3a", "#0e0c18", "#8a86b8"];
  const beret: C3 = ["#9a2a34", "#4a0e16", "#e87a82"];
  return (
    <svg viewBox={VB} style={{ width: w, height: h, overflow: "visible", ...style }}>
      <PaperFilterDefs />
      <defs>
        <Cel id="pa-skin" c={skin} at={1} />
        <Cel id="pa-beard" c={beard} />
        <Cel id="pa-robe" c={robe} at={0.7} />
        <Cel id="pa-beret" c={beret} />
        <Cel id="pa-gold" c={["#e8c060", "#9a7418", "#fff0b0"]} />
        <Cel id="pa-glass" c={["#7affb8", "#1f9a68", "#d8fff0"]} />
      </defs>
      <g filter="url(#paper-grain)" stroke="none" transform={`translate(0 ${bob})`}>
        <path d="M150 400 C150 350 230 336 300 336 C370 336 450 350 450 400 L500 966 L100 966 Z" fill="url(#pa-robe)" />
        <path d="M262 340 L300 600 L338 340 Z" fill="url(#pa-gold)" opacity={0.9} />
        <Limb x={170} y={410} a={14} el={20} dir={-1} c={robe} hand={skin} w={66} />
        <Limb x={430} y={410} a={64} el={118} dir={1} c={robe} hand={skin} w={66} />
        {/* frasco na mão */}
        <path d="M468 300 L492 300 L492 340 C520 356 524 410 496 430 L466 430 C440 410 444 356 468 340 Z" fill="url(#pa-glass)" />
        <ellipse cx={300} cy={270} rx={128} ry={120} fill="url(#pa-skin)" />
        <ellipse cx={172} cy={290} rx={20} ry={28} fill="url(#pa-skin)" />
        <ellipse cx={428} cy={290} rx={20} ry={28} fill="url(#pa-skin)" />
        <ellipse cx={252} cy={262} rx={18} ry={14} fill="#fff" />
        <ellipse cx={348} cy={262} rx={18} ry={14} fill="#fff" />
        <circle cx={254} cy={264} r={8} fill="#3a2a1a" />
        <circle cx={346} cy={264} r={8} fill="#3a2a1a" />
        <path d="M214 232 C236 216 270 220 282 238 M386 232 C364 216 330 220 318 238" stroke="#2e241c" strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d="M292 270 Q306 296 296 306" stroke={skin[1]} strokeWidth={6} strokeLinecap="round" fill="none" />
        {/* barba farta */}
        <path d="M184 310 C170 400 230 470 300 500 C370 470 430 400 416 310 C396 350 340 372 300 372 C260 372 204 350 184 310 Z" fill="url(#pa-beard)" />
        <path d="M250 330 Q300 350 350 330" stroke="#2e241c" strokeWidth={10} strokeLinecap="round" fill="none" />
        <path d="M262 348 Q300 372 338 348 Q300 358 262 348 Z" fill="#8a3a30" />
        {/* boina */}
        <path d="M170 220 C160 130 230 96 310 96 C390 96 450 140 430 220 C400 190 200 186 170 220 Z" fill="url(#pa-beret)" />
        <circle cx={310} cy={86} r={14} fill="url(#pa-beret)" />
      </g>
    </svg>
  );
};
