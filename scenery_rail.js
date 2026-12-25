

(() => {
  'use strict';
  const P = window.RailSceneryParts;
  if (!P || !P.u) return;
  const { mix, rgb, hash, clamp, sunlit, sunX } = P.u;
  const TAU = Math.PI * 2, K = .55;    
  const sm01 = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const spr = (R, name, v, hpx, asp, paint, key) => (P.bake && hpx > 1 && hpx < 6000) ? P.bake(name + '@' + asp.toFixed(2), v, Math.max(8, hpx), asp, key == null ? R.lightKey : key, paint) : null;

   
  function mkC(R) {
    const L = R.L, sx = !L.sun ? -.45 : sunX(L), k = clamp(sx * 1.8, -1, 1);
    const C = (col, nx = 0, up = 0, keep = 0) => R.lit(sunlit(col, L, clamp(nx * k + up * .45, -1, 1)), keep);
    return C;
  }
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); };
  function blade(g, x0, y0, x1, y1, bw, bend, col) {
    const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
    g.fillStyle = col; g.beginPath(); g.moveTo(x0 - bw, y0); g.quadraticCurveTo(mx - bw * .6, my, x1, y1); g.quadraticCurveTo(mx + bw * .6, my, x0 + bw, y0); g.closePath(); g.fill();
  }
  function leafAt(g, x, y, ang, len, wd, col, vein) {
    g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * .2, -wd, len * .72, -wd * .85, len, 0); g.bezierCurveTo(len * .72, wd * .85, len * .2, wd, 0, 0); g.fill();
    if (vein) { g.strokeStyle = vein; g.lineWidth = Math.max(.6, wd * .12); g.beginPath(); g.moveTo(0, 0); g.lineTo(len * .92, 0); g.stroke(); }
    g.restore();
  }
  const grounding = (g, w, h, a = .4) => {    
    g.save(); g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, h, 0, h * .55); gr.addColorStop(0, `rgba(16,22,12,${a})`); gr.addColorStop(1, 'rgba(16,22,12,0)');
    g.fillStyle = gr; g.fillRect(0, h * .5, w, h * .5); g.restore();
  };

   
  function pal(se) {
    if (se.snow) return { dark: [98, 82, 60], mid: [134, 112, 80], light: [172, 150, 108], dry: [190, 170, 130] };
    if (se.late) return { dark: [88, 76, 54], mid: [132, 114, 80], light: [176, 156, 110], dry: [198, 180, 134] };
    if (se.autumn) return { dark: [98, 88, 48], mid: [148, 132, 66], light: [192, 172, 88], dry: [204, 172, 98] };
    if (se.spring) return { dark: [78, 98, 52], mid: [116, 138, 70], light: [162, 176, 92], dry: [170, 150, 100] };
    const dry = se.m === 9 ? .35 : 0, p = { dark: [44, 88, 46], mid: [78, 130, 56], light: [128, 172, 74], dry: [170, 172, 90] };
    if (dry) for (const k of ['dark', 'mid', 'light']) p[k] = mix(p[k], [170, 150, 80], dry);
    return p;
  }

   
  function pTuft(g, w, h, rnd, C, se, o) {
    const pl = pal(se), n = o.n || 28;
    const it = [];
    for (let i = 0; i < n; i++) it.push({ x0: w * (.5 + (rnd() - .5) * .62), len: h * (.28 + .7 * Math.pow(rnd(), .85) * (o.tall ? 1 : .82)), lean: (rnd() - .5) * w * (o.tall ? .42 : .6), bw: w * (.011 + rnd() * .011), t: rnd(), t2: rnd() });
    it.sort((a, b) => b.len - a.len);
    for (const b of it) {
      const x1 = b.x0 + b.lean, y1 = h - b.len, nx = clamp((b.x0 - w / 2) / (w * .28) + b.lean / (w * .3), -1, 1);
      blade(g, b.x0, h, x1, y1, b.bw, b.lean * .25 + (b.t - .5) * w * .1, rgb(C(mix(pl.dark, pl.mid, b.t), nx, .2), 1));
      const f = .38; blade(g, b.x0 + b.lean * f * .8, h - b.len * f, x1, y1, b.bw * .55, b.lean * .1, rgb(C(mix(pl.mid, pl.light, .3 + .7 * b.t2), nx, .5), 1));
      if (o.seeds && b.t2 > .35) { g.fillStyle = rgb(C(mix(pl.dry, pl.light, .3), nx, .5), 1); for (let s = 0; s < 3; s++) { ell(g, x1 - b.lean * .05 * s, y1 + s * h * .035, w * .014, h * .028, b.lean * .01); g.fill(); } }
    }
    if (o.flower) {    
      for (let i = 0; i < (o.nf || 4); i++) {
        const x = w * (.22 + .56 * rnd()), y = h * (.18 + .5 * rnd()), r = Math.max(1.2, w * .026);
        g.fillStyle = rgb(C(o.flower, 0, .6, .3), 1); ell(g, x, y, r, r * .85); g.fill();
        if (o.center) { g.fillStyle = rgb(C(o.center, 0, .6, .3), 1); ell(g, x, y, r * .42, r * .42); g.fill(); }
      }
    }
    grounding(g, w, h);
  }
  function pSusuki(g, w, h, rnd, C, se) {
    const pl = pal(se), n = 15, late = se.late || se.snow;
    for (let i = 0; i < n; i++) {    
      const x0 = w * (.5 + (rnd() - .5) * .3), dir = rnd() < .5 ? -1 : 1, len = h * (.5 + .4 * rnd()), x1 = x0 + dir * w * (.18 + .28 * rnd()), y1 = h - len * (.55 + .3 * rnd());
      const nx = clamp(dir * .8 + (rnd() - .5) * .6, -1, 1);
      blade(g, x0, h, x1, y1, w * .014, dir * w * .06, rgb(C(mix(pl.mid, pl.light, rnd()), nx, .3), 1));
      blade(g, x0 + (x1 - x0) * .4, h - (h - y1) * .5, x1 + dir * w * .04, y1 + h * .1, w * .007, dir * w * .02, rgb(C(pl.dry, nx, .5), .9));
    }
    for (let i = 0; i < 5; i++) {    
      const x0 = w * (.5 + (rnd() - .5) * .22), dir = i % 2 ? 1 : -1, tx = x0 + dir * w * (.08 + .22 * rnd()), ty = h * (.06 + .22 * rnd());
      g.strokeStyle = rgb(C(pl.mid, dir * .6, .3), 1); g.lineWidth = Math.max(1, w * .012); g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + dir * w * .02, h * .5, tx, ty + h * .13); g.stroke();
      const pw = w * .13, ph = h * (.17 + .06 * rnd());
      g.fillStyle = rgb(C(late ? [196, 182, 156] : [214, 192, 150], dir * .5, .8, .2), .5); g.beginPath(); g.moveTo(tx, ty + ph); g.quadraticCurveTo(tx - pw, ty + ph * .4, tx + dir * pw * .2, ty); g.quadraticCurveTo(tx + pw, ty + ph * .4, tx, ty + ph); g.fill();
      g.strokeStyle = rgb(C(late ? [212, 202, 180] : [232, 214, 178], dir * .5, .9, .3), .55); g.lineWidth = .8;
      for (let k = 0; k < 16; k++) { const a = -1.55 + (k / 15) * 1.1 * dir + (rnd() - .5) * .3, l = ph * (.5 + .5 * rnd()); g.beginPath(); g.moveTo(tx, ty + ph * .75); g.lineTo(tx + Math.cos(a) * l * .9, ty + ph * .75 + Math.sin(a) * l); g.stroke(); }
    }
    grounding(g, w, h, .35);
  }
  function pFuki(g, w, h, rnd, C, se) {
    const nL = 3 + (rnd() * 2 | 0), lv = [];
    for (let i = 0; i < nL; i++) lv.push({ cx: w * (.2 + .6 * rnd()), cy: h * (.26 + .42 * rnd()), r: w * (.15 + .1 * rnd()), tl: (rnd() - .5) * .5 });
    lv.sort((a, b) => a.cy - b.cy);
    const gcol = se.autumn ? [168, 150, 62] : se.late ? [140, 118, 70] : se.spring ? [118, 164, 78] : [66, 132, 62];
    for (const l of lv) {
      g.strokeStyle = rgb(C([118, 146, 80], 0, 0), 1); g.lineWidth = Math.max(1.2, w * .02); g.beginPath(); g.moveTo(w / 2 + (rnd() - .5) * w * .1, h); g.quadraticCurveTo((l.cx + w / 2) / 2, h * .62, l.cx, l.cy + l.r * .4); g.stroke();
      g.save(); g.translate(l.cx, l.cy); g.rotate(l.tl); g.scale(1, .84);
      g.beginPath(); g.arc(0, 0, l.r, Math.PI / 2 + .32, Math.PI / 2 + TAU - .32); g.lineTo(0, l.r * .1); g.closePath();
      g.fillStyle = rgb(C(gcol, -.3, .5), 1); g.fill();
      g.save(); g.clip(); g.fillStyle = rgb(C(mix(gcol, [20, 50, 20], .5), 0, 0), .4); ell(g, l.r * .25, l.r * .35, l.r * .95, l.r * .8); g.fill();    
      g.fillStyle = rgb(C(mix(gcol, [200, 230, 120], .35), .6, 1), .5); ell(g, -l.r * .2, -l.r * .3, l.r * .55, l.r * .4); g.fill(); g.restore();
      g.strokeStyle = rgb(C(mix(gcol, [220, 240, 150], .5), 0, .6), .55); g.lineWidth = Math.max(.7, l.r * .035);
      for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + .5 + k * (TAU - 1) / 8; g.beginPath(); g.moveTo(0, l.r * .05); g.lineTo(Math.cos(a) * l.r * .88, Math.sin(a) * l.r * .88); g.stroke(); }
      g.strokeStyle = rgb(C(mix(gcol, [10, 30, 10], .6), 0, 0), .45); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, l.r, Math.PI / 2 + .32, Math.PI / 2 + TAU - .32); g.stroke();
      g.restore();
    }
    grounding(g, w, h, .3);
  }
  function pItadori(g, w, h, rnd, C, se) {    
    const dead = se.late || se.snow, lc = se.autumn ? [206, 166, 62] : se.spring ? [130, 170, 80] : [84, 142, 62], st = dead ? [120, 92, 66] : se.autumn ? [150, 116, 70] : [104, 128, 70], lv = [], ns = 4;
    for (let q = 0; q < ns; q++) {
      const x0 = w * (.5 + (q - 1.5) * .07 + (rnd() - .5) * .05), side = q < 2 ? -1 : 1, lean = side * w * (.06 + .2 * rnd()), top = h * (.05 + .34 * rnd()), at = t => [x0 + lean * t * t, h - (h - top) * (t - .1 * t * t) / .9];
      g.strokeStyle = rgb(C(st, side * .3, .3), 1); g.lineCap = 'round';
      for (let k = 0; k < 8; k++) { const a = at(k / 8), b = at((k + 1) / 8); g.lineWidth = Math.max(1, w * .026 * (1 - k * .085)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      if (dead) { g.lineWidth = Math.max(.8, w * .01); for (let k = 0; k < 6; k++) { const p = at(.45 + k * .1), d = k & 1 ? 1 : -1; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + d * w * .06, p[1] - h * .03, p[0] + d * w * (.08 + .05 * rnd()), p[1] + h * .02); g.stroke(); } if (se.snow) { const p = at(1); g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .95); ell(g, p[0], p[1] + 2, w * .035, h * .016); g.fill(); } continue; }
      for (let k = 0; k < 11; k++) { const t = .26 + .74 * (k + rnd() * .5) / 11, p = at(t), d = (k & 1 ? 1 : -1) * (rnd() < .15 ? -1 : 1), ln = w * (.25 - .13 * t) * (.75 + .5 * rnd()), dn = .5 - .75 * t + (rnd() - .5) * .7; lv.push([p[0], p[1], d > 0 ? dn : Math.PI - dn, ln, d, t, rnd()]); }
      if (!se.spring && !se.autumn && (se.m === 8 || se.m === 9)) { const p = at(1); g.fillStyle = rgb(C([244, 242, 226], .4, .8), .95); for (let k = 0; k < 22; k++) { const u = rnd(); ell(g, p[0] + (rnd() - .5) * w * .13 * (1.1 - u), p[1] - h * .09 * u + h * .03, w * .011, w * .009); g.fill(); } }
    }
    lv.sort((a, b) => (a[6] - b[6]));    
    lv.forEach((l, n) => { const u = n / lv.length, f = mix(mix(lc, [22, 62, 34], .55 * (1 - u)), [190, 214, 120], .12 * u * l[5]); leafAt(g, l[0], l[1], l[2], l[3], l[3] * .42, rgb(C(f, l[4] * .6, .3 + .5 * l[5]), 1), u > .45 ? rgb(C(mix(lc, [226, 240, 180], .45), l[4] * .6, .7), .55) : null); });
    grounding(g, w, h, .34);
  }
  function pLupine(g, w, h, rnd, C, se) {
    const cols = [[128, 88, 178], [214, 124, 172], [244, 240, 250], [98, 116, 204], [150, 90, 190]];
    for (let r = 0; r < 4; r++) {    
      const cx = w * (.28 + .44 * rnd()), cy = h * (.86 + .08 * rnd());
      for (let k = 0; k < 7; k++) leafAt(g, cx, cy, -Math.PI * (.12 + .76 * k / 6) + (rnd() - .5) * .1, w * (.17 + .04 * rnd()), w * .035, rgb(C(mix([70, 128, 64], [110, 160, 80], rnd()), 0, .4), 1));
    }
    for (let s = 0; s < 3; s++) {
      const x0 = w * (.34 + .32 * s / 2 + (rnd() - .5) * .08), top = h * (.04 + .14 * rnd()), tx = x0 + (rnd() - .5) * w * .1, col = cols[(rnd() * cols.length) | 0];
      g.strokeStyle = rgb(C([90, 140, 70], 0, .2), 1); g.lineWidth = Math.max(1, w * .022); g.beginPath(); g.moveTo(x0, h * .9); g.lineTo(tx, top); g.stroke();
      const n = 20;
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1), y = h * .9 - (h * .9 - top) * (.42 + .58 * t), x = x0 + (tx - x0) * (.42 + .58 * t), r = w * (.04 - .026 * t);
        for (const dx of [-1, 1]) { g.fillStyle = rgb(C(mix(col, [255, 255, 255], .22 * rnd()), dx, .6, .3), 1); ell(g, x + dx * r * .6, y, r, r * .85); g.fill(); }
      }
    }
    grounding(g, w, h, .3);
  }
  function pShrub(g, w, h, rnd, C, se, hama) {
    const bare = se.snow || se.late;
    if (bare) {    
      for (let i = 0; i < 34; i++) {
        const x0 = w * (.5 + (rnd() - .5) * .28), tx = w * (.5 + (rnd() - .5) * .9), ty = h * (.1 + .6 * rnd());
        g.strokeStyle = rgb(C([86, 66, 52], (tx - w / 2) / w * 2, .1), 1); g.lineWidth = Math.max(.8, w * (.016 - .008 * rnd()));
        g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + (tx - x0) * .15, h - (h - ty) * .6, tx, ty); g.stroke();
        for (let k = 0; k < 2; k++) { const t = .5 + .3 * k, bx = x0 + (tx - x0) * (t * t), by = h - (h - ty) * t; g.lineWidth = .7; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (rnd() - .5) * w * .3, by - h * (.05 + .1 * rnd())); g.stroke(); }
        if (hama && rnd() < .3) { g.fillStyle = rgb(C([190, 50, 40], 0, .3), 1); ell(g, tx, ty, w * .014, w * .014); g.fill(); }
      }
      if (se.snow) {
        g.fillStyle = rgb(C([236, 240, 248], 0, 1, .5), .95); ell(g, w / 2, h * .96, w * .42, h * .09); g.fill();
        g.fillStyle = rgb(C([150, 170, 206], -1, 0, .3), .6); ell(g, w * .5 + (C.sx || 0), h * .99, w * .4, h * .05); g.fill();
        for (let i = 0; i < 12; i++) { g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .9); ell(g, w * (.2 + .6 * rnd()), h * (.25 + .5 * rnd()), w * .03, h * .014); g.fill(); }
      }
      grounding(g, w, h, .25); return;
    }
     
    g.save(); g.translate(w / 2, h * .93); g.scale(1, .16); { const gr = g.createRadialGradient(0, 0, 0, 0, 0, w * .47); gr.addColorStop(0, 'rgba(12,24,14,.5)'); gr.addColorStop(.6, 'rgba(12,24,14,.26)'); gr.addColorStop(1, 'rgba(12,24,14,0)'); g.fillStyle = gr; g.fillRect(-w / 2, -w / 2, w, w); } g.restore();
    g.fillStyle = rgb(C(se.autumn ? [74, 62, 34] : [36, 64, 38], 0, 0), 1); ell(g, w / 2, h * .74, w * .33, h * .17); g.fill();
    const aut = se.autumn, showy = rnd() < .18, cols = aut ? (showy ? [[200, 120, 40], [176, 64, 40], [216, 172, 60], [122, 134, 52]] : [[150, 132, 70], [128, 122, 62], [168, 148, 84], [112, 110, 58]]) : se.spring ? [[116, 160, 76], [140, 176, 90]] : [[52, 104, 54], [70, 124, 60], [92, 142, 70]];
    for (let L = 0; L < 6; L++) {
      const ty = h * (.84 - .125 * L), nn = 18 - L * 2;
      for (let i = 0; i < nn; i++) {
        const sp = (.92 - L * .1), x = w * (.5 + (rnd() - .5) * sp), y = ty - h * .06 * rnd(), r = w * (.05 + .035 * rnd());
        const base = cols[(rnd() * cols.length) | 0], nx = clamp((x - w / 2) / (w * .4), -1, 1);
        g.fillStyle = rgb(C(mix(mix(base, [18, 36, 20], .45 - .08 * L), base, rnd() * .6), nx, L / 6), 1); ell(g, x, y, r, r * .72, rnd() * 3); g.fill();
        if (rnd() < .5) { g.fillStyle = rgb(C(mix(base, [235, 240, 150], .35), nx, .9), .75); ell(g, x - r * .15, y - r * .2, r * .55, r * .35, rnd() * 3); g.fill(); }
      }
    }
    if (hama && !aut) for (let i = 0; i < 9; i++) { const x = w * (.18 + .64 * rnd()), y = h * (.3 + .5 * rnd()); g.fillStyle = rgb(C([218, 72, 120], 0, .6, .3), 1); ell(g, x, y, w * .03, w * .03); g.fill(); g.fillStyle = rgb(C([250, 214, 90], 0, .6, .3), 1); ell(g, x, y, w * .01, w * .01); g.fill(); }
    grounding(g, w, h, .4);
  }
  function pMound(g, w, h, rnd, C, se) {    
    const sh = rgb(C([150, 172, 208], -.8, 0, .3), 1), lt = rgb(C([240, 244, 250], 0, 1, .5), 1), md = rgb(C([214, 224, 240], .2, .6, .4), 1);
    const pk = h * (.34 + .1 * rnd()), cxp = w * (.4 + .2 * rnd());
    g.fillStyle = sh; g.beginPath(); g.moveTo(w * .02, h); g.bezierCurveTo(w * .1, h * .62, cxp - w * .22, pk, cxp, pk); g.bezierCurveTo(cxp + w * .25, pk, w * .88, h * .6, w * .98, h); g.closePath(); g.fill();
    g.fillStyle = md; g.beginPath(); g.moveTo(w * .08, h * .93); g.bezierCurveTo(w * .14, h * .66, cxp - w * .2, pk + h * .02, cxp, pk + h * .02); g.bezierCurveTo(cxp + w * .2, pk + h * .03, w * .8, h * .66, w * .86, h * .93); g.closePath(); g.fill();
    g.fillStyle = lt; g.beginPath(); g.moveTo(w * .2, h * .8); g.bezierCurveTo(w * .26, h * .54, cxp - w * .16, pk + h * .02, cxp, pk + h * .03); g.bezierCurveTo(cxp + w * .12, pk + h * .04, w * .6, h * .55, w * .62, h * .78); g.closePath(); g.fill();
    for (let i = 0; i < 9; i++) {
      const x0 = w * (.18 + .64 * rnd()), y0 = h * (.55 + .2 * rnd()), tx = x0 + (rnd() - .5) * w * .22, ty = y0 - h * (.2 + .32 * rnd());
      g.strokeStyle = rgb(C([128, 104, 72], 0, .3), 1); g.lineWidth = Math.max(.9, w * .008); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (tx - x0) * .2, (y0 + ty) / 2, tx, ty); g.stroke();
      g.fillStyle = rgb(C([176, 150, 108], 0, .6), .9); ell(g, tx, ty, w * .012, h * .03, (tx - x0) * .02); g.fill();
    }
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(w * (.2 + .6 * rnd()), h * (.5 + .35 * rnd()), 1, 1); }
  }
  const PLANT = {
    grass: (g, w, h, r, C, se) => pTuft(g, w, h, r, C, se, { n: 30, seeds: false }),
    tall: (g, w, h, r, C, se) => pTuft(g, w, h, r, C, se, { n: 24, tall: true, seeds: true }),
    daisy: (g, w, h, r, C, se) => { const m = se.m; pTuft(g, w, h, r, C, se, { n: 26, flower: m === 5 ? [244, 206, 56] : m === 7 ? [250, 148, 40] : [248, 248, 244], center: m === 5 || m === 7 ? null : [240, 200, 50], nf: 5 }); },
    susuki: pSusuki, fuki: pFuki, itadori: pItadori, lupine: pLupine,
    shrub: (g, w, h, r, C, se) => pShrub(g, w, h, r, C, se, false),
    hama: (g, w, h, r, C, se) => pShrub(g, w, h, r, C, se, true),
    mound: pMound,
  };
  const HM = { grass: .5, tall: .95, daisy: .55, susuki: 1.4, fuki: .85, itadori: 1.5, lupine: .8, shrub: 1.1, hama: .9, mound: .5 };
  const ASP = { grass: 1.2, tall: .8, daisy: 1.2, susuki: 1.0, fuki: 1.15, itadori: .75, lupine: .8, shrub: 1.25, hama: 1.25, mound: 1.9 };

   
  function pRocks(g, w, h, rnd, C, se) {
    const stones = [];
    for (let i = 0; i < 7; i++) stones.push({ x: w * (.14 + .72 * rnd()), r: w * (.1 + .11 * rnd()), t: rnd() });
    stones.sort((a, b) => a.x - b.x);
    for (const s of stones) {
      const y = h - s.r * (.55 + .35 * s.t) - h * .04 * rnd(), n = 8, pts = [];
      for (let k = 0; k < n; k++) { const a = k / n * TAU, r = s.r * (.82 + .3 * rnd()); pts.push([s.x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * .8]); }
      const base = mix([128, 124, 116], [92, 92, 90], s.t), path = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
      path(); g.fillStyle = rgb(C(base, 0, 0), 1); g.fill();
      g.save(); path(); g.clip();
      g.fillStyle = rgb(C(mix(base, [230, 226, 214], .35), .6, 1), .85); ell(g, s.x - s.r * .25, y - s.r * .35, s.r * .85, s.r * .42, -.2); g.fill();
      g.fillStyle = rgb(C(mix(base, [20, 24, 30], .55), -.8, 0), .65); ell(g, s.x + s.r * .3, y + s.r * .6, s.r * 1.1, s.r * .5); g.fill();
      for (let k = 0; k < 10; k++) { g.fillStyle = rgb(C(rnd() < .5 ? [60, 60, 58] : [190, 186, 176], 0, .4), .5); g.fillRect(s.x + (rnd() - .5) * s.r * 2, y + (rnd() - .5) * s.r * 1.4, 1.3, 1.3); }
      if (!se.snow && rnd() < .6) { g.fillStyle = rgb(C([120, 140, 70], 0, .3), .6); ell(g, s.x + (rnd() - .5) * s.r, y - s.r * .2 + rnd() * s.r * .4, s.r * .28, s.r * .12); g.fill(); }
      g.restore();
      if (se.snow) { g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .95); g.beginPath(); g.ellipse(s.x - s.r * .1, y - s.r * .6, s.r * .85, s.r * .3, 0, Math.PI, TAU); g.fill(); }
    }
    grounding(g, w, h, .55);
  }
  function pTetra(g, w, h, rnd, C, se) {    
    const body = (cx, cy, s, tilt) => {
      const legs = [[-1.1 + tilt, .75], [1.1 + tilt, .75], [-.12 + tilt * .5, -1.05]];
      const col = mix([164, 162, 154], [128, 128, 124], rnd() * .5);
      for (const [dx, dy] of legs) {
        const ex = cx + dx * s, ey = cy + dy * s, ang = Math.atan2(ey - cy, ex - cx), nx = Math.cos(ang);
        g.save(); g.translate(cx, cy); g.rotate(ang);
        const L = Math.hypot(ex - cx, ey - cy);
        g.fillStyle = rgb(C(col, nx, .2), 1); g.beginPath(); g.moveTo(0, -s * .34); g.lineTo(L, -s * .2); g.lineTo(L, s * .2); g.lineTo(0, s * .34); g.closePath(); g.fill();
        g.fillStyle = rgb(C(mix(col, [236, 232, 220], .4), nx, 1), .55); g.beginPath(); g.moveTo(0, -s * .34); g.lineTo(L, -s * .2); g.lineTo(L, -s * .02); g.lineTo(0, -s * .1); g.closePath(); g.fill();
        g.fillStyle = rgb(C([40, 44, 48], -.8, 0), .35); g.beginPath(); g.moveTo(0, s * .12); g.lineTo(L, s * .02); g.lineTo(L, s * .2); g.lineTo(0, s * .34); g.closePath(); g.fill();
        g.restore();
      }
      g.fillStyle = rgb(C(col, 0, .3), 1); ell(g, cx + .08 * s, cy + .05 * s, s * .5, s * .45); g.fill();    
      g.fillStyle = rgb(C(mix(col, [240, 236, 224], .4), .4, 1), .5); ell(g, cx - .1 * s, cy - .12 * s, s * .3, s * .22); g.fill();
      for (let k = 0; k < 14; k++) { g.fillStyle = rgb(C(rnd() < .5 ? [70, 72, 70] : [210, 208, 198], 0, .4), .4); g.fillRect(cx + (rnd() - .5) * s * 2, cy + (rnd() - .5) * s * 1.5, 1.2, 1.2); }
    };
    const s = w * .17, j = () => (rnd() - .5) * .14, sz = () => .8 + .4 * rnd(), n3 = rnd() < .65;
    body(w * (.28 + j()), h * (.74 + j() * .3), s * sz(), j()); body(w * (.72 + j()), h * (.74 + j() * .3), s * sz(), j());
    if (n3) body(w * (.5 + j()), h * (.36 + j() * .4), s * sz(), j());
    const gb = g.globalCompositeOperation; g.globalCompositeOperation = 'source-atop';    
    const gr = g.createLinearGradient(0, h, 0, h * .55); gr.addColorStop(0, 'rgba(14,26,30,.78)'); gr.addColorStop(1, 'rgba(14,26,30,0)'); g.fillStyle = gr; g.fillRect(0, h * .4, w, h * .6);
    g.globalCompositeOperation = gb;
    if (se.snow) { g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .95); for (const [x, y, r] of [[.28, .5, .13], [.72, .5, .13], [.5, .14, .1]]) { g.beginPath(); g.ellipse(w * x, h * y, w * r, h * .05, 0, Math.PI, TAU); g.fill(); } }
  }
   
  function pBankBit(g, w, h, rnd, C, v) {
    if (v < 4) {
      const n = 1 + (rnd() * 3 | 0);
      for (let i = 0; i < n; i++) {
        const x = w * (.3 + .2 * i + .12 * rnd()), s = h * (i ? .06 + .08 * rnd() : .13 + .1 * rnd()), y = h * .86 - s * .5; g.save(); g.translate(x, y); g.rotate((rnd() - .5) * .9); g.scale(1.25, .85); g.translate(-x, -y);
        g.fillStyle = rgb(C([128, 152, 196], -.8, 0, .3), .3); ell(g, x + (C.sx || .2) * s, h * .86, s * 1.5, s * .32); g.fill();
        g.lineJoin = 'round'; g.lineWidth = s * .3;
        g.fillStyle = g.strokeStyle = rgb(C([216, 228, 246], .2, .7, .4), 1); g.beginPath(); g.moveTo(x - s * .8, y + s * .5); g.lineTo(x - s * .55, y - s * .4); g.lineTo(x + s * .15, y - s * .65); g.lineTo(x + s * .8, y - s * .05); g.lineTo(x + s * .7, y + s * .5); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = rgb(C([164, 184, 218], -.6, 0, .3), .85); g.beginPath(); g.moveTo(x + s * .15, y - s * .3); g.lineTo(x + s * .8, y); g.lineTo(x + s * .7, y + s * .55); g.lineTo(x + s * .1, y + s * .6); g.closePath(); g.fill(); g.restore();
      }
    } else if (v < 6) for (let i = 0; i < 5; i++) { const x = w * (.1 + .4 * rnd()), y = h * (.3 + .5 * rnd()); g.strokeStyle = rgb(C([96, 90, 92], 0, 0, .2), .1 + .1 * rnd()); g.lineCap = 'round'; g.lineWidth = h * (.02 + .03 * rnd()); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .2, y + h * .05 * (rnd() - .5), x + w * (.25 + .2 * rnd()), y); g.stroke(); }
    else if (v < 9) for (let i = 0; i < 5; i++) { const x = w * (.3 + .4 * rnd()), ln = h * (.4 + .5 * rnd()), b = (rnd() - .5) * w * .3; g.strokeStyle = rgb(C([134, 108, 74], 0, .3), 1); g.lineWidth = Math.max(1, h * .02); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + b * .3, h - ln * .6, x + b, h - ln); g.stroke(); if (v === 7) { g.fillStyle = rgb(C([164, 136, 96], 0, .5), 1); ell(g, x + b, h - ln, w * .012, h * .06, b / w); g.fill(); } }
    else for (let i = 0; i < 9; i++) { g.fillStyle = rgb(C([236, 242, 252], 0, .8, .5), .8); const r = h * (.012 + .03 * rnd()); ell(g, w * (.1 + .8 * rnd()), h * (.35 + .55 * rnd()), r * 1.3, r); g.fill(); }
  }
  const rgba3 = (c, a) => rgb(c, a);
  function pFence(g, w, h, rnd, C, se) {    
    const col = rgb(C([86, 106, 92], 0, .2), 1), mesh = rgb(C([176, 184, 180], .3, .6), .5);
    g.strokeStyle = mesh; g.lineWidth = Math.max(.8, h * .008);
    const sp = h * .07;
    g.save(); g.beginPath(); g.rect(w * .03, h * .1, w * .96, h * .88); g.clip();
    for (let x = -h; x < w + h; x += sp) { g.beginPath(); g.moveTo(x, h * .1); g.lineTo(x + h, h * 1.1); g.stroke(); g.beginPath(); g.moveTo(x + h, h * .1); g.lineTo(x, h * 1.1); g.stroke(); }
    g.restore();
    g.fillStyle = col; g.fillRect(w * .03, h * .08, w * .96, h * .035); g.fillRect(w * .03, h * .5, w * .96, h * .02); g.fillRect(w * .03, h * .96, w * .96, h * .04);
    g.fillStyle = rgb(C([150, 170, 156], .5, 1), .7); g.fillRect(w * .03, h * .08, w * .96, h * .01);
    g.fillStyle = col; g.fillRect(0, h * .04, w * .03, h * .96); g.fillStyle = rgb(C([160, 180, 166], .6, .6), .5); g.fillRect(w * .005, h * .04, w * .008, h * .96);
    if (!se.snow) { g.strokeStyle = rgb(C([100, 150, 70], 0, .3), .9); g.lineWidth = 1.1; for (let i = 0; i < 6; i++) { const x = w * (.1 + .85 * rnd()); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + (rnd() - .5) * 5, h * .85, x + (rnd() - .5) * 10, h * (.55 + .2 * rnd())); g.stroke(); } }    
    else { g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .95); g.fillRect(w * .03, h * .055, w * .96, h * .03); g.beginPath(); g.ellipse(w * .5, h * 1, w * .5, h * .12, 0, Math.PI, TAU); g.fill(); }
  }
  function pGuard(g, w, h, rnd, C, se) {    
    const gal = [186, 190, 190];
    g.fillStyle = rgb(C([70, 74, 78], 0, 0), 1); g.fillRect(0, h * .18, w * .04, h * .82);
    g.fillStyle = rgb(C(gal, 0, 0), 1); g.fillRect(0, h * .12, w, h * .36);
    g.fillStyle = rgb(C([236, 238, 236], .4, 1), 1); g.fillRect(0, h * .12, w, h * .09);
    g.fillStyle = rgb(C([120, 126, 128], -.6, 0), 1); g.fillRect(0, h * .27, w, h * .07); g.fillStyle = rgb(C([226, 228, 226], .4, 1), 1); g.fillRect(0, h * .36, w, h * .06);
    g.fillStyle = rgb(C([100, 106, 108], -.6, 0), .7); g.fillRect(0, h * .45, w, h * .03);
    g.fillStyle = rgb(C([240, 190, 60], 0, .6, .3), 1); g.fillRect(w * .5, h * .21, w * .045, h * .07);
    g.fillStyle = rgb(C([90, 96, 98], 0, 0), 1); g.fillRect(w * .01, h * .2, 2, 2); g.fillRect(w * .01, h * .38, 2, 2);
    g.strokeStyle = rgb(C([156, 100, 60], 0, .2), .4); g.lineWidth = 1; for (let i = 0; i < 4; i++) { const x = w * (.1 + .8 * rnd()); g.beginPath(); g.moveTo(x, h * .3); g.lineTo(x + 2, h * .46); g.stroke(); }
    if (se.snow) { g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .95); g.fillRect(0, h * .08, w, h * .06); g.beginPath(); g.ellipse(w * .5, h, w * .55, h * .22, 0, Math.PI, TAU); g.fill(); }
  }


   
  function pReed(g, w, h, rnd, C, se) {
    const dead = se.snow || se.late || se.autumn, gcol = dead ? [178, 152, 100] : se.spring ? [128, 150, 84] : [84, 132, 66];
    const n = 18, tips = [];
    for (let i = 0; i < n; i++) {
      const x0 = w * (.5 + (rnd() - .5) * .55), len = h * (.5 + .45 * rnd()), lean = (rnd() - .5) * w * .5, x1 = x0 + lean, y1 = h - len;
      blade(g, x0, h, x1, y1, w * .012, lean * .35, rgb(C(mix(gcol, [40, 70, 36], .35 * rnd()), lean > 0 ? .6 : -.6, .3), 1));
      if (i < 6) tips.push([x1, y1, lean]);
    }
    for (const [x, y, lean] of tips) {    
      g.fillStyle = rgb(C(dead ? [196, 176, 138] : [138, 108, 104], 0, .7, .2), .85);
      g.beginPath(); g.moveTo(x, y + h * .16); g.quadraticCurveTo(x - w * .07, y + h * .06, x + lean * .05, y - h * .03); g.quadraticCurveTo(x + w * .07, y + h * .06, x, y + h * .16); g.fill();
      g.strokeStyle = rgb(C(dead ? [220, 204, 168] : [170, 140, 130], 0, .9, .3), .5); g.lineWidth = .7;
      for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(x, y + h * .1); g.lineTo(x + (k - 3) * w * .012, y - h * .02 - rnd() * h * .02); g.stroke(); }
    }
    if (se.snow) { g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .95); ell(g, w / 2, h * .97, w * .4, h * .07); g.fill(); }
    grounding(g, w, h, .35);
  }
  PLANT.reed = pReed; HM.reed = 1.4; ASP.reed = .8;
  function speck(g, w, h, rnd, n) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.13)'; g.fillRect(rnd() * w, rnd() * h, 1, 1); } }
   
  function snowCap(g, C, w, y, th, dirty) {
    const up = x => y + th * (.35 + .2 * Math.sin(x / w * TAU + y) + .12 * Math.sin(x / w * TAU * 3 + 1)), dn = x => y + th * (1.35 + .25 * Math.sin(x / w * TAU * 2 + 2) + .15 * Math.sin(x / w * TAU * 5));
    const band = (a, b, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, a(0)); for (let x = 0; x <= w + 2; x += 3) g.lineTo(x, a(x)); for (let x = w + 2; x >= 0; x -= 3) g.lineTo(x, b(x)); g.closePath(); g.fill(); };
    band(up, dn, rgb(dirty ? C([170, 176, 190], -.4, 0, .4) : C([176, 194, 226], -.5, 0, .4), 1));
    band(up, x => up(x) + (dn(x) - up(x)) * .68, rgb(dirty ? C([222, 224, 230], 0, 1, .4) : C([246, 249, 253], 0, 1, .5), 1));
  }
   
  function ivy(g, w, h, rnd, C, se, x0, x1, y0, len) {
    const bare = se.snow || se.late, cols = se.autumn ? [[176, 58, 44], [202, 96, 48], [140, 50, 44]] : se.spring ? [[116, 160, 74], [92, 138, 66]] : [[58, 112, 56], [80, 134, 62], [44, 92, 50]];
    for (let i = 0; i < 9; i++) {
      const x = x0 + (x1 - x0) * rnd(), l = len * (.35 + .65 * rnd()) * Math.sin(Math.PI * clamp((x - x0) / (x1 - x0) * .8 + .1, 0, 1)), dx = (rnd() - .5) * w * .1;
      g.strokeStyle = rgb(C([92, 74, 58], 0, .1), .8); g.lineWidth = Math.max(.8, h * .01); g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + dx, y0 + l * .5, x + dx * .6, y0 + l); g.stroke();
      if (!bare) for (let k = 0; k < 9; k++) { const t = rnd(), r = h * (.022 + .022 * rnd()); g.fillStyle = rgb(C(cols[(rnd() * cols.length) | 0], rnd() - .5, .9 - t), 1); ell(g, x + dx * t + (rnd() - .5) * h * .1, y0 + l * t, r, r * .8, rnd() * 3); g.fill(); }
    }
  }
  function pConc(g, w, h, rnd, C, se, e) {    
    g.fillStyle = rgb(C([152, 150, 144], 0, .1), 1); g.fillRect(0, 0, w, h);
    for (let k = 0; k < 3; k++) { const t = rnd(); g.fillStyle = rgb(C(t < .4 ? [166, 160, 148] : t < .75 ? [142, 142, 138] : [150, 154, 148], 0, .1), .75); g.fillRect(w * k / 3, 0, w / 3, h); }
    g.fillStyle = rgb(C([186, 184, 178], .4, 1), 1); g.fillRect(0, 0, w, h * .1);
    g.fillStyle = rgb(C([104, 102, 98], -.5, 0), .6); g.fillRect(0, h * .1, w, h * .03);
    g.fillStyle = rgb(C([112, 108, 100], -.3, 0), .6); g.fillRect(0, h * .88, w, h * .12);
    for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(30,28,26,.4)'; g.fillRect(w * k / 3, h * .12, 1.6, h * .8); g.fillStyle = 'rgba(30,30,30,.55)'; ell(g, w * (k + .5) / 3, h * .7, h * .03, h * .03); g.fill(); g.fillStyle = 'rgba(40,44,38,.14)'; g.fillRect(w * (k + .5) / 3 - h * .025, h * .72, h * .05, h * .2); }
    for (let i = 0; i < 7; i++) { const x = rnd() * w, l = h * (.2 + .5 * rnd()); const sg = g.createLinearGradient(0, h * .1, 0, h * .1 + l); sg.addColorStop(0, `rgba(40,40,36,${.12 + .14 * rnd()})`); sg.addColorStop(1, 'rgba(40,40,36,0)'); g.fillStyle = sg; g.fillRect(x, h * .1, 2 + 5 * rnd(), l); }
    if (rnd() < .6) { const a = w * .5 * rnd(); ivy(g, w, h, rnd, C, se, a, a + w * .45, h * .04, h * .8); }
    if (!se.snow) for (let i = 0; i < 6; i++) { g.fillStyle = rgb(C([86, 112, 60], 0, .3), .5); ell(g, rnd() * w, h * (.9 + .1 * rnd()), w * .05, h * .06); g.fill(); }
    speck(g, w, h, rnd, 160);
    if (e) for (const [on, x] of [[e.l, 0], [e.r, w - h * .16]]) if (on) { g.fillStyle = rgb(C([172, 170, 162], .2, .4), 1); g.fillRect(x, 0, h * .16, h); g.fillStyle = 'rgba(30,28,26,.3)'; g.fillRect(x + (x ? 0 : h * .15), 0, h * .02, h); }
    if (se.snow) snowCap(g, C, w, 0, h * .12, true);
  }
  function pSound(g, w, h, rnd, C, se, e) {    
    const m = h * .52, post = rgb(C([92, 102, 106], 0, .1), 1), tint = rnd() < .5 ? [126, 146, 136] : [140, 146, 142];
    g.fillStyle = rgb(C([190, 214, 222], .2, .6), .2); g.fillRect(0, h * .04, w, m);
    g.fillStyle = 'rgba(255,255,255,.1)'; for (const x of [.12, .62]) { g.beginPath(); g.moveTo(w * (x + .1), h * .04); g.lineTo(w * (x + .19), h * .04); g.lineTo(w * (x + .07), m); g.lineTo(w * (x - .02), m); g.closePath(); g.fill(); }    
    for (let k = 0; k < 2; k++) { g.fillStyle = rgb(C(mix(tint, [104, 122, 116], .5 * rnd()), 0, .1), 1); g.fillRect(w * k / 2, m, w / 2, h - m); }
    for (let y = m + h * .05; y < h * .94; y += h * .07) { g.fillStyle = rgb(C([176, 190, 182], .3, 1), .4); g.fillRect(0, y, w, h * .012); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, y + h * .022, w, h * .01); }
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(30,34,30,.13)'; g.fillRect(rnd() * w, m + h * .1 * rnd(), 2 + 3 * rnd(), h * (.1 + .3 * rnd())); }
    if (rnd() < .5) { const a = w * .5 * rnd(); ivy(g, w, h, rnd, C, se, a, a + w * .3, m, h * .42); }
    g.fillStyle = post; g.fillRect(0, 0, w * .022, h); g.fillRect(w * .5, 0, w * .022, h); if (e && e.r) g.fillRect(w * .978, 0, w * .022, h);
    g.fillRect(0, h * .02, w, h * .028); g.fillRect(0, m - h * .015, w, h * .035);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, h * .95, w, h * .05);
    if (se.snow) snowCap(g, C, w, -h * .01, h * .035, true);
  }
  function pIron(g, w, h, rnd, C, se, e) {    
    const n = 10, bw = Math.max(1.2, w / n * .11), col = rgb(C([82, 98, 94], 0, .3), 1);
    g.fillStyle = rgb(C([158, 156, 148], 0, .1), 1); g.fillRect(0, h * .84, w, h * .16);
    g.fillStyle = rgb(C([190, 188, 182], .4, 1), 1); g.fillRect(0, h * .84, w, h * .03);
    g.fillStyle = col; for (let i = 0; i < n; i++) g.fillRect(w * (i + .5) / n - bw / 2, h * .12, bw, h * .74);
    g.fillRect(0, h * .12, w, h * .035); g.fillRect(0, h * .7, w, h * .03);
    g.fillStyle = rgb(C([160, 178, 170], .4, 1), .7); g.fillRect(0, h * .12, w, h * .012);
    g.fillStyle = col; g.fillRect(0, h * .04, w * .03, h * .8); if (e && e.r) g.fillRect(w * .97, h * .04, w * .03, h * .8);
    for (let i = 0; i < 6; i++) { g.fillStyle = rgb(C([150, 84, 44], 0, 0), .35); g.fillRect(w * rnd(), h * .86, 2, h * .1 * rnd()); }
    if (rnd() < .4) ivy(g, w, h, rnd, C, se, w * .1, w * .5, h * .14, h * .6);
    if (se.snow) { snowCap(g, C, w, h * .08, h * .04, false); snowCap(g, C, w, h * .78, h * .08, false); }
  }
   
  function pHedge(g, w, h, rnd, C, se, e) {
    const ever = !(e && e.kind), bare = !ever && (se.snow || se.late), er = Math.min(w * .42, h * .6), T = h * .17;
    const sh = t => 1 - Math.pow(1 - Math.pow(clamp(t, 0, 1), 2.6), 1 / 2.6);    
    const top = x => T + h * (.022 * Math.sin(x / w * TAU * 2 + 1) + .014 * Math.sin(x / w * TAU * 5)) + (h - T) * Math.max(e && e.l && x < er ? sh(1 - x / er) : 0, e && e.r && x > w - er ? sh(1 - (w - x) / er) : 0);
    const body = () => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) g.lineTo(x, top(x) + h * .03); g.lineTo(w, h); g.closePath(); };
    if (bare) {
      const bg = g.createLinearGradient(0, T, 0, h); bg.addColorStop(0, rgb(C([126, 108, 96], 0, .2), .3)); bg.addColorStop(1, rgb(C([92, 78, 72], 0, 0), .8)); body(); g.fillStyle = bg; g.fill();
      for (let q = 0; q < 4; q++) {    
        g.strokeStyle = rgb(C([[92, 72, 62], [118, 92, 76], [142, 116, 96], [104, 70, 62]][q], q / 3 - .4, .2), .85); g.lineWidth = Math.max(.7, h * (.013 - .002 * q)); g.beginPath();
        for (let i = 0; i < w * .2; i++) { const x = rnd() * w, tp = top(x), y0 = h - (h - tp) * .55 * rnd(), y1 = Math.max(tp, y0 - h * (.18 + .3 * rnd())), dx = (rnd() - .5) * h * .22; g.moveTo(x, y0); g.quadraticCurveTo(x + dx * .2, (y0 + y1) / 2, x + dx, y1); const mx = x + dx * .45, my = y0 + (y1 - y0) * .55; g.moveTo(mx, my); g.lineTo(mx + (rnd() - .5) * h * .2, Math.max(top(mx), my - h * .14)); }
        g.stroke();
      }
    } else {
      const cols = ever ? (se.snow || se.late ? [[42, 72, 52], [54, 84, 58], [34, 60, 46]] : se.spring ? [[58, 104, 56], [86, 134, 66], [46, 88, 50]] : [[42, 86, 50], [56, 102, 54], [34, 72, 44]]) : se.autumn ? [[186, 74, 46], [204, 118, 52], [152, 58, 46]] : se.spring ? [[116, 164, 78], [140, 182, 92], [96, 146, 70]] : [[70, 122, 58], [92, 144, 66], [58, 106, 54]];
      body(); g.fillStyle = rgb(C(mix(cols[0], [16, 28, 20], .36), 0, 0), 1); g.fill();
      for (let i = 0; i < w * 1.7; i++) {
        const x = rnd() * w, tp = top(x), y = tp + (h - tp) * Math.pow(rnd(), 1.15), r = h * (.022 + .03 * rnd()), up = 1 - (y - tp) / (h - T);
        if (y > h - r) continue; const b = cols[(rnd() * 3) | 0]; g.fillStyle = rgb(C(mix(mix(b, [16, 28, 18], .3 * (1 - up)), [232, 238, 160], .2 * up * up), 0, up * .9), 1);
        const a = rnd() * 3; for (const q of [0, x < r ? w : null, x > w - r ? -w : null]) if (q != null) { if (q && e && (e.l || e.r)) continue; ell(g, x + q, y, r, r * .62, a); g.fill(); }
      }
      if (!ever && (se.m === 6 || se.m === 5)) for (let i = 0; i < 40; i++) { const x = rnd() * w; g.fillStyle = rgb(C([244, 240, 232], 0, .8, .3), .95); const tp = top(x); ell(g, x, tp + (h - tp) * .7 * rnd() + h * .03, h * .014, h * .014); g.fill(); }    
    }
    grounding(g, w, h, .35);
    if (se.snow) {    
      const lob = x => .55 + .3 * Math.sin(x / w * TAU * 3 + 1) + .22 * Math.sin(x / w * TAU * 7 + 2), thin = x => clamp(1 - (top(x) - T - h * .04) / (h * .4), 0, 1), up = x => top(x) - h * .11 * (.55 + .45 * lob(x)) * thin(x), dn = x => top(x) + h * .02 + h * .11 * lob(x) * thin(x);
      for (const [q, col] of [[1, rgb(C([170, 190, 224], -.5, 0, .4), 1)], [.62, rgb(C([248, 250, 254], 0, 1, .5), 1)]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, up(0)); for (let x = 0; x <= w + 2; x += 2) g.lineTo(x, up(x)); for (let x = w + 2; x >= 0; x -= 2) g.lineTo(x, up(x) + (dn(x) - up(x)) * q); g.closePath(); g.fill(); }
      for (let i = 0; i < (ever ? 9 : 6); i++) { const x = w * (.06 + .88 * rnd()), tp = top(x), y = tp + (h - tp) * (.3 + .5 * rnd()), r = h * (.03 + .05 * rnd()); if (tp > h * .5) continue; g.fillStyle = rgb(C([184, 202, 232], -.4, .2, .4), .9); ell(g, x, y + r * .22, r * 1.2, r * .4); g.fill(); g.fillStyle = rgb(C([246, 249, 254], 0, 1, .5), .95); ell(g, x, y, r, r * .36); g.fill(); }    
    }
  }
  function pPlank(g, w, h, rnd, C, se, e) {    
    const n = 11, pw = w / n, old = [[128, 104, 80], [146, 120, 92], [112, 96, 80], [138, 126, 110], [120, 90, 70]], kd = e && e.v % 4;
    g.fillStyle = rgb(C([84, 68, 54], -.3, 0), 1); g.fillRect(0, h * .3, w, h * .06); g.fillRect(0, h * .74, w, h * .06);
    for (let i = 0; i < n; i++) {
      const t = h * (.13 + .05 * rnd()), b = C(old[(rnd() * 5) | 0], 0, .15), x = i * pw + pw * .08, ww = pw * .8, tl = (rnd() - .5) * pw * .12; if (rnd() < .06) continue;
      g.fillStyle = rgb(b, 1); g.beginPath(); g.moveTo(x, h); g.lineTo(x + tl, t); g.lineTo(x + ww + tl, t + (rnd() - .5) * h * .03); g.lineTo(x + ww, h); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(x + tl, t + 1, ww * .22, h * .8); g.strokeStyle = 'rgba(40,28,18,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + ww * .6, t + h * .1); g.lineTo(x + ww * .55, h * .95); g.stroke();
      g.fillStyle = 'rgba(40,30,24,.6)'; ell(g, x + ww * .5, h * .33, 1.2, 1.2); g.fill(); ell(g, x + ww * .5, h * .77, 1.2, 1.2); g.fill();
    }
    if (kd === 1) { const x = w * .55, ww = w * .24; g.fillStyle = rgb(C([92, 112, 106], 0, .2), 1); g.fillRect(x, h * .1, ww, h * .9); g.fillStyle = 'rgba(0,0,0,.2)'; for (let k = 1; k < 5; k++) g.fillRect(x + ww * k / 5, h * .14, 1.4, h * .8); g.strokeStyle = rgb(C([70, 66, 60], 0, 0), 1); g.lineWidth = Math.max(1.5, h * .03); g.strokeRect(x, h * .1, ww, h * .9); g.fillStyle = rgb(C([206, 200, 180], .3, .8), 1); g.fillRect(x + ww * .8, h * .52, ww * .08, h * .08); }
    if (kd === 2) { const x = w * .2, ww = w * .4; g.fillStyle = rgb(C([104, 82, 62], 0, 0), 1); g.fillRect(x, h * .02, w * .02, h * .98); g.fillRect(x + ww - w * .02, h * .02, w * .02, h * .98); g.fillStyle = rgb(C([196, 190, 172], 0, .3), 1); g.fillRect(x - w * .01, h * .08, ww + w * .02, h * .46); for (let k = 0; k < 4; k++) { g.fillStyle = rgb(C([[226, 214, 184], [206, 178, 158], [184, 202, 206], [222, 222, 214]][k], .2, .5), 1); g.fillRect(x + ww * (.05 + .235 * k), h * (.13 + .05 * rnd()), ww * .19, h * (.24 + .09 * rnd())); } g.fillStyle = rgb(C([98, 90, 82], 0, .4), 1); g.fillRect(x - w * .025, h * .03, ww + w * .05, h * .055); }
    if (rnd() < .55) { const a = w * .5 * rnd(); ivy(g, w, h, rnd, C, se, a, a + w * .4, h * .17, h * .6); }
    grounding(g, w, h, .3);
    if (se.snow) snowCap(g, C, w, h * .07, h * .07, false);
  }
   
  function pHut(g, w, h, rnd, C, se, v) {
    const k = v % 5, y0 = h * .24, x0 = w * .1, x1 = w * .9, ww = x1 - x0, hh = h - y0, rf = [[92, 104, 112], [140, 74, 58], [96, 92, 88], [72, 104, 128], [0, 0, 0]][k];
    g.fillStyle = 'rgba(18,24,22,.3)'; ell(g, w * .5, h * .985, w * .46, h * .015); g.fill();
    if (k === 4) {
      const arc = () => { g.beginPath(); g.moveTo(x0, h); g.lineTo(x0, h * .6); g.bezierCurveTo(x0, h * .16, x1, h * .16, x1, h * .6); g.lineTo(x1, h); g.closePath(); };
      arc(); g.fillStyle = rgb(C([214, 226, 226], .2, .5), .62); g.fill(); g.save(); g.clip();
      if (!se.snow) for (let i = 0; i < 26; i++) { g.fillStyle = rgb(C(se.autumn ? [150, 140, 70] : [88, 138, 70], 0, .3), .4); ell(g, x0 + ww * rnd(), h * (.8 + .2 * rnd()), h * .06, h * .08); g.fill(); }
      const lg = g.createLinearGradient(x0, 0, x1, 0); lg.addColorStop(0, 'rgba(255,255,255,.35)'); lg.addColorStop(.4, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(60,80,100,.25)'); g.fillStyle = lg; g.fillRect(x0, 0, ww, h); g.restore();
      g.strokeStyle = rgb(C([150, 160, 162], .2, .5), 1); g.lineWidth = Math.max(1.2, h * .014); arc(); g.stroke(); g.beginPath(); for (const t of [.36, .64]) { g.moveTo(x0 + ww * t, h); g.lineTo(x0 + ww * t, h * .31); } g.moveTo(x0, h * .62); g.lineTo(x1, h * .62); g.stroke();
      if (se.snow) { g.fillStyle = rgb(C([180, 198, 228], -.5, 0, .4), 1); g.beginPath(); g.moveTo(x0 + ww * .1, h * .39); g.bezierCurveTo(x0 + ww * .3, h * .17, x0 + ww * .7, h * .17, x0 + ww * .9, h * .39); g.bezierCurveTo(x0 + ww * .7, h * .31, x0 + ww * .3, h * .33, x0 + ww * .1, h * .39); g.fill(); g.fillStyle = rgb(C([248, 250, 254], 0, 1, .5), 1); g.beginPath(); g.moveTo(x0 + ww * .13, h * .36); g.bezierCurveTo(x0 + ww * .3, h * .16, x0 + ww * .7, h * .16, x0 + ww * .87, h * .36); g.bezierCurveTo(x0 + ww * .7, h * .26, x0 + ww * .3, h * .28, x0 + ww * .13, h * .36); g.fill(); }
      grounding(g, w, h, .25); return;
    }
    const base = [[176, 184, 176], [134, 104, 78], [118, 94, 72], [148, 138, 124]][k];
    g.fillStyle = rgb(C(base, 0, .15), 1); g.fillRect(x0, y0, ww, hh);
    if (k === 0) { g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = x0; x < x1; x += ww / 16) g.fillRect(x, y0, 1.4, hh); g.fillStyle = rgb(C([148, 158, 152], 0, .1), 1); g.fillRect(x0 + ww * .1, y0 + hh * .16, ww * .42, hh * .8); g.strokeStyle = 'rgba(40,46,46,.5)'; g.lineWidth = 1.3; g.strokeRect(x0 + ww * .1, y0 + hh * .16, ww * .21, hh * .8); g.strokeRect(x0 + ww * .31, y0 + hh * .16, ww * .21, hh * .8); }
    if (k === 1 || k === 3) {
      const n = k === 1 ? 14 : 30; for (let i = 0; i < n; i++) { g.fillStyle = k === 1 ? rgb(C([[122, 92, 68], [148, 116, 88], [134, 108, 86]][(rnd() * 3) | 0], 0, .15), .8) : i & 1 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.12)'; g.fillRect(x0 + ww * i / n, y0, ww / n - (k === 1 ? 1 : 0), hh); }
      if (k === 3) for (let i = 0; i < 9; i++) { g.fillStyle = rgb(C([158, 88, 50], 0, 0), .2 + .2 * rnd()); g.fillRect(x0 + ww * rnd(), y0 + hh * (.5 * rnd()), 3, hh * (.15 + .35 * rnd())); }
      g.fillStyle = rgb(C(k === 1 ? [92, 70, 54] : [104, 116, 118], 0, .1), 1); g.fillRect(x0 + ww * .12, y0 + hh * .26, ww * .24, hh * .74); g.strokeStyle = 'rgba(30,24,20,.55)'; g.lineWidth = 1.4; g.strokeRect(x0 + ww * .12, y0 + hh * .26, ww * .24, hh * .74); g.beginPath(); g.moveTo(x0 + ww * .12, y0 + hh); g.lineTo(x0 + ww * .36, y0 + hh * .26); g.stroke();
      const wx = x0 + ww * .52, wy = y0 + hh * .28; g.fillStyle = rgb(C([224, 220, 206], .2, .5), 1); g.fillRect(wx - 2, wy - 2, ww * .28 + 4, hh * .26 + 4); g.fillStyle = rgb(C([70, 88, 106], .2, .4), 1); g.fillRect(wx, wy, ww * .28, hh * .26); g.fillStyle = rgb(C([168, 192, 214], .3, .7), .55); g.beginPath(); g.moveTo(wx + ww * .03, wy); g.lineTo(wx + ww * .13, wy); g.lineTo(wx + ww * .05, wy + hh * .26); g.lineTo(wx, wy + hh * .26); g.lineTo(wx, wy + hh * .1); g.closePath(); g.fill(); g.fillStyle = rgb(C([224, 220, 206], .2, .5), 1); g.fillRect(wx + ww * .135, wy, 2, hh * .26);
    }
    if (k === 2) {    
      g.fillStyle = rgb(C([44, 34, 28], 0, 0), 1); g.fillRect(x0 + ww * .04, y0 + hh * .06, ww * .92, hh * .9);
      const r = hh * .058; for (let y = h * .97 - r; y > y0 + hh * .26; y -= r * 1.75) for (let x = x0 + ww * .06 + r * (1 + rnd() * .5); x < x1 - ww * .06 - r * .6; x += r * 2) { g.fillStyle = rgb(C([[202, 166, 116], [184, 144, 98], [216, 188, 142], [160, 122, 86]][(rnd() * 4) | 0], .1, .3), 1); ell(g, x, y, r * (.8 + .2 * rnd()), r * .84); g.fill(); g.fillStyle = 'rgba(96,62,36,.35)'; ell(g, x, y, r * .34, r * .3); g.fill(); }
      g.fillStyle = rgb(C([112, 88, 66], 0, .2), 1); for (const t of [0, .48, .96]) g.fillRect(x0 + ww * t, y0, ww * .045, hh);
    }
    g.fillStyle = 'rgba(12,18,34,.28)'; g.fillRect(x0, y0, ww, hh * .07);
    const L = w * .04, Rr = w * .96, ya = h * .13, yb = h * .2;    
    g.fillStyle = rgb(C(rf, 0, .6), 1); g.beginPath(); g.moveTo(L, yb + h * .06); g.lineTo(L, yb); g.lineTo(Rr, ya); g.lineTo(Rr, ya + h * .06 + h * .05); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(L, yb + h * .06); g.lineTo(L, yb + h * .04); g.lineTo(Rr, ya + h * .085); g.lineTo(Rr, ya + h * .11); g.closePath(); g.fill();
    if (se.snow) for (const [t, col] of [[1, rgb(C([176, 194, 226], -.5, 0, .4), 1)], [.6, rgb(C([248, 250, 254], 0, 1, .5), 1)]]) { g.fillStyle = col; g.beginPath(); g.moveTo(L, yb); g.quadraticCurveTo(L, yb - h * .08, L + w * .1, yb - h * .1); g.quadraticCurveTo(w * .5, h * .02, Rr - w * .05, ya - h * .09); g.quadraticCurveTo(Rr, ya - h * .07, Rr, ya + h * .02 * t); for (let i = 1; i <= 10; i++) g.lineTo(Rr + (L - Rr) * i / 10, ya + (yb - ya) * i / 10 - h * .045 * (1 - t) + h * .03 * t * (.4 + Math.sin(i * 1.9 + v))); g.closePath(); g.fill(); }
    if (k === 1 || (k === 3 && v > 4)) ivy(g, w, h, rnd, C, se, x0 + ww * .7, x1, y0, hh * .8);
    speck(g, w, h, rnd, 60); grounding(g, w, h, .3);
    if (se.snow) { g.fillStyle = rgb(C([238, 243, 251], 0, .8, .5), 1); g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 14; i++) { const t = i / 14; g.lineTo(w * t, h - h * .1 * Math.sin(Math.PI * t) * (.6 + .4 * Math.sin(i * 2.1 + v))); } g.lineTo(w, h); g.closePath(); g.fill(); }
  }
   
  function pBike(g, w, h, rnd, C, v) {
    const fcol = [[188, 62, 54], [58, 116, 170], [236, 178, 60], [96, 148, 110], [214, 214, 206], [150, 96, 150]][v], kid = v === 2 || v === 5, sport = v === 1, r = h * (kid ? .22 : .3), xa = w * (kid ? .3 : .24), xb = w * (kid ? .72 : .77), yh = h - r;
    const fc = rgb(C(fcol, 0, .4, .2), 1), dk = rgb(C([58, 58, 62], 0, .1), 1), sil = rgb(C([176, 180, 184], .2, .6), 1), sx = xa + (xb - xa) * .32, sy = h * (kid ? .46 : sport ? .3 : .36), hx = xb - w * .09, hy = h * (kid ? .4 : sport ? .3 : .3), bx = xa + (xb - xa) * .44, by = h - r * .9;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const x of [xa, xb]) { g.strokeStyle = sil; g.lineWidth = Math.max(.5, h * .008); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 6 + v; g.moveTo(x + Math.cos(a) * r, yh + Math.sin(a) * r); g.lineTo(x - Math.cos(a) * r, yh - Math.sin(a) * r); } g.stroke(); g.strokeStyle = dk; g.lineWidth = Math.max(1.2, h * (sport ? .028 : .04)); g.beginPath(); g.arc(x, yh, r, 0, TAU); g.stroke(); if (!sport) { g.strokeStyle = sil; g.lineWidth = Math.max(1, h * .025); g.beginPath(); g.arc(x, yh, r * 1.12, Math.PI * 1.1, Math.PI * 1.85); g.stroke(); } }
    g.strokeStyle = fc; g.lineWidth = Math.max(1.6, h * .055); g.beginPath(); g.moveTo(sx, sy); g.lineTo(bx, by); g.lineTo(xa, yh); g.lineTo(sx + (bx - sx) * .25, sy + (by - sy) * .25); g.moveTo(bx, by); if (sport) { g.lineTo(hx, hy + h * .08); g.lineTo(sx, sy + h * .06); } else g.quadraticCurveTo(hx - w * .1, by - h * .1, hx, hy + h * .08); g.moveTo(hx - w * .01, hy); g.lineTo(xb, yh); g.stroke();
    g.fillStyle = dk; ell(g, sx - w * .01, sy - h * .02, w * .065, h * .028); g.fill(); g.strokeStyle = sil; g.lineWidth = Math.max(1.2, h * .03); g.beginPath(); g.moveTo(hx - w * .01, hy); g.lineTo(hx - w * .03, hy - h * .07); g.lineTo(hx - w * (sport ? -.05 : .09), hy - h * .08); g.stroke();
    g.fillStyle = sil; ell(g, bx, by, h * .045, h * .045); g.fill();
    if (v === 0 || v === 3 || v === 4) { g.fillStyle = rgb(C(v === 3 ? [150, 118, 82] : [120, 126, 130], .2, .4), .9); g.beginPath(); g.moveTo(hx + w * .01, hy - h * .04); g.lineTo(hx + w * .16, hy - h * .04); g.lineTo(hx + w * .135, hy + h * .15); g.lineTo(hx + w * .03, hy + h * .15); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; for (let k = 1; k < 4; k++) g.fillRect(hx + w * .02, hy - h * .04 + h * .045 * k, w * .12, 1); }
    if (v === 4) { g.fillStyle = rgb(C([92, 78, 62], 0, .3), 1); g.fillRect(xa - w * .09, sy - h * .06, w * .17, h * .18); }
    g.strokeStyle = dk; g.lineWidth = Math.max(1, h * .02); g.beginPath(); g.moveTo(xa + r * .3, yh); g.lineTo(xa + r * .75, h); g.stroke();    
  }
  function pStuff(g, w, h, rnd, C, se) {    
    const t = (rnd() * 3) | 0;
    if (t === 0) for (let i = 0; i < 3; i++) { const x = w * (.2 + .3 * i), cols = [[50, 80, 130], [150, 56, 50], [96, 100, 104]], c0 = cols[(rnd() * 3) | 0]; g.fillStyle = rgb(C(c0, 0, .2), 1); g.fillRect(x - w * .13, h * .3, w * .26, h * .7); g.fillStyle = rgb(C(mix(c0, [255, 255, 255], .3), .5, 1), .6); g.fillRect(x - w * .13, h * .3, w * .07, h * .7); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - w * .13, h * .5, w * .26, 2); g.fillRect(x - w * .13, h * .8, w * .26, 2); }
    else if (t === 1) for (let k = 0; k < 4; k++) { g.fillStyle = rgb(C([158, 126, 86], 0, .2), 1); g.fillRect(w * .1, h * (.2 + k * .2), w * .8, h * .12); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(w * .1, h * (.32 + k * .2), w * .8, 2); for (const x of [.12, .5, .84]) { g.fillStyle = rgb(C([120, 92, 62], 0, 0), 1); g.fillRect(w * x, h * (.12 + k * .2), w * .06, h * .1); } }
    else for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { g.fillStyle = rgb(C([128, 132, 136], 0, .2), 1); ell(g, w * (.2 + .2 * k + .1 * r), h * (.82 - .22 * r), h * .12, h * .12); g.fill(); g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, w * (.2 + .2 * k + .1 * r), h * (.82 - .22 * r), h * .06, h * .06); g.fill(); }
    if (se.snow) snowCap(g, C, w, h * .12, h * .06, true);
    grounding(g, w, h, .3);
  }

   
  function pBallast(g, w, h, rnd, C, se, streak) {
    const base = se.snow ? [140, 142, 148] : [116, 106, 96];
    g.fillStyle = rgb(C(base, 0, .1), 1); g.fillRect(0, 0, w, h);
    const pals = se.snow ? (streak ? [[236, 240, 246], [168, 170, 176], [104, 106, 114], [136, 138, 146], [236, 240, 246], [88, 90, 98], [190, 192, 198]] : [[170, 168, 170], [96, 94, 98], [140, 136, 134], [214, 220, 232]]) : streak ? [[150, 150, 148], [118, 118, 118], [96, 96, 98], [170, 168, 164], [136, 128, 118], [150, 150, 148], [118, 118, 118]] : [[156, 146, 132], [92, 86, 80], [134, 118, 98], [70, 66, 64], [176, 166, 150]];
    const n = 600;
    const put = (x, y, fn) => { fn(x, y); if (x < 40) fn(x + w, y); if (x > w - 40) fn(x - w, y); };
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, r = h * (.045 + .08 * rnd()), col = pals[(rnd() * pals.length) | 0], ca = rgb(C(col, 0, .4), 1);
      if (streak) {
        const len = 14 + 70 * rnd() * rnd(); g.strokeStyle = rgb(C(col, 0, .3), .22 + .2 * rnd()); g.lineWidth = 1.8 + 1.8 * rnd();
        put(x, y, (xx, yy) => { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + len, yy); g.stroke(); });
      } else {
        put(x, y, (xx, yy) => {
          g.fillStyle = 'rgba(20,18,16,.38)'; ell(g, xx + r * .3, yy + r * .45, r * 1.15, r * .8); g.fill();
          g.fillStyle = ca; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + rnd(), rr = r * (.8 + .4 * rnd()); k ? g.lineTo(xx + Math.cos(a) * rr * 1.15, yy + Math.sin(a) * rr * .85) : g.moveTo(xx + Math.cos(a) * rr * 1.15, yy + Math.sin(a) * rr * .85); } g.closePath(); g.fill();
          g.fillStyle = rgb(C(mix(col, [255, 250, 240], .45), .5, 1), .6); g.fillRect(xx - r * .5, yy - r * .6, Math.max(1, r * .8), Math.max(1, r * .35));
        });
      }
    }
    if (se.snow && !streak) { for (let i = 0; i < 9; i++) { g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .9); const x = rnd() * w, y = rnd() * h; put(x, y, (xx, yy) => { ell(g, xx, yy, h * (.3 + .6 * rnd()) * (streak ? 4 : 1.4), h * (.12 + .18 * rnd())); g.fill(); }); } }
    else if (!streak) { for (let i = 0; i < 7; i++) { const x = rnd() * w; g.strokeStyle = rgb(C([100, 140, 66], 0, .3), .9); g.lineWidth = 1; put(x, h, (xx, yy) => { g.beginPath(); g.moveTo(xx, h); g.lineTo(xx + (rnd() - .5) * 4, h * (.4 + .3 * rnd())); g.stroke(); }); } }
  }

   
  const warm = { key: '', list: [], i: 0 };
  const BH = .2;                  
  const U12 = Math.log(12 / 2);
  const uOf = dm => Math.pow(clamp(Math.log(12 / dm) / U12, 0, 1), 1.35);
   
  function weights(R, lv) {
    const se = R.se, ln = R.landNear || 'g';
    let w;
    if (lv === 0) {
      w = se.snow ? { mound: .7, tall: .3 } : se.late || se.autumn ? { grass: .6, tall: .25, susuki: .15 } : { grass: .62, daisy: .24, tall: .14 };
      if (ln === 'b' || ln === 'r') w = se.snow ? { mound: 1 } : { grass: .8, daisy: .2 };
      const keys0 = Object.keys(w); let a0 = 0; return keys0.map(k => [k, a0 += w[k]]);
    }
    if (se.snow) w = { mound: .4, susuki: .2, tall: .15, itadori: .1, shrub: .15 };
    else if (se.late) w = { grass: .4, susuki: .3, tall: .16, itadori: .08, shrub: .08 };
    else if (se.autumn) w = { grass: .38, susuki: .32, tall: .16, itadori: .08, shrub: .06 };
    else if (se.spring) w = { grass: .5, tall: .14, daisy: se.m === 5 ? .22 : .1, shrub: .14 };
    else w = { grass: .34, tall: .2, fuki: .11, itadori: .1, daisy: .13, shrub: .05, lupine: se.m <= 7 ? .09 : 0 };
    if (lv === 1 && w.shrub) w.shrub *= .5;
    if (lv === 2 && w.shrub) w.shrub *= 1.6;
    if (ln === 'w') { w.shrub = (w.shrub || 0) + (lv === 2 ? .2 : .08); if (w.lupine) w.lupine *= .5; }
    if (ln === 'b' || ln === 'r') { w.grass = (w.grass || 0) + .3; delete w.fuki; delete w.lupine; delete w.susuki; if (w.mound) w.mound += .1; }
    if (ln === 's') { w.tall = (w.tall || 0) + .18; if (!se.snow) w.hama = .16; delete w.itadori; delete w.fuki; }
    const keys = Object.keys(w).filter(k => w[k] > 0), tot = keys.reduce((a, k) => a + w[k], 0);
    let acc = 0; return keys.map(k => [k, acc += w[k] / tot]);
  }
  function pick(wt, r) { for (const [k, a] of wt) if (r <= a) return k; return wt[wt.length - 1][0]; }

  function verge(R) {
    const { c, W, H, f, fwd, lite, se } = R, fl = R.flag, ln = R.landNear || 'g';
    if (fl === 't') return;
    const dM = R.d * 1000, v = R.v || 0, bandH = BH * H, yTop = H - bandH, yOf = dm => yTop + bandH * uOf(dm);
    const sw = se.snow, onBridge = fl === 'b', sea = ln === 'S' || ln === 'l', town = ln === 'b' || ln === 'r';
    const lit = R.lit, still = v < 3;
    if (lite) { vergeLite(R, yOf); return; }
    const C = mkC(R), pxm = dm => f / dm;
    const mapX = (s, dm) => W / 2 + fwd * f * (s - dM) / dm;
    const range = (dm, mar) => { const a = (W / 2 + mar) * dm / f; return [dM - a, dM + a]; };
    c.save();
     
    if (!onBridge) {
      const y0 = yOf(sea ? 8.2 : 5.6);
      const ntb = clamp(((R.night != null ? R.night : 1 - R.day) - .35) / .5, 0, 1);
      let col = sw ? lit([226, 232, 242], 1) : R.did && !sea ? lit([104, 102, 96], .3) : sea ? lit([92, 88, 80], .3) : ln === 's' ? lit([196, 184, 150], .4) : lit([96, 90, 68], .3);
      if (ntb > 0) col = sw ? mix(col, [10, 16, 32], .5 * ntb) : mix(col, [22, 17, 14], .72 * ntb);
      const st = 14 * 5.6 / f;    
      c.fillStyle = rgb(col, 1); c.beginPath(); c.moveTo(-14, H + 2);
      for (let x = -14; x <= W + 14; x += 14) { const s = dM + fwd * (x - W / 2) * 5.6 / f; c.lineTo(x, y0 + (hash(Math.round(s / st), 71) - .5) * 5); }
      c.lineTo(W + 14, H + 2); c.closePath(); c.fill();
      if (sw) { c.fillStyle = rgb(lit([150, 172, 208], 1), .35); c.fillRect(0, y0 + 6, W, H - y0); }
    }
     
    const nt = clamp(((R.night != null ? R.night : 1 - R.day) - .35) / .5, 0, 1);
    const Cd = (col, nx, up, keep) => mix(C(col, nx, up, keep), [12, 20, 36], .34);    
    const wts = [weights(R, 0), weights(R, 1), weights(R, 2)], fillW = [['grass', .7], ['daisy', .8], ['tall', 1]];
     
    const th = ln === 'f' || ln === 'p' ? [.7, .93] : ln === 'w' ? [.12, .45] : ln === 'b' || ln === 'r' ? [.8, .97] : [.5, .8];
    const level = s => { const h0 = hash(Math.floor(s / 200 + .5 * hash(Math.floor(s / 600), 79)), 77); return h0 < th[0] ? 0 : h0 < th[1] ? 1 : 2; };
     
    { const wk = R.lightKey + '|' + ln + '|' + (nt > .5 ? 1 : 0); if (warm.key !== wk) { const ks = new Set(); for (const w of wts) for (const [k] of w) ks.add(k); ks.add('grass'); ks.add('daisy'); ks.add('tall'); if (ln === 'l') ks.add('reed'); warm.key = wk; warm.list = []; for (const k of ks) for (let vr = 0; vr < 5; vr++) warm.list.push([k, vr]); if (ln === 'S' || ln === 'l') for (let vr = 0; vr < 6; vr++) { warm.list.push(['@rocks', vr]); if (ln === 'S') warm.list.push(['@tetra', vr]); } warm.i = 0; }
      while (warm.i < warm.list.length) { const [k, vr] = warm.list[warm.i], dk3 = nt > .5; let a;
        if (k[0] === '@') { const isT = k === '@tetra'; a = spr(R, isT ? 'tetra' : 'rocks', vr, 128, isT ? 1.25 : 1.5, (g, w, h, rnd) => (isT ? pTetra : pRocks)(g, w, h, rnd, C, se)); }
        else { const fn = k === 'reed' ? pReed : PLANT[k]; a = spr(R, (dk3 ? 'pd-' : 'pl-') + k, vr, 128, ASP[k] || ASP.reed, (g, w, h, rnd) => fn(g, w, h, rnd, dk3 ? Cd : C, se)); }
        if (!a) break; warm.i++; } }
    const rowDraw = (dm, sp, seed, dens, kinds, lvF, on) => {
      const [lo, hi] = range(dm, 120), yb = yOf(dm), far = dm >= 6.5, dark = nt > .5 && far;
      for (let i = Math.floor(lo / sp); i <= Math.ceil(hi / sp); i++) {
        const s = (i + .5 + (hash(i, seed + 5) - .5) * .8) * sp, lv = lvF != null ? lvF : level(s);
        if (on && !on(s)) continue;
        if (hash(i, seed + 4) > dens * (lv === 0 && far ? .45 : lv === 1 && far ? .75 : 1)) continue;
        const x = mapX(s, dm), kind = pick(kinds || wts[lv], hash(i, seed + 6)), vr = (hash(i, seed + 7) * 5) | 0;
        let hm = HM[kind] * (.75 + .55 * hash(i, seed + 8)) * (fl === 'e' ? .8 : 1);
        if (lv === 0) hm = Math.min(hm, .3 + .3 * hash(i, seed + 10)); if (kind === 'shrub' || kind === 'hama') hm = Math.min(hm, 1.45);
        const hpx = hm * pxm(dm) * K, asp = ASP[kind];
        if (x < -hpx * asp || x > W + hpx * asp) continue;
        const sp_ = spr(R, (dark ? 'pd-' : 'pl-') + kind, vr, hpx > 200 ? 256 : 128, asp, (g, w, h, rnd) => PLANT[kind](g, w, h, rnd, dark ? Cd : C, se));
        if (sp_) P.put(c, sp_, x, yb + 1, hpx, hash(i, seed + 9) < .5);
        else { c.strokeStyle = rgb(lit(sw ? [150, 126, 90] : [86, 128, 60]), .9); c.lineWidth = 1.2; c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(x + k * 2, yb); c.lineTo(x + k * 4, yb - hpx * (.5 - Math.abs(k) * .1)); } c.stroke(); }
      }
    };
    if (!onBridge) {
      const seg = Math.floor(dM / 500), segKind = hash(seg, 17);
      const ub = R.urbNear || '', did = !!R.did;
       
       
      const run = (s, per, sd, p, a, b) => { const i = Math.floor(s / per); if (hash(i, sd) > p) return 0; const L = a + (b - a) * hash(i, sd + 1), q = s - i * per - (per - L) * hash(i, sd + 2); return q >= 0 && q < L ? i * 2 + 1 : 0; };    
      const tr = (name, dm, Lm, Hm, nv, seed, painter, on, kinds, ctxC) => {
        const yb = yOf(dm), hpx = Hm * pxm(dm) * K, asp = Lm / (Hm * K), [lo, hi] = range(dm, 400), dk = nt > .5 && dm >= 6.5, Cx = ctxC || (dk ? Cd : C);
        for (let i = Math.floor(lo / Lm); i <= Math.ceil(hi / Lm); i++) {
          const sM = (i + .5) * Lm, id = on ? on(sM) : true; if (!id) continue;
          const x = mapX(sM, dm), wpx = hpx * asp; if (x < -wpx || x > W + wpx) continue;
          const v = (hash(i, seed) * nv) | 0, e = { v, l: false, r: false, kind: 0 }; let hs = 1;
          if (typeof id === 'number') { e.l = on(sM - fwd * Lm) !== id; e.r = on(sM + fwd * Lm) !== id; e.kind = kinds ? (hash(id, seed + 3) * kinds) | 0 : 0; hs = .84 + .3 * hash(id, seed + 4); }
          const sp_ = spr(R, name + (dk ? 'd' : ''), v + nv * ((e.l ? 1 : 0) + (e.r ? 2 : 0) + 4 * e.kind), hpx, asp, (g, w, h, rnd) => painter(g, w, h, rnd, Cx, se, e));
          if (sp_) c.drawImage(sp_, x - wpx / 2, yb + 1 - hpx * hs, wpx + 1, hpx * hs);    
        }
      };
       
      const single = (name, dm, per, Hm, asp, nv, seed, p, painter) => {
        const yb = yOf(dm), hh = Hm * pxm(dm) * K, [lo, hi] = range(dm, hh * asp), dk = nt > .5 && dm >= 6.5;
        for (let i = Math.floor(lo / per); i <= Math.ceil(hi / per); i++) {
          if (hash(i, seed) > p) continue; const x = mapX((i + .2 + .6 * hash(i, seed + 1)) * per, dm), v = (hash(i, seed + 2) * nv) | 0; if (x < -hh * asp || x > W + hh * asp) continue;
          const sp_ = spr(R, name + (dk ? 'd' : ''), v, hh, asp, (g, w, h, rnd) => painter(g, w, h, rnd, dk ? Cd : C, se, v)); if (sp_) P.put(c, sp_, x, yb + 2, hh * (.85 + .3 * hash(i, seed + 3)), hash(i, seed + 4) < .5);
        }
      };
      const Cdirt = (col, nx, up, keep) => mix(C(col, nx, up, keep), [96, 92, 94], .4);
      if (ln === 'l') {    
        const ya = yOf(8.4), stp = 10;
        c.fillStyle = rgb(lit(sw ? [196, 206, 222] : [84, 80, 60], .3), 1); c.beginPath(); c.moveTo(-10, H + 2);
        for (let x = -10; x <= W + 10; x += stp) { const s2 = dM + fwd * (x - W / 2) * 7 / f; c.lineTo(x, ya + (hash(Math.round(s2 / 1.6), 181) - .5) * 7); }
        c.lineTo(W + 10, H + 2); c.closePath(); c.fill();
        c.fillStyle = 'rgba(14,20,26,.22)'; c.fillRect(0, ya + 6, W, 5);
        const lvL = s2 => { const h0 = hash(Math.floor(s2 / 160), 183); return h0 < .35 ? 0 : h0 < .75 ? 1 : 2; };
        const reedRow = (dm, sp, seed, dens) => {
          const [lo, hi] = range(dm, 120), yb = yOf(dm);
          for (let i = Math.floor(lo / sp); i <= Math.ceil(hi / sp); i++) {
            const s2 = (i + .5 + (hash(i, seed + 5) - .5) * .8) * sp, lv = lvL(s2); if (hash(i, seed + 4) > dens * (lv === 0 ? .3 : lv === 1 ? .75 : 1)) continue;
            const x = mapX(s2, dm), hm = HM.reed * (.55 + .6 * hash(i, seed + 8)) * (lv === 0 ? .55 : 1), hpx = hm * pxm(dm) * K, asp = ASP.reed, dk2 = nt > .5 && dm >= 6.5;
            if (x < -hpx * asp || x > W + hpx * asp) continue;
            const sp_ = spr(R, dk2 ? 'pd-reed' : 'pl-reed', (hash(i, seed + 7) * 5) | 0, hpx > 200 ? 256 : 128, asp, (g, w, h, rnd) => pReed(g, w, h, rnd, dk2 ? Cd : C, se));
            if (sp_) P.put(c, sp_, x, yb + 1, hpx, hash(i, seed + 9) < .5);
          }
        };
        const rockRow = (dm, sp, seed, dens) => {
          const [lo, hi] = range(dm, 160), yb = yOf(dm);
          for (let i = Math.floor(lo / sp); i <= Math.ceil(hi / sp); i++) {
            if (hash(i, seed) > dens) continue;
            const s2 = (i + .5 + (hash(i, seed + 1) - .5) * .9) * sp, x = mapX(s2, dm), hh = .55 * pxm(dm) * K * (.6 + .9 * hash(i, seed + 4));
            if (x < -hh * 1.5 || x > W + hh * 1.5) continue;
            const sp_ = spr(R, 'rocks', (hash(i, seed + 3) * 6) | 0, 128, 1.5, (g, w, h, rnd) => pRocks(g, w, h, rnd, C, se));
            if (sp_) P.put(c, sp_, x, yb + 2, hh, hash(i, seed + 7) < .5);
          }
        };
        reedRow(8.4, .9, 191, .8); rockRow(7.4, 3.2, 193, .35); reedRow(6.4, .8, 195, .8); rockRow(5.6, 2.6, 197, .3); reedRow(5.0, .7, 199, .55);
        rowDraw(4.4, .5, 213, .5, fillW, 0);
      } else if (ln === 'S') {    
        const tetra = segKind < .6;
        const ya = yOf(8.8), yw = yOf(4.4), stp = 10;
        c.fillStyle = rgb(lit([74, 74, 72], .3), 1); c.beginPath(); c.moveTo(-10, H + 2);
        for (let x = -10; x <= W + 10; x += stp) { const s = dM + fwd * (x - W / 2) * 7 / f; c.lineTo(x, ya + (hash(Math.round(s / 1.3), 81) - .5) * 9); }
        c.lineTo(W + 10, H + 2); c.closePath(); c.fill();
        c.fillStyle = 'rgba(14,20,26,.34)'; c.fillRect(0, ya + 8, W, yw - ya);
        for (let i = Math.floor((dM - W * 8 / f) / 1.6); i <= Math.ceil((dM + W * 8 / f) / 1.6); i++) {    
          const s = (i + hash(i, 83)) * 1.6, x = mapX(s, 8.4); if (hash(i, 84) < .35) continue;
          c.fillStyle = rgb(lit([236, 242, 248], .8), .35 + .3 * hash(i, 85)); ell(c, x, ya + 4 + hash(i, 86) * 6, 5 + 14 * hash(i, 87), 1.2 + hash(i, 88)); c.fill();
        }
        const stoneRow = (dm, sp, seed, mix_, hm, dens) => {    
          const [lo, hi] = range(dm, 160), yb = yOf(dm);
          for (let i = Math.floor(lo / sp); i <= Math.ceil(hi / sp); i++) {
            if (hash(i, seed) > dens) continue;
            const s = (i + .5 + (hash(i, seed + 1) - .5) * .9) * sp, x = mapX(s, dm), isT = hash(i, seed + 2) < mix_, name = isT ? 'tetra' : 'rocks', vr = (hash(i, seed + 3) * 6) | 0;
            const asp = isT ? 1.25 : 1.5, hh = hm * (isT ? 1.15 : 1) * pxm(dm) * K * (.6 + .9 * hash(i, seed + 4)) * (isT ? 1 : 1);
            if (x < -hh * asp || x > W + hh * asp) continue;
            const sp_ = spr(R, name, vr, 128, asp, (g, w, h, rnd) => (isT ? pTetra : pRocks)(g, w, h, rnd, C, se));
            if (!sp_) continue;
            const yy = yb + 2 + (hash(i, seed + 5) - .5) * 5, tl = (hash(i, seed + 6) - .5) * .22, w2 = hh * sp_.width / sp_.height, flip = hash(i, seed + 7) < .5;
            c.save(); c.translate(x, yy); c.rotate(tl); if (flip) c.scale(-1, 1); c.drawImage(sp_, -w2 / 2, -hh, w2, hh); c.restore();
            c.fillStyle = 'rgba(12,18,24,.4)'; ell(c, x, yy, w2 * .46, 2.2); c.fill();    
          }
        };
        stoneRow(8.6, .9, 91, tetra ? .25 : 0, 1.0, .8);
        stoneRow(7.2, 1.1, 95, tetra ? .7 : 0, 1.1, .85);
        stoneRow(6.0, .85, 99, tetra ? .35 : 0, .9, .75);
        stoneRow(5.0, .8, 103, 0, .75, .7);
        rowDraw(4.6, 1.4, 211, .22, fillW);
      } else if (did) {    
        const sg = (sM, k) => hash(Math.floor(sM / k), 141), dk6 = nt > .5;
        const road = () => {    
          const y1 = yOf(11.6), y2 = yOf(8.4);
          c.fillStyle = rgb(lit(sw ? [190, 194, 202] : [66, 68, 72], .3), 1); c.fillRect(0, y1, W, y2 - y1);
          c.fillStyle = rgb(lit([230, 230, 224], .6), .55); c.fillRect(0, y2 - 2, W, 1.6);
          for (let x = -40; x < W + 40; x += 1) { if ((x & 31) !== 0) continue; }
        };
        const upole = () => {    
          const dm = 8.8, yb = yOf(dm), pm = pxm(dm) * K, [lo, hi] = range(dm, 200);
          for (let k = Math.floor(lo / 36); k <= Math.ceil(hi / 36); k++) {
            const x = mapX(k * 36 + 12 * hash(k, 151), dm); if (x < -40 || x > W + 40) continue;
            c.fillStyle = rgb(lit([122, 118, 112], .4), 1); c.fillRect(x - .11 * pm, yb - 7.5 * pm, .22 * pm, 7.5 * pm);
            c.fillStyle = rgb(lit([70, 68, 64], .3), 1); c.fillRect(x - .8 * pm, yb - 6.4 * pm, 1.6 * pm, .12 * pm); c.fillRect(x - .8 * pm, yb - 5.6 * pm, 1.6 * pm, .1 * pm);
            if (hash(k, 152) < .4) { c.fillStyle = rgb(lit([110, 114, 118], .4), 1); c.fillRect(x + .12 * pm, yb - 5.2 * pm, .5 * pm, .8 * pm); }
            const x2 = mapX(k * 36 + 36 + 12 * hash(k + 1, 151), dm); c.strokeStyle = rgb(lit([36, 36, 40]), .8); c.lineWidth = 1.2;
            for (const dy of [6.4, 5.6, 5.0]) { c.beginPath(); c.moveTo(x, yb - dy * pm); c.quadraticCurveTo((x + x2) / 2, yb - dy * pm + 30, x2, yb - dy * pm); c.stroke(); }
          }
        };
        const board = () => {    
          const dm = 9.6, yb = yOf(dm), pm = pxm(dm) * K, [lo, hi] = range(dm, 300);
          for (let k = Math.floor(lo / 170); k <= Math.ceil(hi / 170); k++) {
            if (hash(k, 153) < .5) continue; const x = mapX(k * 170 + 60 * hash(k, 154), dm); if (x < -3 * pm || x > W + 3 * pm) continue;
            c.fillStyle = rgb(lit([84, 84, 88], .3), 1); for (const dx of [-1.5, 1.5]) c.fillRect(x + dx * pm * .8 - .07 * pm, yb - 4.4 * pm, .14 * pm, 4.4 * pm);
            const bx = x - 1.5 * pm, by = yb - 4.4 * pm, bw = 3 * pm, bh = 1.4 * pm;    
            c.fillStyle = rgb(lit(hash(k, 163) < .5 ? [150, 152, 148] : [138, 146, 152], .4), 1); c.fillRect(bx, by, bw, bh);
            c.fillStyle = rgb(lit([92, 94, 94], .3), .45); for (let q = 1; q < 5; q++) c.fillRect(bx + bw * q / 5, by, 1.5, bh); 
            c.fillStyle = rgb(lit([104, 100, 94], .3), 1); for (const q of [.06, .47, .88]) c.fillRect(bx, by + bh * q, bw, .09 * pm); for (const q of [.12, .5, .84]) c.fillRect(bx + bw * q, by - .06 * pm, .08 * pm, bh + .12 * pm);
            c.fillStyle = rgb(lit([152, 96, 60], .2), .4); for (let q = 0; q < 4; q++) c.fillRect(bx + bw * hash(k * 4 + q, 164), by + bh * .55, .05 * pm, bh * (.15 + .25 * hash(k * 4 + q, 165)));
            if (sw) { c.fillStyle = rgb(lit([244, 247, 252], 1), 1); c.fillRect(bx - 2, by - .1 * pm, bw + 4, .12 * pm); }
          }
        };
        const bikes = on => {    
          if (sw) return; const dm = 5.5, [lo, hi] = range(dm, 200), yb = yOf(dm), hh = .95 * pxm(dm) * K;
          for (let i = Math.floor(lo / 40); i <= Math.ceil(hi / 40); i++) {
            if (hash(i, 155) > .3) continue; const n = 1 + (hash(i, 158) * 3 | 0), s0 = (i + .15 + .6 * hash(i, 159)) * 40; if (!on(s0)) continue;
            for (let q = 0; q < n; q++) {
              const j = i * 5 + q, x = mapX(s0 + q * (.55 + .5 * hash(j, 160)), dm); if (x < -hh * 2 || x > W + hh * 2) continue;
              const v = (hash(j, 156) * 6) | 0, sp_ = spr(R, 'bike' + (dk6 ? 'd' : ''), v, hh, 1.5, (g, w, h, rnd) => pBike(g, w, h, rnd, dk6 ? Cd : C, v));
              if (sp_) P.put(c, sp_, x, yb + 1 + 3 * hash(j, 161), hh * (.92 + .14 * hash(j, 162)), hash(j, 157) < .5);
            }
          }
        };
        const weeds = () => rowDraw(5.0, .9, 207, .3, [['grass', .8], ['daisy', 1]], 0);
        const dirtySnow = Hm => { if (sw) bankRow(R, Cdirt, 4.6, Hm, 317, yOf, mapX, range, pxm, 'bankd'); };
        if (ub === 'H' || ub === 'D') {
          road(); upole(); board();
           
          const snd = s2 => run(s2, 260, 661, .28, 24, 60), wall = s2 => snd(s2) ? 0 : run(s2, 110, 664, .38, 9, 30), plank = s2 => snd(s2) || wall(s2) ? 0 : run(s2, 120, 667, .3, 6, 14), mesh = s2 => !snd(s2) && !wall(s2) && !plank(s2) && sg(s2, 250) < .6;
          tr('tmesh', 6.6, 2.5, 1.5, 3, 615, pFence, mesh); tr('plank', 6.2, 2.4, 1.0, 4, 617, pPlank, plank); tr('conc', 6.0, 3.0, .85, 4, 611, pConc, wall); tr('sound', 5.8, 3.0, 1.5, 3, 613, pSound, snd);
          bikes(s2 => !snd(s2)); whitePosts(R, yOf, mapX, range, pxm, 6.2); weeds(); dirtySnow(.8);
        } else if (ub === 'F') {
          road(); upole();
          const iron = s2 => run(s2, 130, 671, .5, 25, 70), wall = s2 => iron(s2) ? 0 : run(s2, 100, 674, .4, 9, 36);
          tr('iron', 6.4, 2.5, 1.1, 3, 621, pIron, iron); tr('conc', 6.0, 3.0, .85, 4, 623, pConc, wall); tr('tmesh', 6.6, 2.5, 1.3, 3, 625, pFence, s2 => !iron(s2) && !wall(s2) && sg(s2, 180) < .5);
          { const dm = 8.0, [lo, hi] = range(dm, 160), yb = yOf(dm), hh = 1.2 * pxm(dm) * K;
            for (let i = Math.floor(lo / 6.5); i <= Math.ceil(hi / 6.5); i++) { if (hash(i, 161) > .4) continue; const x = mapX((i + .5) * 6.5, dm); if (x < -hh * 2 || x > W + hh * 2) continue; const sp_ = spr(R, 'stuff' + (dk6 ? 'd' : ''), (hash(i, 162) * 4) | 0, hh, 1.3, (g, w, h, rnd) => pStuff(g, w, h, rnd, dk6 ? Cd : C, se)); if (sp_) P.put(c, sp_, x, yb + 1, hh, false); } }
          if (hash(Math.floor(dM / 400), 151) < .14) {    
            const ya2 = yOf(4.4), yb2 = yOf(5.1); c.fillStyle = rgb(lit([70, 60, 54], .3), 1);
            const [lo, hi] = range(4.7, 40); for (let i = Math.floor(lo / .6); i <= Math.ceil(hi / .6); i++) { const x = mapX(i * .6, 4.7); c.fillRect(x - 2, ya2 - 1, 5, yb2 - ya2 + 2); }
            c.fillStyle = rgb(lit([126, 74, 46], .4), 1); c.fillRect(0, ya2 - 1, W, 2.2); c.fillRect(0, yb2 - 1, W, 2.2);
          }
          weeds(); dirtySnow(.7);
        } else if (ub === 'L') {
          rowDraw(9.2, .9, 203, .35, undefined, 1);
          const gard = s2 => sg(s2, 320) < .25, hedge = s2 => run(s2, 75, 681, .42, 7, 24), plank = s2 => hedge(s2) ? 0 : run(s2, 95, 684, .3, 5, 13);
          if (!sw) { const [lo2, hi2] = range(7.6, 40); rowDraw(8.0, .5, 231, .9, [['grass', .5], ['tall', 1]], 1, gard); rowDraw(7.0, .5, 233, .9, [['grass', .6], ['daisy', 1]], 1, gard); }
          fenceRow(R, nt > .5 ? Cd : C, yOf, mapX, range, pxm, hash(Math.floor(dM / 500), 17), nt > .5 ? 'd' : '');    
          single('hut', 7.2, 24, 1.9, 1.45, 10, 631, .3, pHut); tr('plank', 6.6, 2.4, 1.0, 4, 635, pPlank, plank); tr('hedge', 6.2, 2.0, 1.0, 3, 633, pHedge, hedge, 2);
          rowDraw(5.3, .6, 207, .6, undefined, 0); whitePosts(R, yOf, mapX, range, pxm, 6.2); dirtySnow(.6);
        } else if (ub === 'K' || ub === 'P') {
          rowDraw(9.2, .8, 203, .6, undefined, 1);
          tr('hedge', 6.4, 2.0, 1.0, 3, 641, pHedge, s2 => run(s2, 60, 691, .6, 10, 32), 2); tr('fence', 7.4, 2.5, .9, 3, 643, pFence, s2 => sg(s2, 200) < .5);
          rowDraw(5.3, .6, 207, .8, undefined, 1); whitePosts(R, yOf, mapX, range, pxm, 6.2); dirtySnow(.6);
        } else {    
          rowDraw(9.2, .8, 203, .6, undefined, 0);
          tr('fence', 7.2, 2.5, .95, 3, 651, pFence, null);
          rowDraw(5.6, .6, 207, .8, undefined, 0); whitePosts(R, yOf, mapX, range, pxm, 6.2); dirtySnow(.6);
        }
      } else if (sw) {
        rowDraw(12, 2.0, 201, .5); rowDraw(9.2, 1.6, 203, .55);
        bankRow(R, C, 7.6, 1.3, 311, yOf, mapX, range, pxm);
        whitePosts(R, yOf, mapX, range, pxm, 6.2);
        bankRow(R, C, 4.9, 1.0, 313, yOf, mapX, range, pxm);
      } else {
        rowDraw(12, 1.0, 201, .9); rowDraw(9.2, .8, 203, .95);
        if (town) fenceRow(R, nt > .5 ? Cd : C, yOf, mapX, range, pxm, segKind, nt > .5 ? 'd' : '');
        rowDraw(7.0, .65, 205, town ? .5 : .95);
        whitePosts(R, yOf, mapX, range, pxm, 6.2);
        rowDraw(5.3, .55, 207, town ? .35 : .9);
        rowDraw(4.3, .5, 209, town ? .2 : .6, fillW);
      }
      if (fl === 'c') cuttingBank(R, C, yOf, mapX, range, pxm);
      troughRow(R, yOf, mapX, range, pxm);
    }
    ballast(R, yOf);
    if (nt > .02) {    
      const yG = Math.round(yOf(7.4)) - 6, hg = H - yG, sg = spr(R, 'nglow', 0, hg, 4 / hg, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,176,96,0)'); gr.addColorStop(.5, 'rgba(255,176,96,.2)'); gr.addColorStop(1, 'rgba(255,190,110,.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 'ng');
      if (sg) { c.globalAlpha = nt; c.drawImage(sg, 0, yG, W, hg); c.globalAlpha = 1; }
    }
    c.restore();
  }
   
  const vn = (x, seed) => { const a = Math.floor(x), q = x - a, t = q * q * (3 - 2 * q); return hash(a, seed) * (1 - t) + hash(a + 1, seed) * t; };
   
   
  function bankRow(R, C, dm, Hm, seed, yOf, mapX, range, pxm, nm) {
    const { c, W } = R, se = R.se, yb = yOf(dm) + 3, pm = pxm(dm), hp = Hm * pm * K, mon = { 12: .8, 1: 1, 2: 1.12, 3: .85 }[se.m] || 1;    
    const hAt = s => hp * mon * (.2 + .24 * vn(s / 23, seed) + .3 * vn(s / 3.7, seed + 1) + .2 * vn(s / 1.3, seed + 2) + .06 * vn(s / .45, seed + 3));
    const st = .11, [lo, hi] = range(dm, 30), i0 = Math.floor(lo / st), n = Math.ceil(hi / st) - i0, xs = [], ys = [], cr = [];
    for (let i = 0; i <= n; i++) { const s = (i0 + i) * st; xs.push(mapX(s, dm)); const h = hAt(s); ys.push(yb - h); cr.push(yb - h + hp * (.03 + .13 * vn(s / 1.7, seed + 4) * vn(s / 5, seed + 5)) + 1.5); }
    const path = () => { c.beginPath(); c.moveTo(xs[0], yb); for (let i = 0; i <= n; i++) c.lineTo(xs[i], ys[i]); c.lineTo(xs[n], yb); c.closePath(); };
    const fg = c.createLinearGradient(0, yb - hp * .95, 0, yb);
    fg.addColorStop(0, rgb(C([222, 231, 246], -.2, .3, .4), 1)); fg.addColorStop(.55, rgb(C([198, 212, 236], -.5, 0, .3), 1)); fg.addColorStop(1, rgb(C([160, 180, 216], -.8, 0, .3), 1));
    path(); c.fillStyle = fg; c.fill();
    c.fillStyle = rgb(C([250, 251, 254], 0, 1, .5), 1); c.beginPath(); c.moveTo(xs[0], ys[0]); for (let i = 1; i <= n; i++) c.lineTo(xs[i], ys[i]); for (let i = n; i >= 0; i--) c.lineTo(xs[i], cr[i]); c.closePath(); c.fill();    
    for (const [q, a] of [[.3, .5], [.62, .42]]) {    
      c.fillStyle = rgb(C(q < .5 ? [172, 191, 226] : [150, 172, 212], -.7, 0, .3), a); c.beginPath(); c.moveTo(xs[0], yb);
      const lo2 = []; for (let i = 0; i <= n; i++) { const s = (i0 + i) * st, hh = yb - ys[i], y = ys[i] + hh * (q + .22 * vn(s / 1.9, seed + 14 + q * 10) - .1), d = hh * .3 * Math.max(0, vn(s / 1.1, seed + 15 + q * 10) - .3); lo2.push(y + d); c.lineTo(xs[i], y); }
      for (let i = n; i >= 0; i--) c.lineTo(xs[i], lo2[i]); c.closePath(); c.fill();
    }
    c.strokeStyle = rgb(C([134, 158, 202], -.8, 0, .3), .5); c.lineWidth = Math.max(1.2, hp * .014); c.beginPath();    
    for (let i = 1; i <= n; i++) { const s = (i0 + i) * st, y = k => yb - hp * (.2 + .1 * vn((s - k * st) / 4, seed + 6)); if (vn(s / 2.6, seed + 7) < .5 || y(0) < cr[i] + 4) continue; c.moveTo(xs[i - 1], y(1)); c.lineTo(xs[i], y(0)); }
    c.stroke();
    const bh = .5 * pm * K, sp = .75, [l2, h2] = range(dm, bh * 2);
    for (let i = Math.floor(l2 / sp); i <= Math.ceil(h2 / sp); i++) {
      if (hash(i, seed + 8) > .62) continue;
      const s = (i + hash(i, seed + 9)) * sp, h = hAt(s), v = (hash(i, seed + 10) * 10) | 0, grass = v >= 6 && v < 9, k = .6 + .6 * hash(i, seed + 11);
      const sp_ = spr(R, (nm || 'bank') + 'bit', v, bh, 1.5, (g, w, hh, rnd) => pBankBit(g, w, hh, rnd, C, v));
      if (sp_) P.put(c, sp_, mapX(s, dm), grass ? yb - h + 4 : yb - Math.max(0, h - bh * k * 1.05) * (.1 + .8 * hash(i, seed + 12)), bh * k, hash(i, seed + 13) < .5);
    }
  }
  function fenceRow(R, C, yOf, mapX, range, pxm, segKind, dk) {
    const { c, W } = R, se = R.se, Lm = 2.5, Hm = 1.5;
    const fence = segKind < .62, guard = segKind > .4 && !R.noRoad;    
    if (fence) {
      const dm = 7.4, yb = yOf(dm), hpx = Hm * pxm(dm) * K, asp = Lm / (Hm * K), [lo, hi] = range(dm, 300);
      for (let i = Math.floor(lo / Lm); i <= Math.ceil(hi / Lm); i++) {
        const x = mapX((i + .5) * Lm, dm), vr = (hash(i, 411) * 3) | 0;
        if (x < -hpx * asp || x > W + hpx * asp) continue;
        const sp_ = spr(R, 'fence' + dk, vr, hpx, asp, (g, w, h, rnd) => pFence(g, w, h, rnd, C, se));
        if (sp_) P.put(c, sp_, x, yb + 1, hpx, false);
      }
    }
    if (guard) {
      const dm = 10.6, Lg = 2.0, Hg = .8, yb = yOf(dm), hpx = Hg * pxm(dm) * K, asp = Lg / (Hg * K), [lo, hi] = range(dm, 300);
      for (let i = Math.floor(lo / Lg); i <= Math.ceil(hi / Lg); i++) {
        const x = mapX((i + .5) * Lg, dm);
        if (x < -hpx * asp || x > W + hpx * asp) continue;
        const sp_ = spr(R, 'guard' + dk, 0, hpx, asp, (g, w, h, rnd) => pGuard(g, w, h, rnd, C, se));
        if (sp_) P.put(c, sp_, x, yb + 1, hpx, false);
      }
    }
  }
  function whitePosts(R, yOf, mapX, range, pxm, dm) {    
    const { c, W, se } = R, lit = R.lit, yb = yOf(dm), pm = pxm(dm) * K, [lo, hi] = range(dm, 60);
    for (let i = Math.floor(lo / 10); i <= Math.ceil(hi / 10); i++) {
      const big = i % 100 === 0, mid = i % 10 === 0, x = mapX(i * 10 + 3.7, dm);
      const hh = (big ? 1.05 : mid ? .8 : .5) * pm * (se.snow ? .7 : 1), ww = (big ? .24 : mid ? .16 : .1) * pm;
      if (x < -40 || x > W + 40) continue;
      c.fillStyle = rgb(lit([238, 238, 230], .8), 1); c.fillRect(x - ww / 2, yb - hh, ww, hh);
      c.fillStyle = rgb(lit([130, 134, 140], .5), .5); c.fillRect(x + ww * .1, yb - hh, ww * .4, hh);
      c.fillStyle = rgb(lit([184, 92, 78], .6), 1); c.fillRect(x - ww / 2, yb - hh, ww, Math.max(2, ww * .45));
      if (mid) { c.fillStyle = rgb(lit([52, 56, 70], .5), .8); const n = big ? 3 : 2; for (let k = 0; k < n; k++) c.fillRect(x - ww * .3, yb - hh * .78 + k * hh * .15, ww * .6, Math.max(1, hh * .04)); }    
    }
  }
  function troughRow(R, yOf, mapX, range, pxm) {    
    const { c, W, se } = R, lit = R.lit, dm = 3.7, y0 = yOf(3.4), y1 = yOf(4.05), [lo, hi] = range(dm, 200);
    const hh = Math.max(3, y0 - y1);
    for (let i = Math.floor(lo / 1.0); i <= Math.ceil(hi / 1.0); i++) {
      if (hash(Math.floor(i / 150 + .5 * hash(Math.floor(i / 500), 433)), 432) < .5) continue;    
      const xa = mapX(i * 1.0, dm), xb = mapX((i + 1) * 1.0, dm), x = Math.min(xa, xb), w = Math.abs(xb - xa);
      if (x > W + 4 || x + w < -4) continue;
      const sh = hash(i, 421), snowcov = se.snow ? .55 + .4 * hash(i, 422) : 0, dy = hash(i, 423) < .2 ? (hash(i, 424) - .5) * 3 : 0;
      c.fillStyle = rgb(lit([122 - 16 * sh, 118 - 16 * sh, 108 - 14 * sh], .4), 1); c.fillRect(x, y1 + dy, w - 1.5, hh);
      c.fillStyle = rgb(lit([160, 156, 146], .5), .25); c.fillRect(x, y1 + dy, w - 1.5, Math.max(1, hh * .2));
      c.fillStyle = rgb(lit([40, 38, 34], .3), .7); c.fillRect(x + w - 1.5, y1 + dy, 1.5, hh);
      c.fillStyle = rgb(lit([84, 80, 72], .3), .5); c.fillRect(x, y0 - hh * .22 + dy, w - 1.5, hh * .22);
      if (sh > .55) { c.fillStyle = rgb(lit([50, 48, 44], .3), .7); c.beginPath(); c.moveTo(x + w - 1.5, y1 + dy); c.lineTo(x + w - 1.5 - w * .1 * (.5 + sh), y1 + dy); c.lineTo(x + w - 1.5, y1 + dy + hh * .5); c.fill(); }    
      if (!se.snow && hash(i, 425) < .3) { c.fillStyle = rgb(lit([86, 112, 58], .3), .55); c.fillRect(x + w * hash(i, 426) * .6, y0 - hh * .3 + dy, w * .3, hh * .3); }    
      if (snowcov > 0) { c.fillStyle = rgb(lit([240, 244, 250], 1), snowcov); c.fillRect(x, y1 + dy, w - 1.5, hh * (.4 + .5 * snowcov)); }
    }
  }
  function cuttingBank(R, C, yOf, mapX, range, pxm) {    
    const { c, W, se } = R, lit = R.lit, yb = yOf(5.4), hh = pxm(5.4) * 1.6 * K;
    c.fillStyle = rgb(lit(se.snow ? [226, 232, 242] : [112, 94, 70], .4), 1); c.beginPath(); c.moveTo(0, yb + 4); c.lineTo(0, yb - hh * .7);
    for (let x = 0; x <= W; x += 24) c.lineTo(x, yb - hh * (.7 + .3 * hash(Math.round(x / 24) + Math.round(R.d * 1000 / 7), 61)));
    c.lineTo(W, yb + 4); c.closePath(); c.fill();
  }
  function ballast(R, yOf) {
    const { c, W, f, fwd, se } = R, v = R.v || 0, dM = R.d * 1000, k = clamp(v / 45, 0, 1), C = mkC(R);
    const strips = [[2.0, 2.6, 2.3], [2.6, 3.4, 3.0]];
    for (let s = 0; s < 2; s++) {
      const ya = yOf(strips[s][1]), yb = yOf(strips[s][0]) + 1, h = Math.max(4, yb - ya), dm = strips[s][2];
      for (let q = 0; q < 2; q++) {
        const al = q ? k : 1 - k * .85;
        const sp_ = spr(R, 'ballast', s * 2 + q, h, 16, (g, w, hh, rnd) => pBallast(g, w, hh, rnd, C, se, !!q));
        if (al <= .02) continue;    
        if (!sp_) { c.fillStyle = rgb(R.lit([116, 106, 96], .3), 1); c.fillRect(0, ya, W, h); continue; }
        const sc = h / sp_.height, tw = sp_.width * sc * (q ? 1 + 1.1 * clamp((v - 10) / 70, 0, 1) : 1), off = ((-fwd * dM * f / dm) % tw + tw) % tw;    
        if (al < .99) c.globalAlpha = al;
        for (let x = off - tw; x < W; x += tw) c.drawImage(sp_, x, ya, tw + 1, h);
        c.globalAlpha = 1;
      }
    }
     
    const ys = yOf(3.4), st2 = 9;
    c.fillStyle = 'rgba(20,16,12,.24)'; c.beginPath(); c.moveTo(-9, ys + 2);
    for (let x = -9; x <= W + 9; x += st2) { const s = dM + fwd * (x - W / 2) * 3.4 / f; c.lineTo(x, ys - 1.5 + (hash(Math.round(s / .15), 97) - .5) * 4); }
    c.lineTo(W + 9, ys + 2); c.closePath(); c.fill();
  }
  function vergeLite(R, yOf) {    
    const { c, W, H, f, fwd, se } = R, lit = R.lit, v = R.v || 0, dM = R.d * 1000, y0 = yOf(5.4), st = clamp(v / 100, 0, 1.2);
    c.fillStyle = rgb(se.snow ? lit([226, 232, 242], 1) : lit([96, 90, 68], .3), 1); c.fillRect(0, y0, W, H - y0);
    c.fillStyle = rgb(lit([120, 110, 98], .2), 1); c.fillRect(0, yOf(3.3), W, H - yOf(3.3));
    for (let j = 0; j < 36; j++) {
      const dm = 2.2 + 8 * hash(j, 90) * hash(j, 94), y = yOf(dm), span = f * 40 / dm, x = ((hash(j, 91) * span - fwd * dM * f / dm) % span + span) % span - (span - W) / 2;
      c.fillStyle = rgb(se.snow ? lit([240, 244, 250], 1) : hash(j, 92) < .4 ? lit([90, 130, 62]) : lit([150, 140, 126]), .45);
      c.fillRect(x, y, 5 + 60 * st * (3 / dm), 1.5 + 3 / dm);
    }
    const dm = 6.2, yb = yOf(dm);
    for (let i = Math.floor((dM - W * dm / f) / 10); i <= Math.ceil((dM + W * dm / f) / 10); i++) { const x = W / 2 + fwd * f * (i * 10 - dM) / dm; c.fillStyle = rgb(lit([238, 238, 230], .8), 1); c.fillRect(x - 2, yb - 12, 4, 12); c.fillStyle = rgb(lit([204, 66, 54], .7), 1); c.fillRect(x - 2, yb - 12, 4, 3); }
  }

   
  function paintPole(g, w, h, rnd, R, vr) {
    const C = mkC(R), se = R.se, u = h / 8.4, cx = w / 2, yAt = m => h - m * u, top = 7.9, trans = vr === 4;
    const hw = m => (.076 - (.076 - .05) * m / top) * u;
    const base = [[150, 134, 112], [144, 128, 106], [156, 138, 114], [138, 124, 104], [148, 132, 110]][vr];
    const nxs = [-.9, -.3, .3, .9];
    for (let j = 0; j < 4; j++) {
      g.fillStyle = rgb(C(j < 2 ? mix(base, [70, 56, 44], .15) : base, nxs[j], 0), 1);
      g.beginPath(); const a = j / 4, b = (j + 1) / 4;
      g.moveTo(cx - hw(0) + 2 * hw(0) * a, yAt(0)); g.lineTo(cx - hw(top) + 2 * hw(top) * a, yAt(top)); g.lineTo(cx - hw(top) + 2 * hw(top) * b, yAt(top)); g.lineTo(cx - hw(0) + 2 * hw(0) * b, yAt(0)); g.closePath(); g.fill();
    }
     
    for (let i = 0; i < 26; i++) { const m0 = rnd() * top, m1 = Math.min(top, m0 + .5 + 1.8 * rnd()), x = (rnd() - .5) * 1.8; g.strokeStyle = `rgba(40,28,18,${.12 + .2 * rnd()})`; g.lineWidth = .8 + rnd() * .6; g.beginPath(); g.moveTo(cx + x * hw(m0), yAt(m0)); g.lineTo(cx + (x + (rnd() - .5) * .2) * hw(m1), yAt(m1)); g.stroke(); }
    for (let i = 0; i < 3; i++) { const m = 1 + 5.8 * rnd(); g.fillStyle = 'rgba(40,28,18,.55)'; ell(g, cx + (rnd() - .5) * hw(m) * 1.2, yAt(m), hw(m) * .22, hw(m) * .42); g.fill(); }
     
    g.save(); g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, yAt(0), 0, yAt(5)); gr.addColorStop(0, 'rgba(36,28,20,.38)'); gr.addColorStop(1, 'rgba(24,16,10,0)'); g.fillStyle = gr; g.fillRect(cx - u * .2, yAt(5), u * .4, 5 * u);
    g.restore();
     
    for (let m = 1.3, i = 0; m < 6.3; m += .42, i++) { g.fillStyle = rgb(C([70, 72, 78], i % 2 ? .8 : -.8, 0), 1); g.fillRect(cx + (i % 2 ? hw(m) * .55 : -hw(m) * .85), yAt(m), hw(m) * .3, Math.max(1.5, u * .03)); }
     
    const pm = 4.5 + .6 * rnd();
    g.fillStyle = rgb(C([236, 236, 226], 0, .4, .4), 1); g.fillRect(cx - hw(pm) * .62, yAt(pm + .12), hw(pm) * 1.24, u * .24);
    g.fillStyle = 'rgba(40,44,60,.55)'; g.fillRect(cx - hw(pm) * .45, yAt(pm + .08), hw(pm) * .9, Math.max(1, u * .03)); g.fillRect(cx - hw(pm) * .45, yAt(pm - .02), hw(pm) * .55, Math.max(1, u * .03));
    g.fillStyle = rgb(C([186, 160, 84], 0, .3, .3), .85 * (1 - .85 * clamp(((R.night != null ? R.night : 1 - R.day) - .35) / .5, 0, 1))); g.fillRect(cx - hw(3.1), yAt(3.25), hw(3.1) * 2, u * .08);
     
    for (const m of [6.55, 6.8]) { g.fillStyle = rgb(C([92, 96, 102], 0, 0), 1); g.fillRect(cx - hw(m) - 1, yAt(m), hw(m) * 2 + 2, Math.max(1.5, u * .035)); }
     
    const armY = yAt(7.0), armL = .46 * u, armT = .09 * u;
    g.strokeStyle = rgb(C([86, 90, 96], 0, 0), 1); g.lineWidth = Math.max(1.3, u * .03);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * hw(6.4), yAt(6.35)); g.lineTo(cx + s * armL * .72, armY + armT * .5); g.stroke(); }
    g.fillStyle = rgb(C([100, 84, 66], 0, 0), 1); g.fillRect(cx - armL, armY, armL * 2, armT);
    g.fillStyle = rgb(C([150, 128, 100], .3, 1), .85); g.fillRect(cx - armL, armY, armL * 2, armT * .3);
    g.fillStyle = rgb(C([50, 38, 28], -.8, 0), .6); g.fillRect(cx - armL, armY + armT * .72, armL * 2, armT * .28);
    for (const s of [-1, 0, 1]) {
      const ix = cx + s * .38 * u, iy = s ? armY : yAt(top) + .05 * u;
      g.fillStyle = rgb(C([70, 72, 78], 0, 0), 1); g.fillRect(ix - u * .012, iy - u * .1, u * .024, u * .1);
      for (let k = 0; k < 2; k++) { const yy = iy - u * (.1 + .07 * k), rr = u * (.062 - .012 * k); g.fillStyle = rgb(C(k ? [214, 210, 196] : [232, 228, 214], 0, .5, .3), 1); ell(g, ix, yy, rr, rr * .6); g.fill(); g.fillStyle = rgb(C([120, 84, 60], -.6, 0), .8); ell(g, ix + rr * .35, yy + rr * .1, rr * .55, rr * .4); g.fill(); }
      g.fillStyle = rgb(C([232, 228, 214], 0, 1, .3), 1); ell(g, ix, iy - u * .22, u * .03, u * .035); g.fill();
    }
     
    g.fillStyle = rgb(C([92, 76, 60], 0, 0), 1); g.beginPath(); g.moveTo(cx - hw(top) * 1.15, yAt(top)); g.lineTo(cx, yAt(top + .22)); g.lineTo(cx + hw(top) * 1.15, yAt(top)); g.closePath(); g.fill();
    if (trans) {    
      const tx = cx + .21 * u * (rnd() < .5 ? 1 : -1), ty = yAt(5.9), tw = .22 * u, th = .45 * u;
      g.fillStyle = rgb(C([132, 138, 142], 0, 0), 1); g.fillRect(tx - tw, ty - th, tw * 2, th * 2);
      g.fillStyle = rgb(C([176, 182, 186], .6, 1), .8); g.fillRect(tx - tw, ty - th, tw * .6, th * 2);
      g.fillStyle = rgb(C([70, 76, 82], -.8, 0), .6); g.fillRect(tx + tw * .5, ty - th, tw * .5, th * 2);
      g.fillStyle = rgb(C([88, 92, 98], 0, 0), 1); g.fillRect(tx - tw * 1.05, ty - th * .72, tw * 2.1, u * .02); g.fillRect(tx - tw * 1.05, ty + th * .72, tw * 2.1, u * .02);
      g.fillStyle = rgb(C([226, 222, 208], 0, .5, .3), 1); for (const s of [-.5, .5]) { ell(g, tx + s * tw, ty - th - u * .05, u * .04, u * .05); g.fill(); }
    }
    const nt = clamp(((R.night != null ? R.night : 1 - R.day) - .35) / .5, 0, 1);
    if (nt > 0) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(6,10,20,${.5 * nt})`; g.fillRect(0, 0, w, h); g.restore(); }    
    if (se.snow) {    
      g.fillStyle = rgb(C([240, 244, 250], 0, 1, .5), .96);
      g.beginPath(); g.ellipse(cx, yAt(top + .12), hw(top) * 1.2, u * .09, 0, Math.PI, TAU); g.fill();
      g.beginPath(); g.moveTo(cx - armL, armY); g.quadraticCurveTo(cx, armY - u * .13, cx + armL, armY); g.closePath(); g.fill();
      const wd = rnd() < .5 ? -1 : 1;
      for (let i = 0; i < 6; i++) { const m = 1.5 + 5 * rnd(), ln = .4 + 1.3 * rnd(); g.fillRect(cx + wd * hw(m) * .45 - hw(m) * .3, yAt(m + ln), Math.max(2, hw(m) * .75), ln * u); }
      for (let i = 0; i < 9; i++) { const m = 1.2 + 5.4 * rnd(); ell(g, cx + wd * hw(m) * .5, yAt(m), hw(m) * (.45 + .35 * rnd()), u * (.06 + .12 * rnd())); g.fill(); }
      g.fillRect(cx - hw(pm) * .7, yAt(pm - .2), hw(pm) * 1.4, u * .1);
    }
  }
  function poles(R) {
    const { c, W, H, f, fwd, lite, se } = R, pk = .009, stepKm = .05, lit = R.lit;
    const pKm = m => m * stepKm + .03 * hash(Math.floor(m * stepKm + 1e-6), 91), m0 = Math.round(R.d / stepKm), pxm = f / (pk * 1000), poleX = m => W / 2 + fwd * f * (pKm(m) - R.d) / pk, vv = R.v || 0;
    const py = R.py ? R.py : (z, km) => R.hz - f * (z - R.eyeZ) / (km * 1000);
    const yWire = py(R.eyeZ + 4.05, pk), yBase = py(R.eyeZ - 3.2, pk), hpx = 8.4 * pxm;
    if (!lite) for (let vr = 0; vr < 5; vr++) if (!spr(R, 'pole', vr, hpx, .155, (g, w, h, rnd) => paintPole(g, w, h, rnd, R, vr))) break;    
     
    c.lineCap = 'round'; c.strokeStyle = rgb(lit([46, 46, 50]), .72); c.lineWidth = se.snow ? 1.5 : 1.2;
    for (let m = m0 - 3; m <= m0 + 2; m++) {
      const xa = poleX(m), xb = poleX(m + 1); if (Math.max(xa, xb) < -10 || Math.min(xa, xb) > W + 10) continue;
      const dx = Math.abs(xb - xa);
      for (let k = -1; k <= 1; k++) {
        const o = k * .38 * pxm, sag = dx * (.03 + .002 * (k + 1) + .004 * hash(m, 8 + k));
        c.beginPath(); c.moveTo(xa + o, yWire); c.quadraticCurveTo((xa + xb) / 2 + o, yWire + sag * 2, xb + o, yWire); c.stroke();
        if (se.snow) { c.save(); c.strokeStyle = rgb(lit([240, 244, 250], 1), .8); c.lineWidth = .9; c.translate(0, -1.4); c.beginPath(); c.moveTo(xa + o, yWire); c.quadraticCurveTo((xa + xb) / 2 + o, yWire + sag * 2, xb + o, yWire); c.stroke(); c.restore(); }
      }
    }
    c.lineCap = 'butt';
    for (let m = m0 - 2; m <= m0 + 2; m++) {
      const x = poleX(m); if (x < -60 || x > W + 60) continue;
      const mid = Math.abs(x - W / 2) < W * .15, fade = mid && vv < 10 ? sm01(vv / 10) : 1;    
      if (fade < .02) continue; if (fade < 1) c.globalAlpha = fade;
      const vr = ((hash(m, 5) * 5) | 0), flip = hash(m, 6) < .5;
      const sp_ = lite ? null : spr(R, 'pole', vr, hpx, .155, (g, w, h, rnd) => paintPole(g, w, h, rnd, R, vr));
      if (sp_) P.put(c, sp_, x, yBase, hpx, flip);
      else if (fade >= .02) {
        const yArm = py(R.eyeZ + 3.8, pk); c.strokeStyle = rgb(lit(se.snow ? [86, 74, 64] : [98, 80, 62]), .9); c.lineWidth = 6; c.beginPath(); c.moveTo(x, yBase); c.lineTo(x, py(R.eyeZ + 4.6, pk)); c.stroke();
        c.lineWidth = 5; c.beginPath(); c.moveTo(x - 30, yArm); c.lineTo(x + 30, yArm); c.stroke(); c.fillStyle = rgb(lit([226, 224, 216]), .9); for (const dx of [-31, 0, 31]) c.fillRect(x + dx - 3, yArm - 8, 6, 8);
      }
      c.globalAlpha = 1;
    }
  }

   
  function paintTruss(g, w, h, rnd, R, col) {    
    const C = mkC(R), fl = w * .17, nx = [-.9, .9];
    g.fillStyle = rgb(C(col, 0, 0), 1); g.fillRect(0, 0, w, h);
    g.fillStyle = rgb(C(mix(col, [255, 240, 220], .3), .8, .8), 1); g.fillRect(0, 0, fl, h);
    g.fillStyle = rgb(C(mix(col, [30, 20, 20], .35), -.8, 0), 1); g.fillRect(w - fl, 0, fl, h);
    g.fillStyle = rgb(C(mix(col, [20, 16, 16], .38), 0, 0), 1); g.fillRect(fl, 0, w - fl * 2, h);    
    g.fillStyle = rgb(C(mix(col, [255, 240, 220], .22), .5, .6), .55); g.fillRect(fl, 0, Math.max(1, w * .03), h);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(fl - 1, 0, 1.5, h); g.fillRect(w - fl, 0, 1.5, h);
    const rv = Math.max(2, w * .045);    
    for (let y = h * .02; y < h; y += rv * 4.2) for (const x of [fl * .5, w - fl * .5]) { g.fillStyle = rgb(C(mix(col, [255, 240, 220], .4), x < w / 2 ? .6 : -.5, .6), 1); ell(g, x, y, rv * .55, rv * .55); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, x + rv * .15, y + rv * .2, rv * .5, rv * .45); g.fill(); }
    for (let i = 0; i < 9; i++) {    
      const x = rnd() * w, y = rnd() * h, l = h * (.05 + .22 * rnd());
      g.fillStyle = rgb(C([150, 80, 44], 0, 0), .16 + .22 * rnd()); g.fillRect(x, y, Math.max(1.5, w * (.04 + .06 * rnd())), l);
      if (rnd() < .5) { g.fillStyle = rgb(C([186, 196, 190], 0, .4), .12); g.fillRect(x, y, w * .2, h * .015); }
    }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  function paintRail(g, w, h, rnd, R, col) {    
    const C = mkC(R);
    g.fillStyle = rgb(C(col, 0, 0), 1); g.fillRect(0, 0, w, h);
    g.fillStyle = rgb(C(mix(col, [255, 245, 230], .35), .9, 1), 1); g.fillRect(0, 0, w * .3, h);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(w * .72, 0, w * .28, h);
    for (let i = 0; i < 3; i++) { g.fillStyle = rgb(C([150, 80, 44], 0, 0), .3); g.fillRect(w * (.1 + .5 * rnd()), h * rnd(), w * .12, h * (.1 + .3 * rnd())); }
  }
  const TRUSS_COLS = [[150, 66, 48], [104, 126, 112], [92, 98, 104]];
  function bridge(R) {
    if (R.flag !== 'b') return false;
    const { c, W, H, f, fwd, lite } = R, dM = R.d * 1000, key = R.spanKey != null ? R.spanKey : Math.floor(R.d / 1.2);
    const truss = hash(key, 33) < .55, ci = (hash(key, 34) * 3) | 0, col = TRUSS_COLS[ci], lit = R.lit;
    if (truss) {
      const dm = 3.4, Lp = 6.0, pm = f / dm, mw = .3 * pm, lean = Lp / 7.6 * .95;
      const a = (W / 2 + 200) * dm / f, mHalf = mw / 2;
      const sp_ = lite ? null : spr(R, 'truss', ci, H, mw / H, (g, w, h, rnd) => paintTruss(g, w, h, rnd, R, col), R.lightKey);
      const node = k => W / 2 + fwd * f * (k * Lp - dM) / dm;
      for (let k = Math.floor((dM - a) / Lp); k <= Math.ceil((dM + a) / Lp); k++) {
        const x = node(k), xm = node(k + .5 + (k % 2 ? -1 : 1) * .02);
        if (sp_) {
          c.drawImage(sp_, x - mHalf, 0, mw, H);    
          const dir = (k % 2 ? 1 : -1) * fwd, ang = Math.atan(lean) * dir;
          c.save(); c.translate(xm, H / 2); c.rotate(ang); c.drawImage(sp_, -mHalf * .85, -H * .9, mw * .85, H * 1.8); c.restore();    
        } else { c.fillStyle = rgb(lit(col, 0), 1); c.fillRect(x - mHalf, 0, mw, H); c.save(); c.translate(xm, H / 2); c.rotate(Math.atan(lean) * (k % 2 ? 1 : -1) * fwd); c.fillRect(-mHalf * .8, -H * .9, mw * .8, H * 1.8); c.restore(); }
      }
    } else {    
      const dm = 3.6, pm = f / dm, yTop = H * .88, sp = 1.5, [lo, hi] = [dM - (W / 2 + 80) * dm / f, dM + (W / 2 + 80) * dm / f];
      const pw = .09 * pm, sp_ = lite ? null : spr(R, 'rail', ci, H * .2, pw / (H * .2), (g, w, h, rnd) => paintRail(g, w, h, rnd, R, col), R.lightKey);
      c.fillStyle = rgb(lit(mix(col, [20, 20, 24], .15)), 1); c.fillRect(0, yTop, W, 4); c.fillStyle = rgb(lit(mix(col, [255, 245, 230], .35), .6), .9); c.fillRect(0, yTop, W, 1.5);
      c.fillStyle = rgb(lit(mix(col, [20, 20, 24], .2)), 1); c.fillRect(0, yTop + H * .06, W, 3);
      for (let i = Math.floor(lo / sp); i <= Math.ceil(hi / sp); i++) {
        const x = W / 2 + fwd * f * (i * sp - dM) / dm;
        if (sp_) c.drawImage(sp_, x - pw / 2, yTop, pw, H - yTop + 1); else { c.fillStyle = rgb(lit(col), 1); c.fillRect(x - pw / 2, yTop, pw, H - yTop + 1); }
      }
      if (R.se.snow) { c.fillStyle = rgb(lit([240, 244, 250], 1), .95); c.fillRect(0, yTop - 2, W, 3); }
    }
    return true;
  }

   
  const SPAN = 10.5, TPM = 88;
  function paintWall(g, w, h, rnd, lamp) {    
    const base = lamp ? [132, 98, 58] : [100, 102, 100];
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, rgb(mix(base, [10, 10, 12], .78))); gr.addColorStop(.1, rgb(mix(base, [10, 10, 12], .52))); gr.addColorStop(.5, rgb(mix(base, [10, 10, 12], .36))); gr.addColorStop(.82, rgb(mix(base, [10, 10, 12], .6))); gr.addColorStop(1, rgb(mix(base, [10, 10, 12], .8)));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * 3; i++) { const l = rnd(); g.fillStyle = l < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.14)'; g.fillRect(rnd() * w, rnd() * h, 1 + (rnd() < .2 ? 1 : 0), 1); }    
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, rnd() * w, h * (.12 + .6 * rnd()), 1.4, 1); g.fill(); }    
    for (const x of [.28, .72]) for (const y of [.22, .62]) { g.fillStyle = 'rgba(0,0,0,.4)'; ell(g, w * x, h * y, 2.2, 2.2); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; ell(g, w * x - .6, h * y - .7, 1.2, 1); g.fill(); }    
    for (let i = 0; i < 5; i++) {    
      const x = w * (.08 + .84 * rnd()), y0 = h * (.1 + .25 * rnd()), l = h * (.2 + .45 * rnd());
      const sg = g.createLinearGradient(0, y0, 0, y0 + l); sg.addColorStop(0, 'rgba(8,12,16,0)'); sg.addColorStop(.25, `rgba(8,12,16,${.22 + .22 * rnd()})`); sg.addColorStop(1, 'rgba(8,12,16,0)');
      g.fillStyle = sg; g.fillRect(x, y0, 1.5 + 4 * rnd(), l);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 2, y0 + l * .2, 1, l * .5);
      if (rnd() < .6) { g.fillStyle = 'rgba(220,226,214,.2)'; ell(g, x + 1, y0 + l * .9, 3, 2); g.fill(); }
    }
    for (let i = 0; i < 2; i++) { const x = w * (.1 + .8 * rnd()), y = h * (.28 + .3 * rnd()); g.fillStyle = 'rgba(150,84,44,.2)'; g.fillRect(x, y, 2, h * (.1 + .2 * rnd())); }    
    for (let i = 0; i < 2; i++) { g.fillStyle = 'rgba(210,214,200,.1)'; ell(g, w * rnd(), h * (.45 + .3 * rnd()), w * .12, h * .04, rnd()); g.fill(); }    
    const ceil = g.createLinearGradient(0, 0, 0, h * .14); ceil.addColorStop(0, 'rgba(0,0,0,.45)'); ceil.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ceil; g.fillRect(0, 0, w, h * .14);    
     
    const cy = h * .31;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, cy + h * .02, w, h * .012);
    for (const [dy, th, cc] of [[0, 3.4, '#15161a'], [4.4, 3.4, '#1a1b20'], [9, 3.4, '#101114']]) { g.fillStyle = cc; g.fillRect(0, cy + dy, w, th); g.fillStyle = 'rgba(190,200,210,.22)'; g.fillRect(0, cy + dy, w, 1); }
    for (const x of [.3, .8]) { g.fillStyle = '#2a2d32'; g.fillRect(w * x, cy - 3, 3, 20); g.fillStyle = 'rgba(190,200,210,.25)'; g.fillRect(w * x, cy - 3, 1, 20); g.fillRect(w * x, cy + 15, 12, 2); }
     
    const wy = h * .82; g.fillStyle = 'rgba(150,150,140,.22)'; g.fillRect(0, wy, w, h * .035); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, wy + h * .035, w, h * .02);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, h * .9, w, h * .1);
    for (let x = 0; x < w; x += w / 5) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, h * .9, 2, h * .1); }    
     
    const lg = g.createLinearGradient(0, 0, w, 0), tint = lamp ? '255,170,80' : '236,246,236';
    lg.addColorStop(0, 'rgba(0,0,0,.55)'); lg.addColorStop(.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    const rg = g.createRadialGradient(w / 2, -h * .03, 0, w / 2, -h * .03, h * .62); rg.addColorStop(0, `rgba(${tint},.62)`); rg.addColorStop(.18, `rgba(${tint},.3)`); rg.addColorStop(1, `rgba(${tint},0)`);
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = rg; g.fillRect(0, 0, w, h); g.restore();
     
    g.fillStyle = lamp ? 'rgba(255,196,120,.95)' : 'rgba(250,255,246,.95)';
    if (lamp) { ell(g, w / 2, 0, w * .13, h * .028); g.fill(); g.fillStyle = 'rgba(255,214,150,.9)'; ell(g, w / 2, 0, w * .07, h * .014); g.fill(); }
    else { g.fillRect(w * .26, 0, w * .48, h * .02); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(w * .32, 0, w * .36, h * .01); }
     
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, 1.5, h); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(1.5, 0, 1.5, h);
  }
  function paintPortal(g, w, h, rnd, col) {
    const gr = g.createLinearGradient(w, 0, 0, 0); gr.addColorStop(0, `rgba(${col},.95)`); gr.addColorStop(.35, `rgba(${col},.45)`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const vg = g.createLinearGradient(0, 0, 0, h); vg.addColorStop(0, 'rgba(0,0,0,.5)'); vg.addColorStop(.3, 'rgba(0,0,0,0)'); vg.addColorStop(.85, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = vg; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }
  function tunnel(R, a) {
    const { c, W, H, fwd, lite } = R, dM = R.d * 1000;
    a = clamp(a == null ? 1 : a, 0, 1); if (a <= .02) return;
    const pm = W / TPM, spanPx = SPAN * pm, key = R.spanKey != null ? R.spanKey : Math.floor(R.d / 2.5), lamp = hash(key, 58) < .4 ? 1 : 0;
    if (lite) {
      c.fillStyle = `rgba(9,12,17,${a})`; c.fillRect(0, 0, W, H);
      if (a < .5) return;
      const sp = 14 * pm;
      for (let m = Math.floor(dM / 14) - 4; m <= Math.floor(dM / 14) + 5; m++) { const x = W / 2 + fwd * (m * 14 - dM) * pm; c.fillStyle = lamp ? `rgba(255,190,110,${.1 * a})` : `rgba(240,246,236,${.1 * a})`; c.fillRect(x - sp * .3, 0, sp * .6, H * .5); c.fillStyle = `rgba(255,240,200,${.4 * a})`; c.fillRect(x - sp * .12, 0, sp * .24, 3); }
      return;
    }
    c.save(); c.globalAlpha = a;
    const m0 = Math.floor(dM / SPAN);
    const n = Math.ceil(W / spanPx) + 3;
    let ok = true;
    for (let m = m0 - (n >> 1) - 1; m <= m0 + (n >> 1) + 1; m++) {
      const x0 = W / 2 + fwd * (m * SPAN - dM) * pm, left = fwd > 0 ? x0 : x0 - spanPx, vr = ((hash(m, 41) * 8) | 0);
      const sp_ = spr(R, 'tunw', lamp * 8 + vr, H, spanPx / H, (g, w, h, rnd) => paintWall(g, w, h, rnd, lamp), 'tun');
      if (sp_) c.drawImage(sp_, Math.round(left), 0, Math.ceil(spanPx) + 1, H);
      else { ok = false; c.fillStyle = 'rgb(40,42,44)'; c.fillRect(Math.round(left), 0, Math.ceil(spanPx) + 1, H); }
    }
     
    for (let m = Math.floor(dM / 50) - 6; m <= Math.floor(dM / 50) + 7; m++) {
      const x = W / 2 + fwd * (m * 50 + 5 - dM) * pm, w = 4.5 * pm; if (x < -w || x > W + w) continue;
      c.fillStyle = 'rgba(2,3,6,.78)'; c.beginPath(); c.moveTo(x - w / 2, H * .83); c.lineTo(x - w / 2, H * .3); c.quadraticCurveTo(x, H * .2, x + w / 2, H * .3); c.lineTo(x + w / 2, H * .83); c.closePath(); c.fill();
      c.fillStyle = 'rgba(190,196,200,.2)'; c.fillRect(x - w / 2 - 2, H * .3, 2, H * .53); c.fillRect(x + w / 2, H * .3, 2, H * .53);
      c.fillStyle = 'rgba(200,170,40,.55)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x - w / 2, H * .8 + k * 4); c.lineTo(x + w / 2, H * .8 + k * 4 - 6); c.lineTo(x + w / 2, H * .8 + k * 4 - 2); c.lineTo(x - w / 2, H * .8 + k * 4 + 2); c.fill(); }
      const gx = x + w / 2 + 7 * pm * .25; c.fillStyle = 'rgba(40,200,110,.9)'; c.fillRect(gx, H * .5, 11, 15); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(gx + 4, H * .5 + 3, 3, 3); c.fillRect(gx + 3, H * .5 + 7, 6, 2); c.fillStyle = 'rgba(40,200,110,.14)'; ell(c, gx + 5, H * .5 + 7, 24, 22); c.fill();
    }
    for (let m = Math.floor(dM / 100) - 3; m <= Math.floor(dM / 100) + 4; m++) {
      const x = W / 2 + fwd * (m * 100 + 33 - dM) * pm; if (x < -30 || x > W + 30) continue;
      c.fillStyle = 'rgba(214,216,200,.8)'; c.fillRect(x - 7, H * .5, 14, 12); c.fillStyle = 'rgba(40,44,52,.75)'; c.fillRect(x - 7, H * .5, 14, 1.5); c.fillRect(x - 7, H * .5 + 10.5, 14, 1.5);
      c.fillStyle = 'rgba(30,34,44,.6)'; c.fillRect(x - 4, H * .5 + 4, 8, 1.5); c.fillRect(x - 4, H * .5 + 7, 5, 1.5);
    }
    c.restore();
     
    const ahead = R.ahead != null ? R.ahead : fwd, day = R.day;
    const dayQ = Math.round(day * 4), colTxt = day > .5 ? '196,220,240' : day > .2 ? '230,176,130' : '96,112,160';
    for (const [dk, side, kk] of [[R.exitKm, ahead, 1], [R.enterKm, -ahead, .45]]) {
      if (dk == null || dk > .3) continue;
      const e = Math.pow(1 - clamp(dk / .3, 0, 1), 1.4) * kk * a, sp_ = spr(R, 'portal', dayQ, H, 1.4, (g, w, h, rnd) => paintPortal(g, w, h, rnd, colTxt), 'por' + dayQ);
      if (e < .02 || !sp_) continue;
      const w = W * (.2 + .5 * e);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, e * (.5 + .5 * day + .2));
      if (side > 0) c.drawImage(sp_, W - w, 0, w, H); else { c.translate(w, 0); c.scale(-1, 1); c.drawImage(sp_, 0, 0, w, H); }
      c.restore();
    }
  }

   
  function mouth(R, x, right, snow) {
    const { c, W, H, lit } = R, s = right ? -1 : 1, w = H * .34, L = k => rgb(lit(k, .1)); c.save();
    c.fillStyle = L([150, 150, 146]); c.fillRect(Math.min(x, x + s * w), 0, w, H);
    c.fillStyle = L([126, 126, 122]); const bh = H * .11; for (let r = 0; r * bh < H; r++) { c.fillRect(Math.min(x, x + s * w), r * bh, w, 1.5); for (let q = 0; q < 3; q++) c.fillRect(x + s * w * ((q + (r & 1 ? .5 : 0)) / 2.6 + .06), r * bh, 1.5, bh); }
    c.fillStyle = L([176, 176, 170]); c.fillRect(Math.min(x, x + s * w * .16), 0, w * .16, H); c.fillStyle = 'rgba(14,16,20,.55)'; c.fillRect(Math.min(x, x + s * w * .04), 0, w * .04, H);
    const gr = c.createLinearGradient(x + s * w, 0, x + s * w * 1.5, 0); gr.addColorStop(0, 'rgba(20,28,34,.34)'); gr.addColorStop(1, 'rgba(20,28,34,0)'); c.fillStyle = gr; c.fillRect(Math.min(x + s * w, x + s * w * 1.5), 0, w * .5, H);
    if (snow) { c.fillStyle = L([240, 244, 250]); c.beginPath(); c.moveTo(x + s * w * .16, H); c.lineTo(x + s * w * .3, H * .86); c.quadraticCurveTo(x + s * w * .8, H * .74, x + s * w * 1.35, H); c.closePath(); c.fill(); }
    c.restore();
  }

   
  function paintGlassRefl(g, w, h, rnd) {    
    for (let row = 0; row < 1; row++) {    
      const y = h * .24, n = 3, sp = w / n;
      for (let i = 0; i < n; i++) {
        const x = sp * (i + .5), rx = sp * .85, ry = h * .1;
        const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, 'rgba(236,246,228,.1)'); gr.addColorStop(.5, 'rgba(236,246,228,.045)'); gr.addColorStop(1, 'rgba(236,246,228,0)');
        g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = gr; g.fillRect(x - rx, y - rx, rx * 2, rx * 2); g.restore();
      }
    }
  }
  function paintEdge(g, w, h, top) {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (top) { gr.addColorStop(0, 'rgba(0,0,0,.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); } else { gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.2)'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  function glass(R) {
    const { c, W, H, lite } = R, night = R.night != null ? R.night : 1 - R.day;
    const refl = Math.max(night > .3 ? (night - .3) / .7 * .9 : 0, R.flag === 't' ? .45 : 0);
    if (refl > .02 && !lite) {
      const hh = Math.round(H * .3), sp_ = spr(R, 'glrefl', 0, hh, W / hh, (g, w, h, rnd) => paintGlassRefl(g, w, h, rnd), 'gl');
      if (sp_) { c.globalAlpha = Math.min(1, .5 * refl + .1); c.drawImage(sp_, 0, 0, W, hh); c.globalAlpha = 1; }
    }
     
    const th = Math.max(8, Math.round(H * .12)), bh = Math.max(8, Math.round(H * .1));
    const st = spr(R, 'gledge', 0, th, 4, (g, w, h) => paintEdge(g, w, h, true), 'ge'), sb = spr(R, 'gledge', 1, bh, 4, (g, w, h) => paintEdge(g, w, h, false), 'ge');
    if (st && sb) { c.drawImage(st, 0, 0, W, th); c.drawImage(sb, 0, H - bh, W, bh); }
    else { c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(0, 0, W, 6); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(0, H - 6, W, 6); }
  }

  P.rail = { verge, poles, bridge, tunnel, mouth, glass };
})();
