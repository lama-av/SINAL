# SINAL

**Gerador de dithering da PICO para imagem, vídeo, webcam, texto em fonte variável e mapas de pixel.** Cada célula
da grade vira um módulo gráfico escolhido pelo tom. Faz textura de marca, transições de logo e peças para tela,
para TV de tubo e para impressão em uma cor.

> **Versão:** `0.0.0`: esqueleto do repositório (26/11/2026). Ainda não há código.
> Próximo passo: **Fase 0** (documento de estrutura, sem interface). Roteiro: [docs/04-versionamento.md](docs/04-versionamento.md).

## Abrir

| | Link |
| --- | --- |
| **App** (quando existir) | `https://lama-av.github.io/Sinal/` |
| Como usar | [INSTRUCOES.txt](INSTRUCOES.txt) |
| Pedidos para o VS Code | [HANDOFF.md](HANDOFF.md) |
| Histórico | [CHANGELOG.md](CHANGELOG.md) |

## O que ele vai fazer

- **Fontes:** imagem, vídeo em loop, webcam (+ microfone), texto em fonte variável com sliders lidos da tabela
  `fvar`, editor de mapa de pixel (o logo em grade) e máscara SVG.
- **Dithering:** Limiar, Bayer 2/4/8, blue noise, Floyd–Steinberg, Atkinson, JJN, Stucki, Sierra e Meio-tom.
  Controle **Sinal** (0–100): de forma sólida a forma desfeita em pontos, sem perder o contorno.
- **Módulos:** quadrado, ponto, tríade RGB, linha de varredura, cruz, glifo ou gráfico do usuário. Até 16 tons.
- **Tinta:** Tela (preto, fósforo) / Papel (branco quente, uma tinta). **Uma tinta** ligada por padrão.
- **Movimento:** relógio único, pistas de automação, transições Liga / Desliga / Troca de canal.
- **Saída:** PNG até 4096 px, SVG em uma cor, vídeo, sequência PNG em ZIP e janela limpa para TV de tubo (640×480).

## Para quem desenvolve

Entrega: **um único arquivo HTML** (abre por `file://`), sem dependências, sem rede. Como chegar lá sem perder a
organização em módulos está no [ADR-001](docs/adr/ADR-001-arquivo-unico.md) (proposto).

1. Leia [CLAUDE.md](CLAUDE.md) (regras e decisões) e [HANDOFF.md](HANDOFF.md) (fila de pedidos).
2. Desenvolver: abrir `dev.html` (carrega `src/` em scripts clássicos; funciona por `file://`).
3. Montar o arquivo único: `python tools/montar.py` → `index.html` (é o que vai para o GitHub Pages).
4. Fechou uma versão: `CHANGELOG.md` + `VERSION` em `src/config.js` + `python tools/gerar_docx.py X.Y.Z`.

```
index.html          arquivo único montado (entrega; não editar à mão)
dev.html            página de desenvolvimento (a partir da Fase 1)
src/                código em módulos, um por responsabilidade
docs/               conceito, escopo, referências, versionamento, ADRs, briefs originais, docx de cada versão
tests/              testes de lógica (dithering, esquema JSON, ZIP)
tools/              montar.py (arquivo único), gerar_docx.py (documentação por versão, com pandoc)
```

## Família

**Motor KV** (motion procedural) · **Grão** (caderno de animação riso) · **SINAL** (dithering e tipografia variável
da PICO). Projetos separados; o SINAL não depende dos outros.

## Créditos

Ainda sem dependências de terceiros. Toda dependência ou fonte embutida entra aqui com versão e licença.
Algoritmos de dithering: publicações originais (Floyd & Steinberg 1976; Jarvis, Judice & Ninke 1976; Stucki 1981;
Bayer 1973; Atkinson; Sierra). Código próprio; nada copiado de Dither Boy, Ditherfy ou similares.

## Licença

A definir. Projeto de Raphael Magalhães (LAMA) para o estúdio PICO. O nome SINAL é provisório e não foi verificado
para registro de marca.
