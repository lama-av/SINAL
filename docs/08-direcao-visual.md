# 08 · Direção visual da interface

**A interface é preto e branco puros, em fonte monoespaçada do sistema, sem cor própria. A única cor que aparece fora
do canvas é a tinta atual, e só onde ela informa algo (controle em movimento, gravação, foco). A peça memorável é o
próprio controle Sinal: ele é desenhado com o dithering que está ligado, então a interface mostra no traço o que a
ferramenta faz. Todo o resto fica quieto, numa grade de 4 px, com cantos retos.**

O brief fixa: minimalista, preto e branco, tema escuro (padrão) e claro, texto em mono do sistema, rótulos curtos em
português, topo fixo, três colunas, timeline abaixo do canvas, mobile empilhado. Isto aqui decide o resto.

## 1. Cor

| Token | Tema escuro (padrão) | Tema claro | Uso |
| --- | --- | --- | --- |
| `--fundo` | `#000000` | `#FFFFFF` | Fundo da página e dos painéis (não há "cartão") |
| `--texto` | `#FFFFFF` | `#000000` | Rótulos, valores, botões |
| `--texto-2` | `#8C8C8C` | `#6B6B6B` | Ajuda, unidades, estado desligado (contraste ≥ 5:1 nos dois) |
| `--linha` | `#2E2E2E` | `#D4D4D4` | Divisória de seção, borda de campo, trilho de slider |
| `--palco` | `#141414` | `#EDEDED` | Área ao redor do canvas (para a borda da arte aparecer) |
| `--tinta` | cor da tinta atual | cor da tinta atual | Só: controle em movimento (~), gravando, foco do Sinal |

- **Preto é `#000000` e branco é `#FFFFFF`**, sem cinza azulado nem "quase preto" no lugar. A Tela da PICO é preto
  de verdade; a interface acompanha.
- **Tema ≠ Tela/Papel.** O tema muda a interface; Tela/Papel mudam a arte. Combinações cruzadas são válidas (arte em
  Papel com interface escura).
- Se a tinta atual tiver contraste < 3:1 com `--fundo` (ex.: amarelo no tema claro), a interface usa `--texto` no lugar
  de `--tinta` e mantém o sinal "~". Testar com a função de contraste em `ui/theme.js`.
- **Alertas sem cor:** aviso e erro aparecem em **bloco invertido** (fundo `--texto`, letra `--fundo`), com o texto
  começando pelo que falhou. Nada de vermelho/verde de sistema.

## 2. Tipografia

Uma família só, a mono do sistema (exigência do brief):

```css
font-family: ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
font-variant-numeric: tabular-nums slashed-zero;
```

| Papel | Tamanho / entrelinha | Peso | Exemplo |
| --- | --- | --- | --- |
| Nome no topo | 13 / 16 px, espaçamento +0,08em | 700 | SINAL |
| Título de seção | 13 / 20 px | 700 | Módulos e tons |
| Rótulo, botão, valor | 12 / 16 px | 400 (valor ativo: 700) | Contraste · 1,20 |
| Ajuda, unidade, status | 11 / 16 px | 400, `--texto-2` | 120×150 |
| Valor do Sinal | 32 / 32 px | 700 | 64 |

- Escala curta (11–13 px) porque a interface é densa e mono; o único salto é o valor do Sinal.
- Hierarquia por **peso e posição**, não por tamanho nem por caixa alta. Sem maiúsculas corridas (vale o doc 07).
- Números sempre tabulares, para os valores não "dançarem" quando um slider anda.
- O texto do usuário (campo de texto da fonte Texto) é mostrado **na fonte que ele carregou**, não na mono.

## 3. Grade, forma e espaçamento

- Unidade **4 px**. Espaços: 4, 8, 12, 16, 24. Altura de linha de controle: **28 px** (24 px no mobile não: no mobile
  sobe para 40 px, alvo de toque).
- **Cantos retos (0 px) em tudo.** O SINAL é feito de células; arredondar contradiria o assunto. Única exceção: o
  módulo "Ponto" no seletor, que é redondo porque é o desenho dele.
- Bordas de 1 px `--linha`. Sem sombra, sem degradê decorativo, sem vidro/desfoque.
- Seções separadas por uma linha e pelo título; o conteúdo **não** fica dentro de caixas.
- Ícones: desenhados na grade 5×5 do logo (mesma lógica de células), 20 px, traço cheio; cada um com rótulo.

## 4. Layout

Desktop (≥ 1280 px):

```text
┌───────────────────────────────────────────────────────────────────────────────┐
│ ▣ SINAL   ↶ ↷   Abrir projeto  Salvar projeto        1080×1350 · 120×150 · 58 fps  ◐ │  40 px fixo
├──────────────┬───────────────────────────────────────────────┬────────────────┤
│ Fonte      ▾ │                                               │ Módulos e tons▾│
│ Grade      ▾ │                                               │ Tinta e fundo ▾│
│ Imagem     ▾ │               canvas (encaixa,                │ Movimento     ▾│
│ Dithering  ▾ │             mantém a proporção)               │ Exportar      ▾│
│              │                                               │                │
│  280 px,     │                                               │  300 px,       │
│  rola sozinho│                                               │  rola sozinho  │
│              ├───────────────────────────────────────────────┤                │
│              │ SINAL ▓▓▓▓▓▓▓▒▒▒▒░░░░░·  ·    ·     64        │                │  56 px
│              ├───────────────────────────────────────────────┤                │
│              │ ▶ ↺  0:02,4 ┼────┼────┼────┼────┼────┼────┼── │                │
│              │ ~ Contraste   ▁▂▄▆█▆▄▂▁                        │  timeline      │
│              │ ~ wght        ────────╱╲────                   │  ≥ 120 px      │
└──────────────┴───────────────────────────────────────────────┴────────────────┘
```

