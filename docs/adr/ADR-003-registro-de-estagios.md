# ADR-003: registro de estágios (dithering modular)

**Status:** Aceito (respostas do chat, 2026-11-26)
**Data:** 2026-11-26
**Decide:** Raphael Magalhães

**Decisão:** fontes, algoritmos de dithering, módulos, fundos e transições são entradas de um registro único
(`SINAL.registry.add({kind, id, label, params, função})`). Os parâmetros são declarados com tipo e limites, e é dessa
declaração que saem a interface, a validação do JSON, o Sortear e a lista de parâmetros animáveis. Módulos declaram
geometria num quadrado unitário, usada igual pelo canvas e pelo SVG.

## Contexto

O pilar 3 pede que adicionar um algoritmo ou módulo seja criar um arquivo, sem mexer no resto. O brief tem 11 modos
de dithering, 7 módulos, 6 tipos de fonte e 3 transições, e cada um precisa aparecer na interface, salvar no JSON,
ser sorteável e animável. Escrever isso à mão para cada item multiplica o código e os erros.

## Opções consideradas

### A. `switch` por modo dentro do render, interface escrita à mão

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Baixa por item, alta no total |
| Custo | Cada item novo mexe em 4–5 lugares (render, UI, JSON, Sortear, timeline) |
| Velocidade de iteração | Cai com o número de itens |
| Familiaridade do autor | Alta |

### B. Registro com parâmetros declarados (escolhida)

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Média: registro + gerador de painel + validador genérico |
| Custo | Pago na 0.2; depois, item novo = 1 arquivo |
| Velocidade de iteração | Alta |
| Familiaridade do autor | Alta (lembra a lista de efeitos do Motor KV) |

**Prós:** uma declaração gera tudo; ids estáveis no JSON; testes podem percorrer o registro inteiro ("todo dithering
é determinístico"). **Contras:** painéis gerados precisam de ganchos para casos especiais (editor de mapa, lista de
eixos da fonte, linhas de nível com arrastar); a ordem dos `<script>` precisa colocar o registro antes das entradas.

### C. Plugins carregados pelo usuário (arquivos JS externos)

**Contras:** execução de código de terceiros contraria a decisão 13 (sem `eval`, sem código dinâmico). Fora.

## Análise das trocas

B troca um pouco de estrutura inicial por crescimento barato, que é exatamente o que os 4 pilares pedem. Os casos
especiais da interface ficam como componentes próprios declarados no parâmetro (`type: 'axisSet'`, `'pixelmap'`,
`'levels'`), sem quebrar a regra.

## Consequências

- **Fica mais fácil:** novos modos e módulos, testes em lote, predefinições, Sortear, documentação automática da
  lista de modos.
- **Fica mais difícil:** um estágio que precise de estado entre quadros (feedback) precisa declarar isso
  (`stateful: true`) para o pipeline tratar pré-rolo e cache.
- **A revisitar:** se o painel gerado ficar genérico demais, permitir `ui: 'nome-do-componente'` por parâmetro.

## Próximos passos

- [ ] 0.2: `core/registry.js`, gerador de painel em `ui/`, validador usando as declarações; primeiras entradas:
      fonte `demo`/`image`/`video`, dithering `threshold`, módulo `square`.
- [ ] Teste L5 (registro recusa entradas inválidas).
