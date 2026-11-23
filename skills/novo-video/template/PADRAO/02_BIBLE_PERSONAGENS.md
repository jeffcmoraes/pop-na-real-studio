# Bible de Personagens e Cenários

A consistência num vídeo 100% IA depende de **referências fixas**. Cada personagem e cada cenário recorrente
ganha um "pacote de referência" em `ASSETS_FIXOS/`, criado **uma vez** e reutilizado em todos os keyframes.

---

## 1. Pacote de referência de um personagem

Pasta: `ASSETS_FIXOS/personagens/<nome>/`

| Arquivo | O que é | Como gerar |
|---|---|---|
| `ficha.md` | Descrição fixa em texto (o "DNA" usado em todo prompt) | Claude escreve |
| `ref_frente.png` | Corpo inteiro de frente, fundo neutro cinza | Gerador de imagem |
| `turnaround.png` | Frente, 3/4, perfil e costas lado a lado | A partir de `ref_frente` |
| `expressoes.png` | Grade com 8 expressões: neutro, bravo, assustado, surpreso, convencido, dormindo, nojo, rindo | A partir de `ref_frente` |
| `maos_poses.png` | Opcional: segurando objeto, apontando, mão aberta | A partir de `ref_frente` |

**Regras do design (para a IA conseguir repetir):**
- Silhueta simples e reconhecível. **Um** traço marcante (cabelo, acessório, cor de roupa).
- Roupa de cor chapada, **sem estampa e sem texto**. A marca do canal fica na roupa como **cor** (ex.: camiseta laranja `#E8590C`
  com gola azul-marinho). Isso substitui o "@" da referência sem a IA borrar letras.
- Proporção fixa: cabeça ≈ 1/3 da altura.

### Modelo de `ficha.md`
```
NOME: <nome>
DNA (colar em todo prompt, em inglês):
"<nome>, a stylized 3D cartoon character with a large perfectly round head, warm brown skin,
short dark curly hair in small round clumps, simple flat 2D cartoon face with white oval eyes and small
black pupils, thick dark eyebrows, simple line mouth, thin tube-like arms and legs, four-finger hands,
wearing a plain solid orange t-shirt (#E8590C) with a navy blue collar, beige pants, flip-flops,
matte clay-like material with subtle paper grain"
NUNCA: texto na roupa, nariz realista, dedos extras, olhos de anime
```

---

## 2. Pacote de referência de um cenário

Pasta: `ASSETS_FIXOS/cenarios/<lugar>/`

| Arquivo | O que é |
|---|---|
| `ficha.md` | DNA do lugar em inglês (materiais, cores, fonte de luz, objetos fixos) |
| `plate_geral.png` | Plano geral vazio, com a luz da cena |
| `plate_reverso.png` | O ângulo oposto |
| `plate_detalhe.png` | Parede/chão de perto (textura) |

Todo keyframe naquele lugar usa **pelo menos um plate como referência**.

---

## 3. Fluxo de geração do pacote

1. Claude escreve o DNA do personagem/cenário a partir da ideia do episódio.
2. Você gera 4–8 variações de `ref_frente` → escolhemos uma.
3. A partir da escolhida, gerar turnaround e expressões (sempre anexando `ref_frente` como referência).
4. Claude revisa: proporção, cor, rosto e se não há texto.
5. Aprovado → vira padrão. **Nunca** mais gerar o personagem "do zero".

---

## 4. Personagens e universos reais (fidelidade canônica)

Quando o episódio citar uma franquia, um personagem ou uma pessoa real, a representação é **fiel ao original**.
Nada de versão genérica ou "parecida".

**Visual (tem que ser reconhecível na hora):**
- Silhueta, rosto, cabelo, cores, uniforme ou roupa, acessórios, cicatrizes e marcas iguais ao cânone.
- **Símbolos e emblemas canônicos** (ex.: um símbolo no peito, uma bandana com insígnia) **são permitidos e obrigatórios**.
  É a única exceção à regra "sem texto". Letreiros e frases soltas continuam proibidos.
- Poderes e efeitos com a cor, a forma e o comportamento do original (a cor da energia, o formato da técnica, o som característico descrito).
- Cenários canônicos reconhecíveis (a arquitetura e os elementos marcantes do lugar).

**Estilo de render (definir no `roteiro.md` de cada episódio):**
| Modo | Quando usar |
|---|---|
| `CANON-CANAL` (padrão) | O design do personagem é 100% fiel; a luz, a granulação, a câmera e o acabamento são os do canal. Mantém a identidade da série |
| `CANON-ORIGINAL` | O episódio inteiro imita o estilo visual da obra (anime, HQ, live-action, game). Usar quando o estilo for parte da piada ou da história |

**Lore (o conteúdo também é fiel):**
- Nomes, poderes, regras do universo, eventos e números (força, altura, idade, velocidade) segundo o cânone. Claude pesquisa e cita a fonte no `roteiro.md`.
- Quando for "e se fosse real", a ciência aplicada é real; o que é do universo segue o cânone. Deixe claro o que é teoria do canal.
- Pessoa real: aparência fiel e sem inventar falas ou fatos atribuídos a ela.

**Referências:**
- Pasta `ASSETS_FIXOS/personagens/<franquia>_<nome>/refs_oficiais/` com 3–6 imagens oficiais (frente, corpo inteiro, poder em ação).
  Anexe sempre essas imagens junto com o prompt.
- O DNA do personagem descreve o design canônico **com o nome do personagem e da obra**, mais os detalhes visuais.
- Se um gerador recusar personagens de franquias, use outro gerador da lista que aceite.

---

## 5. Elenco do canal

> Preencher conforme os episódios surgirem. Personagens recorrentes viram "atores" da casa.

| Nome | Papel | Pasta | Status |
|---|---|---|---|
| — | — | — | — |
