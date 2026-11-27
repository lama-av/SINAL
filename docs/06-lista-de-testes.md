# 06 · Lista de testes

**Duas camadas. Lógica no Node: rápida, roda a cada mudança, e nenhum pedido fecha com ela falhando. Roteiro manual
no navegador: por versão, e completo (o §15 do brief) na 0.9. Cada item diz em que versão passa a valer; um item que
entrou nunca sai.**

Como rodar a lógica: `node tests/logic_test.mjs` (ou o Node do VS Code, ver `CLAUDE.md`). Navegadores: Chrome e Edge
em toda versão; Firefox em toda versão a partir da 0.3; Safari a cada ⏸.

## 1. Lógica (Node, `tests/logic_test.mjs`)

| # | Teste | Confere | Desde |
| --- | --- | --- | --- |
| L1 | Versão | `VERSION` de `src/config.js` = a de `index.html` montado | 0.2 |
| L2 | Sem rede | nenhum arquivo de `src/` nem o `index.html` contém `http://`, `https://`, `//cdn`, `fetch(`, `XMLHttpRequest`, `eval(`, `new Function` | 0.2 |
| L3 | PRNG | mesma semente → mesma sequência; `hash(s,i,j,k)` estável e bem distribuído (média ≈ 0,5) | 0.2 |
| L4 | Easings | f(0)=0, f(1)=1 para todos; elástico passa de 1 e volta | 0.2 |
| L5 | Registro | `add` recusa id repetido, tipo desconhecido ou parâmetro sem limites; `list` em ordem estável | 0.2 |
| L6 | Parâmetros | `clamp`, tipos, caminho `"a.b.c"`; valor fora do limite volta ao mais próximo | 0.2 |
| L7 | `resolve` | não altera o projeto (projeto congelado com `Object.freeze` profundo); mesmo `t` → mesmo estado | 0.2 |
| L8 | Ajustes | brilho/contraste/gama/viés/inverter com valores de referência em 5 tons | 0.2 |
| L9 | Limiar e Sinal | Sinal 100 + Limiar numa silhueta → todas as células dentro acesas, todas fora apagadas; Sinal 0 com piso 0,5 → densidade ≈ metade dentro; "prender contorno" (1–3 células) → borda toda acesa; nada aceso fora | 0.3 |
| L10 | Dithering determinístico | cada algoritmo, mesma entrada 2× → mesmos níveis; degradê 0→1 dá densidade crescente | 0.3 |
| L11 | Difusão | soma dos pesos de cada kernel = 1 (Atkinson = 6/8, documentado); serpentina muda a saída e continua determinística | 0.3 |
| L12 | Bayer e blue noise | matrizes 2/4/8 corretas; blue noise 64×64 é uma permutação de 0…4095 e igual a cada carga | 0.3 |
| L13 | Níveis | 2 a 16 níveis; nível sempre em `0…L−1` | 0.4 |
| L14 | Fusão | área sólida 4×4 vira 1 bloco 4×4; área abaixo do limiar não funde | 0.4 |
| L15 | Troca aleatória estável | mesmo período de espera → mesma troca; período seguinte → troca diferente; modo manual: só muda a cada toque (Q / "Trocar agora") | 0.4 |
| L16 | Parâmetro vivo | LFO (4 formas) em t = 0, ¼, ½, ¾ do período; ruído semeado repetível; `clamp` aplicado; validador aceita pista dentro de um campo da fonte (1 nível) e recusa 2 níveis | 0.4 |
| L17 | Sortear | só mexe em `rand: true`, respeita `randMin/randMax`, `voltar` restaura exatamente | 0.4 |
| L18 | Layout | hexagonal desloca linhas ímpares em ½ célula; dispersão é igual em dois renders | 0.4 |
| L19 | `sfnt` | fonte de teste OFL em `tests/fontes/`: eixos, limites, instâncias, nomes da `STAT` iguais ao esperado; WOFF = TTF; WOFF2 → erro com a mensagem combinada | 0.5 |
| L20 | Contorno variável | glifo "O" em duas coordenadas dá caminhos diferentes; no padrão, igual ao contorno sem `gvar`; `avar` aplicada | 0.5 |
| L21 | Mapa de pixel | JSON → mapa → JSON idêntico; SVG exportado tem um retângulo por célula acesa | 0.5 |
| L22 | Sanitizador SVG | remove `<script>`, `on*=`, `javascript:`, `href` externo, `<foreignObject>`, `<!ENTITY`; recusa > 20 mil nós | 0.2 |
| L23 | Projeto JSON | válido abre; tipo errado recusa sem mudar o atual; `schema` maior recusa com mensagem; > 2 MB recusa | 0.6 |
| L24 | SVG exportado | Uma tinta → um `fill` só; um `<path>` por nível; sem prévia de tubo; `<desc>` com versão | 0.6 |
| L25 | Desfazer | gesto contínuo = 1 passo; limite de 100; refazer some depois de nova ação | 0.2 |
| L26 | Relógio em passo fixo | `t = n/fps` exato, sem acúmulo de erro em 10 000 quadros | 0.7 |
| L27 | Pistas | `ramp` nos modos once/loop/pingpong; `track` com 3 chaves e easing; `seq` no BPM | 0.7 |
| L27b | Feedback determinístico | exportar 60 quadros 2× desde o quadro 0 com a mesma semente → quadros idênticos | 0.7 |
| L28 | ZIP | arquivo abre no leitor do sistema; CRC32 de cada entrada confere | 0.9 |
| L29 | Empacotador de vídeo (WebCodecs) | cabeçalho WebM/MP4 válido; número de quadros = esperado | 1.1 |

