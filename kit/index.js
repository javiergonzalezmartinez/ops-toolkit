(function () {
  'use strict';
  const { store, el } = KShell, X = KIT_INDEX, $ = (i) => document.getElementById(i), wall = $('wall'), none = $('none'), all = $('all');
  let lang = store.get('lang', null) || ((navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es'), fam = '', route = -1;
  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), tile = {}; all.querySelectorAll('.tile').forEach((t) => { tile[t.dataset.c] = t; });
  // everyday words for the same thing
  const SYN = { averia: 'mtbf fiabilidad mantenimiento paradas', averias: 'mtbf fiabilidad mantenimiento weibull criticidad', cuello: 'capacidad restriccion', botella: 'capacidad restriccion', existencias: 'stock inventario', almacen: 'inventario stock kanban', cambio: 'smed adkar epei', formato: 'smed epei', defectos: 'dpmo fpy proporcion pareto cartas', desperdicio: 'circularidad copq pareto', estable: 'spc carta control', capaz: 'cpk spc', personal: 'competencias takt', personas: 'competencias adkar', luz: 'energia', gas: 'energia', dinero: 'negocio tco equilibrio', rentable: 'negocio equilibrio', software: 'mes tco rfp', validar: 'gxp rtm', auditoria: 'alcoa auditoria capa', espera: 'cola kingman vsm', experimento: 'doe', proveedor: 'proveedores rfp resiliencia', riesgo: 'raid pfmea amfe ehs' };
  const hay = {}; X.tools.forEach((t) => { hay[t.code] = plain([t.code, t.t.es, t.t.en, t.q.es, t.q.en, t.s].join(' ')); });
  const score = (t, ws, any) => { let s = 0; for (const w of ws) { const h = hay[t.code], title = plain(t.t.es + ' ' + t.t.en + ' ' + t.code); let v = title.includes(w) ? 3 : new RegExp('\\b' + w.replace(/[^\w/]/g, '.')).test(h) ? 2 : h.includes(w) ? 1 : 0; if (!v && SYN[w] && SYN[w].split(' ').some((x) => h.includes(x))) v = 1; if (!v && !any) return 0; s += v; } return s; };
  function paint() {
    const ws = plain($('q').value).split(/\s+/).filter((w) => w.length > 1 && !/^(el|la|los|las|de|del|un|una|que|en|mi|the|of|my|to)$/.test(w)), out = [];
    Object.values(tile).forEach((t) => { const s = t.querySelector('.step'); if (s) s.remove(); });
    if (ws.length) { const find = (any) => X.tools.map((t) => [score(t, ws, any), t]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => x[1]); let hit = find(false); if (!hit.length && ws.length > 1) hit = find(true).slice(0, 12); if (hit.length) out.push([hit.length + (lang === 'en' ? (hit.length === 1 ? ' tool' : ' tools') : hit.length === 1 ? ' herramienta' : ' herramientas'), hit]); }
    else if (route >= 0) { const r = X.routes[route]; out.push([r[lang === 'en' ? 1 : 0], r[2].map((f, i) => { const t = X.tools.find((q) => q.file === f); tile[t.code].querySelector('.th').append(el('span', { class: 'step' }, i + 1)); return t; })]); }
    else X.groups.filter((g) => !fam || g[0] === fam).forEach((g) => out.push([g[lang === 'en' ? 2 : 1], X.tools.filter((t) => t.g === g[0])]));
    none.hidden = out.length > 0; wall.replaceChildren(...out.flatMap(([h, ts]) => [el('h2', {}, h), el('div', { class: 'tiles' }, ts.map((t) => tile[t.code]))]), none, wall.lastElementChild);
    [...$('fams').children].forEach((b) => b.setAttribute('aria-pressed', String(!ws.length && route < 0 && b.dataset.g === fam)));[...$('routes').children].forEach((b, i) => b.setAttribute('aria-pressed', String(!ws.length && i === route)));
  }
  function words() {
    document.documentElement.lang = lang; document.querySelectorAll('[data-es]').forEach((e) => { e.textContent = e.dataset[lang]; }); $('lang').textContent = lang === 'es' ? 'EN' : 'ES'; $('q').placeholder = lang === 'en' ? 'What do you want to solve? Breakdowns, stock, OEE, Cpk…' : '¿Qué quieres resolver? Averías, stock, OEE, Cpk…'; document.title = document.querySelector('h1').textContent;
    X.tools.forEach((t) => { const n = tile[t.code]; n.querySelector('b').textContent = t.t[lang]; n.querySelector('.tq').textContent = t.q[lang]; const c = store.get('cases.' + t.code, []).length, e = n.querySelector('em'); if (e) e.remove(); if (c) n.append(el('em', {}, c + (lang === 'en' ? (c === 1 ? ' case' : ' cases') : c === 1 ? ' caso' : ' casos'))); });
    $('fams').replaceChildren(...[['', 'Todas', 'All']].concat(X.groups).map((g) => { const b = el('button', { type: 'button', onclick: () => { fam = g[0]; route = -1; $('q').value = ''; paint(); } }, g[lang === 'en' ? 2 : 1]); b.dataset.g = g[0]; return b; }));
    $('routes').replaceChildren(...X.routes.map((r, i) => el('button', { type: 'button', onclick: () => { route = route === i ? -1 : i; fam = ''; $('q').value = ''; paint(); if (route >= 0) wall.scrollIntoView({ behavior: 'smooth' }); } }, r[lang === 'en' ? 1 : 0], el('i', {}, r[2].map((f) => el('span', {}, f.slice(0, 3)))))));
    paint();
  }
  $('q').addEventListener('input', paint); $('lang').onclick = () => { lang = lang === 'es' ? 'en' : 'es'; store.set('lang', lang); words(); }; $('brand').onclick = KShell.brandDlg; addEventListener('pageshow', (e) => { if (e.persisted) { KShell.applyBrand(); words(); } });
  words(); KShell.applyBrand(); document.documentElement.classList.add('ready');
})();