- Tablet (768–1279 px): as duas colunas viram **uma** à esquerda, com duas abas: "Entrada" (Fonte, Grade, Imagem,
  Dithering) e "Saída" (Módulos, Tinta, Movimento, Exportar). Canvas, Sinal e timeline ficam à direita.
- Mobile (< 768 px): canvas no topo, preso enquanto rola (até 50% da altura), faixa do Sinal logo abaixo, depois as
  seções empilhadas na ordem do desktop (esquerda, depois direita), timeline por último. Sem rolagem horizontal.
- Alinhamento: tudo à esquerda; valores numéricos alinhados à direita da linha, em coluna (tabulares).
- Cada linha de controle: `rótulo …… [slider] [campo]`. O campo numérico tem 6 caracteres de largura.

## 5. O elemento memorável: a faixa do Sinal

- Uma faixa de largura total entre o canvas e a timeline, 56 px de altura.
- O trilho é uma **rampa de tom de 0 a 100 renderizada com o método de dithering e o módulo atuais**, na tinta atual,
  em resolução baixa (uma célula = 4 px). Trocar Atkinson por Bayer, ou Quadrado por Tríade RGB, muda a faixa na hora.
- O valor atual (32 px, negrito) fica à direita; o trecho acima do valor fica apagado (`--linha`).
- Arrastar em qualquer ponto da faixa muda o Sinal; as setas mudam de 1 em 1 (Shift: de 10 em 10).
- Com o Sinal em movimento (LFO, pista), a faixa anda sozinha e o rótulo ganha "~".
- É desenhada pela mesma função de composição do canvas (lista de desenho), num canvas pequeno: custo desprezível.

Esse é o único lugar em que a interface "se exibe". Os outros sliders são simples: trilho de 1 px, alça de 8×16 px,
preenchimento sólido `--texto` até o valor.

## 6. Estados e movimento

| Estado | Como aparece |
| --- | --- |
| Foco do teclado | Contorno de 2 px `--texto` com 2 px de afastamento, sempre visível (`:focus-visible`) |
| Hover | Rótulo vai para `--texto` (sai do `--texto-2` quando estava desligado). Nada mais |
| Controle em movimento | "~" antes do rótulo, trilho na cor `--tinta` |
| Desligado / indisponível | `--texto-2`, com o motivo na dica ("Só com Uma tinta desligada") |
| Arrastando arquivo | Canvas ganha borda tracejada de 2 px `--texto` e a frase do doc 07 |
| Gravando | Botão vira "Parar", contador "Gravando 00:12" na barra de status, quadrado 8×8 `--tinta` piscando a 1 Hz |
| Erro / aviso | Bloco invertido no rodapé do canvas, some em 6 s (erro que bloqueia fica até fechar) |

- Movimento da interface só como resposta: seção abre/fecha em 120 ms; nada entra com fade na carga da página.
- A única animação sem gesto é a **demo inicial** rodando no canvas — ela já é o "hero".
- `prefers-reduced-motion`: a demo abre pausada com o botão Tocar em destaque; aberturas de seção ficam instantâneas.

## 7. Revisão contra o padrão genérico

| Escolha que seria o padrão | Por que não / o que mudou |
| --- | --- |
| Fundo quase preto com um acento verde-ácido fixo | O verde P1 existe, mas é uma **tinta escolhida pelo usuário**, não a cor da marca da interface. A interface não tem acento próprio |
| Cantos retos e linhas finas "estilo jornal" | Mantidos, mas pelo motivo do assunto (células, grade de pixel); sem colunas de jornal nem filetes decorativos |
| Mono só para "dados" | Aqui a mono é a voz inteira (exigência do brief), não um tempero para números |
| Rótulos em caixa alta espaçada sobre cada seção | Cortado: títulos em caixa normal e negrito |
| Cartões arredondados com sombra | Cortado: nada fica em caixa; seções são linhas |
| "→" no fim de botões | Cortado |
| Hero com número grande e etiqueta | O hero é a demo viva no canvas; o único número grande é o valor do Sinal, que é um controle de verdade |

## 8. Piso de qualidade (não anunciar, só cumprir)

- Contraste AA em todo texto (≥ 4,5:1; `--texto-2` ≥ 5:1 nos dois temas).
- Tudo alcançável pelo teclado, na ordem visual; sliders respondem a setas, Home/End, PageUp/PageDown.
- Alvos de toque ≥ 40 px no mobile.
- Funciona em 320 px de largura sem rolagem horizontal.
- Tema salvo em `localStorage` com `try/catch`; sem preferência salva, abre **escuro** (padrão do brief), mesmo que
  o sistema esteja no claro.
