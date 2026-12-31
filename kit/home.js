/* kit/home.js: the front page. OEE minute by minute, hourly cost and search. Same formulas as ops_toolkit.py and docs/formulas.md. */
(function () {
  'use strict';
  const $ = (i) => document.getElementById(i), X = KIT_INDEX, key = 'opskit.lang';
  let lang = null; try { lang = JSON.parse(localStorage.getItem(key)); } catch (e) { /* storage blocked */ }
  if (lang !== 'es' && lang !== 'en') lang = (navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es';
  const L = (es, en) => (lang === 'en' ? en : es), num = (x, d) => new Intl.NumberFormat(L('es-ES', 'en-GB'), { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0, useGrouping: 'always' }).format(x);
  const pct = (x) => num(x * 100, 1) + L(' %', '%'), eur = (x) => (lang === 'en' ? '€' + num(x, 2) : num(x, 2) + ' €');
  const el = (tag, at, ...kids) => { const e = document.createElement(tag); Object.entries(at || {}).forEach(([k, v]) => e.setAttribute(k, v)); e.append(...kids); return e; };

  /* id, ES, EN, start, min, max, step */
  const OEE = [['o_s', 'Turno (min)', 'Shift (min)', 480, 60, 720, 10], ['o_p', 'Paradas planificadas (min)', 'Planned stops (min)', 30, 0, 180, 5], ['o_u', 'Averías y otras paradas (min)', 'Breakdowns and other stops (min)', 45, 0, 300, 5], ['o_r', 'Velocidad ideal (piezas/min)', 'Ideal rate (parts/min)', 8, 0.5, 30, 0.5], ['o_t', 'Piezas hechas', 'Parts made', 3000, 0, 8000, 10], ['o_d', 'Piezas malas', 'Bad parts', 60, 0, 1000, 5]];
  const COST = [['c_cost', 'Costes al mes (€)', 'Monthly costs (€)', 14000, 0, 100000, 500], ['c_pp', 'Personas', 'People', 1, 1, 50, 1], ['c_hw', 'Horas por persona a la semana', 'Hours per person per week', 40, 1, 60, 1], ['c_ps', 'Parte productiva (%)', 'Productive share (%)', 65, 5, 100, 1], ['c_m', 'Margen (%)', 'Margin (%)', 15, 0, 100, 1], ['c_r', 'Tu tarifa actual (€/h, opcional)', 'Your current rate (€/h, optional)', 110, 0, 400, 1]];
  const PRE = [['Ejemplo', 'Example', [480, 30, 45, 8, 3000, 60]], ['Muchas averías', 'Many breakdowns', [480, 30, 150, 8, 2250, 45]], ['Va lenta', 'Running slow', [480, 30, 20, 8, 2300, 40]], ['Muchas malas', 'Many bad parts', [480, 30, 25, 8, 3200, 640]]];
  const KIND = [['good', 'var(--v-ok)', 'dan piezas buenas', 'make good parts'], ['bad', 'var(--v-red)', 'dan piezas malas', 'make bad parts'], ['slow', 'var(--v-amber)', 'se pierden por ir lento', 'lost to running slow'], ['stop', 'var(--v-grey)', 'parada sin planificar', 'stopped, not planned'], ['plan', 'var(--g2)', 'parada planificada', 'planned stop']];
  const NEXT = {
    bad: ['Lo que más se lleva son las piezas malas. Sigue por aquí:', 'Bad parts take the most. Go on with:', ['X07_Calidad_en_coste', 'X36_Pareto']],
    slow: ['Lo que más se lleva es ir lento. Sigue por aquí:', 'Running slow takes the most. Go on with:', ['B01_OEE_Perdidas', 'X46_Takt_equilibrado']],
    stop: ['Lo que más se lleva son las averías y paradas. Sigue por aquí:', 'Breakdowns and stops take the most. Go on with:', ['X03_Fiabilidad_Mantenimiento', 'X36_Pareto']],
    none: ['Este turno no pierde nada fuera de lo planificado. Compara tus líneas:', 'This shift loses nothing beyond the plan. Compare your lines:', ['B01_OEE_Perdidas']],
  };
  const val = (id) => parseFloat($(id).value);

  function knobs(box, defs, run) {
    defs.forEach(([id, , , v, min, max, step]) => {
      const n = el('input', { id, type: 'number', inputmode: 'decimal', step: 'any', min: 0, value: v }), r = el('input', { type: 'range', min, max, step, value: v, 'data-for': id }), l = el('label', { class: 'kl', for: id });
      n.addEventListener('input', () => { r.value = n.value; run(); }); r.addEventListener('input', () => { n.value = r.value; run(); });
      box.append(el('div', { class: 'knob' }, l, n, r));
    });
  }
  const fill = (defs) => defs.forEach(([id, es, en]) => { const n = $(id), r = document.querySelector('[data-for=' + id + ']'); n.previousSibling.textContent = L(es, en); r.setAttribute('aria-label', L(es, en)); r.style.setProperty('--p', Math.min(100, Math.max(0, ((r.value - r.min) / (r.max - r.min)) * 100)) + '%'); });

  /* ---- OEE ---- */
  function oee() {
    const s = val('o_s'), p = val('o_p'), u = val('o_u'), rate = val('o_r'), t = val('o_t'), d = val('o_d'), plan = s - p, run = plan - u;
    const av = run / plan, pe = t / (run * rate), qu = (t - d) / t;
    if (![s, p, u, rate, t, d].every((x) => isFinite(x) && x >= 0) || plan <= 0 || run <= 0 || rate <= 0 || t <= 0 || d > t || s > 1440) return null;
    const ideal = Math.min(run, t / rate);
    return { s, av, pe, qu, oee: av * pe * qu, m: { good: ideal * qu, bad: ideal * (1 - qu), slow: run - ideal, stop: u, plan: p } };
  }
  /* whole minutes that still add up to the shift */
  function whole(m, total) {
    const ks = KIND.map((k) => k[0]), out = {}; let left = Math.round(total); ks.forEach((k) => { out[k] = Math.floor(m[k] + 1e-9); left -= out[k]; });
    ks.slice().sort((a, b) => (m[b] - Math.floor(m[b] + 1e-9)) - (m[a] - Math.floor(m[a] + 1e-9))).slice(0, Math.max(0, left)).forEach((k) => { out[k]++; }); return out;
  }
  let shape = '';
  function squares(w) {
    const n = KIND.reduce((a, k) => a + w[k[0]], 0), rows = $('mins').clientWidth < 520 ? 16 : 12, cols = Math.ceil(n / rows), id = n + 'x' + rows, box = $('mins');
    if (id !== shape) { let g = ''; for (let i = 0; i < n; i++) g += '<rect x="' + Math.floor(i / rows) * 10 + '" y="' + (i % rows) * 10 + '" width="8.4" height="8.4" rx="1.4"/>'; box.innerHTML = '<svg viewBox="0 0 ' + (cols * 10 - 1.6) + ' ' + (rows * 10 - 1.6) + '" aria-hidden="true">' + g + '</svg>'; shape = id; }
    let i = 0; const r = box.firstChild.children; KIND.forEach(([k, c]) => { for (let j = 0; j < w[k]; j++) r[i++].style.fill = c; });
  }
  function paintOee() {
    fill(OEE); const o = oee(), now = OEE.map((d) => val(d[0])).join();
    [...$('o_pre').children].forEach((b, i) => { b.textContent = PRE[i][lang === 'en' ? 1 : 0]; b.setAttribute('aria-pressed', String(PRE[i][2].join() === now)); });
    $('o_lost').hidden = $('o_next').hidden = $('mins').hidden = !o;
    if (!o) { $('o_say').textContent = L('Con estos datos no sale: revisa las paradas y las piezas.', 'These numbers do not add up: check the stops and the parts.'); $('o_oee').textContent = '–'; $('o_note').textContent = ''; return; }
    const w = whole(o.m, o.s); squares(w);
    $('o_say').textContent = L('De ' + num(o.s) + ' minutos, ' + num(w.good) + ' acaban en piezas buenas', 'Out of ' + num(o.s) + ' minutes, ' + num(w.good) + ' end up as good parts'); $('o_oee').textContent = pct(o.oee);
    $('mins').setAttribute('aria-label', KIND.map((k) => w[k[0]] + ' min ' + L(k[2], k[3])).join(', '));
    $('o_lost').replaceChildren(...KIND.map((k) => el('li', { style: '--c:' + k[1] }, el('b', {}, num(w[k[0]]) + ' min'), L(k[2], k[3]))));
    $('o_note').textContent = o.pe > 1 ? L('Has hecho más piezas de las que permite la velocidad ideal: revisa la velocidad o el recuento.', 'You made more parts than the ideal rate allows: check the rate or the count.') : '';
    const top = ['stop', 'slow', 'bad'].sort((a, b) => o.m[b] - o.m[a])[0], n = NEXT[o.m[top] > 0.5 ? top : 'none'];
    $('o_next').replaceChildren(el('p', {}, L(n[0], n[1])), ...n[2].map((f) => el('a', { href: 'pack/' + f + '.html' }, X.tools.find((q) => q.file === f).t[lang])));
  }

  /* ---- hourly cost ---- */
  function cost() {
    const h = ((val('c_hw') * 52) / 12) * (val('c_ps') / 100) * val('c_pp'), c = val('c_cost') / h, m = c * (1 + val('c_m') / 100), r = val('c_r');
    return isFinite(c) && isFinite(m) && h > 0 && c > 0 && m >= c ? { h, paid: ((val('c_hw') * 52) / 12) * val('c_pp'), c, m, r: isFinite(r) && r > 0 ? r : null } : null;
  }
  function paintCost() {
    fill(COST); const o = cost(), box = $('ruler'), plate = $('c_plate'); box.hidden = plate.hidden = !o;
    if (!o) { $('c_say').textContent = L('Revisa los datos: con estos no sale un coste.', 'Check the inputs: these do not give a cost.'); return; }
    const gap = o.r === null ? 0 : o.r - o.c;
    $('c_say').textContent = o.r === null ? L('Cada hora productiva te cuesta ' + eur(o.c), 'Each productive hour costs you ' + eur(o.c)) : o.r < o.c ? L('Pierdes ' + eur(-gap) + ' en cada hora que vendes', 'You lose ' + eur(-gap) + ' on every hour you sell') : o.r < o.m ? L('Cubres el coste, pero no llegas a tu margen', 'You cover the cost, but not your margin') : L('Tu tarifa cubre el coste y el margen', 'Your rate covers cost and margin');
    const W = Math.max(280, box.clientWidth), max = Math.max(o.m, o.r || 0) * 1.25, x = (v) => (v / max) * W, y = 84, H = 46, f = (v) => v.toFixed(1), narrow = W < 520;
    const zone = (a, b, c) => '<rect x="' + f(x(a)) + '" y="' + y + '" width="' + f(Math.max(0, x(b) - x(a))) + '" height="' + H + '" fill="' + c + '"/>';
    const anchor = (v) => (x(v) < 74 ? 'start' : x(v) > W - 74 ? 'end' : 'middle');
    const tag = (v, name, yy, up, side) => '<line x1="' + f(x(v)) + '" x2="' + f(x(v)) + '" y1="' + (up ? yy + 26 : y) + '" y2="' + (up ? y + H : yy - 18) + '" stroke="#fff" stroke-width="' + (up ? 4 : 2) + '"/><text x="' + f(x(v) + (side ? 8 : 0)) + '" y="' + yy + '" text-anchor="' + (side || anchor(v)) + '" fill="var(--gt)" font-size="15">' + name + '</text><text x="' + f(x(v) + (side ? 8 : 0)) + '" y="' + (yy + 21) + '" text-anchor="' + (side || anchor(v)) + '" fill="#fff" font-size="20" font-weight="600">' + eur(v) + '</text>';
    /* cost and minimum rate go on different lines when their labels would touch */
    const low = x(o.m) - x(o.c) < 170 ? 208 : 156;
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + (low + 32) + '" aria-hidden="true">' + zone(0, o.c, 'var(--v-red)') + zone(o.c, o.m, 'var(--v-amber)') + zone(o.m, max, 'var(--v-ok)') + (o.r === null ? '' : tag(o.r, L('Tu tarifa', 'Your rate'), 28, true)) + tag(o.c, L('Coste', 'Cost'), 156, false, x(o.m) - x(o.c) < 56 ? 'end' : '') + tag(o.m, L(narrow ? 'Con margen' : 'Tarifa mínima con margen', narrow ? 'With margin' : 'Minimum rate with margin'), low) + '</svg>';
    box.setAttribute('aria-label', L('Coste ', 'Cost ') + eur(o.c) + L(', tarifa mínima ', ', minimum rate ') + eur(o.m) + (o.r === null ? '' : L(', tu tarifa ', ', your rate ') + eur(o.r)));
    plate.replaceChildren(...[[L('Horas pagadas al mes', 'Paid hours per month'), num(o.paid, 1)], [L('Horas productivas al mes', 'Productive hours per month'), num(o.h, 1)], [L('Coste por hora productiva', 'Cost per productive hour'), eur(o.c)], [L('Tarifa mínima con margen', 'Minimum rate with margin'), eur(o.m)]].map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b))));
  }

  /* ---- search ---- */
  const find = KSearch(X.tools), all = () => 'pack/00_Indice.html#q=' + encodeURIComponent($('q').value.trim());
  function hits() {
    const [ws, hit] = find($('q').value), box = $('hits'); box.hidden = !ws.length; if (!ws.length) return;
    box.replaceChildren(...(hit.length ? hit.slice(0, 5).map((t) => el('a', { href: 'pack/' + t.file + '.html' }, el('b', {}, t.t[lang]), t.q[lang])) : [el('p', {}, L('Nada con esas palabras. Prueba con el problema («cola», «averías») o con el método («Weibull»).', 'Nothing with those words. Try the problem (“queue”, “breakdowns”) or the method (“Weibull”).'))]), ...(hit.length > 5 ? [el('a', { class: 'all', href: all() }, L('Ver las ' + hit.length, 'See all ' + hit.length))] : []));
  }
  $('q').addEventListener('input', hits); $('q').addEventListener('focus', hits);
  $('q').addEventListener('keydown', (e) => { if (e.key === 'Enter' && find($('q').value)[1].length) location.href = all(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('hits').hidden = true; });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.finder')) $('hits').hidden = true; });
  document.querySelector('.finder').addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('.finder')) $('hits').hidden = true; });

  function words() {
    document.documentElement.lang = lang; document.querySelectorAll('[data-es]').forEach((e) => { e.textContent = e.dataset[lang]; });
    $('lang').textContent = L('EN', 'ES'); $('lang').setAttribute('aria-label', L('English', 'Español')); $('q').placeholder = L('Averías, stock, colas, Cpk…', 'Breakdowns, stock, queues, Cpk…');
    document.title = 'ops-toolkit · ' + L('91 calculadoras para tu fábrica', '91 calculators for your factory'); paintOee(); paintCost(); $('hits').hidden = true;
  }
  knobs($('o_in'), OEE, paintOee); knobs($('c_in'), COST, paintCost);
  PRE.forEach((p) => { const b = el('button', { type: 'button' }); b.onclick = () => { OEE.forEach((d, i) => { $(d[0]).value = p[2][i]; document.querySelector('[data-for=' + d[0] + ']').value = p[2][i]; }); paintOee(); }; $('o_pre').append(b); });
  $('lang').onclick = () => { lang = L('en', 'es'); try { localStorage.setItem(key, JSON.stringify(lang)); } catch (e) { /* storage blocked */ } words(); };
  let wide = 0; new ResizeObserver(() => { const w = $('oee').clientWidth; if (w !== wide) { wide = w; paintOee(); paintCost(); } }).observe($('oee'));
  words(); document.documentElement.classList.add('ready');
})();