## 2. Manual no navegador (por versão)

Abrir sempre **`dev.html` e `index.html`**, os dois por `file://`, e com o console aberto (zero erros, zero
requisições na aba Rede).

| # | Teste | Como | Desde |
| --- | --- | --- | --- |
| M1 | Abre com demo | duplo clique no `index.html`: demo aparece em < 1 s, nunca tela vazia | 0.2 |
| M2 | Arrastar imagem | soltar PNG/JPEG/WebP/SVG no canvas; proporção passa para a original | 0.2 |
| M3 | Vídeo em loop | soltar MP4/WebM; toca em loop; fps aparece no status | 0.2 |
| M4 | Grade | colunas 1 → 400; aviso de grade densa; regular e hexagonal | 0.2 |
| M5 | Interface | seções recolhem; slider e número sincronizados; tema escuro/claro guardado ao recarregar | 0.2 |
| M6 | Mobile | DevTools 375 px: tudo empilhado, sem rolagem horizontal | 0.2 |
| M7 | PNG | 1080, 2160, 3840 e 4096: arquivo com o tamanho exato e nítido (não ampliado) | 0.2 |
| M8 | Cada dithering | percorrer todos os modos na demo e numa foto; serpentina liga/desliga | 0.3 |
| M9 | Sinal | silhueta: 100 → 0 desfaz em pontos sem perder o contorno | 0.3 |
| M10 | Webcam | liga, troca de fonte, a luz da câmera apaga | 0.3 |
| M11 | Cada módulo | quadrado, ponto, tríade, varredura, cruz, glifo, upload (proporção mantida) | 0.4 |
| M12 | Arrastar na linha | soltar SVG/PNG direto na linha de um nível de tom | 0.4 |
| M13 | LFO e Sortear | LFO no Sinal anima; Sortear 3× e voltar 3× restaura | 0.4 |
| M13b | Tecla Q | troca aleatória em modo manual: Q troca, botão "Trocar agora" troca (testar no celular), nada pisca entre toques | 0.4 |
| M14 | Fonte variável | enviar TTF, OTF e WOFF variáveis: eixos e nomes certos, inclusive eixo próprio; instância nomeada aplica. Enviar WOFF2: aparece "Esta fonte está em WOFF2. Envie em TTF, OTF ou WOFF para usar os eixos." e nada quebra | 0.5 |
| M15 | Editor de mapa | clicar, arrastar pintando, botão direito apaga, espelhar, deslocar, limpar, inverter; exportar e reimportar | 0.5 |
| M16 | Máscara | SVG limita os módulos; recortar na borda liga/desliga; máscara nunca aparece desenhada | 0.5 |
| M17 | Uma tinta | Tela e Papel, cada predefinição de fósforo/tinta: tudo numa cor | 0.6 |
| M18 | SVG | abrir no Illustrator ou Inkscape: uma cor, vetorial; aviso aparece com módulo raster | 0.6 |
| M19 | Projeto | salvar, recarregar a página, abrir: tudo igual; abrir JSON inválido: nada muda e aparece o motivo | 0.6 |
| M20 | Autosave bloqueado | Chrome com cookies bloqueados para `file://`: app funciona e avisa | 0.6 |
| M21 | Desfazer | Ctrl/Cmd+Z e Shift+Ctrl/Cmd+Z; arrastar slider = 1 passo; pintar no mapa = 1 passo | 0.2 |
| M22 | Automação de eixo | pista no `wght` (ou eixo próprio) anima; arrastar a timeline mostra o valor certo | 0.7 |
| M23 | Transições | Liga, Desliga (encolhe até ponto no centro), Troca de canal (0,4 s) | 0.7 |
| M23b | Feedback e `mod` | feedback com zoom/giro/decaimento; `mod` por luminância num parâmetro; `mod` por áudio (0.9) | 0.7 |
| M24 | Tubo | janela 640×480 e 720×480, área segura liga/desliga, atualiza ao vivo; numa TV real via HDMI→AV | 0.8 |
| M25 | Vídeo | cada formato oferecido: contêiner real = extensão, dimensões exatas, número de quadros certo (conferir com `ffprobe`), áudio presente | 0.9 |
| M26 | ZIP | 120 quadros com progresso; cancelar no meio não trava; arquivo abre | 0.9 |
| M27 | Safari | M1, M2, M7, M14, M25 no Safari (macOS) | cada ⏸ |
| M28 | Servidor local | `python -m http.server` e abrir: tudo igual ao `file://` | 0.2 |

## 3. Desempenho (registrar números, não só passou/falhou)

| # | Medida | Alvo | Desde |
| --- | --- | --- | --- |
| D1 | Demo a 120 colunas, quadrados | ≥ 55 fps | 0.2 |
| D2 | 400×400, quadrados | ≥ 24 fps (ou aviso visível) | 0.2 |
| D3 | 400×400, ponto/tríade | registrar fps; decide WebGL (ADR-005) | 0.4 |
| D4 | Texto com eixo animado, 200 colunas | ≥ 30 fps | 0.5 |
| D5 | PNG 4096 | < 3 s | 0.2 |
