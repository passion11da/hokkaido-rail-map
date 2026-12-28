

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
    const L = LEN[kind] * s, body = CC[(r * 8) | 0], C = col(body), D = col([28, 30, 34]), G = col([88, 112, 130]), fine = s > 7;
    c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1);
    c.fillStyle = 'rgba(14,20,26,.34)'; c.beginPath(); c.ellipse(0, 0, L * .54, Math.max(1, .2 * s), 0, 0, TAU); c.fill();
    const poly = (p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i] * s, -p[i + 1] * s); c.closePath(); c.fill(); };
    const R = (a, b, w, h, f) => { c.fillStyle = f; c.fillRect(a * s, -(b + h) * s, w * s, h * s); }, SH = 'rgba(16,24,40,.2)', HI = 'rgba(255,255,255,.22)', LN = 'rgba(16,24,40,.34)';
    let wh = [-1.35, 1.35], wr = .33;
    const small = (hood, door) => { R(-2.2, .3, 4.4, .26, SH); if (fine) { for (const q of door) R(q, .34, .035, .68, LN); R(-2.1, .86, 3.9, .035, HI); R(-.12, .74, .2, .05, LN); } R(hood, .62, .24, .17, col([244, 242, 226], .3)); R(-2.22, .66, .16, .22, col([190, 40, 36], .3)); };
    if (kind === 0) { poly([-2.2, .3, -2.2, .85, -1.75, .95, -1.2, 1.42, .35, 1.42, 1.05, .95, 2.05, .8, 2.2, .3], C); poly([-1.5, .95, -1.08, 1.33, -.32, 1.33, -.32, .95], G); poly([-.22, .95, -.22, 1.33, .3, 1.33, .85, .95], G); poly([-1.3, .95, -.94, 1.33, -.74, 1.33, -1.1, .95], HI); poly([.1, .95, .24, 1.33, .3, 1.33, .4, .95], HI); small(1.94, [-1.1, -.27, .84]); }
    else if (kind === 1) { poly([-2.2, .3, -2.25, 1, -2, 1.75, .7, 1.75, 1.45, 1.05, 2.15, .9, 2.25, .3], C); poly([-2.02, 1.05, -1.86, 1.62, -.9, 1.62, -.9, 1.05], G); poly([-.8, 1.05, -.8, 1.62, .1, 1.62, .1, 1.05], G); poly([.2, 1.05, .2, 1.62, .66, 1.62, 1.2, 1.05], G); poly([-1.8, 1.05, -1.6, 1.62, -1.36, 1.62, -1.56, 1.05], HI); poly([-.6, 1.05, -.4, 1.62, -.2, 1.62, -.4, 1.05], HI); if (fine) R(-1.7, 1.75, 2.2, .06, LN); small(1.98, [-.86, .14, 1.16]); }
    else if (kind === 2) {    
      poly([-1.7, .4, -1.7, .98, .55, .98, .55, .4], col([222, 226, 228])); R(-1.7, .4, 2.25, .16, SH); if (fine) { for (const q of [-.96, -.2]) R(q, .46, .04, .5, LN); R(-1.66, .9, 2.2, .04, HI); } R(.44, .98, .07, .7, col([120, 126, 130]));
      poly([.6, .3, .6, 1.75, 1.35, 1.75, 1.7, .95, 1.7, .3], col([236, 238, 238])); poly([.72, 1.05, .72, 1.62, 1.28, 1.62, 1.55, 1.05], G); poly([.86, 1.05, 1.0, 1.62, 1.14, 1.62, 1.0, 1.05], HI); R(.6, .3, 1.1, .22, SH); if (fine) R(1.18, .4, .035, .6, LN); R(1.54, .6, .16, .16, col([244, 242, 226], .3)); wh = [-1.05, 1.15]; wr = .27;
    }
    else if (kind === 3) {    
      const RB = (a, b, z0, z1, gap, w, f) => { if (gap * s < 3.5) return; c.fillStyle = f; for (let q = a; q <= b; q += gap) c.fillRect(q * s, -z1 * s, Math.max(.7, w * s), (z1 - z0) * s); };
      if (r < .4) {    
        R(-5.5, 1.05, 8.6, 2.45, col([226, 230, 233])); R(-5.5, 1.05, 8.6, .8, 'rgba(40,58,86,.12)'); RB(-5.1, 2.9, 1.2, 3.36, .42, .05, 'rgba(50,66,92,.17)'); R(-5.5, 1.75, 8.6, .3, col(r < .2 ? [58, 104, 156] : [72, 136, 92])); R(-5.5, 3.36, 8.6, .14, col([246, 248, 249])); R(-5.5, 1.05, 8.6, .14, col([150, 158, 166])); for (const q of [-5.5, 2.96]) R(q, 1.05, .14, 2.45, col([168, 176, 184]));
      } else if (r < .7) {    
        c.fillStyle = col([104, 128, 100]); c.beginPath(); c.moveTo(-5.2 * s, -1.6 * s); c.bezierCurveTo(-5.3 * s, -2.75 * s, -4.9 * s, -2.7 * s, -3.6 * s, -2.75 * s); c.bezierCurveTo(-2 * s, -2.95 * s, -.8 * s, -2.7 * s, .6 * s, -2.8 * s); c.bezierCurveTo(2.4 * s, -2.86 * s, 2.7 * s, -2.7 * s, 2.7 * s, -1.6 * s); c.fill();
        c.strokeStyle = 'rgba(16,30,30,.3)'; c.lineWidth = Math.max(.7, .05 * s); c.beginPath(); for (const q of [-4.2, -2.6, -1, .6, 1.9]) { c.moveTo(q * s, -2.72 * s); c.quadraticCurveTo((q + .16) * s, -2.2 * s, (q - .05) * s, -1.7 * s); } c.stroke();
        poly([-5, 2.52, -3.6, 2.68, -1, 2.72, 2.4, 2.7, 2.4, 2.56, -1, 2.56, -3.6, 2.5], HI); R(2.86, 1.05, .16, 1.95, col([110, 120, 132]));
        R(-5.5, 1.05, 8.5, .8, col([62, 104, 156])); R(-5.5, 1.05, 8.5, .24, SH); R(-5.5, 1.76, 8.5, .09, col([112, 150, 194])); RB(-5.5, 3, 1.05, 1.85, 2.12, .12, col([44, 76, 120])); RB(-5.0, 2.8, 1.2, 1.74, .53, .05, 'rgba(14,26,52,.2)');
      } else {    
        c.fillStyle = col([104, 84, 62]); c.beginPath(); c.moveTo(-5 * s, -2.3 * s); c.quadraticCurveTo(-3.4 * s, -2.95 * s, -1.6 * s, -2.78 * s); c.quadraticCurveTo(.6 * s, -3.1 * s, 2.4 * s, -2.3 * s); c.fill();
        poly([-5.5, 1.2, -5.3, 2.45, 2.7, 2.45, 2.7, 2.85, 3.5, 2.95, 3.5, 2.8, 2.95, 2.7, 2.95, 1.05, -5.2, 1.05], col([198, 160, 84])); R(-5.4, 1.05, 8.35, .34, SH); R(-5.32, 2.33, 8.1, .12, col([226, 196, 128])); RB(-4.6, 2.4, 1.1, 2.34, 1.12, .16, col([164, 128, 62])); RB(-4.44, 2.5, 1.1, 2.34, 1.12, .05, 'rgba(30,24,20,.22)');
      }
      R(-5.4, .72, 10.6, .33, D); if (fine) { R(-2.4, .42, 3, .07, col([150, 156, 162])); R(-2.4, .6, 3, .07, col([150, 156, 162])); for (const q of [-4.9, -2.2, .4, 2.7]) R(q, .98, .16, .1, col([244, 160, 52], .5)); } R(1.95, .42, .9, .42, col([128, 134, 140]));
      poly([3.3, .5, 3.3, 2.95, 3.5, 3.05, 4.8, 3.05, 5, 2.95, 5.42, 1.8, 5.5, 1.6, 5.5, .5], C); poly([3.78, 1.82, 3.78, 2.74, 4.82, 2.74, 5.16, 1.82], G); poly([4, 1.82, 4.24, 2.74, 4.5, 2.74, 4.26, 1.82], HI); R(3.3, .5, 2.2, .4, SH); R(3.3, 2.88, 1.6, .08, HI);
      if (fine) { R(3.66, .95, .04, 1.95, LN); R(4.98, .95, .04, .9, LN); R(3.78, 1.55, .24, .06, LN); R(5.12, 1.9, .13, .6, D); } R(5.24, .82, .26, .22, col([244, 242, 226], .3)); R(4.9, .44, .62, .16, col([206, 210, 212])); R(-5.5, .82, .12, .26, col([200, 40, 34], .4)); wh = [-4.35, -3.2, 1.35, 4.35]; wr = .52;
    }
    else if (kind === 4) {
      const lit4 = night > .4 ? col([250, 226, 166], 1) : G; poly([-5.2, .4, -5.2, 2.95, -5.05, 3.1, 4.9, 3.1, 5.12, 2.7, 5.2, 1.4, 5.2, .4], col([236, 234, 226])); R(-5.2, .85, 10.4, .42, col([196, 64, 52])); R(-5.2, .4, 10.4, .3, SH); R(-5.05, 3, 9.9, .07, HI); R(-3.6, 3.1, 1.9, .16, col([206, 206, 200]));
      R(-4.95, 1.5, 9.95, 1.2, D); for (let q = 0; q < 7; q++) { const a = -4.88 + q * 1.33; if (q === 5) continue; R(a, 1.58, 1.21, 1.04, lit4); poly([a + .2, 1.58, a + .5, 2.62, a + .75, 2.62, a + .45, 1.58], 'rgba(255,255,255,.14)'); } R(1.78, .5, 1.2, 2.2, col([214, 212, 204])); R(1.86, .62, .5, 1.98, lit4); R(2.42, .62, .5, 1.98, lit4); poly([4.5, 1.55, 4.5, 2.64, 4.98, 2.64, 5.1, 1.55], lit4); R(5, .7, .2, .2, col([244, 242, 226], .3)); wh = [-3.1, 3.75]; wr = .48;
    }
    else { const T = col(r < .5 ? [190, 52, 40] : r < .75 ? [52, 118, 68] : [44, 92, 150]); poly([-.3, .7, -.3, 1.35, 1.9, 1.3, 2, .7], T); poly([-1.4, .8, -1.4, 1.4, -1.2, 2.55, .1, 2.55, .1, .9], T); poly([-1.2, 1.4, -1.05, 2.4, -.05, 2.4, -.05, 1.4], G); wh = null; for (const [a, b] of [[-.9, .85], [1.45, .5]]) { c.fillStyle = D; c.beginPath(); c.arc(a * s, -b * s, b * s, 0, TAU); c.fill(); c.fillStyle = col([214, 178, 60]); c.beginPath(); c.arc(a * s, -b * s, b * .45 * s, 0, TAU); c.fill(); } }
    if (wh) for (const a of wh) { const X = a * s, Y = -wr * s, q = (o, f) => { c.fillStyle = f; c.beginPath(); c.arc(X, Y, wr * o * s, 0, TAU); c.fill(); }; if (kind !== 3) { c.fillStyle = 'rgba(16,20,28,.6)'; c.beginPath(); c.arc(X, Y, wr * 1.22 * s, Math.PI, TAU); c.fill(); } q(1, D); if (s > 5) { q(.56, col([176, 180, 184])); if (fine) q(.2, D); } }
    if (night > .35) {    
      const a = Math.min(1, night * 1.2), hx = L / 2 - .1 * s, hy = -.7 * s, q = 1.7 * s, g = c.createRadialGradient(hx, hy, 0, hx, hy, q); g.addColorStop(0, `rgba(255,244,212,${.95 * a})`); g.addColorStop(.14, `rgba(255,234,186,${.5 * a})`); g.addColorStop(.45, `rgba(255,228,174,${.13 * a})`); g.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = g; c.beginPath(); c.arc(hx, hy, q, 0, TAU); c.fill();
      const bl = c.createLinearGradient(hx, 0, hx + 12 * s, 0); bl.addColorStop(0, `rgba(255,232,176,${.34 * a})`); bl.addColorStop(1, 'rgba(255,232,176,0)'); c.fillStyle = bl; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 12 * s, -.35 * s); c.lineTo(hx + 12 * s, .45 * s); c.lineTo(hx, .1 * s); c.fill();
      c.fillStyle = `rgba(255,60,44,${a})`; c.fillRect(-L / 2, -.9 * s, Math.max(1.4, .14 * s), Math.max(1.4, .2 * s));
    }
    c.restore();
  }
   
  function carFront(c, x, y, s, kind, r, col, night, B) {
    const C = col(kind === 5 ? (r < .5 ? [190, 52, 40] : [52, 118, 68]) : CC[(r * 8) | 0]), D = col([26, 28, 32]), G = col([92, 118, 136]), R = (a, b, w, h, f) => { c.fillStyle = f; c.fillRect(x + a * s, y - (b + h) * s, w * s, h * s); };
    const poly = (p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](x + p[i] * s, y - p[i + 1] * s); c.closePath(); c.fill(); };
    const big = kind === 3 || kind === 4, hw = big ? 1.25 : kind === 2 ? .74 : .86, top = big ? 3.1 : kind === 0 ? 1.44 : 1.76;
    const sg = B && B.x > x ? 1 : -1, vis = B ? sg * (B.x - x) + hw * (B.s - s) : 0;    
    c.fillStyle = 'rgba(12,18,24,.4)'; c.beginPath(); if (vis > .1 * s) { c.moveTo(x - sg * hw * 1.2 * s, y + .1 * s); c.lineTo(x + sg * hw * 1.15 * s, y + .12 * s); c.lineTo(B.x + sg * hw * 1.3 * B.s, B.y + .06 * B.s); c.lineTo(B.x, B.y); } else c.ellipse(x, y, 1.15 * s, .16 * s, 0, 0, TAU); c.fill();
    if (vis > .1 * s && kind !== 5) {
      const q = (u, z) => { const S = s + (B.s - s) * u, inn = Math.max(0, (z - .95) / (top - .95)) * .22 * hw; return [x + (B.x - x) * u + sg * (hw - inn) * S, y + (B.y - y) * u - z * S]; }, face = (p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) { const a = q(p[i], p[i + 1]); c[i ? 'lineTo' : 'moveTo'](a[0], a[1]); } c.closePath(); c.fill(); };
      const base = CC[(r * 8) | 0], S1 = col(base.map(v => v * .8)), S2 = 'rgba(16,24,40,.2)';
      if (big) { face([.24, .8, .24, 3.35, 1, 3.35, 1, .8], col([204, 210, 216])); face([.24, .8, .24, 1.2, 1, 1.2, 1, .8], S2); for (let z = .3; z < .98; z += .085) face([z, 1.2, z, 3.2, z + .012, 3.2, z + .012, 1.2], 'rgba(40,56,84,.2)'); face([0, .3, 0, top, .2, top, .2, .3], S1); face([.03, 1.6, .03, 2.7, .15, 2.7, .15, 1.6], G); }
      else if (kind === 2) { face([.4, .4, .4, .95, 1, .95, 1, .4], col([196, 202, 206])); face([0, .28, 0, .95, .06, top, .38, top, .38, .28], S1); face([.07, 1, .1, 1.6, .33, 1.6, .33, 1], G); }
      else if (kind === 0) { face([0, .28, 0, .82, .28, .95, .42, top, .84, top, 1, .95, 1, .28], S1); face([.34, .97, .45, top - .1, .62, top - .1, .62, .97], G); face([.65, .97, .65, top - .1, .82, top - .1, .91, .97], G); }
      else { face([0, .28, 0, .9, .16, 1.05, .28, top, .97, top, 1, 1, 1, .28], S1); face([.23, 1.05, .32, top - .14, .5, top - .14, .5, 1.05], G); face([.53, 1.05, .53, top - .14, .72, top - .14, .72, 1.05], G); face([.75, 1.05, .75, top - .14, .93, top - .14, .95, 1.05], G); }
      face([0, .28, 0, .5, 1, .5, 1, .28], S2); const wl = vis / (big ? 8 : 4) * .36 * (big ? 1.5 : 1); for (const u of big ? [.13, .74, .86] : [.2, .8]) { const a = q(u, big ? .5 : .32), S = s + (B.s - s) * u; c.fillStyle = D; c.beginPath(); c.ellipse(a[0] - sg * .02 * S, a[1], Math.max(1, wl), (big ? .5 : .32) * S, 0, 0, TAU); c.fill(); c.fillStyle = col([160, 164, 168]); c.beginPath(); c.ellipse(a[0], a[1], Math.max(.6, wl * .5), (big ? .25 : .16) * S, 0, 0, TAU); c.fill(); }
    }
    if (kind === 5) { R(-1.05, 0, .42, 1.5, D); R(.63, 0, .42, 1.5, D); R(-.36, .5, .72, .95, C); poly([-.75, 1.4, -.7, 2.5, .7, 2.5, .75, 1.4], C); poly([-.62, 1.5, -.58, 2.38, .58, 2.38, .62, 1.5], G); }
    else if (B && kind < 2) {    
      const [z0, u1, zb, u2, u3] = kind ? [.9, .16, 1.05, .28, .97] : [.82, .28, .95, .42, .84], F = (u, a, z) => { const S = s + (B.s - s) * u, w = hw - Math.max(0, (z - .95) / (top - .95)) * .22 * hw; return [x + (B.x - x) * u + a * w * S, y + (B.y - y) * u - z * S]; };
      const face = (L, f) => { c.fillStyle = f; c.beginPath(); L.forEach((p, i) => { const q = F(p[0], p[1], p[2]); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fill(); }, bar = (a, b, zl, zh, f, u = 0) => face([[u, a, zl], [u, a, zh], [u, b, zh], [u, b, zl]], f), base = CC[(r * 8) | 0];
      R(-hw + .04, 0, .22, .5, D); R(hw - .26, 0, .22, .5, D);
      face([[u2, -1, top], [u3, -1, top], [u3, 1, top], [u2, 1, top]], col(mix(base, [255, 255, 255], .22)));    
      face([[u1, -1, zb], [u2, -1, top], [u2, 1, top], [u1, 1, zb]], C); const v = q => u1 + (u2 - u1) * q, z = q => zb + (top - zb) * q;
      face([[v(.08), -.9, z(.08)], [v(.86), -.88, z(.86)], [v(.86), .88, z(.86)], [v(.08), .9, z(.08)]], G); face([[v(.08), -.45, z(.08)], [v(.86), -.25, z(.86)], [v(.86), .05, z(.86)], [v(.08), -.15, z(.08)]], 'rgba(255,255,255,.22)');
      face([[0, -1, z0], [u1, -1, zb], [u1, 1, zb], [0, 1, z0]], col(mix(base, [255, 255, 255], .12)));    
      bar(-1, 1, .28, z0, C); bar(-.5, .5, .42, .62, D); bar(-.22, .22, .3, .46, col([238, 240, 232])); bar(-.97, .97, .29, .35, D);
      bar(-.95, -.56, .6, .76, col([240, 242, 236], 1)); bar(.56, .95, .6, .76, col([240, 242, 236], 1));
    } else {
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
  const REACH = .26, taper = d => 1 - .25 * clamp((d - .19) / .07, 0, 1);    
  const GRASS = se => se.snow ? [226, 232, 242] : se.late ? [126, 112, 70] : se.autumn ? [128, 122, 66] : [98, 124, 62];
   
  const roadD = (rs, r, u) => {
    if (u >= r[0] && u <= r[1]) { const i = Math.min(r[1] - 1, Math.floor(u)); if (i < r[0]) return r[2][0] / 1000; const q = u - i; return (r[2][i - r[0]] * (1 - q) + r[2][i + 1 - r[0]] * q) / 1000; }
    if (!r.ex) r.ex = [0, 1].map(b => { const e = b ? r[1] : r[0], d = r[2][b ? r[1] - r[0] : 0]; for (const n of rs) if (n !== r) { const e2 = b ? n[0] : n[1], g = b ? e2 - e : e - e2; if (g > 0 && g <= 2 && Math.abs(n[2][b ? 0 : n[1] - n[0]] - d) < 60) return b ? { g, d: n[2][0], d0: d } : { g: 0, d0: d }; } return { g: -1, d0: d }; });    
    const b = u > r[1] ? 1 : 0, n = b ? u - r[1] : r[0] - u, x = r.ex[b]; if (x.g < 0 && r.sea && r.sea[b]) return n <= 1 ? x.d0 / 1000 : null;    
    if (x.g >= 0) return n <= x.g ? (x.d0 + (x.d - x.d0) * n / x.g) / 1000 : null;
    const d = x.d0 / 1000 + .034 * n * n + .006 * n; return d < .25 ? d : null;
  };
   
  const lift = (G, y, d) => { const e = y - G.H * (G.se.snow ? .8 : .85), m = 1.7 * G.f / (d * 1000); return e <= 0 || G.flag(Math.round(G.pos)) === 'b' ? 0 : e < m ? e : Math.max(0, 2 * m - e); };

  const strip = (c, pts, o, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, q) => { const dx = (p[2] - p[0]) * o, dy = (p[3] - p[1]) * o; c[q ? 'lineTo' : 'moveTo'](p[0] - dx, p[1] - dy); }); for (let q = pts.length - 1; q >= 0; q--) { const p = pts[q]; c.lineTo(p[2] + (p[2] - p[0]) * o, p[3] + (p[3] - p[1]) * o); } c.closePath(); c.fill(); };
  function paintRoad(G, pts, km, cls, line, shore, eW) {
  const { c } = G;    
    if (shore) strip(c, pts, .7, rgb(G.air(G.se.snow ? G.lit([226, 232, 242], 1) : G.lit([104, 124, 70]), km)));    
    else if (G.se.snow) { strip(c, pts, .16, rgb(G.air(G.lit([250, 252, 255], 1), km))); strip(c, pts, .07, rgb(G.air(G.lit([170, 186, 216], 1), km))); }    
    const base = G.se.snow ? G.lit(ROAD(G, cls), 1) : G.lit(ROAD(G, cls)); c.fillStyle = rgb(G.air(base, km)); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); for (let q = pts.length - 1; q >= 0; q--) c.lineTo(pts[q][2], pts[q][3]); c.closePath(); c.fill();
    if (G.se.snow) {    
      let wR = 0; for (let q = 1; q < pts.length; q++) { const p = pts[q], o = pts[q - 1], ux = p[0] - o[0], uy = p[1] - o[1], ul = Math.hypot(ux, uy) || 1; wR = Math.max(wR, Math.abs((p[2] - p[0]) * uy - (p[3] - p[1]) * ux) / ul); } if (wR < 3) return;    
      const thr = cls === 1 || cls === 4 ? [128, 132, 142] : [160, 166, 178], at = o => { c.beginPath(); pts.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[0] + (p[2] - p[0]) * o, p[1] + (p[3] - p[1]) * o)); };
      for (const o of line ? [.17, .36, .64, .83] : [.32, .68]) { const q = .055; c.fillStyle = rgb(G.air(G.lit(thr, 1), km), .62); c.beginPath(); pts.forEach((p, z) => c[z ? 'lineTo' : 'moveTo'](p[0] + (p[2] - p[0]) * (o - q), p[1] + (p[3] - p[1]) * (o - q))); for (let z = pts.length - 1; z >= 0; z--) { const p = pts[z]; c.lineTo(p[0] + (p[2] - p[0]) * (o + q), p[1] + (p[3] - p[1]) * (o + q)); } c.closePath(); c.fill(); }
      c.strokeStyle = rgb(G.air(G.lit([246, 249, 253], 1), km), .8); c.lineWidth = clamp(wR * .035, .7, 3); at(.5); c.stroke(); return;
    }
    if (!line) return;
    c.strokeStyle = rgb(G.air(G.lit([232, 232, 224], .6), km), G.se.snow ? .25 : .8); for (const o of [.06, .94]) { c.lineWidth = eW || Math.max(.7, Math.abs(pts[0][3] - pts[0][1] + (pts[0][2] - pts[0][0]) * .04) * .035); c.beginPath(); pts.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[0] + (p[2] - p[0]) * o, p[1] + (p[3] - p[1]) * o)); c.stroke(); }
  }

   
  P.mapGround = G => {
    const { c, M, side, dN, dF, px, yAt, W, step } = G; G.nr = 0;
    const paint = (...a) => paintRoad(G, ...a);
     
    for (const x of M.x) {
      const iX = x[0] / step; if (Math.abs(iX - G.pos) > G.half + 3 || G.dN >= REACH) continue; const gate = isGate(G, x), dS = Math.max(dN, x[3] ? .17 : gate ? .034 : 0); if (gate && G.k === 0) { const F = Object.assign({}, G); G.things.push({ type: 'map', fn: c2 => { F.c = c2; ramp(F, x); }, x: 0, dk: .0345, y: 0 }); waitCars(G, x); } if (dS >= Math.min(dF, REACH)) continue;    
      G.nr = hash(Math.round(x[0] * 100), 1510); const w = WM[x[2]] / 1000, sn = Math.max(.35, Math.abs(Math.sin(x[4] * Math.PI / 180))), hw = w / 2 / sn / step, pts = [], n = 6, d1 = Math.min(dF, REACH); if ('Sl'.includes(G.landAt(Math.round(iX), G.k))) continue;
      for (let q = 0; q <= n; q++) { const d = dS * Math.pow(d1 / dS, q / n), i = crossI(x, side, d, step), hq = hw * taper(d), a = i - hq, b = i + hq; pts.push([px(a, d), yAt(a, d), px(b, d), yAt(b, d)]); }
      if (Math.max(pts[0][0], pts[0][2], pts[n][0]) < -50 || Math.min(pts[0][0], pts[0][2], pts[n][0]) > W + 50) continue;
      paint(pts, d1, x[1], x[2] >= 3);
      if (x[2] >= 3 && x[1] <= 2 && !G.se.snow) {    
        const mid = d => { const i = crossI(x, side, d, step); return [px(i, d), yAt(i, d), .08 * taper(d) * G.f / (d * 1000) / sn]; }, p5 = .005 * sn; c.fillStyle = rgb(G.air(G.lit([230, 196, 84], .5), d1), .8); c.beginPath();
        for (let q = Math.floor(dS / p5 / 2); q * 2 * p5 < d1; q++) { const e0 = Math.max(dS, q * 2 * p5), e1 = Math.min(d1, (q * 2 + 1) * p5); if (e1 <= e0) continue; const A = mid(e1), B = mid(e0), a = Math.max(.35, A[2]), b = Math.max(.35, B[2]); c.moveTo(A[0] - a, A[1]); c.lineTo(A[0] + a, A[1]); c.lineTo(B[0] + b, B[1]); c.lineTo(B[0] - b, B[1]); c.closePath(); }
        c.fill();
      }
    }
     
    for (const x of G.near) if (x[3] && Math.abs(x[0] / step - G.pos) < G.half + 4) {
      const F = Object.assign({}, G), B = bridge(F, x);
      if (dN < .12 && G.day !== 0 && G.night < .7) { const pts = []; for (let q = 0; q <= 5; q++) { const d = dN * Math.pow(Math.min(dF, B.dA) / dN, q / 5); if (d < dN) break; const i = crossI(x, side, d, step); pts.push([px(i - B.hw, d), yAt(i, d), px(i + B.hw, d), yAt(i, d)]); } if (pts.length > 1) { const s0 = `rgba(18,28,44,${.24 * (1 - G.night)})`; strip(c, pts, 0, s0); } }
      for (let q = 3; q < ODS.length - 1; q++) if (ODS[q] >= dN && ODS[q] < dF) G.things.push({ type: 'map', fn: c2 => { F.c = c2; overSeg(F, x, q, B); }, x: 0, dk: ODS[q], y: 0 });
    }
     
    for (const r of M.p[side]) {
      const a = Math.max(r[0] - 3, G.pos - G.half), b = Math.min(r[1] + 3, G.pos + G.half); if (b <= a) continue;
      if (!r.sea) r.sea = [0, 1].map(b => [1, 2, 3].some(n => [1, 2].some(k => 'Sl'.includes(G.landAt(b ? r[1] + n : r[0] - n, k) || '-'))));
      const thin = u => u < r[0] && r.sea[0] ? Math.max(.02, 1 - (r[0] - u)) : u > r[1] && r.sea[1] ? Math.max(.02, 1 - (u - r[1])) : 1;
      const w = Math.max(2, r[4]), wd = WM[w] / 2000, D = u => roadD(M.p[side], r, u), st = G.k ? .5 : .25, seg = [], cl = d => Math.max(d - wd, .0125);    
      const at0 = (u, d) => { const h = wd * thin(u), q = d + h, n = Math.max(d - h, .0125, dN), yn = yAt(u, n), up = G.k ? 0 : lift(G, yn, n); seg.push([px(u, q), yAt(u, q) - up, px(u, n), yn - up, u, d]); };
      let u0 = null, d0 = null; const inB = d => d !== null && cl(d) >= dN && cl(d) < dF && d <= .25;
      for (let z = Math.floor(a / st); z <= Math.ceil(b / st); z++) {    
        const u = z * st, d = D(u), v = inB(d);
        if (u0 !== null && v !== inB(d0)) { let p = u0, q = u; for (let n = 0; n < 9; n++) { const m = (p + q) / 2; if (inB(D(m)) === inB(d0)) p = m; else q = m; } const m = v ? q : p; at0(m, D(m)); if (!v) { if (seg.length > 1) draw(seg.slice()); seg.length = 0; } }
        if (v) at0(u, d); u0 = u; d0 = d;
      }
      if (seg.length > 1) draw(seg);
       
      function edgeH(sg) { const u = clamp(G.pos, sg[0][4], sg[sg.length - 1][4]); let z = 0; while (z < sg.length - 2 && sg[z + 1][4] < u) z++; const a = sg[z], b = sg[z + 1], v = clamp((u - a[4]) / (b[4] - a[4] || 1), 0, 1), h = p => Math.abs(p[3] - p[1]); return h(a) + (h(b) - h(a)) * v; }
      function draw(sg) {
        const km = sg[0][5]; paint(sg, km, r[3], w >= 3, G.flag(Math.round(G.pos)) !== 'b' && sg.some(p => 'Sl'.includes(G.landAt(Math.round(p[4]), G.k) || '-')), Math.max(.7, .035 * edgeH(sg)));
        const s0 = G.f / (km * 1000);
        if (G.flag(Math.round(G.pos)) === 'b') {    
          const k = colOf(G, km), h = 1.3 * s0; c.fillStyle = k([150, 154, 156], .2); c.beginPath(); sg.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[2], p[3])); for (let q = sg.length - 1; q >= 0; q--) c.lineTo(sg[q][2], sg[q][3] + h); c.closePath(); c.fill();
          c.strokeStyle = k([226, 230, 232], .5); c.lineWidth = Math.max(1, .3 * s0); c.beginPath(); sg.forEach((p, q) => c[q ? 'lineTo' : 'moveTo'](p[2], p[3] - .75 * s0)); c.stroke();
          for (let n = Math.ceil(sg[0][4] / .3); n * .3 < sg[sg.length - 1][4]; n++) { const u = n * .3, d = (D(u) || .02) - wd; c.fillStyle = k([128, 132, 134], .1); c.fillRect(px(u, d) - .7 * s0, yAt(u, Math.max(d, dN)) + h, 1.4 * s0, 2.6 * s0); }
        }
        if (w >= 3 && !G.se.snow) {    
          const mid = (p, d) => { const t = Math.max(d - wd, .0125) / (2 * d); return [p[0] + (p[2] - p[0]) * t, p[1] + (p[3] - p[1]) * t]; }, U = .01 / step, L0 = sg[0], L1 = sg[sg.length - 1]; let z = 0;
          const pt = u => { while (z < sg.length - 2 && sg[z + 1][4] < u) z++; while (z > 0 && sg[z][4] > u) z--; const a = sg[z], b = sg[z + 1], v = clamp((u - a[4]) / (b[4] - a[4] || 1), 0, 1), A = mid(a, a[5]), B = mid(b, b[5]); return [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, a[5] + (b[5] - a[5]) * v]; };
          c.strokeStyle = rgb(G.air(G.lit(r[3] === 1 ? [232, 200, 90] : [230, 230, 222], .5), km), .75); c.lineCap = 'butt';
          for (let n = Math.floor(L0[4] / U); n * U < L1[4]; n++) {
            const u0 = Math.max(L0[4], n * U), u1 = Math.min(L1[4], (n + .5) * U); if (u1 <= u0) continue; const A = pt(u0), B = pt(u1); if (Math.max(A[0], B[0]) < -5 || Math.min(A[0], B[0]) > W + 5) continue;
            c.lineWidth = Math.max(.7, .064 * G.f / (A[2] * 1000)); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
          }
        }
         
        const lo = Math.min(sg[0][4], sg[sg.length - 1][4]), hi = Math.max(sg[0][4], sg[sg.length - 1][4]);
        const at = u => D(u) || .25;
        if (r[3] <= 2) for (let n = Math.ceil(lo / .8); n * .8 < hi; n++) { const u = n * .8, d = at(u) + wd + .001; G.things.push({ type: 'map', fn: yab, x: px(u, d), dk: d, y: yAt(u, Math.min(d, dF)), key: n, red: true }); }
         
        if (r[3] <= 2 && w >= 3 && G.flag(Math.round(G.pos)) !== 'b') {
          const sp = .004 / step, foot = u => { const q = D(u); if (q === null) return null; const e = q - wd - .0007; if (e < .0095 || e < dN - .004 || e > .12) return null; const m = Math.max(e, dN), y = yAt(u, m), Y = y - (G.k ? 0 : lift(G, y, m)); return Y > G.H * .87 ? null : [px(u, e), Y, G.f / (e * 1000), e]; };
          const open = (u, e) => G.near.some(x => !x[3] && Math.abs(u - crossI(x, side, e, step)) * step < WM[x[2]] / 2000 / Math.max(.35, Math.abs(Math.sin(x[4] * Math.PI / 180))) + .005), on = n => hash(Math.floor(n / 30), 1571 + r[3]) < .42;
          for (let n = Math.ceil(lo / sp); (n + 1) * sp < hi; n++) {
            if (!on(n)) continue; const A = foot(n * sp), B = foot((n + 1) * sp); if (!A || !B || Math.max(A[0], B[0]) < -20 || Math.min(A[0], B[0]) > W + 20 || open(n * sp, A[3]) || open((n + 1) * sp, B[3])) continue;
            G.things.push({ type: 'map', fn: grail, x: (A[0] + B[0]) / 2, dk: Math.min(A[3], B[3]), y: Math.max(A[1], B[1]), A, B, key: n });
          }
        }
         
        const gap = r[3] === 4 ? .16 : r[3] === 1 ? .22 : r[3] === 2 ? .5 : 1.3, few = G.hour < 5 || G.hour >= 23 ? .25 : G.hour < 7 || G.hour >= 20 ? .55 : 1;
        for (const lane of [-1, 1]) {
          const v = (r[3] === 4 ? 88 : r[3] === 1 ? 58 : 48) / 3600, off = lane * v * ((G.now / 1000) % 360000), n0 = Math.floor((lo * step - off) / gap), n1 = Math.ceil((hi * step - off) / gap);
          for (let n = n0; n <= n1; n++) {
            const rr = hash(n * 3 + lane, 1520 + r[3]); if (rr > .72 * few) continue;
            const u = ((n + .7 * hash(n, 1530)) * gap + off) / step; if (u < lo || u > hi) continue;
            const d = at(u) - lane * wd * .5 * (side ? -1 : 1), kr = hash(n * 7 + lane, 1540); if (d < .0125 || d > .25) continue;
            const y0 = yAt(u, d), y = y0 - (G.k ? 0 : lift(G, y0, d)), al = clamp((G.H * .93 - y) / (G.H * .05), 0, 1); if (al <= 0) continue;    
            G.things.push({ type: 'map', fn: car, al, x: px(u, d), dk: d, y, dir: lane * G.fwd, kind: kr < .36 ? 0 : kr < .66 ? 1 : kr < .8 ? 2 : kr < .95 ? 3 : r[3] === 3 ? 2 : 4, r: hash(n, 1550), key: n });
          }
        }
      }
    }
  };
  const colOf = (env, km) => (a, emi) => rgb(env.air(env.lit(a, emi || .1), km));
  const car = (c, th, env) => { const s = env.f / (th.dk * 1000); if (th.x < -12 * s || th.x > env.W + 12 * s) return; if (s < 1.2) { c.fillStyle = colOf(env, th.dk)(CC[(th.r * 8) | 0]); c.fillRect(th.x - 2.2 * s, th.y - 1.5 * s, 4.4 * s, 1.4 * s); return; } if (th.al < 1) { c.save(); c.globalAlpha *= th.al; } carSide(c, th.x, th.y, s, th.dir, th.kind, th.r, colOf(env, th.dk), env.night, th.dk); if (th.al < 1) c.restore(); };
   
  const grail = (c, th, env) => {
    const { A, B } = th, k = colOf(env, th.dk), se = env.se, s = A[2]; if (s < 2.5) return;
    const quad = (a, b, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(A[0], A[1] - a * A[2]); c.lineTo(B[0] + (B[0] > A[0] ? .6 : -.6), B[1] - a * B[2]); c.lineTo(B[0] + (B[0] > A[0] ? .6 : -.6), B[1] - b * B[2]); c.lineTo(A[0], A[1] - b * A[2]); c.closePath(); c.fill(); };
    if (!se.snow && env.night < .7) quad(.05, -.14, 'rgba(24,34,22,.22)');    
    for (const p of [A, B]) { const w = Math.max(1, .13 * p[2]); c.fillStyle = k([128, 132, 134]); c.fillRect(p[0] - w / 2, p[1] - .68 * p[2], w, .7 * p[2]); c.fillStyle = k([92, 96, 100]); c.fillRect(p[0], p[1] - .68 * p[2], w / 2, .7 * p[2]); }
    quad(.76, .42, k([190, 194, 194], .3)); quad(.76, .69, k([232, 234, 232], .5)); if (s > 9) { quad(.62, .55, k([146, 152, 154], .2)); quad(.55, .49, k([218, 220, 220], .4)); }
    if (se.snow) quad(.82, .73, k([246, 249, 253], 1));
    if (s > 9) for (const p of [A, B]) tuft({ c, se, lit: env.lit, air: env.air }, p[0], p[1] + .06 * p[2], s * .42, 5, th.key * 3 + (p === B ? 1 : 0), th.dk);
  };
  const yab = (c, th, env) => {
    const s = env.f / (th.dk * 1000), k = colOf(env, th.dk), h = 5 * s; if (h < 5 || th.x < -40 || th.x > env.W + 40) return; const w = Math.max(1, .11 * s);
    for (let q = 0; q < 6; q++) { c.fillStyle = k(q & 1 ? [238, 238, 234] : [206, 56, 44], .4); c.fillRect(th.x - w / 2, th.y - h * (q + 1) / 6, w, h / 6 + .5); }
    if (s > 3) { const a = .42 * s; c.fillStyle = k([216, 58, 44], .5); c.beginPath(); c.moveTo(th.x - a, th.y - h); c.lineTo(th.x + a, th.y - h); c.lineTo(th.x + a, th.y - h + a * .9); c.lineTo(th.x, th.y - h + a * 2); c.lineTo(th.x - a, th.y - h + a * .9); c.fill(); }
  };
  P.mapThing = (c, th, env) => th.fn(c, th, env);
   
  P.mapOn = (G, x, dk, pad) => {
    const i = G.pos + G.fwd * (x - G.W / 2) * dk / (G.f * G.step), m = pad / 1000;
    for (const r of G.M.p[G.side]) if (i >= r[0] - 3 && i <= r[1] + 3) { const d = roadD(G.M.p[G.side], r, i); if (d !== null && Math.abs(dk - d) < WM[Math.max(2, r[4])] / 2000 + m) return true; }
    if (dk < REACH) for (const q of G.near) if (Math.abs(i - crossI(q, G.side, dk, G.step)) * G.step < WM[q[2]] / 2000 / Math.max(.35, Math.abs(Math.sin(q[4] * Math.PI / 180))) + (q[3] && pad >= 5 ? .015 : m)) return true;    
    return false;
  };

   
  const isGate = (G, x) => { const i = Math.round(x[0] / G.step), a = G.flag(i); if (x[3] || x[1] === 4 || 'btvc'.includes(a || '-') || x[2] > 4 || x[4] <= 48 || x[4] >= 132) return false;
    if (G.zAt && Math.abs(x[0] / G.step - G.pos) < 1.2) { const k = 'g' + G.side; if (x[k] === undefined) { const q = crossI(x, G.side, .03, G.step), h = G.zAt(q, .03) - (G.eye - 3.15); x[k] = h < 2.6 && h > -4 && !'Sl'.includes(G.landAt(i, 0) || '-') && !'Sl'.includes(G.landAt(Math.round(q), 0) || '-'); x.no = !x[k]; } return x[k]; }    
    return !x.no; };    
  const py1 = (G, d) => Math.min(G.H, G.py(G.eye - 3.15, d));
   
  const DG = .0068, WALL = d => { const u = clamp((.034 - d) / .019, 0, 1); return u * u * (3 - 2 * u); };
  const gateGeo = (G, x) => {
    const yg = Math.min(G.H - 10, py1(G, .0095)), hw = WM[x[2]] / 2000 / Math.max(.5, Math.abs(Math.sin(x[4] * Math.PI / 180))) / G.step, I = d => crossI(x, G.side, d, G.step), g = d => G.yAt(I(d), Math.max(d, .0125));
     
    let d0 = .034, up = 0; const i0 = I(.03); for (const r of G.M.p[G.side]) if (i0 >= r[0] - 1 && i0 <= r[1] + 1) { const q = roadD(G.M.p[G.side], r, i0); if (q === null || q > .04) continue; const e = Math.max(.0125, q - WM[Math.max(2, r[4])] / 2000); if (e < d0) { d0 = e; up = lift(G, g(e), e); } }    
    const y0 = Math.min(g(d0) - up, G.H + 40), low = y0 - G.hz > (yg - G.hz) * DG / d0;
     
    const Y = low ? d => y0 + (Math.max(yg, y0 + 6) - y0) * (1 / d - 1 / d0) / (1 / DG - 1 / d0) : d => { const u = WALL(d), r = G.hz + (yg - G.hz) * DG / d; return u >= 1 ? r : g(d) * (1 - u) + r * u; };
    const D = low ? d => Math.max(.004, .034 * (g(.034) - G.hz) / (Y(d) - G.hz)) : d => d, X = (d, off) => { const e = D(d); return G.px(I(e) + off, e); };
    return { yg: low ? Math.max(yg, y0 + 6) : yg, hw, I, g, Y, D, X, d0, sg: Math.sqrt(DG * D(DG)) };
  };
   
  function ramp(G, x) {
    const { c, px, f, W, H, se } = G, T = gateGeo(G, x), pts = []; let lo = 1e9, hi = -1e9;
    for (const d of [T.d0, .029, .0245, .021, .018, .015, .0125, .0105, .009, .0078, DG, .006, .0052]) { if (pts.length && d >= T.d0) continue; const y = T.Y(d); pts.push([T.X(d, -T.hw), y, T.X(d, T.hw), y, T.D(d)]); lo = Math.min(lo, pts[pts.length - 1][0], pts[pts.length - 1][2]); hi = Math.max(hi, pts[pts.length - 1][0], pts[pts.length - 1][2]); if (y > H + 40) break; }
    if (hi < -200 || lo > W + 200) return;
    const gr = GRASS(se), k = colOf(G, .015), em = se.snow ? 1 : 0;
    for (const o of [0, 2]) {    
      const sg = pts[pts.length - 1][o] < pts[pts.length - 1][2 - o] ? -1 : 1, E = pts.map(p => { const m = 1000 * p[4], s = f / m, h = Math.max(0, T.g(p[4]) - p[1]); return [p[o], p[1], p[o] + sg * (.7 * s + 1.3 * h), p[1] + h + .12 * s]; });
      strip(c, E, 0, rgb(G.lit(sg < 0 ? gr : mix(gr, [40, 60, 60], .14), em))); strip(c, E.map(e => [e[0], e[1], e[0] + (e[2] - e[0]) * .3, e[1] + (e[3] - e[1]) * .3]), 0, rgb(G.lit(se.snow ? [250, 252, 255] : mix(gr, [214, 206, 150], .3), em)));
    }
    G.nr = hash(Math.round(x[0] * 100), 1510); paintRoad(G, pts, .015, x[1], x[2] >= 3);
    if (x[2] >= 3 && x[1] <= 2 && !se.snow) {    
      const p5 = .005 * Math.max(.35, Math.abs(Math.sin(x[4] * Math.PI / 180))), P = d => [T.X(d, 0), T.Y(d), Math.max(.5, .08 * f / (T.D(d) * 1000))]; c.fillStyle = rgb(G.lit([230, 196, 84], .5), .8); c.beginPath();
      for (let q = Math.floor(.0108 / p5 / 2); q * 2 * p5 < T.d0; q++) { const e0 = Math.max(.0108, q * 2 * p5), e1 = Math.min(T.d0, (q * 2 + 1) * p5); if (e1 <= e0) continue; const A = P(e1), B = P(e0); c.moveTo(A[0] - A[2], A[1]); c.lineTo(A[0] + A[2], A[1]); c.lineTo(B[0] + B[2], B[1]); c.lineTo(B[0] - B[2], B[1]); c.closePath(); }
      c.fill();
    }
     
    { const d = .0098, y = T.Y(d), y2 = T.Y(.0094), a = T.X(d, -T.hw), b = T.X(d, T.hw); c.fillStyle = rgb(G.lit([236, 236, 230], .5), se.snow ? .4 : .85); c.fillRect(Math.min(a, b) + Math.abs(b - a) * .08, y, Math.abs(b - a) * .84, Math.max(3, y2 - y)); }
  }
   
  function waitCars(G, x) {
    const { side, f, px } = G, T = gateGeo(G, x), iX = x[0] / G.step, nr = Math.round(x[0] * 1000), few = G.hour < 5 || G.hour >= 23 ? .2 : 1, nc = x[1] <= 2 ? 1 + ((hash(nr, 1601) * 3) | 0) : hash(nr, 1602) < (x[2] >= 3 ? .5 : .28) ? 1 : 0;
    const farm = 'fp'.includes(G.landAt(Math.round(iX), 1)) && !G.se.snow, sn = Math.abs(Math.sin(x[4] * Math.PI / 180));
    for (let q = nc - 1; q >= 0; q--) {
      if (hash(nr + q, 1603) > few) continue; const d = .0145 + q * .0068, kr = hash(nr + q, 1604), kind = x[2] === 2 && farm && kr < .4 ? 5 : kr < .4 ? 0 : kr < .75 ? 1 : kr < .9 || x[2] < 3 ? 2 : 3, len = kind === 3 ? 8 : kind === 2 ? 3.4 : 4.4, off = x[2] >= 3 ? (side ? -1 : 1) * T.hw * .5 : 0;
      const P0 = e => ({ x: T.X(e, off), y: T.Y(e) + 2, s: f / (T.D(e) * 1000) * .9 }), A = P0(d), B = P0(d + len * sn / 1000), col = colOf(G, .015), ra = hash(nr + q, 1605), nt = G.night; if (A.x < -400 || A.x > G.W + 400) continue;
      G.things.push({ type: 'map', fn: c2 => carFront(c2, A.x, A.y, A.s, kind, ra, col, nt, B), x: A.x, dk: d, y: A.y });
    }
  }
   
  P.mapCut = G => {
    let any = false; const { c, W, H, px } = G;
    for (const x of G.near) {
      if (!isGate(G, x)) continue;
      const T = gateGeo(G, x), e = d => { const a = T.X(d, -T.hw), b = T.X(d, T.hw); return a < b ? [a, b] : [b, a]; }, a = e(DG), z = e(DG * (T.yg - G.hz) / (H + 9 - G.hz)), h = T.yg - G.hz; if (Math.min(a[0], z[0]) - h > W || Math.max(a[1], z[1]) + h < 0) continue;
      if (!any) c.save(); any = true; c.beginPath(); c.rect(-10, -10, W + 20, H + 20);
      c.moveTo(z[0], H + 9); c.lineTo(a[0], T.yg); c.bezierCurveTo(a[0] - h * .1, T.yg - h * .06, a[0] - h * .2, T.yg - h * .2, a[0] - h * .3, T.yg - h * .5); c.lineTo(a[0] - h * .42, G.hz); c.lineTo(a[1] + h * .42, G.hz); c.lineTo(a[1] + h * .3, T.yg - h * .5); c.bezierCurveTo(a[1] + h * .2, T.yg - h * .2, a[1] + h * .1, T.yg - h * .06, a[1], T.yg); c.lineTo(z[1], H + 9); c.closePath(); c.clip('evenodd');
    }
    return any;
  };
   
  const tuft = (G, x, y, s, n, seed, km) => {
    const { c, se } = G, k = colOf(G, km); if (se.snow) { c.fillStyle = k([244, 247, 252], 1); c.beginPath(); c.ellipse(x, y, s * n * .1, s * .3, 0, Math.PI, TAU); c.fill(); return; }
    const g = mix(GRASS(se), [30, 60, 30], .22); for (let p = 0; p < 2; p++) { c.fillStyle = k(p ? mix(g, [206, 206, 120], .28) : g); c.beginPath(); for (let q = p; q < n; q += 2) { const a = x + (q / (n - 1) - .5) * s * n * .16, h = s * (.35 + .5 * hash(seed + q, 1711)), l = (hash(seed + q, 1712) - .5) * h * .8; c.moveTo(a - s * .05, y); c.quadraticCurveTo(a - s * .02 + l * .3, y - h * .6, a + l, y - h); c.quadraticCurveTo(a + s * .06 + l * .3, y - h * .5, a + s * .06, y); } c.fill(); }
  };
  P.mapFront = G => {
    const { c, W, H, f, side, step, px, py, eye } = G, K = .62, now = G.now;
    for (const x of G.near) {
      if (x[3]) { over(G, x); continue; }
      if (!isGate(G, x)) continue;
      const T = gateGeo(G, x), hw = T.hw, col = colOf(G, .01), nr = Math.round(x[0] * 1000);
      { const xs = [T.X(DG, -hw), T.X(DG, hw)]; if (Math.max(...xs) < -260 || Math.min(...xs) > W + 260) continue; }
       
      const s = f / (T.sg * 1000) * K, on = Math.floor(now / 420) & 1, yg = T.yg;
      const e0 = T.X(DG, -hw), e1 = T.X(DG, hw), a = Math.min(e0, e1) - .5 * s, b = Math.max(e0, e1) + .5 * s;
      const barY = yg - .95 * s, seg = .42 * s; for (let q = 0; a + q * seg < b; q++) { c.fillStyle = col(q & 1 ? [34, 34, 36] : [244, 200, 40], .4); c.fillRect(a + q * seg, barY, Math.min(seg, b - a - q * seg) + .5, .085 * s); }
      for (const [z, X] of [[-1, Math.min(e0, e1)], [1, Math.max(e0, e1)]]) for (let q = 0; q < 2; q++) tuft(G, X + z * (.35 + .5 * q) * s, yg + (2 - 5 * q) * (G.se.snow ? 0 : 1), s * .62, 7, nr + q * 9 + z, .008);    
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
  

  const ODS = [.0035, .006, .01, .018, .038, .062, .09, .12, .15, .18];
  function bridge(G, x) {    
    const { side, step, eye } = G, hw = WM[x[2]] / 2000 / Math.max(.5, Math.abs(Math.sin(x[4] * Math.PI / 180))) / step, I = d => crossI(x, side, d, step), zg = d => { const e = Math.max(.013, d); return G.zAt(I(e), e); }, z0 = eye + 4, end = zg(.18) - 1;
    const zl = d => { const u = clamp((d - .035) / .145, 0, 1), v = u * u * (1.6 - .6 * u); return z0 + (end - z0) * v; }; let dA = .18; for (let q = 0; q <= 16; q++) { const d = .018 * Math.pow(10, q / 16); if (zl(d) - zg(d) < 2.4) { dA = d; break; } }
    return { hw, I, zg, dA, z: d => d > dA ? Math.max(zl(d), zg(d) - 1) : zl(d) };    
  }
  function overSeg(G, x, q, B) {    
    const { c, W, step, px, py, f, se } = G, hw = B.hw, near = G.pos < x[0] / step - hw ? -1 : G.pos > x[0] / step + hw ? 1 : 0, wm = WM[x[2]];    
    const D0 = ODS[q], D1 = ODS[q + 1], P0 = d => { const i = B.I(d), z = B.z(d); return { d, i, a: px(i - hw, d), b: px(i + hw, d), n: px(i + hw * near, d), y: py(z, d), r: py(z + 1.05, d), t: py(z + 1.9, d), s: f / (d * 1000) }; };
    const e0 = P0(D0), e1 = P0(D1); if (Math.max(e0.a, e0.b, e1.a, e1.b) < -60 || Math.min(e0.a, e0.b, e1.a, e1.b) > W + 60) return;
    const cut = B.dA > D0 && B.dA < D1, ns = q < 3 ? 1 : 3, ds = []; for (let k = 0; k <= ns; k++) ds.push(D0 + (D1 - D0) * k / ns); if (cut) { ds.push(B.dA); ds.sort((a, b) => a - b); }
    const col = colOf(G, D0), path = p => { c.beginPath(); for (let k = 0; k < p.length; k += 2) c[k ? 'lineTo' : 'moveTo'](p[k], p[k + 1]); c.closePath(); }, fill = (p, f1) => { c.fillStyle = f1; path(p); c.fill(); }, seed = Math.round(x[0] * 1000);
    const beams = Math.max(3, Math.round(wm / 2.6)), at = (p, o) => p.a + (p.b - p.a) * o;
    for (let k = ds.length - 2; k >= 0; k--) {
      const p = P0(ds[k]), n = P0(ds[k + 1]), fillS = p.d >= B.dA - 1e-6;
      if (fillS) {    
        if (n.r < p.r) fill([p.a, p.r, p.b, p.r, n.b, n.r, n.a, n.r], col(ROAD(G, x[1]), se.snow ? 1 : .1));
        if (near) { const o = v => { const g = py(B.zg(v.d), v.d), h = Math.max(0, g - v.r); return [v.n + G.fwd * near * (h * 1.5 + .5 * v.s), g + .1 * v.s]; }, a = o(p), b = o(n), g = GRASS(se), em = se.snow ? 1 : 0; fill([p.n, p.r, a[0], a[1], b[0], b[1], n.n, n.r], col(mix(g, [40, 60, 60], .1), em)); fill([p.n, p.r, p.n + (a[0] - p.n) * .28, p.r + (a[1] - p.r) * .28, n.n + (b[0] - n.n) * .28, n.r + (b[1] - n.r) * .28, n.n, n.r], col(se.snow ? [250, 252, 255] : mix(g, [214, 206, 150], .28), em));
          c.strokeStyle = col([206, 210, 212], .3); c.lineWidth = Math.max(1, .28 * p.s); c.beginPath(); c.moveTo(p.n, p.r - .62 * p.s); c.lineTo(n.n, n.r - .62 * n.s); c.stroke(); c.strokeStyle = col([120, 126, 130], .2); c.lineWidth = Math.max(.7, .12 * p.s); c.beginPath(); for (let u = Math.ceil(p.d / .004); u * .004 < n.d; u++) { const v = P0(u * .004); c.moveTo(v.n, v.r); c.lineTo(v.n, v.r - .7 * v.s); } c.stroke(); }
        if (cut && Math.abs(p.d - B.dA) < 1e-6) { const g = py(B.zg(p.d), p.d); fill([p.a, p.r, p.b, p.r, p.b, g, p.a, g], col([146, 146, 140], .15)); fill([p.a, p.y, p.b, p.y, p.b, p.y + (g - p.y) * .35, p.a, p.y + (g - p.y) * .35], 'rgba(24,30,40,.3)'); }    
        continue;
      }
      if (p.y < n.y) {    
        fill([p.a, p.y, p.b, p.y, n.b, n.y + .6, n.a, n.y + .6], col([92, 96, 98], .1));
        const bw = .3 / beams; c.beginPath(); for (let u = Math.ceil(p.d / .005); u * .005 < n.d; u++) { const v = P0(u * .005), v2 = P0(u * .005 + .0005); if (v.y - v2.y > -.35 && v2.y - v.y < .35) break; c.moveTo(v.a, v.y); c.lineTo(v.b, v.y); c.lineTo(v2.b, v2.y); c.lineTo(v2.a, v2.y); c.closePath(); } c.fillStyle = col([74, 78, 82], .1); c.fill();
        for (const [o1, o2, f1] of [[0, bw, col([134, 136, 132], .12)], [bw, bw * 1.45, 'rgba(18,24,34,.3)']]) { c.fillStyle = f1; c.beginPath(); for (let u = 0; u < beams; u++) { const o = .02 + u * (.96 - bw) / (beams - 1); if (o + o2 > 1.02) continue; c.moveTo(at(p, o + o1), p.y); c.lineTo(at(p, o + o2), p.y); c.lineTo(at(n, o + o2), n.y + .6); c.lineTo(at(n, o + o1), n.y + .6); c.closePath(); } c.fill(); }
      } else if (n.r < p.r) fill([p.a, p.r, p.b, p.r, n.b, n.r, n.a, n.r], col(ROAD(G, x[1]), se.snow ? 1 : .1));
      if (!near) continue;
      const h = (v, o) => v.y + (v.t - v.y) * o, band = (o1, o2, f1) => fill([p.n, h(p, o1), p.n, h(p, o2), n.n, h(n, o2), n.n, h(n, o1)], f1);
      band(0, .47, col([132, 134, 130], .15)); band(0, .1, 'rgba(24,30,40,.28)'); band(.45, .97, col([186, 187, 180], .2)); band(.45, .53, 'rgba(24,30,40,.4)'); band(.53, .6, 'rgba(24,30,40,.14)'); band(.95, 1.04, col(se.snow ? [246, 249, 253] : [214, 214, 206], se.snow ? 1 : .25));
    }
    if (near && D0 < B.dA) {    
      const m1 = Math.min(D1, B.dA), h = (v, o) => v.y + (v.t - v.y) * o, gap = D0 > .06 ? .012 : D0 > .03 ? .006 : .003, js = [], wt = []; for (let u = Math.ceil(D0 / gap); u * gap < m1; u++) { const v = P0(u * gap); if (v.n < -20 || v.n > W + 20) continue; js.push(v); if (hash(seed + u, 1720) < .6) wt.push([P0(u * gap + gap * .4), hash(seed + u, 1721)]); }
      c.strokeStyle = 'rgba(24,30,40,.24)'; c.lineWidth = Math.max(.7, Math.min(2.4, .05 * e1.s)); c.beginPath(); for (const v of js) { c.moveTo(v.n, h(v, .53)); c.lineTo(v.n, h(v, .95)); } c.stroke();
      for (const [v, r] of wt) { const w = Math.max(.8, .12 * v.s * (.6 + r)), a = h(v, .92), b = h(v, .92 - .34 * (.5 + .5 * r)); fill([v.n - w / 2, a, v.n + w / 2, a, v.n + w * .15, b, v.n - w * .1, b], 'rgba(40,46,50,.14)'); }
      const a = P0(D0), b = P0(m1); if (b.s > 3) { c.strokeStyle = col([150, 158, 164], .2); c.lineWidth = Math.max(.8, .07 * b.s); c.beginPath(); for (const o of [.3, .6]) for (let k = 0; k <= 3; k++) { const v = P0(D0 + (m1 - D0) * k / 3); c[k ? 'lineTo' : 'moveTo'](v.n, v.t - o * v.s); } for (const v of js) { c.moveTo(v.n, v.t); c.lineTo(v.n, v.t - .6 * v.s); } c.stroke(); }
    }
    if (q >= 3 && D0 < B.dA) {    
      const p = e0, s = p.s, pw = 1.25 * s, L = Math.min(p.a, p.b), Rr = Math.max(p.a, p.b), w = Rr - L, C1 = col([164, 164, 157], .2);
      const y1 = p.y + .55 * s, y2 = p.y + 1.15 * s, os = wm < 7 ? [.5] : wm < 12 ? [.24, .76] : [.16, .5, .84];
      for (const o of os) {
        const X = p.a + (p.b - p.a) * o, yg = G.yAt(p.i - hw + 2 * hw * o, p.d) + .1 * s, wet = 'Sl'.includes(G.landAt(Math.round(p.i), G.k) || '-'), h = yg - y2; if (h < 2) continue;
        c.fillStyle = `rgba(16,24,34,${.26 * (1 - .6 * G.night)})`; c.beginPath(); c.ellipse(X + pw * .25, yg, pw * 1.05, Math.max(1, .22 * s), 0, 0, TAU); c.fill();
        c.fillStyle = C1; c.fillRect(X - pw / 2, y2 - 1, pw, h + 1); c.fillStyle = 'rgba(255,255,250,.16)'; c.fillRect(X - pw / 2, y2, pw * .16, h); c.fillStyle = 'rgba(22,28,40,.15)'; c.fillRect(X + pw * .08, y2, pw * .42, h); c.fillStyle = 'rgba(22,28,40,.17)'; c.fillRect(X + pw * .3, y2, pw * .2, h);
        const g = c.createLinearGradient(0, y2, 0, yg); g.addColorStop(0, 'rgba(18,24,36,.34)'); g.addColorStop(Math.min(.6, 1.3 * s / h), 'rgba(18,24,36,0)'); g.addColorStop(Math.max(.62, 1 - 1.4 * s / h), 'rgba(50,56,40,0)'); g.addColorStop(1, 'rgba(50,56,40,.34)'); c.fillStyle = g; c.fillRect(X - pw / 2, y2, pw, h);
        if (s > 5) { c.strokeStyle = 'rgba(24,30,40,.16)'; c.lineWidth = Math.max(.7, .035 * s); c.beginPath(); for (let v = yg - 1.8 * s; v > y2 + .6 * s; v -= 1.8 * s) { c.moveTo(X - pw / 2, v); c.lineTo(X + pw / 2, v); } c.stroke(); }
        if (wet) { c.fillStyle = 'rgba(220,234,244,.4)'; c.fillRect(X - pw * .75, yg - .06 * s, pw * 1.5, Math.max(1, .1 * s)); } else if (s > 2.5) { tuft(G, X - pw * .4, yg + .08 * s, s * .9, 7, seed + q * 5, p.d); tuft(G, X + pw * .5, yg + .14 * s, s * .8, 6, seed + q * 7 + 3, p.d); }
      }
      fill([L + w * .01, p.y, Rr - w * .01, p.y, Rr - w * .01, y1, Rr - w * .09, y2, L + w * .09, y2, L + w * .01, y1], C1); fill([L + w * .01, p.y, Rr - w * .01, p.y, Rr - w * .01, p.y + .22 * s, L + w * .01, p.y + .22 * s], 'rgba(22,28,40,.34)'); fill([L + w * .01, y1, Rr - w * .01, y1, Rr - w * .09, y2, L + w * .09, y2], 'rgba(22,28,40,.16)');
    }
  }
  const over = (G, x) => { const B = bridge(G, x); for (let q = 2; q >= 0; q--) overSeg(G, x, q, B); };
  

   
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
