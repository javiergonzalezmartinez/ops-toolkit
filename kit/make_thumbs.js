// Optional: redraws kit/thumbs.json (the index miniatures) from the real charts. Needs Node and Playwright.
//   node kit/make_thumbs.js && python3 kit/build.py
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const PACK = path.join(__dirname, '..', 'docs', 'pack');
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {}), p = await b.newPage({ viewport: { width: 1280, height: 900 }, locale: 'es-ES' }), out = {};
  for (const f of fs.readdirSync(PACK).filter((f) => /^[A-HX]\d\d_/.test(f)).sort()) {
    await p.goto('file://' + path.join(PACK, f)); await p.waitForTimeout(120);
    out[f.slice(0, 3)] = await p.evaluate(() => {
      const W = 540, H = 338, q = Math.round; let S = KIT.sh.stageRef.build(W);
      if (!S || S.h < 20) { S = KV.scene(W, H); for (let i = 0; i < 8; i++) S.circ(34 + i * 44, 34, 15, i < 3 ? 'ok' : i === 3 ? 'red' : 'panel'); S.rect(18, 76, 420, 26, 'ink', { r: 4 }); for (let i = 0; i < 4; i++) S.rect(18, 126 + i * 50, 500, 40, i === 1 ? 'ok' : 'panel', { r: 7 }); }
      const h = S.h, k = h > H * 1.35 ? 0 : 1, vh = k ? Math.max(h, 200) : H, items = S.items.filter((i) => i.t !== 'text' && !(i.op !== undefined && i.op < 0.05)).map((i) => {
        const o = Object.assign({}, i); delete o.tip; delete o.row; if (o.stroke === 'touch') { delete o.stroke; } if (o.fill === 'touch') o.fill = 'ok';
        if (o.t === 'poly') { let pts = o.pts; if (pts.length > 70) { const s = Math.ceil(pts.length / 60); pts = pts.filter((_, n) => n % s === 0 || n === o.pts.length - 1); } o.pts = pts.map((a) => [q(a[0]), q(a[1])]); o.sw = Math.max(o.sw || 0, o.fill && o.fill !== 'none' ? o.sw || 0 : 3.5); }
        ['x', 'y', 'w', 'h', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'r'].forEach((n) => { if (o[n] !== undefined) o[n] = q(o[n]); }); if (o.t === 'line') o.sw = Math.max(o.sw || 1, o.stroke === 'grid' ? 1 : 2.5); if (o.t === 'circle') o.r = Math.max(o.r, 7); return o; });
      return '<svg viewBox="0 0 ' + W + ' ' + Math.ceil(vh) + '" preserveAspectRatio="xMidYMid ' + (k ? 'meet' : 'slice') + '" aria-hidden="true">' + KV.markup({ items }, null).replace(/var\(--v-(\w+)\)/g, '$1').replace(/ (fill|stroke)="(\w+)"/g, (m, a, r) => (r === 'none' ? ' ' + a + '="none"' : ' ' + a + '="var(--v-' + r + ')"')).replace(/ stroke-linecap="round" stroke-linejoin="round"/g, '') + '</svg>';
    });
  }
  fs.writeFileSync(path.join(__dirname, 'thumbs.json'), JSON.stringify(out, null, 0).replace(/","/g, '",\n"')); console.log(Object.keys(out).length, 'thumbs', Math.round(JSON.stringify(out).length / 1024) + ' KB'); await b.close();
})();
