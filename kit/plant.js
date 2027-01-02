/* kit/plant.js: the plant that line-sim takes from a production log, spread over the calculators. The unit is the lot. */
const PLANT = (function () {
  'use strict';
  const n = (x, d) => { x = +x; return isFinite(x) ? x : d || 0; }, r = (x) => +(+x).toPrecision(3), txt = (x) => String(x == null ? '' : x).replace(/[<>&"'`\n\r]/g, ' ').trim().slice(0, 60);
  const un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
  async function unpack(s) { const u = un64(s.slice(1)); return JSON.parse(new TextDecoder().decode(s[0] === 'z' ? await pipe(u, new DecompressionStream('deflate-raw')) : u)); }
  /* same format as the share link of every calculator (kit/shell.js) */
  async function pack(o) { const u = new TextEncoder().encode(JSON.stringify(o)), b = (v) => { let s = ''; v.forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }; return typeof CompressionStream === 'function' ? 'z' + b(await pipe(u, new CompressionStream('deflate-raw'))) : 'j' + b(u); }

  /* x: the passport of line-sim (plantsim/view3d/share.js). Gives the work of every step or null when it is not a plant. */
  function read(x) {
    if (!x || x.v !== 1 || !Array.isArray(x.s) || !Array.isArray(x.p) || !(n(x.t) > 0)) return null;
    const P = x.p.slice(0, 40).map((p) => ({ n: txt(p[0]) || '?', t: Math.max(0, n(p[1])) })), all = P.reduce((a, p) => a + p.t, 0) || 1, lots = n(x.t);
    /* how often the next lot is another product: every b lots when they come in groups, by their shares when they do not */
    const change = P.length < 2 ? 0 : n(x.b, 1) > 1 ? 1 / n(x.b) : 1 - P.reduce((a, p) => a + (p.t / all) ** 2, 0), S = []; let rest = 0;
    for (const s of x.s.slice(0, 60)) {
      if (s.k !== 'p') { if (s.k === 'w') rest += n(s.h); continue; }
      const m = Math.max(1, Math.round(n(s.m, 1))), open = Math.min(168, Math.max(1, n(s.o, 168))), h = Math.max(1e-6, n(s.h) * Math.max(1, n(s.x, 1))), set = n(s.c) * change, load = lots * (h + set) / (m * open);
      S.push({ n: txt(s.n) || '?', m, open, h, set, c: n(s.c), g: n(s.g), cv: n(s.cv), z: s.z, load, wait: n(s.q), rest }); rest = 0;
    }
    /* people who take turns at several steps are one more resource, and often the real limit */
    const W = (Array.isArray(x.w) ? x.w : []).slice(0, 12).map((w, i) => { const mine = S.filter((s) => s.z === i), m = Math.max(0.1, n(w[1], 1)), open = Math.min(168, Math.max(1, n(w[2], 168))), work = mine.reduce((a, s) => a + (s.h + s.set) * (s.g || 1), 0); return { n: txt(w[0]) || '?', m, open, h: work, set: 0, cv: 0.3, people: true, steps: mine.length, load: lots * work / (m * open) }; }).filter((w) => w.steps > 1);
    return S.length ? { name: txt(x.n), lots, lead: n(x.l), ca: n(x.a, 1), P, S, W, top: S.concat(W).reduce((a, s) => (s.load > a.load ? s : a)) } : null;
  }

  /* file, state of the page, and what it answers here. L picks the language, pct and num write numbers. */
  function tools(p, L, pct, num) {
    const day = p.lots / 7, top = p.top, out = [], eff = (s) => s.h / (s.h + s.set), add = (file, s, es, en) => out.push({ file, s, a: L(es, en) });
    add('B03_Capacidad', { scalars: { nearThreshold: 0.85 }, tables: { resources: p.S.concat(p.W).map((s) => ({ name: s.n, hours: r(s.open * s.m), oee: r(eff(s)), cycle: r(s.h * 3600), demand: r(p.lots), action: '' })) } },
      '«' + top.n + '» es lo más cargado: ' + pct(top.load) + ' de sus horas.', '“' + top.n + '” is the busiest: ' + pct(top.load) + ' of its hours.');
    const idle = p.S.reduce((a, s) => a + s.wait + s.rest, 0), slow = p.S.reduce((a, s) => (s.wait + s.rest > a.wait + a.rest ? s : a));
    add('B02_VSM', { scalars: { demand: r(day), hours: 24 }, tables: { processes: p.S.map((s) => ({ name: s.n, tc: r(s.h * 3600 / s.m), co: r(s.c * 60), avail: r(eff(s) * s.open / 168), operators: r(s.g * s.m), stock: r((s.wait + s.rest) * p.lots / 168), waste: '' })) } },
      'Un lote pasa ' + num(idle) + ' horas esperando. Donde más, antes de «' + slow.n + '».', 'A lot spends ' + num(idle) + ' hours waiting, most of them before “' + slow.n + '”.');
    /* a step with several machines goes in as one machine that is as fast as all of them */
    const K = p.S.concat(p.W).sort((a, b) => b.load - a.load).slice(0, 8);
    add('X21_Kingman', { r: [K.length], v: ['0'].concat(...K.map((s) => [s.n, String(r(p.lots / s.open)), String(r((s.h + s.set) * 60 / s.m)), String(r(p.ca)), String(r(s.cv))])) },
      top.load >= 1 ? '«' + top.n + '» no da abasto: su cola crece sin parar.' : 'Mira cuánto baja la cola de «' + top.n + '» si le quitas carga o variación.', top.load >= 1 ? '“' + top.n + '” cannot keep up: its queue never stops growing.' : 'See how much the queue at “' + top.n + '” shrinks with less load or less variation.');
    add('X09_Colas', { r: [], v: [r(p.lots / top.open), r((top.h + top.set) * 60), r((top.h + top.set) * 60), Math.min(20, Math.max(Math.ceil(top.m) + 3, Math.ceil(top.load * top.m) + 2))].map(String) },
      top.people ? 'Cuánta gente hace falta en «' + top.n + '». Hoy son ' + num(top.m) + '.' : 'Cuántas máquinas pide «' + top.n + '». Hoy ' + (top.m === 1 ? 'tiene una.' : 'tiene ' + num(top.m) + '.'), top.people ? 'How many people “' + top.n + '” needs. Today there are ' + num(top.m) + '.' : 'How many machines “' + top.n + '” needs. Today it has ' + num(top.m) + '.');
    const C = p.S.filter((s) => s.c > 0), e = C.length ? C.reduce((a, s) => (s.load > a.load ? s : a)) : null;
    /* that page compares exactly four products */
    if (e && p.P.length === 4) add('X50_EPEI', { r: [], v: ['1', r(e.open * e.m / 7), '100', r(e.c * 60)].concat(...p.P.map((q) => [q.n, r(q.t / 7), r(e.h * 60)])).map(String) }, 'Cada cuánto puede «' + e.n + '» dar la vuelta a tus cuatro productos.', 'How often “' + e.n + '” can go round your four products.');
    return out;
  }
  /* an invented plant, to look around without a log */
  const EXAMPLE = { v: 1, n: 'Planta inventada', t: 82, l: 2.2, a: 0.1, b: 1, p: [['Lavavajillas', 20.5], ['Detergente', 20.5], ['Suelos', 20.5], ['Suavizante', 20.5]], s: [
    { n: 'Recepción', k: 'p', h: 1, cv: 0.2, o: 168, m: 2, c: 0, g: 0 }, { n: 'Dosificación', k: 'p', h: 1, cv: 0.2, o: 168, m: 1, c: 0.4, g: 0, q: 0.4 }, { n: 'Mezcla', k: 'p', h: 2.6, cv: 0.15, o: 168, m: 2, c: 1.2, g: 0, q: 2.1 },
    { n: 'Control de calidad', k: 'p', h: 0.9, cv: 0.3, o: 168, m: 1, c: 0, g: 0, q: 0.3 }, { n: 'Espera antes de envasar', k: 'w', h: 6, cv: 0.2, o: 168 }, { n: 'Envasado', k: 'p', h: 4, cv: 0.2, o: 168, m: 3, c: 1.5, g: 0, q: 5.2 }, { n: 'Encajado', k: 'p', h: 2.5, cv: 0.15, o: 168, m: 2, c: 0, g: 0, q: 0.6 }] };
  return { read, tools, unpack, pack, EXAMPLE };
})();
if (typeof module !== 'undefined') module.exports = PLANT;
