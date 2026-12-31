/* kit/search.js: finds tools by problem or by method. Shared by the index and the home page. */
function KSearch(tools) {
  'use strict';
  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  // everyday words for the same thing
  const SYN = { averia: 'mtbf fiabilidad mantenimiento paradas', averias: 'mtbf fiabilidad mantenimiento weibull criticidad', cuello: 'capacidad restriccion', botella: 'capacidad restriccion', existencias: 'stock inventario', almacen: 'inventario stock kanban', cambio: 'smed adkar epei', formato: 'smed epei', defectos: 'dpmo fpy proporcion pareto cartas', desperdicio: 'circularidad copq pareto', estable: 'spc carta control', capaz: 'cpk spc', personal: 'competencias takt', personas: 'competencias adkar', luz: 'energia', gas: 'energia', dinero: 'negocio tco equilibrio', rentable: 'negocio equilibrio', software: 'mes tco rfp', validar: 'gxp rtm', auditoria: 'alcoa auditoria capa', espera: 'cola kingman vsm', experimento: 'doe', proveedor: 'proveedores rfp resiliencia', riesgo: 'raid pfmea amfe ehs' };
  const hay = {}; tools.forEach((t) => { hay[t.code] = plain([t.code, t.t.es, t.t.en, t.q.es, t.q.en, t.s].join(' ')); });
  const score = (t, ws, any) => { let s = 0; for (const w of ws) { const h = hay[t.code], title = plain(t.t.es + ' ' + t.t.en + ' ' + t.code); let v = title.includes(w) ? 3 : new RegExp('\\b' + w.replace(/[^\w/]/g, '.')).test(h) ? 2 : h.includes(w) ? 1 : 0; if (!v && SYN[w] && SYN[w].split(' ').some((x) => h.includes(x))) v = 1; if (!v && !any) return 0; s += v; } return s; };
  // returns [words searched, tools found, best first]
  return (q) => { const ws = plain(q).split(/\s+/).filter((w) => w.length > 1 && !/^(el|la|los|las|de|del|un|una|que|en|mi|the|of|my|to)$/.test(w)); if (!ws.length) return [ws, []]; const hits = (any) => tools.map((t) => [score(t, ws, any), t]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).map((x) => x[1]); let hit = hits(false); if (!hit.length && ws.length > 1) hit = hits(true).slice(0, 12); return [ws, hit]; };
}
