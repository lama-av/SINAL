# Monta index.html (arquivo único) a partir de dev.html, embutindo CSS e JS locais (ADR-001).
# Uso: python tools/montar.py
# Troca <link rel="stylesheet" href="X.css"> por <style> e <script src="src/Y.js"></script> por <script> inline.
# Só arquivos locais; qualquer href/src com "://" faz o montador parar (regra: nenhuma chamada de rede).
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src_html = os.path.join(ROOT, 'dev.html')
out_html = os.path.join(ROOT, 'index.html')
if not os.path.exists(src_html):
    sys.exit('dev.html ainda não existe (entra na 0.2.0).')

def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
        return f.read()

html = read('dev.html')

def check_local(path):
    if '://' in path or path.startswith('//'):
        sys.exit(f'Referência externa proibida: {path}')
    return path

def css(m):
    return '<style>\n' + read(check_local(m.group(1))) + '\n</style>'

def js(m):
    code = read(check_local(m.group(1))).replace('</script', '<\\/script')
    return f'<script>\n// --- {m.group(1)} ---\n' + code + '\n</script>'

html = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', css, html)
html = re.sub(r'<script\s+src="([^"]+)"\s*>\s*</script>', js, html)
html = html.replace('<!-- DEV -->', '<!-- Montado por tools/montar.py. Não edite: edite src/ e dev.html. -->')

with open(out_html, 'w', encoding='utf-8', newline='\n') as f:
    f.write(html)
print('Montado:', out_html, f'({len(html.encode("utf-8")) // 1024} KB)')
