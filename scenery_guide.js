

(() => {
  'use strict';
  const P = window.RailSceneryParts, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
  const rgb = (a, o) => o === undefined ? `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})` : `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${o})`;
  const FONT = '"IBM Plex Sans JP","Hiragino Sans","Noto Sans JP",sans-serif';
  P.guide = { on: true };

   
  P.guideTowers = G => {
    const D = window.RAIL_GUIDE; if (!D) return [];
    const out = [];
    for (const [n, lo, la, zb, h, kind, far, ax] of D.towers) {
      const z0 = Math.min(zb, G.eye - 2);    
      const dx = lo * 111.32 * G.cos - G.x0, dy = la * 111.32 - G.y0, d = Math.hypot(dx, dy); if (d < .12 || d > far) continue;
      const az = Math.atan2(dx, dy), rel = Math.atan2(Math.sin(az - G.wa), Math.cos(az - G.wa)); if (Math.abs(rel) > G.half) continue;
      const tn = (z0 + h - .0683 * d * d - G.eye) / (d * 1000), tb = (z0 - .0683 * d * d - G.eye) / (d * 1000), nr = G.near(az, rel, d * .85);
      if (nr > tb + (tn - tb) * .55) continue;    
      out.push({ n, z: 0, hgt: h, d, rel, tn, tb, lo, la, kind, ax, tower: true, z0 });
    }
    return out;
  };
   
  P.guideBehind = (p, towers) => towers.some(T => T.kind !== 'susp' && T.d < p.d && T.tn > p.tn && Math.abs(T.rel - p.rel) < ({ gable: 104, dome: 120 }[T.kind] || 24) / (T.d * 1000));

   
  P.guideTower = (c, T, G) => {
    const { f, W, hz, lit, air, night } = G, s = f / (T.d * 1000), x = W / 2 + f * Math.tan(T.rel), y0 = hz - f * T.tb, h = T.hgt * s, col = (a, k = 0) => rgb(air(lit(a, k), T.d)), glow = night > .3;
    if (h < 3) return;
    const box = (a, b, w, q, fl) => { c.fillStyle = fl; c.fillRect(x + a * s, y0 - (b + q) * s, w * s, q * s); }, poly = (p, fl) => { c.fillStyle = fl; c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](x + p[i] * s, y0 - p[i + 1] * s); c.closePath(); c.fill(); };
    const line = (p, w, st) => { c.strokeStyle = st; c.lineWidth = Math.max(.6, w * s); c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](x + p[i] * s, y0 - p[i + 1] * s); c.stroke(); };
    c.save(); c.lineCap = 'butt';
    if (T.kind === 'tv') {    
      const r = col([196, 74, 52]), g = col([210, 214, 210]);
      for (const m of [-1, 1]) { line([m * 14, 0, m * 6, 60, m * 4, 90, m * 1.4, 118], 1.6, r); }
      for (let q = 0; q < 8; q++) { const a = 14 - q * 1.2, b = 14 - (q + 1) * 1.2, u = q * 8, v = (q + 1) * 8; line([-a, u, b, v], .8, r); line([a, u, -b, v], .8, r); }
      box(-8, 64, 16, 7, g); box(-7, 71, 14, 3, col([90, 110, 124])); box(-9, 86, 18, 9, g); box(-8.4, 88.5, 16.8, 3.4, glow ? 'rgb(255,214,140)' : col([74, 98, 116])); line([0, 95, 0, 147], 1.8, r);
    } else if (T.kind === 'slab' || T.kind === 'twin') {    
      for (const [a, w, q] of T.kind === 'twin' ? [[-52, 26, 1], [18, 26, .985]] : [[-21, 42, 1]]) {
        const hh = T.hgt * q, b = T.kind === 'twin' ? [198, 176, 150] : [158, 164, 168]; box(a, 0, w, hh, col(b)); box(a + w * .68, 0, w * .32, hh, col(b.map(v => v * .78)));
        if (h > 16) for (let r = 4; r < hh - 5; r += 7) { const on = glow && ((r * 7 + a * 3) % 5) < 2; box(a + 2, r, w * .62, 2.6, on ? 'rgba(255,212,140,.85)' : col([96, 112, 124])); }
        box(a - .5, hh, w + 1, 1.6, col([92, 92, 94]));
      }
    } else if (T.kind === 'gable') {    
      const wd = 100; poly([-wd, 0, -wd, 34, -12, T.hgt, 14, T.hgt, wd, 30, wd, 0], col([74, 70, 68])); poly([-wd * .8, 0, -wd * .8, 30, -10, T.hgt * .86, 12, T.hgt * .86, wd * .8, 27, wd * .8, 0], glow ? 'rgb(236,190,120)' : col([132, 160, 178]));
      for (let q = -7; q <= 7; q++) { const u = q * 10.6, top = T.hgt * .86 - Math.abs(u) * .69; line([u, 0, u, Math.max(8, top)], 1, col([88, 84, 82])); } poly([-wd * 1.04, 32, -wd, 37, -12, T.hgt + 3, 14, T.hgt + 3, wd, 33, wd * 1.04, 28, 14, T.hgt - 1, -12, T.hgt - 1], col([116, 68, 50])); box(-wd, 0, wd * 2, 7, col([142, 98, 74]));
    } else if (T.kind === 'dome') {    
      c.fillStyle = col([176, 184, 190]); c.beginPath(); c.ellipse(x, y0 - 14 * s, 120 * s, (T.hgt - 14) * s, 0, Math.PI, 0); c.fill(); box(-120, 0, 240, 14, col([120, 128, 134])); c.fillStyle = col([214, 220, 224]); c.beginPath(); c.ellipse(x - 26 * s, y0 - 22 * s, 66 * s, (T.hgt - 26) * s, 0, Math.PI, 0); c.fill();
      for (let q = -3; q <= 3; q++) { c.strokeStyle = col([140, 148, 156]); c.lineWidth = Math.max(.5, .7 * s); c.beginPath(); c.ellipse(x, y0 - 14 * s, Math.abs(q) * 34 * s + .1, (T.hgt - 14) * s, 0, q < 0 ? Math.PI : Math.PI * 1.5, q < 0 ? Math.PI * 1.5 : TAU); c.stroke(); }
    } else if (T.kind === 'star') {    
      const g = col([222, 224, 222]), d = col([168, 172, 174]); poly([-5.4, 0, -3.6, 78, 3.6, 78, 5.4, 0], g); poly([1.6, 0, 1.2, 78, 3.6, 78, 5.4, 0], d); poly([-6, 76, -12, 84, -12, 96, 12, 96, 12, 84, 6, 76], g); box(-11.4, 86, 22.8, 6, glow ? 'rgb(255,216,150)' : col([70, 92, 110])); poly([-10, 96, -7, 99, 7, 99, 10, 96], d); line([0, 99, 0, T.hgt], .9, d);
    } else if (T.kind === 'head') {    
      const g = col([112, 140, 122]), d = col([80, 100, 90]); for (const m of [-1, 1]) line([m * 9, 0, m * 5, 30, m * 5, T.hgt - 2], 1.3, g); for (let q = 0; q < 5; q++) { const u = q * 8; line([-7, u, 6, u + 8], .7, d); line([7, u, -6, u + 8], .7, d); } line([5, T.hgt - 5, 26, 0], 1.4, g); box(-8, T.hgt - 5, 16, 2, g); box(-14, 0, 40, 13, col([150, 140, 128])); box(-14, 13, 40, 1.6, col([110, 76, 66]));
      for (const m of [-3.4, 3.4]) { c.strokeStyle = d; c.lineWidth = Math.max(.7, .7 * s); c.beginPath(); c.arc(x + m * s, y0 - (T.hgt - 1) * s, 2.7 * s, 0, TAU); c.stroke(); }
    } else if (T.kind === 'stack') {    
      const r0 = T.hgt * .045, r1 = T.hgt * .026, g = [196, 198, 196]; poly([-r0, 0, -r1, T.hgt, r1, T.hgt, r0, 0], col(g)); poly([r0 * .3, 0, r1 * .3, T.hgt, r1, T.hgt, r0, 0], col(g.map(v => v * .8))); box(-r1 * 1.15, T.hgt - 2.5, r1 * 2.3, 2.5, col([120, 122, 124])); for (const q of [.35, .68]) box(-r0 + (r0 - r1) * q - .6, T.hgt * q, (r0 - (r0 - r1) * q) * 2 + 1.2, 1.4, col([150, 152, 152]));
      box(-34, 0, 68, 24, col([168, 172, 170])); box(8, 0, 26, 24, col([140, 144, 144])); box(-34, 23, 68, 2, col([108, 112, 114]));
    } else if (T.kind === 'kannon') {    
      const g = col([236, 236, 230]), d = col([198, 202, 204]), h0 = T.hgt; box(-15, 0, 30, h0 * .1, col([176, 172, 164])); poly([-11, h0 * .1, -9.4, h0 * .4, -10, h0 * .66, -7, h0 * .76, -2.6, h0 * .8, 2.6, h0 * .8, 7, h0 * .76, 10, h0 * .66, 9.4, h0 * .4, 11, h0 * .1], g); poly([2, h0 * .1, 2.6, h0 * .8, 7, h0 * .76, 10, h0 * .66, 9.4, h0 * .4, 11, h0 * .1], d);
      for (const q of [-6, -2.4, 1.4]) line([q, h0 * .12, q * .7, h0 * .56], .7, d); c.fillStyle = g; c.beginPath(); c.ellipse(x, y0 - h0 * .87 * s, 4.6 * s, h0 * .075 * s, 0, 0, TAU); c.fill(); poly([-4.6, h0 * .9, -3, h0 * .985, 0, h0, 3, h0 * .985, 4.6, h0 * .9], d);
    } else if (T.kind === 'susp') {    
      const [sp, sd, brg, dk] = T.ax, a0 = brg * Math.PI / 180, az = G.wa + T.rel, X = u => { const ex = T.d * 1000 * Math.sin(az) + u * Math.sin(a0), ny = T.d * 1000 * Math.cos(az) + u * Math.cos(a0), r = Math.atan2(ex, ny) - G.wa, rr = Math.atan2(Math.sin(r), Math.cos(r)), dd = Math.hypot(ex, ny); return Math.abs(rr) > 1.35 ? null : [W / 2 + f * Math.tan(rr), f / (dd * Math.cos(rr)), dd]; };
      const Y = (p, z) => hz - (T.z0 + z - G.eye) * p[1], g = col([226, 230, 232]), d = col([170, 178, 184]), path = (F, w, st) => { c.strokeStyle = st; c.lineWidth = w; c.beginPath(); let on = 0; for (let u = -sp / 2 - sd; u <= sp / 2 + sd; u += 20) { const p = X(u); if (!p) { on = 0; continue; } c[on ? 'lineTo' : 'moveTo'](p[0], Y(p, F(u))); on = 1; } c.stroke(); };
      const cab = u => { const m = Math.abs(u); return m <= sp / 2 ? dk + 6 + (T.hgt - dk - 6) * (2 * m / sp) ** 2 : dk + (T.hgt - dk) * Math.max(0, 1 - (m - sp / 2) / sd); };
      for (let u = -sp / 2 - sd + 20; u < sp / 2 + sd; u += 40) { const p = X(u); if (p && p[1] * 40 > 3) { c.strokeStyle = d; c.lineWidth = .6; c.beginPath(); c.moveTo(p[0], Y(p, dk)); c.lineTo(p[0], Y(p, cab(u))); c.stroke(); } }
      for (const m of [-1, 1]) { const e = sp / 2 + sd, z = q => dk * (1 - (q / 620) ** 1.3); c.strokeStyle = g; c.lineWidth = Math.max(1.2, 3 * s); c.beginPath(); let on = 0; for (let q = 0; q <= 600; q += 50) { const p = X(m * (e + q)); if (!p) { on = 0; continue; } c[on ? 'lineTo' : 'moveTo'](p[0], Y(p, z(q))); on = 1; } c.stroke(); c.lineWidth = Math.max(.8, 2.4 * s); c.beginPath(); for (let q = 0; q <= 550; q += 50) { const p = X(m * (e + q)); if (p) { c.moveTo(p[0], Y(p, z(q))); c.lineTo(p[0], Y(p, 0)); } } c.stroke(); }    
      path(() => dk, Math.max(1.4, 3.4 * s), g); path(cab, Math.max(.9, 1.1 * s), g);
      for (const u of [-sp / 2, sp / 2]) { const p = X(u); if (!p) continue; const w = Math.max(1.6, 5 * p[1]), yT = Y(p, T.hgt), yB = Y(p, 0); c.fillStyle = g; c.fillRect(p[0] - w * 1.5, yT, w, yB - yT); c.fillRect(p[0] + w * .5, yT, w, yB - yT); for (const z of [T.hgt - 4, T.hgt * .66, dk]) c.fillRect(p[0] - w * 1.5, Y(p, z), w * 3, w * .8); if (glow) { c.fillStyle = 'rgba(255,90,70,.9)'; c.beginPath(); c.arc(p[0], yT, 1.6, 0, TAU); c.fill(); } }
      if (glow) for (let u = -sp / 2 - sd; u <= sp / 2 + sd; u += 40) { const p = X(u); if (p) { c.fillStyle = 'rgba(255,226,168,.9)'; c.fillRect(p[0] - .7, Y(p, dk + 5), 1.5, 1.5); } }
    }
    if (glow && T.kind !== 'susp' && T.hgt > 60) { c.fillStyle = 'rgba(255,84,64,.92)'; c.beginPath(); c.arc(x, y0 - h, Math.max(1.2, 1.2 * s), 0, TAU); c.fill(); }
    c.restore();
  };

  

  const km = (a, b, lo, la) => Math.hypot((a - lo) * 111.32 * Math.cos(la * Math.PI / 180), (b - la) * 111.32);
  P.guideSea = (lo, la) => {
    const D = window.RAIL_GUIDE; if (!D) return null;
    for (const s of D.seas) if (lo >= s[2] && lo <= s[3] && la >= s[4] && la <= s[5]) return s[0] ? [s[0], s[1]] : null;
    return null;
  };
  P.guideHere = L => {
    const D = window.RAIL_GUIDE; if (!D) return null;
    const side = r => { const a = Math.atan2((r[2] - L.lon) * Math.cos(L.lat * Math.PI / 180), r[3] - L.lat) - L.wa; return Math.cos(a) > .9; };    
    const pick = (T, slack) => { let b = null, m = 1; for (const r of T) { const d = km(r[2], r[3], L.lon, L.lat) / (r[4] + slack); if (d < m && (!r[5] || side(r))) { m = d; b = r; } } return b && [b[0], b[1]]; };    
    if (L.flag === 't') return pick(D.tunnels, 0);
    if (L.near) { const r = pick(D.rivers, .2); if (r) return r; }
    const p = pick(D.places, 0); if (p) return p;    
    if (L.blocked) return null;
    if (L.lake) return [L.lake, D.lakes[L.lake] || ''];
    if (L.sea) { const s = P.guideSea(L.lon, L.lat); if (s) return s; }
     
    const m = L.peaks.filter(n => D.peaks[n]); return m.length ? (n => [n, D.peaks[n]])(m.includes(L.cur) ? L.cur : m[0]) : null;
  };
   
  const S = { cur: null, a: 0, t0: 0, last: 0, t: 0, chk: 0, nx: null, miss: 0, key: '' };
  P.guideNow = () => S.cur && S.cur[0];
  P.guideCaption = (c, W, H, gb, look, key, still, off) => {
    const now = performance.now() / 1000, dt = Math.min(.1, now - S.t);
    let it, a = 1;
    if (still) it = off ? null : look();
    else {
      S.t = now; if (S.key !== key) { S.key = key; S.cur = null; S.a = 0; S.chk = 0; }
      if (now - S.chk > .35) { S.chk = now; S.nx = look(); if (S.nx && S.cur && S.nx[0] === S.cur[0]) S.last = now; }
      if (!S.cur && S.nx && !off) { S.cur = S.nx; S.a = 0; S.t0 = S.last = now; }
      if (S.cur) { const same = S.nx && S.nx[0] === S.cur[0], keep = !off && (now - S.t0 < 7 || same || (!S.nx && now - S.last < 4)); S.a = clamp(S.a + (keep ? dt / .7 : -dt / .7), 0, 1); if (S.a <= 0 && !keep) S.cur = null; }
      it = S.cur; a = S.a * S.a * (3 - 2 * S.a);
    }
    if (!it || a < .01) return;
    const fs = Math.round(clamp(H * .068, 15, 23)), fs2 = Math.max(12, Math.round(fs * .76)), x = (gb ? gb.x : 0) + Math.max(12, W * .018), y = (gb ? gb.y + gb.h : H) - fs * .8, sub = it[1] && W > 420;
    c.save(); c.globalAlpha = a; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,24,40,.66)'; c.fillStyle = 'rgba(255,255,255,.98)';
    const put = (s, z, w, yy) => { c.font = `${w} ${z}px ${FONT}`; const m = c.measureText(s).width, mx = (gb ? gb.w : W) - Math.max(24, W * .036); if (m > mx) c.font = `${w} ${Math.floor(z * mx / m)}px ${FONT}`; c.lineWidth = z * .26; c.strokeText(s, x, yy); c.fillText(s, x, yy); };
    put(it[0], fs, 600, sub ? y - fs2 * 1.45 : y); if (sub) put(it[1], fs2, 400, y);
    c.restore();
  };

   
  const save = () => { try { localStorage.setItem('rail-guide', P.guide.on ? '1' : '0'); } catch (e) {   } };
  const show = () => { const b = document.getElementById('guideBtn'); if (b) { b.textContent = P.guide.on ? '車窓の案内を消す' : '車窓の案内を出す'; b.setAttribute('aria-pressed', P.guide.on ? 'true' : 'false'); } };
  try { P.guide.on = localStorage.getItem('rail-guide') !== '0'; } catch (e) {   }
  const init = () => { const b = document.getElementById('guideBtn'); if (b) b.addEventListener('click', () => { P.guide.on = !P.guide.on; save(); show(); }); show(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
