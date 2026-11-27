# 02 · Escopo

**O escopo é o do brief `docs/brief/prompt-sinal.txt`. O outro brief (`prompt-base-dithering.txt`) é referência de
recursos; quando os dois discordam, vale o do SINAL.** Nada fora desta lista entra sem pedido do Raphael.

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
| Trocar caractere por imagem | Sim | Não previsto (o módulo glifo cobre parte) → perguntar ao Raphael |
| Troca aleatória pela tecla Q | Sim | Não citado → candidato para a 0.4 |

## Fora (esta versão)

Paletas completas, camadas múltiplas, exportar fontes (OTF/WOFF), uniões "líquidas" entre pixels, física,
colaboração online, qualquer recurso de IA.
