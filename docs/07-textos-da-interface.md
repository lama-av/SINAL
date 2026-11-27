# 07 · Textos da interface

**O SINAL fala como o painel de um equipamento de vídeo: rótulos de uma ou duas palavras, verbo no infinitivo nos
botões, termos de quem imprime e de quem mexe com tubo. Só explica na primeira vez e nos erros. Vale para botões,
rótulos, leituras, avisos, erros e para a ajuda dentro do app.** Mesmas regras de escrita do Grão (doc 11 do Grão),
com o vocabulário do SINAL.

Os rótulos dos parâmetros nascem do campo `label` de cada entrada do registro (doc 05, pilar 3). **Este documento é a
fonte desses rótulos:** quem criar uma entrada nova consulta a tabela da seção certa ou acrescenta a linha aqui.

## Voz

| Conceito | Como soa | Faz | Não faz |
| --- | --- | --- | --- |
| Painel | Rótulo de equipamento: substantivo curto, sem frase | "Sinal", "Fósforo", "Serpentina" | "Intensidade do sinal de entrada" |
| Direto | Verbo primeiro, uma ação por botão | "Exportar PNG" | "Clique aqui para gerar a imagem" |
| De ofício | Palavras da serigrafia, da riso e do vídeo analógico | "Tinta", "Retícula", "Varredura", "Área segura" | "Cor primária", "Padrão de pontos", "Linhas horizontais" |
| Sem culpa | O erro é do sistema e sempre tem saída | "Este arquivo não é uma imagem nem um vídeo. Envie PNG, JPEG, WebP, SVG ou vídeo." | "Arquivo inválido." |

Tom por situação:

| Situação | Tom | Exemplo |
| --- | --- | --- |
| Uso normal (a maior parte do tempo) | Confiante, mínimo | "PNG exportado" |
| Primeira vez, recurso novo | Paciente, uma frase de contexto | "Arraste uma imagem, um vídeo ou uma fonte para o canvas." |
| Erro | Calmo, com saída | "A câmera não abriu. O navegador bloqueou o acesso. Libere a câmera no cadeado da barra de endereço." |
| Depois de trocar algo grande | Neutro, com saída | "Projeto "logo-tela" aberto · Desfazer" (quase nada pede confirmação: ver doc 10) |
| Grade pesada, limite do navegador | Informativo, sem alarme | "Grade densa: a prévia pode ficar lenta. A exportação não muda." |

## Regras de escrita

