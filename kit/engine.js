/* kit/engine.js: page engine for the A-H models. Same model specs and formats as before; new stage, controls and tables. No network. */
(function (root) {
  'use strict';
  const { el, knob } = KShell;
  const NA = { es: 'n/d', en: 'n/a' };
  const VT = { en: { 'RESTRICCIÓN': 'CONSTRAINT', 'Casi restricción': 'Near constraint', 'En plazo': 'On track', 'En riesgo': 'At risk', 'Fuera de plazo': 'Off track', 'Sin dato': 'No data', 'Sin payback': 'No payback', 'Alta': 'High', 'Media': 'Medium', 'Baja': 'Low', 'Sí': 'Yes', 'Quizá': 'Maybe', 'Victoria rápida': 'Quick win', 'Apuesta estratégica': 'Strategic bet', 'Relleno': 'Filler', 'Evitar': 'Avoid',
    'Fuerte': 'Strong', 'Parcial': 'Partial', 'No cubierta': 'Not covered', 'Capaz': 'Capable', 'Marginal': 'Marginal', 'No capaz': 'Not capable', 'No interpretable: proceso no estable': 'Not interpretable: process not stable', 'Estable (regla 1)': 'Stable (rule 1)', 'No estable': 'Not stable', 'Aceptable': 'Acceptable', 'Condicional': 'Conditional', 'No aceptable': 'Not acceptable', 'Lista para escalar': 'Ready to scale',
    'Controlada': 'Controlled', 'Fragmentada': 'Fragmented', '1 - Ad hoc': '1 - Ad hoc', '2 - Repetible': '2 - Repeatable', '3 - Definido': '3 - Defined', '4 - Gestionado': '4 - Managed', '5 - Optimizado': '5 - Optimised', 'Crítico': 'Critical', 'Alto': 'High', 'Medio': 'Medium', 'Bajo': 'Low', 'Completa': 'Complete', 'Incompleta': 'Incomplete', 'Cubierta': 'Covered', 'Frágil': 'Fragile', 'Conforme': 'Compliant', 'Mejorable': 'Can improve', 'No conforme': 'Not compliant', 'Priorizar': 'Prioritise', 'Evaluar': 'Assess', 'Aparcar': 'Park', 'Apto': 'Fit', 'No apto': 'Not fit', 'Controlado': 'Under control', 'Acción requerida': 'Action needed', 'Fuera de alcance GxP': 'Out of GxP scope' }, es: { 'Advance': 'Avanzar', 'Advance with conditions': 'Avanzar con condiciones', 'Hold': 'Esperar', 'Stop': 'Parar', 'Sustainable (sostenible)': 'Sostenible' } };
  const TONE = {}; [['ok', 'En plazo|Fuerte|Capaz|Aceptable|Cubierta|OK|Completa|PASA|PASS|Apto|Controlado|Favorable|Lista corta|Lista corta viable|Estable (regla 1)|Conforme|Victoria rápida|Priorizar|Lista para escalar|Controlada|Baja|Bajo'],
    ['amber', 'En riesgo|Parcial|Marginal|Condicional|Frágil|Media|Medio|Mejorable|Casi restricción|Relleno|Evaluar|Advance with conditions|Fragmentada'], ['red', 'Fuera de plazo|No cubierta|No capaz|No aceptable|RESTRICCIÓN|Riesgo|Incompleta|Alta|Alta (S≥9)|Alto|Muy alto|Crítico|Acción requerida|No apto|Bajo umbral|Bajo seguridad|Rotura|Evitar|No conforme|No estable|FAIL|NO PASA']].forEach(([t, l]) => l.split('|').forEach((w) => { TONE[w] = t; }));
  const n0 = (x) => (x === null || x === undefined || x === '' || Number.isNaN(Number(x)) ? 0 : Number(x)), clone = (o) => JSON.parse(JSON.stringify(o));

  function mount(model) {
    const ui = model.ui, meta = root.KIT_META, H = root.KHero[ui.id] || {}; let lang = 'es', state = clone(model.defaults), res = model.compute(state), sh = null, sel = null, raf = 0;
    const L = (x) => (x && typeof x === 'object' ? x[lang] : x === undefined ? '' : x), isPct = (f) => f === 'pct' || f === 'pct0' || f === 'pct1' || f === 'pct3';
    const nf = (o) => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'es-ES', Object.assign({ useGrouping: 'always' }, o)), F2 = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    const FMT = { int: (v) => nf({ maximumFractionDigits: 0 }).format(v), dec1: (v) => nf({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v), dec2: (v) => nf(F2).format(v), pct0: (v) => nf({ style: 'percent', maximumFractionDigits: 0 }).format(v), pct: (v) => nf({ style: 'percent', maximumFractionDigits: 1 }).format(v),
      pct3: (v) => nf({ style: 'percent', minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(v), pct1: (v) => nf({ style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v), eur: (v) => nf({ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v), x: (v) => nf(F2).format(v) + ' x',
      keur: (v) => (Math.abs(v) >= 1e6 ? nf({ maximumFractionDigits: 2 }).format(v / 1e6) + ' M€' : Math.abs(v) >= 1e4 ? nf({ maximumFractionDigits: 0 }).format(v / 1e3) + ' k€' : FMT.eur(v)) };
    const show = (v, f) => (v === null || v === undefined || v === '' ? NA[lang] : typeof v === 'string' ? VT[lang][v] || v : !Number.isFinite(v) ? NA[lang] : (FMT[f] || FMT.dec2)(v));
    const colv = (t, c, i) => (res.cols[t.id][c.from || c.key] || [])[i], tableOf = (id) => ui.tables.find((t) => t.id === id);
    const X = { get st() { return state; }, get res() { return res; }, get lang() { return lang; }, show, fmt: FMT, n: n0, rows: (id) => state.tables[id], col: (id, k) => res.cols[id][k], sc: (k) => (k in state.scalars ? state.scalars[k] : res.scalars[k]), tone: (s) => TONE[s] || 'grey', on: (id, i) => sel && sel[0] === id && sel[1] === i, t: (es, en) => (lang === 'en' ? en : es), lab: (id, k) => L(tableOf(id).columns.find((c) => c.key === k).label) };

    /* tables can grow only if the model still returns one value per row for every column: tested, not assumed */
    function fits(id, d) { const s = clone(state), r = s.tables[id]; if (d > 0) r.push(clone(r[r.length - 1])); else { if (r.length < 2) return false; r.pop(); }
      try { const q = model.compute(s); return ui.tables.every((u) => u.columns.every((c) => { if (!c.calc) return true; const k = q.cols[u.id] && q.cols[u.id][c.from || c.key]; return k && k.length === s.tables[u.id].length && k.every((v) => v !== undefined); })) && ui.kpis.every((k) => typeof res.scalars[k.key] !== 'number' || Number.isFinite(q.scalars[k.key])); } catch (e) { return false; } }

    const adapter = {
      kpis: () => ui.kpis.map((k) => { const v = res.scalars[k.key]; return { label: L(k.label), value: show(v, k.fmt), tone: typeof v === 'string' ? { ok: 'ok', red: 'bad' }[TONE[v]] || '' : '' }; }),
      state: () => clone(state), legacy: (o) => o.scalars && o.tables && Object.keys(model.defaults.tables).every((k) => Array.isArray(o.tables[k]) || typeof o.tables[k] === 'object'),
      load(s) { if (!s || !s.scalars || !s.tables) throw new Error('state'); const old = state; try { state = clone(s); res = model.compute(state); } catch (e) { state = old; res = model.compute(state); throw e; } if (sel && !(state.tables[sel[0]] || [])[sel[1]]) sel = null; drawTables(); drawSide(); refresh(); },
      reset() { adapter.load(model.defaults); },
      csv() { const q = (v) => { const s = v === null || v === undefined ? '' : String(v); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; return ui.tables.map((t) => '# ' + L(t.title) + '\n' + [t.columns.map((c) => q(L(c.label))).join(';')].concat(state.tables[t.id].map((r, i) => t.columns.map((c) => q(c.calc ? colv(t, c, i) : r[c.key])).join(';'))).join('\n')).join('\n\n'); }
    };

    /* ---- editing ---- */
    function setVal(o, c, raw) { if (c.type === 'text' || c.type === 'select' || c.input === 'text') { o[c.key] = raw; return true; } if (String(raw).trim() === '') { o[c.key] = c.blank ? null : 0; return true; } const v = Number(String(raw).replace(',', '.')); if (!Number.isFinite(v)) return false; o[c.key] = isPct(c.fmt) ? v / 100 : v; return true; }
    const disp = (o, c) => { const v = o[c.key]; if (v === null || v === undefined) return ''; if (c.type === 'text' || c.input === 'text' || c.type === 'select') return String(v); const s = isPct(c.fmt) ? String(+(v * 100).toFixed(6)) : String(v); return lang === 'es' ? s.replace('.', ',') : s; };
    const isNumC = (c) => !c.calc && c.type !== 'text' && c.type !== 'select' && c.input !== 'text';
    function edited() { let r; try { r = model.compute(state); } catch (e) { return; } res = r; sh.touched(); cancelAnimationFrame(raf); raf = requestAnimationFrame(refresh); }
    const live = []; // [node, fn] cells refreshed in place, so typing never loses the focus
    function refresh() { live.forEach((f) => f()); charts.forEach((c) => c.update()); sh.refresh(); }

    function input(o, c, after) {
      if (c.type === 'select') { const s = el('select', { class: 'cell' }, c.options.map((v) => el('option', { value: v }, show(v) === NA[lang] ? '' : show(v)))); s.value = o[c.key]; s.addEventListener('change', () => { o[c.key] = s.value; edited(); if (after) after(); }); live.push(() => { if (s.value !== String(o[c.key]) && document.activeElement !== s) s.value = o[c.key]; }); return s; }
      const txt = c.type === 'text' || c.input === 'text', i = el('input', { class: txt ? 'wide' : '', type: 'text', inputmode: txt ? 'text' : 'decimal', 'data-col': isPct(c.fmt) ? 'pct' : '' }); i.value = disp(o, c);
      i.addEventListener('input', () => { if (setVal(o, c, i.value)) edited(); }); live.push(() => { if (document.activeElement !== i) { const v = disp(o, c); if (i.value !== v) i.value = v; } }); return i;
    }

    /* ---- side panel: the selected row and the global assumptions ---- */
    function drawSide() {
      const box = sh.side, out = []; panelSync.length = 0; const def = H.table; if (!sel && def) sel = [def, Math.max(0, H.pick ? H.pick(X) : 0)];
      if (sel) { const t = tableOf(sel[0]), rows = state.tables[t.id], r = rows[sel[1]], nm = (i) => { const k = t.columns.filter((c) => (c.type === 'text' || c.calc && c.fmt === 'text') && !/^id$/.test(c.key)), f = (H.name && t.id === def && k.find((c) => c.key === H.name)) || k[0] || t.columns[0]; return String(f.calc ? colv(t, f, i) : rows[i][f.key]) || '#' + (i + 1); };
        const s = el('select', { class: 'pickrow', 'aria-label': L(t.title) }, rows.map((_, i) => el('option', { value: i }, nm(i)))); s.value = sel[1]; s.addEventListener('change', () => pick([t.id, +s.value])); out.push(el('h2', {}, L(t.title).split(/ \(|:/)[0]), s);
        let nums = t.columns.filter(isNumC); if (H.cols && t.id === def) nums = H.cols.map((k) => t.columns.find((c) => c.key === k)); nums.slice(0, 8).forEach((c) => { if (c.autoRows && c.autoRows.includes(sel[1])) return; const k = knob({ comma: lang === 'es', label: L(c.label), value: disp(r, c), col: isPct(c.fmt) ? 'pct' : '', hint: L(c.label) + ' ' + L(t.title) + ' ' + (H.scale || ''), set: (v) => { if (setVal(r, c, v)) edited(); } }); panelSync.push(() => k.sync(disp(r, c))); out.push(k.box); });
        t.columns.filter((c) => c.type === 'select').slice(0, t.id === 'mx' ? 0 : 4).forEach((c) => out.push(seg(r, c))); }
      const main_ = out.slice(), far = ui.scalars.length + out.length > 11; if (far) out.length = 0; if (ui.scalars.length) { out.push(el('h2', {}, lang === 'en' ? 'Assumptions' : 'Supuestos')); ui.scalars.forEach((c) => { if (c.type === 'text' || c.input === 'text' || c.fmt === 'text') { const i = input(state.scalars, c); i.removeAttribute('class'); out.push(el('label', { class: 'knob' }, el('span', { class: 'kl' }, L(c.label)), i)); } else if (c.type === 'select') out.push(seg(state.scalars, c)); else { const k = knob({ comma: lang === 'es', label: L(c.label), value: disp(state.scalars, c), col: isPct(c.fmt) ? 'pct' : '', set: (v) => { if (setVal(state.scalars, c, v)) edited(); } }); panelSync.push(() => k.sync(disp(state.scalars, c))); out.push(k.box); } }); }
      if (far) { wide.replaceChildren(...out); if (!wide.parentNode) sh.hero.querySelector('.left').append(wide); out.length = 0; out.push(...main_); } else wide.remove();
      box.replaceChildren(...out); if (!out.length) { box.remove(); sh.hero.querySelector('.work').classList.add('solo'); }
    }
    const panelSync = [], wide = el('aside', { class: 'mandos wide-m' });
    function seg(o, c) { const w = el('div'), opts = c.options.filter((v) => v !== ''); if (opts.length > 5 || opts.some((v) => show(v).length > 20)) { const s = input(o, c); w.append(el('label', { class: 'knob' }, el('span', { class: 'kl' }, L(c.label)), s)); s.style.gridColumn = '1/-1'; s.style.margin = '5px 0 8px'; return w; }
      const g = el('div', { class: 'seg', role: 'group', 'aria-label': L(c.label) }), draw = () => g.replaceChildren(...opts.map((v) => el('button', { type: 'button', 'aria-pressed': String(o[c.key] === v), onclick: () => { o[c.key] = v; edited(); draw(); } }, show(v)))); draw(); panelSync.push(draw); w.append(el('span', { class: 'segl' }, L(c.label)), g); return w; }
    function pick(r) { sel = r; drawSide(); refresh(); document.querySelectorAll('tr.on').forEach((x) => x.classList.remove('on')); const tr = document.querySelector('tr[data-r="' + r[0] + '.' + r[1] + '"]'); if (tr) tr.classList.add('on'); }

    /* ---- tables ---- */
    const paper = el('main', { class: 'paper', id: 'datos' }), tabs = el('div', { class: 'tabs', role: 'tablist' }), panes = el('div'), chartsBox = el('div', { class: 'two' }), charts = []; let tab = 0;
    function drawTables() {
      live.length = 0; live.push(() => panelSync.forEach((f) => f()));
      const list = ui.tables.map((t) => ({ t, title: L(t.title), body: () => tableOfRows(t) })); if (ui.grid) list.push({ title: L(ui.grid.title), body: gridTable });
      tabs.replaceChildren(...list.map((x, i) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(i === tab), title: x.title, onclick: () => { tab = i;[...tabs.children].forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));[...panes.children].forEach((p, k) => { p.hidden = k !== i; }); } }, x.title.split(/ \(|\. F = /)[0])));
      panes.replaceChildren(...list.map((x, i) => { const p = el('div', { class: 'pane', role: 'tabpanel' }, el('h3', { class: 'ph' }, x.title), x.body()); p.hidden = i !== tab; return p; }));
    }
    function tableOfRows(t) {
      const rows = state.tables[t.id], add = fits(t.id, 1), del = fits(t.id, -1), hint = L(t.title), many = rows.length > 40;
      const body = rows.map((r, i) => { const tr = el('tr', { 'data-r': t.id + '.' + i, class: X.on(t.id, i) ? 'on' : '' }, t.columns.map((c) => cell(t, c, r, i)), del ? el('td', {}, el('button', { type: 'button', class: 'rowx', 'aria-label': 'Borrar fila / Delete row', onclick: () => { if (rows.length < 2) return; rows.splice(i, 1); again(); } }, '×')) : ''); if (!many) tr.addEventListener('focusin', () => { if (!X.on(t.id, i) && H.table === t.id) pickQuiet([t.id, i]); }); return tr; });
      const tot = t.totals ? [['benefits', 'Beneficios totales (ajustados)', 'Total benefits (adjusted)'], ['costs', 'Costes totales', 'Total costs'], ['net', 'Flujo de caja neto', 'Net cash flow'], ['cumul', 'Flujo de caja acumulado', 'Cumulative cash flow']].map(([k, es, en]) => el('tr', { class: 'tot' }, el('td', {}, lang === 'en' ? en : es), res.cols[t.totals][k].map((_, i) => { const d = el('td', { class: 'calc' }); live.push(() => { const v = res.cols[t.totals][k][i]; d.textContent = show(v, 'eur'); d.classList.toggle('neg', v < 0); }); live[live.length - 1](); return d; }), el('td'))) : [];
      const tb = el('table', { 'data-hint': hint, 'data-edit': add ? t.id : null }, el('thead', {}, el('tr', {}, t.columns.map((c) => el('th', {}, L(c.label))), del ? el('th') : '')), el('tbody', {}, body, tot));
      const again = () => { res = model.compute(state); if (sel && !state.tables[sel[0]][sel[1]]) sel = null; sh.touched(); drawTables(); drawSide(); refresh(); };
      return el('div', {}, el('div', { class: 'tw' }, tb), add ? el('button', { type: 'button', class: 'add', onclick: () => { grow(t.id); again(); } }, lang === 'en' ? 'Add row' : 'Añadir fila') : '');
    }
    function grow(id) { const r = state.tables[id], n = clone(r[r.length - 1]); if (typeof n.id === 'string') n.id = n.id.replace(/\d+$/, (d) => String(+d + 1).padStart(d.length, '0')); r.push(n); }
    function pickQuiet(r) { sel = r; drawSide(); sh.refresh(true); document.querySelectorAll('tr.on').forEach((x) => x.classList.remove('on')); const tr = document.querySelector('tr[data-r="' + r[0] + '.' + r[1] + '"]'); if (tr) tr.classList.add('on'); }
    function cell(t, c, r, i) {
      if (!c.calc) { if (c.autoRows && c.autoRows.includes(i)) { const d = el('td', { class: 'calc' }), f = () => { d.textContent = show(res.cols[t.id].scores[i], 'int'); }; live.push(f); f(); return d; } return el('td', {}, input(r, c)); }
      const d = el('td'), f = () => { const v = colv(t, c, i), tone = typeof v === 'string' && TONE[v]; d.className = ['calc', c.fmt === 'text' || c.fmt === 'flag' ? 'txt' : '', typeof v === 'number' && v < 0 ? 'neg' : '', c.zone ? c.zone(i) + (v > 0 ? ' zn' : '') : ''].join(' ').trim(); if (tone) d.replaceChildren(el('span', { class: 'tag ' + tone }, show(v, c.fmt))); else d.textContent = v === '■' || v === '·' ? v : show(v, c.fmt); if (c.zone) d.style.background = 'var(--v-' + ({ 'z-hi': 'redT', 'z-med': 'amberT', 'z-lo': 'okT' }[c.zone(i)] || 'panel') + ')'; };
      live.push(f); f(); return d;
    }
    function gridTable() { const sn = state.tables.sensitivity, body = sn.rates.map((rt, i) => el('tr', {}, el('td', {}, FMT.pct(rt)), sn.mults.map((_, j) => { const d = el('td', { class: 'calc' }), f = () => { const g = res.cols.grid, v = g[i][j], m = Math.max(...g.flat().map(Math.abs)) || 1; d.textContent = show(v, 'eur'); d.classList.toggle('neg', v < 0); d.style.background = 'color-mix(in srgb,var(--v-' + (v < 0 ? 'red' : 'ok') + ') ' + Math.round(Math.abs(v) / m * 38) + '%,#fff)'; }; live.push(f); f(); return d; }))); return el('div', { class: 'tw' }, el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, ''), sn.mults.map((m) => el('th', {}, FMT.pct0(m))))), el('tbody', {}, body))); }

    /* ---- secondary charts, same specs as the workbook ones ---- */
    function chartScene(c, W) {
      const rows = state.tables[c.table], P = ['ok', 'blue', 'amber', 'violet'], f = (v) => show(v, c.fmt === 'eur' ? 'keur' : c.fmt || 'int'), lab = (i) => String(rows[i][c.label] !== undefined ? rows[i][c.label] : (res.cols[c.table][c.label] || [])[i]), rf = () => (c.refs || []).map((r) => { const v = r.scalar ? state.scalars[r.scalar] : r.scalarResult ? res.scalars[r.scalarResult] : r.value; const l = L(r.label), n = f(v); return { v, label: l.endsWith(n) || /\d\s*%?$/.test(l) ? l : l + ' ' + n }; });
      if (c.type === 'bars') { const v = res.cols[c.table][c.value].map(n0); return KV.hbars(W, rows.map((_, i) => ({ label: lab(i), v: v[i], c: v[i] < 0 ? 'red' : 'ok', row: [c.table, i] })).filter((r) => r.label && r.label !== 'undefined'), { fmt: f, refs: rf() }); }
      if (c.type === 'pareto' || c.type === 'rpnPareto') { const v = rows.map((r, i) => (c.type === 'pareto' ? n0(r[c.value]) : n0(res.cols[c.table][c.value][i]))), o = v.map((_, i) => i).sort((a, b) => v[b] - v[a]), tot = v.reduce((a, b) => a + b, 0) || 1; let acc = 0; return KV.vbars(W, o.map(lab), [{ name: '', c: 'ok', values: o.map((i) => v[i]) }], { fmt: (x) => show(x, 'int'), cum: o.map((i) => (acc += v[i] / tot)), cumLabel: lang === 'en' ? 'cumulative (right scale 0-100%)' : 'acumulado (escala 0-100 %)', rows: (i) => [c.table, o[i]] }); }
      if (c.type === 'multi') { const get = (s, i) => { const x = s.calc ? res.cols[c.table][s.key][i] : n0(rows[i][s.key]); return Number.isFinite(x) ? x : 0; }, S = c.series.map((s, k) => ({ name: L(s.label), c: P[k % 4], values: rows.map((_, i) => get(s, i)) })), col = c.colorBy ? (i) => X.tone(res.cols[c.table][c.colorBy][i]) : null;
        if (c.series.length === 1 || rows.length > 9) { if (c.series.length === 2) return KHero.dumbbell(W, rows.map((_, i) => ({ label: lab(i), a: S[0].values[i], b: S[1].values[i], row: [c.table, i] })), { fmt: f, a: S[0].name, b: S[1].name, refs: rf() }); if (c.series.length === 1) return KV.hbars(W, rows.map((_, i) => ({ i, label: lab(i), v: S[0].values[i], c: col ? col(i) : S[0].values[i] < 0 ? 'red' : 'ok', mark: c.marks ? get(c.marks, i) : undefined, row: [c.table, i] })).filter((r) => r.label && r.label !== 'undefined' && (!c.series[0].calc || Number.isFinite(res.cols[c.table][c.series[0].key][r.i]))), { fmt: f, refs: rf() }); }
        return KV.vbars(W, rows.map((_, i) => lab(i)), S, { fmt: f, refs: rf(), marks: c.marks ? { name: L(c.marks.label), values: rows.map((_, i) => get(c.marks, i)) } : null, color: col, rows: (i) => [c.table, i] }); }
      if (c.type === 'control') { const col = (k) => res.cols[c.table][k]; return KHero.control(W, rows.map((r) => r[c.label]), col(c.value), c.limits.map((l) => ({ name: L(l.label), v: col(l.key)[0], kind: l.kind })), f, { table: c.table, lang }); }
      if (c.type === 'scatter') return KHero.bubbles(W, X); if (c.type === 'cumul') return KHero.cash(W, X); return null;
    }

    /* ---- page ---- */
    document.getElementById('app').remove();
    const hintP = KTable.hint(), h2c = el('h2'), h2t = el('h2'), why = el('details', { class: 'why' }), foot = el('p', { class: 'foot' });
    paper.append(el('section', { class: 'sec' }, h2c, chartsBox), el('section', { class: 'sec' }, h2t, hintP, tabs, panes), el('section', { class: 'sec' }, why, foot));
    function words() { h2c.textContent = lang === 'en' ? 'Charts' : 'Gráficos'; h2t.textContent = lang === 'en' ? 'Data' : 'Datos'; hintP.lastChild.textContent = KTable.txt(lang); why.replaceChildren(el('summary', {}, lang === 'en' ? 'Method and limits' : 'Método y límites'), el('p', {}, L(ui.intro))); foot.textContent = (lang === 'en' ? 'Fictitious, illustrative example data: replace it with real data. Processed only in this browser. Derived from sheet ' : 'Datos de ejemplo ficticios e ilustrativos: sustitúyelos por datos reales. Se procesan solo en este navegador. Derivado de la hoja ') + ui.sheet + (lang === 'en' ? ' of the kit (version 2.1).' : ' del kit (versión 2.1).');
      charts.length = 0; const show2 = ui.charts.filter((c, i) => !(H.hides || []).includes(i)); h2c.parentNode.hidden = !show2.length; chartsBox.replaceChildren(...show2.map((c) => { const b = el('div', { class: 'stage' }), d = el('div', {}, el('h3', { class: 'ct' }, L(c.title)), b); charts.push(KV.stage(b, { build: (w) => chartScene(c, w), label: () => L(c.title), pick: (r) => { pick(r); document.getElementById('top').scrollIntoView(); } })); return d; })); drawTables(); }
    sh = KShell.create({ meta, adapter, onlang: (l) => { lang = l; words(); drawSide(); refresh(); }, pick, build: (w, dark) => (H.build ? H.build(w, X, dark) : chartScene(ui.charts[0], w)) });
    lang = sh.lang; document.body.append(paper); words(); drawSide(); sh.start().then(() => charts.forEach((c) => c.update()));
    KTable.dock(paper, sh, (i) => i.dispatchEvent(new Event('input', { bubbles: true })));
    KTable.paste(paper, sh, (t) => { if (!t.dataset.edit) return false; grow(t.dataset.edit); const r = state.tables[t.dataset.edit], i = r.length - 1, tt = tableOf(t.dataset.edit); res = model.compute(state); t.tBodies[0].append(el('tr', { 'data-r': tt.id + '.' + i }, tt.columns.map((c) => cell(tt, c, r[i], i)))); return true; }, () => { res = model.compute(state); drawTables(); drawSide(); refresh(); });
    const api = { sh, adapter, meta, model, get state() { return state; }, set state(s) { adapter.load(s); } }; root.KIT = api; return api;
  }
  // print: show the whole text of every field, not only what fits its box
  addEventListener('beforeprint', () => { document.querySelectorAll('td input,td select').forEach((i) => { const s = el('span', { class: 'pv' }, i.tagName === 'SELECT' ? (i.options[i.selectedIndex] || {}).textContent || '' : i.value); i.style.display = 'none'; i.before(s); }); });
  addEventListener('afterprint', () => { document.querySelectorAll('span.pv').forEach((s) => { s.nextSibling.style.display = ''; s.remove(); }); });
  root.HPBase = { mount };
})(typeof self !== 'undefined' ? self : this);
