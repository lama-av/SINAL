# 10 · Design de interação

**O SINAL é uma ferramenta "soberana": a pessoa fica nela por horas, de olho no canvas. Por isso: tudo responde na
hora (menos de 100 ms ou a prévia baixa a resolução enquanto arrasta), nada interrompe com caixa de diálogo
(Desfazer no lugar de "Tem certeza?"), todo comando tem um caminho visível e um atalho, e os únicos modos são os de
mola (só valem enquanto a tecla está apertada). O ponto alto de cada sessão é puxar o Sinal e ver a forma se
desfazer; o fim é a exportação, que precisa terminar com o arquivo nas mãos e o próximo passo à vista.**

Base: Saffer (gatilho → regras → resposta → ciclos), Cooper (postura, intermediários, excise), Lichaw (arco da sessão).
Textos exatos no doc 07; aparência no doc 08; arquitetura no doc 05.

## 1. Postura e público

| | Decisão |
| --- | --- |
| Postura | **Soberana**: sessão longa, atenção total. Interface densa, visual quieto, atalhos para tudo |
| Público principal | Intermediário permanente: Raphael e designers da PICO que já sabem o que é dithering e LFO e não decoram onde fica cada controle |
| Consequência | Controles do dia a dia sempre à vista; avançados dentro das seções recolhidas; nada de tutorial que não dá para pular |
| Segunda postura | **Transitória** na saída para o tubo: janela sem interface, só G (guias) e F (tela cheia) |

O que mais se usa fica mais perto: Sinal (faixa própria), Método de dithering, Colunas, Tinta, Exportar PNG
(Ctrl+E). As seções abrem no estado em que a pessoa deixou (guardado no projeto, não no `localStorage`).

## 2. A sessão como história (peak-end)

| Momento | O que acontece | O que o design garante |
| --- | --- | --- |
| Apresentação | Abre o arquivo | A demo já está **andando** (degradê + "PICO"), o Sinal em 100 e oscilando devagar. Nunca canvas vazio |
| Gatilho | Traz o próprio material | Arrasta qualquer arquivo em qualquer lugar do canvas; a frase "Solte para usar como fonte" aparece já no hover |
| Subida | Ajusta grade, método, módulo | Cada ajuste aparece no próximo quadro; faixa do Sinal muda junto com o método e o módulo |
| Crise | Muitos controles, grade pesada | Seções recolhidas por padrão (só Fonte, Dithering e Exportar abertas na primeira vez); grade densa avisa uma vez e a prévia se adapta sozinha |
| **Clímax** | **Puxa o Sinal de 100 a 0** | A forma vai de sólida a pontos sem perder o contorno, a 60 fps. Este gesto não pode engasgar: se precisar, a prévia baixa a resolução durante o arraste (seção 6) |
| Descida | Coloca em movimento | Clicar no rótulo "Sinal" → LFO em dois cliques; ou aplicar a transição "Desliga" |
| Fim | Exporta | Aviso com o arquivo exato ("PNG exportado (3840×4800)") e o atalho do próximo passo: "Exportar de novo (Ctrl+E)" · "Abrir saída para o tubo" |

## 3. Microinterações principais

Formato: **gatilho → regras → resposta → ciclos/modos.**

### 3.1 Faixa do Sinal

- **Gatilho:** arrastar ou clicar na faixa; setas com o foco nela; roda do mouse com o foco nela (ver seção 10).
- **Regras:** valor 0–100 inteiro. Clique pula para o ponto; arraste segue o cursor. Setas ±1, Shift+setas ±10,
  Home = 0, End = 100. Roda do mouse ±1 por passo (só com foco). Se o Sinal estiver em movimento, mexer na faixa **pausa o
  movimento só deste controle** enquanto segura e grava o novo **centro** do movimento ao soltar (não apaga o LFO).
- **Resposta:** a faixa e o canvas mudam no mesmo quadro; o número grande acompanha. Em movimento: rótulo "~ Sinal"
  e a faixa anda sozinha.
- **Ciclos/modos:** um arraste inteiro = **uma** ação de desfazer. Clique duplo no rótulo = volta ao padrão (100).

### 3.2 Slider + campo numérico (todos os outros controles)

