# ADR-004: leitura de fonte variável (fvar, contornos e WOFF2)

**Status:** Aceito (respostas do chat, 2026-11-26)
**Data:** 2026-11-26
**Decide:** Raphael Magalhães

**Decisão:** o SINAL lê o arquivo da fonte com código próprio (`fvar`, `avar`, `STAT`, `name`, `cmap`,
`hmtx`/`HVAR`, `glyf`/`gvar`, kerning do `GPOS`/`kern`) e desenha os glifos como caminhos nas coordenadas atuais
dos eixos, sem depender do canvas para variar a fonte. WOFF 1 usa `DecompressionStream('deflate')` (nativo).
**WOFF2 não é lida** (sem decodificador Brotli embutido): o app mostra "Esta fonte está em WOFF2. Envie em TTF, OTF
ou WOFF para usar os eixos."


## Contexto

O pilar 1 pede um slider por eixo, inclusive eixos próprios (BLED, SCAN, ROND, CASL, MONO, ELSH), todos animáveis.
Dois fatos pesam:

1. **O canvas 2D não aceita `font-variation-settings`.** `ctx.font` controla peso e largura, mas não eixos
   arbitrários. Variar BLED ou SCAN pelo canvas exigiria truques assíncronos (SVG com `foreignObject` virando
   imagem), lentos para animar e que podem "contaminar" o canvas e bloquear a exportação.
2. **`FontFace` não expõe a tabela `fvar`.** Para saber quais eixos existem, é preciso ler os bytes de qualquer jeito.

Medição (protótipo [`tests/prototipos/ler-fvar.mjs`](../../tests/prototipos/ler-fvar.mjs)): leitura de `fvar`,
`STAT`, `name` e instâncias da Bahnschrift e da Globotipo (fontes variáveis do Windows) em < 1 ms, ~130 linhas. As
duas têm `avar`, `gvar` e `HVAR`; nenhuma usa CFF2.

## Opções consideradas

### A. Só ler `fvar` (para os sliders) e desenhar com o canvas/CSS

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Baixa |
| Custo | Eixos próprios não funcionam no canvas; truque com SVG é assíncrono |
| Velocidade de iteração | Alta no começo |
| Familiaridade do autor | Alta |

**Contras:** quebra o pilar (BLED/SCAN não animam de verdade); o SVG exportado não teria o contorno do glifo.

### B. Motor de contornos próprio, glyf + gvar (escolhida)

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Alta: ~1 200–1 600 linhas (tabelas, deltas do gvar, IUP, avar, HVAR, cmap 4/12, kerning de pares) |
| Custo | Concentrado na 0.5 |
| Velocidade de iteração | Depois de pronto, qualquer eixo funciona igual |
| Familiaridade do autor | Média (é especificação pública, sem dependências) |

**Prós:** todos os eixos, síncrono (anima a 60 fps com cache de contornos), igual em todos os navegadores, contorno
vetorial real no módulo glifo e no SVG, determinístico.
**Contras:** sem *shaping* complexo (árabe, índico, ligaduras contextuais): suporte declarado a latim com acentos
pré-compostos; fontes CFF2 caem no modo canvas (só `wght`/`wdth`, com aviso).

### C. Embutir uma biblioteca de fontes (ex.: opentype.js, MIT)

**Prós:** pronta. **Contras:** dependência grande (~170 KB), suporte a variação incompleto, contraria a decisão 2
("nenhuma dependência externa, só se indispensável") e a vontade de código original.

### WOFF2

| Opção | Prós | Contras |
| --- | --- | --- |
| **Não ler WOFF2, pedir outro formato (escolhida pelo chat, 26/11)** | zero código, igual em todo navegador | o usuário converte a fonte antes |
| `DecompressionStream('brotli')` | zero código extra | suporte varia por navegador |
| Decodificador Brotli próprio | funciona em todo lugar | ~1 500 linhas + dicionário de ~120 KB |
| Embutir o decodificador oficial (MIT) | funciona em todo lugar, testado | dependência ~+150 KB, aviso de licença |

WOFF2 ainda transforma `glyf`/`loca`; ler contornos de WOFF2 exige desfazer essa transformação (~300 linhas). Os eixos
(`fvar`) não são transformados.

## Análise das trocas

Só B cumpre o pilar 1 inteiro (eixos próprios animáveis, contorno vetorial). O custo é alto mas fica isolado em
`src/font/`, sem tocar no resto, e é testável no Node com fontes OFL. WOFF2 fica fora: quase toda fonte variável
também é distribuída em TTF, e pedir o outro formato custa menos que embutir um descompressor. Se um dia o texto
passar a ser desenhado pelo navegador, a WOFF2 poderia ser desenhada sem eixos.

## Consequências

- **Fica mais fácil:** módulo glifo vetorial, SVG com texto em contorno, eixos na timeline, determinismo.
- **Fica mais difícil:** suporte a scripts complexos (fora da 1.0); CFF2 (melhoria futura).
- **A revisitar:** WOFF2 (só se aparecer fonte que não exista em TTF/OTF/WOFF); CFF2; *shaping* via `GSUB` simples
  (ligaduras latinas).

## Próximos passos

- [ ] 0.5: `font/sfnt.js` a partir do protótipo (com `avar`), `font/outline.js` (glyf + gvar + IUP), `font/layout.js`.
- [ ] 0.5: WOFF2 reconhecida pelos bytes `wOF2` e recusada com a mensagem acima.
- [ ] Escolher fontes de teste OFL para `tests/fontes/` (uma com eixo próprio) e a fonte embutida (Sixtyfour/Doto).
- [ ] Testes L19, L20, M14, D4.
