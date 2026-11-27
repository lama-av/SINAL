# 09 · Checklist de publicação

**Toda versão passa por esta lista antes de ir para o GitHub Pages. O que vai ao ar é só o `index.html` montado;
voltar atrás é publicar a tag anterior. Rode a lista inteira até em correção pequena.** Copie a lista para a resposta
do pedido que fecha a versão no `HANDOFF.md`, marcando cada item.

Publicação: `https://lama-av.github.io/Sinal/` (branch `main`, raiz). Sem servidor, sem banco, sem build no
servidor: o risco está em publicar um `index.html` velho, quebrado ou com chamada de rede.

## Checklist: SINAL vX.Y.Z

**Data:** DD/MM/AAAA · **Quem publica:** Claude do VS Code, com aprovação do Raphael no chat

### Antes de publicar

- [ ] Todos os pedidos da versão estão **Feito** no `HANDOFF.md`, com resposta preenchida
- [ ] Sem dúvida aberta em "Dúvidas do VS Code" que afete esta versão
- [ ] `VERSION` em `src/config.js` = versão nova
- [ ] `CHANGELOG.md` com a seção `[X.Y.Z] — AAAA-MM-DD` (e `[Não lançado]` vazio)
- [ ] `INSTRUCOES.txt` com versão e data novas e os recursos novos explicados
- [ ] Textos novos conferidos com o `docs/07-textos-da-interface.md`; rótulos novos acrescentados lá
- [ ] Visual novo conferido com o `docs/08-direcao-visual.md`
- [ ] `python tools/montar.py` rodado **depois** da última mudança em `src/` ou `dev.html`
- [ ] Teste de lógica passando (`tests/logic_test.mjs`), inclusive "`VERSION` do `index.html` = `config.js`"
- [ ] Busca por referências externas no `index.html` sem resultado:
      `grep -nE "https?://|//cdn|fetch\(|XMLHttpRequest|WebSocket|eval\(|new Function" index.html`
      (exceções esperadas: textos de licença e links da tela Sobre, que não carregam nada)
- [ ] Projeto JSON da versão anterior abre na nova (ou é recusado com a mensagem do doc 07, se o `schema` mudou, com ADR)

### Teste manual (no `index.html` montado, não no `dev.html`)

- [ ] Abrir por **duplo clique** (`file://`) no Chrome: demo aparece e anda, console sem erro
- [ ] F12 → Network durante 1 minuto de uso: **nenhuma** requisição
- [ ] Arrastar uma imagem: vira fonte e a proporção acompanha
- [ ] Os recursos novos da versão, um por um, seguindo a seção dela em `docs/06-lista-de-testes.md`
- [ ] Exportar PNG no maior tamanho da versão e abrir o arquivo
- [ ] Tema claro e escuro; recarregar e o tema continua
- [ ] Largura de celular (DevTools, 375 px): sem rolagem horizontal
- [ ] Firefox: abre e a demo anda. Safari (se houver um Mac por perto): idem, e anotar diferenças de vídeo
- [ ] Teclado: Tab percorre os controles com foco visível; Espaço toca/pausa

### Publicar

- [ ] `git add` + commit: `#NNN fecha a vX.Y.Z` (com o resumo do CHANGELOG no corpo)
- [ ] `git tag vX.Y.Z` e `git push origin main --tags`
- [ ] `python tools/gerar_docx.py X.Y.Z` → `docs/versoes/Sinal_Documentacao_vX.Y.Z.docx`, commit e push
- [ ] Esperar o GitHub Pages terminar (aba Actions, "pages build and deployment" verde; leva 1–2 min)

### Depois de publicar

- [ ] Abrir `https://lama-av.github.io/Sinal/` com **Ctrl+Shift+R** (sem cache): a barra de status mostra a versão nova
- [ ] Repetir no endereço publicado: demo, arrastar imagem, exportar PNG, Network vazio
- [ ] Preencher a resposta do pedido no `HANDOFF.md` com o que testar e marcar a versão no roteiro
- [ ] Avisar o Raphael no chat: versão, link, o que testar
- [ ] Versão com ⏸: **parar** e esperar liberação

### Quando voltar atrás

Decida antes de publicar; se acontecer qualquer um destes, volte sem discutir:

- Página publicada não abre, fica em branco ou dá erro no console ao carregar
- Aparece qualquer requisição de rede durante o uso
- Projeto JSON da versão anterior deixa de abrir sem mensagem
- Exportar PNG falha no tamanho padrão (1080)
- A demo inicial não aparece

Como voltar (o histórico fica, nada é apagado):

```bash
git revert --no-edit vANTERIOR..HEAD     # cria commits que desfazem a versão nova
git push origin main                      # o Pages republica a versão anterior
```

Depois: abrir um pedido no `HANDOFF.md` com o que quebrou, e só republicar como `X.Y.Z+1` (nunca reaproveitar a tag
que deu errado).