- **Só a primeira letra maiúscula**, em tudo: títulos de seção, botões, rótulos, menus ("Módulos e tons", "Exportar
  PNG"). Em português não se usa "Title Case" em interface. Nomes próprios mantêm a grafia: Floyd–Steinberg,
  Atkinson, PICO, Bayer.
- **Botões:** verbo no infinitivo + objeto ("Exportar SVG", "Abrir projeto", "Trocar agora"). Uma ação muda de nome
  nunca: o botão "Exportar PNG" gera o aviso "PNG exportado".
- **Rótulos de controle:** substantivo de 1 ou 2 palavras ("Contraste", "Escala mínima"). Unidade fica no campo
  numérico, não no rótulo ("Ângulo" + campo "45°").
- **Nada de maiúsculas corridas** em rótulos ou títulos. Siglas, sim: PNG, SVG, JSON, BPM, LFO, SD.
- **Números:** algarismos, vírgula decimal ("0,5"), "×" para proporção de escala ("2×"), "px" colado ao número
  ("4096 px" com espaço fino é opcional; padrão: espaço). Faixas com travessão curto: "0–100".
- **Leituras passageiras** (barra de status, perto do cursor): até 14 caracteres ("120×80", "58 fps", "Gravando").
- **Avisos:** até 14 palavras. **Erros:** o que falhou. Por quê, se ajudar. O que fazer. Até 25 palavras.
- **Sem** "Ops", exclamação, emoji, "com sucesso", "por favor", "inválido", "ilegal", "algo deu errado".
- **Datas:** "26 de novembro de 2026"; na barra, "26/11 14:32". Horário 24 h.
- **Acessibilidade:** todo botão só com ícone tem `aria-label` com o mesmo texto do botão equivalente; o canvas tem
  `aria-label` que descreve a fonte atual ("Prévia: imagem gato.jpg, 120×80 células, Atkinson"); mensagens de erro e
  de progresso entram numa região `aria-live="polite"` (erros que bloqueiam: `assertive`).
- **Cor nunca sozinha:** todo estado tem texto ("Gravando 00:12", não só um ponto vermelho).
- **"Simulação"** sempre visível perto da prévia de tubo ligada.

## Vocabulário (use sempre a mesma palavra)

| Use | Não use | Significa |
| --- | --- | --- |
| Fonte | input, origem, mídia | De onde vem a imagem: Imagem, Vídeo, Câmera, Texto, Mapa de pixel |
| Fonte tipográfica (só quando houver dúvida) / Tipografia | font, typeface | O arquivo TTF/OTF/WOFF. Na seção Texto, basta "Fonte" no botão "Abrir fonte" |
| Grade | grid, malha | Colunas × linhas de células |
| Célula | pixel, bloco | Um quadrado da grade antes de virar módulo |
| Módulo | pixel, marca, sprite | O gráfico desenhado em cada célula |
| Tom | nível de cinza, valor | Claro/escuro de uma célula, 0–1 |
| Nível | midtone, faixa | Cada degrau de tom com seu módulo e sua cor (2–16) |
| Sinal | força, intensidade, opacidade | O controle 0–100 que vai de sólido a desfeito |
| Dithering | pontilhismo, trama | O método que decide quais células acendem |
| Tinta | cor, ink | A cor de impressão ou de fósforo |
| Uma tinta | monocromático, 1 cor | Modo em que tudo sai numa cor só |
| Tela / Papel | modo escuro/claro (para a arte) | Os dois fundos da PICO. **Tema escuro/claro** é só a cor da interface |
| Fósforo | neon, glow | Predefinições de cor da Tela (P1, P3, P4, RGB) |
| Movimento | modulação, animador | O que faz um parâmetro mudar sozinho (LFO, Ruído, Rampa, Sequência, Pista) |
| Pista | lane, faixa, track | Linha de automação na timeline |
| Timeline | linha do tempo (aceito na ajuda) | A régua de tempo abaixo do canvas |
| Semente | seed | Número que fixa todo o aleatório |
| Sortear | randomizar, aleatório | Gerar variação dentro dos limites |
| Predefinição | preset | Conjunto salvo de ajustes de uma parte |
| Projeto | sessão, arquivo de trabalho | O JSON com todos os ajustes e mapas (sem as mídias) |
| Abrir / Salvar projeto | importar/exportar projeto | Arquivo `.json` do SINAL |
| Exportar | baixar, renderizar | Gerar PNG, SVG, vídeo ou ZIP |
| Saída para o tubo | janela de projeção, output | A janela limpa 640×480 para a TV |
| Área segura | safe area, margem | Guia do que a TV de tubo pode cortar |
| Prévia de tubo | efeito CRT, filtro retrô | Simulação de varredura na tela, nunca exportada sem pedir |

## Interface: rótulos por região

### Topo fixo

| Elemento | Texto | Leitor de tela / dica |
| --- | --- | --- |
| Nome | SINAL | "SINAL, versão 0.2.0" |
| Desfazer / Refazer | ícones | "Desfazer (Ctrl+Z)" · "Refazer (Shift+Ctrl+Z)" |
| Projeto | Abrir projeto · Salvar projeto | — |
| Tema | ícone | "Tema claro" / "Tema escuro" (diz para onde vai) |
| Status | `1080×1350 · 120×150 · 58 fps` | "Canvas 1080 por 1350, grade 120 por 150, 58 quadros por segundo" |

> Na barra de status, o separador "·" é a convenção do Grão; aqui fica só nela (dados de leitura rápida). Fora dela,
> sem cadeias com "·".

### Esquerda

| Seção | Controles (rótulo exato) |
| --- | --- |
| Fonte | Imagem · Vídeo · Câmera · Texto · Mapa de pixel · Abrir arquivo · Máscara · Recortar na borda |
| Texto (quando Fonte = Texto) | Texto (até 6 linhas) · Abrir fonte · Tamanho · Entrelinha · Espaçamento · Largura · Altura · Desfoque · Ajustar · *(um slider por eixo, rotulado pelo nome que vem da fonte: "Peso", "Largura"… ou a tag, "BLED")* |
| Mapa de pixel | Colunas · Linhas · Espelhar · Deslocar · Limpar · Inverter · Abrir mapa · Salvar mapa (JSON) · Salvar mapa (SVG) |
| Grade | Proporção · Colunas · Linhas · Automático · Regular · Hexagonal · Dispersão |
| Imagem | Brilho · Contraste · Gama · Viés · Inverter |
| Dithering | Método · Serpentina · **Sinal** · Piso · Prender contorno · Borda |

Nomes dos eixos registrados (quando a fonte não traz nome em `name`/`STAT`): wght → Peso · wdth → Largura · slnt →
Inclinação · ital → Itálico · opsz → Tamanho óptico · demais → a própria tag em maiúsculas (BLED, SCAN, ROND, CASL,
MONO, ELSH), que é como o designer da fonte a chama.

Métodos de dithering (rótulo · grupo): Limiar · — | Bayer 2×2, Bayer 4×4, Bayer 8×8, Ruído azul · Ordenado |
Floyd–Steinberg, Atkinson, Jarvis–Judice–Ninke, Stucki, Sierra · Difusão de erro | Meio-tom · —

Proporções: Original · 1:1 · 4:5 · 4:3 · 3:4 · 16:9 · 9:16 · A paisagem · A retrato · 4:3 SD (640×480)

### Centro

| Elemento | Texto |
| --- | --- |
| Canvas vazio (nunca acontece no início: abre com a demo) | "Arraste uma imagem, um vídeo ou uma fonte para cá." |
| Arrastando arquivo sobre o canvas | "Solte para usar como fonte" · sobre a linha de um nível: "Solte para usar no nível 3" |
| Timeline | Tocar · Pausar · Reiniciar · Nova pista · Velocidade · Restaurar valores |
| Pista | Parâmetro · De · Até · Duração · Atraso · Curva · Repetir · Remover pista |
| Repetir (opções) | Loop · Vai e volta · Uma vez |
| Curva (opções) | Linear · Suave · Cúbica · Elástica |

### Direita

| Seção | Controles |
| --- | --- |
| Módulos e tons | Níveis · Módulo (Quadrado · Ponto · Tríade RGB · Varredura · Cruz · Glifo · Próprio) · Caractere · Abrir módulo · Remover módulo · Cor original · Tamanho · Espaçamento · Sobreposição · Horizontal · Vertical · Escala mínima · Escala máxima · Fundir áreas fortes · Bloco · Limite · Troca aleatória · Quantidade · Alcance · Espera · Trocar agora (Q) |
| Tinta e fundo | Tela · Papel · Uma tinta · Tinta · Fósforo (Verde P1 · Âmbar P3 · Branco P4 · RGB) · Papel (Preto · Rosa flúor · Azul) · Mesclagem (Normal · Multiplicar · Tela · Sobrepor · Diferença) · Fundo (Cor · Degradê · Imagem) · Ângulo · Adicionar parada · Prévia de tubo · Varredura · Sangria · Brilho |
| Movimento | Semente · Sortear · Sorteio anterior · Sorteio seguinte · Pulso · Tamanho pequeno · Tamanho grande · Onda · Ângulo da onda · Rotação · Encaixe · Pausa no encaixe · Transições: Liga · Desliga · Troca de canal |
| Exportar | PNG (1080 · 2160 · 3840 · Próprio) · Exportar PNG · Exportar SVG · Vídeo (24 · 30 · 60 fps) · Formato · Áudio · Gravar vídeo · Parar · Exportar sequência (ZIP) · Cancelar · Abrir saída para o tubo |

Atenção a "Tela": é nome de fundo (Tela/Papel) **e** de mesclagem. Na lista de mesclagem, escrever **"Tela (clarear)"**
para não confundir.

### Menu do parâmetro (ao clicar no rótulo de qualquer controle vivo)

Fixo · LFO · Ruído · Rampa · Sequência · Pista · — e, por fonte: Onda (Seno · Triângulo · Serra · Quadrada) ·
Centro · Amplitude · Frequência · Fase · Suavização · Passos · BPM. Rodapé: "Este controle está em movimento." quando
não for Fixo; o rótulo do controle ganha o sinal **~** antes ("~ Contraste").

## Mensagens de referência

| Onde | Texto |
| --- | --- |
| Primeira abertura (uma vez, some ao primeiro gesto) | Arraste uma imagem, um vídeo ou uma fonte para o canvas. O Sinal leva a forma de sólida a pontos. |
| Sucesso: PNG | PNG exportado (3840×4800) |
| Sucesso: SVG | SVG exportado em uma tinta |
| Sucesso: projeto | Projeto salvo. Procure em Downloads. |
| Sucesso: abrir projeto | Projeto aberto. Mídias não vêm junto: abra a imagem ou o vídeo de novo. |
| Sucesso: vídeo | Vídeo exportado: WebM, 1080×1350, 30 fps, 00:12 |
| Sucesso: ZIP | Sequência exportada: 360 PNGs |
| Progresso: ZIP | Exportando 128 de 360 · Cancelar |
| Gravação | Gravando 00:12 · Parar |
| Aviso: grade densa (> 200×200) | Grade densa: a prévia pode ficar lenta. A exportação não muda. |
| Aviso: SVG com módulo de imagem | Este SVG tem módulos de imagem. Eles saem como raster, não como vetor. |
| Aviso: vídeo sem MP4 | Este navegador não grava MP4. O vídeo sai em WebM. Para MP4, use o Chrome ou converta depois. |
| Aviso: armazenamento bloqueado | O navegador não deixa guardar o projeto aqui. Salve o projeto em arquivo para não perder. |
| Aviso: Safari | No Safari, o vídeo pode sair sem áudio ou em outro formato. O PNG e o SVG não mudam. |
| Erro: tipo de arquivo | Este arquivo não é uma imagem, um vídeo nem uma fonte. Envie PNG, JPEG, WebP, SVG, MP4, WebM, TTF, OTF ou WOFF. |
| Erro: WOFF2 | Esta fonte está em WOFF2. Envie em TTF, OTF ou WOFF para usar os eixos. |
| Erro: fonte sem eixos | Esta fonte não é variável. Ela funciona, mas sem sliders de eixo. |
| Erro: imagem grande demais | A imagem passa de 16 384 px de lado. Reduza e abra de novo. |
| Erro: SVG complexo | Este SVG tem mais de 20 mil formas. Simplifique e abra de novo. |
| Erro: câmera | A câmera não abriu. O navegador bloqueou o acesso. Libere a câmera no cadeado da barra de endereço. |
| Erro: projeto | Não deu para abrir. Este arquivo não é um projeto do SINAL. O projeto atual continua aqui. |
| Erro: projeto de versão nova | Este projeto foi salvo numa versão mais nova do SINAL. Atualize a página e tente de novo. |
| Erro: exportação | Não deu para exportar o PNG. O navegador ficou sem memória. Tente um tamanho menor. |
| Erro: saída para o tubo | A janela do tubo não abriu. O navegador bloqueou pop-ups. Libere pop-ups para este arquivo. |
| Aviso com desfazer: abrir projeto | Projeto "nome" aberto · Desfazer |
| Aviso com desfazer: limpar mapa | Mapa limpo · Desfazer |
| Aviso com desfazer: restaurar níveis | Níveis padrão restaurados · Desfazer |
| Aviso: parar antes de trocar | Pare a gravação para trocar a fonte. |
| Exportando (interface só leitura) | Exportando: ajustes voltam quando terminar |
| Sortear | Sorteio 12 |
| Cancelado | Exportação cancelada |
| Prévia de tubo ligada | Simulação de tubo: não entra na exportação |
| Saída para o tubo (dentro da janela) | Área segura · Ocultar guias (G) · Tela cheia (F) |

## Atalhos (texto da ajuda)

| Tecla | Faz |
| --- | --- |
| Espaço | Tocar ou pausar |
| Q | Trocar agora (troca aleatória) |
| R · Shift+R | Sortear · sorteio anterior |
| M | Menu de movimento do controle com foco |
| Ctrl+Z · Shift+Ctrl+Z | Desfazer · Refazer |
| Ctrl+S · Ctrl+O | Salvar projeto · Abrir projeto |
| Ctrl+E | Exportar PNG |
| G · F | Guias · tela cheia (na saída para o tubo) |

No Mac, Cmd no lugar de Ctrl; a ajuda mostra a tecla certa para o sistema.

## Rótulos acrescentados na produção (0.2–0.4)

Textos que a produção precisou e que não estavam acima. Mesmas regras de escrita.

| Onde | Texto | Pedido |
| --- | --- | --- |
| Grade, leitor de tela do grupo Regular/Hexagonal | Tipo de grade | #005 |
| Fonte, primeira linha da seção | Agora: demo · Agora: Imagem · gato.jpg | #005 |
| Botão desligado (dica) | Chega na versão 0.6 | #005 |
| Linhas com Automático ligado (dica) | Desligue Automático para escolher as linhas | #005 |
| Aviso com botão de fechar | Fechar · leitor de tela: "Fechar aviso" | #005 |
| Abas do tablet, leitor de tela | Painéis | #005 |
| Fonte: botões desligados (dica) | Chega na versão 0.3 · Chega na versão 0.5 | #006 |
| Status, abrindo arquivo (depois de 300 ms) | Abrindo gato.jpg… | #006 |
| Erro: fonte antes da 0.5 | Fontes chegam na versão 0.5. Por enquanto, envie uma imagem ou um vídeo. | #006 |
| Erro: projeto antes da 0.6 | Abrir projeto chega na versão 0.6. Por enquanto, envie uma imagem ou um vídeo. | #006 |
| Erro: imagem pesada | A imagem passa de 50 MB. Reduza e abra de novo. | #006 |
| Erro: SVG pesado | Este SVG passa de 2 MB. Simplifique e abra de novo. | #006 |
| Erro: SVG que não abre | Este SVG não abriu. O arquivo pode estar incompleto. Exporte de novo e tente outra vez. | #006 |
| Erro: imagem que não abre | Esta imagem não abriu. O arquivo pode estar corrompido. | #006 |
| Erro: vídeo que não abre | Este vídeo não abriu neste navegador. Tente MP4 (H.264) ou WebM. | #006 |
| Exportar, campo do tamanho próprio (lado maior, 256–4096) | Tamanho | #007 |
| Exportar, leitura do tamanho final | Sai com 3072×3840 px | #007 |
| Aviso de PNG exportado, botão | Exportar de novo (Ctrl+E) | #007 |
| Progresso do PNG (depois de 1 s) | Exportando PNG 3840×4800… · Cancelar | #007 |
| Fonte Câmera, opção (guardada para a gravação da 0.9) | Microfone | #011 |
| Dica de Borda com Prender contorno desligado | Ligue Prender contorno para escolher a borda | #010 |
| Módulos e tons, linha de cada nível | Nível 0 · Nível 1 … (opção de módulo vazio: Nenhum) | #013 |
| Erro: vídeo solto num nível | Use uma imagem (SVG, PNG ou WebP) como módulo. | #013 |
| Linha do nível: voltar a usar a tinta | Tinta (dica: "Usar a tinta") | #014 |
| Rodapé dos níveis | Restaurar níveis padrão | #014 |
| Troca aleatória: quando troca (segmentos) | Trocar: Por tempo · Manual | #015 |
| Botão no modo Manual, com a contagem | Trocar agora (Q) · 7 | #015 |
| Dica da troca aleatória desligada | Ligue Troca aleatória e use 3 níveis ou mais · Só com a troca Por tempo | #015 |
| Dica do Limite desligado | Ligue Fundir áreas fortes | #015 |
| Cadeado de cada controle sorteável (leitor de tela / dica) | Travar Contraste no Sortear · Travar no Sortear | #016 |
| Menu de movimento: fontes da 0.7 desligadas (dica) | Chega na versão 0.7 | #016 |
| Movimento, ajuda abaixo dos botões | Sorteia só os controles com cadeado aberto, dentro de faixas seguras. | #016 |
| Status ao voltar até o começo da galeria | Antes do primeiro sorteio | #016 |
