# Como desenvolver e testar

## Ferramentas

- **VS Code** com as extensões recomendadas (EditorConfig). Não precisa de Live Server: o SINAL abre por `file://`.
- **Chrome** (principal), **Firefox** e **Safari** para conferir vídeo e fontes.
- **Python 3** (montador e docx) e **pandoc** (docx de cada versão; a versão portátil basta).
- **Git** + conta no GitHub (`lama-av`).

## Primeira vez com o repositório

```bash
cd "E:/CODE/AI PROJECTS/SINAL"
git init -b main
git add .
git commit -m "#000 esqueleto do SINAL (v0.0.0)"
git tag v0.0.0
git remote add origin https://github.com/lama-av/Sinal.git
git push -u origin main --tags
```

Depois: Settings → Pages → branch `main`, pasta `/ (root)` (só vale a pena a partir da 0.2.0).

## Fluxo de trabalho com o Claude

1. No chat do claude.ai: Raphael testa, comenta, decide UI/UX. O chat escreve pedidos no `HANDOFF.md`.
2. No VS Code: o Claude lê `CLAUDE.md` + `HANDOFF.md`, implementa a fila e responde em cada pedido.
3. Mudança visível → `CHANGELOG.md` e `INSTRUCOES.txt`. Decisão de arquitetura → novo ADR.
4. Versão fechada → tag git + `python tools/gerar_docx.py X.Y.Z`.

## Ver no navegador

- Desenvolvimento: abrir `dev.html`. Entrega: `python tools/montar.py` e abrir `index.html`.
- Erros: F12 → Console. Cole a mensagem no chat.
- Rede: F12 → Network deve ficar vazio durante o uso (regra do brief).

## Regras de código

- Sem npm e sem bundler. Scripts clássicos em `src/`, cada um registrando seu conteúdo em `window.SINAL`.
- Dependências: só com licença permissiva, embutidas, registradas no README.
- Leia o `CLAUDE.md` antes de mudanças grandes.
