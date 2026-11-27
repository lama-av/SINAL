// #006 — reconhecer arquivos pelo conteúdo e sanitizar SVG (L22).
export default function ({ test, assert, eq, throws, S }) {
  const bytes = (arr) => Uint8Array.from(arr);
  const str = (s) => Uint8Array.from(Buffer.from(s, 'utf8'));

  test('Arquivos reconhecidos pelo conteúdo, não pela extensão', () => {
    eq(S.files.detect(bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])).kind, 'image');
    eq(S.files.detect(bytes([0xff, 0xd8, 0xff, 0xe0])).kind, 'image');
    eq(S.files.detect(str('RIFF\0\0\0\0WEBPVP8 ')).kind, 'image');
    eq(S.files.detect(str('\0\0\0\x18ftypisom')).kind, 'video');
    eq(S.files.detect(bytes([0x1a, 0x45, 0xdf, 0xa3, 1])).kind, 'video');
    eq(S.files.detect(str('wOF2abcd')).kind, 'woff2');
    eq(S.files.detect(str('wOFFabcd')).kind, 'font');
    eq(S.files.detect(str('OTTOabcd')).kind, 'font');
    eq(S.files.detect(bytes([0, 1, 0, 0, 0, 5])).kind, 'font');
    eq(S.files.detect(str('\uFEFF  <?xml version="1.0"?>\n<!-- x -->\n<svg viewBox="0 0 1 1">')).kind, 'svg');
    eq(S.files.detect(str('  {"schema":1}')).kind, 'json');
    eq(S.files.detect(str('GIF89a')).kind, null);
    eq(S.files.detect(str('<html><body>')).kind, null);
  });

  test('L22 sanitizador: tira script, on*, javascript:, href externo, foreignObject, ENTITY; recusa > 20 mil nós', () => {
    const evil = `<?xml version="1.0"?>
<!DOCTYPE svg [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 20" onload="alert(1)">
  <script>alert(2)</script>
  <style>@import url(http://mal.example/x.css);</style>
  <foreignObject><div xmlns="http://www.w3.org/1999/xhtml"><img src="x" onerror="alert(3)"/></div></foreignObject>
  <a href="javascript:alert(4)"><rect width="5" height="5"/></a>
  <image href="http://mal.example/a.png" width="1" height="1"/>
  <use xlink:href="http://mal.example/s.svg#a"/>
  <use href="#ok"/>
  <rect id="ok" width="10" height="10" fill="url(http://mal.example/#g)" stroke="url(#grad)" onclick="alert(5)"/>
  <path d="M0 0L10 10" style="fill:red"/>
  <set attributeName="href" to="javascript:alert(6)"/>
  <text>&xxe; &amp; 1 &lt; 2</text>
</svg>`;
    const out = S.svgSanitize.sanitize(evil);
    for (const bad of ['<script', 'alert(', 'onload', 'onclick', 'onerror', 'foreignObject', 'javascript', 'mal.example', '<style', '<image', '<a ', '<set', 'ENTITY', 'DOCTYPE', '/etc/passwd']) {
      assert(!out.includes(bad), `sobrou "${bad}" em: ${out}`);
    }
    assert(out.includes('<use href="#ok"/>'), 'perdeu o <use> interno');
    assert(out.includes('stroke="url(#grad)"'), 'perdeu url(#id) interno');
    assert(out.includes('<path d="M0 0L10 10"'), 'perdeu o path');
    assert(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(out), 'sem xmlns na raiz');
    assert(out.includes('width="10"') && out.includes('height="20"'), 'não pegou largura/altura do viewBox');
    assert(out.includes('&amp;xxe; &amp; 1 &lt; 2'), 'texto mal escapado: ' + out);
    // complexidade
    const many = '<svg viewBox="0 0 1 1">' + '<rect width="1" height="1"/>'.repeat(20001) + '</svg>';
    let code = '';
    try { S.svgSanitize.sanitize(many); } catch (e) { code = e.code; }
    eq(code, 'svg-complex');
    let code2 = '';
    try { S.svgSanitize.sanitize('<html><svg></svg></html>'); } catch (e) { code2 = e.code; }
    eq(code2, 'not-svg');
  });
}