- **Gatilho:** arrastar a alça, clicar no trilho, digitar no campo, setas, roda do mouse com o foco no campo.
- **Regras:** o valor sempre respeita `min/max/step` da declaração (doc 05): o campo não aceita fora da faixa e
  corrige ao sair (sem mensagem de erro: o número volta ao limite e pisca uma vez). Digitar aceita vírgula ou ponto.
  Enter confirma, Esc volta ao valor de antes. **Shift enquanto arrasta = ajuste fino (1/10)** — modo de mola.
- **Resposta:** canvas no próximo quadro; valor em negrito enquanto muda.
- **Ciclos/modos:** gesto contínuo = uma ação de desfazer. Clique duplo no rótulo = padrão.

### 3.3 Menu do parâmetro (deixar um controle vivo)

- **Gatilho:** clicar no rótulo de qualquer controle marcado `live`; no celular, tocar no rótulo (alvo de 40 px).
  Teclado: foco no controle + **M**.
- **Regras:** abre um painel preso ao controle (não é diálogo: não escurece a tela, não trava o resto). Escolher uma
  fonte de movimento (Fixo · LFO · Ruído · Rampa · Sequência · Pista) troca a definição; os campos da fonte aparecem
  ali mesmo. Uma fonte por parâmetro (decisão do chat). Trocar para Fixo guarda a última definição por 1 sessão
  (voltar para LFO restaura os valores).
- **Resposta:** prévia imediata: o controle começa a andar enquanto o painel está aberto. Rótulo ganha "~".
- **Fecha:** clicar fora, Esc ou de novo no rótulo. Nenhum "Aplicar": tudo já está valendo.

### 3.4 Arrastar e soltar arquivos

- **Gatilho:** arquivo entrando na janela; ou "Abrir arquivo"; ou colar (Ctrl+V) uma imagem.
- **Regras:** `io/files.js` reconhece pelo conteúdo (doc 05, pilar 4). Destino pela posição: canvas → fonte;
  linha de um nível → módulo daquele nível; área de fundo na seção Tinta → fundo. SVG ambíguo pergunta **no
  próprio aviso** com três botões ("Usar como imagem · como módulo · como máscara"), sem diálogo.
- **Resposta:** durante o arraste, o destino sob o cursor ganha borda tracejada e a frase do doc 07. Ao soltar:
  troca imediata. Carregamento > 300 ms mostra "Abrindo nome…" no status; > 1 s, barra de progresso fina sob o
  topo.
- **Erro:** tipo desconhecido ou acima do limite → nada muda, aviso do doc 07.
- **Ciclos:** trocar de fonte é uma ação de desfazer (a mídia anterior fica guardada enquanto estiver no histórico;
  o object URL só é revogado quando sai do histórico).

### 3.5 Sortear

- **Gatilho:** botão Sortear ou **R**. "Sorteio anterior": botão ou **Shift+R**.
- **Regras:** sorteia só os parâmetros com `rand: true` e dentro de `randMin/randMax`. Cada sorteio entra numa
  **galeria de sorteios** (pilha de 50, doc 05) **e** no desfazer normal. As duas coisas são diferentes:
  - **Desfazer** volta a última ação, seja ela qual for.
  - **Sorteio anterior / próximo** passeia pelas variações sorteadas, mesmo depois de outros ajustes; serve para
    comparar ("a terceira era melhor").
- **Resposta:** troca imediata; leitura "Sorteio 12" no status por 2 s. Cadeado ao lado de cada controle (aparece
  no hover) trava o parâmetro (`rand: false`).

### 3.6 Troca aleatória (tecla Q)

- **Gatilho:** temporizador (Espera) ou **Q** / botão "Trocar agora".
- **Regras:** troca módulos de níveis vizinhos (Quantidade, Alcance), usando a semente + um contador; o arranjo
  fica **estável** até a próxima troca (nada pisca por quadro).
- **Resposta:** troca no próximo quadro; com o modo manual, o botão mostra o número da troca ("Trocar agora · 7").

### 3.7 Editor de mapa de pixel

- **Gatilho:** clicar alterna a célula; arrastar pinta; botão direito (ou Alt no Mac/trackpad) apaga; no toque,
  um botão "Pintar / Apagar" ao lado do editor (gesto nunca é o único caminho).
