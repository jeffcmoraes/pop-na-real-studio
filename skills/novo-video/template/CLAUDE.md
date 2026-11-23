# Estúdio de vídeos — regras permanentes

Fábrica autônoma **100% em código**: **Remotion + Three.js (@react-three/fiber) + ElevenLabs Eleven v4**.
A identidade do canal (nome, logo, texto do CTA) fica em `src/studio.config.ts` + `public/logo.png`. Nunca escreva o nome do canal fixo nos componentes: use `STUDIO.canal`.

## Estrutura
Projeto Remotion na raiz (`src/`, `public/`, `scripts/`). `PADRAO/` = bibles de estilo/personagens/roteiro/QA — consultar. `exemplos/` = episódio completo de referência (composição `Exemplo-Gon-Killua`); copie os padrões dele, não o edite.

## Pastas de episódios
Padrão `XX - Título do Episódio` na raiz (ex.: `01 - E se o Goku nunca tivesse batido a cabeça`), numeração sequencial de 2 dígitos (ignore `exemplos/` ao contar). Cada pasta contém:
- `cenas/` — componentes Remotion do episódio (importam de `../../src/core`)
- `roteiro-completo.md`, `locucao-eleven-v4.txt`, `direcao.md`, `glossario.json` (opcional)
- `narracao.mp3` (colocado pelo usuário), `timeline.json`, `video-final.mp4`

`scripts/transcrever.py` gera `timeline.json` (faster-whisper, palavra por palavra, glossário aplicado) e espelha `narracao.mp3` + `timeline.json` em `public/epXX/`.

## Padrão visual obrigatório (zero primitivas amadoras)
- **PROIBIDO** cenários com polígonos vazados, wireframes ou "casas" de retângulo + triângulo planos. Todo cenário usa o motor 3D texturizado (`Scene3D`, `Sky`, `Tree`, `Rock`, `Ground`, `Building` de `Environment3D.tsx`; texturas de `Textures.tsx`). Céus sempre em degradê (crepúsculo, dourado, noite enluarada, carmesim) — **nunca preto chapado**; luz direcional quente + `FogExp2`.
- **PROIBIDO contorno preto externo nos personagens** (`stroke="none"`). Personagens: estilo **paper-craft** sombreado, degradês direcionais (rim light), textura fina de papel/tecido (`PaperOverlay`/filtro `paper-grain`), silhuetas fiéis e assimétricas (cabelo com mechas curvas Bézier e franja sobre a testa — nunca pétalas simétricas). Antes de desenhar um personagem, busque uma referência visual real e aproxime o cabelo e os traços do original.
- **FOCO NÍTIDO**: jamais `filter: blur()` sobre personagens em primeiro plano; bokeh só no fundo distante.
- **Inserts científicos/médicos**: vetorial anatômico de ALTO CONTRASTE, neon forte legível no celular sobre azul-petróleo `#0b1522`, ponteiros finos de HUD (1px), números tabulares. Kit: `HudBackground`, `Counter`, `HudPointer`.

## Gestão e busca automática de assets
- Personagem, símbolo ou ícone complexo: **primeiro** tente baixar um SVG de domínio público/fonte livre via script Python (em `scripts/`) **ou** programe um componente SVG vetorial detalhado em `src/assets/`.
- Registre origem e licença de todo SVG baixado em `src/assets/LICENCAS.md`; só fontes livres/domínio público.
- **Jamais** placeholders vazios ou formas toscas.

## Kit base (`src/core/`)
- `Captions.tsx`: Anton, 100% MAIÚSCULAS, 2–3 palavras/bloco, branco com contorno preto grosso, palavra ativa `#FFB800` com scale pop.
- `PostFX.tsx`: vinheta, partículas de poeira, marca d'água (logo de `studio.config.ts`).
- `Camera25D.tsx`: pan, zoom, dolly zoom (`dolly`) e screen shake (`shake`).
- `Textures.tsx`: texturas procedurais e filtros SVG de papel/linho. `Environment3D.tsx` / `City3D.tsx`: cenários 3D.
- `Toon.tsx`, `ToonCreatures.tsx`, `Personagens.tsx`: rigs de personagens. `Hud.tsx`: inserts. `Cinema.tsx`: efeitos de lente.
- `CTA.tsx` (logo + botão animado), `Episodio.tsx` (`EpisodioBase`: cenas + legendas + PostFX + áudio + CTA).
- Todo vídeo termina com a tela de CTA (obrigatório).

## Formatos
- CURTO: 85–95 s (~250 palavras), 9:16 (1080×1920), 30 fps.
- LONGO: 3–4 min (450–600 palavras), 16:9 (1920×1080), 30 fps.
- Export H.264 → `XX - Título/video-final.mp4`.

## Roteiro e locução
- Português do Brasil, "você" (nunca "tu"), história com conflito, rigor factual absoluto; personagens reais fiéis ao cânone.
- Locução Eleven v4 sempre com audio tags em inglês entre colchetes, reticências, travessões, números/anos por extenso e fonética PT-BR. Na Etapa 4, cole também o texto da locução no chat para copiar.
- Glossário (`scripts/glossario.json` + `glossario.json` por episódio): fonética → grafia oficial, aplicado no `timeline.json`.

## Fluxo
A skill `/novo-video` conduz a criação UMA ETAPA POR VEZ, sempre aguardando decisão do usuário. Produção autônoma ao digitar "ok" com `narracao.mp3` na pasta.

## Comandos úteis
- `npm run studio` — Remotion Studio · `npm run typecheck`
- `python scripts/transcrever.py "XX - Título"`
- `npx remotion render src/index.ts Episodio-XX "XX - Título/video-final.mp4"`
- Python 3.10+ (`pip install -r requirements.txt`), Node 20+.
