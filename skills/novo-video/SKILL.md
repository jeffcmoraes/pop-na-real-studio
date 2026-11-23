---
name: novo-video
description: Cria um vídeo animado narrado (Remotion + Three.js + ElevenLabs Eleven v4), uma etapa por vez — nicho → ideias → roteiro → pasta/locução → produção e render em código. Use quando o usuário pedir /novo-video, "novo vídeo", "criar um vídeo do canal", ou quiser montar o estúdio de vídeos numa pasta.
argument-hint: "[tema ou código do nicho, ex.: 6.1 curto]"
---

Conduza a criação de um novo vídeo seguindo **UMA ETAPA POR VEZ**. Ao fim de cada etapa, PARE e aguarde a decisão do usuário. Nunca antecipe etapas. Siga as regras do `CLAUDE.md` do estúdio e consulte `PADRAO/` (bibles) quando útil. Argumentos opcionais: $ARGUMENTS

## ETAPA 0 — Estúdio pronto? (só na primeira vez)
O estúdio é um projeto Remotion. O modelo completo está na pasta `template/` ao lado deste SKILL.md (`${CLAUDE_SKILL_DIR}/template`).

Se a pasta de trabalho atual **não** tem `src/core/Episodio.tsx`:
1. Confirme com o usuário a pasta onde o estúdio vai morar (a atual, se estiver vazia, ou uma nova).
2. Copie **todo** o conteúdo de `template/` para lá (inclusive `.gitignore`), sem sobrescrever arquivos que já existam.
3. Rode `npm install` e `pip install -r requirements.txt` (Python 3.10+, Node 20+). Se faltar Node ou Python, diga ao usuário o que instalar.
4. Pergunte o **nome do canal** e preencha `src/studio.config.ts` (`canal`, `ctaSeguir`). Peça o logo (PNG transparente) para substituir `public/logo.png`; sem logo, mantenha o de exemplo e avise.
5. Rode `npm run typecheck` e um still de teste: `npx remotion still src/index.ts Core-CTA out/cta.png --frame=60`; mostre a imagem.
6. Diga que o episódio de exemplo está em `exemplos/` (composição `Exemplo-Gon-Killua`, `npm run studio` para ver) e siga para a Etapa 1.

Se o estúdio já existe, vá direto para a Etapa 1.

## ETAPA 1 — Nicho e Formato
Pergunte se o vídeo será **CURTO** (85–95 s / ~250 palavras, 9:16 vertical) ou **LONGO** (3–4 min / 450–600 palavras, 16:9 horizontal) e mostre o menu, para eu responder por código (ex.: "6.1 curto"):

1. DESENVOLVIMENTO PESSOAL — 1.1 Disciplina | 1.2 Produtividade | 1.3 Autoconfiança | 1.4 Estoicismo | 1.5 Finanças
2. PSICOLOGIA — 2.1 Psicologia sombria e defesa | 2.2 Dinâmica social | 2.3 Vieses cognitivos | 2.4 Relacionamentos | 2.5 Saúde mental
3. E SE...? — 3.1 Terra e natureza | 3.2 Espaço e universo | 3.3 Corpo humano | 3.4 História diferente | 3.5 Futuro e tecnologia
4. CIÊNCIA — 4.1 Astronomia | 4.2 Corpo humano e biologia | 4.3 Física simples | 4.4 Oceanos e natureza | 4.5 IA e futuro
5. HISTÓRIA — 5.1 Civilizações antigas | 5.2 Guerras e batalhas | 5.3 Mistérios | 5.4 Impérios | 5.5 Histórias esquecidas
6. CULTURA POP — 6.1 E se... Animes/Mangás | 6.2 E se... Filmes/Séries | 6.3 Heróis na Ciência | 6.4 Psicologia de personagens | 6.5 Física/Biologia dos Games

\+ **OPÇÃO LIVRE**: qualquer tema que eu digitar.

Aguarde minha resposta.