- **Regras:** o primeiro toque decide se o arraste pinta ou apaga (se a célula estava apagada, o arraste todo
  pinta). Espelhar, deslocar (setas com o foco no editor), limpar, inverter.
- **Resposta:** célula muda sob o cursor; o canvas principal atualiza ao vivo.
- **Ciclos:** um arraste = uma ação de desfazer. **Limpar não pede confirmação:** o aviso "Mapa limpo · Desfazer"
  fica 6 s.

### 3.8 Timeline e pistas

- **Gatilho:** Espaço (tocar/pausar), clicar ou arrastar na régua (ir para o tempo), "Nova pista", menu do
  parâmetro → Pista.
- **Regras:** arrastar na régua pausa enquanto segura (mola) e retoma ao soltar se estava tocando. Uma pista
  mostra a curva do parâmetro no tempo; arrastar os pontos De/Até muda os valores. Restaurar valores volta todos
  os parâmetros animados ao valor fixo de antes da pista (uma ação de desfazer).
- **Resposta:** cabeça de leitura e tempo "0:02,4" atualizam a cada quadro.

### 3.9 Exportar PNG / SVG

- **Gatilho:** botão ou Ctrl+E (repete o último formato e tamanho usados).
- **Regras:** render no tamanho final, fora do quadro da prévia (o loop da prévia continua).
- **Resposta:** < 1 s: só o aviso final. > 1 s: "Exportando PNG 3840×4800…" com barra, e o botão vira "Cancelar".
  Fim: download automático + aviso com o tamanho exato.

### 3.10 Gravar vídeo e exportar sequência (ZIP)

- **Gravar** (tempo real): ver a máquina de estados na seção 4. Antes de começar, o formato real já aparece no
  campo Formato ("WebM (VP9)" se não houver MP4): a pessoa sabe o que vai sair **antes** de gravar.
- **ZIP** (caminho exato): progresso "Exportando 128 de 360" com estimativa depois de 10 quadros, botão Cancelar
  sempre ativo. Cancelar descarta tudo e volta ao estado de antes, com o aviso "Exportação cancelada".

### 3.11 Saída para o tubo

- **Gatilho:** "Abrir saída para o tubo".
- **Regras:** abre uma janela sem interface (640×480 ou 720×480). G alterna as guias de área segura, F tela cheia,
  Esc sai da tela cheia. O editor continua controlando; a janela só mostra.
- **Resposta:** no editor, o status ganha "Tubo ligado"; fechar a janela tira o aviso. Pop-up bloqueado → aviso do
  doc 07.

## 4. Máquinas de estado

### Fonte

```text
[Demo] --arquivo/câmera--> [Abrindo] --ok--> [Pronta] --arquivo--> [Abrindo]
                                     --erro--> [Pronta (a anterior)] + aviso
[Pronta: câmera] --trocar fonte / fechar página--> para câmera e microfone --> [Abrindo]
```

Nunca existe estado "sem fonte": se algo falha, a fonte anterior continua.

### Reprodução

```text
[Tocando] --Espaço--> [Pausado] --Espaço--> [Tocando]
[Tocando|Pausado] --segurar régua / faixa do Sinal--> [Preso] --soltar--> estado anterior
prefers-reduced-motion: começa em [Pausado]
```

### Gravação de vídeo

```text
[Pronto] --Gravar--> [Conferindo formato] --ok--> [Gravando] --Parar--> [Finalizando] --> [Baixado] --> [Pronto]
                                          --sem suporte--> [Pronto] + aviso (nada é trocado em silêncio)
[Gravando] --erro do navegador--> [Pronto] + aviso + o que já foi gravado é baixado se der
[Gravando]: Exportar PNG continua possível; trocar de fonte pede para parar antes ("Pare a gravação para trocar a fonte.")
```

### Exportação ZIP

```text
[Pronto] --Exportar sequência--> [Renderizando n/N] --fim--> [Empacotando] --> [Baixado] --> [Pronto]
[Renderizando|Empacotando] --Cancelar--> [Pronto] + "Exportação cancelada"
```

Durante [Renderizando], a prévia pausa (o relógio é usado em passos fixos) e o resto da interface fica só leitura,
com o motivo no status ("Exportando: ajustes voltam quando terminar").

## 5. Erros, desfazer e confirmações

