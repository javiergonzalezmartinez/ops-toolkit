/* kit/xpage.js: dresses an X page. The page keeps its own HTML, ids, inputs and calc(); this file only moves and redraws. */
var KX = (function () {
  'use strict';
  const { el, knob } = KShell;
  const half = (s, lang) => KV.half(s, lang).trim();
  const isNum = (i) => i.tagName === 'INPUT' && !/checkbox|radio|date|range|file|color/.test(i.type) && i.value.trim() !== '' && Number.isFinite(+i.value.replace(',', '.'));
  const calcNow = () => { if (typeof window.calc === 'function') window.calc(); };

  function mount(meta) {
    if (window.KXtra && KXtra[meta.code] && KXtra[meta.code].mount) return KXtra[meta.code].mount(meta);
    const code = meta.code, main = document.querySelector('main'), header = document.querySelector('header'), late = +code.slice(1) >= 56 && code !== 'X58', own = [...document.scripts].map((x) => x.textContent).find((t) => t.includes('/*ENDCALC*/')) || '', dots = !/es-ES|replace\('\.', ','\)/.test(own), cm = (t) => KV.comma(t, lang, dots);
    let sh = null, lang = 'es', quiet = false, raf = 0;
    /* bilingual static texts: remember both halves */
    const bi = []; document.querySelectorAll('main h2,main th,main label,main option,header button').forEach((e) => { if (e.tagName === 'OPTION' && !e.hasAttribute('value')) e.value = e.textContent;
      const n = [...e.childNodes].find((c) => c.nodeType === 3 && c.textContent.trim()); if (n && n.textContent.split(' / ').length === 2) bi.push([n, n.textContent]); });
    const setLang = (l) => { lang = l; bi.forEach(([n, t]) => { n.textContent = half(t, l) + ' '; }); document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = sh.T(e.dataset.t); }); };

    const kp = document.getElementById(meta.kp || '') || main.querySelector('.kpis'), svgs = [...main.querySelectorAll('svg')], heroSvg = meta.sv ? document.getElementById(meta.sv) : svgs[0], extra = window.KXtra && window.KXtra[code];
    const vault = el('div', { hidden: true }); document.body.append(vault);
    const paper = el('main', { class: 'paper' }), side = [], why = [];
    const adds = [...header.querySelectorAll('button')].map((b) => [b, (b.getAttribute('onclick') || '').match(/^(add\w*)/)]).filter((x) => x[1]);

    /* sort the page's cards: controls to the hero, method texts to the end, tables and other charts stay on paper */
    const free = (n) => !n.id && !n.closest('table') && !(n.parentNode.id && !n.parentNode.classList.contains('card')), notes = [...document.querySelectorAll('.note')];
    [...main.querySelectorAll('.card')].forEach((card) => {
      const h = card.querySelector('h2'), other = [...card.querySelectorAll('svg')].some((s) => s !== heroSvg), hasCtl = card.querySelector('.row label,textarea');
      if (hasCtl && !other) { const g = { h, items: [], src: [] }; card.querySelectorAll('label,textarea,select,input').forEach((l) => { if (l.closest('td')) return; if (l.tagName === 'LABEL') { const m = l.querySelectorAll('input,select,textarea').length, raw = m > 1 && (l.closest('[id]') || l); if (raw) { if (!g.items.includes(raw)) { raw.classList.add('raw'); g.items.push(raw); } } else if (m) g.items.push(l); return; } if (l.closest('label')) return; if (l.tagName === 'TEXTAREA') { g.items.push(l); return; }
        const p = l.previousSibling, w = el('label', {}, p && p.nodeType === 3 ? p.textContent.replace(/[=:]\s*$/, '').trim() : ''); if (p && p.nodeType === 3) p.remove(); l.replaceWith(w); w.append(l); g.items.push(w); }); card.querySelectorAll('.src').forEach((s) => { if (free(s)) g.src.push(s); }); side.push(g); }
      else card.querySelectorAll('.src').forEach((s) => { if (free(s)) why.push([h && h.cloneNode(true), s]); });
    });
    const hc = heroSvg && heroSvg.closest('.card'), picks = hc ? [...hc.querySelectorAll('select')].filter((q) => !q.closest('td,label,.row')) : [];
    if (heroSvg) vault.append(heroSvg); if (kp) vault.append(kp);

    const stages = [];
    svgs.filter((s) => s !== heroSvg).forEach((s) => { const box = el('div', { class: 'stage' }); s.replaceWith(box); vault.append(s); stages.push(KV.stage(box, { build: (w) => KRetrace.build(s, w, { dark: false, lang, dots }) })); });

    const msgs = el('p', { class: 'v-note flagline' });
    function kpis() { if (!kp) return []; return [...kp.querySelectorAll('.kpi')].map((k) => { const b = k.querySelector('b'); if (!b) return null; const c = k.cloneNode(true); c.querySelector('b').remove(); let label = c.textContent.replace(/\s+/g, ' ').trim(), value = b.textContent.replace(/\s+/g, ' ').trim(); if (!label) return null; if (late) { label = half(label, lang); value = half(value, lang); }
      return { label: cm(label.replace(/^[a-záéíóúñ]{4,}/, (w) => w.charAt(0).toUpperCase() + w.slice(1))), value: /NaN|Infinity/.test(value) ? (lang === 'en' ? 'n/a' : 'n/d') : cm(value), tone: k.classList.contains('flag') || b.classList.contains('flag') ? 'bad' : b.classList.contains('ok') || k.classList.contains('ok') ? 'ok' : '' }; }).filter(Boolean); }
    function messages() { if (!kp) return; const t = [...kp.querySelectorAll('.kpi')].filter((k) => { const b = k.querySelector('b'); return !b || !k.textContent.replace(b.textContent, '').trim(); }).map((k) => (late ? half(k.textContent, lang) : k.textContent).trim()); msgs.textContent = cm(t.join(' · ')); msgs.hidden = !t.length; }

    const tbodies = () => [...paper.querySelectorAll('table')].filter((t) => t.tBodies[0] && t.dataset.edit).map((t) => t.tBodies[0]);
    const ctl = () => [...document.querySelectorAll('.pickbar select,.mandos input:not([type=range]),.mandos select,.mandos textarea,.paper input,.paper select,.paper textarea')];
    const val = (c) => (c.type === 'checkbox' ? c.checked : c.value), put = (c, v) => { if (c.type === 'checkbox') c.checked = !!v; else c.value = String(v); };
    const knobs = [];
    const adapter = {
      kpis, state: () => ({ r: tbodies().map((b) => b.rows.length), v: ctl().map(val) }),
      load(s) { if (!s || !Array.isArray(s.v) || !Array.isArray(s.r)) throw new Error('state'); quiet = true;
        try { tbodies().forEach((b, i) => { const want = Math.max(0, Math.min(400, s.r[i] | 0)), fn = b.parentNode.dataset.edit; while (b.rows.length > want) b.rows[b.rows.length - 1].remove(); let g = 0; while (b.rows.length < want && window[fn] && g++ < 400) window[fn](); }); decorate();
          for (let k = 0; k < 2; k++) { ctl().forEach((c, i) => { if (i < s.v.length) put(c, s.v[i]); }); calcNow(); } knobs.forEach((q) => q[1].sync(q[0].value)); } finally { quiet = false; } changed(); },
      reset() { adapter.load(first); },
      csv() { const q = (v) => (/[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v), out = kpis().map((k) => q(k.label) + ';' + q(k.value)); paper.querySelectorAll('table').forEach((t) => { out.push(''); [...t.rows].forEach((r) => out.push([...r.cells].filter((c) => !c.dataset.kit).map((c) => { const i = c.querySelector('input,select'); return q(i ? String(val(i)) : c.textContent.trim()); }).join(';'))); }); return out.join('\n'); }
    };
    function local() { paper.querySelectorAll('td,.kpi b').forEach((d) => { if (d.children.length || d.dataset.kit) return; const o = d.textContent, t = cm(/^[A-Za-zÀ-ÿ. ]+ \/ [A-Za-z. ]+$/.test(o) ? half(o, lang) : o); if (t !== o) d.textContent = t; }); }
    function changed() { messages(); local(); stages.forEach((s) => s.update()); if (sh) sh.refresh(); if (extra && extra.after) extra.after(); }
    const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(changed); };

    /* rows: delete button, floating control, paste from a spreadsheet */
    function decorate() { paper.querySelectorAll('table[data-edit]').forEach((t) => { [...t.tBodies[0].rows].forEach((r) => { if (!r.querySelector('[data-kit]')) r.append(el('td', { 'data-kit': 1 }, el('button', { type: 'button', class: 'rowx', 'aria-label': 'Borrar fila / Delete row', onclick: () => { if (t.tBodies[0].rows.length < 2) return; r.remove(); calcNow(); sh.touched(); later(); } }, '×'))); }); }); }

    /* build */
    const sidebox = el('div'), shellMeta = { meta, adapter, onlang: (l) => { setLang(l); quiet = true; calcNow(); quiet = false; later(); }, build: (w, dark) => (extra && extra.build && extra.build(w, dark, { kpis, lang, dots })) || (heroSvg ? KRetrace.build(heroSvg, w, { dark, hero: true, lang, dots }) : null) };
    [...main.children].forEach((c) => { if (!notes.includes(c)) paper.append(c); });
    sh = KShell.create(shellMeta); lang = sh.lang;
    picks.forEach((q) => { q.removeAttribute('style'); q.className = 'pickrow'; q.setAttribute('aria-label', 'Elemento del gráfico / Item in the chart'); sh.stage.before(el('div', { class: 'pickbar' }, q)); });
    side.forEach((g) => { if (!g.items.length) return; if (sidebox.children.length || side.length > 1) if (g.h) sidebox.append(el('h2', {}, biText(g.h.textContent))); if (!sidebox.children.length) sidebox.append(el('h2', { 'data-t': 'controls' }, sh.T('controls')));
      g.items.forEach((l) => { if (l.classList.contains('raw')) { sidebox.append(l); return; } const c = l.tagName === 'TEXTAREA' ? l : l.querySelector('input,select,textarea'); c.dataset.x = 1; const txt = l === c ? '' : [...l.childNodes].filter((n) => n !== c).map((n) => n.textContent).join('').trim();
        if (c.tagName === 'TEXTAREA') { c.removeAttribute('style'); sidebox.append(el('label', { class: 'ta' }, biText(txt), c)); }
        else if (isNum(c)) { const k = knob({ label: ' ', value: c.value, input: c, hint: '', set: () => c.dispatchEvent(new Event('input', { bubbles: true })) }), s = k.box.querySelector('input[type=range]'); c.removeAttribute('style'); k.box.querySelector('.kl').replaceChildren(biText(txt)); s.setAttribute('aria-label', txt); if (c.max) s.max = c.max; if (c.min && +c.min > +s.min) s.min = c.min; if (/%/.test(txt) && +c.value <= 100 && +c.value >= 0 && !c.max) s.max = 100; k.sync(c.value); knobs.push([c, k]); sidebox.append(k.box); }
        else { c.removeAttribute('style'); sidebox.append(el('label', { class: 'knob' }, el('span', { class: 'kl' }, biText(txt)), c)); } });
      const long = g.src.reduce((n, s) => n + s.textContent.length, 0); if (long && long < 360) g.src.forEach((s) => { if (!s.children.length) { const b = biText(s.textContent.trim()); s.replaceChildren(b); } sidebox.append(s); }); else g.src.forEach((s) => why.push([g.h, s])); });
    function biText(t) { const s = el('span', {}, half(t, lang)); if (t.split(' / ').length === 2) bi.push([s, t]); return s; }
    if (sidebox.children.length) sh.side.append(...sidebox.childNodes); else { sh.side.remove(); sh.hero.querySelector('.work').classList.add('solo'); }
    // empty leftovers go away; the rest become sections
    [...paper.querySelectorAll('.card')].forEach((c) => { c.querySelectorAll('.row,p:not(.src)').forEach((r) => { if (!r.querySelector('input,select,textarea,[id]') && !r.id && !r.textContent.trim()) r.remove(); }); if (!c.querySelector('table,.stage,.kpis,input,select,textarea,ul,ol')) { if (c.querySelector('[id]')) { c.className = 'sec quiet'; return; } c.remove(); return; } c.className = 'sec'; });
    paper.querySelectorAll('table').forEach((t) => { if (!t.parentNode.classList.contains('tw')) { const w = el('div', { class: 'tw' }); t.replaceWith(w); w.append(t); } });
    adds.forEach(([b, m]) => { const src = String(window[m[1]] || ''), id = (src.match(/#(\w+) tbody/) || [])[1], t = (id && paper.querySelector('#' + id)) || paper.querySelector('table'); if (!t) return; t.dataset.edit = m[1]; if (t.tHead) t.tHead.rows[0].append(el('th', { 'data-kit': 1 }));
      b.className = 'add'; b.removeAttribute('onclick'); b.type = 'button'; b.onclick = () => { window[m[1]](); decorate(); sh.touched(); later(); }; t.parentNode.after(b); new MutationObserver(() => decorate()).observe(t.tBodies[0], { childList: true }); });
    const firstTable = paper.querySelector('table[data-edit]'); if (firstTable) firstTable.parentNode.before(KTable.hint());
    if (why.length || notes.length) { const seen = new Set(), d = el('details', { class: 'why' }, el('summary', {}, el('span', { 'data-t': 'method' }, 'Método, fuente y límites'))); why.forEach(([h, s]) => { const t = h && h.textContent.trim(); if (t && !seen.has(t)) { seen.add(t); const c = h.cloneNode(true); c.style.fontSize = '18px'; c.style.margin = '14px 0 0'; d.append(c); } d.append(s); }); notes.slice(1).concat(notes.slice(0, 1)).forEach((n) => { const p = el('p'); p.append(...n.childNodes); d.append(p); }); paper.append(el('div', { class: 'sec' }, d)); }
    header.remove(); main.remove(); notes.forEach((n) => n.remove()); document.body.append(paper); paper.id = 'datos';
    setLang(lang); decorate();
    if (extra && extra.init) extra.init({ sh, el, later });
    document.addEventListener('input', (e) => { if (quiet || !e.isTrusted && !e.target.dataset.x || !e.target.closest('.mandos,.paper')) return; if (!e.target.oninput && !e.target.getAttribute('oninput')) calcNow(); sh.touched(); later(); });
    document.addEventListener('change', (e) => { if (!e.target.closest('.mandos,.paper,.pickbar') || e.target.tagName !== 'SELECT' && e.target.type !== 'checkbox') return; if (!e.target.onchange && !e.target.getAttribute('onchange')) calcNow(); sh.touched(); later(); });
    KTable.dock(paper, sh, (i) => { i.dispatchEvent(new Event('input', { bubbles: true })); if (!i.oninput) calcNow(); sh.touched(); later(); });
    KTable.paste(paper, sh, (t) => { if (t.dataset.edit) { window[t.dataset.edit](); decorate(); return true; } return false; }, () => { calcNow(); sh.touched(); later(); });
    messages(); const started = sh.start(), first = adapter.state(); started.then(() => { sh.stage.append(msgs); messages(); local(); });
    window.KIT = { sh, adapter, meta };
  }
  return { mount, half };
})();

