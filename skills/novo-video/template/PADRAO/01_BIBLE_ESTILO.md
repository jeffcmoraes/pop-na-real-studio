# Bible de Estilo — Pop na Real

Tudo aqui é fixo para todos os episódios. Se mudar algo, muda aqui primeiro.

---

## 1. Look geral

**Uma frase:** animação 3D estilizada e simples, com acabamento de papel impresso, iluminada como cinema.

- **Personagens:** formas básicas (cabeça redonda grande, tronco simples, braços e pernas em tubo, mãos de 4 dedos),
  rosto "2D" (olhos de ponto ou oval branco com pupila, sobrancelhas grossas, boca simples). Nada de detalhe realista.
- **Materiais:** foscos, tipo argila/papel. Textura de granulação e salpicos nas superfícies. Paredes gastas, descascadas e manchadas.
- **Cores:** paleta dessaturada nos cenários, com o personagem mais saturado (ele "salta" do fundo).
  As cores da marca entram como acentos: laranja, azul, amarelo.
- **Sem texto gerado:** nenhuma letra dentro da imagem. A marca entra na pós. Exceção: símbolos e emblemas canônicos de personagens reais (ver `02_BIBLE_PERSONAGENS.md` §4).

### Paleta da marca (tirada da logo)
| Uso | Cor | Hex |
|---|---|---|
| Laranja principal | estrela da logo | `#E8590C` |
| Laranja claro | sombra do P | `#FF8A1F` |
| Creme | letra P | `#FDE7B9` |
| Azul-marinho | fundo do P | `#14213D` |
| Azul claro | anel | `#8EC5FF` |
| Amarelo destaque | bolinha | `#FFC93C` |
| Contorno | marrom quase preto | `#2A1608` |

O amarelo `#FFC93C` é a **cor de destaque da palavra-chave na legenda**.

---

## 2. Luz (o que mais vende "qualidade")

Toda cena tem **uma luz com motivo**: janela, grade, lâmpada, tela, fogo. Nunca luz chapada de estúdio.

| Clima | Luz-chave | Sombra | Uso |
|---|---|---|---|
| Dia / normal | Quente (âmbar), lateral, vinda de janela | Fria, azulada | Narração normal |
| Noite / mistério | Fria (azul-luar), de cima | Quase preta | Início misterioso, perigo |
| Ciência / insert | Contraluz colorido (magenta, vermelho, azul) | Fundo desfocado | Explicações |
| Revelação / gancho | Contraluz forte, silhueta | Sombra projetada gigante | Final / cliffhanger |

Sempre presentes nos prompts: **sombras projetadas** (grade, janela, persiana), **raios de luz volumétricos** quando há
janela ou poeira, **bloom suave**, **vinheta**, **profundidade de campo** (frente e fundo desfocados).

---

## 3. Câmera e composição (9:16)

- Sujeito no **centro ou no terço superior**. A faixa de 1330–1920 px fica livre de rosto e ação (UI do app + legenda).
- **Nada importante nos 168 px do topo.**
- **Um plano = uma ideia da frase.** Média de 2–3,5 s por plano; inserts rápidos de 1–1,5 s.
- Sempre que possível, a câmera se move devagar (push-in, dolly lateral, leve orbit). Plano 100% parado só em reação cômica.

### Biblioteca de planos (use estes códigos no shot list)
| Código | Plano | Quando |
|---|---|---|
| `EST` | Geral, perspectiva de um ponto (corredor, sala) | Abrir local novo |
| `MCU` | Meio-primeiro plano do personagem | Narração / ação |
| `CU` | Close do rosto | Reação, emoção |
| `ECU` | Detalhe extremo (olho, boca, mão, objeto) | Ênfase, "olha isso" |
| `OTS` | Por cima do ombro | Personagem observando algo |
| `LOW` | Câmera baixa, olhando para cima | Ameaça, poder, criatura |
| `TOP` | Plongée de cima | Personagem deitado, mesa, vulnerável |
| `POV` | Visão do personagem | Descoberta |
| `INS` | Insert de ciência (micro, molécula, corte anatômico) | Explicação |
| `XRY` | Raio-X / holograma azul | Mostrar por dentro |
| `TRM` | Visão térmica (feita na pós, sobre um plano normal) | Temperatura |
| `SIL` | Silhueta / sombra projetada | Gancho final |

---

## 4. Efeitos visuais ("poderes") — de onde cada um vem

