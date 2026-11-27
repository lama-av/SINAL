# ADR-005: render em canvas 2D (WebGL só se a medição pedir)

**Status:** Aceito (respostas do chat, 2026-11-26; revisitar depois do teste D3, na 0.4)
**Data:** 2026-11-26
**Decide:** Raphael Magalhães

**Decisão:** o render de referência é canvas 2D, consumindo a lista de desenho em lote por nível (um `Path2D` ou
sprite por nível, caminho rápido em `ImageData` para quadrados). WebGL2 entra só se as medições da 0.2 e da 0.4
(testes D2 e D3) mostrarem que o 2D não sustenta a grade de 400×400, e nesse caso só para a prévia, conferida contra
o 2D.

## Contexto

Uma grade de 400×400 tem 160 mil módulos por quadro. A mesma composição precisa sair em prévia, PNG até 4096 px, SVG,
vídeo e janela do tubo (decisão 9), e ser determinística (decisão 8). O brief também pede mesclagens (normal,
multiplicar, tela, sobrepor, diferença), prévia de tubo (varredura, sangria, brilho) e módulos de imagem enviados.

## Opções consideradas

### A. Canvas 2D (escolhida)

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Baixa/média |
| Custo | Pode ficar lento em 400×400 com módulos complexos |
| Velocidade de iteração | Alta |
| Familiaridade do autor | Alta (p5.js é canvas 2D) |

**Prós:** mesclagens prontas (`globalCompositeOperation`), igual ao SVG em geometria, PNG em qualquer tamanho sem
limite de textura, depuração fácil, mesmo resultado em todos os navegadores.
**Contras:** custo por chamada de desenho; 160 mil módulos complexos podem passar de 30 ms.

### B. WebGL2 com instâncias

| Dimensão | Avaliação |
| --- | --- |
| Complexidade | Alta (shaders, atlas de sprites, perda de contexto, limites de textura) |
| Custo | Dobro de caminhos para manter iguais (prévia vs SVG) |
| Velocidade de iteração | Média |
| Familiaridade do autor | Média |

**Prós:** 160 mil instâncias a 60 fps com folga. **Contras:** PNG de 4096 px pode passar do limite de textura em
máquinas fracas; mesclagens precisam ser reescritas; risco de diferença visual entre prévia e exportação.

### C. Os dois desde o início

**Contras:** dobra o trabalho antes de saber se é preciso.

## Análise das trocas

Quase todo o trabalho pesado acontece na grade pequena (estágios 1 a 7); só o desenho final é em resolução cheia.
Com desenho em lote e o caminho rápido para quadrados, o 2D deve aguentar o caso comum (até ~200×200). Medir antes
de pagar o custo do WebGL evita manter dois renderizadores sem necessidade.

## Consequências

- **Fica mais fácil:** paridade prévia/PNG/SVG, mesclagens, tubo, testes.
- **Fica mais difícil:** grades máximas com módulos complexos podem ficar abaixo de 24 fps (aviso de grade densa).
- **A revisitar:** depois do teste D3 (0.4). Se WebGL entrar, novo ADR substituindo este.

## Próximos passos

- [ ] 0.2: `render/canvas2d.js` com lote por nível e caminho rápido; medir D1, D2, D5.
- [ ] 0.4: medir D3 com ponto e tríade em 400×400 e decidir.

## Medição do D3 (#013, 27/11/2026)

Edge sem janela e **sem GPU** (pior caso), 400×400 com ~139 mil módulos acesos, canvas 1000×1000:

| Caso | Antes | Depois do caminho por padrão |
| --- | --- | --- |
| Quadrado cheio (caminho de pixels, #004) | — | 8 ms/quadro (60 fps) |
| Ponto, mesmo tamanho em todas as células | 349 ms (3 fps) | **14 ms (60 fps)** |
| Tríade RGB, mesmo tamanho | 342 ms (3 fps) | **14 ms (60 fps)** |
| Ponto/Tríade com escala pelo tom (tamanho varia) | 336 ms (3 fps) | 336 ms (sem mudança) |

**Recomendação: WebGL ainda não.** Dois caminhos rápidos em canvas 2D (pixels para quadrado cheio; máscara + padrão
repetido para módulos de tamanho igual que cabem na célula) cobrem o uso comum a 60 fps mesmo sem GPU. O caso lento
é só grade enorme (> 200×200) **com** tamanho variando por célula (escala pelo tom, Meio-tom, dispersão, hexágono),
que já mostra o aviso de grade densa e a meia grade durante o arraste. Próximo passo barato, se o Raphael sentir
falta: agrupar o tamanho em ~16 faixas e usar o mesmo caminho por padrão para cada faixa. WebGL fica para quando
esse caso precisar de 60 fps.
