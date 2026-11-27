# HANDOFF.md — pedidos de implementação para o Claude do VS Code

Ponte entre as duas conversas:

- **claude.ai (chat):** onde o Raphael testa, dá feedback e decide UI/UX. Cada decisão vira um **pedido** aqui.
- **VS Code (Claude Code):** onde os pedidos viram código. Não reabra o design: implemente o que está escrito. Se
  algo for impossível, ambíguo ou contrariar o `CLAUDE.md`, anote em **Dúvidas do VS Code** e pare naquele pedido.

## Como o Claude do VS Code usa este arquivo

1. Leia o `CLAUDE.md` e depois este arquivo, de cima para baixo.
2. Pegue os pedidos **A fazer** na ordem de prioridade (P1 antes de P2).
3. Para cada pedido: marque **Fazendo**; faça só o que está em **O que fazer**, respeitando **Não fazer**; confira
   **Pronto quando**; rode os testes; adicione uma linha no `CHANGELOG.md`; marque **Feito** e preencha
   **Resposta do VS Code** (o que mudou, arquivos, o que ficou de fora, **o que testar**).
4. Nunca apague pedidos feitos. Quando **Feitos** ficar longo, mova para `docs/handoff-arquivo.md`.
5. Ao fechar uma versão: `VERSION` em `src/config.js`, `CHANGELOG.md`, `INSTRUCOES.txt`, tag git `vX.Y.Z` e
   `python tools/gerar_docx.py X.Y.Z`.
6. **Pausas:** no fim de cada versão marcada com ⏸ no roteiro, pare e espere o chat liberar a próxima.

## Como o chat escreve um pedido

```markdown
### #000 — Título curto
- **Status:** A fazer · **Prioridade:** P1 (bloqueia) | P2 (melhora clara) | P3 (detalhe)
- **Versão alvo:** 0.x.0
- **Origem:** brief | teste de DD/MM | pedido do Raphael
- **Problema:** o que acontece hoje e por que atrapalha.
- **O que fazer:**
  - comportamento esperado, do ponto de vista de quem usa; valores concretos.
- **Não fazer:** limites.
- **Pronto quando:**
  - [ ] critério verificável
- **Arquivos prováveis:** `src/...`
- **Resposta do VS Code:** _(preenchido pelo VS Code)_
```

---

## Fila

> **Estado (26/11):** 0.0.0 criada (esqueleto). Próximo: **#001, Fase 0**. Nada de código de interface antes da
> aprovação do documento de estrutura.

### Roteiro (resumo; detalhes em `docs/04-versionamento.md`)

| Versão | Nome | Situação |
| --- | --- | --- |
| 0.1.0 | Fase 0 — documento de estrutura | **A fazer** (#001) ⏸ |
| 0.2.0 | Casca: interface, demo, grade, imagem, Limiar, PNG | Roteiro |
| 0.3.0 | Dithering completo e Sinal | Roteiro |
| 0.4.0 | Módulos e tons | Roteiro ⏸ |
| 0.5.0 | Texto variável (fvar), mapa de pixel, máscara | Roteiro |
| 0.6.0 | Tinta e fundo, SVG, projeto JSON, desfazer | Roteiro ⏸ (fim da Fase 1) |
| 0.7.0 | Relógio, automação, animação de pixel, transições | Roteiro |
| 0.8.0 | Saída para o tubo | Roteiro ⏸ |
| 0.9.0 | Vídeo e ZIP; beta | Roteiro |
| 1.0.0 | Lançamento | Roteiro |

### #001 — Fase 0: documento de estrutura
- **Status:** A fazer · **Prioridade:** P1
- **Versão alvo:** 0.1.0
- **Origem:** brief, seção 14 (Fase 0)
- **Problema:** antes de escrever interface, a arquitetura precisa estar decidida e aprovada, para não refazer o
  núcleo quando entrarem movimento, SVG e vídeo.
- **O que fazer:** criar `docs/05-estrutura.md`, curto (cada seção começa pela conclusão), com:
  - (a) módulos do código e responsabilidades (lista de arquivos de `src/` e o que cada um exporta);
  - (b) modelo de dados do projeto: esquema JSON versionado (`schema: 1`), com limites de cada campo;
  - (c) fluxo de renderização por quadro: fonte → amostragem → ajustes → dithering → módulos → composição → saída;
    o que é cacheado e quando o cache invalida;
  - (d) como o relógio de animação e as pistas alteram o estado (sem mutar o projeto salvo);
  - (e) estratégia de exportação de vídeo (detecção de codec antes, sem troca silenciosa) e de SVG (um `<path>`
    ou `<use>` por módulo, uma cor em modo Uma tinta);
  - (f) riscos e limites do navegador (Safari, `MediaRecorder`, `fvar`, `file://` + BroadcastChannel, memória em
    grades 400×400);
  - (g) lista de testes (vira `docs/06-lista-de-testes.md`).
  - Revisar o ADR-001 e mudar o status para Aceito ou propor outra saída.
  - Abrir ADRs novos para decisões que surgirem (ex.: canvas 2D vs WebGL no render, leitor de `fvar` próprio).
- **Não fazer:** nenhum código de interface. Protótipos descartáveis de 1 arquivo só se uma dúvida técnica precisar
  de medição (ex.: ler `fvar`), guardados em `tests/prototipos/`.
- **Pronto quando:**
  - [ ] `docs/05-estrutura.md` cobre (a)–(g)
  - [ ] `docs/06-lista-de-testes.md` existe
  - [ ] ADR-001 revisado
  - [ ] `CHANGELOG.md` com a 0.1.0 e `Sinal_Documentacao_v0.1.0.docx` gerado
  - [ ] **PARAR** e avisar o Raphael para revisar no chat
- **Arquivos prováveis:** `docs/05-estrutura.md`, `docs/06-lista-de-testes.md`, `docs/adr/`
- **Resposta do VS Code:** _(preenchido pelo VS Code)_

## Dúvidas do VS Code

_(nenhuma)_

## Feitos

_(nenhum)_