| Efeito | Origem | Como |
|---|---|---|
| Brilho/energia saindo do corpo | IA (no prompt) | "glowing green energy, small electric sparks, emissive light" |
| Vapor, bafo, fumaça | IA | "visible steam / cold breath vapor" |
| Gelo, faíscas, poeira | IA | descrever no prompt + reforçar com partículas na pós |
| Insert molecular / biológico | IA (cena própria) | estilo "3D scientific cutaway, soft spheres, colored backlight, heavy depth of field" |
| Raio-X azul | IA + pós | gerar "blue holographic x-ray, glowing skeleton wireframe" e adicionar brilho na pós |
| Visão térmica | **Pós** | mapa de cores falsas (inferno) sobre o clipe normal. Fica consistente e sem custo de IA |
| Números, régua, setas, rótulos (°C, cm, "5 pancadas") | **Pós** | overlays animados no Remotion (`src/core/Hud.tsx`) |
| Tremida de impacto, flash, zoom punch | **Pós** | na palavra do impacto |

---

## 5. Acabamento de pós (aplicado em TODOS os planos)

1. **Grade único** (LUT do canal): sombras levemente frias, meios-tons e realces quentes, saturação −10% nos fundos.
2. **Granulação de papel** constante e sutil. É a "assinatura" que esconde a diferença entre clipes de IA.
3. **Vinheta** de média intensidade.
4. **Bloom/glow** leve nos realces.
5. Corte seco na maioria das trocas. Whip-pan ou flash branco curto só em mudança de ato.

---

## 6. Legendas (padrão fixo)

- Fonte: **sans condensada bold** (Oswald Bold ou Anton), toda em **MAIÚSCULAS**.
- Branca, com contorno e sombra escura. Palavra-chave em **amarelo `#FFC93C`**.
- **2–3 palavras por vez**, sincronizadas por palavra. Uma frase-grupo na tela de cada vez.
- Posição: centralizada, na faixa entre 1000 e 1300 px de altura. Sobe para o topo (≈300 px) quando o rosto ou a ação estiver embaixo.
- Entrada rápida (pop de escala 0,9 → 1,0 em 0,08 s). Saída seca.

---

## 7. Som

A locução é o centro. Todo o resto serve a ela.

| Camada | Padrão | Nível |
|---|---|---|
| Locução | Voz única, ritmo rápido e informal | referência (0 dB) |
| Trilha | Pulso tenso e minimalista, que muda no ato do clímax | ~ −20 dB sob a voz |
| Ambiente | Um ambiente por local (cela: gotejar, eco; laboratório: zumbido) | bem baixo |
| Whoosh | Em cortes de mudança de cena (alternar 3 versões) | +3 a +6 dB sobre a trilha |
| Impacto | Golpe, revelação, mordida, queda | idem |
| Pop/tick | Número ou rótulo entrando na tela | idem |
| Riser → impacto | **Uma vez** por vídeo, no clímax | — |
| Efeito de "poder" | Zumbido elétrico, brilho, congelar | idem |

**Master:** −14 LUFS integrado, pico real ≤ −1 dBTP. A referência está em ≈ −10 LUFS. Podemos subir para −11/−12 se
quiser mais "pancada" no TikTok.

---

## 8. Encerramento obrigatório — CTA (todo vídeo)

Todo episódio termina com o **gancho da história + o CTA do canal**. Sem exceção.

**Estrutura dos últimos ~4 s:**
1. **Gancho** (último plano da história, normalmente `SIL` ou `CU` de reação): frase que deixa algo em aberto.
2. **CTA falado na locução** (sempre no texto), por exemplo:
   *"Segue o Pop na Real pra mais histórias assim."* (padrão). Só falar em parte 2 se o usuário pedir uma série.
3. **CTA visual (Remotion, `src/core/CTA.tsx`):**
   - A logo `Identidade visual canal/pop-na-real-perfil-transparente-1080.png` entra com pop e overshoot sobre o último plano escurecido (ou sobre um fundo azul-marinho `#14213D` com brilho laranja).
   - O anel da logo gira levemente e a bolinha amarela brilha.
   - Embaixo da logo: botão **"SEGUIR"** (laranja `#E8590C`, texto creme) com uma mãozinha ou cursor "tocando" no botão no tempo da palavra "segue".
   - Linha de apoio: **"MAIS HISTÓRIAS TODA SEMANA"**.
   - Som: whoosh na entrada da logo, "pop" no toque do botão, a trilha fecha no tempo forte.
4. Duração do CTA visual: 2,5–3,5 s. Logo e botão dentro da faixa segura (168–1330 px).

O CTA é um **componente fixo** do projeto (`src/core/CTA.tsx`, texto em `src/studio.config.ts`): de um episódio para outro só muda a frase.
