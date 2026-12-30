/* kit/viz.js: one small scene renderer for every chart of the kit.
   A scene is {w, h, items:[...], legend:[{c,label}], note, read}. Items use colour *roles* (ok, amber, red, ink...), never hex,
   so the same scene draws on the dark stage, on white paper, in a PNG slide or as an index thumbnail. */
var KV = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const PAPER = { ok: '#00876c', amber: '#c97a00', blue: '#2a6fd1', red: '#c0392b', violet: '#7a4fd0', grey: '#8a9691', ink: '#10211c', pale: '#3d4f48', text: '#23332e', muted: '#5b6a64', grid: '#dfe5e2', panel: '#f1f4f2',
    okT: '#d9efe7', amberT: '#fbeacb', redT: '#f8dcd7', blueT: '#dce8fa', touch: '#b88a00', onfill: '#ffffff', ground: '#ffffff' };
  const role = (c) => (c && c !== 'none' ? 'var(--v-' + c + ')' : 'none');
  const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const r1 = (v) => Math.round(v * 10) / 10;

  let ctx = null;
  function tw(s, size, weight) {
    if (!ctx) ctx = document.createElement('canvas').getContext('2d');
    ctx.font = (weight || 400) + ' ' + (size || 12) + 'px Barlow, system-ui, sans-serif';
    return ctx.measureText(String(s)).width;
  }
  function clip(s, max, size, weight) {
    s = String(s); if (tw(s, size, weight) <= max) return s;
    while (s.length > 1 && tw(s + '…', size, weight) > max) s = s.slice(0, -1);
    return s.trim() + '…';
  }
  function wrap(s, max, size, weight, maxLines) {
    const out = []; let cur = '';
    String(s).split(/\s+/).forEach((w) => { const t = cur ? cur + ' ' + w : w; if (tw(t, size, weight) <= max || !cur) cur = t; else { out.push(cur); cur = w; } });
    if (cur) out.push(cur);
    if (out.length > maxLines) { const rest = out.slice(maxLines - 1).join(' '); out.length = maxLines - 1; out.push(rest); }
    return out.map((l) => clip(l, max, size, weight));
  }
  function ticks(lo, hi, n) {
    const span = hi - lo || 1, raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((x) => x >= raw - 1e-12), out = [];
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toFixed(10));
    return out;
  }

  // "Español / English" -> one half, also when the slash sits inside brackets
  function half(s, lang) { s = String(s); const p = s.split(' / '); if (p.length !== 2) return s; const m = s.match(/^([^()]*\()([^()]+) \/ ([^()]+)(\).*)$/); return (m ? m[1] + m[lang === 'en' ? 3 : 2] + m[4] : p[lang === 'en' ? 1 : 0]).trim(); }
  // decimal comma for Spanish; a dot followed by exactly three digits may be a thousands separator and is left alone
  const comma = (s, lang, all) => (lang === 'en' ? String(s) : all ? String(s).replace(/(\d)\.(?=\d)/g, '$1,') : String(s).replace(/(\d)\.(?=\d{1,2}(?!\d))/g, '$1,').replace(/\b0\.(?=\d{3,})/g, '0,'));

  function scene(w, h) {
    const items = [], S = { w, h, items, legend: [], note: '' };
    const add = (o, x) => { items.push(Object.assign(o, x || {})); return S; };
    S.rect = (x, y, ww, hh, fill, x_) => add({ t: 'rect', x, y, w: Math.max(0, ww), h: Math.max(0, hh), fill }, x_);
    S.line = (x1, y1, x2, y2, stroke, x_) => add({ t: 'line', x1, y1, x2, y2, stroke, sw: 1 }, x_);
    S.poly = (pts, stroke, x_) => add({ t: 'poly', pts, stroke, fill: 'none', sw: 2 }, x_);
    S.circ = (cx, cy, r, fill, x_) => add({ t: 'circle', cx, cy, r, fill }, x_);
    S.text = (x, y, s, x_) => add({ t: 'text', x, y, s: String(s), fill: 'muted', size: 12.5 }, x_);
    return S;
  }

  function attrs(o) {
    const a = {};
    if (o.t === 'rect') { a.x = r1(o.x); a.y = r1(o.y); a.width = r1(Math.max(0, o.w)); a.height = r1(Math.max(0, o.h)); if (o.r) a.rx = Math.max(0, Math.min(o.r, o.w / 2, o.h / 2)); }
    else if (o.t === 'line') { a.x1 = r1(o.x1); a.y1 = r1(o.y1); a.x2 = r1(o.x2); a.y2 = r1(o.y2); }
    else if (o.t === 'circle') { a.cx = r1(o.cx); a.cy = r1(o.cy); a.r = r1(Math.max(0, o.r)); }
    else if (o.t === 'poly') a.d = 'M' + o.pts.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + (o.close ? 'Z' : '');
    else if (o.t === 'text') { a.x = r1(o.x); a.y = r1(o.y); if (o.a) a['text-anchor'] = o.a; a['font-size'] = o.size; if (o.b) a['font-weight'] = 600; if (o.rot) a.transform = 'rotate(' + o.rot + ' ' + r1(o.x) + ' ' + r1(o.y) + ')'; }
    if (o.sw && o.stroke) a['stroke-width'] = o.sw;
    if (o.dash) a['stroke-dasharray'] = o.dash;
    if (o.op !== undefined) a.opacity = o.op;
    if (o.t === 'poly' || o.t === 'line') { a['stroke-linecap'] = 'round'; a['stroke-linejoin'] = 'round'; }
    return a;
  }
  const TAG = { rect: 'rect', line: 'line', circle: 'circle', poly: 'path', text: 'text' };

  /* static markup (PNG, SVG file, thumbnail) */
  function markup(S, tok, o) {
    o = o || {};
    return S.items.filter((i) => !(o.notext && i.t === 'text')).map((i) => {
      const a = attrs(i), c = (v) => (v && v !== 'none' ? (tok ? tok[v] || v : role(v)) : 'none');
      if (i.t !== 'line' && !(i.t === 'poly' && !i.fill)) a.fill = c(i.fill); else a.fill = 'none';
      if (i.stroke) a.stroke = c(i.stroke);
      return '<' + TAG[i.t] + Object.keys(a).map((k) => ' ' + k + '="' + a[k] + '"').join('') + (i.t === 'text' ? '>' + esc(i.s) + '</text>' : '/>');
    }).join('');
  }

  const NUM = { rect: ['x', 'y', 'w', 'h'], line: ['x1', 'y1', 'x2', 'y2'], circle: ['cx', 'cy', 'r'], text: ['x', 'y'] };
  function mix(a, b, k) { // interpolate two items of the same type
    const o = Object.assign({}, b);
    if (b.t === 'poly') { if (a.pts.length === b.pts.length) o.pts = b.pts.map((p, i) => [a.pts[i][0] + (p[0] - a.pts[i][0]) * k, a.pts[i][1] + (p[1] - a.pts[i][1]) * k]); return o; }
    NUM[b.t].forEach((n) => { o[n] = a[n] + (b[n] - a[n]) * k; });
    return o;
  }
  function seed(o) { // entrance state: bars grow from their base, dots from nothing
    if (o.t === 'rect' && o.grow === 'b') return Object.assign({}, o, { y: o.y + o.h, h: 0 });
    if (o.t === 'rect' && o.grow === 'l') return Object.assign({}, o, { w: 0 });
    if (o.t === 'rect' && o.grow === 'r') return Object.assign({}, o, { x: o.x + o.w, w: 0 });
    if (o.t === 'circle') return Object.assign({}, o, { r: 0 });
    return o;
  }

  /* live stage */
  function stage(box, opt) {
    const svg = document.createElementNS(NS, 'svg'), tip = document.createElement('div'), leg = document.createElement('div'), note = document.createElement('p');
    svg.setAttribute('role', 'img'); svg.classList.add('v-svg'); tip.className = 'v-tip'; tip.hidden = true; leg.className = 'v-leg'; note.className = 'v-note';
    const plot = document.createElement('div'); plot.className = 'v-plot'; plot.append(svg, tip); box.append(leg, plot, note);
    let cur = null, els = [], raf = 0, first = true, hl = null, W = 0;
    const paint = (list) => list.forEach((o, i) => { const a = attrs(o), e = els[i]; for (const k in a) if (e.getAttribute(k) !== String(a[k])) e.setAttribute(k, a[k]); });
    function update(animate) {
      const w = Math.floor(box.clientWidth); if (!w) return;
      W = w; const S = opt.build(w); if (!S) return;
      svg.setAttribute('viewBox', '0 0 ' + S.w + ' ' + Math.ceil(S.h)); svg.setAttribute('width', S.w); svg.setAttribute('height', Math.ceil(S.h));
      svg.setAttribute('aria-label', (opt.label && opt.label()) || '');
      const prev = cur && cur.items, same = prev && prev.length === S.items.length && prev.every((p, i) => p.t === S.items[i].t);
      const from = same ? prev : first && animate !== false ? S.items.map(seed) : null;
      const frag = document.createDocumentFragment();
      if (!same) { els = S.items.map((o) => { const e = document.createElementNS(NS, TAG[o.t]); frag.append(e); return e; }); svg.replaceChildren(frag); hl = null; }
      S.items.forEach((o, i) => { const e = els[i];
        e.setAttribute('fill', o.t === 'line' ? 'none' : role(o.fill)); if (o.stroke) e.setAttribute('stroke', role(o.stroke)); else e.removeAttribute('stroke');
        ['opacity', 'stroke-dasharray', 'transform'].forEach((k) => { if (!(k in attrs(o))) e.removeAttribute(k); });
        if (o.t === 'text' && e.textContent !== o.s) e.textContent = o.s; e.classList.toggle('v-hit', !!o.row); });
      cur = S; cancelAnimationFrame(raf);
      if (from && animate !== false && !calm() && !document.hidden) {
        const t0 = performance.now(), D = first ? 650 : 280;
        const step = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / D)), e = 1 - Math.pow(1 - k, 3); paint(S.items.map((o, i) => mix(from[i], o, e))); if (k < 1) raf = requestAnimationFrame(step); };
        paint(from); raf = requestAnimationFrame(step);
        setTimeout(() => { if (cur === S) paint(S.items); }, D + 80);
      } else paint(S.items);
      first = false;
      leg.replaceChildren(...S.legend.map((l) => { const s = document.createElement('span'), i = document.createElement('i'); i.style.background = l.hollow ? 'transparent' : role(l.c); i.style.borderColor = role(l.c); if (l.line) i.className = 'ln'; s.append(i, l.label); return s; }));
      note.textContent = S.note || ''; note.hidden = !S.note; leg.hidden = !S.legend.length;
    }
    const near = (x, y) => { let best = null, bd = 1e9;
      cur.items.forEach((o) => { if (!o.tip && !o.row) return; let d = 1e9;
        if (o.t === 'rect') { const dx = Math.max(o.x - x, 0, x - o.x - o.w), dy = Math.max(o.y - y, 0, y - o.y - o.h); d = Math.hypot(dx, dy); if (d > 6) return; d += Math.min(8, Math.sqrt(o.w * o.h) / 60); }
        else if (o.t === 'circle') { d = Math.max(0, Math.hypot(o.cx - x, o.cy - y) - o.r); if (d > 13) return; d -= 1; } else return;
        if (d < bd) { bd = d; best = o; } }); return best; };
    function hover(ev) {
      if (!cur) return; const b = svg.getBoundingClientRect(), k = cur.w / b.width, x = (ev.clientX - b.left) * k, y = (ev.clientY - b.top) * k, o = near(x, y);
      if (hl) { hl.remove(); hl = null; }
      let txt = o && o.tip, ax = x, ay = y;
      if (o) { hl = document.createElementNS(NS, o.t === 'rect' ? 'rect' : 'circle'); const p = o.t === 'rect' ? { x: o.x - 2, y: o.y - 2, width: o.w + 4, height: o.h + 4, rx: 4 } : { cx: o.cx, cy: o.cy, r: o.r + 4 };
        for (const n in p) hl.setAttribute(n, p[n]); hl.setAttribute('fill', 'none'); hl.setAttribute('stroke', role('ink')); hl.setAttribute('stroke-width', 1.5); svg.append(hl);
        ax = o.t === 'rect' ? o.x + o.w / 2 : o.cx; ay = o.t === 'rect' ? o.y : o.cy - o.r; }
      else if (cur.read) { const rd = cur.read(x, y); if (rd) { txt = rd.text; ax = rd.x; ay = rd.y; hl = document.createElementNS(NS, 'g');
        hl.innerHTML = '<line x1="' + r1(rd.x) + '" x2="' + r1(rd.x) + '" y1="' + r1(rd.y0) + '" y2="' + r1(rd.y1) + '" stroke="' + role('ink') + '" stroke-opacity=".5"/>' + rd.dots.map((q) => '<circle cx="' + r1(q.x) + '" cy="' + r1(q.y) + '" r="5" fill="' + role(q.c) + '" stroke="' + role('ground') + '" stroke-width="2"/>').join(''); svg.append(hl); } }
      svg.style.cursor = o && o.row ? 'pointer' : '';
      if (!txt) { tip.hidden = true; return; }
      const ls = String(txt).split('\n'); tip.replaceChildren(...ls.map((l, i) => { const e = document.createElement(i ? 'span' : 'b'); e.textContent = l; return e; }));
      tip.hidden = false; const vw = svg.clientWidth || cur.w, u = vw / cur.w, tb = tip.offsetWidth, th = tip.offsetHeight, px = ax * u, py = ay * u;
      tip.style.left = Math.max(0, Math.min(vw - tb, px - tb / 2)) + 'px'; tip.style.top = (py - th - 12 < -30 ? py + 18 : py - th - 12) + 'px';
    }
    const off = () => { tip.hidden = true; if (hl) { hl.remove(); hl = null; } };
    svg.addEventListener('pointermove', hover); svg.addEventListener('pointerdown', hover); svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') off(); });
    document.addEventListener('pointerdown', (e) => { if (!plot.contains(e.target)) off(); });
    svg.addEventListener('click', (ev) => { const b = svg.getBoundingClientRect(), k = cur.w / b.width, o = near((ev.clientX - b.left) * k, (ev.clientY - b.top) * k); if (o && o.row && opt.pick) opt.pick(o.row); });
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (Math.floor(box.clientWidth) !== W) update(false); }).observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => update(false));
    return { update, get scene() { return cur; }, build: opt.build };
  }

  /* ---------- general chart forms ---------- */
  // horizontal bars: rows [{label, v, c, tip, row, mark, ghost}]
  function hbars(W, rows, o) {
    const small = W < 520, fs = 13, refs = o.refs || [], lab = Math.min(W * (small ? 1 : 0.34), Math.max(...rows.map((r) => tw(r.label, fs))) + 14), stack = small && lab > W * 0.3;
    const L = stack ? 2 : lab, vw = Math.max(...rows.map((r) => tw(o.fmt(r.v), fs, 600))) + 10, rh = o.rh || (stack ? 40 : rows.length > 16 ? 23 : 30), all = rows.flatMap((r) => [r.v, r.mark, r.ghost]).concat(refs.map((r) => r.v)).filter(Number.isFinite);
    const hi = Math.max(o.max || 0, 1e-9, ...all), lo = Math.min(0, ...all), R = W - vw, neg = lo < 0 ? vw : 0, x = (v) => L + neg + ((v - lo) / (hi - lo || 1)) * (R - L - neg);
    // reference labels: a second one that would touch the first moves up one line
    const lx = refs.map((r) => Math.max(2, Math.min(W - tw(r.label, 12.5) - 2, x(r.v) - tw(r.label, 12.5) / 2))), clash = refs.length > 1 && refs.some((r, i) => i && Math.abs(lx[i] - lx[i - 1]) < Math.max(tw(r.label, 12.5), tw(refs[i - 1].label, 12.5)) + 8), T = clash ? 41 : refs.length ? 26 : 6, S = scene(W, T + rows.length * rh + 8);
    refs.forEach((r, i) => { const y = clash && i % 2 === 0 ? 28 : 13; S.line(x(r.v), y + 5, x(r.v), S.h - 4, r.c || 'ink', { dash: '4 4', op: .8 }); S.text(lx[i], y, r.label, { fill: 'text' }); });
    rows.forEach((r, i) => { const y = T + i * rh, by = stack ? y + 19 : y + 4, bh = stack ? 13 : rh - 9;
      S.text(stack ? 2 : L - 10, stack ? y + 13 : y + rh / 2 + 4, clip(r.label, stack ? W - 8 : L - 12, fs), { a: stack ? undefined : 'end', fill: 'text', size: fs });
      if (r.ghost !== undefined) S.rect(x(0), by, x(r.ghost) - x(0), bh, 'panel', { r: 3 });
      S.rect(Math.min(x(0), x(r.v)), by, Math.abs(x(r.v) - x(0)), bh, r.c || 'ok', { r: 3, grow: r.v < 0 ? 'r' : 'l', tip: r.tip || r.label + '\n' + o.fmt(r.v), row: r.row });
      if (Number.isFinite(r.mark)) S.line(x(r.mark), by - 3, x(r.mark), by + bh + 3, 'ink', { sw: 3 });
      S.text(r.v < 0 ? x(r.v) - 6 : Math.max(x(r.v), Number.isFinite(r.mark) ? x(r.mark) : 0) + 6, by + bh / 2 + 4.5, o.fmt(r.v), { fill: 'ink', b: 1, size: fs, a: r.v < 0 ? 'end' : undefined }); });
    return S;
  }
  // category labels under a band axis: wrapped, never overlapping. returns the height used
  function cats(S, labels, x0, bw, y, fill) {
    const fs = 12;
    if (bw < 30) { const m = 16; labels.forEach((l, i) => S.text(x0 + i * bw + bw / 2 + 3, y + 12, clip(l, m * 6, 11), { a: 'end', rot: -50, size: 11, fill })); return Math.min(m * 6, Math.max(...labels.map((l) => tw(l, 11)))) * 0.78 + 16; }
    let mx = 1; labels.forEach((l, i) => wrap(l, bw - 6, fs, 400, 3).forEach((t, k) => { mx = Math.max(mx, k + 1); S.text(x0 + i * bw + bw / 2, y + 15 + k * 14, t, { a: 'middle', size: fs, fill }); }));
    return mx * 14 + 8;
  }
  // vertical grouped bars: series [{name, c, values}], rows optional for picking
  function vbars(W, labels, series, o) {
    const H0 = o.h || (W < 520 ? 230 : 290), n = labels.length, fs = 12;
    const all = series.flatMap((s) => s.values).concat((o.refs || []).map((r) => r.v), o.marks ? o.marks.values : []).filter(Number.isFinite), hi = Math.max(1e-9, ...all) * 1.08, lo = Math.min(0, ...all);
    const tk = ticks(lo, hi, 4), L = Math.max(...tk.map((t) => tw(o.fmt(t), fs))) + 12, T = 22, S = scene(W, 10), gw = (W - L - 6) / n, bw = Math.min(54, (gw * 0.78) / series.length), y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H0 - T);
    tk.forEach((t) => { S.line(L, y(t), W, y(t), 'grid'); S.text(L - 8, y(t) + 4, o.fmt(t), { a: 'end', size: fs }); });
    const showV = series.length * n <= (W < 520 ? 8 : 16);
    series.forEach((s, k) => s.values.forEach((v, i) => { const x = L + gw * i + gw / 2 + (k - series.length / 2) * bw + 1, c = o.color ? o.color(i, v, k) : s.c;
      S.rect(x, Math.min(y(v), y(0)), bw - 2, Math.abs(y(v) - y(0)), c, { r: 3, grow: 'b', tip: labels[i] + '\n' + (series.length > 1 ? s.name + ': ' : '') + o.fmt(v), row: o.rows && o.rows(i) });
      if (showV) S.text(x + bw / 2 - 1, y(Math.max(v, 0)) - 6, o.fmt(v), { a: 'middle', fill: 'ink', b: 1, size: fs }); }));
    if (o.marks) o.marks.values.forEach((v, i) => S.line(L + gw * i + gw * 0.12, y(v), L + gw * (i + 1) - gw * 0.12, y(v), 'ink', { sw: 3 }));
    (o.refs || []).forEach((r) => { S.line(L, y(r.v), W, y(r.v), r.c || 'ink', { dash: '5 4', op: .85 }); S.text(W - 2, y(r.v) - 6, r.label, { a: 'end', fill: 'text' }); });
    if (o.cum) { S.poly(o.cum.map((v, i) => [L + gw * i + gw / 2, T + (1 - v) * (H0 - T)]), 'ink', { sw: 2 }); o.cum.forEach((v, i) => S.circ(L + gw * i + gw / 2, T + (1 - v) * (H0 - T), 4, 'ink', { tip: labels[i] + '\n' + Math.round(v * 1000) / 10 + ' % ' + (o.cumLabel || '') })); }
    S.h = H0 + cats(S, labels, L, gw, H0, 'text');
    if (series.length > 1) S.legend = series.map((s) => ({ c: s.c, label: s.name })); if (o.marks) S.legend.push({ c: 'ink', label: o.marks.name, line: 1 }); if (o.cum) S.legend.push({ c: 'ink', label: o.cumLabel, line: 1 });
    return S;
  }
  return { half, comma, PAPER, role, tw, clip, wrap, ticks, scene, markup, stage, hbars, vbars, cats, esc, NS, calm };
})();
