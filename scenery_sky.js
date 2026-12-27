

(() => {
  'use strict';
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const hash = (i, j) => { let t = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263)) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const tri = (day, n, tw, d) => day < .5 ? mix(n, tw, day * 2) : mix(tw, d, day * 2 - 1);
  const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

   
   
   
  const RAD = Math.PI / 180, OBL = 23.439 * RAD;
  function horizon(ra, dec, d, lat, lon) {    
    const gmst = (18.697374558 + 24.06570982441908 * d) % 24, ha = (gmst * 15 + lon) * RAD - ra, la = lat * RAD;
    const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
    const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
    return { alt, az };
  }
  function sun(ms, lat, lon) {
    const d = ms / 86400000 - 10957.5, g = (357.529 + .98560028 * d) * RAD, q = 280.459 + .98564736 * d;
    const Ls = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD;
    const ra = Math.atan2(Math.cos(OBL) * Math.sin(Ls), Math.cos(Ls)), dec = Math.asin(Math.sin(OBL) * Math.sin(Ls));
    const h = horizon(ra, dec, d, lat, lon);
    return { alt: h.alt, az: h.az, Ls };   
  }
  function moonPos(ms, lat, lon, Ls) {
    const d = ms / 86400000 - 10957.5, Lm = (218.316 + 13.176396 * d) * RAD, M = (134.963 + 13.064993 * d) * RAD, F = (93.272 + 13.229350 * d) * RAD;
    const lg = Lm + 6.289 * RAD * Math.sin(M), lt = 5.128 * RAD * Math.sin(F);
    const x = Math.cos(lt) * Math.cos(lg), y = Math.cos(lt) * Math.sin(lg) * Math.cos(OBL) - Math.sin(lt) * Math.sin(OBL), z = Math.cos(lt) * Math.sin(lg) * Math.sin(OBL) + Math.sin(lt) * Math.cos(OBL);
    const h = horizon(Math.atan2(y, x), Math.asin(z), d, lat, lon);
    return { alt: h.alt, az: h.az, frac: (1 - Math.cos(lg - Ls)) / 2 };    
  }
   
  function light(o) { const L = light0(o); L.wx = window.RailKumo.weather(o); L.lat = o.lat; L.lon = o.lon; return L; }
  function light0(o) {
    if (o.heading == null || o.lat == null) return { day: o.day, sun: null, moon: null, low: 0 };
    const s = sun(o.now, o.lat, o.lon), wa = (o.heading + (o.win === 0 ? -90 : 90)) * Math.PI / 180;
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const da = wrap(s.az - wa);
    const deg = s.alt * 180 / Math.PI, day = sm((deg + 7) / 15);    
    const m = moonPos(o.now, o.lat, o.lon, s.Ls), mda = wrap(m.az - wa), sd = wrap(s.az - m.az);
     
    const dx = Math.cos(s.alt) * Math.sin(sd), dy = Math.cos(m.alt) * Math.sin(s.alt) - Math.sin(m.alt) * Math.cos(s.alt) * Math.cos(sd);
    const moon = { alt: m.alt, da: mda, inView: m.alt > -.03 && Math.abs(mda) < 1.1, frac: m.frac, ang: Math.atan2(-dy, dx) };
    return { day, wa, sun: { alt: s.alt, da, inView: s.alt > -.05 && Math.abs(da) < 1.1 }, moon, low: s.alt > -.05 ? clamp(1 - s.alt / .35, 0, 1) : 0 };
  }

   
   
  const ramp = (x, K) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return mix(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
  const ZEN = [[-12, [4, 8, 24]], [-6, [18, 32, 86]], [-2, [38, 64, 134]], [3, [50, 98, 184]], [10, [58, 118, 204]], [25, [64, 128, 212]]];    
  const HOR = [[-12, [16, 26, 54]], [-6, [58, 68, 124]], [-2, [116, 108, 164]], [2, [180, 166, 198]], [7, [208, 208, 228]], [14, [222, 232, 244]], [30, [228, 240, 248]]];    
  const GLOW = [[-8, [124, 72, 156]], [-4, [236, 104, 124]], [0, [255, 142, 72]], [5, [255, 172, 104]], [14, [255, 212, 150]]];    
  const TAU = Math.PI * 2;
  const bakeFn = () => window.RailSceneryParts && window.RailSceneryParts.bake;    

   
   
  function cloudCols(p) {    
    let top = [255, 254, 250], mid = [216, 226, 242], base = [150, 170, 204];
    const tc = p.tc / 3, aw = p.aw / 3, nw = p.nw / 3, ml = p.ml / 3, mr = p.mr / 2, inv = p.inv / 3;
    if (tc > 0) {    
      const wt = mix([255, 228, 192], [172, 156, 190], inv), wm = mix([246, 172, 150], [240, 170, 150], inv), wb = mix([206, 126, 120], [255, 168, 112], inv);
      top = mix(top, wt, tc * .92); mid = mix(mid, wm, tc * .9); base = mix(base, wb, tc * .95);
    }
    if (aw > 0) { top = mix(top, [250, 216, 224], aw * .8); mid = mix(mid, [228, 180, 202], aw * .8); base = mix(base, [146, 128, 176], aw * .85); }
    if (nw > 0) {
      let nt = mix([70, 84, 130], [112, 124, 168], ml), nm = mix([40, 52, 94], [64, 76, 118], ml), nb = mix([20, 28, 58], [38, 48, 84], ml);
      if (mr > 0) { nt = mix(nt, [212, 222, 244], mr * .8); nm = mix(nm, [118, 132, 176], mr * .6); }
      top = mix(top, nt, nw); mid = mix(mid, nm, nw); base = mix(base, nb, nw);
    }
    let rim = null, ra = 0;
    if (nw > .3 && mr > 0) { rim = [226, 234, 255]; ra = .6 * mr; } else if (tc > .3) { rim = [255, 242, 216]; ra = .5 * tc * (1 - inv * .6); }
    return { top, mid, base, rim, ra, shd: mix(mid, base, .55) };
  }

   
  function bakeGlow(deg) {
    const bk = bakeFn(); if (!bk) return null;
    const gc = ramp(deg, GLOW), key = 'g' + Math.round(deg * 2);
    const hot = clamp(1 - deg / 4, 0, 1);    
    return bk('sky-glow', 0, 64, 4, key, (g, w, h) => {
      const R = w / 2;    
      const layers = [[1, 1, mix(gc, [170, 142, 208], .75), .26], [.88, .62, mix(gc, [246, 152, 176], .65), .34], [.7, .38, mix(gc, [255, 166, 100], .4), .46], [.5, .2, mix(mix(gc, [255, 120, 60], .5), [255, 84, 44], hot * .6), .52]];
      for (const [rxF, ryF, col, a] of layers) {
        g.save(); g.translate(R, h); g.scale(rxF, ryF * h / R);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
        gr.addColorStop(0, rgb(col, a)); gr.addColorStop(.3, rgb(col, a * .7)); gr.addColorStop(.6, rgb(col, a * .3)); gr.addColorStop(.85, rgb(col, a * .07)); gr.addColorStop(1, rgb(col, 0));
        g.fillStyle = gr; g.fillRect(-R, -R, R * 2, R + 1); g.restore();
      }
    });
  }

   
  function bakeMoon(r, warm) {
    const bk = bakeFn(); if (!bk) return null;
    return bk('moon-disc', 0, Math.ceil(r * 2), 1, 'w' + warm, (g, w, h) => {
      const R = w / 2, body = warm ? [252, 244, 216] : [244, 246, 250];
      g.translate(R, R); g.fillStyle = rgb(body); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
      const maria = [[-.34, -.3, .3, .24], [-.04, -.24, .2, .18], [.16, -.1, .17, .15], [.3, .02, .12, .14], [-.22, .02, .13, .12], [-.3, .3, .09, .09], [.02, .02, .08, .07], [.08, .38, .2, .09]];    
      for (const [mx, my, rx, ry] of maria) {
        g.save(); g.translate(mx * R, my * R); g.rotate(-.35); g.scale(1, ry / rx);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx * R); gr.addColorStop(0, rgb([130, 140, 172], .66)); gr.addColorStop(.7, rgb([140, 150, 178], .5)); gr.addColorStop(1, rgb([160, 168, 192], 0));
        g.fillStyle = gr; g.fillRect(-rx * R, -rx * R, rx * R * 2, rx * R * 2); g.restore();
      }
      const lim = g.createRadialGradient(0, 0, R * .6, 0, 0, R); lim.addColorStop(0, rgb(body, 0)); lim.addColorStop(1, rgb([120, 128, 156], .22)); g.fillStyle = lim; g.fillRect(-R, -R, R * 2, R * 2);
      g.restore();
    });
  }

   
  function bakeMilky(wd, hd) {
    const bk = bakeFn(); if (!bk) return null;
    return bk('milky', 0, hd, wd / hd, 'm' + Math.round(wd / 48) + '.' + Math.round(hd / 24), (g, w, h, rnd) => {
      const cy = h * .5;
      const bd = g.createLinearGradient(0, cy - h * .4, 0, cy + h * .4); bd.addColorStop(0, 'rgba(190,206,255,0)'); bd.addColorStop(.5, 'rgba(200,214,255,.09)'); bd.addColorStop(1, 'rgba(190,206,255,0)'); g.fillStyle = bd; g.fillRect(0, cy - h * .4, w, h * .8);    
      for (let i = 0; i < 150; i++) {    
        const x = w * (.05 + .9 * rnd()), e = Math.sin(Math.PI * x / w), y = cy + (rnd() - .5) * h * .3 * (.6 + .4 * e) + Math.sin(x / w * 7) * h * .06, r = h * (.09 + .11 * rnd()) * (.5 + .5 * e), core = Math.exp(-Math.pow((x / w - .45) * 3, 2));
        const col = core > .5 && rnd() < .5 ? [255, 232, 200] : [190, 208, 255], gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, rgb(col, .03 + .045 * core)); gr.addColorStop(1, rgb(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 900; i++) {    
        const x = w * rnd(), e = Math.sin(Math.PI * x / w), y = cy + (rnd() + rnd() + rnd() - 1.5) * h * .34 * (.6 + .4 * e) + Math.sin(x / w * 7) * h * .06;
        g.fillStyle = rgb(rnd() < .3 ? [255, 236, 214] : [220, 230, 255], .18 + .45 * rnd() * rnd()); g.fillRect(x, y, 1, 1);
      }
      for (let i = 0; i < 9; i++) {
        const x = w * (.15 + .65 * rnd()), y = cy + (rnd() - .5) * h * .12, rx = w * (.04 + .08 * rnd()), ry = h * (.025 + .03 * rnd());
        g.save(); g.globalCompositeOperation = 'destination-out'; g.translate(x, y); g.rotate((rnd() - .5) * .3); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
      }
      g.globalCompositeOperation = 'destination-in';
      const ev = g.createLinearGradient(0, 0, w, 0); ev.addColorStop(0, 'rgba(0,0,0,0)'); ev.addColorStop(.18, 'rgba(0,0,0,1)'); ev.addColorStop(.82, 'rgba(0,0,0,1)'); ev.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = ev; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    });
  }

  

  const skyCache = { cv: null, g: null, key: '', ret: null, ok: false };
  function sky(c, W, H, hz, L, env) {
    if (env.still || !(W > 0 && H > 0)) return skyDraw(c, W, H, hz, L, env);
    const S = L.sun, Mo = L.moon, f = env.f, now = env.now || 0, q = (v, n) => Math.round(v * n);
    const deg = S ? S.alt : -.2 + L.day;
    const night = deg < -.04 ? 1 : 0;    
    const key = W + 'x' + H + '.' + hz + '.' + q(f, 1) + (env.lite ? 'L' : 'F') + '.' + ((env.se && env.se.m) || 0) + '.' + q(L.day, 160) + '.' + q(L.low, 80) + '.' +
      (S ? q(S.alt, 400) + '.' + (S.inView ? q(f * Math.tan(S.da), 1) + '.' + q(f * Math.tan(S.alt), 1) : q(S.da, 100)) : 'n') + '.' +
      (Mo ? q(Mo.alt, 300) + '.' + (Mo.inView ? q(f * Math.tan(Mo.da), 1) : q(Mo.da, 100)) + '.' + q(Mo.frac, 60) + '.' + q(Mo.ang, 40) : 'n') + '.' +
      L.wx.n + (night ? '.' + Math.floor(now / 250) : ''), at = window.RailKumo.place(L, env), pn = performance.now();    
    const C = skyCache;
    if (C.ok && C.key === key && (C.at === at || (pn - C.t < 30 && Math.abs(L.wa - C.wa) < .02)) && C.cv && C.cv.width === W && C.cv.height === H) { c.drawImage(C.cv, 0, 0); return C.ret; }
    if (!C.cv || C.cv.width !== W || C.cv.height !== H) { C.cv = document.createElement('canvas'); C.cv.width = W; C.cv.height = H; C.g = C.cv.getContext('2d'); }
    const P = window.RailSceneryParts, m0 = P.bakeStats ? P.bakeStats().misses : 0;
    C.g.clearRect(0, 0, W, H);
    const ret = skyDraw(C.g, W, H, hz, L, env);
    C.ok = ret.ok && !(P.bakeStats && P.bakeStats().misses !== m0); C.key = key; C.at = at; C.t = pn; C.wa = L.wa; C.ret = ret;    
    c.drawImage(C.cv, 0, 0);
    return ret;
  }
  function skyDraw(c, W, H, hz, L, env) {
    const f = env.f, lite = !!env.lite, now = env.now || 0, S = L.sun, Mo = L.moon;
    const deg = S ? S.alt / RAD : -9 + L.day * 49;                         
    const facing = S ? Math.cos(S.da) : 1;                                 
    const tw = sm((deg + 8) / 8) * (1 - sm((deg - 2) / 10));               
    const nw = 1 - sm((deg + 10) / 8);                                     
    const ml = Mo && Mo.alt > 0 ? sm(Mo.alt / .2) * Mo.frac * nw : 0;      
    let top, bot;
    if (S) { top = ramp(deg, ZEN); bot = ramp(deg, HOR); } else { const d = L.day; top = tri(d, [6, 11, 24], [34, 44, 100], [104, 164, 222]); bot = tri(d, [18, 30, 52], [226, 156, 126], [222, 236, 244]); }
    top = mix(top, [30, 48, 96], ml * .45); bot = mix(bot, [60, 80, 130], ml * .5);
     
    const wx = L.wx, mS = (env.se && env.se.m) || new Date(now + 9 * 3600000).getUTCMonth() + 1, dw = L.day * (1 - tw * .7);
    const TS = mS === 4 || mS === 5 ? [[126, 166, 210], .5, [234, 238, 238], .55] : mS >= 6 && mS <= 9 ? [[62, 134, 212], .4, [222, 238, 244], .5] : mS >= 10 && mS <= 11 ? [[46, 98, 184], .5, [214, 228, 242], .4] : [[108, 156, 214], .5, [238, 240, 244], .5];
    top = mix(top, TS[0], TS[1] * dw); bot = mix(bot, TS[2], TS[3] * dw);
    if (wx.veil) { const v = wx.veil; top = mix(mix(top, [166, 182, 204], .78 * L.day * v), [96, 88, 124], tw * .3 * v); bot = mix(bot, [224, 228, 232], .7 * dw * v); }
    bot = mix(bot, [238, 243, 249], .22 * L.day * (1 - tw));               
     
    const g0 = c.createLinearGradient(0, 0, 0, hz);
    for (const t of [0, .14, .28, .42, .56, .68, .79, .89, .96, 1]) g0.addColorStop(t, rgb(mix(top, bot, Math.pow(t, 1.75))));
    c.fillStyle = g0; c.fillRect(0, 0, W, hz + 1); if (H > hz + 1) { c.fillStyle = rgb(bot); c.fillRect(0, hz + 1, W, H - hz - 1); }    

     
    let hor = bot;
    if (S && tw > .01) {
      const gc = ramp(deg, GLOW), a = tw * (.12 + .88 * sm(facing * .8 + .4)), xg = W / 2 + Math.sin(S.da) * W * 1.1, rx = W * .95, ry = hz * .62;
      if (a > .01) {
        const sp = bakeGlow(Math.round(deg * 2) / 2);
        if (sp) { c.globalAlpha = Math.min(1, a * 1.15); c.drawImage(sp, xg - rx, hz - ry, rx * 2, ry); c.globalAlpha = 1; }
        else {
          c.save(); c.translate(xg, hz); c.scale(1, ry / rx);
          const gr = c.createRadialGradient(0, 0, 0, 0, 0, rx);
          gr.addColorStop(0, rgb(gc, .95 * a)); gr.addColorStop(.25, rgb(gc, .55 * a)); gr.addColorStop(.5, rgb(gc, .25 * a)); gr.addColorStop(.75, rgb(gc, .07 * a)); gr.addColorStop(1, rgb(gc, 0));
          c.fillStyle = gr; const gx0 = Math.max(-xg, -rx), gx1 = Math.min(W - xg, rx); c.fillRect(gx0, -hz * rx / ry, Math.max(0, gx1 - gx0), (hz + 2) * rx / ry); c.restore();
        }
        const r0 = Math.abs(xg - W / 2) / rx; if (r0 < 1) hor = mix(hor, gc, a * (1 - r0) * (1 - r0) * .85);
      }
    }
     
    const bv = S ? sm((deg + 8) / 6) * (1 - sm(deg / 6)) * sm(-facing * 1.2 - .1) : 0;
    if (bv > .01 && !lite) {
      const g1 = c.createLinearGradient(0, hz, 0, hz * .42);
      g1.addColorStop(0, rgb([58, 70, 124], .55 * bv)); g1.addColorStop(.1, rgb([68, 80, 134], .4 * bv)); g1.addColorStop(.2, rgb([236, 172, 184], .62 * bv)); g1.addColorStop(.4, rgb([232, 176, 196], .36 * bv)); g1.addColorStop(.7, rgb([196, 160, 206], .12 * bv)); g1.addColorStop(1, rgb([196, 160, 206], 0));
      c.fillStyle = g1; c.fillRect(0, hz * .42, W, hz * .58 + 2);
      hor = mix(hor, [226, 170, 180], bv * .45);
    }

     
    const sv = (S || L.day < .5 ? sm((-deg - 3) / 7) * (1 - .7 * ml) : 0) * (1 - .6 * wx.veil);
    if (sv > .3 && ml < .22 && nw > .8) {
      const wd = W * 1.5, hd = hz * .36, sp = bakeMilky(wd, hd);
      if (sp) { c.save(); c.globalAlpha = Math.min(.9, sv * (1 - ml * 3.2)); c.translate(W * .56, hz * .4); c.rotate(-.6); c.drawImage(sp, -wd / 2, -hd / 2, wd, hd); c.restore(); }
    }
     
    if (sv > .02) {
      const n = lite ? 90 : 230;
      for (let i = 0; i < n; i++) {
        const y = hash(i, 2) * hz * .96;
        if (hash(i, 6) > 1 - .9 * (y / hz) * (y / hz)) continue;
        const b = .3 + .7 * hash(i, 4) * hash(i, 4), big = hash(i, 5);
        let al = clamp(sv * 1.3 - (1 - b) * .7, 0, 1) * (.7 + .3 * b);
        if (i % 9 === 0) al *= .62 + .38 * Math.sin(now / 900 * (.5 + hash(i, 7)) + hash(i, 8) * 6.3);
        if (al < .03) continue;
        const sz = big < .05 ? 2.6 : big < .24 ? 1.9 : 1.25, tint = hash(i, 9), x = hash(i, 1) * W;
        const col = tint < .16 ? [255, 206, 150] : tint < .36 ? [255, 240, 196] : tint < .7 ? [204, 220, 255] : [255, 255, 255];
        c.fillStyle = rgb(col, al); c.fillRect(x, y, sz, sz);
        if (sz > 2) { c.fillStyle = rgb(col, al * .3); c.fillRect(x - 2, y + .6, 6.4, 1.2); c.fillRect(x + .6, y - 2, 1.2, 6.4); }    
        else if (sz > 1.5) { c.fillStyle = rgb(col, al * .22); c.fillRect(x - 1, y - 1, 3.6, 3.6); }
      }
    }

     
    let xs = W / 2;
    if (S && S.inView) {
      const x = W / 2 + f * Math.tan(S.da), y = hz - f * Math.tan(S.alt), low = L.low, red = clamp(1 - deg / 5, 0, 1) * low;
      const col = mix(mix([255, 252, 238], [255, 150, 70], low), [255, 96, 44], red * .7), R = H * (.22 + .34 * low) * (1 + .5 * wx.veil), rd = H * (.018 + .02 * low) / R;
      if (wx.veil) c.globalAlpha = 1 - .38 * wx.veil;    
      const gr = c.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, rgb(col, .98)); gr.addColorStop(rd * .9, rgb(col, .98)); gr.addColorStop(rd * 1.05, rgb(col, .55 + .2 * low));
      gr.addColorStop(rd * 2.2, rgb(col, .2 + .08 * low)); gr.addColorStop(rd * 5, rgb(col, .08 + .04 * low)); gr.addColorStop(.3, rgb(col, .035 + .04 * low)); gr.addColorStop(1, rgb(col, 0));
      c.fillStyle = gr; const x0 = Math.max(0, x - R), y0 = Math.max(0, y - R); c.fillRect(x0, y0, Math.min(W, x + R) - x0, Math.min(hz + 2, y + R) - y0);    
      if (low > .25 && !lite) {    
        const PR = H * (.22 + .3 * low), y1 = Math.max(0, y - PR), y2 = Math.min(hz + 2, y + PR * .5);
        c.save(); c.translate(x, y); c.scale(.16, 1);
        const gp = c.createRadialGradient(0, 0, 0, 0, 0, PR); gp.addColorStop(0, rgb(col, .16 * low)); gp.addColorStop(.5, rgb(col, .05 * low)); gp.addColorStop(1, rgb(col, 0));
        c.fillStyle = gp; c.fillRect(-PR, y1 - y, PR * 2, y2 - y1); c.restore();
      }
      c.globalAlpha = 1; xs = x;
    } else if (S) xs = W / 2 + f * Math.tan(clamp(S.da, -1.35, 1.35));

     
    let xm = -1e5, ym = 0;
    if (Mo && Mo.inView) {
      xm = W / 2 + f * Math.tan(Mo.da); ym = hz - f * Math.tan(Mo.alt);
      const r = Math.max(7, H * .032), k = Mo.frac, vis = 1 - L.day * .45;
      if (ym < hz + r) {
        if (nw > .3 && k > .08) {
          const RR = H * .2, gr = c.createRadialGradient(xm, ym, r * .8, xm, ym, RR);
          gr.addColorStop(0, rgb([200, 214, 255], .26 * k * nw)); gr.addColorStop(1, rgb([200, 214, 255], 0));
          c.fillStyle = gr; c.fillRect(xm - RR, ym - RR, RR * 2, RR * 2);
          if (k > .3 && !lite) {    
            const R2 = r * 9, g2 = c.createRadialGradient(xm, ym, r * 5, xm, ym, R2);
            g2.addColorStop(0, rgb([214, 224, 255], 0)); g2.addColorStop(.35, rgb([214, 224, 255], .06 * k * nw)); g2.addColorStop(.55, rgb([255, 236, 214], .035 * k * nw)); g2.addColorStop(1, rgb([214, 224, 255], 0));
            c.fillStyle = g2; c.fillRect(xm - R2, ym - R2, R2 * 2, R2 * 2);
          }
        }
        const disc = bakeMoon(r, nw > .5 ? 1 : 0);
        c.save(); c.translate(xm, ym);
        if (disc && k < .55 && nw > .3) { c.globalAlpha = .17 * (1 - k * 1.6) * nw; c.drawImage(disc, -r, -r, r * 2, r * 2); c.globalAlpha = 1; }    
        else if (nw > .3) { c.fillStyle = rgb([140, 156, 200], .12 * nw); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
        c.rotate(Mo.ang);
        c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
        const tx = Math.max(.01, Math.abs(1 - 2 * k)) * r;
        if (k < .5) c.ellipse(0, 0, tx, r, 0, Math.PI / 2, -Math.PI / 2, true); else c.ellipse(0, 0, tx, r, 0, Math.PI / 2, Math.PI * 1.5, false);
        if (disc) { c.clip(); c.rotate(-Mo.ang); c.globalAlpha = .92 * vis; c.drawImage(disc, -r, -r, r * 2, r * 2); }
        else { c.fillStyle = rgb(mix([244, 246, 250], [252, 244, 214], nw), .9 * vis); c.fill(); }
        c.restore();
      }
    }

     
    const ok = window.RailKumo.paint(c, W, hz, L, env, { cloudCols, S, Mo, deg, facing, tw, nw, ml, xs, xm, ym, hor });

     
    return { ok, top, bot: hor, air: S ? mix(hor, [150, 170, 205], .1 * (1 - nw)).map((v, i) => v * (.95 + .05 * nw)) : tri(L.day, [14, 22, 40], [150, 120, 150], [206, 222, 232]) };
  }
   
   
  const sunlit = (col, L, facing = 0) => {
    if (!L.sun || L.sun.alt <= 0) return col;
    return facing >= 0 ? mix(col, mix([255, 244, 224], [255, 168, 96], L.low), facing * (.1 + .22 * L.low) * L.day) : mix(col, [38, 48, 86], -facing * (.16 + .14 * L.low) * L.day);
  };
  const sunX = L => L.sun && L.sun.alt > 0 ? Math.sin(L.sun.da) : 0;    
   
  const SHD = [];
  function cloudShade(c, x, y, rx, ry, a, snow, flip) {
    const k = snow === 'sky' ? 3 : snow === 'lit' ? 2 : snow ? 1 : 0; let cv = SHD[k];
    if (!cv) {
      cv = SHD[k] = document.createElement('canvas'); cv.width = 256; cv.height = 96; const g = cv.getContext('2d'), col = k === 3 ? [250, 251, 252] : k === 2 ? [226, 236, 176] : k ? [62, 92, 158] : [12, 30, 52];    
      for (let i = 0; i < 13; i++) { const u = (i + .5) / 13, r = 20 + 18 * Math.sin(u * Math.PI) + 8 * hash(i, 951), px = 34 + 188 * u, py = 48 + (hash(i, 952) - .5) * 26, gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, rgb(col, .42)); gr.addColorStop(.55, rgb(col, .26)); gr.addColorStop(1, rgb(col, 0)); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); }
    }
    c.globalAlpha = a; if (flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(cv, -rx, y - ry, rx * 2, ry * 2); c.restore(); } else c.drawImage(cv, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1;
  }
  window.RailSceneryParts = { cloudShade, u: { mix, rgb, hash, clamp, tri, sm, sunlit, sunX }, light, sky, thing() {} };
})();
