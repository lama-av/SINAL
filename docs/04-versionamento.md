# 04 · Versionamento

**Versões `MAIOR.MENOR.CORREÇÃO`, uma tag git por versão, um .docx por versão, e pausa para teste no fim de cada
bloco marcado ⏸. A Fase 0 do brief é a 0.1.0; a Fase 1 vai da 0.2 à 0.6; a Fase 2, da 0.7 à 0.9.**

## Regras

| Parte | Muda quando | Exemplo |
| --- | --- | --- |
| **MAIOR** | Quebra o projeto JSON salvo ou muda o comportamento base. Antes da 1.0 fica em 0. | 1.0.0 → 2.0.0 |
| **MENOR** | Fecha um bloco do roteiro (recursos novos). | 0.3.0 → 0.4.0 |
| **CORREÇÃO** | Só conserto ou ajuste depois de um teste, sem recurso novo. | 0.3.0 → 0.3.1 |
| Candidata | Tudo do roteiro pronto, falta teste final. | 1.0.0-rc.1 |

- `schema` do projeto JSON é separado da versão do app. Subir o `schema` exige migração do anterior (ou recusa
  explicada) e ADR.
- A versão aparece na barra de status e no rodapé do PNG/SVG exportado (metadado, não desenho).
- **A cada versão:** `CHANGELOG.md` → `VERSION` em `src/config.js` → `INSTRUCOES.txt` → `python tools/montar.py`
  → testes → commit → tag `vX.Y.Z` → `python tools/gerar_docx.py X.Y.Z`.

## Git e GitHub

- Repositório sugerido: `lama-av/Sinal` (mesmo dono do Grão). Branch `main` sempre funcionando.
- GitHub Pages: Settings → Pages → branch `main`, pasta `/ (root)`. O `index.html` montado é o app.
- Trabalho grande: branch `v0.x` e merge quando a versão fechar. Pequeno: direto na `main`.
- Commits começam pelo número do pedido do `HANDOFF.md`: `#004 dithering ordenado (Bayer e blue noise)`.
- `docs/versoes/*.docx` entra no repositório (é o histórico legível fora do GitHub).

## Roteiro até a 1.0

| Versão | Nome | Entra (seções do brief) | Portão para seguir |
| --- | --- | --- | --- |
| **0.0.0** | Esqueleto | Pastas, regras, versionamento | — |
| **0.1.0** ⏸ | Fase 0 — estrutura | Documento de arquitetura (a)–(g), ADRs, lista de testes. Sem interface. | Raphael aprova no chat |
| **0.2.0** | Casca | Interface (§2): topo, 3 colunas, tema, seções recolhíveis, slider + número, mobile; demo inicial; imagem e vídeo (§3); grade e ajustes (§4); modo Limiar; módulo quadrado; PNG | Abre por `file://` com demo; arrastar imagem funciona |
| **0.3.0** | Dithering | Todos os modos (§5), serpentina, **Sinal 0–100**, determinismo; webcam | Sinal 100→0 desfaz a demo sem perder contorno |
| **0.4.0** ⏸ | Módulos e tons | Módulos embutidos e upload (§6), tamanho/espaçamento/sobreposição, escala por tom, 2–16 níveis, arrastar na linha, fusão de áreas fortes, troca aleatória estável | Teste visual de cada módulo |
| **0.5.0** | Texto e grade desenhada | Fonte variável com leitura de `fvar` e sliders por eixo; fonte embutida OFL (se der); editor de mapa de pixel (JSON/SVG); máscara de estrutura | Logo desenhado no mapa + fonte variável com eixos certos |
| **0.6.0** ⏸ | Tinta, SVG e projeto | Tela/Papel, fósforos, Uma tinta, mesclagens, fundos, prévia de tubo (§7); SVG em uma cor; desfazer/refazer; autosave; projeto JSON (§11) | **Fim da Fase 1.** SVG abre no Illustrator/Inkscape em uma cor |
| **0.7.0** | Movimento | Relógio único, timeline, pistas de automação, animação de pixel, transições Liga / Desliga / Troca de canal (§8) | Transição do logo gravada na tela |
| **0.8.0** ⏸ | Tubo | Janela limpa 640×480 / 720×480, área segura, BroadcastChannel (§9) | Imagem numa TV real via HDMI→AV |
| **0.9.0** | Saída e beta | Vídeo (codec testado, áudio), sequência PNG em ZIP com progresso e cancelar, PNG 4096 (§10), desempenho, correções | Lista de testes do §15 passa |
| **1.0.0** | Lançamento | README final, créditos e licenças, lista do que foi testado | — |

## Perguntas em aberto

- [ ] Fonte variável OFL embutida (Sixtyfour? Doto?) — tamanho do arquivo e aviso de licença. Decide na 0.5.
- [ ] Render em canvas 2D ou WebGL? Decide na Fase 0 (grade 400×400 = 160 mil módulos por quadro).
- [ ] BroadcastChannel funciona entre janelas abertas por `file://` no Chrome? Medir na Fase 0.
- [ ] Nome definitivo (SINAL é provisório) e licença do projeto.
