# Relatório da produção 0.2 → 0.4

**O SINAL já abre, desenha e exporta: demo andando, imagem, vídeo e câmera como fonte, os 11 métodos de dithering,
o Sinal com a faixa desenhada pelo método atual, 7 módulos e até 16 níveis de tom, fusão e troca aleatória, LFO e
ruído em qualquer controle, Sortear com galeria, desfazer em tudo e PNG até 4096 px. Tudo num arquivo só, sem rede.
Pendências: ligar o GitHub Pages, testar no Firefox e no Safari, e decidir duas coisas pequenas (ver "Dúvidas").**

Pedidos #002 a #017, de 26 a 27/11/2026. Versões publicadas no GitHub (tags): `v0.2.0`, `v0.3.0`, `v0.4.0`.

## O que entrou

| Versão | O que dá para fazer |
| --- | --- |
| 0.2.0 | Abrir com a demo andando; arrastar/abrir/colar imagem e vídeo; grade (proporção, colunas até 400, regular/hexagonal, dispersão); brilho, contraste, gama, viés, inverter; Limiar; desfazer/refazer; tema claro/escuro; layout de tablet e celular; PNG até 4096 |
| 0.3.0 | Bayer 2/4/8, Ruído azul, Floyd–Steinberg, Atkinson, Jarvis–Judice–Ninke, Stucki, Sierra (com Serpentina), Meio-tom; Sinal com Piso e Prender contorno; faixa do Sinal; câmera e microfone |
| 0.4.0 | Módulos Quadrado, Ponto, Tríade RGB, Varredura, Cruz, Glifo, Próprio (SVG/PNG/WebP); tamanho, espaçamento, sobreposição, escala pelo tom; 2–16 níveis com cor própria ou a tinta; arrastar arquivo na linha do nível; fusão de áreas fortes; troca aleatória (Por tempo, Manual, tecla Q); LFO e Ruído em qualquer controle (menu no rótulo ou M); Semente, Sortear (R), Sorteio anterior/seguinte (Shift+R), cadeado |

Por dentro (para quem for mexer no código): registro de estágios, parâmetros declarados que geram a interface, estado
do quadro congelado (`resolve`), um relógio só, lista de desenho comum a prévia e PNG, cache por estágio. 30 testes
de lógica no Node (`tests/logic_test.mjs`) e uma verificação automática no navegador (`tests/navegador/verificar.py`)
que acusa erro no console e qualquer requisição de rede.

## Desempenho (D1–D3, D5)

Medido no Edge **sem janela e sem GPU** (o pior caso; com a placa de vídeo deve ser igual ou melhor). Todos os
estágios recalculando a cada quadro.

| Medida | Resultado | Alvo |
| --- | --- | --- |
| D1 demo 120 colunas, quadrados | 1,3 ms/quadro → 60 fps | ≥ 55 fps |
| D2 400×400, quadrados | 5,4 ms → 60 fps | ≥ 24 fps |
| D2 400×400, ~136 mil módulos acesos | 9,6 ms → 60 fps | ≥ 24 fps |
| D2b 400×400, Atkinson | 9,9 ms → 60 fps | — |
| D3 400×400, Ponto / Tríade (mesmo tamanho) | 13,4 / 13,3 ms → 60 fps | registrar |
| D3b 400×400, Ponto / Tríade com escala pelo tom | 349 / 350 ms → 3 fps | registrar |
| D5 PNG 4096 | 76–246 ms | < 3 s |
| Arrastar o Sinal 100 → 0 | 15,5 ms (demo) · 22,5 ms (400×400), sem meia grade | sem engasgar |

**Recomendação para o ADR-005: WebGL ainda não.** Dois caminhos rápidos em canvas 2D cobrem o uso comum a 60 fps.
O único caso lento é grade enorme com tamanho variando por célula (escala pelo tom, Meio-tom, dispersão, hexágono):
lá aparece o aviso de grade densa e a meia grade durante o arraste. Se incomodar, o próximo passo barato é agrupar os
tamanhos em ~16 faixas antes de pensar em WebGL (detalhes no ADR-005).

## Dúvidas anotadas (no `HANDOFF.md`)

1. **GitHub Pages desligado.** O endereço responde 404. Raphael: Settings → Pages → `main` / `/ (root)`. O endereço
   certo é `https://lama-av.github.io/SINAL/` (maiúsculas, como o repositório), não `/Sinal/`.
2. **Sem Firefox nem Mac nesta máquina.** Testes automáticos só no Edge (Chromium). M8 no Firefox e M27 no Safari
   ficam para o teste manual.
3. **Tinta padrão branca (Branco P4) até a 0.6.** É uma linha em `core/project.js` se preferir Verde P1.
4. **Tríade RGB em uma tinta.** Com Uma tinta ligada (padrão) as três barras saem da mesma cor; as cores aparecem
   quando a seção Tinta e fundo (0.6) permitir desligar Uma tinta.
5. **Fonte ou projeto soltos antes da hora** mostram "chega na versão 0.5/0.6" (textos novos no doc 07).
6. **Demo com o Sinal oscilando** (doc 10 §2) ainda não está ligada por padrão; dá para ligar com o LFO no rótulo
   "Sinal". Se quiser de fábrica, é um valor no projeto padrão.

## O que o Raphael deve testar (na ordem de uso)

No Chrome, abrindo o `index.html` com duplo clique (depois, repetir no Firefox e no celular):

1. **Abrir:** a demo "PICO" aparece andando, sem tela vazia. A barra do topo mostra `v0.4.0`.
2. **Arrastar uma imagem** (foto e um logo branco sobre preto) para o canvas; testar também um vídeo MP4/WebM e
   Ctrl+V de uma imagem copiada. Arrastar um .gif: aparece a mensagem e nada muda.
3. **Dithering:** passar pelos 11 métodos no menu Método; ligar e desligar Serpentina.
4. **Sinal:** com o logo e Bayer 4×4 (ou Atkinson), puxar a faixa larga de 100 a 0: vira pontos sem perder o
   contorno; desligar Prender contorno e comparar; Ctrl+Z desfaz o arraste inteiro.
5. **Módulos:** Módulos e tons → trocar o módulo do Nível 1 (Ponto, Tríade, Varredura, Cruz, Glifo com outro
   caractere, Próprio com um SVG); Níveis em 4 com módulos diferentes; dar cor a um nível; arrastar um PNG direto na
   linha de um nível; Restaurar níveis padrão e Desfazer.
6. **Troca aleatória:** com 4 níveis, ligar e usar Manual + tecla Q; nada pisca entre as trocas.
7. **LFO:** clicar em "Sinal" (na faixa ou na seção) → LFO; mudar Onda e Frequência; tentar em Contraste e Colunas.
8. **Sortear:** R três vezes, Shift+R três vezes (volta igual); travar um controle no cadeado e sortear de novo.
9. **Câmera:** ligar; a luz apaga ao trocar de fonte e ao fechar a aba.
10. **Exportar:** PNG 3840 e Próprio 4096; abrir os arquivos a 100%. Ctrl+E repete.
11. **Celular:** DevTools a 375 px (ou o celular): sem rolagem horizontal; botão "Trocar agora" com o dedo.
