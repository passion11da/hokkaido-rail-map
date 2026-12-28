



window.textW = (s, px) => { let w = 0; for (const ch of String(s)) w += ch.charCodeAt(0) > 0x2e7f ? 1 : /[0-9]/.test(ch) ? .59 : /[mMW]/.test(ch) ? .88 : /[A-Z]/.test(ch) ? .66 : /[,.:;'| ilj()]/.test(ch) ? .32 : .56; return w * px; };
window.pxOf = c => parseFloat((/([\d.]+)px/.exec(c.font) || [0, 12])[1]);
(() => {
  'use strict';
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const hash = (i, j) => { let t = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263)) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  const TAU = Math.PI * 2, JST = 9 * 3600e3, DAY = 864e5;
  const parts = () => window.RailSceneryParts || {};

   
  function img(q) {
    if (q.px || q.wait) return q.px;
    q.wait = 1; const im = new Image();
    im.onload = () => { const cv = document.createElement('canvas'), w = cv.width = im.width, h = cv.height = im.height, g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h).data, p = new Uint8Array(w * h); for (let i = 0; i < p.length; i++) p[i] = d[i * 4]; q.px = p; };
    im.src = q.s; return null;
  }
  const T = () => (window.KUMO || { t: [] }).t, SO = () => (window.KUMO || { s: [] }).s;

   
   
  const KIND = ['快晴', 'すじ雲', 'うろこ雲', 'ひつじ雲', 'うす曇り', '雪雲', 'うね雲', 'わた雲がならぶ', 'わた雲がぽつぽつ'];
  const MIX = {    
    winW: [.05, .06, .02, .03, .12, .36, .24, .06, .06],    
    winE: [.27, .23, .04, .07, .14, .02, .06, .04, .13],    
    spr: [.13, .20, .03, .07, .17, 0, .08, .12, .20],
    sum: [.06, .11, .02, .07, .10, 0, .10, .29, .25],
    fog: [.04, .06, .02, .06, .24, 0, .44, .06, .08],       
    aut: [.12, .20, .18, .15, .09, 0, .07, .09, .10],
  };
  const east = (lat, lon) => sm(.5 + (lon - 142.6) * .7 + (43.1 - lat) * (lat < 43.1 ? 1.9 : .9) - 1.1 * sm((141.2 - lon) / .6));                           
  const foggy = (lat, lon) => sm((lon - 143.6) / .8) * sm((43.65 - lat) / .5);                          
  function weather(o) {
    const now = o.now || 0, j = now + JST, n = Math.floor(j / DAY), hr = (j - n * DAY) / 3600e3, m = o.month || new Date(j).getUTCMonth() + 1;
    const lat = o.lat == null ? 43.2 : o.lat, lon = o.lon == null ? 142 : o.lon, E = east(lat, lon), F = foggy(lat, lon);
    const lin = (A, B, t) => A.map((v, i) => v + (B[i] - v) * t);
    const win = lin(MIX.winW, MIX.winE, E), p = m === 12 || m <= 2 ? win : m === 3 ? lin(win, MIX.spr, .4) : m <= 5 ? MIX.spr : m === 6 || m === 7 || m === 8 ? lin(MIX.sum, MIX.fog, F) : m === 9 ? lin(MIX.sum, MIX.aut, .5) : m === 10 ? MIX.aut : lin(MIX.aut, win, .4);
    let sum = 0; for (const v of p) sum += v;
    const r = hash(n, 77) * sum, a = []; let lo = 0;
    for (let i = 0; i < 9; i++) { const hi = lo + p[i]; a[i] = (i ? sm((r - lo) / .03 + .5) : 1) * (i < 8 ? sm((hi - r) / .03 + .5) : 1) * Math.min(1, p[i] / .02); lo = hi; }
     
    const ai = parts().airInfo; if (ai && (m >= 11 || m <= 4)) { const s = Math.max(ai(now, m, E).snow, ai(now + 15 * 6e4, m, E).snow, ai(now - 15 * 6e4, m, E).snow * .8), k = sm(s / .24); for (let i = 0; i < 9; i++) a[i] *= 1 - k; a[5] = Math.max(a[5], k); }
    const mid = sm(Math.min(hr, 24 - hr) / .33); if (mid < 1) for (let i = 0; i < 9; i++) a[i] *= mid;    
    let bi = 0; for (let i = 1; i < 9; i++) if (a[i] > a[bi]) bi = i;
    const warm = m >= 6 && m <= 9 ? 1 : m === 5 || m === 10 ? .6 : m === 4 || m === 11 ? .4 : .2;
    const grow = sm((hr - 6.5) / 5) * sm((19.5 - hr) / 4.5);                                           
    const cum = clamp((a[8] * .3 + a[7] * .52 + a[0] * .04 + a[1] * .1 + a[3] * .1 + a[2] * .05) * (.14 + .86 * grow) * (1 - .8 * a[5]), 0, 1);
    return { n, m, hr, E, F, a, type: bi, name: KIND[bi], cum, warm, grow,
      tall: warm > .9 ? sm((hr - 10) / 4) * sm((20 - hr) / 3) * (.35 + .65 * a[7]) * (1 - F) : 0,        
      cb: (m === 7 || m === 8) && hash(n, 91) < .5 ? sm((hr - 12) / 2.5) * sm((20 - hr) / 2.5) * (a[7] + .6 * a[8]) * (1 - F) : 0,    
      veil: clamp(a[4] + a[5] * .95 + a[6] * .55, 0, 1), thin: a[4],
      shade: clamp(a[7] + a[8] * .8 + a[6] * .25 + a[1] * .15 + a[3] * .3, 0, 1) * (.4 + .6 * grow) };
  }

   
  const CELL = 4.5, KX = 80.9, KY = 111.1;
  function field(L, env) {
    const w = L.wx, now = env.now || 0, t = (now + JST - w.n * DAY) / 3600e3, wd = (w.m >= 5 && w.m <= 9 ? 45 : 110) + 50 * (hash(w.n, 92) - .5), v = 16 + 16 * hash(w.n, 93);    
    const a = wd * Math.PI / 180; return { X: (L.lon || 0) * KX - Math.sin(a) * v * t, Y: (L.lat || 0) * KY - Math.cos(a) * v * t, drift: (now + JST) / 1000 * .00022 * (hash(w.n, 94) < .5 ? 1 : -1) };
  }
   
  function place(L, env) {
    const w = L.wx; if (L.wa == null) return 'x' + w.n + '.' + Math.round(w.hr * 20);
    const f = env.f, F = field(L, env), hi = w.cum > .01 || w.cb > .01, q = f / 7;
    return Math.round(L.wa * f) + '.' + Math.round(F.drift * f) + '.' + (hi ? Math.round(F.X * q) + '.' + Math.round(F.Y * q) : '') + '.' + w.a.map(v => Math.round(v * 24)).join('') + '.' + Math.round(w.cum * 60) + '.' + Math.round(w.cb * 20);
  }

   
  const lutOf = (K, u32, at) => { for (let i = 0; i < 256; i++) { const s = i / 255, c = s < .5 ? mix(K.base, K.mid, s * 2) : mix(K.mid, K.top, s * 2 - 1); u32[at + i] = 0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]; } };
  let tmp = null; const tmpOf = (w, h) => { if (!tmp) tmp = document.createElement('canvas'); if (tmp.width < w || tmp.height < h) { tmp.width = Math.max(tmp.width, w); tmp.height = Math.max(tmp.height, h); } return tmp.getContext('2d'); };
  const nq = p => [p.tc, p.aw, p.nw, p.ml, p.mr, p.inv].join('.');
   
  function bakeT(i, hpx, p, b, cols, hor, lv) {    
    const q = T()[i]; if (!q) return null; const px = img(q); if (!px) return undefined;
    const P = parts(); if (!P.bake) return null;
    return P.bake('kumo', i, hpx, q.w / q.h, nq(p) + '.' + b + (lv ? '.' + lv + '.' + hor.map(v => v / 14 | 0) : ''), (g, w, h) => {
      const n = q.w * q.h, id = new ImageData(q.w, q.h), d = new Uint32Array(id.data.buffer), lut = new Uint32Array(256); const K = cols(p), hk = lv * .17; lutOf(lv ? { top: mix(K.top, hor, hk), mid: mix(K.mid, hor, hk), base: mix(K.base, hor, hk) } : K, lut, 0);
      const e = Math.abs(b) / 2, o = b > 0 ? n * 2 : n * 3;
      for (let k = 0; k < n; k++) { const a = px[k]; if (a) d[k] = (lut[(px[n + k] * (1 - e) + px[o + k] * e) | 0] & 0xffffff) | a << 24; }
      const t = tmpOf(q.w + 2, q.h + 2); t.clearRect(0, 0, q.w + 2, q.h + 2); t.putImageData(id, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(tmp, 0, 0, q.w, q.h, 0, 0, w, h);
    });
  }
   
  function bakeS(i, dim, sunAz, base, near, cols, key) {
    const q = SO()[i]; if (!q) return null; const px = img(q); if (!px) return undefined;
    const P = parts(); if (!P.bakeExact) return null;
    const sp = P.bakeExact('sora' + i + '|' + key, q.w, q.h, g => {
      const w = q.w, h = q.h, n = w * h, id = new ImageData(w, h), d = new Uint32Array(id.data.buffer), NC = sunAz < 0 ? 1 : 48, lut = new Uint32Array(256 * NC), bw = w / NC;
      for (let k = 0; k < NC; k++) lutOf(cols(near(k / NC)), lut, k * 256);
      const at = new Int32Array(w); for (let x = 0; x < w; x++) { const u = x / bw + hash(x, 5) - .5; at[x] = (((Math.floor(u) % NC) + NC) % NC) * 256; }    
      for (let y = 0, k = 0; y < h; y++) { const fa = 256 * sm((h - y) / h / .13 + .12) * dim | 0; for (let x = 0; x < w; x++, k++) { const a = px[k] * fa >> 8; if (a) d[k] = (lut[at[x] + px[n + k]] & 0xffffff) | a << 24; } }
      g.putImageData(id, 0, 0);
    });
    if (sp) q.last = sp; return sp || q.last;    
  }

   
  function paint(c, W, hz, L, env, li) {
    const w = L.wx, f = env.f, lite = !!env.lite, wa = L.wa == null ? hash(w.n, 95) * TAU : L.wa, F = field(L, env), S = li.S; let ok = true;
    const Q = (x, n) => Math.round(clamp(x, 0, 1) * n), inv = Q(1 - sm((li.deg + 2) / 5), 3);
    const sunNear = da => S && li.facing > -.9 ? Math.exp(-Math.pow(Math.atan2(Math.sin(da - S.da), Math.cos(da - S.da)) / .62, 2)) : 0;
    const lightAt = (da, y) => { const nr = sunNear(da), mr = li.Mo && li.ml > .05 ? Math.exp(-Math.pow((W / 2 + f * Math.tan(da) - li.xm) / (W * .3), 2) - Math.pow((y - li.ym) / (W * .3), 2)) * li.Mo.frac : 0; return { tc: Q(li.tw * nr, 3), aw: Q(li.tw * (1 - nr), 3), nw: Q(li.nw, 3), ml: Q(li.ml * 1.6, 3), mr: li.nw > .3 ? Q(mr, 2) : 0, inv }; };
     
    const hpx = Math.max(f * .45, hz), half = Math.atan(W / 2 / f), PER = TAU / 3;
    const sora = (kind, al, dr) => {
      if (al < .02) return; const at = SO().map((q, i) => q.k === kind ? i : -1).filter(i => i >= 0); if (!at.length) return;
      const i = at[(hash(w.n, 100 + kind) * at.length) | 0], off = hash(w.n, 110 + kind) * PER + F.drift * dr, tws = Math.round(li.tw * 8), grey = kind === 4 ? 1 : 0;
      const sa = S && tws ? Math.round(((((wa + S.da + off) % PER) + PER) % PER) / PER * 48) % 48 : -1, vis = S ? sunNear(clamp(S.da, -half, half)) : 0;
       
      const cen = Math.round((wa + off) / PER * 24), key = [tws, sa < 0 ? 'n' : sa + '.' + (vis > .02 ? cen : 'b'), Q(li.nw, 8), Q(li.ml * 1.6, 3), inv, grey].join('.');
      const near = u => { let da = u * PER - (cen / 24 * PER); da = da - Math.round(da / PER) * PER; const nr = vis > .02 && li.facing > -.9 && S ? Math.exp(-Math.pow((da - S.da) / .62, 2)) : 0; return { tc: li.tw * nr * 3, aw: li.tw * (1 - nr) * 3, nw: Q(li.nw, 8) / 8 * 3, ml: Q(li.ml * 1.6, 3), mr: 0, inv }; };
      const cols = p => { const K = li.cloudCols(p); if (!grey) return K; const dk = [.86, .86, .88]; return { top: K.top.map((v, q) => v * (.93 + .04 * dk[q])), mid: mix(K.mid, [K.mid[1], K.mid[1], K.mid[1]], .5).map((v, q) => v * (.86 + .02 * q)), base: mix(K.base, [K.base[1], K.base[1], K.base[1]], .55).map((v, q) => v * (.9 + .02 * q)) }; };
      const sp = bakeS(i, 1, sa, 0, near, cols, key); if (!sp) { if (sp === undefined) ok = false; return; }
      c.globalAlpha = al * (1 - (kind < 2 ? .7 : .35) * li.nw);
      const N = lite ? 6 : 12, y0 = hz - hpx;    
      for (let k = 0; k < N; k++) {
        const x0 = Math.round(k * W / N), x1 = Math.round((k + 1) * W / N), u = x => { return (wa + off + Math.atan((x - W / 2) / f)) / PER; };
        let u0 = u(x0), u1 = u(x1); const fl = Math.floor(u0); u0 -= fl; u1 -= fl; const ws = sp.width, cut = (a, b, xa, xb) => { const sw = (b - a) * ws; if (sw > .5 && xb > xa) c.drawImage(sp, a * ws, 0, sw, sp.height, xa, y0, xb - xa, hpx); };
        if (u1 <= 1) cut(u0, u1, x0, x1); else { const xm = Math.round(x0 + (x1 - x0) * (1 - u0) / (u1 - u0)); cut(u0, 1, x0, xm); cut(0, u1 - 1, xm, x1); }
      }
      c.globalAlpha = 1;
    };
    const a = w.a, hs = i => hash(w.n, 120 + i);
    sora(0, clamp(a[1] + a[0] * (hs(0) < .5 ? .35 : 0) + a[2] * .4 + (a[8] + a[7]) * (hs(1) < .5 ? .5 : 0) + a[3] * .3 + a[4] * .5, 0, 1) * .92, 1);
    sora(1, a[2] * .95, 1); sora(2, a[3] * .95, .9);
     
    if (w.cum > .01 || w.cb > .01) {
      const list = [], R = lite ? 34 : 58, sa = Math.sin(wa), ca = Math.cos(wa), hw = half + .12, baseKm = (w.m >= 6 && w.m <= 9 ? 1.25 : w.m === 12 || w.m <= 3 ? .85 : 1.1) + .3 * hs(2);
      const kinds = [[], [], []]; T().forEach((q, i) => kinds[q.m].push(i));
      if (!T().length) return ok;
      const x0 = Math.floor((F.X + Math.min(0, sa * R, Math.sin(wa - hw) * R, Math.sin(wa + hw) * R) - 3) / CELL), x1 = Math.ceil((F.X + Math.max(0, sa * R, Math.sin(wa - hw) * R, Math.sin(wa + hw) * R) + 3) / CELL);
      const y0 = Math.floor((F.Y + Math.min(0, ca * R, Math.cos(wa - hw) * R, Math.cos(wa + hw) * R) - 3) / CELL), y1 = Math.ceil((F.Y + Math.max(0, ca * R, Math.cos(wa - hw) * R, Math.cos(wa + hw) * R) + 3) / CELL);
      const one = (dx, dy, i, wk, al, bk, far) => {
        const z = dx * sa + dy * ca; if (z < 3.2) return; const x = dx * ca - dy * sa, d = Math.hypot(x, z), X = W / 2 + f * x / z, wp = wk * f / z; if (X + wp / 2 < 0 || X - wp / 2 > W) return;
        const Y = hz - f * (bk - d * d / 17000) / z; list.push({ d, X, Y, wp, i, al: al * (far ? 1 : sm((R - d) / 8)) * sm((z - 3.2) / 1.5) * sm(Y / (hz * .12)), da: Math.atan2(x, z) });    
      };
      if (w.cum > .01) for (let gx = x0; gx < x1; gx++) for (let gy = y0; gy < y1; gy++) {
        const h = gx * 7919 + w.n * 31, u = hash(h, gy), pat = .5 + .5 * Math.sin(gx * .55 + hs(3) * 6 + 1.6 * Math.sin(gy * .37 + hs(4) * 6)), k = sm((w.cum * (.55 + .9 * pat) - u) / .16); if (k < .1) continue;    
        const r = hash(h + 1, gy), tall = r < .3 * w.tall, m = tall ? 2 : r < .3 + .35 * w.warm ? 1 : 0, ks = kinds[m], i = ks[(hash(h + 2, gy) * ks.length) | 0], s = hash(h + 3, gy);
        one((gx + .15 + .7 * hash(h + 4, gy)) * CELL - F.X, (gy + .15 + .7 * hash(h + 5, gy)) * CELL - F.Y, i, (m === 2 ? 2 + 1.8 * s : m ? 1.5 + 1.8 * s : 1.1 + 1.6 * s) * (.45 + .55 * k) * (.7 + .3 * w.grow), sm((k - .1) / .3), baseKm + .12 * (s - .5));
      }
      if (w.cb > .01) { const az = hash(w.n, 130) * TAU, dx = Math.sin(az) * 54 - ((L.lon || 0) * KX - 11490) * .4, dy = Math.cos(az) * 54 - ((L.lat || 0) * KY - 4800) * .4, g = clamp(54 / Math.hypot(dx, dy), .5, 1.4); one(dx * g, dy * g, kinds[2][(hs(5) * kinds[2].length) | 0], 8 + 2 * hs(6), w.cb, .9, 1); }    
      list.sort((p, q) => q.d - p.d); if (lite && list.length > 26) list.splice(0, list.length - 26);
      for (const q of list) {
        const im = T()[q.i], hp = q.wp * im.h / im.w; if (hp < 1.2) continue;
        const rel = S ? Math.atan2(Math.sin(S.da - q.da), Math.cos(S.da - q.da)) : 1.2, b = Math.round(clamp(-Math.cos(rel) * 1.25, -1, .5) * 2), flip = Math.sin(rel) < 0 || (!S && hash(q.i, 17) < .5);
        const sp = bakeT(q.i, hp, lightAt(q.da, q.Y), b, li.cloudCols, li.hor, Math.round((1 - Math.exp(-q.d / 40)) * 4.6)); if (!sp) { if (sp === undefined) ok = false; continue; }
        c.globalAlpha = q.al * .97 * (1 - .3 * li.nw);
        c.drawImage(flip ? parts().flipped(sp) : sp, q.X - q.wp / 2, q.Y - hp, q.wp, hp);
      }
      c.globalAlpha = 1;
    }
    sora(3, sm((a[6] - .4) / .25), 1.6); sora(4, sm((a[5] - .15) / .5), 1.8);    
    return ok;
  }
  window.RailKumo = { weather, place, paint };
})();
