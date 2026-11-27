# CLAUDE.md — contexto do projeto SINAL

Leia antes de qualquer mudança. Responda e documente em **português do Brasil**, em linguagem simples.

## O que é

SINAL é a ferramenta de dithering e tipografia variável do estúdio **PICO**: cada célula de uma grade é trocada por
um módulo gráfico escolhido pelo tom. Serve para textura de marca, transições do logo e peças para tela, TV de tubo
e impressão em uma tinta. Briefs originais (fonte da verdade do escopo): `docs/brief/prompt-sinal.txt` e, como
referência de recursos, `docs/brief/prompt-base-dithering.txt`.

Projeto de Raphael Magalhães (LAMA), designer de animação e motion. Domina p5.js/JavaScript, faz VJing e trabalha
com TVs de tubo reais (ver a obra Analog Ghost Generator). Explique decisões sem jargão, ou traduza o jargão.

Família: **Motor KV** (motion procedural), **Grão** (caderno riso, `lama-av/Grao`), **SINAL** (este). Separados.

## Estado atual

- **0.0.0 (26/11/2026):** esqueleto do repositório e versionamento. Sem código.
- **0.1.0 (26/11/2026):** Fase 0 entregue: `docs/05-estrutura.md`, `docs/06-lista-de-testes.md`, ADR-002 a 005.
- **0.2.0 (26/11/2026):** casca: demo, interface, imagem e vídeo, grade, ajustes, Limiar, desfazer, PNG (#002–#008).
- **0.3.0 (27/11/2026):** dithering completo, Sinal com piso e contorno preso, faixa do Sinal, câmera (#009–#012).
- **0.4.0 (27/11/2026):** módulos, níveis de tom, fusão, troca aleatória, LFO/ruído, Sortear (#013–#017).
- **Pausa ⏸.** A 0.5 só começa quando o chat marcar "0.5 liberada" no topo da fila do `HANDOFF.md`.
  Relatório da produção: `docs/relatorio-v0.4.md`.
- Roteiro de versões: `docs/04-versionamento.md`. Escopo e fora de escopo: `docs/02-escopo.md`.

## Pedidos de implementação → `HANDOFF.md`

Feedback, UI e UX são decididos no chat do claude.ai e viram pedidos no `HANDOFF.md`. **No VS Code, comece sempre
lendo o `HANDOFF.md`**: não reabra o design; dúvidas vão para "Dúvidas do VS Code"; ao terminar, preencha a resposta
com o que testar.

## Como rodar (a partir da Fase 1)

- Abrir `dev.html` direto no navegador (`file://`). Os módulos de `src/` são **scripts clássicos** (não ES modules),
  porque ES modules não carregam por `file://`. Cada arquivo registra o que exporta em `window.SINAL.<modulo>`.
- `python tools/montar.py` gera `index.html`: um arquivo só, com todo o CSS e JS embutidos. Teste os dois.
- Testes de lógica: `node tests/logic_test.mjs` (ou o Node do VS Code:
  `ELECTRON_RUN_AS_NODE=1 "$LOCALAPPDATA/Programs/Microsoft VS Code/Code.exe" tests/logic_test.mjs`).
- No console, `window.SINAL` expõe o app para inspecionar.

## Os 4 pilares (o que o Raphael mais quer)

1. **Fonte variável de verdade:** eixos lidos da `fvar`, um slider por eixo, todos automatizáveis.
2. **Controles generativos como no Motor KV:** todo parâmetro numérico é um parâmetro vivo (valor, LFO, ruído,
   sequência no BPM ou pista), semente + Sortear com memória, um relógio só.
3. **Dithering modular:** cadeia de estágios com registro; algoritmo ou módulo novo = arquivo novo.
4. **Importar e exportar tudo:** mídia, fontes, módulos, máscaras, mapas, projeto e presets; PNG, SVG, vídeo, ZIP,
   tubo.

Detalhe no pedido #001 do `HANDOFF.md`. Na dúvida entre dois caminhos, escolha o que serve melhor a esses pilares.

## Decisões que não devem ser desfeitas sem conversa

1. **Entrega = um único HTML**, abre por `file://` e em hospedagem estática. Sem build obrigatório para usar,
   sem CDN, analytics, chave de API, login ou chamada de rede. (ADR-001)
2. **Nenhuma dependência externa.** Se for indispensável: licença permissiva, embutida com versão e aviso completo.
3. **Implementação original.** Não copiar código, shaders, presets, nomes ou visual de Dither Boy, Ditherfy ou
   qualquer produto. Algoritmos públicos e documentados.
4. **O logo não é dithering; ele se desfaz em dithering.** Sinal 100 + Limiar = forma sólida; Sinal 0 = pontos,
   sem perder o contorno.
5. **O mapa de células acesas é o desenho; o módulo é livre.**
6. **Uma tinta ligada por padrão.** Tudo precisa poder sair numa cor só (serigrafia, riso, carimbo).
7. **Prévia de tubo nunca entra na exportação sem pedido explícito** e é rotulada como simulação.
8. **Resultado determinístico:** mesma entrada + mesmos controles = mesma imagem. Aleatoriedade sempre semeada.
9. **Um único relógio de animação.** Prévia e exportação usam a mesma função de composição.
10. **Amostragem na resolução da grade** (canvas pequeno reutilizado), nunca na resolução cheia por célula.
11. **Vídeo honesto:** nunca trocar formato em silêncio, nunca renomear WebM como `.mp4`, nunca reduzir a resolução.
12. **Privacidade:** mídia fica no navegador (object URLs revogados); câmera e microfone param ao trocar de fonte ou
    fechar. `localStorage` só para tema e autosave, sempre com `try/catch`.
13. **Segurança:** nunca inserir texto do usuário como HTML; SVG importado é sanitizado; sem `eval`.

## Convenções

- Código e nomes em inglês curto; comentários, interface e documentação em português.
- Um módulo por responsabilidade; o render não conhece a interface; a interface não conhece o render.
- Decisão de arquitetura nova → novo ADR em `docs/adr/` (copie `ADR-000-template.md`).
- Toda mudança visível → linha no `CHANGELOG.md` e atualização do `INSTRUCOES.txt`.
- **Textos:** `docs/07-textos-da-interface.md` (voz, vocabulário, rótulos, mensagens). **Visual:**
  `docs/08-direcao-visual.md` (tokens, tipografia, layout, faixa do Sinal). **Publicar:**
  `docs/09-checklist-de-publicacao.md` (lista inteira a cada versão, inclusive como voltar atrás). **Comportamento:**
  `docs/10-design-de-interacao.md` (cada gesto, estados, desfazer no lugar de confirmar, qualidade durante o arraste).
- **Versão:** `MAIOR.MENOR.CORREÇÃO` (ver `docs/04-versionamento.md`). `VERSION` fica em `src/config.js` e aparece
  na barra de status.
- **Documentação de todas as versões:** a cada versão, `python tools/gerar_docx.py X.Y.Z` gera
  `docs/versoes/Sinal_Documentacao_vX.Y.Z.docx`. Nunca sobrescrever o .docx de uma versão anterior.
- Git: uma tag por versão (`v0.1.0`). Mensagens de commit em português, começando pelo número do pedido
  (`#004 dithering ordenado`).
- Ao terminar uma tarefa, diga ao Raphael **o que testar** e em qual navegador.
