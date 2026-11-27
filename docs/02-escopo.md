# 02 · Escopo

**O escopo é o do brief `docs/brief/prompt-sinal.txt`. O outro brief (`prompt-base-dithering.txt`) é referência de
recursos; quando os dois discordam, vale o do SINAL.** Nada fora desta lista entra sem pedido do Raphael.

## Os 4 pilares (prioridade do Raphael, 26/11)

| Pilar | O que significa | Inspiração |
| --- | --- | --- |
| Fonte variável | `fvar` lido de verdade, slider por eixo (inclusive eixos próprios), eixos animáveis | brief §3 |
| Controles generativos | Parâmetro vivo: valor, LFO, ruído, sequência no BPM, pista; semente + Sortear com memória; feedback de vídeo (a decidir); exportação fora do tempo real | Motor KV (modelo do Hydra) |
| Dithering modular | Cadeia de estágios com registro; parâmetros declarados geram interface, JSON e automação | Motor KV, brief §5–6 |
| Importar/exportar | Mídia, fontes, módulos, máscaras, mapas, projeto, presets → PNG, SVG, vídeo, ZIP, tubo | brief §10–11 |

## Dentro (resumo por seção do brief)

| § | Bloco | Essencial |
| --- | --- | --- |
| 1 | Entrega | 1 HTML, `file://`, sem rede, sem dependências, código original |
| 2 | Interface | Mono do sistema, preto e branco, escuro/claro, topo fixo, 3 colunas, slider + número, mobile empilhado, arrastar no canvas, demo inicial |
| 3 | Fontes | Imagem, vídeo, webcam + microfone, texto em fonte variável (até 6 linhas, eixos `fvar`), mapa de pixel 3–64, máscara SVG |
| 4 | Grade e imagem | Proporções (inclui 4:3 SD), até 400×400, regular/hexagonal, dispersão, brilho/contraste/gama/viés/inverter |
| 5 | Dithering | Limiar, Bayer 2/4/8, blue noise, FS, Atkinson, JJN, Stucki, Sierra, Meio-tom, serpentina, **Sinal** |
| 6 | Módulos e tons | 6 módulos + upload, escala por tom, 2–16 níveis, fusão 2×2/3×3/4×4, troca aleatória estável |
| 7 | Tinta e fundo | Tela/Papel, Uma tinta, mesclagens (5), fundo chapado/degradê/imagem, prévia de tubo |
| 8 | Movimento | Relógio único, pistas, easing, modos, animação de pixel, 3 transições com nome |
| 9 | Tubo | Janela limpa 640×480/720×480, área segura, ao vivo |
| 10 | Exportar | PNG até 4096, SVG uma cor, vídeo honesto, ZIP de PNGs |
| 11 | Projeto | Desfazer/refazer, autosave, JSON versionado e validado, SVG sanitizado |
| 12 | Desempenho | rAF, canvases pequenos, cache com limite, fps, aviso de grade densa |

## Diferenças entre os dois briefs (decididas)

| Tema | Brief base | SINAL (vale este) |
| --- | --- | --- |
| Grade máxima | 1000×1000 | 400×400 |
| Linhas de texto | 8 | 6 |
| Tons iniciais | 6 | 2 (aceso/apagado), até 16 |
| Mesclagens | 9 | 5 (normal, multiplicar, tela, sobrepor, diferença), só com Uma tinta desligada |
| Trocar caractere por imagem | Sim | **Fora** (decidido 26/11: o módulo glifo e o módulo por nível cobrem isso) |
| Troca aleatória pela tecla Q | Sim | **Entra na 0.4**, com botão "Trocar agora" para o celular (decidido 26/11) |
| Fontes WOFF2 | Sim | **Recusadas com mensagem**; TTF, OTF e WOFF são lidas (decidido 26/11) |

## Fora (esta versão)

Paletas completas, camadas múltiplas, exportar fontes (OTF/WOFF), uniões "líquidas" entre pixels, física,
colaboração online, qualquer recurso de IA. Vídeo fora do tempo real (WebCodecs) fica para a 1.1.
