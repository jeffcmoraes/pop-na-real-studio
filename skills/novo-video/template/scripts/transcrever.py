#!/usr/bin/env python
"""Transcreve narracao.mp3 de um episódio -> timeline.json (palavra por palavra).

Uso:
    python scripts/transcrever.py "01 - E se o Goku nunca tivesse batido a cabeça"
    python scripts/transcrever.py "01 - ..." --model medium

Lê   <pasta>/narracao.mp3
Gera <pasta>/timeline.json  (glossário aplicado)
Espelha em public/epXX/: narracao.mp3 e timeline.json
"""
import argparse
import json
import re
import shutil
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GLOSSARIO_GLOBAL = Path(__file__).resolve().parent / "glossario.json"


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^\w]", "", s)


def carregar_glossario(pasta: Path) -> dict:
    g = {}
    for p in (GLOSSARIO_GLOBAL, pasta / "glossario.json"):
        if p.exists():
            g.update({k: v for k, v in json.loads(p.read_text(encoding="utf-8")).items() if not k.startswith("_")})
    # chave normalizada (lista de tokens) -> grafia oficial; frases longas primeiro
    entradas = [([norm(t) for t in k.split() if norm(t)], v) for k, v in g.items()]
    return sorted([e for e in entradas if e[0]], key=lambda e: -len(e[0]))


def aplicar_glossario(words: list, entradas: list) -> list:
    out, i, trocas = [], 0, 0
    while i < len(words):
        for toks, oficial in entradas:
            n = len(toks)
            janela = words[i:i + n]
            if len(janela) == n and [norm(w["word"]) for w in janela] == toks:
                # preserva pontuação final da última palavra substituída
                m = re.search(r"[.,!?…;:]+$", janela[-1]["word"])
                out.append({"word": oficial + (m.group(0) if m else ""),
                            "start": janela[0]["start"], "end": janela[-1]["end"]})
                i += n
                trocas += 1
                break
        else:
            out.append(words[i])
            i += 1
    print(f"Glossário: {trocas} substituição(ões)")
    return out


def _decodificar(audio: Path):
    """Decodifica para float32 mono 16 kHz. Contorna o faster_whisper quebrado com av>=16
    (decode_audio passa 'metadata_errors', removido nas versões novas do av)."""
    import av
    import numpy as np
    res = av.AudioResampler(format="s16", layout="mono", rate=16000)
    chunks = []
    with av.open(str(audio), mode="r") as c:
        for frame in c.decode(audio=0):
            for f in res.resample(frame):
                chunks.append(f.to_ndarray().reshape(-1))
        for f in res.resample(None):
            chunks.append(f.to_ndarray().reshape(-1))
    return np.concatenate(chunks).astype(np.float32) / 32768.0


def transcrever(audio: Path, modelo: str) -> tuple[list, float]:
    from faster_whisper import WhisperModel
    dados = _decodificar(audio)

    def rodar(device: str, compute: str):
        model = WhisperModel(modelo, device=device, compute_type=compute)
        segs, info = model.transcribe(dados, language="pt", word_timestamps=True,
                                      vad_filter=True, beam_size=5)
        words = []
        for s in segs:  # a execução real é lazy: erros de CUDA aparecem aqui
            for w in s.words or []:
                t = w.word.strip()
                if t:
                    words.append({"word": t, "start": round(w.start, 3), "end": round(w.end, 3)})
        return words, round(info.duration, 3)

    try:
        return rodar("cuda", "float16")
    except Exception as e:
        print(f"GPU indisponível ({e}); usando CPU.")
        return rodar("cpu", "int8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta", help='Pasta do episódio, ex: "01 - Título"')
    ap.add_argument("--model", default="small")
    a = ap.parse_args()

    pasta = Path(a.pasta)
    if not pasta.is_absolute():
        pasta = ROOT / pasta
    audio = pasta / "narracao.mp3"
    if not audio.exists():
        sys.exit(f"ERRO: {audio} não existe")
    m = re.match(r"\s*(\d+)\s*-", pasta.name)
    if not m:
        sys.exit("ERRO: pasta deve seguir 'XX - Título'")
    ep = f"{int(m.group(1)):02d}"

    words, dur = transcrever(audio, a.model)
    words = aplicar_glossario(words, carregar_glossario(pasta))
    timeline = {"episode": ep, "title": pasta.name.split("-", 1)[1].strip(),
                "duration": dur, "words": words}
    (pasta / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")

    pub = ROOT / "public" / f"ep{ep}"
    pub.mkdir(parents=True, exist_ok=True)
    shutil.copy2(audio, pub / "narracao.mp3")
    shutil.copy2(pasta / "timeline.json", pub / "timeline.json")

    print(f"OK ep{ep}: {len(words)} palavras, {dur}s -> {pub}")


if __name__ == "__main__":
    main()
