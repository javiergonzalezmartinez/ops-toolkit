/* kit/shell.js: what every tool shares. Hero, key figures, saved cases, share link, client brand, export, present, embed. */
var KShell = (function () {
  'use strict';
  const TXT = {
    es: { kit: 'Kit', cases: 'Casos', share: 'Compartir', present: 'Presentar', more: 'Más', exit: 'Salir', sample: 'Datos de ejemplo', edited: 'Datos modificados', start: 'inicio', saveAs: 'Guardar lo que ves como caso', namePh: 'Cliente, línea o escenario', save: 'Guardar', load: 'Abrir', del: 'Borrar',
      noCases: 'Aún no hay casos guardados. Cambia los datos, ponles nombre y guárdalos: podrás volver a ellos y compararlos.', compare: 'Comparar', now: 'Ahora', local: 'Los casos se guardan solo en este navegador. Para llevarlos a otro equipo usa el enlace o el archivo.', close: 'Cerrar',
      shareTxt: 'El enlace lleva los datos dentro. Quien lo abra verá la herramienta exactamente así; nada pasa por un servidor.', copy: 'Copiar enlace', copied: 'Copiado', embedTxt: 'Para insertarla en una web o intranet:', copyCode: 'Copiar código', long: 'El enlace es muy largo y algún correo puede cortarlo. Mejor envía el archivo del caso.',
      png: 'Imagen para diapositiva (PNG)', clip: 'Copiar imagen', svg: 'Gráfico editable en PowerPoint (SVG)', csv: 'Tablas (CSV)', json: 'Guardar caso en archivo', open: 'Abrir caso desde archivo', print: 'Imprimir o PDF', brand: 'Marca del cliente', reset: 'Volver al ejemplo',
      brandTxt: 'Nombre, color y logo se aplican a las 91 herramientas, a las imágenes y a la impresión.', bname: 'Nombre', bcolor: 'Color', blogo: 'Logo (PNG, JPG o SVG)', apply: 'Aplicar', clear: 'Quitar marca', bad: 'Ese archivo no es un caso de esta herramienta.', opened: 'Caso abierto', saved: 'Caso guardado', controls: 'Mandos', noStore: 'Este navegador no permite guardar. Usa el enlace o el archivo.', noClip: 'El navegador no deja copiar la imagen. Descárgala en PNG.', chart: 'Ver gráfico', method: 'Método, fuente y límites', deflt: 'Caso', svgTip: 'Insértalo en PowerPoint y usa «Convertir en forma».', back: 'Todas las herramientas', ex: 'Datos de ejemplo ficticios. Todo se calcula en tu navegador; nada se envía.' },
    en: { kit: 'Kit', cases: 'Cases', share: 'Share', present: 'Present', more: 'More', exit: 'Exit', sample: 'Example data', edited: 'Edited data', start: 'start', saveAs: 'Save what you see as a case', namePh: 'Client, line or scenario', save: 'Save', load: 'Open', del: 'Delete',
      noCases: 'No saved cases yet. Change the data, name it and save it: you can come back to it and compare.', compare: 'Compare', now: 'Now', local: 'Cases are stored only in this browser. To move them, use the link or the file.', close: 'Close',
      shareTxt: 'The link carries the data inside. Whoever opens it sees the tool exactly like this; nothing goes through a server.', copy: 'Copy link', copied: 'Copied', embedTxt: 'To embed it in a website or intranet:', copyCode: 'Copy code', long: 'The link is very long and some mail clients may cut it. Send the case file instead.',
      png: 'Image for a slide (PNG)', clip: 'Copy image', svg: 'Chart editable in PowerPoint (SVG)', csv: 'Tables (CSV)', json: 'Save case to a file', open: 'Open case from a file', print: 'Print or PDF', brand: 'Client brand', reset: 'Back to the example',
      brandTxt: 'Name, colour and logo apply to all 91 tools, to the images and to print.', bname: 'Name', bcolor: 'Colour', blogo: 'Logo (PNG, JPG or SVG)', apply: 'Apply', clear: 'Remove brand', bad: 'That file is not a case of this tool.', opened: 'Case opened', saved: 'Case saved', controls: 'Controls', noStore: 'This browser does not allow saving. Use the link or the file.', noClip: 'The browser does not allow copying the image. Download the PNG.', chart: 'See chart', method: 'Method, source and limits', deflt: 'Case', svgTip: 'Insert it in PowerPoint and use "Convert to shape".', back: 'All tools', ex: 'Fictitious example data. Everything is calculated in your browser; nothing is sent.' } };
  const store = { get(k, d) { try { const v = localStorage.getItem('opskit.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('opskit.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  const el = (t, a, ...k) => { const e = document.createElement(t); for (const n in a || {}) { if (n === 'class') e.className = a[n]; else if (n.startsWith('on')) e.addEventListener(n.slice(2), a[n]); else if (a[n] !== null && a[n] !== undefined && a[n] !== false) e.setAttribute(n, a[n] === true ? '' : a[n]); } k.flat().forEach((c) => c !== null && c !== undefined && e.append(c)); return e; };
  const safeJson = (s) => { try { return JSON.parse(s); } catch (e) { return null; } };

  /* ---- brand: any colour becomes a dark ground of the same hue, so text and marks keep their contrast ---- */
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)), gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function ground(hex) {
    const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => lin(v / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s, C = Math.min(Math.hypot(A, B), 0.075), h = Math.atan2(B, A), L = 0.3, a = C * Math.cos(h), q = C * Math.sin(h);
    const l3 = (L + 0.3963377774 * a + 0.2158037573 * q) ** 3, m3 = (L - 0.1055613458 * a - 0.0638541728 * q) ** 3, s3 = (L - 0.0894841775 * a - 1.291485548 * q) ** 3;
    return '#' + [4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3, -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3, -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3].map((v) => Math.round(Math.max(0, Math.min(1, gam(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('');
  }
  const okHex = (c) => /^#[0-9a-f]{6}$/i.test(c || ''), okImg = (s) => /^data:image\/(png|jpeg|svg\+xml|webp);base64,[A-Za-z0-9+/=]+$/.test(s || '');
  function applyBrand() {
    const b = store.get('brand', null) || {}, r = document.documentElement; if (okHex(b.color)) r.style.setProperty('--ground', ground(b.color)); else r.style.removeProperty('--ground');
    document.querySelectorAll('.brandbox').forEach((x) => { x.replaceChildren(...[okImg(b.logo) ? el('img', { src: b.logo, alt: b.name || 'logo' }) : b.name ? el('span', {}, b.name) : null].filter(Boolean)); }); return b;
  }

  /* ---- share link ---- */
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const pipe = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
  async function pack(o) { const u = new TextEncoder().encode(JSON.stringify(o)); return typeof CompressionStream === 'function' ? 'z' + b64(await pipe(u, new CompressionStream('deflate-raw'))) : 'j' + b64(u); }
  async function unpack(s) { const u = un64(s.slice(1)); return JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await pipe(u, new DecompressionStream('deflate-raw')) : u)); }

  function toast(t) { let d = document.querySelector('.toast'); if (!d) { d = el('div', { class: 'toast', role: 'status' }); document.body.append(d); } d.textContent = t; d.classList.add('on'); clearTimeout(d.t); d.t = setTimeout(() => d.classList.remove('on'), 2400); }
  function dialog(title, body) { const d = el('dialog', { class: 'sheet' }, el('div', { class: 'sh' }, el('h2', {}, title), el('button', { class: 'x', 'aria-label': 'Cerrar / Close', onclick: () => d.close() }, '×')), body); d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); return d; }
  function save(name, blob) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  async function copy(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const a = el('textarea', {}, t); (document.querySelector('dialog[open]') || document.body).append(a); a.select(); document.execCommand('copy'); a.remove(); } }

  function create(cfg) {
    const M = cfg.meta, code = M.code, A = cfg.adapter, preview = !!window.KIT_PREVIEW;
    const q = new URLSearchParams(location.search); let lang = store.get('lang', null) || ((navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es'), base = null, caseName = null, dirty = false, S = null;
    const T = (k) => TXT[lang][k];
    const h1 = el('h1'), qn = el('p', { class: 'q' }), chip = el('span', { class: 'chip' }), headK = el('div', { class: 'lead', 'aria-live': 'polite' }), stage = el('section', { class: 'stage' }), side = el('aside', { class: 'mandos' }), plate = el('dl', { class: 'plate' }), bar = el('nav', { class: 'bar' }), work = el('div', { class: 'work' }, el('div', { class: 'left' }, stage, plate), side);
    const hero = el('div', { class: 'hero', id: 'top' }, bar, el('div', { class: 'head' }, el('div', {}, h1, qn, chip), headK), work);

    function buildBar() {
      const b = (k, f, c) => el('button', { type: 'button', class: c || '', onclick: f }, T(k));
      const more = el('details', { class: 'menu' }, el('summary', {}, T('more')), el('div', { class: 'pop' }, [
        !preview && ['png', () => exportPng()], !preview && ['clip', copyPng], !preview && ['svg', () => { save(code + '.svg', new Blob([slide(false)], { type: 'image/svg+xml' })); toast(T('svgTip')); }], !preview && A.csv && ['csv', () => save(code + '.csv', new Blob(['\ufeff' + A.csv()], { type: 'text/csv' }))], !preview && ['json', saveFile], ['open', openFile], !preview && ['print', () => window.print()], ['brand', brandDlg], ['reset', () => { A.reset(); mark(null); }]
      ].filter(Boolean).map((i) => el('button', { type: 'button', onclick: () => { more.open = false; i[1](); } }, T(i[0])))));
      bar.replaceChildren(el('a', { class: 'back', href: '00_Indice.html', title: T('back') }, el('span', { 'aria-hidden': 'true' }, '‹ '), T('kit')), el('b', { class: 'cod' }, code), el('span', { class: 'brandbox' }), el('span', { class: 'sp' }),
        el('button', { type: 'button', class: 'lang', 'aria-label': lang === 'es' ? 'English' : 'Español', onclick: () => { lang = lang === 'es' ? 'en' : 'es'; store.set('lang', lang); paintTexts(); cfg.onlang(lang); refresh(true); rebase(); } }, lang === 'es' ? 'EN' : 'ES'),
        b('cases', casesDlg), preview ? '' : b('share', shareDlg), b('present', () => presentMode(true), 'wide'), more, b('exit', () => presentMode(false), 'exit'));
      applyBrand();
    }
    function paintTexts() { document.documentElement.lang = lang; h1.textContent = M.t[lang]; qn.textContent = M.q[lang]; document.title = code + ' · ' + M.t[lang]; buildBar(); chipText(); }
    function chipText() { chip.textContent = caseName ? T('deflt') + ': ' + caseName + (dirty ? ' *' : '') : dirty ? T('edited') : T('sample'); chip.title = T('ex'); chip.classList.toggle('own', !!caseName || dirty); }
    function mark(name) { caseName = name; dirty = false; rebase(); chipText(); }
    function touched() { if (!dirty) { dirty = true; chipText(); } }
    function rebase() { base = A.kpis().map((k) => k.value); paintK(); }

    /* key figures: the lead one next to the title, the others on the rating plate */
    const cells = [];
    function cellFor(i, lead) { if (!cells[i] || cells[i].lead !== lead) { const v = el(lead ? 'strong' : 'dd'), l = el(lead ? 'span' : 'dt', { class: 'l' }), s = el('small'); cells[i] = { lead, v, l, s, box: lead ? null : el('div', {}, l, v, s) }; } return cells[i]; }
    function paintK() {
      const ks = A.kpis(), li = Math.min(M.k || 0, Math.max(0, ks.length - 1)), rest = [];
      ks.forEach((k, i) => { const c = cellFor(i, i === li), was = c.v.textContent; if (was !== k.value) { c.v.textContent = k.value; if (was && !KV.calm()) { c.v.classList.remove('flip'); void c.v.offsetWidth; c.v.classList.add('flip'); } }
        c.l.textContent = k.label; c.v.className = c.v.className.replace(/\b(ok|bad|long)\b/g, '').trim(); if (k.tone) c.v.classList.add(k.tone); if (k.value.length > (i === li ? 11 : 13)) c.v.classList.add('long');
        const b = base && base[i]; c.s.textContent = b && b !== k.value ? T('start') + ' ' + b : ''; if (i === li) { if (headK.firstChild !== c.l) headK.replaceChildren(c.l, c.v, c.s); } else rest.push(c.box); });
      if (rest.length !== plate.children.length || rest.some((r, i) => plate.children[i] !== r)) plate.replaceChildren(...rest); plate.hidden = !rest.length; headK.hidden = !ks.length;
    }
    function refresh(quiet) { paintK(); if (S) S.update(!quiet); if (mini.classList.contains('on')) miniDraw(); }
    /* while a control moves and the chart is off screen, a small live copy follows you */
    const mini = el('div', { class: 'mini hero-ink', 'aria-hidden': 'true' }); let miniT = 0;
    function miniDraw() { const ks = A.kpis(), k = ks[Math.min(M.k || 0, ks.length - 1)] || { label: '', value: '' }, sc = cfg.build(420, true), b = base && base[Math.min(M.k || 0, ks.length - 1)], v = el('b', { class: k.value.length > 11 ? 'long' : '' }, k.value), box = el('div', {}, el('span', {}, k.label), v, el('span', {}, b && b !== k.value ? T('start') + ' ' + b : '')), g = document.createElementNS(KV.NS, 'svg'); if (sc) { g.setAttribute('viewBox', '0 0 ' + sc.w + ' ' + Math.ceil(sc.h)); g.setAttribute('preserveAspectRatio', 'xMaxYMid meet'); g.innerHTML = KV.markup(sc, null, { notext: true }); } mini.replaceChildren(box, g); }
    work.addEventListener('input', () => { const r = stage.getBoundingClientRect(); if (r.bottom > 150) { mini.classList.remove('on'); return; } mini.classList.add('on'); miniDraw(); clearTimeout(miniT); miniT = setTimeout(() => mini.classList.remove('on'), 3500); });
    addEventListener('scroll', () => { if (mini.classList.contains('on') && stage.getBoundingClientRect().bottom > 150) mini.classList.remove('on'); }, { passive: true });

    /* ---- slide: 16:9 image on white, ready to paste ---- */
    function slide(fonts) {
      const P = KV.PAPER, W = 1600, H = 900, ks = A.kpis(), li = Math.min(M.k || 0, Math.max(0, ks.length - 1)), b = store.get('brand', null) || {}, E = KV.esc, sc = cfg.build(700, false) || { items: [], w: 700, h: 300, legend: [], note: '' };
      const lead = ks[li], others = ks.filter((_, i) => i !== li).slice(0, 5), hasK = ks.length > 0, CW = hasK ? 1050 : 1480, k = Math.min(CW / sc.w, 575 / sc.h), g = okHex(b.color) ? ground(b.color) : '#14352e';
      let o = '<rect width="1600" height="900" fill="#fff"/><rect width="1600" height="14" fill="' + g + '"/>';
      const t = (x, y, s, z, f, w, a, fam) => '<text x="' + x + '" y="' + y + '" font-size="' + z + '" fill="' + f + '"' + (w ? ' font-weight="600"' : '') + (a ? ' text-anchor="' + a + '"' : '') + (fam ? ' font-family="\'Barlow Semi Condensed\', Arial Narrow, Arial, sans-serif"' : '') + '>' + E(s) + '</text>';
      o += t(60, 92, KV.clip(M.t[lang], 800, 28, 600), 46, P.ink, 1, '', 1) + t(60, 132, KV.clip(M.q[lang], 1000, 20), 23, P.muted);
      if (okImg(b.logo)) o += '<image href=' + JSON.stringify(b.logo) + ' x="1320" y="42" width="220" height="70" preserveAspectRatio="xMaxYMid meet"/>'; else if (b.name) o += t(1540, 88, b.name, 28, P.ink, 1, 'end');
      let lx = 60; sc.legend.forEach((l) => { o += '<rect x="' + lx + '" y="' + (l.line ? 180 : 172) + '" width="18" height="' + (l.line ? 5 : 18) + '" rx="2" fill="' + (P[l.c] || P.grey) + '"/>' + t(lx + 26, 188, l.label, 18, P.text); lx += 56 + KV.tw(l.label, 18); });
      o += '<g transform="translate(60 ' + (sc.legend.length ? 215 : 180) + ') scale(' + k.toFixed(3) + ')">' + KV.markup(sc, P) + '</g>';
      if (sc.note) KV.wrap(sc.note, hasK ? 1050 : 1480, 17, 400, 2).forEach((l, i) => { o += t(60, 822 + i * 21, l, 17, P.muted); });
      if (hasK) { const x = 1170; o += '<line x1="1140" x2="1140" y1="180" y2="800" stroke="' + P.grid + '" stroke-width="2"/>'; const big = lead.value.length > 12 ? 40 : 76; KV.wrap(lead.label, 360, 22, 400, 2).forEach((l, i) => { o += t(x, 206 + i * 26, l, 22, P.muted); }); KV.wrap(lead.value, 370, big, 600, 2).forEach((l, i) => { o += t(x, 300 + i * big, l, big, P.ink, 1, '', 1); });
        others.forEach((c, i) => { const y = 392 + i * 84; o += '<line x1="' + x + '" x2="1540" y1="' + (y - 24) + '" y2="' + (y - 24) + '" stroke="' + P.grid + '"/>' + t(x, y, KV.clip(c.label, 365, 18), 18, P.muted) + t(x, y + 36, KV.clip(c.value, 365, 31, 600), 31, P.ink, 1, '', 1); }); }
      o += t(60, 876, (caseName ? T('deflt') + ': ' + caseName : dirty ? T('edited') : T('sample') + (lang === 'es' ? ' ficticios' : ' (fictitious)')) + ' · ' + new Date().toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB'), 17, P.muted) + t(1540, 876, code, 17, P.muted, 0, 'end');
      let ff = ''; if (fonts) for (const s of document.styleSheets) try { for (const r of s.cssRules) if (r.type === 5) ff += r.cssText; } catch (e) { /* not readable */ }
      return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" font-family="Barlow, Arial, sans-serif">' + (ff ? '<style>' + ff + '</style>' : '') + o + '</svg>';
    }
    function raster() { return new Promise((ok, no) => { const i = new Image(); i.onload = () => { setTimeout(() => { const c = el('canvas', { width: 3200, height: 1800 }), x = c.getContext('2d'); x.scale(2, 2); x.drawImage(i, 0, 0, 1600, 900); c.toBlob((b) => (b ? ok(b) : no()), 'image/png'); }, 60); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(slide(true)); }); }
    const fname = () => code + (caseName ? '-' + caseName.normalize('NFD').replace(/[^\w-]+/g, '_') : '');
    async function exportPng() { save(fname() + '.png', await raster()); }
    async function copyPng() { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': raster() })]); toast(T('copied')); } catch (e) { toast(T('noClip')); } }

    const file = () => ({ kit: 'ops-toolkit', code, name: caseName || '', state: A.state() });
    function saveFile() { save(fname() + '.json', new Blob([JSON.stringify(file(), null, 1)], { type: 'application/json' })); }
    function openFile() { const f = el('input', { type: 'file', accept: '.json,application/json' }); f.onchange = async () => { const o = f.files[0] && safeJson(await f.files[0].text()); if (o && o.code === code && o.state) take(o.state, String(o.name || f.files[0].name.replace(/\.json$/, ''))); else if (o && A.legacy && A.legacy(o)) take(o, f.files[0].name.replace(/\.json$/, '')); else toast(T('bad')); }; f.click(); }
    function take(state, name) { const keep = A.state(); try { A.load(state); } catch (e) { A.load(keep); toast(T('bad')); return false; } mark(name || null); toast(T('opened')); return true; }

    function casesDlg() {
      const key = 'cases.' + code, box = el('div', { class: 'cases' }); let d;
      const draw = () => { const cs = store.get(key, []), inp = el('input', { type: 'text', placeholder: T('namePh'), maxlength: 60, 'aria-label': T('saveAs') });
        const form = el('form', { class: 'savebox', onsubmit: (e) => { e.preventDefault(); const n = inp.value.trim() || T('deflt') + ' ' + (cs.length + 1), i = cs.findIndex((c) => c.name === n), rec = { name: n, at: Date.now(), state: A.state() }; if (i >= 0) cs[i] = rec; else cs.push(rec); if (store.set(key, cs)) { mark(n); toast(T('saved')); draw(); } else toast(T('noStore')); } }, el('label', {}, T('saveAs'), inp), el('button', { class: 'pri' }, T('save')));
        const list = cs.map((c, i) => el('li', {}, el('div', {}, el('b', {}, c.name), el('small', {}, new Date(c.at).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }))), el('button', { onclick: () => { if (take(c.state, c.name)) d.close(); } }, T('load')), el('button', { class: 'del', 'aria-label': T('del') + ' ' + c.name, onclick: () => { cs.splice(i, 1); store.set(key, cs); draw(); } }, T('del'))));
        box.replaceChildren(form, cs.length ? el('ul', {}, list) : el('p', { class: 'empty' }, T('noCases')), cs.length ? compare(cs) : '', el('p', { class: 'fine' }, T('local'))); };
      draw(); d = dialog(T('cases') + ' · ' + code, box);
    }
    function compare(cs) { // recalculates every case with the page's own formulas, then puts the current data back
      const keep = A.state(), nowK = A.kpis(), cols = cs.map((c) => { try { A.load(c.state); return A.kpis().map((k) => k.value); } catch (e) { return []; } }); A.load(keep); refresh(true);
      return el('div', { class: 'cmp' }, el('h3', {}, T('compare')), el('div', { class: 'tw' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, ''), el('th', {}, T('now')), cs.map((c) => el('th', {}, c.name)))), el('tbody', {}, nowK.map((k, i) => el('tr', {}, el('th', {}, k.label), el('td', {}, k.value), cols.map((c) => el('td', { class: c[i] !== k.value ? 'dif' : '' }, c[i] === undefined ? 'n/d' : c[i])))))))); }
    async function shareDlg() {
      const u = location.href.split('#')[0].split('?')[0], p = await pack({ c: code, n: caseName || '', s: A.state(), l: lang }), link = u + '#c=' + p, code_ = '<iframe src="' + u + '?embed#c=' + p + '" width="100%" height="640" style="border:0" title="' + KV.esc(M.t[lang]) + '"></iframe>';
      const f = (v, k, big) => { const t = el(big ? 'textarea' : 'input', { readonly: true, rows: big ? 3 : null, 'aria-label': T(k) }); t.value = v; return el('div', { class: 'cp' }, t, el('button', { class: big ? '' : 'pri', onclick: async (e) => { await copy(v); e.target.textContent = T('copied'); } }, T(k))); };
      dialog(T('share'), el('div', {}, el('p', {}, T('shareTxt')), f(link, 'copy'), link.length > 6000 ? el('p', { class: 'warn' }, T('long')) : '', el('p', {}, T('embedTxt')), f(code_, 'copyCode', true)));
    }
    async function presentMode(on) { document.body.classList.toggle('present', on); if (on) { scrollTo(0, 0); try { await document.documentElement.requestFullscreen(); } catch (e) { /* still presents inside the window */ } } else if (document.fullscreenElement) document.exitFullscreen(); setTimeout(fitPresent, 80); setTimeout(fitPresent, 500); }
    function fitPresent() { const on = document.body.classList.contains('present'); hero.style.zoom = 1; if (on) { const h = bar.offsetHeight + hero.querySelector('.head').offsetHeight + work.scrollHeight + 40; hero.style.zoom = Math.max(1, Math.min(1.9, innerHeight / h, innerWidth / 900)); } if (S) S.update(false); }
    addEventListener('resize', () => { if (document.body.classList.contains('present')) fitPresent(); });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) presentMode(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('present')) presentMode(false); });
    document.addEventListener('pointerdown', (e) => document.querySelectorAll('details.menu[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; }));

    async function start() {
      paintTexts(); document.body.prepend(hero); hero.append(mini); if (q.has('embed')) document.body.classList.add('embed');
      S = KV.stage(stage, { build: (w) => cfg.build(w, true), label: () => M.t[lang], pick: cfg.pick }); rebase(); S.update();
      const m = location.hash.match(/^#c=([zj][\w-]+)$/); if (m) try { const o = await unpack(m[1]); if (o.c === code) { if (TXT[o.l] && o.l !== lang) { lang = o.l; paintTexts(); cfg.onlang(lang); } take(o.s, String(o.n || '').slice(0, 60) || null); if (!o.n) { dirty = true; chipText(); } } } catch (e) { toast(T('bad')); }
    }
    return { el, T, hero, stage, side, start, refresh, touched, rebase, mark, toast, get lang() { return lang; }, get stageRef() { return S; }, slide, kpis: () => A.kpis() };
  }

  function brandDlg() {
    const lang = store.get('lang', null) || document.documentElement.lang || 'es', T = (k) => TXT[lang === 'en' ? 'en' : 'es'][k], b = store.get('brand', null) || {}; let logo = b.logo || '';
    const n = el('input', { type: 'text', value: b.name || '', maxlength: 40 }), c = el('input', { type: 'color', value: okHex(b.color) ? b.color : '#14352e' }), f = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/svg+xml,image/webp' });
    f.onchange = () => { const r = new FileReader(); r.onload = () => { const i = new Image(); i.onload = () => { const k = Math.min(1, 240 / (i.height || 240), 800 / (i.width || 800)), v = el('canvas', { width: Math.max(1, Math.round((i.width || 400) * k)), height: Math.max(1, Math.round((i.height || 240) * k)) }); v.getContext('2d').drawImage(i, 0, 0, v.width, v.height); logo = v.toDataURL('image/png'); }; i.src = r.result; }; if (f.files[0]) r.readAsDataURL(f.files[0]); };
    const d = dialog(T('brand'), el('form', { class: 'brandf', onsubmit: (e) => { e.preventDefault(); if (!store.set('brand', { name: n.value.trim(), color: c.value, logo })) toast(T('noStore')); applyBrand(); d.close(); } }, el('p', {}, T('brandTxt')), el('label', {}, T('bname'), n), el('label', {}, T('bcolor'), c), el('label', {}, T('blogo'), f), el('div', { class: 'acts' }, el('button', { class: 'pri' }, T('apply')), el('button', { type: 'button', onclick: () => { store.set('brand', {}); applyBrand(); d.close(); } }, T('clear')))));
  }

  /* ---- one control: slider + value. Yellow always means "you can touch this" ---- */
  function range(v, col, hint) { // sensible limits from the scale named in the label, or from the value itself
    const m = String(hint || '').match(/(?:^|[^\d])(\d)\s*[-–]\s*(\d{1,2})(?!\d)/); if (m && +m[2] > +m[1] && v >= +m[1] && v <= +m[2]) return { min: +m[1], max: +m[2], step: Number.isInteger(v) ? 1 : 0.1 };
    if (col === 'pct') return { min: 0, max: Math.max(100, v), step: 1 }; const a = Math.abs(v) || 1, p = Math.pow(10, Math.floor(Math.log10(a * 2.2))), top = Math.ceil(a * 2.2 / p) * p, dec = (String(v).split('.')[1] || '').length;
    let step = Math.pow(10, Math.floor(Math.log10(top / 100))); if (Number.isInteger(v) && top >= 10) step = Math.max(1, step); else if (dec) step = Math.min(step, Math.pow(10, -Math.min(dec, 4))); return { min: v < 0 ? -top : 0, max: top, step };
  }
  function knob(o) { // {label, value, col, hint, set(v), input?}
    const P = (v) => parseFloat(String(v).replace(',', '.')), out = (v) => (o.comma ? String(v).replace('.', ',') : String(v)), r0 = range(P(o.value) || 0, o.col, o.hint || o.label), num = o.input || el('input', { type: 'text', inputmode: 'decimal' }), sl = el('input', { type: 'range', min: r0.min, max: r0.max, step: r0.step, 'aria-label': o.label });
    const fill = () => sl.style.setProperty('--p', ((sl.value - sl.min) / (sl.max - sl.min || 1)) * 100 + '%'), dec = Math.max(0, -Math.floor(Math.log10(r0.step) + 1e-9)); if (!o.input) num.value = o.value; sl.value = P(o.value); fill();
    sl.addEventListener('input', () => { num.value = out(+(+sl.value).toFixed(dec)); fill(); o.set(num.value, 'slider'); });
    const back = () => { const v = parseFloat(String(num.value).replace(',', '.')); if (!Number.isFinite(v)) return; if (v > +sl.max) sl.max = v * 1.5; if (v < +sl.min) sl.min = v * 1.5; sl.value = v; fill(); };
    num.addEventListener('input', () => { back(); if (!o.input) o.set(num.value, 'text'); });
    return { box: el('label', { class: 'knob' }, el('span', { class: 'kl' }, o.label), num, sl), sync: (v) => { if (document.activeElement !== num) num.value = v; back(); } };
  }
  return { create, knob, range, el, store, applyBrand, brandDlg, TXT, toast, dialog };
})();
