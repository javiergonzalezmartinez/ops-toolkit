/* kit/plant-page.js: draws planta.html from the plant in the link. */
(function () {
  'use strict';
  const $ = (i) => document.getElementById(i), key = 'opskit.lang'; let lang = null, plant = null, mine = false, turn = 0;
  try { lang = JSON.parse(localStorage.getItem(key)); } catch (e) { /* storage blocked */ }
  if (lang !== 'es' && lang !== 'en') lang = (navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es';
  const L = (es, en) => (lang === 'en' ? en : es), num = (x) => new Intl.NumberFormat(L('es-ES', 'en-GB'), { maximumFractionDigits: x < 10 ? 1 : 0, useGrouping: 'always' }).format(x), pct = (x) => num(Math.round(x * 100)) + L(' %', '%');
  const el = (tag, at, ...kids) => { const e = document.createElement(tag); Object.entries(at || {}).forEach(([k, v]) => e.setAttribute(k, v)); e.append(...kids); return e; };
  async function paint() {
    const me = ++turn; document.documentElement.lang = lang; document.querySelectorAll('[data-es]').forEach((e) => { e.textContent = e.dataset[lang]; }); $('lang').textContent = L('EN', 'ES'); $('lang').setAttribute('aria-label', L('English', 'Español'));
    document.title = 'ops-toolkit · ' + L('Tu planta en las calculadoras', 'Your plant in the calculators'); $('with').hidden = $('fill').hidden = !plant; $('without').hidden = !!plant; if (!plant) return;
    const t = plant.top; $('p_say').textContent = t.people ? L(t.load >= 1 ? 'No hay gente para tanto trabajo' : 'La gente marca el ritmo de tu planta', t.load >= 1 ? 'There are not enough people for the work' : 'People set the pace of your plant') : t.load >= 1 ? L('«' + t.n + '» no da abasto', '“' + t.n + '” cannot keep up') : L('«' + t.n + '» marca el ritmo de tu planta', '“' + t.n + '” sets the pace of your plant');
    $('p_sub').textContent = (mine ? '' : L('Planta inventada. ', 'Invented plant. ')) + L(num(plant.lots) + ' lotes por semana y ' + num(plant.lead) + ' días de plazo medio. Cada barra es la parte de sus horas abiertas que ocupa cada paso, con los cambios de producto.', num(plant.lots) + ' lots a week and a mean lead time of ' + num(plant.lead) + ' days. Each bar is the share of its open hours that a step uses, changeovers included.');
    const top = Math.max(1, t.load); $('p_bars').replaceChildren(...plant.S.concat(plant.W).map((s) => el('li', s === t ? { class: 'top' } : {}, el('span', {}, s.n + (s.people ? L(' (' + num(s.m) + ' personas, en ' + s.steps + ' pasos)', ' (' + num(s.m) + ' people, at ' + s.steps + ' steps)') : '')), el('b', {}, pct(s.load)), el('i', { style: '--w:' + (100 * s.load / top).toFixed(1) + '%' }))));
    const list = PLANT.tools(plant, L, pct, num), links = await Promise.all(list.map((x) => PLANT.pack({ c: x.file.split('_')[0], n: mine ? L('Mi planta', 'My plant') : L('Planta inventada', 'Invented plant'), s: x.s, l: lang }))); if (me !== turn) return;
    $('p_tools').replaceChildren(...list.map((x, i) => { const k = KIT_INDEX.tools.find((q) => q.file === x.file); return el('li', {}, el('h3', {}, k.t[lang]), el('p', {}, x.a), el('a', { class: 'go', href: 'pack/' + x.file + '.html#c=' + links[i], 'aria-label': L('Abrir con mis datos: ', 'Open with my data: ') + k.t[lang] }, L('Abrir con estos datos', 'Open with this data'))); }));
  }
  async function open() {
    const m = location.hash.match(/^#planta=([zj][\w-]+)$/); $('p_bad').hidden = true; if (!m) return paint();
    try { if (m[1].length > 2e5) throw 0; const p = PLANT.read(await PLANT.unpack(m[1])); if (!p) throw 0; plant = p; mine = true; } catch (e) { plant = null; $('p_bad').hidden = false; } paint();
  }
  $('lang').onclick = () => { lang = L('en', 'es'); try { localStorage.setItem(key, JSON.stringify(lang)); } catch (e) { /* storage blocked */ } paint(); };
  $('p_ex').onclick = () => { plant = PLANT.read(PLANT.EXAMPLE); mine = false; $('p_bad').hidden = true; paint(); scrollTo(0, 0); };
  addEventListener('hashchange', open); open(); document.documentElement.classList.add('ready');
})();
