/* kit/retrace.js: reads a chart that a page drew as fixed 860 px SVG and lays it out again for any width.
   Geometry is only remapped (piecewise linear), never recomputed: the numbers stay the ones the page calculated. */
var KRetrace = (function () {
  'use strict';
  const { tw, clip, wrap, scene } = KV;
  const HEX = { '#00857c': 'ok', '#2a9d8f': 'blue', '#0b7285': 'ok', '#1b6b34': 'ok', '#005b96': 'blue', '#3a5fcd': 'blue', '#3aa0ff': 'blue', '#c98a00': 'obs', '#d9612b': 'org', '#8a1f11': 'red', '#c0392b': 'red',
    '#7a3fa0': 'violet', '#7c5cd6': 'violet', '#14213d': 'ink', '#0b1226': 'ink', '#000': 'ink', '#5c6b80': 'muted', '#999': 'grey', '#9aa5b4': 'grey', '#9aa5b5': 'grey', '#9fb3c8': 'grey', '#b9c4d1': 'grey', '#bbb': 'grey',
    '#dde3ea': 'grid', '#c9d1db': 'grid', '#e3e8ee': 'grid', '#e4e9f0': 'grid', '#fff': 'bg', '#f6f8fb': 'bg', '#eef1f5': 'bg', '#fbfcfe': 'bg', '#e3f4ee': 'okT', '#e3f1e6': 'okT', '#fbecc8': 'amberT', '#f6d5d0': 'redT', '#e8eefb': 'blueT' };
  const col = (v, d) => (v === null || v === undefined ? d : v === 'none' ? 'none' : HEX[v.toLowerCase()] || 'grey');
  // colour words in captions follow the ink flip on the dark stage (dark marks are drawn white there)
  const FLIP = [[/azul oscuro/g, 'blanco'], [/\bnegro\b/g, 'blanco'], [/\bnegra\b/g, 'blanca'], [/\bnegros\b/g, 'blancos'], [/(barra|línea) oscura/g, '$1 blanca'], [/\boscuro\b/g, 'blanco'], [/\bblack\b/g, 'white'], [/dark blue/g, 'white']];
  const flip = (s, dark) => (dark ? FLIP.reduce((a, f) => a.replace(f[0], f[1]), s) : s);
  const WORD = { verde: 'ok', green: 'ok', 'ámbar': 'amber', naranja: 'amber', amber: 'amber', rojo: 'red', 'rojo discontinuo': 'red', 'línea roja': 'red', azul: 'blue', negro: 'ink', 'línea oscura': 'ink', oscuro: 'ink', gris: 'grey', violeta: 'violet', 'gris discontinuo': 'grey' };
  const CW = '(verde|ámbar|naranja|rojo discontinuo|rojo|línea roja|azul|negro|línea oscura|oscuro|gris discontinuo|gris|violeta)';

  function parse(svg) {
    const vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number), W0 = vb[2] || +svg.getAttribute('width') || 860, H0 = vb[3] || +svg.getAttribute('height') || 260, out = [];
    const N = (e, k) => parseFloat(e.getAttribute(k)) || 0;
    svg.querySelectorAll('rect,line,polyline,path,circle,text').forEach((e) => {
      const f = e.getAttribute('fill'), s = e.getAttribute('stroke'), o = { op: e.hasAttribute('opacity') ? N(e, 'opacity') : e.hasAttribute('fill-opacity') ? N(e, 'fill-opacity') : undefined };
      if (s) o.stroke = col(s, 'ink'); if (s) o.sw = N(e, 'stroke-width') || 1; if (e.getAttribute('stroke-dasharray')) o.dash = '5 4';
      const g = e.tagName.toLowerCase();
      if (g === 'rect') Object.assign(o, { t: 'rect', x: N(e, 'x'), y: N(e, 'y'), w: N(e, 'width'), h: N(e, 'height'), fill: col(f, 'ink') });
      else if (g === 'line') Object.assign(o, { t: 'line', x1: N(e, 'x1'), y1: N(e, 'y1'), x2: N(e, 'x2'), y2: N(e, 'y2'), stroke: o.stroke || 'ink' });
      else if (g === 'circle') Object.assign(o, { t: 'circle', cx: N(e, 'cx'), cy: N(e, 'cy'), r: N(e, 'r'), fill: col(f, 'ink') });
      else if (g === 'polyline' || g === 'path') { const n = ((e.getAttribute('points') || e.getAttribute('d') || '').match(/-?[\d.]+(?:e-?\d+)?/g) || []).map(Number), p = []; for (let i = 0; i + 1 < n.length; i += 2) p.push([n[i], n[i + 1]]); if (p.length < 2) return; Object.assign(o, { t: 'poly', pts: p, fill: col(f, 'none'), stroke: o.stroke || 'ink' }); }
      else { const s_ = e.textContent.trim().replace(/\s*\([^)]*$/, ''); if (!s_) return; Object.assign(o, { t: 'text', x: N(e, 'x'), y: N(e, 'y'), s: s_, a: e.getAttribute('text-anchor') || 'start', fill: col(f, 'text'), rot: /rotate/.test(e.getAttribute('transform') || ''), fs: N(e, 'font-size') || 11 }); delete o.stroke; delete o.sw; }
      out.push(o);
    });
    return { W0, H0, items: out };
  }
  function numOf(s) { // both readings of a tick: decimal comma/point, thousands point
    const m = String(s).replace(/−/g, '-').match(/-?[\d.,]+/); if (!m) return null; const t = m[0], suf = String(s).slice(m.index + t.length).trim();
    const a = parseFloat(t.replace(/\./g, '').replace(',', '.')), b = parseFloat(t.replace(/,/g, '.')); return { a, b, suf, pre: String(s).slice(0, m.index) };
  }
  function fit(tk) { // tk: [{p, s}] -> pixel to value, linear or log, or null
    const q = tk.map((t) => ({ p: t.p, n: numOf(t.s) })).filter((t) => t.n && Number.isFinite(t.n.a) && !t.n.pre.trim()); if (q.length < 3) return null;
    for (const key of ['a', 'b']) for (const lg of [false, true]) {
      const pts = q.map((t) => [t.p, lg ? Math.log10(t.n[key]) : t.n[key]]); if (pts.some((p) => !Number.isFinite(p[1]))) continue;
      const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n, sx = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0), sy = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0), sxy = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
      if (!sx || !sy) continue; if (sxy * sxy / (sx * sy) > 0.9995) { const m = sxy / sx, c = my - m * mx; return { f: (p) => { const v = m * p + c; return lg ? Math.pow(10, v) : v; }, suf: q[q.length - 1].n.suf }; }
    }
    return null;
  }
  const nice = (v) => new Intl.NumberFormat('es-ES', { maximumSignificantDigits: Math.abs(v) >= 100 ? 4 : 3 }).format(v);

  function build(svg, W, o) {
    const P = parse(svg), dark = o.dark, two = P.items.some((i) => i.fill === 'obs') && P.items.some((i) => i.fill === 'org');
    P.items.forEach((i) => { if (i.t === 'text') i.s = KV.comma(KV.half(i.s, o.lang), o.lang, o.dots); if (i.fill === 'org') i.fill = 'amber'; if (i.stroke === 'org') i.stroke = 'amber'; if (i.fill === 'obs') i.fill = two ? 'amberT' : 'amber'; if (i.stroke === 'obs') i.stroke = 'amber'; });
    const fs = 12.5, small = W < 520; let it = P.items; if (!it.length) return null;
    const texts0 = it.filter((i) => i.t === 'text'), marks0 = it.filter((i) => i.t !== 'text');
    const legend = [], notes = [], drop = new Set(), pickHalf = (q) => KV.half(q, o.lang);
    marks0.forEach((m) => { if (m.t === 'rect' && m.fill === 'bg' && m.w > P.W0 * 0.55) drop.add(m); });
    // swatch + word at the top = legend
    const sw = []; marks0.forEach((m) => { if (m.t === 'rect' && m.w <= 14 && m.h <= 14 && m.y < 26) { const t = texts0.find((t) => t.x > m.x && t.x - m.x < 26 && Math.abs(t.y - m.y - 9) < 9); if (t) sw.push([m, t]); } }); if (sw.length > 1) sw.forEach(([m, t]) => { drop.add(m); drop.add(t); legend.push({ c: m.fill, label: t.s }); });
    const isCap = (t) => tw(t.s, 11) > P.W0 * 0.36 || new RegExp('^' + CW + '\\s*[:=]', 'i').test(t.s) || t.s.length > 24 && /^(puntos?|barras|duplicar|escala|líneas? )/i.test(t.s) || /; .*(verde|gris|rojo|ámbar|azul)/i.test(t.s);
    texts0.forEach((t) => { if (drop.has(t) || t.rot || !isCap(t)) return; drop.add(t);
      const parts = t.s.split(new RegExp('\\s*(?:;| · |\\.(?=\\s)|,(?=\\s*' + CW + '\\s*:))\\s*', 'i')).filter((p) => p && !new RegExp('^' + CW + '$', 'i').test(p)), keep = [];
      parts.forEach((p) => { const m = p.match(new RegExp('^' + CW + '\\s*(\\([^)]*\\))?\\s*[:=]\\s*(.+)$', 'i')); if (m && !/=|\./.test(m[3].slice(0, 2))) { const w = m[1].toLowerCase(); legend.push({ c: WORD[w] || 'grey', label: m[3] + (m[2] ? ' ' + m[2] : ''), line: !/oscuro|barra/.test(w) && marks0.some((k) => (k.t === 'poly' || k.t === 'line') && k.stroke === WORD[w]) }); } else keep.push(p); });
      if (keep.length) notes.push(keep.map(pickHalf).join('. ')); });
    // stacked coloured names in a corner = series legend
    const cn = texts0.filter((t) => !drop.has(t) && ['ok', 'amber', 'red', 'blue', 'violet', 'ink', 'grey'].includes(t.fill) && marks0.some((m) => m.t === 'poly' && m.stroke === t.fill));
    const stackd = cn.filter((t) => cn.some((u) => u !== t && u.x === t.x && u.fill !== t.fill && Math.abs(u.y - t.y) <= 16)); if (stackd.length > 1) stackd.forEach((t) => { drop.add(t); legend.push({ c: t.fill, label: t.s, line: 1 }); });
    const yT = texts0.filter((t) => t.rot); yT.forEach((t) => { drop.add(t); notes.unshift((o.lang === 'en' ? 'Vertical axis: ' : 'Eje vertical: ') + t.s); });
    it = it.filter((i) => !drop.has(i)); const marks = it.filter((i) => i.t !== 'text'), texts = it.filter((i) => i.t === 'text'); if (!marks.length) return null;

    // plot extent from the marks
    const ex = marks.flatMap((m) => (m.t === 'rect' ? [m.x, m.x + m.w] : m.t === 'line' ? [m.x1, m.x2] : m.t === 'circle' ? [m.cx - m.r, m.cx + m.r] : m.pts.map((p) => p[0]))), ey = marks.flatMap((m) => (m.t === 'rect' ? [m.y, m.y + m.h] : m.t === 'line' ? [m.y1, m.y2] : m.t === 'circle' ? [m.cy - m.r, m.cy + m.r] : m.pts.map((p) => p[1])));
    let px0 = Math.max(0, Math.min(...ex)), px1 = Math.min(P.W0, Math.max(...ex)), py0 = Math.max(0, Math.min(...ey)), py1 = Math.min(P.H0, Math.max(...ey));
    texts.forEach((t) => { t.w0 = tw(t.s, t.fs || 11); t.l = t.a === 'end' ? t.x - t.w0 : t.a === 'middle' ? t.x - t.w0 / 2 : t.x; t.r = t.l + t.w0; });
    const left0 = texts.filter((t) => t.r <= px0 + 8 && t.y > py0 - 14 && t.y < py1 + 16), valL = left0.filter((t) => marks.some((m) => m.t === 'rect' && Math.abs(m.x - t.r) < 9 && t.y > m.y - 2 && t.y < m.y + m.h + 5) && left0.some((u) => u !== t && Math.abs(u.y - t.y) < 4 && u.r < t.l)), left = left0.filter((t) => !valL.includes(t)), padL = Math.max(0, ...valL.map((t) => tw(t.s, 12.5) + 14)), bottom = texts.filter((t) => !left.includes(t) && t.y >= py1 + 4), inner = texts.filter((t) => !left.includes(t) && !bottom.includes(t));
    const vb0 = marks.filter((m) => m.t === 'rect' && !/T$|bg|panel/.test(m.fill)); if (vb0.length > 1 && !marks.some((m) => m.t === 'poly' || m.t === 'circle')) { const e1 = Math.max(...vb0.map((m) => m.x + m.w)); if (vb0.some((m) => Math.abs(m.x - vb0[0].x) > 5) && e1 < px1 - 30) { px1 = e1 + 6; marks.forEach((m) => { if (m.t === 'line') { m.x1 = Math.min(m.x1, px1); m.x2 = Math.min(m.x2, px1); } }); } }
    const maxLab = Math.max(0, ...left.map((t) => tw(t.s, fs))), longLab = maxLab > W * 0.36, LB = left.length ? (longLab ? (small ? 0.34 : 0.3) * W : maxLab) + 12 : 4, L = LB + padL;
    const rightT = inner.filter((t) => t.a === 'start' && t.r > px1 - 2 && t.l > px0 + (px1 - px0) * 0.5), R = Math.min(W * 0.4, rightT.length ? Math.max(...rightT.map((t) => tw(t.s, fs) - Math.max(0, px1 - t.x) * (W - L) / P.W0)) + 8 : 6);
    const X = (x) => (x <= px0 ? L - (px0 - x) : x >= px1 ? W - R + (x - px1) : L + (x - px0) * (W - R - L) / (px1 - px0 || 1));
    // height: enough for the tightest label rows
    const ys = left.map((t) => t.y).sort((a, b) => a - b); let gap = 1e9; ys.forEach((y, i) => { if (i && y - ys[i - 1] > 3) gap = Math.min(gap, y - ys[i - 1]); });
    const base = P.H0 <= 180 ? Math.max(150, (py1 - py0) * 1.35) : small ? 250 : o.hero ? 330 : 270, span = Math.max(P.H0 <= 180 ? Math.min(base, 230) : base, gap < 1e8 ? (py1 - py0) * 18 / gap : 0), T = 24;
    const Y = (y) => (y <= py0 ? T - (py0 - y) : y >= py1 ? T + span + (y - py1) : T + (y - py0) * span / (py1 - py0 || 1));
    const S = scene(W, T + span + 6); S.legend = legend; S.note = '';

    // marks
    const bars = marks.filter((m) => m.t === 'rect' && !/T$|bg|panel/.test(m.fill)), sameB = (m) => bars.filter((b) => Math.abs(b.y + b.h - m.y - m.h) < 0.6).length, sameL = (m) => bars.filter((b) => Math.abs(b.x - m.x) < 0.6).length;
    const catOf = (x) => { const c = bottom.filter((t) => Math.abs((t.l + t.r) / 2 - x) < 70); if (!c.length) return ''; const d = Math.min(...c.map((t) => Math.abs((t.l + t.r) / 2 - x))); return d > 60 ? '' : c.filter((t) => Math.abs(Math.abs((t.l + t.r) / 2 - x) - d) < 3).map((t) => t.s).join(' · '); };
    const rowOf = (y) => { let b = null, d = 14; left.forEach((t) => { const k = Math.abs(t.y - 4 - y); if (k < d) { d = k; b = t; } }); return b ? b.s : ''; };
    const yFit = fit(left.map((t) => ({ p: t.y - 4, s: t.s }))), tick = bottom.filter((t) => numOf(t.s)), rowsB = [...new Set(tick.map((t) => t.y))], xFit = rowsB.length ? fit(tick.filter((t) => t.y === rowsB[0]).map((t) => ({ p: (t.l + t.r) / 2, s: t.s }))) : null;
    marks.forEach((m) => { const n = Object.assign({}, m);
      if (m.t === 'rect') { const x0 = X(m.x), x1 = X(m.x + m.w), y0 = Y(m.y), y1 = Y(m.y + m.h); Object.assign(n, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
        if (bars.includes(m)) { n.r = 3; const vb = m.h > m.w ? sameB(m) > 1 : sameB(m) > 1 && sameL(m) < 2; n.grow = vb ? 'b' : 'l'; const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
          const val = inner.filter((t) => (vb ? (t.l + t.r) / 2 > m.x - 3 && (t.l + t.r) / 2 < m.x + m.w + 3 && t.y < m.y + m.h && t.y > m.y - 22 : Math.abs(t.y - 4 - cy) < m.h / 2 + 3 && (Math.abs(t.l - m.x - m.w) < 14 || Math.abs(t.r - m.x) < 14 || (t.l >= m.x - 2 && t.r <= m.x + m.w + 2)))).map((t) => t.s);
          const nm = vb ? catOf(cx) : rowOf(cy); if (nm || val.length) n.tip = (nm || val.shift()) + (val.length ? '\n' + val.join(' · ') : ''); } }
      else if (m.t === 'line') { Object.assign(n, { x1: X(m.x1), x2: X(m.x2), y1: Y(m.y1), y2: Y(m.y2) }); if (m.stroke === 'muted' && Math.abs(m.x2 - m.x1) > 1 && Math.abs(m.y2 - m.y1) > 1) n.stroke = 'muted'; }
      else if (m.t === 'circle') { Object.assign(n, { cx: X(m.cx), cy: Y(m.cy), r: Math.max(m.r, 4.6) }); const a = [], c = catOf(m.cx), rw = rowOf(m.cy); if (c && !xFit) a.push(c); if (rw && !yFit) a.push(rw); if (xFit) a.push('x ≈ ' + nice(xFit.f(m.cx)) + (xFit.suf ? ' ' + xFit.suf : '')); if (yFit) a.push('y ≈ ' + nice(yFit.f(m.cy)) + (yFit.suf ? ' ' + yFit.suf : '')); if (a.length) n.tip = a.join('\n'); }
      else { n.pts = m.pts.map((p) => [X(p[0]), Y(p[1])]); if (m.sw < 2) n.sw = Math.max(m.sw, 1.8); }
      if (n.fill === 'bg') n.fill = 'panel'; if (n.t === 'rect' && n.fill === 'ink') n.fill = 'pale'; delete n.fs; S.items.push(n); });

    // axis and category labels
    left.forEach((t) => { const y = Y(t.y); if (longLab && tw(t.s, fs) > LB - 12) { const ls = wrap(flip(t.s, dark), LB - 12, fs, 400, gap * (span / (py1 - py0)) > 30 ? 2 : 1); ls.forEach((l, k) => S.text(LB - 10, y + (k - (ls.length - 1) / 2) * 14, l, { a: 'end', fill: 'text' })); } else S.text(LB - 10, y, flip(t.s, dark), { a: 'end', fill: numOf(t.s) && yFit ? 'muted' : 'text' }); });
    const rows = [...new Set(bottom.map((t) => Math.round(t.y)))].sort((a, b) => a - b), many = rows.map((y) => bottom.filter((t) => Math.round(t.y) === y));
    let used = 0; const primary = many.filter((r) => r.length > 1), single = many.filter((r) => r.length === 1);
    if (primary.length) {
      const c = [...primary[0]].sort((a, b) => a.l - b.l).map((t) => ({ x: X(Math.max(px0, Math.min(px1, (t.l + t.r) / 2))), s: [t.s], src: (t.l + t.r) / 2 }));
      primary.slice(1).forEach((r) => r.forEach((t) => { const k = c.find((q) => Math.abs(q.src - (t.l + t.r) / 2) < 30); if (k) k.s.push(t.s); }));
      const isTick = xFit || c.every((k) => /^[-−\d.,]+(\s?\S{0,4})?$/.test(k.s[0])), slot = c.length > 1 ? Math.min(...c.slice(1).map((k, i) => k.x - c[i].x)) : W;
      if (isTick) { const wd = Math.max(...c.map((k) => tw(k.s[0], fs))) + 10, st = Math.max(1, Math.ceil(wd / slot)); c.forEach((k, i) => { if (i % st) return; const w = tw(k.s[0], fs); S.text(Math.max(w / 2, Math.min(W - w / 2, k.x)), T + span + 18, k.s[0], { a: 'middle' }); }); used = 24; }
      else if (slot < 34 && c.length > 3) { c.forEach((k) => S.text(k.x + 3, T + span + 13, clip(k.s[0], 92, 11), { a: 'end', rot: -50, size: 11, fill: 'text' })); used = 82; }
      else { let mxl = 1; c.forEach((k) => { const two = c.length === 2, room = Math.min(slot - 6, two ? W / 2 - 4 : 150), ls = k.s.flatMap((q) => wrap(q, room, fs, 400, 3)); mxl = Math.max(mxl, ls.length); ls.forEach((l, j) => { const w = tw(l, fs); S.text(Math.max(w / 2, Math.min(W - w / 2, k.x)), T + span + 16 + j * 14, l, { a: 'middle', fill: j ? 'muted' : 'text' }); }); }); used = mxl * 14 + 8; }
    }
    single.forEach((r) => { const t = r[0], w = tw(t.s, fs), x = Math.max(w / 2, Math.min(W - w / 2, X(Math.max(px0, Math.min(px1, (t.l + t.r) / 2))))); used += 16; S.text(x, T + span + used, t.s, { a: 'middle' }); });
    S.h = T + span + used + 6;

    // labels inside the plot: keep their attachment to the mark they annotate; drop the ones that would overlap
    const placed = [];
    const edges = marks.flatMap((m) => (m.t === 'rect' ? [m.x, m.x + m.w] : m.t === 'circle' ? [m.cx] : m.t === 'line' ? [m.x1, m.x2] : []));
    inner.forEach((t) => { const s = flip(t.s, dark), inside = marks.find((m) => m.t === 'rect' && !/T$|bg/.test(m.fill) && t.l >= m.x - 1 && t.r <= m.x + m.w + 1 && t.y > m.y && t.y < m.y + m.h + 2 && m.h < 80);
      const vin = marks.find((m) => m.t === 'rect' && !/T$|bg/.test(m.fill) && (m.op === undefined || m.op > 0.6) && t.l >= m.x - 1 && t.r <= m.x + m.w + 1 && t.y > m.y + 8 && t.y < m.y + m.h + 2);
      let x, y = Y(t.y), a = t.a, w = tw(s, fs); 
      if (a === 'middle') x = X(t.x); else { const e = edges.reduce((b, v) => (Math.abs(v - t.x) < Math.abs(b - t.x) ? v : b), 1e9); x = Math.abs(e - t.x) < 14 ? X(e) + (t.x - e) : X(t.x); }
      if (t.y < py0) y = Math.max(12, T - (py0 - t.y));
      const near = marks.filter((m) => m.t === 'rect' && t.y <= m.y + 1 && m.y - t.y < 9 && t.x >= m.x - 2 && t.x <= m.x + m.w + 2)[0]; if (near) y = Y(near.y) - 6;
      const row = marks.find((m) => m.t === 'rect' && t.y > m.y && t.y < m.y + m.h + 4 && (Math.abs(t.l - m.x - m.w) < 16 || Math.abs(m.x - t.r) < 16) && m.h < 60); if (row) y = Y(row.y + row.h / 2) + 4.5; if (inside) y = Y(inside.y + inside.h / 2) + 4.5;
      let l = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; const barw = vin ? X(vin.x + vin.w) - X(vin.x) : 1e9; if (vin && w > barw - 2 && vin.h < 80) return;
      if (l < 0) { x -= l; l = 0; } if (l + w > W) { x -= l + w - W; l = W - w; }
      if (placed.some((p) => l < p.r + 3 && l + w > p.l - 3 && Math.abs(p.y - y) < 13)) return; placed.push({ l, r: l + w, y });
      const f = vin ? (['ok', 'amber', 'red', 'blue', 'violet', 'ink', 'grey'].includes(vin.fill) ? 'onfill' : 'text') : t.fill === 'bg' ? 'ink' : t.fill === 'muted' || t.fill === 'grey' ? 'muted' : 'ink';
      S.text(x, y, s, { a: a === 'start' ? undefined : a, fill: f, b: 1 }); });

    // crosshair reading for curves
    const curves = S.items.filter((i) => i.t === 'poly' && i.pts.length > 6);
    if (curves.length && xFit && yFit) { const inv = (v, F, a0, a1, b0, b1) => F.f(a0 + (v - b0) * (a1 - a0) / (b1 - b0 || 1));
      S.read = (x, y) => { if (x < L - 4 || x > W - R + 4 || y > T + span + 10) return null; x = Math.max(L, Math.min(W - R, x)); const dots = [];
        curves.forEach((c) => { for (let i = 1; i < c.pts.length; i++) { const p = c.pts[i - 1], q = c.pts[i]; if (x >= p[0] && x <= q[0]) { const yy = p[1] + (q[1] - p[1]) * ((x - p[0]) / (q[0] - p[0] || 1)); dots.push({ x, y: yy, c: c.stroke, n: (legend.find((g) => g.c === c.stroke) || {}).label }); break; } } });
        if (!dots.length) return null;
        return { x, y: Math.min(...dots.map((d) => d.y)), y0: T, y1: T + span, dots, text: 'x ≈ ' + nice(inv(x, xFit, px0, px1, L, W - R)) + (xFit.suf ? ' ' + xFit.suf : '') + '\n' + dots.map((d) => (d.n ? clip(d.n, 190, 13) + ': ' : '') + '≈ ' + nice(inv(d.y, yFit, py0, py1, T, T + span)) + (yFit.suf ? ' ' + yFit.suf : '')).join('\n') }; }; }
    S.legend = legend.map((l) => ({ c: l.c, label: flip(l.label, dark), line: l.line })); const cap = notes.join('. ').replace(/\.\./g, '.'); S.note = flip(cap, dark).replace(/^./, (c) => c.toUpperCase());
    return S;
  }
  return { build };
})();