- **Desfazer cobre tudo** o que muda o projeto: controles, fonte, mapa, níveis, sorteio, abrir projeto. Histórico
  de 100 ações. Ações que não mudam o projeto (tema, tocar/pausar, abrir seção) não entram.
- **Confirmação só quando não dá para desfazer.** Pela regra acima, quase nada pede confirmação. Abrir projeto,
  limpar mapa e restaurar níveis viram **aviso com Desfazer** (6 s): "Projeto aberto · Desfazer".
- **Prevenir antes de avisar:** campos com limite (não aceitam valor fora); opções impossíveis aparecem desligadas
  com o motivo (Mesclagem com Uma tinta ligada: "Desligue Uma tinta para usar mesclagens"); arquivos recusados
  antes de trocar qualquer coisa.
- **Nenhum beco sem saída:** todo erro diz o que fazer e mantém o estado anterior.

## 6. Tempo de resposta

| Ação | Meta | Se não der |
| --- | --- | --- |
| Arrastar qualquer controle | Próximo quadro (≤ 16 ms; aceitável ≤ 100 ms) | **Qualidade durante o arraste:** se o quadro passar de 50 ms, a prévia cai para meia grade enquanto o dedo/mouse está segurando e volta ao normal ao soltar. A exportação nunca muda |
| Trocar método de dithering ou módulo | ≤ 100 ms | Idem |
| Abrir imagem | ≤ 300 ms sem aviso | "Abrindo nome…" depois de 300 ms; barra depois de 1 s |
| Exportar PNG 4096 | Sem meta fixa | Barra + Cancelar depois de 1 s |
| Exportar ZIP / gravar | Longo | Progresso com estimativa, Cancelar/Parar sempre ativo, o resto da interface diz por que está só leitura |

Grade densa (> 200×200): o aviso aparece **uma vez por projeto**, não a cada mudança.

## 7. Teclado e foco

- Ordem do Tab = ordem visual: topo → esquerda → canvas (foco nele mostra a descrição) → faixa do Sinal → timeline
  → direita.
- Atalhos (doc 07) só valem quando o foco **não** está num campo de texto. Q e R nunca disparam enquanto se digita
  o texto da fonte Texto.
- Esc sempre fecha a coisa mais recente (menu do parâmetro, aviso, tela cheia), uma por vez.
- Toda seção recolhível é um botão com `aria-expanded`; Enter/Espaço abrem.

## 8. Celular e toque

- Alvos ≥ 40 px. Nenhum gesto é o único caminho: botão direito do mapa tem o botão "Pintar / Apagar"; o menu do
  parâmetro abre com toque no rótulo; Sortear e Trocar agora são botões.
- Arrastar sliders horizontalmente não rola a página (`touch-action: pan-y` na linha do controle); o canvas preso
  no topo não rouba a rolagem.
- Sem gestos de dois dedos no canvas nesta versão.

## 9. Estados de cada controle (inventário curto)

| Estado | Slider / campo | Botão | Faixa do Sinal | Linha de nível |
| --- | --- | --- | --- | --- |
| Normal | trilho `--linha`, valor `--texto` | rótulo `--texto` | rampa na tinta | módulo + cor |
| Hover | rótulo realça, cadeado aparece | sublinhado de 1 px | cursor de arraste | "Solte aqui" se houver arquivo |
| Foco | contorno 2 px | contorno 2 px | contorno 2 px | contorno 2 px |
| Pressionado / arrastando | valor em negrito | inverte (fundo `--texto`) | número acompanha | borda tracejada |
| Em movimento | "~" + trilho `--tinta` | — | "~ Sinal", anda sozinha | — |
| Desligado | `--texto-2` + motivo na dica | `--texto-2` + motivo | — | — |
| Carregando | — | "Abrindo…" | — | miniatura cinza |
| Erro | volta ao limite e pisca | aviso invertido | — | aviso na linha |

## 10. Decididas pelo chat (26/11)

- [x] Rolar a roda do mouse sobre sliders muda o valor (como em apps de áudio) ou só rola o painel? **Decidido:** muda
      só quando o controle está com foco, para não mexer sem querer ao rolar o painel.
- [x] Abrir projeto como ação desfazível exige guardar o projeto anterior inteiro no histórico (só JSON, pequeno).
      **Decidido:** sim. Desfazer/refazer sobe para a 0.2.
