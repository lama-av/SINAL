# 01 · Conceito

**O SINAL troca cada célula de uma grade por um módulo escolhido pelo tom. O que importa é o mapa de células acesas;
o módulo é livre. O controle principal, Sinal, leva uma forma de sólida (100) a desfeita em pontos (0) sem perder o
contorno — é assim que o logo da PICO "perde sinal".**

## Para quê

- Textura de marca da PICO.
- Transições do logo: ligar, desligar, trocar de canal.
- Peças para tela, para TVs de tubo reais (via conversor HDMI→AV, filmadas) e para impressão em uma tinta
  (serigrafia, risografia, carimbo).

## Os dois fundos da PICO

| | Tela | Papel |
| --- | --- | --- |
| Fundo | Preto | Branco quente |
| Cor | Luz de fósforo; espectro todo | Preto e no máximo um fluorescente |
| Predefinições | Verde P1, âmbar P3, branco P4, RGB | Preto, rosa fluorescente, azul |

## Princípios

1. **O logo não é dithering; ele se desfaz em dithering.** Silhueta sólida desenhada em grade de pixel.
2. **O pixel é trocável:** quadrado, ponto, tríade RGB de tubo, linha de varredura, glifo, gráfico do usuário.
3. **Passou pelo tubo:** sempre há uma saída limpa para TV real.
4. **Uma tinta por padrão:** tudo precisa poder sair numa cor só.
5. **Determinístico:** mesma entrada, mesma imagem. Dá para refazer uma peça meses depois a partir do JSON.
6. **Ferramenta de designer, não demo técnica:** imediata, visual, mínima. Abre com algo funcionando.

## Fluxo em uma frase

Fonte (imagem, vídeo, câmera, texto, mapa de pixel) → amostrada na resolução da grade → ajustes de tom → Sinal →
dithering → módulo por nível → tinta e fundo → canvas, PNG, SVG, vídeo, ZIP ou janela do tubo.

## Relação com os outros projetos

- **Motor KV:** motion procedural com fontes variáveis, halftone e dithering como efeitos. O SINAL é uma ferramenta
  focada e fechada; ideias podem migrar entre os dois, código não é compartilhado por enquanto.
- **Grão:** mesmo método de trabalho (chat decide, VS Code implementa, docx por versão); nenhum código em comum.
- **Analog Ghost Generator / VJing:** a saída para o tubo vem dessa prática com TVs CRT.
