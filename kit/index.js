(function () {
  'use strict';
  const { store, el } = KShell, X = KIT_INDEX, $ = (i) => document.getElementById(i), wall = $('wall'), none = $('none'), all = $('all');
  let lang = store.get('lang', null) || ((navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es'), fam = '', route = -1;
  const tile = {}; all.querySelectorAll('.tile').forEach((t) => { tile[t.dataset.c] = t; }); const find = KSearch(X.tools);
  function paint() {
    const [ws, hit] = find($('q').value), out = [];
    Object.values(tile).forEach((t) => { const s = t.querySelector('.step'); if (s) s.remove(); });
    if (ws.length) { if (hit.length) out.push([hit.length + (lang === 'en' ? (hit.length === 1 ? ' tool' : ' tools') : hit.length === 1 ? ' herramienta' : ' herramientas'), hit]); }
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
  // links from the home page: #q=words, #f=family, #r=route number
  function fromHash() { const h = new URLSearchParams(location.hash.slice(1)), r = parseInt(h.get('r'), 10); if (![...h.keys()].some((k) => 'qfr'.includes(k))) return; $('q').value = h.get('q') || ''; fam = X.groups.some((g) => g[0] === h.get('f')) ? h.get('f') : ''; route = X.routes[r] ? r : -1; paint(); if (fam || route >= 0 || $('q').value) wall.scrollIntoView({ behavior: 'instant' }); }
  addEventListener('hashchange', fromHash);
  words(); KShell.applyBrand(); document.documentElement.classList.add('ready'); fromHash();
})();
