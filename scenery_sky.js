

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
  

  function skyDay(now) { const n = Math.floor(((now || 0) + 9 * 3600000) / 86400000), r = hash(n, 77), type = r < .1 ? 0 : r < .24 ? 1 : r < .54 ? 2 : r < .83 ? 3 : 4; return { n, type, veil: type === 4 ? 1 : 0, shade: [0, .3, .8, 1, 0][type] }; }
  function light(o) { const L = light0(o); L.wx = skyDay(o.now); return L; }
  function light0(o) {
    if (o.heading == null || o.lat == null) return { day: o.day, sun: null, moon: null, low: 0 };
    const s = sun(o.now, o.lat, o.lon), wa = (o.heading + (o.win === 0 ? -90 : 90)) * Math.PI / 180;
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const da = wrap(s.az - wa);
    const deg = s.alt * 180 / Math.PI, day = sm((deg + 7) / 15);    
    const m = moonPos(o.now, o.lat, o.lon, s.Ls), mda = wrap(m.az - wa), sd = wrap(s.az - m.az);
     
    const dx = Math.cos(s.alt) * Math.sin(sd), dy = Math.cos(m.alt) * Math.sin(s.alt) - Math.sin(m.alt) * Math.cos(s.alt) * Math.cos(sd);
    const moon = { alt: m.alt, da: mda, inView: m.alt > -.03 && Math.abs(mda) < 1.1, frac: m.frac, ang: Math.atan2(-dy, dx) };
    return { day, sun: { alt: s.alt, da, inView: s.alt > -.05 && Math.abs(da) < 1.1 }, moon, low: s.alt > -.05 ? clamp(1 - s.alt / .35, 0, 1) : 0 };
  }

   
   
  const ramp = (x, K) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return mix(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
  const ZEN = [[-12, [4, 8, 24]], [-6, [18, 32, 86]], [-2, [38, 64, 134]], [3, [50, 98, 184]], [10, [58, 118, 204]], [25, [64, 128, 212]]];    
  const HOR = [[-12, [16, 26, 54]], [-6, [58, 68, 124]], [-2, [116, 108, 164]], [2, [180, 166, 198]], [7, [208, 208, 228]], [14, [222, 232, 244]], [30, [228, 240, 248]]];    
  const GLOW = [[-8, [124, 72, 156]], [-4, [236, 104, 124]], [0, [255, 142, 72]], [5, [255, 172, 104]], [14, [255, 212, 150]]];    
  const TAU = Math.PI * 2;
  const bakeFn = () => window.RailSceneryParts && window.RailSceneryParts.bake;    

   
   
   
  const quant = (x, n) => Math.round(clamp(x, 0, 1) * n);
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
   
  function puff(g, x, y, rx, ry, K, sdx, pass, al) {
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.globalAlpha = al == null ? 1 : al;
    let gr;
    if (pass === 2) {    
      gr = g.createRadialGradient(0, rx * .1, 0, 0, rx * .1, rx * 1.1);
      gr.addColorStop(0, rgb(K.shd, .0)); gr.addColorStop(.78, rgb(K.shd, .0)); gr.addColorStop(.93, rgb(K.shd, .2)); gr.addColorStop(1, rgb(K.shd, 0));
    } else if (pass === 0) {
      gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      gr.addColorStop(0, rgb(K.shd)); gr.addColorStop(.68, rgb(K.shd)); gr.addColorStop(1, rgb(K.shd, 0));
    } else {
      const ox = sdx * rx * .3, oy = -rx * .3, R = rx * 1.02;
      gr = g.createRadialGradient(ox, oy, 0, ox, oy, R);
      gr.addColorStop(0, rgb(K.top)); gr.addColorStop(.4, rgb(mix(K.top, K.mid, .18))); gr.addColorStop(.72, rgb(K.mid, .96)); gr.addColorStop(1, rgb(K.mid, 0));
    }
    g.fillStyle = gr; g.fillRect(-rx * 1.1, -rx * 1.1, rx * 2.2, rx * 2.2);
    if (pass === 1 && K.rim) { g.strokeStyle = rgb(K.rim, K.ra); g.lineWidth = Math.max(.6, rx * .07); g.beginPath(); g.arc(0, 0, rx * .94, -Math.PI * .93, -Math.PI * .07); g.stroke(); }
    g.restore();
  }
  function drawPuffs(g, P, K, sdx) {
    P.sort((a, b) => b.rx - a.rx);
    g.globalCompositeOperation = 'source-over';
    for (const p of P) puff(g, p.x, p.y, p.rx, p.ry, K, sdx, 0, p.a);
    g.globalCompositeOperation = 'source-atop';
    for (const p of P) puff(g, p.x, p.y, p.rx, p.ry, K, sdx, 1, p.a);
    g.globalCompositeOperation = 'source-over';
  }
   
   
  function drawBody(g, w, h, P, K, sdx, base) {
    P.sort((a, b) => b.rx - a.rx);
    let top = base; for (const p of P) top = Math.min(top, p.y - p.ry);
    g.globalCompositeOperation = 'source-over';
    for (const p of P) { g.save(); g.translate(p.x, p.y); g.scale(1, p.ry / p.rx); g.globalAlpha = p.a == null ? 1 : p.a;
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, p.rx); gr.addColorStop(0, rgb(K.mid)); gr.addColorStop(.62, rgb(K.mid)); gr.addColorStop(1, rgb(K.mid, 0));
      g.fillStyle = gr; g.fillRect(-p.rx, -p.rx, p.rx * 2, p.rx * 2); g.restore(); }
    g.globalCompositeOperation = 'source-atop';
    const bh = Math.max(4, base - top), vg = g.createLinearGradient(0, top, 0, base);    
    vg.addColorStop(0, rgb(K.top)); vg.addColorStop(.38, rgb(mix(K.top, K.mid, .45))); vg.addColorStop(.75, rgb(K.mid)); vg.addColorStop(1, rgb(mix(K.mid, K.base, .7)));
    g.fillStyle = vg; g.fillRect(0, top - 2, w, bh + 4);
    const lx = w * (.5 + sdx * .26), lg = g.createRadialGradient(lx, top + bh * .3, 0, lx, top + bh * .3, w * .46);    
    lg.addColorStop(0, rgb(K.top, .6)); lg.addColorStop(1, rgb(K.top, 0)); g.fillStyle = lg; g.fillRect(0, top - 2, w, bh + 4);
    if (sdx) { const dg = g.createRadialGradient(w * .14, base - bh * .2, 0, w * .14, base - bh * .2, w * .4); dg.addColorStop(0, rgb(K.base, .34)); dg.addColorStop(1, rgb(K.base, 0)); g.fillStyle = dg; g.fillRect(0, top - 2, w, bh + 4); }    
    P.forEach((p, i) => {    
      if (p.rx < 2.5) return;
      const k = i < 3 ? 1.25 : i < 10 ? .8 : .4, ox = p.x + sdx * p.rx * .25, oy = p.y - p.rx * .3;
      const hg = g.createRadialGradient(ox, oy, 0, ox, oy, p.rx * .85); hg.addColorStop(0, rgb(K.top, .5 * k)); hg.addColorStop(1, rgb(K.top, 0)); g.fillStyle = hg; g.fillRect(p.x - p.rx, p.y - p.rx, p.rx * 2, p.rx * 2);
      if (i < 10) { const sx = p.x - sdx * p.rx * .3, sy = p.y + p.ry * .5, sg = g.createRadialGradient(sx, sy, 0, sx, sy, p.rx * .7); sg.addColorStop(0, rgb(K.shd, .22 * k)); sg.addColorStop(1, rgb(K.shd, 0)); g.fillStyle = sg; g.fillRect(sx - p.rx, sy - p.rx, p.rx * 2, p.rx * 2); }
    });
    if (K.rim) { const rg = g.createLinearGradient(0, top, 0, top + bh * .22); rg.addColorStop(0, rgb(K.rim, K.ra * .55)); rg.addColorStop(1, rgb(K.rim, 0)); g.fillStyle = rg; g.fillRect(0, top - 2, w, bh * .22 + 2); }    
    g.globalCompositeOperation = 'source-over';
  }
   
  function wavyBase(g, w, h, base, K, depth, rnd) {
    const N = 40, sw = w / N, ph = rnd() * 6;
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < N; i++) {
      const off = Math.sin(i * .55 + ph) * h * .012 + Math.sin(i * 1.7 + ph * 2) * h * .006, y0 = base + off;
      const cut = g.createLinearGradient(0, y0 - h * .05, 0, y0 + h * .01); cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = cut; g.fillRect(i * sw - .5, y0 - h * .05, sw + 1, h);
    }
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, base - h * depth, 0, base); sh.addColorStop(0, rgb(K.base, 0)); sh.addColorStop(.6, rgb(K.base, .2)); sh.addColorStop(1, rgb(K.base, .6));
    g.fillStyle = sh; g.fillRect(0, base - h * depth, w, h * depth + 2);
    g.globalCompositeOperation = 'source-over';
  }
   
  function flatBase(g, w, h, base, K, depth) {
    g.globalCompositeOperation = 'destination-out';
    const cut = g.createLinearGradient(0, base - h * .05, 0, base + h * .01); cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = cut; g.fillRect(0, base - h * .05, w, h);
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, base - h * depth, 0, base); sh.addColorStop(0, rgb(K.base, 0)); sh.addColorStop(.6, rgb(K.base, .22)); sh.addColorStop(1, rgb(K.base, .62));
    g.fillStyle = sh; g.fillRect(0, base - h * depth, w, h * depth + 2);
    g.globalCompositeOperation = 'source-over';
  }
  const CUM = [    
    { a: 1.05, n: 2, hf: .98, wf: .64, rf: .85 },      
    { a: 2.5, n: 4, hf: .74, wf: .9, rf: .85 },      
    { a: 2.1, n: 4, hf: .6, wf: .84, rf: .8 },       
    { a: 3.2, n: 3, hf: .42, wf: .9, rf: 1.05 },     
    { a: 1.4, n: 3, hf: .96, wf: .76, rf: .8 }];     
  function paintCum(g, w, h, rnd, K, sdx, sp) {
    const base = h * .88, P = [], n = sp.n, span = w * sp.wf, x0 = w * (.5 - sp.wf / 2), big = (rnd() * n) | 0;
    for (let k = 0; k < n; k++) {
      const u = (k + .5) / n, bell = 1 - (2 * u - 1) * (2 * u - 1) * .72, hk = Math.min(base - 3, h * sp.hf * bell * (.7 + .3 * rnd()) * (k === big ? 1.08 : 1));
      const r0 = Math.min(span / n * sp.rf * (k === big ? 1.3 : .72 + .3 * rnd()), hk * .52), cx = x0 + span * u + (rnd() - .5) * span / n * .45;    
      let ri = r0, y = base - ri * .7, first = true;
      for (let t = 0; t < 9; t++) {
        const rx = ri * (1 + (rnd() - .5) * .3), ry = rx * (first ? .8 : .94), px = cx + (rnd() - .5) * ri * .5;
        P.push({ x: px, y, rx, ry });
        const m = 2 + (rnd() * 3 | 0);
        for (let q = 0; q < m; q++) {    
          const an = -Math.PI * (.05 + .9 * rnd()), cr = rx * (.28 + .4 * rnd()), qx = px + Math.cos(an) * rx * .82, qy = y + Math.sin(an) * ry * .82;
          if (qy + cr * .3 < base - 2) P.push({ x: qx, y: qy, rx: cr, ry: cr * .92 });
        }
        const ny = y - ri * .62, nr = ri * (.8 + .12 * rnd()); if (nr < r0 * .28 || ny - nr < base - hk) break;
        y = ny; ri = nr; first = false;
      }
    }
    for (let k = 0; k < n + 1; k++) { const fr = span / n * .75, fy = h * .1; P.push({ x: x0 + span * k / n, y: base - fy * .8, rx: fr, ry: fy, a: .9 }); }    
    for (let q = 0; q < 5; q++) { const cr = h * (.025 + .03 * rnd()), qx = w * (.1 + .8 * rnd()), qy = base - h * (.1 + .5 * rnd()); P.push({ x: qx + (qx < w / 2 ? -1 : 1) * span * .38 * rnd(), y: qy, rx: cr, ry: cr * .8, a: .42 }); }    
    drawBody(g, w, h, P, K, sdx, base); wavyBase(g, w, h, base, K, .3, rnd);
  }
  function paintSc(g, w, h, rnd, K, sdx, rows) {    
     
    const k2 = { top: mix(K.top, [226, 230, 238], .32), mid: mix(K.mid, [176, 188, 208], .45), base: mix(K.base, [120, 134, 160], .3), shd: mix(K.shd, [140, 152, 176], .4), rim: K.rim, ra: K.ra };
    const P = [], base = h * .86, ph = rnd() * 6, nb = 12 + (rnd() * 4 | 0);
    for (let k = 0; k < nb; k++) {    
      const u = (k + .5) / nb, e = Math.pow(Math.sin(Math.PI * u), .7) * (.78 + .22 * Math.sin(u * 9 + ph)) * .93 + .07, rx = w / nb * (.55 + 1.5 * Math.sin(Math.PI * u) + .5 * rnd()), ry = h * (.3 + .1 * rnd()) * e;
      P.push({ x: w * (.04 + .92 * u), y: base - ry * .9 + Math.sin(u * 4 + ph) * h * .03, rx: Math.max(rx, ry * 1.6), ry, a: .5 + .5 * e });
    }
    drawBody(g, w, h, P, k2, sdx, base);
    g.globalCompositeOperation = 'source-atop';
    const nR = 3 + (rows > 1 ? 0 : 1);
    for (let r = 0; r < nR; r++) {    
      const yy = h * (.2 + .6 * (r + .5) / nR), p2 = rnd() * 6;
      for (let k = 0; k < 9; k++) {
        const u = (k + .5) / 9, x = w * (.06 + .88 * u) + (rnd() - .5) * w * .04, y = yy + Math.sin(u * 5 + p2) * h * .035, rx = w * (.07 + .06 * rnd()), ry = h * (.045 + .02 * rnd());
        g.save(); g.translate(x, y + ry * 1.5); g.scale(1, ry / rx);    
        let gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, rgb(k2.shd, .34)); gr.addColorStop(1, rgb(k2.shd, 0)); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
        g.save(); g.translate(x, y - ry * .3); g.scale(1, ry / rx);    
        gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, rgb(k2.top, .62)); gr.addColorStop(1, rgb(k2.top, 0)); g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
      }
    }
    g.globalCompositeOperation = 'source-over';
    wavyBase(g, w, h, base, k2, .35, rnd);
    g.globalCompositeOperation = 'destination-in';    
    const ed = g.createLinearGradient(0, 0, w, 0); for (let q = 0; q <= 8; q++) { const u = q / 8 * .3, v = q / 8, a = v * v * (3 - 2 * v); ed.addColorStop(u, `rgba(0,0,0,${a})`); ed.addColorStop(1 - u, `rgba(0,0,0,${a})`); } g.fillStyle = ed; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }
  function paintCi(g, w, h, rnd, K) {    
     
    g.lineCap = 'round';
    const col = mix(K.top, [255, 255, 255], .3), nS = 3 + (rnd() * 2 | 0);
    for (let s = 0; s < nS; s++) {
      const x0 = w * (.05 + .25 * rnd()), y0 = h * (.2 + .5 * rnd()), len = w * (.45 + .45 * rnd()), bend = (rnd() - .4) * h * .6, N = 30, B = 11;
      for (let bI = 0; bI < B; bI++) {
        const dy = (rnd() - .5) * h * .13, dx = (rnd() - .5) * len * .12, lf = .55 + .45 * rnd(), wid = h * (.04 + .05 * rnd()), drift = rnd() * h * .35, ab = .06 + .06 * rnd();
        for (let i = 0; i < N; i++) {
          const t0 = i / N * lf, t1 = (i + 1) / N * lf, f = i / N, env = Math.pow(Math.sin(Math.PI * Math.min(1, f * 1.2 + .02)), .6) * (1 - f * .55);
          const p0 = { x: x0 + dx + len * t0, y: y0 + dy + bend * Math.sin(t0 * 2.2) + t0 * h * .15 + f * f * drift }, p1 = { x: x0 + dx + len * t1, y: y0 + dy + bend * Math.sin(t1 * 2.2) + t1 * h * .15 + (f + 1 / N) * (f + 1 / N) * drift };
          g.strokeStyle = rgb(bI % 3 === 0 ? mix(col, K.mid, .35) : col, ab * env); g.lineWidth = Math.max(.8, wid * (1 - f * .85)); g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
        }
      }
    }
  }
  function paintAl(g, w, h, rnd, K, sdx) {    
    const P = [], M = 6, tilt = (rnd() - .5) * .25;    
    for (let j = 0; j < M; j++) {
      const N = 9 + (rnd() * 7 | 0), sz = .75 + .6 * rnd(), ph = rnd() * 6;
      for (let i = 0; i < N; i++) {
        const u = (i + .5 + (rnd() - .5) * .7) / N, v = (j + .5) / M + Math.sin(u * 5 + ph) * .05 + (u - .5) * tilt, e = Math.max(0, 1 - Math.pow((u - .5) * 2, 2) - Math.pow((v - .5) * 2, 2) * .9);
        if (e < .08 || rnd() < .18) continue;
        const rx = w / 14 * (.3 + .5 * rnd() * rnd() + .15) * sz * (.55 + .45 * e);
        P.push({ x: w * u, y: h * (.12 + .76 * v) + (rnd() - .5) * rx * .8, rx, ry: rx * (.55 + .3 * rnd()), a: Math.min(.8, e * 1.8) * (.7 + .3 * rnd()) });
      }
    }
    drawPuffs(g, P, K, sdx);
  }
  function paintHz(g, w, h, rnd, K, sdx) {    
    const P = [], base = h * .86, n = 34;
    for (let k = 0; k < n; k++) {
      const u = (k + .5) / n, e = .45 + .55 * Math.sin(Math.PI * (u * 3 % 1)) * (.6 + .4 * Math.sin(u * 7.3)), rx = w / n * (1.1 + 1.2 * rnd()), ry = h * (.2 + .35 * rnd()) * e;
      P.push({ x: w * u, y: base - ry * .7, rx: Math.max(rx, ry * 1.5), ry, a: .9 });
    }
    drawPuffs(g, P, K, sdx); flatBase(g, w, h, base, K, .3);
    g.globalCompositeOperation = 'destination-in'; const ed = g.createLinearGradient(0, 0, w, 0); ed.addColorStop(0, 'rgba(0,0,0,0)'); ed.addColorStop(.06, 'rgba(0,0,0,1)'); ed.addColorStop(.94, 'rgba(0,0,0,1)'); ed.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ed; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }
  const ASPECT = { cum: v => CUM[v].a, sc: v => [5.6, 4.6][v], ci: v => [4.8, 5.8][v], al: () => 2.5, hz: () => 10 };
  function bakeCloud(kind, v, hpx, p, sdx, W) {    
    const bk = bakeFn(); if (!bk) return null;
    const K = cloudCols(p), key = [p.tc, p.aw, p.nw, p.ml, p.mr, p.inv, sdx].join('.');
    const paint = (g, w, h, rnd) => {
      if (kind === 'cum') { g.save(); g.translate(w / 2, h * .88); g.scale(.84, .84); g.translate(-w / 2, -h * .88); paintCum(g, w, h, rnd, K, sdx, CUM[v]); g.restore(); }    
      else if (kind === 'sc') paintSc(g, w, h, rnd, K, sdx, v ? 1 : 2);
      else if (kind === 'ci') paintCi(g, w, h, rnd, K);
      else if (kind === 'al') paintAl(g, w, h, rnd, K, sdx);
      else paintHz(g, w, h, rnd, K, sdx);
    };
    return bk('cl-' + kind, v, hpx * 1.5, ASPECT[kind](v), key, paint);
  }

   
  function cumulus(c, x, y, w, h, n, seed, lit, shade, a, dx) {
    const bx = [], bw = [], bh = [];
    for (let k = 0; k < n; k++) { const u = (k + .5) / n, bell = 1 - (2 * u - 1) * (2 * u - 1) * .6; bx.push(x + (u - .5) * w * .8); bw.push(w * (.2 + .1 * hash(seed, 70 + k))); bh.push(h * (.45 + .55 * bell) * (.72 + .28 * hash(seed, 80 + k))); }
    const path = (lift, shift) => { c.beginPath(); for (let k = 0; k < n; k++) { const t = lift / bh[k], rr = Math.sqrt(Math.max(0, 1 - t * t)); c.ellipse(bx[k] + shift, y - lift, Math.max(1, bw[k] * (lift ? rr * .97 : 1)), Math.max(1, bh[k] - lift), 0, Math.PI, TAU); } };
    c.fillStyle = rgb(shade, a); path(0, 0); c.fill();
    c.fillStyle = rgb(lit, a); path(h * .2, dx * w * .02); c.fill();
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
      Math.floor((now + 9 * 3600000) / 86400000) + '.' + (night ? Math.floor(now / 250) : Math.floor(now / 4000));
    const C = skyCache;
    if (C.ok && C.key === key && C.cv && C.cv.width === W && C.cv.height === H) { c.drawImage(C.cv, 0, 0); return C.ret; }
    if (!C.cv || C.cv.width !== W || C.cv.height !== H) { C.cv = document.createElement('canvas'); C.cv.width = W; C.cv.height = H; C.g = C.cv.getContext('2d'); }
    const P = window.RailSceneryParts, m0 = P.bakeStats ? P.bakeStats().misses : 0;
    C.g.clearRect(0, 0, W, H);
    const ret = skyDraw(C.g, W, H, hz, L, env);
    C.ok = !(P.bakeStats && P.bakeStats().misses !== m0); C.key = key; C.ret = ret;    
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
     
    const wx = L.wx || skyDay(now), mS = (env.se && env.se.m) || new Date(now + 9 * 3600000).getUTCMonth() + 1, dw = L.day * (1 - tw * .7);
    const TS = mS === 4 || mS === 5 ? [[126, 166, 210], .5, [234, 238, 238], .55] : mS >= 6 && mS <= 9 ? [[62, 134, 212], .4, [222, 238, 244], .5] : mS >= 10 && mS <= 11 ? [[46, 98, 184], .5, [214, 228, 242], .4] : [[108, 156, 214], .5, [238, 240, 244], .5];
    top = mix(top, TS[0], TS[1] * dw); bot = mix(bot, TS[2], TS[3] * dw);
    if (wx.veil) { top = mix(mix(top, [166, 182, 204], .78 * L.day), [96, 88, 124], tw * .3); bot = mix(bot, [224, 228, 232], .7 * dw); }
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

     
    const sv = (S || L.day < .5 ? sm((-deg - 3) / 7) * (1 - .7 * ml) : 0) * (wx.veil ? .4 : 1);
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
      const col = mix(mix([255, 252, 238], [255, 150, 70], low), [255, 96, 44], red * .7), R = H * (.22 + .34 * low) * (wx.veil ? 1.5 : 1), rd = H * (.018 + .02 * low) / R;
      if (wx.veil) c.globalAlpha = .62;    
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

     
     
    const dayn = wx.n, rg = wx.type;
    const mo = (env.se && env.se.m) || new Date(now + 9 * 3600000).getUTCMonth() + 1;
    const winter = mo === 12 || mo <= 3, summer = mo >= 6 && mo <= 9, fall = mo === 10 || mo === 11, spring = mo === 4 || mo === 5;
    const span = W * 1.5, clouds = [];
    const addC = (kind, v, d, hpx, key, al, spd) => {
      const sd = key + 13 * dayn, y = hz * (.1 + .78 * d), x = (((hash(sd, 11) * span + now / 90000 * (6 + 8 * hash(sd, 12)) * (spd == null ? .4 + .6 * (1 - d) : spd)) % span) + span) % span - W * .25;
      clouds.push({ kind, v, d, y, hpx, x, al, sd, z: kind === 'ci' ? 3 : kind === 'al' ? 2.6 : kind === 'hz' ? 2 : d });
    };
    const pool = summer ? [0, 4, 4, 1, 2, 0] : spring ? [1, 2, 3, 2, 1] : fall ? [2, 3, 3, 2] : [3, 3, 2];
    const grow = summer ? 1.25 : winter ? .85 : fall ? .8 : 1;
    let nCum = rg === 2 ? 3 + (hash(dayn, 78) * 3 | 0) : rg === 3 ? 5 + (hash(dayn, 79) * 2 | 0) : 0;
    if (fall) nCum = Math.ceil(nCum * .6); if (lite) nCum = Math.min(nCum, 3);
    for (let i = 0; i < nCum; i++) {
      const sd = i * 7 + 3 + 31 * dayn;
      const d = rg === 3 ? .46 + .16 * hash(sd, 60) + .0 * i : Math.pow((i + .2 + .6 * hash(sd, 60)) / nCum, .62) * .9;
      const s = 1 - .72 * d, v = pool[(hash(sd, 61) * pool.length) | 0];
      if (winter) { addC('sc', hash(sd, 62) < .5 ? 0 : 1, d, H * (.12 + .06 * hash(sd, 63)) * (.3 + .7 * s) * 1.3, 100 + i, .85); continue; }
      const hc = H * (.15 + .1 * hash(sd, 63)) * (.3 + .7 * s) * grow * (v === 0 ? 1.7 : v === 4 ? 1.45 : v === 3 ? .85 : 1);
      const dd = rg === 3 ? d + (i - nCum / 2) * .0 : d; addC('cum', v, dd, hc, i, .94 - .3 * dd);
      if (rg === 3) clouds[clouds.length - 1].x = (((i + .5) / nCum * span * .96 + hash(sd, 11) * span * .1 + now / 90000 * 9) % span + span) % span - W * .25;    
    }
    const nCi = rg === 0 ? 1 : rg === 1 ? 3 + (hash(dayn, 80) * 3 | 0) : rg === 2 ? 1 + (hash(dayn, 80) * 2 | 0) : (hash(dayn, 80) * 2 | 0);
    for (let i = 0, N = Math.min(lite ? 2 : 9, nCi + (fall || winter ? 1 : 0)); i < N; i++) { const sd = 200 + i; addC('ci', hash(sd + dayn, 81) < .5 ? 0 : 1, .05 + .3 * hash(sd + dayn, 82), H * (.1 + .07 * hash(sd + dayn, 83)), 200 + i, (.5 + .35 * hash(sd + dayn, 84)) * (rg === 0 ? .6 : 1), 1.4); }
    if (fall && rg > 0 && !lite) for (let i = 0; i < 1 + (hash(dayn, 85) * 2 | 0); i++) addC('al', 0, .15 + .2 * hash(dayn + i, 86), H * (.12 + .05 * hash(dayn + i, 87)), 300 + i, .85, .9);
    if (rg > 0) for (let i = 0; i < (lite ? 2 : 3); i++) addC('hz', i % 2, .995, H * (.032 + .02 * hash(dayn + i, 88)), 400 + i, .55, .2);
    if (rg === 4 && !lite) {    
      for (let i = 0; i < 6; i++) { const sd = i * 5 + 17 * dayn; addC('sc', i % 2, .06 + .82 * (i + hash(sd, 64) * .6) / 6, H * (.3 - .036 * i) * (.8 + .4 * hash(sd, 65)), 500 + i, .34, .6); }
    }
    clouds.sort((p, q) => q.z - p.z);    
    const bakedLite = bakeFn() ? true : false;
    for (const q of clouds) {
      const dxn = (q.x - xs) / (W * .7), nearF = S && facing > -.2 ? Math.exp(-dxn * dxn * 1.6) * sm(facing * 1.6 + .5) : 0, near = q.kind === 'ci' ? Math.max(nearF, S && facing > -.4 ? .45 * sm(facing * 1.6 + .6) : 0) : nearF;
      const tc = tw * near, aw = tw * (1 - near);
      let mr = 0;
      if (Mo && ml > .05) mr = Math.exp(-((q.x - xm) * (q.x - xm) + (q.y - ym) * (q.y - ym)) / (W * .3 * W * .3)) * Mo.frac;
      const p = { tc: quant(tc, 3), aw: quant(aw, 3), nw: quant(nw, 3), ml: quant(ml * 1.6, 3), mr: nw > .3 ? quant(mr, 2) : 0, inv: quant(1 - sm((deg + 2) / 5), 3) };
      const sdr = S ? clamp(Math.sin(S.da) * 1.5, -1, 1) : .5, sdx = Math.abs(sdr) < .25 ? 0 : 1, flip = sdr < -.25 || (Math.abs(sdr) < .25 && hash(q.sd, 17) < .5);
      const v = q.kind === 'cum' ? q.v : q.v, sp = bakeCloud(q.kind, v, q.hpx, p, sdx, W);
      const a = q.al * (1 - (q.kind === 'ci' ? .7 : .3) * nw);
      if (sp) {
        const hpx = q.hpx * (q.kind === 'hz' ? 1 : 1), w = hpx * sp.width / sp.height, by = q.y;    
        c.globalAlpha = clamp(a, 0, 1);
        if (flip) { c.save(); c.translate(q.x, 0); c.scale(-1, 1); c.drawImage(sp, -w / 2, by - hpx * .88, w, hpx); c.restore(); }
        else c.drawImage(sp, q.x - w / 2, by - hpx * .88, w, hpx);
        c.globalAlpha = 1;
      } else if (q.kind === 'cum' || q.kind === 'sc') {    
        let lit = [255, 255, 255], shade = [190, 205, 228];
        lit = mix(lit, [255, 200, 150], tc * .85); shade = mix(shade, [232, 118, 96], tc * .9);
        lit = mix(lit, [214, 196, 218], aw * .55); shade = mix(shade, [128, 118, 160], aw * .8);
        lit = mix(lit, mix([44, 56, 92], [96, 110, 150], ml), nw); shade = mix(shade, mix([20, 28, 52], [50, 62, 100], ml), nw);
        lit = mix(lit, hor, q.d * .5); shade = mix(shade, hor, q.d * .6);
        cumulus(c, q.x, q.y, q.hpx * 2.4, q.hpx, 4 + (hash(q.sd, 16) * 3 | 0), q.sd, lit, shade, a, S ? Math.sign(Math.sin(S.da)) * near : 0);
      }
    }

     
    return { top, bot: hor, air: S ? mix(hor, [150, 170, 205], .1 * (1 - nw)).map((v, i) => v * (.95 + .05 * nw)) : tri(L.day, [14, 22, 40], [150, 120, 150], [206, 222, 232]) };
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
