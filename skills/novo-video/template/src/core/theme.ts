export const FPS = 30;
export const AMBER = "#FFB800";
export const HUD_BG = "#0b1522";
export const NEON = "#38e8ff";
export const NEON_ALT = "#7cffb2";
export const CTA_SECONDS = 4;

export type Word = { word: string; start: number; end: number };
export type Timeline = { episode: string; title: string; duration: number; words: Word[] };
