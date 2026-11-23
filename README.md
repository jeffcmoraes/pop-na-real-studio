# Pop na Real Studio — skill para Claude Code

Estúdio de vídeos animados **100% em código**: Remotion + Three.js + ElevenLabs Eleven v4.
A skill `/novo-video` conduz tudo, uma etapa por vez: nicho → 10 ideias → roteiro com audio tags → pasta do episódio + locução → cenas em código → `video-final.mp4` com legendas e CTA.

## Pré-requisitos
- [Claude Code](https://claude.com/claude-code) (app desktop ou CLI)
- Node.js 20+ e Python 3.10+
- Conta no ElevenLabs para gerar a narração (você cola o texto e baixa o `narracao.mp3`)
- Acesso a este repositório (ele é privado: aceite o convite no GitHub e faça login no Git da sua máquina)

## Instalação (como plugin)
No Claude Code, rode:

```
/plugin marketplace add jeffcmoraes/pop-na-real-studio
/plugin install pop-na-real-studio@pop-na-real
```

Depois abra uma pasta vazia para o seu estúdio e digite `/novo-video`.
Na primeira vez a skill monta o estúdio nessa pasta (copia o projeto, roda `npm install` e `pip install`), pergunta o nome do seu canal e pede o seu logo.

## Instalação alternativa (sem plugin)
Clone o repositório e copie o conteúdo de `skills/novo-video/template/` para a pasta do seu estúdio. Copie também `skills/novo-video/` para `.claude/skills/novo-video/` dentro dessa pasta. Rode `npm install` e `pip install -r requirements.txt`.

## Sua marca
Tudo fica em `src/studio.config.ts` (nome do canal, texto do botão "Seguir", opacidade da marca d'água) e em `public/logo.png`.

## Fluxo de um episódio
1. `/novo-video` → escolha formato (curto 9:16 ou longo 16:9) e nicho.
2. Escolha uma das 10 ideias e aprove o roteiro.
3. A skill cria `XX - Título/` com `locucao-eleven-v4.txt`. Cole no ElevenLabs (modelo Eleven v4), baixe o áudio como `narracao.mp3` dentro da pasta e responda **ok**.
4. O Claude transcreve, programa as cenas, confere frames de amostra e exporta `XX - Título/video-final.mp4`.

## O que tem aqui
- `skills/novo-video/SKILL.md` — a skill.
- `skills/novo-video/template/` — o estúdio: kit `src/core/` (câmera 2.5D, cenários 3D, personagens paper-craft, HUD, legendas, CTA), `scripts/transcrever.py` (faster-whisper + glossário), bibles em `PADRAO/` e um episódio completo de exemplo em `exemplos/` (composição `Exemplo-Gon-Killua`).

## Comandos úteis
- `npm run studio` — abre o Remotion Studio
- `npm run typecheck`
- `python scripts/transcrever.py "XX - Título"`
- `npx remotion render src/index.ts Episodio-XX "XX - Título/video-final.mp4"`

> Os personagens de anime do exemplo são fan art desenhada em código, para comentário e educação. Respeite os direitos dos autores originais ao publicar.
