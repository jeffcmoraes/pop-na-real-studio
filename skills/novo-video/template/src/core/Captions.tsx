import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Anton";
import { AMBER, Word } from "./theme";

const { fontFamily } = loadFont();

type Chunk = { words: Word[]; start: number; end: number };

/** Agrupa em blocos de 2–3 palavras; quebra em pontuação forte. */
export const buildChunks = (words: Word[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) {
      chunks.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    }
  };
  for (const w of words) {
    cur.push(w);
    const strong = /[.!?…]$/.test(w.word);
    const size = cur.length;
    if (strong || size >= 3 || (size === 2 && /,$/.test(w.word))) flush();
  }
  flush();
  return chunks;
};

export const Captions: React.FC<{ words: Word[]; bottom?: number; fontSize?: number }> = ({
  words,
  bottom = 420,
  fontSize = 120,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = useMemo(() => buildChunks(words), [words]);

  // bloco ativo = último que já começou, até o início do próximo (sem "buracos" piscando)
  let idx = -1;
  for (let i = 0; i < chunks.length; i++) if (chunks[i].start <= t) idx = i;
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const next = chunks[idx + 1];
  if (t > chunk.end + 0.6 && (!next || next.start > t)) return null;

  const pop = Math.min(1, (t - chunk.start) * 14);
  // encolhe a fonte quando o bloco é largo, para nunca colar/estourar palavras
  const chars = chunk.words.reduce((a, w) => a + w.word.length, 0) + (chunk.words.length - 1) * 2;
  const fs = Math.round(fontSize * Math.min(1, 15 / Math.max(1, chars)));
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        bottom,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: `0 ${Math.round(fs * 0.4)}px`,
        fontFamily,
        fontSize: fs,
        lineHeight: 1.05,
        textTransform: "uppercase",
        textAlign: "center",
        transform: `scale(${0.9 + 0.1 * pop})`,
      }}
    >
      {chunk.words.map((w, i) => {
        const active = t >= w.start && t <= w.end + 0.05;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `scale(${active ? 1 + 0.14 * Math.min(1, (t - w.start) * 16) : 1})`,
              color: active ? AMBER : "#fff",
              WebkitTextStroke: "6px #000",
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,.8)",
            }}
          >
            {w.word.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};