## ETAPA 2 — 10 Ideias de Alto CTR
Gere 10 ideias numeradas, cada uma com **TÍTULO** (< 60 caracteres) e **GANCHO** (1 frase explicando o motivo do clique). Aguarde minha escolha.

## ETAPA 3 — Roteiro + Otimização Eleven v4
Escreva o roteiro com rigor factual absoluto e ritmo dinâmico, dividido em blocos de tempo, cada um com:
- **[NARRAÇÃO]**: otimizada para ElevenLabs Eleven v4 — Audio Tags expressivas em inglês entre colchetes (`[serious, intriguing]`, `[cold, detached]`, `[whispers]`, `[building tension]`, `[intense]`, `[soft, reflective]`, `[short pause]`, `[long pause]`, `[slows down]`), reticências ("..."), travessões ("—"), números/anos por extenso e adaptação fonética PT-BR (ex.: "Kakarôto", "Fínias Gueidj"). Use "você", nunca "tu". CTA final obrigatório.
- **[VISUAL]**: direção cinematográfica clara para a engine 2.5D/3D (Remotion + Three.js), obedecendo o Padrão Visual do `CLAUDE.md`.

Extras obrigatórios: 3 títulos alternativos; 1 texto de miniatura (2–4 palavras); 5 tags; contagem de palavras/duração; Tabela de Glossário (fonética → grafia oficial para a legenda).

Pergunte se o roteiro está aprovado.

## ETAPA 4 — Criação da Pasta + Arquivo Eleven v4
Assim que eu aprovar o roteiro:
1. Crie a próxima pasta sequencial `XX - Título do Episódio` na raiz (veja as existentes para achar o próximo XX; ignore `exemplos/`; a primeira é `01`) com a subpasta `cenas/`.
2. Salve nela:
   - `roteiro-completo.md`
   - `locucao-eleven-v4.txt` — apenas os parágrafos de locução com as [audio tags], 100% pronto para colar no ElevenLabs Studio
   - `direcao.md` — decupagem técnica completa cena a cena, em blocos de 4 a 8 segundos
   - `glossario.json` — tabela de glossário do roteiro (fonética → grafia oficial)
3. Cole o conteúdo de `locucao-eleven-v4.txt` no chat (em bloco de código, para copiar), avise que o arquivo está pronto na pasta XX e aguarde eu colocar `narracao.mp3` lá e responder **"ok"** (ou crie também `scripts/gerar_voz_eleven.py` se houver `ELEVENLABS_API_KEY` no `.env`).

## ETAPA 5 — Produção e Renderização Autônoma
Quando eu digitar "ok" (com `narracao.mp3` na pasta), execute TUDO sem pedir novos prompts:
1. `python scripts/transcrever.py "XX - Título"` → `timeline.json` com glossário, espelhado em `public/epXX/`.
2. Construa os rigs paper-craft 2.5D e infográficos necessários em `src/core/` e programe todas as cenas em `XX - Título/cenas/`, obedecendo rigorosamente ao Padrão Visual do `CLAUDE.md` e usando `exemplos/` como referência de estrutura (Ep06.tsx + Cenas.tsx) (cenários 3D texturizados, personagens sem contorno preto, sem blur em primeiro plano, inserts HUD em `#0b1522`). Sincronize com os timestamps.
3. Registre `Episodio-XX` em `src/Root.tsx` (`EpisodioBase` + `episodioFrames`; duração exata do áudio + CTA; 9:16 1080×1920 curto / 16:9 1920×1080 longo; 30 fps).
4. `npm run typecheck`; renderize frames de amostra (`npx remotion still`) e inspecione: contraste, legibilidade das legendas, nitidez dos personagens, ausência de bugs geométricos. Corrija toda falha antes da exportação.
5. Exporte `XX - Título/video-final.mp4` (H.264, 30 fps) com `npx remotion render src/index.ts Episodio-XX "XX - Título/video-final.mp4"` e me avise (duração, caminho).
