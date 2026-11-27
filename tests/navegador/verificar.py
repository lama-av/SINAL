# Verificação automática no navegador (Edge/Chrome sem janela), para conferir antes de cada commit.
# Não substitui o teste manual do Raphael. Fala com o navegador pelo protocolo de depuração (CDP) em 127.0.0.1,
# com um cliente WebSocket mínimo escrito aqui (sem dependências). Mostra:
#   - erros e mensagens do console e exceções não tratadas;
#   - TODA requisição de rede que não seja file:// / data: / blob: (deve ser zero);
#   - o resultado de expressões JavaScript (--eval), e uma captura de tela (--shot).
# Uso:
#   python tests/navegador/verificar.py index.html [--wait 3000] [--size 1440,900] [--shot c.png]
#          [--eval "expressão JS"]... [--evalfile arquivo.js]... [--mobile] [--fake-camera]
import base64, json, os, pathlib, random, shutil, socket, struct, subprocess, sys, tempfile, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
CANDIDATOS = [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
              r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe']


class WS:
    """WebSocket mínimo (RFC 6455), só texto, só cliente, só localhost."""
    def __init__(self, url):
        rest = url.split('://', 1)[1]
        hostport, path = rest.split('/', 1)
        host, port = hostport.split(':')
        self.s = socket.create_connection((host, int(port)), timeout=60)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (f'GET /{path} HTTP/1.1\r\nHost: {hostport}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
               f'Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n')
        self.s.sendall(req.encode())
        buf = b''
        while b'\r\n\r\n' not in buf:
            buf += self.s.recv(4096)
        self.buf = buf.split(b'\r\n\r\n', 1)[1]

    def send(self, text):
        data = text.encode()
        mask = os.urandom(4)
        n = len(data)
        head = bytes([0x81])
        if n < 126: head += bytes([0x80 | n])
        elif n < 65536: head += bytes([0x80 | 126]) + struct.pack('>H', n)
        else: head += bytes([0x80 | 127]) + struct.pack('>Q', n)
        self.s.sendall(head + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def _read(self, n):
        while len(self.buf) < n:
            chunk = self.s.recv(1 << 20)
            if not chunk: raise ConnectionError('fechado')
            self.buf += chunk
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def recv(self):
        msg = b''
        while True:
            b1, b2 = self._read(2)
            n = b2 & 0x7f
            if n == 126: n = struct.unpack('>H', self._read(2))[0]
            elif n == 127: n = struct.unpack('>Q', self._read(8))[0]
            msg += self._read(n)
            if b1 & 0x80: return msg.decode('utf-8', 'replace')


class CDP:
    def __init__(self, ws):
        self.ws, self.id, self.events = ws, 0, []

    def call(self, method, params=None, timeout=60):
        self.id += 1
        my = self.id
        self.ws.send(json.dumps({'id': my, 'method': method, 'params': params or {}}))
        end = time.time() + timeout
        while time.time() < end:
            m = json.loads(self.ws.recv())
            if m.get('id') == my:
                if 'error' in m: raise RuntimeError(f"{method}: {m['error']}")
                return m.get('result', {})
            self.events.append(m)
        raise TimeoutError(method)

    def pump(self, seconds):
        self.ws.s.settimeout(0.2)
        end = time.time() + seconds
        while time.time() < end:
            try: self.events.append(json.loads(self.ws.recv()))
            except (socket.timeout, TimeoutError): pass
        self.ws.s.settimeout(60)


def main():
    a = sys.argv[1:]
    if not a: sys.exit('uso: verificar.py pagina.html [--wait ms] [--shot arq.png] [--eval js] [--mobile]')
    page = a[0]
    def opt(k, d=None):
        return a[a.index(k) + 1] if k in a else d
    evals = [a[i + 1] if x == '--eval' else (ROOT / a[i + 1]).read_text(encoding='utf-8') for i, x in enumerate(a) if x in ('--eval', '--evalfile')]
    wait = int(opt('--wait', '3000')) / 1000
    w, h = map(int, opt('--size', '1440,900').split(','))
    if '--mobile' in a: w, h = 375, 812
    if '://' in page: url = page
    else:
        p, _, q = page.partition('?')
        url = (ROOT / p).as_uri() + ('?' + q if q else '')
    exe = next((c for c in CANDIDATOS if os.path.exists(c)), None) or sys.exit('Sem Edge/Chrome.')
    port = random.randint(9300, 9900)
    prof = tempfile.mkdtemp(prefix='sinal-nav-')
    proc = subprocess.Popen([exe, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
                             f'--remote-debugging-port={port}', f'--user-data-dir={prof}', f'--window-size={w},{h}',
                             '--remote-allow-origins=*'] + (['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] if '--fake-camera' in a else []) + ['about:blank'],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(100):
            try:
                tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json', timeout=1))
                tab = next(t for t in tabs if t.get('type') == 'page')
                break
            except Exception: time.sleep(0.2)
        else: sys.exit('Navegador não respondeu.')
        c = CDP(WS(tab['webSocketDebuggerUrl']))
        for m in ('Runtime.enable', 'Log.enable', 'Network.enable', 'Page.enable'): c.call(m)
        if '--mobile' in a:
            c.call('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 2, 'mobile': True})
        c.call('Page.navigate', {'url': url})
        c.pump(wait)
        results = []
        for e in evals:
            r = c.call('Runtime.evaluate', {'expression': e, 'awaitPromise': True, 'returnByValue': True}, timeout=120)
            res = r.get('result', {})
            results.append((e, res.get('value', res.get('description')), r.get('exceptionDetails')))
            c.pump(0.3)
        if opt('--shot'):
            img = c.call('Page.captureScreenshot', {'format': 'png'})['data']
            pathlib.Path(opt('--shot')).write_bytes(base64.b64decode(img))
        msgs, errs, net = [], [], []
        for ev in c.events:
            m, p = ev.get('method'), ev.get('params', {})
            if m == 'Runtime.consoleAPICalled':
                txt = ' '.join(str(x.get('value', x.get('description', ''))) for x in p.get('args', []))
                msgs.append(f"[{p.get('type')}] {txt}")
                if p.get('type') in ('error', 'assert'): errs.append(txt)
            elif m == 'Runtime.exceptionThrown':
                d = p.get('exceptionDetails', {})
                txt = (d.get('exception') or {}).get('description') or d.get('text')
                msgs.append(f"[exceção] {txt} @ {d.get('url', '')}:{d.get('lineNumber')}")
                errs.append(txt)
            elif m == 'Log.entryAdded':
                en = p.get('entry', {})
                msgs.append(f"[log {en.get('level')}] {en.get('text')}")
                if en.get('level') == 'error': errs.append(en.get('text'))
            elif m == 'Network.requestWillBeSent':
                u = p.get('request', {}).get('url', '')
                if not u.startswith(('file:', 'data:', 'blob:', 'about:')): net.append(u)
        print(f'Página: {url}')
        print(f'Console: {len(msgs)} mensagens, {len(errs)} erros · Rede (fora de file/data/blob): {len(net)}')
        for x in msgs: print('  ' + x[:300])
        for u in net: print('  REDE: ' + u)
        for e, v, ex in results:
            print(f'\n> {e[:120]}')
            print(f'  ERRO: {ex}' if ex else (json.dumps(v, ensure_ascii=False, indent=1) if not isinstance(v, str) else v))
        if opt('--shot'): print('Captura:', opt('--shot'))
        sys.exit(1 if (errs or net or any(ex for _, _, ex in results)) else 0)
    finally:
        # encerra o Edge com todos os processos filhos (só proc.kill() deixava renderizadores vivos)
        subprocess.run(['taskkill', '/F', '/T', '/PID', str(proc.pid)], capture_output=True)
        shutil.rmtree(prof, ignore_errors=True)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
