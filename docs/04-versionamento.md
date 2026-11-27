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
| **0.1.0** ⏸ | Fase 0 — estrutura | Documento de arquitetura (a)–(i), ADRs 001–005, lista de testes. Sem interface. **Aprovada em 26/11.** | Raphael aprova no chat |
| **0.2.0** | Casca | Núcleo: registro de estágios, parâmetros declarados, `resolve`, relógio (play/pausa), lista de desenho, esquema 1, **desfazer/refazer** (subiu da 0.6 em 26/11). Interface (§2): topo, 3 colunas, tema, seções recolhíveis, slider + número, mobile; demo inicial; imagem e vídeo (§3); grade e ajustes (§4); modo Limiar; módulo quadrado; PNG | Abre por `file://` com demo; arrastar imagem funciona |
| **0.3.0** | Dithering | Todos os modos (§5), serpentina, **Sinal 0–100** com piso e prender contorno, determinismo; webcam | Sinal 100→0 desfaz a demo sem perder contorno |
| **0.4.0** ⏸ | Módulos e tons | Módulos embutidos e upload (§6), tamanho/espaçamento/sobreposição, escala por tom, 2–16 níveis, arrastar na linha, fusão de áreas fortes, troca aleatória estável (tempo, tecla Q, botão "Trocar agora"); **parâmetro vivo: LFO e ruído; semente e Sortear** | Teste visual de cada módulo; LFO e Sortear |
| **0.5.0** | Texto e grade desenhada | Fonte variável com motor de glifos próprio (`fvar`, `avar`, `gvar`) e sliders por eixo; WOFF2 recusada com mensagem; fonte embutida OFL (se der); editor de mapa de pixel (JSON/SVG); máscara de estrutura | Logo desenhado no mapa + fonte variável com eixos certos |
| **0.6.0** ⏸ | Tinta, SVG e projeto | Tela/Papel, fósforos, Uma tinta, mesclagens, fundos, prévia de tubo (§7); SVG em uma cor; autosave; projeto JSON e predefinições (§11) | **Fim da Fase 1.** SVG abre no Illustrator/Inkscape em uma cor |
| **0.7.0** | Movimento | Timeline, pistas (`ramp`, `track`), sequência no BPM, animação de pixel, transições Liga / Desliga / Troca de canal (§8), `mod` por luminância, feedback de vídeo | Transição do logo gravada na tela |
| **0.8.0** ⏸ | Tubo | Janela limpa 640×480 / 720×480, área segura, janela aberta e desenhada pelo editor (§9) | Imagem numa TV real via HDMI→AV |
| **0.9.0** | Saída e beta | Vídeo com `MediaRecorder` (codec testado, áudio), `mod` por áudio, sequência PNG em ZIP com progresso e cancelar (caminho exato), PNG 4096 (§10), desempenho, correções | Lista de testes do §15 passa |
| **1.0.0** | Lançamento | README final, créditos e licenças, lista do que foi testado | — |
| **1.1.0** | Depois da 1.0 | Vídeo fora do tempo real (WebCodecs + empacotador próprio) | — |

## Perguntas em aberto

- [ ] Fonte variável OFL embutida (Sixtyfour? Doto?) — tamanho do arquivo e aviso de licença. Decide na 0.5.
- [x] Render em canvas 2D ou WebGL? Canvas 2D; WebGL só se o teste D3 pedir (ADR-005).
- [x] BroadcastChannel por `file://`? Não usar: o editor abre e desenha na janela do tubo (doc 05, seção f).
- [ ] Nome definitivo (SINAL é provisório) e licença do projeto.
