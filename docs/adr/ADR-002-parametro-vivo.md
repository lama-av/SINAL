# ADR-002: parâmetro vivo

**Status:** Aceito (respostas do chat, 2026-11-26)
**Data:** 2026-11-26
**Decide:** Raphael Magalhães

**Decisão:** todo parâmetro numérico declarado `live` guarda, no projeto, ou um número ou **um** objeto de movimento
(`lfo`, `noise`, `ramp`, `seq`, `track`, `mod`). A cada quadro, `resolve(projeto, t)` avalia todos e devolve um
estado novo e congelado; o projeto nunca é alterado pelo movimento.

## Contexto

O pilar 2 pede controles generativos como no Motor KV: qualquer controle pode oscilar, seguir ruído, andar no BPM ou
seguir uma pista da timeline, e tudo precisa ser igual na prévia, na exportação e ao reabrir o projeto meses depois
(decisões 8 e 9). O brief original só previa "pistas de automação" na 0.7; se o núcleo nascer com valores simples,
cada parâmetro teria que ser reescrito depois.

## Opções consideradas

### A. Valores simples + sistema de automação separado (como no brief base)

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Baixa no começo |
| Custo | Reescrever leitura de parâmetros quando a automação chegar |
| Velocidade de iteração | Boa até a 0.7, depois cai |
| Familiaridade do autor | Alta |

**Prós:** simples de entender. **Contras:** duas fontes de verdade (valor + pista); LFO e ruído viram casos
especiais; a pista costuma gravar no projeto ("restaurar valores" existe só por isso).

### B. Parâmetro vivo com uma fonte de movimento (escolhida)

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Média: um avaliador (`core/live.js`) e um `resolve` |
| Custo | Pago uma vez, na 0.2 |
| Velocidade de iteração | Alta: novo tipo de movimento = um caso no avaliador |
| Familiaridade do autor | Alta (é o modelo do Motor KV e do Hydra) |

**Prós:** uma fonte de verdade; pistas, LFO e ruído são a mesma coisa; projeto salvo guarda a intenção, não o quadro;
arrastar a timeline é só chamar `resolve` com outro `t`.
**Contras:** a interface precisa mostrar "este controle está animado" e editar o objeto; `smooth` precisa ser
calculado sem memória para continuar determinístico.

### C. Pilha de moduladores por parâmetro (base + N fontes somadas)

**Prós:** mais expressivo (LFO + ruído + pista ao mesmo tempo). **Contras:** a timeline fica difícil de ler; a soma
precisa de regras de faixa e de ordem. **Descartada pelo chat em 26/11.**

## Análise das trocas

B custa pouco a mais que A na 0.2 e evita reescrever o núcleo na 0.7. **Decisão do chat (26/11):** sem empilhar.
Para combinar movimentos, um campo numérico da própria fonte (`amp`, `center`, `period`, `phase`) pode ser uma
pista (`track`), **um nível só**; dentro dela, tudo é número. O validador recusa aninhamento mais fundo.

## Consequências

- **Fica mais fácil:** Sortear (só mexe em números e no `center`/`from`/`to`), exportação em passo fixo, predefinições
  de transição (são conjuntos de objetos de movimento), timeline (lista dos parâmetros não fixos).
- **Fica mais difícil:** validação do JSON (cada tipo de movimento tem seus campos e limites); `mod` por microfone não
  é determinístico (documentado).
- **Calendário:** `mod` por luminância e feedback na 0.7; `mod` por áudio na 0.9.

## Próximos passos

- [ ] 0.2: `core/params.js`, `core/resolve.js` e o formato aceitando objetos (avaliador só com número fixo).
- [ ] 0.4: `lfo` e `noise` no avaliador; Sortear e pilha.
- [ ] 0.7: `ramp`, `track` (inclusive dentro de um campo de outra fonte, um nível), `seq`, `mod` por luminância.
- [ ] 0.9: `mod` por áudio.