/* shared by both page families: a control bar that follows the cell you are editing, and paste from Excel */
var KTable = (function () {
  'use strict';
  const { el, range } = KShell;
  const TX = { es: 'Las celdas amarillas se editan. Toca un número para moverlo con el mando, o pega un bloque copiado de Excel.', en: 'Yellow cells are editable. Tap a number to move it with the slider, or paste a block copied from Excel.' };
  const hint = () => { const p = el('p', { class: 'hint' }, el('i'), el('span', { 'data-hint': 1 }, TX[document.documentElement.lang] || TX.es)); return p; };
  const txt = (l) => TX[l] || TX.es;
  function dock(root, sh, fire) {
    let cur = null; const dl = el('div', { class: 'dl' }), dv = el('div', { class: 'dv' }), dc = el('div', { class: 'dc' }), sl = el('input', { type: 'range', 'aria-label': 'Valor / Value' }), go = el('button', { type: 'button', onclick: () => { d.classList.remove('on'); document.getElementById('top').scrollIntoView(); } }, sh.T('chart')), d = el('div', { class: 'dock' }, el('div', {}, dv, dl), el('div', {}, dc, sl), go);
    document.body.append(d);
    const pct = () => sl.style.setProperty('--p', ((sl.value - sl.min) / (sl.max - sl.min || 1)) * 100 + '%'), lead = () => { const l = document.querySelector('.lead'); dv.textContent = (l.querySelector('strong') || {}).textContent || ''; dl.textContent = (l.querySelector('.l') || {}).textContent || ''; };
    root.addEventListener('focusin', (e) => { const i = e.target, td = i.closest && i.closest('td'); if (!td || i.tagName !== 'INPUT' || /checkbox|date/.test(i.type) || i.classList.contains('wide') || !Number.isFinite(parseFloat(i.value.replace(',', '.'))) || !/^-?[\d.,]+$/.test(i.value.trim())) return;
      cur = i; const t = td.closest('table'), th = t.tHead && t.tHead.rows[0].cells[td.cellIndex], head = th ? th.textContent.trim() : '', r0 = td.parentNode.cells[0], ri = r0.querySelector('input'), rn = (ri ? ri.value : r0.textContent).trim(), v = +i.value.replace(',', '.'), r = range(v, i.dataset.col, head + ' ' + (t.dataset.hint || '')); Object.assign(sl, { min: r.min, max: r.max, step: r.step }); sl.value = v; pct(); dc.textContent = (rn && ri !== i ? rn + ' · ' : '') + head; go.textContent = sh.T('chart'); lead(); d.classList.toggle('on', document.querySelector('.stage').getBoundingClientRect().bottom < 90 || document.querySelector('.stage').getBoundingClientRect().top > innerHeight); });
    sl.addEventListener('input', () => { if (!cur) return; const s = +sl.step, dec = Math.max(0, -Math.floor(Math.log10(s) + 1e-9)); const q = String(+(+sl.value).toFixed(dec)); cur.value = cur.dataset.col !== undefined && sh.lang === 'es' ? q.replace('.', ',') : q; pct(); fire(cur); setTimeout(lead, 40); });
    root.addEventListener('input', (e) => { if (e.target === cur) { const v = +cur.value.replace(',', '.'); if (Number.isFinite(v)) { if (v > +sl.max) sl.max = v * 1.5; sl.value = v; pct(); } setTimeout(lead, 40); } });
    document.addEventListener('pointerdown', (e) => { if (!d.contains(e.target) && !(e.target.closest && e.target.closest('td'))) d.classList.remove('on'); });
    addEventListener('scroll', () => { const b = document.querySelector('.stage').getBoundingClientRect(); if (b.bottom > 90 && b.top < innerHeight) d.classList.remove('on'); }, { passive: true });
  }
  function paste(root, sh, addRow, done) {
    root.addEventListener('paste', (e) => { const i = e.target, td = i.closest && i.closest('td'); if (!td) return; const t = (e.clipboardData || {}).getData ? e.clipboardData.getData('text/plain') : ''; if (!/[\t\n]/.test(t.trim())) return; e.preventDefault();
      const grid = t.replace(/\r/g, '').replace(/\n$/, '').split('\n').slice(0, 400).map((r) => r.split('\t')), table = td.closest('table'), b = table.tBodies[0], r0 = td.parentNode.sectionRowIndex, c0 = td.cellIndex; let n = 0;
      grid.forEach((row, y) => { if (!b.rows[r0 + y] && !addRow(table)) return; const tr = b.rows[r0 + y]; if (!tr) return; let c = c0; row.forEach((v) => { const f = tr.cells[c] && tr.cells[c].querySelector('input,select'); c++; if (!f) return; let s = v.trim(); if (f.type === 'number' || f.inputMode === 'decimal') { s = s.replace(/[€%\s]/g, ''); if (/,\d+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); } f.value = s; f.dispatchEvent(new Event(f.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); n++; }); });
      done(); sh.toast(n + (sh.lang === 'en' ? ' cells pasted' : ' celdas pegadas')); });
  }
  return { hint, txt, dock, paste };
})();
