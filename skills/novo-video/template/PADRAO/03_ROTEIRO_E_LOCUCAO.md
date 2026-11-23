# Roteiro e Locução

---

## 1. Fórmula do roteiro (alvo 90 s — mínimo 80 s, máximo 95 s)

| Tempo | Bloco | Função |
|---|---|---|
| 0–3 s | **Gancho** "E se…" / afirmação absurda | Prender no primeiro segundo. Frame 0 já mostra o personagem ou o "poder" |
| 3–12 s | **Contexto** | Quem, onde, qual a situação (rápido) |
| 12–25 s | **1º evento + 1ª ciência** | Algo acontece → insert explica o porquê |
| 25–50 s | **Escalada** | 2º e 3º evento, cada um com um "poder" ou descoberta e um insert de ciência |
| 50–75 s | **Clímax** | Confronto ou maior uso do poder (riser → impacto) |
| 75–85 s | **Virada + gancho** | Consequência inesperada, algo fica em aberto |
| últimos 3–5 s | **CTA** | "Segue o Pop na Real pra ver…" (obrigatório) |

**Regras:**
- Uma informação científica real a cada ~15 s. É o que dá valor e compartilhamento.
- Todo número dito vira um overlay (°C, cm, kg, %).
- Personagem com nome próprio, repetido (gera vínculo).
- A história **fecha** (episódio completo). Pode sobrar um mistério pequeno, como a fruta do EP01, mas sem prometer parte 2.
- Tudo o que é plantado é pago no final (ex.: a desconfiança do Zoro e o valor da dívida).

---

## 2. Regras do texto da locução (`locucao.txt`)

Você vai colar o texto **inteiro de uma vez** no gerador de voz. Por isso o arquivo traz **só o que deve ser falado**.

- **Sem** rubricas, parênteses, colchetes, emojis ou indicação de cena.
- **Números por extenso:** "quarenta e três graus", não "43 °C". Siglas como se fala: "ê ésse".
- **Frases curtas** (4–12 palavras). A pontuação controla as pausas:
  - vírgula = respiro curto
  - ponto = pausa
  - reticências = suspense (usar pouco)
  - quebra de parágrafo = mudança de bloco (pausa maior)
- Linguagem falada e informal, **sempre "você"** (nunca "tu"), no ritmo da referência.
- **História, não lista de fatos:** o protagonista precisa de um objetivo, de conflito e de pelo menos uma virada. Cada fato científico ou canônico tem que mover a história, não só enfeitar.
- **Tamanho (obrigatório):** 240–270 palavras, o que dá ≈ 85–95 s a ~2,8 palavras por segundo. Abaixo de 225 palavras o vídeo fica curto demais: reescrever.
- Termina **sempre** com a frase de CTA.

---

## 3. Configuração da voz (ElevenLabs ou similar)

| Parâmetro | Valor inicial |
|---|---|
| Modelo | Multilíngue mais recente (suporte forte a PT-BR) |
| Voz | Masculina ou feminina jovem, PT-BR, narrativa (fixar **uma** voz do canal) |
| Stability | 40–50% |
| Similarity | 75% |
| Style | 20–35% |
| Speed | 1,05–1,12 |
| Exportar | **WAV 44,1 kHz** (ou MP3 320 kbps) → `audio/locucao.wav` |

Gere 2–3 takes do texto inteiro e escolha o melhor. **Não** gere em pedaços: a entonação muda entre os trechos.

---

## 4. Depois da voz (Claude)

1. Transcrição palavra a palavra (`python scripts/transcrever.py "XX - Título" --model medium`).
2. Conferência do texto transcrito contra o `locucao.txt`.
3. Divisão em planos: cada plano começa numa palavra, com duração de 1–4 s.
4. Geração do `shotlist.csv` com tempos exatos e prompts de cada plano.

---

## 5. Escrita com ritmo (o que faz a narração não soar literal)

Tirado da transcrição da referência (`PADRAO/referencia/ref_transcricao.json`: 247 palavras em 90 s).

1. **A imagem mostra, a voz comenta.** Nunca narre a ação que está na tela ("você mordeu"). Narre o que ela significa ou a ironia dela ("Gosto de podre. Toda fruta do diabo tem.").
2. **Implique, não explique.** O final da referência é "Pimenta esquenta. Hortelã gela. O Otávio olhou pro ratão e sorriu." Ela nunca diz "ele vai comer o rato". No EP01: "A Nami sorriu de novo." O espectador completa.
3. **Contraste em pares curtos.** "O Zoro guardou as espadas. Os olhos, não." / "O monstro caiu. O Luffy também."
4. **Frase de uma palavra como soco.** "Mar." / "Afundar." Use 2 ou 3 por vídeo, nos pontos de virada.
5. **Plantar e pagar com a mesma palavra.** "Era o preço" → "Era o resto do preço". "Ela sorriu" → "A Nami sorriu de novo".
6. **Revelar na ordem certa:** primeiro o detalhe estranho, depois o nome ("Três espadas… uma delas na boca do dono. Roronoa Zoro.").
7. **Ciência em uma frase seca**, logo depois da cena que ela explica, sem "você sabia que".
8. **Ritmo variado:** alternar frases de 2–4 palavras com frases de 10–14. Três curtas seguidas criam tensão; uma longa solta a tensão.
9. **Cortar adjetivos e advérbios.** Se a palavra só repete o que a imagem mostra, sai.
10. **Teste final:** leia em voz alta, sem as imagens. Se der para entender tudo só pelo áudio e não houver nenhuma surpresa, está literal demais.
