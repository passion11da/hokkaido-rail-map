

(() => {
  'use strict';
  const P = window.RailSceneryParts, { hash } = P.u;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), TAU = Math.PI * 2;
  const rgb = (a, o) => o === undefined ? `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})` : `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${o})`;
  const WM = [0, 0, 4.5, 8, 15, 22];    
  const box = {};
  window.RAIL_MAP = (id, o) => {
    const K = Math.round(2 / .1), at = (rs, i) => { for (const r of rs) if (i >= r[0] && i <= r[1]) return r; return null; };
    o.forest = (i, side, k) => { const r = at(o.f[side][Math.min(2, k)], i); return r ? r[2] : ''; };    
    o.around = i => o.g[clamp(Math.round(i / K), 0, o.g.length - 1)] || '';
    o.road = (i, side) => at(o.p[side], i);
    box[id] = o;
  };
  P.map = id => { if (box[id] === undefined) { box[id] = null; const s = document.createElement('script'); s.src = 'data/map/' + id + '.js'; s.onerror = () => { box[id] = false; }; document.head.appendChild(s); } return box[id] || null; };

   
  const SPN = { t: 'トドマツ', e: 'エゾマツ', a: 'アカエゾマツ', k: 'カラマツ', s: 'スギ', p: '針葉樹', b: 'ブナ', d: 'ダケカンバ', c: 'カンバ', n: 'ミズナラ', m: 'カエデ', h: 'ハンノキやヤチダモ', l: '広葉樹' };
  P.mapSpecies = (M, i, side, k, r) => {
    const v = M && M.forest(i, side, k); if (v) return v[1] !== '-' && r > .72 ? v[1] : v[0];
    const g = M && M.around(i); if (!g) return '';
    let tot = 0; for (let q = 1; q < g.length; q += 2) tot += +g[q]; r *= tot;
    for (let q = 0; q < g.length; q += 2) { r -= +g[q + 1]; if (r <= 0) return g[q].toLowerCase(); } return g[0].toLowerCase();
  };
  P.mapForestWord = (M, i, side) => {
    const v = M && M.forest(i, side, 0); if (!v) return '';
    const a = SPN[v[0]], b = v[1] !== '-' && SPN[v[1]]; return v[3] === 'P' ? `${a}の人工林` : `${a}${b && b !== a ? 'と' + b : ''}の国有林`;
  };

   
   
  P.mapPeaks = G => {
    const L = window.RAIL_PEAKS; if (!L) return [];
    const out = [];
    for (const [n, lo, la, z] of L) {
      const dx = lo * 111.32 * G.cos - G.x0, dy = la * 111.32 - G.y0, d = Math.hypot(dx, dy); if (d < 2.5 || d > 65) continue;
      const az = Math.atan2(dx, dy), rel = Math.atan2(Math.sin(az - G.wa), Math.cos(az - G.wa)); if (Math.abs(rel) > G.half) continue;
      const tn = (z - .0683 * d * d - G.eye) / (d * 1000), b = d < 13 ? 0 : d < 26 ? 1 : 2; if (tn < .012) continue;
      let hid = false; for (let q = 0; q < b; q++) if (G.sky(q, az) > tn * .97) hid = true;
      const own = G.sky(b, az); if (hid || G.near(az, rel) > tn * .97 || (d > 7 && (own < tn * .72 || own > tn * 1.25))) continue;
      out.push({ n, z, d, rel, tn, lo, la });
    }
    return out.sort((a, b) => b.tn - a.tn);
  };

   
  const CC = [[232, 234, 236], [236, 238, 240], [60, 64, 70], [150, 156, 162], [150, 40, 40], [48, 84, 140], [206, 200, 184], [92, 120, 104]];
  const LEN = [4.4, 4.5, 3.4, 11, 10.5, 4.2];
  function carSide(c, x, y, s, dir, kind, r, col, night, km) {
    const L = LEN[kind] * s, C = col(CC[(r * 8) | 0]), D = col([28, 30, 34]), G = col([88, 112, 130]), w = (a, b, q, h, f) => { c.fillStyle = f; c.fillRect(a, b, q, h); };
    c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1);
    c.fillStyle = 'rgba(14,20,26,.34)'; c.beginPath(); c.ellipse(0, 0, L * .52, Math.max(1, .16 * s), 0, 0, TAU); c.fill();
    const poly = (p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i] * s, -p[i + 1] * s); c.closePath(); c.fill(); };
    let wh = [-1.35, 1.35], wr = .32;
    if (kind === 0) { poly([-2.2, .3, -2.2, .85, -1.75, .95, -1.2, 1.42, .35, 1.42, 1.05, .95, 2.05, .8, 2.2, .3], C); poly([-1.5, .95, -1.08, 1.33, -.32, 1.33, -.32, .95], G); poly([-.22, .95, -.22, 1.33, .3, 1.33, .85, .95], G); }
    else if (kind === 1) { poly([-2.2, .3, -2.25, 1, -2, 1.75, .7, 1.75, 1.45, 1.05, 2.15, .9, 2.25, .3], C); poly([-2.02, 1.05, -1.86, 1.62, -.9, 1.62, -.9, 1.05], G); poly([-.8, 1.05, -.8, 1.62, .1, 1.62, .1, 1.05], G); poly([.2, 1.05, .2, 1.62, .66, 1.62, 1.2, 1.05], G); }
    else if (kind === 2) { poly([-1.7, .4, -1.7, .95, .55, .95, .55, .4], C); poly([.6, .3, .6, 1.75, 1.35, 1.75, 1.7, .95, 1.7, .3], col([236, 238, 238])); poly([.72, 1.05, .72, 1.62, 1.28, 1.62, 1.55, 1.05], G); wh = [-1.05, 1.15]; wr = .27; }
    else if (kind === 3) { poly([-5.5, 1, -5.5, 3.5, 3.1, 3.5, 3.1, 1], col(r < .4 ? [226, 230, 234] : r < .7 ? [70, 110, 160] : [196, 172, 120])); poly([-5.5, 1.75, -5.5, 1.95, 3.1, 1.95, 3.1, 1.75], col([120, 134, 150])); poly([3.3, .5, 3.3, 3, 4.9, 3, 5.4, 1.9, 5.5, .5], C); poly([3.7, 1.8, 3.7, 2.75, 4.8, 2.75, 5.15, 1.8], G); w(-5.5 * s, -1 * s, 10.9 * s, .28 * s, D); wh = [-4.3, -3.1, 1.4, 4.4]; wr = .5; }
    else if (kind === 4) { poly([-5.2, .4, -5.2, 3.1, 5, 3.1, 5.2, 2.6, 5.2, .4], col([236, 234, 226])); poly([-5.2, .85, -5.2, 1.3, 5.2, 1.3, 5.2, .85], col([196, 64, 52])); for (let q = 0; q < 7; q++) poly([-4.9 + q * 1.35, 1.6, -4.9 + q * 1.35, 2.65, -3.7 + q * 1.35, 2.65, -3.7 + q * 1.35, 1.6], G); wh = [-3.2, 3.4]; wr = .48; }
    else { const T = col(r < .5 ? [190, 52, 40] : r < .75 ? [52, 118, 68] : [44, 92, 150]); poly([-.3, .7, -.3, 1.35, 1.9, 1.3, 2, .7], T); poly([-1.4, .8, -1.4, 1.4, -1.2, 2.55, .1, 2.55, .1, .9], T); poly([-1.2, 1.4, -1.05, 2.4, -.05, 2.4, -.05, 1.4], G); wh = null; for (const [a, b] of [[-.9, .85], [1.45, .5]]) { c.fillStyle = D; c.beginPath(); c.arc(a * s, -b * s, b * s, 0, TAU); c.fill(); c.fillStyle = col([214, 178, 60]); c.beginPath(); c.arc(a * s, -b * s, b * .45 * s, 0, TAU); c.fill(); } }
    if (wh) for (const a of wh) { c.fillStyle = D; c.beginPath(); c.arc(a * s, -wr * s, wr * s, 0, TAU); c.fill(); if (s > 6) { c.fillStyle = col([170, 174, 178]); c.beginPath(); c.arc(a * s, -wr * s, wr * .5 * s, 0, TAU); c.fill(); } }
    if (night > .35) {    
      const a = Math.min(1, night * 1.2), g = c.createRadialGradient(L / 2, -.65 * s, 0, L / 2, -.65 * s, 2.6 * s); g.addColorStop(0, `rgba(255,240,200,${.9 * a})`); g.addColorStop(.15, `rgba(255,232,180,${.45 * a})`); g.addColorStop(1, 'rgba(255,226,170,0)');
      c.fillStyle = g; c.fillRect(L / 2 - 1.2 * s, -3 * s, 4 * s, 3.4 * s); c.fillStyle = `rgba(255,232,176,${.16 * a})`; c.beginPath(); c.moveTo(L / 2, -.7 * s); c.lineTo(L / 2 + 13 * s, -.05 * s); c.lineTo(L / 2 + 13 * s, .3 * s); c.lineTo(L / 2, 0); c.fill();
      c.fillStyle = `rgba(255,60,44,${a})`; c.fillRect(-L / 2, -.9 * s, Math.max(1.4, .14 * s), Math.max(1.4, .2 * s));
    }
    c.restore();
  }
   
  function carFront(c, x, y, s, kind, r, col, night) {
    const C = col(kind === 5 ? (r < .5 ? [190, 52, 40] : [52, 118, 68]) : CC[(r * 8) | 0]), D = col([26, 28, 32]), G = col([92, 118, 136]), R = (a, b, w, h, f) => { c.fillStyle = f; c.fillRect(x + a * s, y - (b + h) * s, w * s, h * s); };
    const poly = (p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](x + p[i] * s, y - p[i + 1] * s); c.closePath(); c.fill(); };
    c.fillStyle = 'rgba(12,18,24,.4)'; c.beginPath(); c.ellipse(x, y, 1.15 * s, .16 * s, 0, 0, TAU); c.fill();
    const big = kind === 3 || kind === 4, hw = big ? 1.25 : kind === 2 ? .74 : .86, top = big ? 3.1 : kind === 0 ? 1.44 : 1.76;
    if (kind === 5) { R(-1.05, 0, .42, 1.5, D); R(.63, 0, .42, 1.5, D); R(-.36, .5, .72, .95, C); poly([-.75, 1.4, -.7, 2.5, .7, 2.5, .75, 1.4], C); poly([-.62, 1.5, -.58, 2.38, .58, 2.38, .62, 1.5], G); }
    else {
      R(-hw + .04, 0, .22, .5, D); R(hw - .26, 0, .22, .5, D);
      poly([-hw, .28, -hw, .95, -hw * .82, top - .06, -hw * .7, top, hw * .7, top, hw * .82, top - .06, hw, .95, hw, .28], C);
      poly(big ? [-hw * .88, 1.55, -hw * .84, 2.7, hw * .84, 2.7, hw * .88, 1.55] : [-hw * .88, .98, -hw * .7, top - .12, hw * .7, top - .12, hw * .88, .98], G);
      poly(big ? [-hw * .5, 1.55, -hw * .3, 2.7, 0, 2.7, -hw * .2, 1.55] : [-hw * .45, .98, -hw * .25, top - .12, 0, top - .12, -hw * .2, .98], 'rgba(255,255,255,.22)');
      R(-hw * .5, .42, hw, .2, D); R(-.19, .3, .38, .17, col([238, 240, 232])); R(-hw * .97, .3, hw * 1.94, .06, D);
      R(-hw * .95, .6, .34, .17, col([240, 242, 236], 1)); R(hw * .95 - .34, .6, .34, .17, col([240, 242, 236], 1));
    }
    if (night > .35) for (const q of [-1, 1]) { const X = x + q * hw * .75 * s, Y = y - .7 * s, g = c.createRadialGradient(X, Y, 0, X, Y, 1.5 * s); g.addColorStop(0, 'rgba(255,246,214,.95)'); g.addColorStop(.18, 'rgba(255,238,196,.5)'); g.addColorStop(1, 'rgba(255,230,180,0)'); c.fillStyle = g; c.fillRect(X - 1.5 * s, Y - 1.5 * s, 3 * s, 3 * s); }
  }

  const ROAD = (G, cls) => G.se.snow ? (cls === 1 || cls === 4 ? [176, 182, 192] : [206, 212, 222]) : cls === 3 && G.nr < .35 ? [150, 138, 116] : [104, 106, 108];
   
  const crossI = (x, side, d, step) => { const t = Math.tan(x[4] * Math.PI / 180), al = Math.abs(t) > 50 ? 0 : d / t; return (x[0] + (side ? -al : al)) / step; };
  const REACH = .26;

   
  P.mapGround = G => {
    const { c, M, side, dN, dF, px, yAt, W, step } = G; G.nr = 0;
    const strip = (pts, o, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, q) => { const dx = (p[2] - p[0]) * o, dy = (p[3] - p[1]) * o; c[q ? 'lineTo' : 'moveTo'](p[0] - dx, p[1] - dy); }); for (let q = pts.length - 1; q >= 0; q--) { const p = pts[q]; c.lineTo(p[2] + (p[2] - p[0]) * o, p[3] + (p[3] - p[1]) * o); } c.closePath(); c.fill(); };
    const paint = (pts, km, cls, line, shore) => {    
      if (shore) strip(pts, .7, rgb(G.air(G.se.snow ? G.lit([226, 232, 242], 1) : G.lit([104, 124, 70]), km)));    
      else if (G.se.snow) { strip(pts, .16, rgb(G.air(G.lit([250, 252, 255], 1), km))); strip(pts, .07, rgb(G.air(G.lit([170, 186, 216], 1), km))); }    
      const base = G.se.snow ? G.lit(ROAD(G, cls), 1) : G.lit(ROAD(G, cls)); c.fillStyle = rgb(G.air(base, km)); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); for (let q = pts.length - 1; q >= 0; q--) c.lineTo(pts[q][2], pts[q][3]); c.closePath(); c.fill();
      if (G.se.snow) {    
        let wR = 0; for (let q = 1; q < pts.length; q++) { const p = pts[q], o = pts[q - 1], ux = p[0] - o[0], uy = p[1] - o[1], ul = Math.hypot(ux, uy) || 1; wR = Math.max(wR, Math.abs((p[2] - p[0]) * uy - (p[3] - p[1]) * ux) / ul); } if (wR < 3) return;    
        const thr = cls === 1 || cls === 4 ? [128, 132, 142] : [160, 166, 178], at = o => { c.beginPath(); pts.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[0] + (p[2] - p[0]) * o, p[1] + (p[3] - p[1]) * o)); };
        for (const o of line ? [.17, .36, .64, .83] : [.32, .68]) { const q = .055; c.fillStyle = rgb(G.air(G.lit(thr, 1), km), .62); c.beginPath(); pts.forEach((p, z) => c[z ? 'lineTo' : 'moveTo'](p[0] + (p[2] - p[0]) * (o - q), p[1] + (p[3] - p[1]) * (o - q))); for (let z = pts.length - 1; z >= 0; z--) { const p = pts[z]; c.lineTo(p[0] + (p[2] - p[0]) * (o + q), p[1] + (p[3] - p[1]) * (o + q)); } c.closePath(); c.fill(); }
        c.strokeStyle = rgb(G.air(G.lit([246, 249, 253], 1), km), .8); c.lineWidth = clamp(wR * .035, .7, 3); at(.5); c.stroke(); return;
      }
      if (!line) return;
      c.strokeStyle = rgb(G.air(G.lit([232, 232, 224], .6), km), G.se.snow ? .25 : .8); for (const o of [.06, .94]) { c.lineWidth = Math.max(.7, Math.abs(pts[0][3] - pts[0][1] + (pts[0][2] - pts[0][0]) * .04) * .035); c.beginPath(); pts.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[0] + (p[2] - p[0]) * o, p[1] + (p[3] - p[1]) * o)); c.stroke(); }
    };
     
    for (const x of M.x) {
      const iX = x[0] / step; if (Math.abs(iX - G.pos) > G.half + 3 || x[3] || G.dN >= REACH) continue;
      G.nr = hash(Math.round(x[0] * 100), 1510); const w = WM[x[2]] / 1000, sn = Math.max(.35, Math.abs(Math.sin(x[4] * Math.PI / 180))), hw = w / 2 / sn / step, pts = [], n = 6, d1 = Math.min(dF, REACH); if ('Sl'.includes(G.landAt(Math.round(iX), G.k))) continue;
      for (let q = 0; q <= n; q++) { const d = dN * Math.pow(d1 / dN, q / n), i = crossI(x, side, d, step), a = i - hw, b = i + hw; pts.push([px(a, d), yAt(a, d), px(b, d), yAt(b, d)]); }
      if (Math.max(pts[0][0], pts[0][2], pts[n][0]) < -50 || Math.min(pts[0][0], pts[0][2], pts[n][0]) > W + 50) continue;
      paint(pts, d1, x[1], x[2] >= 3);
      if (x[2] >= 3 && x[1] <= 2 && !G.se.snow) { c.strokeStyle = rgb(G.air(G.lit([230, 196, 84], .5), d1), .8); c.lineWidth = Math.max(.8, G.f * .00015 / dN * .5); c.setLineDash([G.f * .0006 / dN, G.f * .0004 / dN]); c.beginPath(); pts.forEach((p, q) => c[q ? 'lineTo' : 'moveTo']((p[0] + p[2]) / 2, (p[1] + p[3]) / 2)); c.stroke(); c.setLineDash([]); }
    }
     
    for (const x of G.near) if (x[3] && Math.abs(x[0] / step - G.pos) < G.half + 4) for (let q = 3; q < ODS.length - 1; q++) if (ODS[q] >= dN && ODS[q] < dF) { const F = Object.assign({}, G); G.things.push({ type: 'map', fn: c2 => { F.c = c2; overSeg(F, x, q); }, x: 0, dk: ODS[q], y: 0 }); }
     
    for (const r of M.p[side]) {
      const a = Math.max(r[0], Math.floor(G.pos - G.half)), b = Math.min(r[1], Math.ceil(G.pos + G.half)); if (b <= a) continue;
      const w = Math.max(2, r[4]), wd = WM[w] / 2000, D = i => r[2][clamp(i, r[0], r[1]) - r[0]] / 1000, seg = [];
      for (let i = a; i <= b; i++) { const d = D(i), n = d - wd, q = d + wd; if (d < dN || d >= dF || d > .25) { if (seg.length > 1) draw(seg.splice(0)); seg.length = 0; continue; } seg.push([px(i, q), yAt(i, Math.min(q, dF)), px(i, n), yAt(i, Math.max(n, dN)), i, d]); }
      if (seg.length > 1) draw(seg);
      function draw(sg) {
        const km = sg[0][5]; paint(sg, km, r[3], w >= 3, G.flag(Math.round(G.pos)) !== 'b' && sg.some(p => 'Sl'.includes(G.landAt(p[4], G.k) || '-')));
        const s0 = G.f / (km * 1000);
        if (G.flag(Math.round(G.pos)) === 'b') {    
          const k = colOf(G, km), h = 1.3 * s0; c.fillStyle = k([150, 154, 156], .2); c.beginPath(); sg.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[2], p[3])); for (let q = sg.length - 1; q >= 0; q--) c.lineTo(sg[q][2], sg[q][3] + h); c.closePath(); c.fill();
          c.strokeStyle = k([226, 230, 232], .5); c.lineWidth = Math.max(1, .3 * s0); c.beginPath(); sg.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[2], p[3] - .75 * s0)); c.stroke();
          for (let n = Math.ceil(sg[0][4] / .3); n * .3 < sg[sg.length - 1][4]; n++) { const u = n * .3, d = D(Math.round(u)) - wd; c.fillStyle = k([128, 132, 134], .1); c.fillRect(px(u, d) - .7 * s0, yAt(u, Math.max(d, dN)) + h, 1.4 * s0, 2.6 * s0); }
        }
        if (w >= 3 && !G.se.snow) { c.strokeStyle = rgb(G.air(G.lit(r[3] === 1 ? [232, 200, 90] : [230, 230, 222], .5), km), .75); c.lineWidth = Math.max(.7, .16 * s0 * .4); c.setLineDash([5 * s0, 5 * s0]); c.lineDashOffset = -G.fwd * (G.pos * step * 1000 * s0) % (10 * s0); c.beginPath(); sg.forEach((p, q) => c[q ? 'lineTo' : 'moveTo']((p[0] + p[2]) / 2, (p[1] + p[3]) / 2)); c.stroke(); c.setLineDash([]); }
         
        const lo = Math.min(sg[0][4], sg[sg.length - 1][4]), hi = Math.max(sg[0][4], sg[sg.length - 1][4]);
        const at = u => { const i = clamp(Math.floor(u), lo, hi - 1), q = u - i; const d = D(i) * (1 - q) + D(i + 1) * q; return d; };
        if (r[3] <= 2) for (let n = Math.ceil(lo / .8); n * .8 < hi; n++) { const u = n * .8, d = at(u) + wd + .001; G.things.push({ type: 'map', fn: yab, x: px(u, d), dk: d, y: yAt(u, Math.min(d, dF)), key: n, red: true }); }
         
        const gap = r[3] === 4 ? .16 : r[3] === 1 ? .22 : r[3] === 2 ? .5 : 1.3, few = G.hour < 5 || G.hour >= 23 ? .25 : G.hour < 7 || G.hour >= 20 ? .55 : 1;
        for (const lane of [-1, 1]) {
          const v = (r[3] === 4 ? 88 : r[3] === 1 ? 58 : 48) / 3600, off = lane * v * ((G.now / 1000) % 360000), n0 = Math.floor((lo * step - off) / gap), n1 = Math.ceil((hi * step - off) / gap);
          for (let n = n0; n <= n1; n++) {
            const rr = hash(n * 3 + lane, 1520 + r[3]); if (rr > .72 * few) continue;
            const u = ((n + .7 * hash(n, 1530)) * gap + off) / step; if (u < lo || u > hi) continue;
            const d = at(u) - lane * wd * .5 * (side ? -1 : 1), kr = hash(n * 7 + lane, 1540); if (d < dN || d >= dF) continue;
            G.things.push({ type: 'map', fn: car, x: px(u, d), dk: d, y: yAt(u, d), dir: lane * G.fwd, kind: kr < .36 ? 0 : kr < .66 ? 1 : kr < .8 ? 2 : kr < .95 ? 3 : r[3] === 3 ? 2 : 4, r: hash(n, 1550), key: n });
          }
        }
      }
    }
  };
  const colOf = (env, km) => (a, emi) => rgb(env.air(env.lit(a, emi || .1), km));
  const car = (c, th, env) => { const s = env.f / (th.dk * 1000); if (th.x < -12 * s || th.x > env.W + 12 * s) return; if (s < 1.2) { c.fillStyle = colOf(env, th.dk)(CC[(th.r * 8) | 0]); c.fillRect(th.x - 2.2 * s, th.y - 1.5 * s, 4.4 * s, 1.4 * s); return; } carSide(c, th.x, th.y, s, th.dir, th.kind, th.r, colOf(env, th.dk), env.night, th.dk); };
  const yab = (c, th, env) => {
    const s = env.f / (th.dk * 1000), k = colOf(env, th.dk), h = 5 * s; if (h < 5 || th.x < -40 || th.x > env.W + 40) return; const w = Math.max(1, .11 * s);
    for (let q = 0; q < 6; q++) { c.fillStyle = k(q & 1 ? [238, 238, 234] : [206, 56, 44], .4); c.fillRect(th.x - w / 2, th.y - h * (q + 1) / 6, w, h / 6 + .5); }
    if (s > 3) { const a = .42 * s; c.fillStyle = k([216, 58, 44], .5); c.beginPath(); c.moveTo(th.x - a, th.y - h); c.lineTo(th.x + a, th.y - h); c.lineTo(th.x + a, th.y - h + a * .9); c.lineTo(th.x, th.y - h + a * 2); c.lineTo(th.x - a, th.y - h + a * .9); c.fill(); }
  };
  P.mapThing = (c, th, env) => th.fn(c, th, env);
   
  P.mapOn = (G, x, dk, pad) => {
    const i = G.pos + G.fwd * (x - G.W / 2) * dk / (G.f * G.step), m = pad / 1000;
    for (const r of G.M.p[G.side]) if (i >= r[0] - .3 && i <= r[1] + .3) { const d = r[2][clamp(Math.round(i), r[0], r[1]) - r[0]] / 1000; if (Math.abs(dk - d) < WM[Math.max(2, r[4])] / 2000 + m) return true; }
    if (dk < REACH) for (const q of G.near) if (Math.abs(i - crossI(q, G.side, dk, G.step)) * G.step < WM[q[2]] / 2000 / Math.max(.35, Math.abs(Math.sin(q[4] * Math.PI / 180))) + m) return true;
    return false;
  };

   
  const isGate = (G, x) => { const i = Math.round(x[0] / G.step), a = G.flag(i); return !x[3] && x[1] !== 4 && !'btvc'.includes(a || '-') && x[2] <= 4 && x[4] > 48 && x[4] < 132; };    
   
  P.mapCut = G => {
    let any = false; const { c, W, H, px, side, step } = G;
    for (const x of G.near) {
      if (!isGate(G, x)) continue;
      const sn = Math.max(.5, Math.abs(Math.sin(x[4] * Math.PI / 180))), hw = WM[x[2]] / 2000 / sn / step + .004, e = d => { const i = crossI(x, side, d, step), a = px(i - hw, d), b = px(i + hw, d); return a < b ? [a, b] : [b, a]; };
      const a = e(.0125), b = e(.0075), z = e(.0025), y0 = G.yAt(crossI(x, side, .0125, step), .0125), y1 = py1(G, .0075), l = Math.min(a[0], b[0]), r = Math.max(a[1], b[1]); if (Math.min(l, z[0]) > W || Math.max(r, z[1]) < 0) continue;
      if (!any) { c.save(); c.beginPath(); c.rect(-10, -10, W + 20, H + 20); } any = true;
      c.moveTo(l, G.hz); c.lineTo(l, y0); c.lineTo(b[0], y1); c.lineTo(z[0], H + 9); c.lineTo(z[1], H + 9); c.lineTo(b[1], y1); c.lineTo(r, y0); c.lineTo(r, G.hz); c.closePath();
    }
    if (any) c.clip('evenodd'); return any;
  };
  const py1 = (G, d) => Math.min(G.H, G.py(G.eye - 3.15, d));
  P.mapFront = G => {
    const { c, W, H, f, side, step, px, py, eye } = G, K = .62, now = G.now;
    for (const x of G.near) {
      const iX = x[0] / step, X12 = px(crossI(x, side, .012, step), .012); if (x[3]) { over(G, x); continue; }
      if (!isGate(G, x)) continue;
      const w = WM[x[2]] / 1000, sn = Math.max(.5, Math.abs(Math.sin(x[4] * Math.PI / 180))), hw = w / 2 / sn / step, zr = eye - 3.15, col = colOf(G, .01), pts = [];
      for (const d of [.0125, .009, .0065, .0045, .003, .002]) { const i = crossI(x, side, d, step), q = clamp((.0125 - d) / .008, 0, 1), y = d === .0125 ? G.yAt(i, .0125) : (G.yAt(i, .0125) - py(zr, .0125)) * (1 - q) + py(zr, d); pts.push([px(i - hw, d), Math.min(y, H + 4), px(i + hw, d)]); if (y > H) break; }
      if (Math.max(...pts.map(p => Math.max(p[0], p[2]))) < -260 || Math.min(...pts.map(p => Math.min(p[0], p[2]))) > W + 260) continue;
      c.fillStyle = rgb(G.lit(G.se.snow ? [170, 174, 182] : [92, 94, 97], .2)); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); for (let q = pts.length - 1; q >= 0; q--) c.lineTo(pts[q][2], pts[q][1]); c.closePath(); c.fill();
       
      { const d = .0105, i = crossI(x, side, d, step), y = pts[0][1] + 4; c.fillStyle = rgb(G.lit([236, 236, 230], .5), .85); c.fillRect(Math.min(px(i - hw, d), px(i + hw, d)), y, Math.abs(px(i + hw, d) - px(i - hw, d)), 4); }
       
      const nr = Math.round(x[0] * 1000), few = G.hour < 5 || G.hour >= 23 ? .2 : 1, nc = x[1] <= 2 ? 1 + ((hash(nr, 1601) * 3) | 0) : hash(nr, 1602) < (x[2] >= 3 ? .5 : .28) ? 1 : 0;
      for (let q = nc - 1; q >= 0; q--) { if (hash(nr + q, 1603) > few) continue; const d = .0145 + q * .0068, i = crossI(x, side, d, step) + (x[2] >= 3 ? (side ? -1 : 1) * hw * .5 : 0), s = f / (d * 1000) * .9, kr = hash(nr + q, 1604), farm = 'fp'.includes(G.landAt(Math.round(iX), 1)) && !G.se.snow;
        carFront(c, px(i, d), G.yAt(i, d) + 2, s, x[2] === 2 && farm && kr < .4 ? 5 : kr < .4 ? 0 : kr < .75 ? 1 : kr < .9 || x[2] < 3 ? 2 : 3, hash(nr + q, 1605), colOf(G, .015), G.night); }
       
      const dg = .0068, s = f / (dg * 1000) * K, on = Math.floor(now / 420) & 1, yg = Math.min(H - 10, py(zr, .0095));
      const e0 = px(crossI(x, side, dg, step) - hw, dg), e1 = px(crossI(x, side, dg, step) + hw, dg), a = Math.min(e0, e1) - .5 * s, b = Math.max(e0, e1) + .5 * s;
      const barY = yg - .95 * s, seg = .42 * s; for (let q = 0; a + q * seg < b; q++) { c.fillStyle = col(q & 1 ? [34, 34, 36] : [244, 200, 40], .4); c.fillRect(a + q * seg, barY, Math.min(seg, b - a - q * seg) + .5, .085 * s); }
      for (const X of [a, b]) {
        c.fillStyle = 'rgba(12,16,20,.35)'; c.beginPath(); c.ellipse(X, yg, .4 * s, .07 * s, 0, 0, TAU); c.fill();
        const n = 9, hh = 3.1 * s; for (let q = 0; q < n; q++) { c.fillStyle = col(q & 1 ? [40, 40, 42] : [240, 196, 44], .3); c.fillRect(X - .055 * s, yg - hh * (q + 1) / n, .11 * s, hh / n + .5); }
        c.fillStyle = col([70, 74, 78]); c.fillRect(X - .16 * s, yg - 1.15 * s, .32 * s, .5 * s);
        for (const q of [-1, 1]) { const lx = X + q * .27 * s, ly = yg - 2.2 * s, hot = (q > 0) === !!on; c.fillStyle = col([24, 24, 26]); c.beginPath(); c.arc(lx, ly, .2 * s, 0, TAU); c.fill(); c.fillStyle = hot ? 'rgb(255,58,40)' : col([96, 26, 24]); c.beginPath(); c.arc(lx, ly, .125 * s, 0, TAU); c.fill();
          if (hot) { const g = c.createRadialGradient(lx, ly, 0, lx, ly, (.5 + .9 * G.night) * s); g.addColorStop(0, `rgba(255,80,56,${.4 + .3 * G.night})`); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.fillRect(lx - 1.5 * s, ly - 1.5 * s, 3 * s, 3 * s); } }
        c.save(); c.translate(X, yg - 2.85 * s); for (const q of [-1, 1]) { c.save(); c.rotate(q * .62); for (let z = 0; z < 6; z++) { c.fillStyle = col(z & 1 ? [36, 36, 38] : [244, 202, 48], .35); c.fillRect((-.6 + z * .2) * s, -.075 * s, .2 * s + .5, .15 * s); } c.restore(); } c.restore();
      }
    }
  };
   
   
  const ODS = [.0035, .006, .01, .018, .03, .045, .065, .09, .12, .15, .18];
  function overSeg(G, x, q) {    
    const { c, W, side, step, px, py, eye, f } = G, w = WM[x[2]] / 1000, sn = Math.max(.5, Math.abs(Math.sin(x[4] * Math.PI / 180))), hw = w / 2 / sn / step, z0 = eye + 3.4, zg = d => { const e = Math.max(.013, d); return G.zAt(crossI(x, side, e, step), e); };
    const end = zg(ODS[ODS.length - 1]), z = d => { const u = clamp((d - .055) / .125, 0, 1); return z0 + (end - 1.6 - z0) * u; }, P0 = d => { const i = crossI(x, side, d, step); return { d, a: px(i - hw, d), b: px(i + hw, d), y: py(z(d), d), t: py(z(d) + 1.9, d), g: py(zg(d), d) }; }, p = P0(ODS[q]), n = P0(ODS[q + 1]);
    if (Math.max(p.a, p.b, n.a, n.b) < -30 || Math.min(p.a, p.b, n.a, n.b) > W + 30) return;
    const quad = (a, b, d, e, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.fill(); }, col = colOf(G, p.d);
    if (q >= 2 && p.g - p.y > 3) for (const o of [.2, .8]) { const X = p.a + (p.b - p.a) * o, pw = Math.max(1.5, f * .0011 / p.d); c.fillStyle = col([150, 150, 146], .2); c.fillRect(X - pw / 2, p.y, pw, p.g - p.y); c.fillStyle = 'rgba(20,26,34,.25)'; c.fillRect(X, p.y, pw / 2, p.g - p.y); }
    if (p.y < n.y) quad([p.a, p.y], [p.b, p.y], [n.b, n.y + .6], [n.a, n.y + .6], col([92, 94, 96], .1));    
    const near = G.pos < x[0] / step - hw ? 'a' : G.pos > x[0] / step + hw ? 'b' : ''; if (!near) return;    
    quad([p[near], p.y], [p[near], p.t], [n[near], n.t], [n[near], n.y], col(G.se.snow ? [196, 200, 206] : [178, 178, 172], .2));
    quad([p[near], p.y], [p[near], p.y + (p.t - p.y) * .4], [n[near], n.y + (n.t - n.y) * .4], [n[near], n.y], 'rgba(30,36,44,.3)');
  }
  const over = (G, x) => { for (let q = 2; q >= 0; q--) overSeg(G, x, q); };
  

   
  const cars = new Map(), CH = 200, ZT = 1.08, ZB = -1.62, PM = CH / (ZT - ZB);    
  function carSprite(kind, v, night, G) {
    const nb = Math.round(night * 4), key = kind + v + '|' + nb + '|' + Math.round(G.lit([255, 255, 255])[2] / 24); let q = cars.get(key); if (q) return q;
    const mk = () => { const x = document.createElement('canvas'); x.width = Math.round(20 * PM); x.height = CH; return x; }, a = mk(), g = a.getContext('2d'), W = a.width, y = z => (ZT - z) * PM, n = nb / 4, col = (b, e = .15) => rgb(G.lit(b, e));
    const box = (m0, m1, z0, z1, k) => { g.fillStyle = k; g.fillRect(m0 * PM, y(z1), (m1 - m0) * PM, (z1 - z0) * PM); }, ex = kind === 'e', R0 = q2 => hash(v * 97 + q2, 1710);
    { const gr = g.createLinearGradient(0, y(.9), 0, y(-1.1)), b = ex ? [240, 242, 244] : [200, 206, 210]; gr.addColorStop(0, col(mix(b, [120, 130, 142], .35))); gr.addColorStop(.12, col(b, .3)); gr.addColorStop(.7, col(mix(b, [150, 158, 166], .15), .2)); gr.addColorStop(1, col(mix(b, [90, 98, 108], .45))); g.fillStyle = gr; g.fillRect(0, y(.9), W, 2 * PM); }
    box(0, 20, .9, ZT, col([112, 118, 126])); for (let k = 0; k < 4; k++) box(1.5 + k * 4.6, 4.2 + k * 4.6, .95, 1.06, col([92, 98, 106]));    
    if (ex) { box(0, 20, -.68, -.46, col([104, 82, 160])); box(0, 20, -.74, -.69, col([232, 196, 84])); } else { box(0, 20, -.7, -.5, col([58, 146, 82])); box(0, 20, .66, .74, col([58, 146, 82])); }
    box(0, 20, ZB, -1.1, col([46, 50, 56])); for (const m of [2.6, 15.4]) { for (const d of [0, 1.9]) { g.fillStyle = col([30, 32, 36]); g.beginPath(); g.arc((m + d) * PM, y(-1.42), .36 * PM, 0, TAU); g.fill(); } } for (let k = 0; k < 4; k++) box(6 + k * 2, 7.6 + k * 2, -1.5, -1.12, col([64, 70, 76]));
    const W0 = 2.55, wn = ex ? 8 : 4, pitch = 14.9 / wn, ww = pitch - (ex ? .55 : .42);
    for (let k = 0; k < wn; k++) {
      const m0 = W0 + k * pitch, m1 = m0 + ww; g.save(); g.beginPath(); g.rect(m0 * PM, y(.52), ww * PM, .9 * PM); g.clip();
      const gr = g.createLinearGradient(0, y(.52), 0, y(-.38)), hi = [255, 240, 206]; gr.addColorStop(0, rgb(mix(G.lit([70, 84, 98]), hi, n * .95))); gr.addColorStop(1, rgb(mix(G.lit([104, 116, 124]), [226, 196, 150], n * .9))); g.fillStyle = gr; g.fillRect(m0 * PM, y(.52), ww * PM, .9 * PM);
      box(m0, m1, .34, .4, rgb(mix(G.lit([150, 156, 160]), [250, 250, 244], n), .7));    
      for (let m = Math.floor(m0 / .92) * .92; m < m1; m += .92) {    
        const st = ex ? [66, 78, 128] : [70, 112, 96]; g.fillStyle = rgb(mix(G.lit(st), mix(st, [255, 220, 170], .3), n * .8)); g.beginPath(); g.ellipse((m + .2) * PM, y(-.36), .2 * PM, .5 * PM, 0, 0, TAU); g.fill();
        if (R0(Math.round(m * 10)) < .45) { const px = (m + .48) * PM, sk = [222, 188, 160], hr = R0(m * 7 + 3) < .7 ? [44, 38, 38] : [150, 140, 134], cl = [[70, 82, 104], [150, 74, 66], [188, 180, 164], [84, 104, 84]][(R0(m * 3 + 1) * 4) | 0], f2 = b => rgb(mix(G.lit(b), b, n * .8)); g.fillStyle = f2(cl); g.beginPath(); g.ellipse(px, y(-.42), .24 * PM, .3 * PM, 0, 0, TAU); g.fill(); g.fillStyle = f2(sk); g.beginPath(); g.ellipse(px, y(-.02), .095 * PM, .125 * PM, 0, 0, TAU); g.fill(); g.fillStyle = f2(hr); g.beginPath(); g.ellipse(px + .02 * PM, y(.05), .11 * PM, .1 * PM, 0, Math.PI * .9, TAU + .3); g.fill(); }
      }
      if (n < .6) { const sk2 = g.createLinearGradient(m0 * PM, 0, m1 * PM, 0); sk2.addColorStop(0, `rgba(190,216,236,${.5 * (1 - n)})`); sk2.addColorStop(.5, `rgba(190,216,236,${.16 * (1 - n)})`); sk2.addColorStop(1, `rgba(190,216,236,${.42 * (1 - n)})`); g.fillStyle = sk2; g.fillRect(m0 * PM, y(.52), ww * PM, .9 * PM); }
      g.restore(); g.strokeStyle = col([52, 58, 66]); g.lineWidth = .045 * PM; g.strokeRect(m0 * PM, y(.52), ww * PM, .9 * PM);
    }
    for (const m of ex ? [1.35, 18.6] : [1.3, 9.95, 18.6]) { box(m - .58, m + .58, -1.08, .68, col(ex ? [226, 230, 234] : [186, 192, 198])); box(m - .3, m + .3, -.05, .5, rgb(mix(G.lit([84, 102, 118]), [255, 238, 200], n * .9))); g.strokeStyle = col([110, 116, 124]); g.lineWidth = 1; g.strokeRect((m - .58) * PM, y(.68), 1.16 * PM, 1.76 * PM); }
    box(0, .22, ZB, .92, col([26, 30, 36])); box(19.78, 20, ZB, .92, col([26, 30, 36]));    
     
    q = mk(); const b = q.getContext('2d'), N = 24; for (let k = 0; k < N; k++) { b.globalAlpha = 1 / (k + 1); const dx = (k / (N - 1) - .5) * 1.1 * PM; b.drawImage(a, dx, 0); b.drawImage(a, dx > 0 ? dx - W : dx + W, 0); }
    if (cars.size > 18) cars.clear(); cars.set(key, q); return q;
  }
  P.passTrain = (G, list) => {
    const { c, W, H, f, hz, night } = G, s = f / 4.3 * .8, dir = G.ahead, X = m => W / 2 + dir * m * s, y0 = hz - ZT * s, hh = (ZT - ZB) * s; let vis = 0;
    for (const q of list) {
      const kd = q.kind === 'express' ? 'e' : 'l', n = Math.round(q.len / 20), xa = X(q.s), xb = X(q.s + q.len), x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
      if (Math.abs(q.s) < 500) carSprite(kd, q.seed % 3, night, G);    
      if (x1 < -80 || x0 > W + 80) continue; vis = Math.max(vis, (Math.min(W, x1) - Math.max(0, x0)) / W);
      for (let i = 0; i < n; i++) { const a = X(q.s + i * 20), b = X(q.s + (i + 1) * 20), u = Math.min(a, b), v = Math.max(a, b); if (v < 0 || u > W) continue; c.drawImage(carSprite(kd, (q.seed + i) % 3, night, G), u, y0, v - u + .6, hh); }
      c.fillStyle = rgb(G.lit([40, 44, 50], .1)); if (y0 + hh < H) c.fillRect(Math.max(0, x0), y0 + hh - 1, Math.min(W, x1) - Math.max(0, x0), H - y0 - hh + 2);
      if (night > .3) { const gr = c.createLinearGradient(0, hz + .5 * s, 0, H); gr.addColorStop(0, `rgba(255,232,186,${.14 * night})`); gr.addColorStop(1, 'rgba(255,232,186,0)'); c.fillStyle = gr; c.fillRect(Math.max(0, x0), hz + .5 * s, Math.min(W, x1) - Math.max(0, x0), H - hz); }
       
      for (const [x, front] of [[xa, true], [xb, false]]) if (x > -2 * s && x < W + 2 * s) { const e = (front ? -dir : dir) * .9 * s, gr = c.createLinearGradient(x, 0, x + e, 0), b0 = G.lit(kd === 'e' ? [120, 126, 140] : [150, 158, 164], .2); gr.addColorStop(0, rgb(b0)); gr.addColorStop(.72, rgb(b0)); gr.addColorStop(1, rgb(b0, .25)); c.fillStyle = gr; c.beginPath(); c.moveTo(x, y0 + .14 * s); c.bezierCurveTo(x + e * .5, y0 + .2 * s, x + e * .85, hz - .3 * s, x + e, hz + 1.5 * s); c.lineTo(x, hz + 1.5 * s); c.fill(); if (front) { const hx = x + e * .7, hy = hz + .95 * s, g = c.createRadialGradient(hx, hy, 0, hx, hy, 1.4 * s); g.addColorStop(0, `rgba(255,248,226,${.45 + .5 * night})`); g.addColorStop(1, 'rgba(255,240,206,0)'); c.fillStyle = g; c.fillRect(hx - 1.4 * s, hy - 1.4 * s, 2.8 * s, 2.8 * s); } }
    }
    return vis;
  };
   
  const CN = { 1: '国道', 2: '道道', 4: '高速道路' };
  P.mapRoadWord = (M, i, side) => { const r = M && M.road(i, side); return r && CN[r[3]] && r[2][i - r[0]] < 140 && r[1] - r[0] >= 8 ? CN[r[3]] + 'と並んで走る' : ''; };
  P.mapGate = (M, kmAt, flag, step, range) => { if (!M) return null; for (const x of M.x) if (Math.abs(x[0] - kmAt) < range && isGate({ flag, step }, x)) return x; return null; };
})();
