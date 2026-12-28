

(() => {
  'use strict';
  const P = window.RailSceneryParts, { mix, rgb, hash, clamp, sunlit, sunX } = P.u;
  const ROOFS = [[178, 70, 60], [62, 100, 150], [70, 120, 96], [120, 112, 108], [150, 84, 60], [90, 96, 110]];    
  const MB = .9;    
  const SNOW = [248, 250, 253], SNOW_SH = [186, 202, 228];

   
  const airStep = km => clamp(Math.round(Math.log2(Math.max(.05, km) / .05) * 1.5), 0, 12);
  const airKm = q => .05 * Math.pow(2, q / 1.5);

   
  function groundShadow(c, th, env, s, px, hm, wm, minPx) {
    const L = env.L || {}, se = env.se;
    if (env.lite || env.night > .2 || !L.sun || L.sun.alt <= .03 || hm * s < minPx) return;
    const da = L.sun.da, ca = Math.cos(da), back = ca < 0, y = th.y;
    const len = hm * (back ? Math.min(.35, 1 / Math.tan(L.sun.alt)) : Math.min(5, 1 / Math.tan(L.sun.alt)));
    const dx = -Math.sin(da) * len * s, dy = Math.abs(ca) * len * s * 3 / (th.dk * 1000), bw = wm * s * .12, tw = wm * s * .38, e = Math.max(.8, wm * s * .06) + Math.abs(dy) * .15;
    c.fillStyle = se.snow ? `rgba(84,104,160,${.34 * env.day})` : `rgba(18,32,22,${.24 * env.day})`;
    c.beginPath(); c.moveTo(px - bw, y); c.lineTo(px + bw, y); c.lineTo(px + dx + tw, y + dy + e); c.lineTo(px + dx - tw, y + dy + e * .3); c.closePath(); c.fill();
  }
   
  function blit(c, sp, x, y, dw, dh, mb, flip) {
    c.drawImage(flip ? P.flipped(sp) : sp, x - dw / 2, y + mb - dh, dw, dh);    
  }

   
   
  function kit(g, env, ppm, kmq, dim) {
    const { se, lit, air } = env, L = env.L || {}, km = airKm(kmq);
    if (dim) { const lit0 = lit; env = Object.assign({}, env, { lit: (col, keep) => mix(lit0(col, keep), [8, 12, 24], dim) }); }    
    const lit1 = env.lit;
    const sx = sunX(L), cs = L.sun && L.sun.alt > 0 ? Math.cos(L.sun.da) : 0;
    const k = {
      g, ppm, se, sx, cs, L, env,
      front: clamp(-cs, -1, 1) * .7,    
      SH: (col, f = 0, keep = 0) => air(lit1(sunlit(col, L, f), keep), km),
      LT: (col, keep = 0) => air(lit1(col, keep), km),
      sky: air(lit(mix([150, 170, 205], [180, 200, 226], .5), .3), km),
      lw: px => px / ppm,
      poly(pts, fill) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); },
      R(x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); },
      line(x0, y0, x1, y1, col, wpx) { g.strokeStyle = col; g.lineWidth = Math.max(wpx, .8) / ppm; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); },
    };
    return k;
  }
  const dark = (col, t) => mix(col, [20, 24, 40], t), light = (col, t) => mix(col, [255, 252, 244], t);
  const wob = (r, a) => (r() - .5) * 2 * a;

   
  function siding(k, clip, x0, y0, x1, y1, col, face, sp, vertical) {
    const { g, ppm } = k, base = k.SH(col, face, .2);
    g.save(); g.beginPath(); clip(); g.clip();
    g.fillStyle = rgb(base); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, rgb(light(base, .12), .1)); gr.addColorStop(1, rgb(dark(base, .12), .2)); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (sp * ppm >= 2.4) {
      const lw = Math.max(1, sp * ppm * .09) / ppm, ln = rgb(dark(base, .34), .3), hl = rgb(light(base, .5), .22);
      g.lineWidth = lw;
      if (vertical) { for (let x = x0 + sp; x < x1; x += sp) { g.strokeStyle = ln; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); g.strokeStyle = hl; g.beginPath(); g.moveTo(x + lw, y0); g.lineTo(x + lw, y1); g.stroke(); } }
      else { for (let y = y0 + sp; y < y1; y += sp) { g.strokeStyle = ln; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.strokeStyle = hl; g.beginPath(); g.moveTo(x0, y + lw); g.lineTo(x1, y + lw); g.stroke(); } }
    }
    g.restore();
  }

   
  function windowAt(k, D, cx, top, ww, wh, state, frameCol, rnd) {
    const { g, ppm } = k, x0 = cx - ww / 2, fr = Math.max(.07, 2 / ppm), face = k.front;
    const fc = k.SH(frameCol, face, .3);
    k.R(x0 - fr * 1.2, top - fr * 1.2, ww + fr * 2.4, wh + fr * 2.4, rgb(fc));
     
    const night = D.lit && state > 0;
    let top0 = k.LT(mix([54, 70, 92], k.sky, .5)), bot0 = k.LT(mix([40, 52, 70], k.sky, .3));
    const gl = g.createLinearGradient(x0, top, x0 + ww * .6, top + wh); gl.addColorStop(0, rgb(top0)); gl.addColorStop(1, rgb(bot0));
    g.fillStyle = gl; g.fillRect(x0, top, ww, wh);
    if (night) {
      const cols = { 1: [255, 208, 120], 2: [236, 244, 255], 3: [238, 196, 142] }[state], a = D.ni * (state === 3 ? .78 : 1);
      const glow = g.createLinearGradient(x0, top, x0, top + wh); glow.addColorStop(0, rgb(mix(cols, [255, 255, 240], .25), a)); glow.addColorStop(1, rgb(cols, a * .9)); g.fillStyle = glow; g.fillRect(x0, top, ww, wh);
      if (state === 3) { g.fillStyle = rgb([196, 150, 112], a * .35); g.fillRect(x0, top, ww * .24, wh); g.fillRect(x0 + ww * .76, top, ww * .24, wh); }
      else if (rnd() < .45) { g.fillStyle = rgb([40, 34, 30], a * .18); g.fillRect(x0 + ww * (.2 + rnd() * .5), top + wh * .55, ww * .22, wh * .45); }    
    } else if (D.day > .25) {    
      g.fillStyle = rgb(light(k.sky, .5), .22 * D.day); g.beginPath(); g.moveTo(x0 + ww * .1, top + wh); g.lineTo(x0 + ww * .55, top); g.lineTo(x0 + ww * .85, top); g.lineTo(x0 + ww * .4, top + wh); g.closePath(); g.fill();
      g.fillStyle = rgb(light(k.sky, .6), .12 * D.day); g.fillRect(x0, top, ww, wh * .3);
    }
     
    const mw = Math.max(.04, 1.4 / ppm);
    k.R(cx - mw / 2, top, mw, wh, rgb(fc)); k.R(x0, top + wh * .26, ww, mw, rgb(fc));
     
    g.fillStyle = 'rgba(10,16,30,.2)'; g.fillRect(x0, top, ww, wh * .08);
    k.R(x0 - fr * 1.8, top + wh + fr * .9, ww + fr * 3.6, fr * 1.3, rgb(k.SH(light(frameCol, .1), face, .3)));
    g.fillStyle = 'rgba(10,16,30,.16)'; g.fillRect(x0 - fr * 1.2, top + wh + fr * 2.2, ww + fr * 2.4, fr * 1.1);
  }
   
  function windowGlow(k, D, cx, top, ww, wh, state) {
    if (!D.lit || !state) return;
    const { g } = k, cols = { 1: [255, 200, 120], 2: [226, 236, 255], 3: [238, 190, 136] }[state], r = Math.max(ww, wh) * 1.5, cy = top + wh / 2;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, rgb(cols, .26 * D.ni)); gr.addColorStop(1, rgb(cols, 0)); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

   
  function snowMound(k, x, w, h, rnd, base) {
    const { g } = k, sh = k.SH(SNOW_SH, -1, 1), wh = k.SH(SNOW, .5, 1), sl = k.sx >= 0 ? 1 : -1;
    g.fillStyle = rgb(sh); g.beginPath(); g.moveTo(x, base); g.bezierCurveTo(x + w * .12, base - h * 1.0, x + w * .5, base - h * 1.25, x + w * .62, base - h * .85); g.bezierCurveTo(x + w * .8, base - h * .5, x + w * .92, base - h * .3, x + w, base); g.closePath(); g.fill();
    g.fillStyle = rgb(wh); g.beginPath(); g.moveTo(x + w * .02 * (1 + sl), base - h * .06); g.bezierCurveTo(x + w * .12, base - h * .98, x + w * .5, base - h * 1.22, x + w * .6, base - h * .86); g.bezierCurveTo(x + w * .66, base - h * .55, x + w * .5, base - h * .3, x + w * .3 + w * .1 * sl, base - h * .12); g.bezierCurveTo(x + w * .15, base - h * .08, x + w * .08, base - h * .04, x + w * .02, base - h * .06); g.closePath(); g.fill();
    g.fillStyle = rgb(light(wh, .5), .55); g.beginPath(); g.ellipse(x + w * .38, base - h * .92, w * .12, h * .1, -.2, 0, 6.3); g.fill();
  }

   
  function snowTex(k, rnd, x0, x1, y0, y1) {
    const { g } = k, gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, rgb(k.SH(SNOW, .6, 1), .0)); gr.addColorStop(.6, rgb(k.SH(SNOW_SH, -.3, 1), .16)); gr.addColorStop(1, rgb(k.SH(SNOW_SH, -.8, 1), .42));
    g.fillStyle = gr; g.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
    const n = Math.max(3, Math.round((x1 - x0) / 2.4));
    for (let i = 0; i < n; i++) {
      const cx = x0 + (x1 - x0) * rnd(), cy = y0 + (y1 - y0) * (.15 + rnd() * .65), rx = 1.1 + rnd() * 2.2, ry = .3 + rnd() * .4;
      g.fillStyle = rgb(k.SH(SNOW, .7, 1), .3); g.beginPath(); g.ellipse(cx, cy, rx, ry, wob(rnd, .08), 0, 6.3); g.fill();
      g.fillStyle = rgb(k.SH(SNOW_SH, -.6, 1), .12); g.beginPath(); g.ellipse(cx + rx * .15, cy + ry * 1.25, rx * .9, ry * .7, 0, 0, 6.3); g.fill();
    }
  }

   
   
   
  function roofSnow(k, rnd, o) {
    const { g, ppm } = k, { x0, x1, ye, xa, ya, xb, yb, seed } = o, W = x1 - x0, H = ye - Math.min(ya, yb), th = Math.min(.32, H * .16);
    const top = x => x < xa ? ye + (ya - ye) * (x - x0) / Math.max(.01, xa - x0) : x > xb ? yb + (ye - yb) * (x - xb) / Math.max(.01, x1 - xb) : ya + (yb - ya) * (x - xa) / (xb - xa);
    const n = Math.max(4, Math.round(W / 1.5)), big = 1 + Math.floor(hash(seed * 10 | 0, 91) * (n - 2)), slip = [];    
    for (let i = 0; i < n; i++) { const r = hash(i + (seed * 100 | 0), 92); slip.push(i === big ? .4 + .14 * r : r < .42 ? 0 : .06 + .2 * (r - .42)); }
    const sl = x => { const u = clamp((x - x0) / W * n - .5, 0, n - 1), a = Math.floor(u), q = clamp((u - a - .5) * 3.2 + .5, 0, 1), t = q * q * (3 - 2 * q); return slip[a] * (1 - t) + slip[Math.min(n - 1, a + 1)] * t; };
    const low = x => { const v = sl(x); return Math.max(top(x), ye - v * H + (v < .03 ? .1 : 0) + .05 * Math.sin(x * 2.7 + seed)); };
    const up = x => top(x) - th * (.75 + .25 * Math.sin(x * .9 + seed)) * clamp(Math.min(x - x0, x1 - x) / .5 + .35, 0, 1);
    const N = Math.max(12, Math.ceil(W / .14)), X = i => x0 + W * i / N;
    const band = (a, b) => { g.beginPath(); g.moveTo(X(0), a(X(0))); for (let i = 1; i <= N; i++) g.lineTo(X(i), a(X(i))); for (let i = N; i >= 0; i--) g.lineTo(X(i), b(X(i))); g.closePath(); };
    const cut = Math.max(.1, 1.6 / ppm), sh = c => k.SH(c, 0, 1);
    g.fillStyle = 'rgba(16,24,52,.28)'; band(x => low(x), x => Math.min(ye + .12, low(x) + cut * 2.6)); g.fill();    
    g.fillStyle = rgb(sh([160, 180, 216])); band(x => low(x) - cut, x => low(x) + cut * .9); g.fill();    
    const gr = g.createLinearGradient(0, Math.min(ya, yb) - th, 0, ye); gr.addColorStop(0, rgb(sh([250, 251, 254]))); gr.addColorStop(.35, rgb(sh([236, 241, 250]))); gr.addColorStop(1, rgb(sh([204, 217, 238])));
    band(up, low); g.fillStyle = gr; g.fill(); g.save(); g.clip();
    for (let i = 0; i < Math.round(W * .9); i++) {    
      const cx = x0 + W * rnd(), y0 = top(cx), cy = y0 + (ye - y0) * (.12 + .75 * rnd()), rx = .5 + 1.3 * rnd(), ry = H * (.03 + .05 * rnd());
      g.fillStyle = rgb(sh([170, 190, 226]), .3); g.beginPath(); g.ellipse(cx, cy, rx, ry, wob(rnd, .12), 0, 6.3); g.fill();
      g.fillStyle = rgb(sh([252, 253, 255]), .55); g.beginPath(); g.ellipse(cx - rx * .1, cy - ry * .75, rx * .92, ry * .8, 0, 0, 6.3); g.fill();
    }
    g.strokeStyle = rgb(sh([150, 172, 212]), .38); g.lineWidth = Math.max(.05, 1.1 / ppm); g.beginPath();    
    for (let i = 0; i < W * 1.1; i++) { const x = x0 + W * rnd(), l = H * (.08 + .2 * rnd()), y = low(x) - .04; g.moveTo(x, y); g.lineTo(x + ((xa + xb) / 2 - x) * l / H * .3, y - l); }
    { const c0 = x0 + W * (big + .5) / n, w1 = W / n; g.moveTo(c0 - w1 * .8, low(c0) - H * .12); g.quadraticCurveTo(c0, low(c0) - H * .22, c0 + w1 * .8, low(c0) - H * .1); } g.stroke();
    const sg = k.sx >= 0 ? g.createLinearGradient(x1, 0, x0, 0) : g.createLinearGradient(x0, 0, x1, 0); sg.addColorStop(.45, rgb(sh([140, 164, 210]), 0)); sg.addColorStop(1, rgb(sh([140, 164, 210]), .34)); g.fillStyle = sg; g.fillRect(x0, Math.min(ya, yb) - 1, W, H + 1.5);    
    if (o.chim) { const [cx, cy] = o.chim; g.fillStyle = rgb(sh([146, 168, 208]), .75); g.beginPath(); g.ellipse(cx, cy + .12, .85, .42, 0, 0, 6.3); g.fill(); g.fillStyle = rgb(k.SH(o.col, -.2)); g.beginPath(); g.ellipse(cx, cy + .2, .52, .24, 0, 0, 6.3); g.fill(); }    
    g.restore();
    for (let i = 0; i < n; i++) if (slip[i] < .03) icicles(k, x0 + W * (i + .12) / n, x0 + W * (i + .88) / n, ye + .12, rnd, o.ice);
  }

   
  function icicles(k, x0, x1, y, rnd, longest) {
    const { g, ppm } = k, n = Math.max(3, Math.round((x1 - x0) / .34)), col = k.SH([226, 238, 250], 0, 1);
    g.fillStyle = rgb(col, .92);
    for (let i = 0; i < n; i++) {
      if (rnd() < .22) continue;
      const ix = x0 + (x1 - x0) * (i + .5 + wob(rnd, .25)) / n, il = longest * (.25 + .75 * rnd()), iw = Math.max(.035, .7 / ppm) * (.7 + rnd() * .8);
      g.beginPath(); g.moveTo(ix - iw, y); g.lineTo(ix + iw, y); g.lineTo(ix + wob(rnd, .02), y + il); g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < n; i += 2) { const ix = x0 + (x1 - x0) * (i + .5) / n; g.fillRect(ix - .01, y, .02, longest * .25); }
  }

   
  function oilTank(k, xc, rnd, D) {
    const { g, se } = k, tw = 1.05, th = .66, legH = .38, y0 = -legH - th, body = k.SH([226, 224, 214], k.front * .6, .3);
    k.R(xc - tw * .42, -legH, .09, legH, rgb(k.SH([60, 62, 68], 0))); k.R(xc + tw * .34, -legH, .09, legH, rgb(k.SH([60, 62, 68], 0)));
    k.R(xc - tw * .5, -legH - .04, tw, .06, rgb(k.SH([88, 90, 96], 0)));
    g.fillStyle = rgb(body); g.beginPath(); g.moveTo(xc - tw / 2 + .08, y0); g.lineTo(xc + tw / 2 - .08, y0); g.quadraticCurveTo(xc + tw / 2, y0, xc + tw / 2, y0 + .1); g.lineTo(xc + tw / 2, y0 + th - .08); g.lineTo(xc - tw / 2, y0 + th - .08); g.lineTo(xc - tw / 2, y0 + .1); g.quadraticCurveTo(xc - tw / 2, y0, xc - tw / 2 + .08, y0); g.fill();
    g.fillStyle = rgb(dark(body, .22), .35); g.fillRect(xc - tw / 2, y0 + th * .7, tw, th * .3 - .08);
    k.R(xc - tw / 2 + .08, y0 + .12, tw - .16, .025, rgb(light(body, .6), .6));    
    k.R(xc - tw * .28, y0 - .05, .13, .06, rgb(k.SH([70, 74, 80], 0))); k.R(xc + tw * .02, y0 - .04, .09, .05, rgb(k.SH([196, 70, 56], 0)));    
    k.line(xc + tw * .38, y0 + th * .25, xc + tw * .38, y0 + th * .78, rgb(k.SH([120, 140, 150], 0), .8), 1);
    k.line(xc - tw * .35, y0 + th * .55, xc - tw * .75, y0 + th * .1, rgb(k.SH([60, 64, 70], 0)), 1);    
    if (se.snow) { g.fillStyle = rgb(k.SH(SNOW, .6, 1)); g.beginPath(); g.ellipse(xc, y0 - .02, tw * .52, .1, 0, Math.PI, 2 * Math.PI); g.fill(); }
  }
   
  function propane(k, xc) {
    const { g } = k, body = k.SH([164, 172, 166], k.front * .5, .2);
    for (let i = 0; i < 2; i++) {
      const x = xc + i * .42, r = .17;
      g.fillStyle = rgb(body); g.beginPath(); g.moveTo(x - r, 0); g.lineTo(x - r, -1.0); g.quadraticCurveTo(x, -1.22, x + r, -1.0); g.lineTo(x + r, 0); g.closePath(); g.fill();
      g.fillStyle = rgb(dark(body, .22), .4); g.fillRect(x + r * .3, -1.0, r * .7, 1.0);
      k.R(x - r * .45, -1.22, r * .9, .1, rgb(k.SH([90, 92, 98], 0)));
    }
    k.line(xc - .2, -.75, xc + .62, -.75, rgb(k.SH([70, 72, 78], 0)), 1);
  }
   
  function shedBox(k, x0, wd, hg, rnd, D) {
    const { g, se } = k, col = k.SH(rnd() < .5 ? [214, 214, 204] : [160, 176, 160], k.front * .5, .2);
    k.R(x0, -hg, wd, hg - .1, rgb(col));
    k.R(x0 - .05, -.12, wd + .1, .12, rgb(k.SH([150, 150, 146], 0)));    
    g.fillStyle = rgb(dark(col, .18), .3); g.fillRect(x0 + wd * .5 - .015, -hg + .12, .03, hg - .3);
    k.R(x0 + wd * .42, -hg * .52, .05, .22, rgb(k.SH([80, 82, 88], 0))); k.R(x0 + wd * .55, -hg * .52, .05, .22, rgb(k.SH([80, 82, 88], 0)));
    g.strokeStyle = rgb(dark(col, .3), .45); g.lineWidth = Math.max(.02, 1 / k.ppm); g.strokeRect(x0 + .12, -hg + .18, wd - .24, hg - .42);
    const rc = se.snow ? SNOW : [112, 118, 124];
    g.fillStyle = rgb(k.SH(rc, 0, se.snow ? 1 : 0)); g.beginPath(); g.moveTo(x0 - .12, -hg); g.lineTo(x0 + wd * .1, -hg - .34); g.lineTo(x0 + wd * .9, -hg - .34); g.lineTo(x0 + wd + .12, -hg); g.closePath(); g.fill();
    if (se.snow) { g.fillStyle = rgb(k.SH(SNOW_SH, -1, 1), .55); g.fillRect(x0 - .1, -hg - .03, wd + .2, .06); }
  }

   
  function door(k, D, cx, rnd, w, h) {
    const { g } = k, col = rnd() < .5 ? [104, 76, 58] : [226, 226, 220], dc = k.SH(col, k.front * .5, .2);
    k.R(cx - w / 2 - .1, -h - .1, w + .2, h + .1, rgb(k.SH([238, 238, 232], k.front, .3)));
    k.R(cx - w / 2, -h, w, h, rgb(dc));
    g.fillStyle = rgb(dark(dc, .2), .25); g.fillRect(cx - w / 2 + .1, -h + .15, w - .2, h * .5);
    const lit = D.lit;
    g.fillStyle = lit ? rgb([255, 208, 130], .8 * D.ni) : rgb(k.LT([70, 88, 108]), .9); g.fillRect(cx + w * .1, -h * .86, w * .28, h * .4);
    k.R(cx - w * .34, -h * .5, .05, .2, rgb(k.SH([196, 190, 170], 0)));
  }
   
  function porchLamp(k, D, x, y) {
    if (!D.lit) return;
    const { g } = k, r = 1.3, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgb([255, 214, 140], .5 * D.ni)); gr.addColorStop(1, rgb([255, 214, 140], 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.fillStyle = rgb([255, 236, 190], D.ni); g.beginPath(); g.arc(x, y, .09, 0, 6.3); g.fill();
  }
   
  function porchBox(k, D, x0, pw, ph, wallBase, rnd) {
    const { g, se, ppm } = k, fr = Math.max(.05, 1.6 / ppm), frame = k.SH([208, 212, 216], k.front, .3);
     
    k.R(x0 - .12, -ph - .24, pw + .24, .2, rgb(k.SH(se.snow ? SNOW : [110, 116, 124], 0, se.snow ? 1 : 0)));
    if (se.snow) { g.fillStyle = rgb(k.SH(SNOW, .5, 1)); g.beginPath(); g.moveTo(x0 - .2, -ph - .2); g.quadraticCurveTo(x0 + pw * .5, -ph - .62, x0 + pw + .2, -ph - .2); g.closePath(); g.fill(); }
     
    const kick = .55, gy = -ph, gh = ph - kick;
    k.R(x0, gy, pw, ph, rgb(k.SH(mix(wallBase, [255, 255, 255], .25), k.front * .6, .2)));
    const gl = g.createLinearGradient(x0, gy, x0 + pw, gy + gh); gl.addColorStop(0, rgb(k.LT(mix([66, 84, 104], k.sky, .55)))); gl.addColorStop(1, rgb(k.LT(mix([46, 60, 80], k.sky, .3)))); g.fillStyle = gl; g.fillRect(x0 + fr, gy + fr, pw - fr * 2, gh - fr);
    if (D.lit) { g.fillStyle = rgb([255, 214, 140], .72 * D.ni); g.fillRect(x0 + fr, gy + fr, pw - fr * 2, gh - fr); g.fillStyle = rgb([255, 244, 214], .35 * D.ni); g.fillRect(x0 + pw * .3, gy + fr, pw * .28, gh - fr); }
    else if (D.day > .3) { g.fillStyle = rgb(light(k.sky, .5), .24 * D.day); g.beginPath(); g.moveTo(x0 + pw * .1, gy + gh); g.lineTo(x0 + pw * .5, gy + fr); g.lineTo(x0 + pw * .8, gy + fr); g.lineTo(x0 + pw * .4, gy + gh); g.closePath(); g.fill(); }
    k.R(x0 + pw * .5 - fr / 2, gy, fr, gh, rgb(frame)); k.R(x0, gy, pw, fr, rgb(frame)); k.R(x0, gy + gh - fr / 2, pw, fr, rgb(frame));
    k.R(x0, gy, fr, ph, rgb(frame)); k.R(x0 + pw - fr, gy, fr, ph, rgb(frame));
    k.R(x0 + pw * .5 + fr, gy + gh * .45, .04, .26, rgb(k.SH([90, 92, 96], 0)));
    g.fillStyle = 'rgba(8,14,26,.2)'; g.fillRect(x0, gy, pw, .16);
  }

   
   
   
  function paintHouse(g, w, h, rnd, D) {
    const env = D.env, se = env.se, kmq = D.kmq, Hm = D.Hm, ppm = h / Hm, Wm = D.Wm;
    g.setTransform(ppm, 0, 0, ppm, w / 2, h - MB * ppm);
    const k = kit(g, env, ppm, kmq), { SH, LT } = k;
    const wC = D.wC, hC = D.hC, hw = wC / 2, d = D.design, form = d < 4 ? 0 : d < 6 ? 1 : 2;
    const old = d === 1 || d === 5 || d === 7, rise = .38 * wC;
    const stories = hC > 5.5 ? 2 : 1, fh = .6;    
    const wallBase = D.wall, roofBase = D.roof;
    const wallCol = d === 1 ? mix(mix(wallBase, [150, 128, 104], .42), [120, 100, 80], .1) : d === 5 ? mix(wallBase, [160, 142, 120], .3) : d === 7 ? mix([150, 176, 200], wallBase, .22) : d === 4 ? mix(wallBase, [78, 84, 90], .62) : wallBase;
    const roofCol = old ? mix(roofBase, [140, 84, 62], .45) : roofBase;
    const f = k.front, es = .32 + .55 * (L0(env).low || 0);
     
    g.fillStyle = 'rgba(20,30,28,.28)'; g.beginPath(); g.ellipse(0, .06, hw + .6, .22, 0, 0, 6.3); g.fill();

     
    const rightSide = hw + .3;
    if (d === 2) {    
      const gx = hw - .2, gw = 3.9, gh = 2.55;
      k.R(gx, -gh, gw, gh, rgb(SH(mix(wallCol, [255, 255, 255], .12), f * .6, .2)));
      g.save(); g.beginPath(); g.rect(gx + .35, -gh + .25, gw - .7, gh - .25); g.clip();
      k.R(gx + .35, -gh + .25, gw - .7, gh, rgb(SH([196, 198, 196], f * .5, .2)));
      for (let y = -gh + .25; y < 0; y += .13) { g.fillStyle = 'rgba(40,46,56,.2)'; g.fillRect(gx + .35, y, gw - .7, .02); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(gx + .35, y + .03, gw - .7, .02); }
      g.restore();
      g.fillStyle = rgb(SH(se.snow ? SNOW : dark(roofCol, .2), 0, se.snow ? 1 : 0)); g.beginPath(); g.moveTo(gx - .25, -gh); g.lineTo(gx + .3, -gh - .85); g.lineTo(gx + gw - .1, -gh - .85); g.lineTo(gx + gw + .35, -gh); g.closePath(); g.fill();
      if (!se.snow) { for (let x = gx + .5; x < gx + gw; x += .5) k.line(x, -gh - .85, x - .06, -gh, rgb(dark(roofCol, .45), .35), 1); }
    } else if (d === 3 || d === 5 || (d === 0 && D.sub === 1) || d === 4) {
      shedBox(k, hw + .7 + rnd() * .5, 2.1, 2.05, rnd, D);
    }
    if (d === 3) {    
      const cx0 = -hw - 3.4, cw = 3.4, cy = 2.3;
      g.fillStyle = rgb(SH(se.snow ? SNOW : [150, 154, 160], 0, se.snow ? 1 : 0)); g.beginPath(); g.moveTo(cx0, -cy + .2); g.lineTo(cx0 + cw + .3, -cy - .55); g.lineTo(cx0 + cw + .3, -cy - .38); g.lineTo(cx0, -cy + .38); g.closePath(); g.fill();
      for (const px of [cx0 + .08, cx0 + cw * .5, cx0 + cw]) k.R(px, -cy + .15, .1, cy - .15, rgb(SH([196, 198, 200], f * .4, .2)));
    }

     
    const wallTop = -h0(D);
    const eaveY = -h0(D);
    const wallClip = () => { g.rect(-hw, eaveY, wC, h0(D) - 0); };
    const vertSide = d === 4;
    siding(k, wallClip, -hw, eaveY, hw, 0, wallCol, f * .6, old ? .24 : .19, vertSide);
    if (old) {    
      g.save(); g.beginPath(); wallClip(); g.clip();
      for (let i = 0; i < 26; i++) { g.fillStyle = rgb(rnd() < .5 ? [90, 76, 60] : [220, 214, 196], .05 + rnd() * .06); g.fillRect(-hw + rnd() * wC, eaveY + rnd() * (h0(D) - .6), .1 + rnd() * .5, .5 + rnd() * 1.4); }
      g.restore();
    }
     
    const fc = SH([156, 156, 150], f * .5, .2);
    k.R(-hw - .05, -fh, wC + .1, fh, rgb(fc)); k.R(-hw - .05, -fh, wC + .1, .035, rgb(light(fc, .4), .6));
    g.fillStyle = 'rgba(30,34,40,.25)'; g.fillRect(-hw - .05, -fh, wC + .1, .08);
    for (const vx of [-hw * .5 + wob(rnd, .5), hw * .45 + wob(rnd, .4)]) { k.R(vx - .3, -fh * .72, .6, .17, rgb(dark(fc, .45), .8)); for (let i = 0; i < 4; i++) k.R(vx - .3 + i * .15 + .03, -fh * .72, .02, .17, rgb(light(fc, .3), .5)); }    
     
    {
      const gr = g.createLinearGradient(0, eaveY, 0, eaveY + es + .7); gr.addColorStop(0, 'rgba(12,18,34,.3)'); gr.addColorStop(1, 'rgba(12,18,34,0)'); g.fillStyle = gr; g.fillRect(-hw, eaveY, wC, es + .7);
    }
     
    k.R(-hw, eaveY, .1, h0(D), rgb(SH(light(wallCol, .25), f, .2), .9)); k.R(hw - .1, eaveY, .1, h0(D), rgb(SH(dark(wallCol, .16), f, .2), .9));

     
    const fhgt = (h0(D) - fh) / stories, wins = [];
    const ww = stories === 2 ? 1.0 : 1.05, wh = Math.min(1.75, fhgt * .62);
    const floorY = n => -fh - fhgt * n;    
    const frameCol = old ? [150, 128, 104] : d === 4 ? [60, 64, 70] : [238, 238, 232];
    const porchOn = D.porch, doorX = -hw + 1.15, region0 = -hw + (porchOn ? 2.9 : 2.4), region1 = hw - .6;
    for (let n = 0; n < stories; n++) {
      const y1 = floorY(n), top = y1 - fhgt * .34 - wh;
      const x0 = n === 0 ? region0 : -hw + 1.0;
      const cnt = Math.max(1, Math.round((region1 - x0) / 2.1)), step = (region1 - x0) / cnt;
      for (let i = 0; i < cnt; i++) {
        let cx = x0 + step * (i + .5), wwi = ww, whi = wh, tp = top;
        if (d === 6 && n === 0 && i === 0) { wwi = 1.9; }    
        if (d === 4) { wwi = ww * 1.35; }
        if (d === 1) { wwi = ww * .78; whi = wh * .85; tp = top + wh * .12; }
        wins.push({ cx, top: tp, ww: wwi, wh: whi, n });
      }
    }
     
    if (!old && d !== 4 && wC * ppm > 60) { g.save(); g.beginPath(); wallClip(); g.clip(); g.fillStyle = "rgba(40,44,56,.10)"; for (let x = -hw + 1.82; x < hw; x += 1.82) g.fillRect(x, eaveY, .025, h0(D)); g.restore(); }
    g.save(); g.beginPath(); wallClip(); g.clip();
    for (const wi of wins) { const sg = g.createLinearGradient(0, wi.top + wi.wh, 0, wi.top + wi.wh + 1.1); sg.addColorStop(0, "rgba(50,54,64,.16)"); sg.addColorStop(1, "rgba(50,54,64,0)"); g.fillStyle = sg; g.fillRect(wi.cx - wi.ww * .42, wi.top + wi.wh, wi.ww * .84, 1.1); if (rnd() < .5) g.fillRect(wi.cx + wi.ww * (rnd() - .5) * .8, wi.top + wi.wh, .06, .5 + rnd() * .7); }
    g.restore();
     
    wins.forEach((wi, i) => { const r = rnd(); wi.state = !D.lit ? 0 : i === 0 ? 1 : r < .16 ? 0 : r < .5 ? 1 : r < .74 ? 2 : 3; });
    for (const wi of wins) windowGlow(k, D, wi.cx, wi.top, wi.ww, wi.wh, wi.state);
    for (const wi of wins) windowAt(k, D, wi.cx, wi.top, wi.ww, wi.wh, wi.state, frameCol, rnd);
    if (d === 7 && stories === 2) {    
      const by = floorY(1); k.R(-hw + 1.0, by - .06, wC - 2.0, .1, rgb(SH([170, 176, 180], f, .2)));
      g.strokeStyle = rgb(SH([96, 102, 108], 0), .9); g.lineWidth = Math.max(.02, 1 / ppm); g.beginPath(); g.moveTo(-hw + 1.0, by - 1.0); g.lineTo(hw - 1.0, by - 1.0); for (let x = -hw + 1.0; x <= hw - 1.0; x += .22) { g.moveTo(x, by - 1.0); g.lineTo(x, by - .06); } g.stroke();
    }
     
    { const ex = hw - 1.5 + wob(rnd, .3), ey = floorY(0) - fhgt * .3; k.R(ex - .13, ey - .13, .26, .26, rgb(SH([176, 180, 184], f, .2))); g.fillStyle = 'rgba(30,34,40,.5)'; g.beginPath(); g.arc(ex, ey, .09, 0, 6.3); g.fill(); k.R(ex - .1, ey - .015, .2, .03, rgb(SH([100, 104, 110], 0))); }
    if (D.sub === 1 && stories === 2) { const ax = -hw + 4.2, ay = floorY(1) - fhgt * .5; g.fillStyle = rgb(SH([232, 232, 228], f * .5, .3)); g.beginPath(); g.ellipse(ax, ay, .3, .36, -.5, 0, 6.3); g.fill(); k.line(ax, ay, ax + .26, ay + .12, rgb(SH([70, 72, 76], 0)), 1); }
     
    if (porchOn) {
      const pw = .2 * wC, px0 = -hw - pw * .7, ph = Math.min(.62 * h0(D), 2.7);
      porchBox(k, D, px0, pw, ph, wallBase, rnd);
      porchLamp(k, D, px0 + pw + .1, -ph + .1);
      k.R(px0 - .1, -.18, pw + .2, .18, rgb(SH([168, 168, 162], f, .3)));    
    } else {
      door(k, D, doorX, rnd, 1.0, 2.0);
      k.R(doorX - .9, -2.35, 1.8, .14, rgb(SH(se.snow ? SNOW : dark(roofCol, .1), 0, se.snow ? 1 : 0)));    
      porchLamp(k, D, doorX + .85, -1.95); k.R(doorX - .75, -.2, 1.5, .2, rgb(SH([168, 168, 162], f, .3)));
    }
     
    const tx = D.sub === 0 ? hw - .95 : hw - 2.7;
    oilTank(k, tx, rnd, D);
    if (D.sub === 0 || d === 6) propane(k, tx + 1.05 < hw + .2 ? tx + 1.05 : hw + .6);

     
    const rs = se.snow, ov = .55, ridgeY = -h0(D) - rise;
    const roofF = clamp(.2 - cs0(env) * .5, -1, 1), snowF = clamp(.35 - cs0(env) * .45, -1, 1);
    const roofC = SH(rs ? mix(roofCol, [120, 128, 146], .25) : roofCol, roofF, 0);    
    if (form === 0 && (d === 0 || d === 1)) {    
      const hip = d === 1 ? 1.0 : 0;
      const rp = [-hw - ov, eaveY + .1, -hw + hip + .25, ridgeY, hw - hip - .25, ridgeY, hw + ov, eaveY + .1];
      g.beginPath(); g.moveTo(rp[0], rp[1]); g.lineTo(rp[2], rp[3]); g.lineTo(rp[4], rp[5]); g.lineTo(rp[6], rp[7]); g.closePath();
      g.save(); g.clip();
      const gr = g.createLinearGradient(0, ridgeY, 0, eaveY); gr.addColorStop(0, rgb(light(roofC, .14))); gr.addColorStop(1, rgb(dark(roofC, .1)));
      g.fillStyle = gr; g.fillRect(-hw - ov, ridgeY, wC + ov * 2, eaveY - ridgeY + .2);
      if (rise * ppm > 20) { const sp = .46; g.lineWidth = Math.max(.03, 1 / ppm); for (let x = -hw - ov; x < hw + ov; x += sp) { g.strokeStyle = rgb(dark(roofC, .4), .4); g.beginPath(); g.moveTo(x, eaveY + .1); g.lineTo(x + (x < 0 ? .25 : -.25) * hip * .6, ridgeY); g.stroke(); g.strokeStyle = rgb(light(roofC, .45), .22); g.beginPath(); g.moveTo(x + .04, eaveY + .1); g.lineTo(x + .04 + (x < 0 ? .25 : -.25) * hip * .6, ridgeY); g.stroke(); } }
      if (old && !rs) { for (let i = 0; i < 18; i++) { g.fillStyle = rgb(rnd() < .6 ? [96, 52, 38] : [168, 120, 90], .12 + rnd() * .14); g.fillRect(-hw - ov + rnd() * (wC + ov * 2), ridgeY + rnd() * rise * .6, .05 + rnd() * .12, .8 + rnd() * 2.2); } }
      g.restore();
       
      k.R(-hw - ov, eaveY + .02, wC + ov * 2, .16, rgb(SH(old ? [196, 188, 170] : [242, 242, 238], f, .3)));
      k.R(-hw + hip + .15, ridgeY - .1, wC - hip * 2 - .3, .2, rgb(SH(dark(roofCol, .3), roofF, 0)));
      if (!rs) { g.fillStyle = rgb(SH([60, 60, 64], 0), .9); for (let x = -hw - ov + .3; x < hw + ov - .2; x += .62) { g.fillRect(x, eaveY - .62, .1, .2); g.fillRect(x, eaveY - 1.7, .1, .2); } g.fillRect(-hw - ov, eaveY - .56, wC + ov * 2, .035); }
       
      const cx = old ? hw * .5 : (D.flipC ? -hw * .45 : hw * .45), cy0 = ridgeY + rise * .42;
      if (rs) roofSnow(k, rnd, { x0: rp[0] - .04, x1: rp[6] + .04, ye: eaveY + .06, xa: rp[2], ya: ridgeY, xb: rp[4], yb: ridgeY, seed: D.seed + wC, col: roofCol, chim: [cx, cy0 + (old ? .4 : .05)], ice: h0(D) * .17 });
      if (old) { k.R(cx - .3, cy0 - 1.1, .6, 1.6, rgb(SH([138, 82, 66], f, .2))); for (let y = cy0 - 1.1; y < cy0 + .4; y += .13) k.R(cx - .3, y, .6, .015, rgb(dark([138, 82, 66], .4), .5)); k.R(cx - .38, cy0 - 1.22, .76, .14, rgb(SH([96, 90, 86], f, .2))); if (rs) { k.R(cx - .4, cy0 - 1.32, .8, .16, rgb(SH(SNOW, .5, 1))); } }
      else { const pc = SH([176, 182, 188], f * .6, .2); k.R(cx - .17, cy0 - 1.3, .34, 1.4, rgb(pc)); k.R(cx + .04, cy0 - 1.3, .13, 1.4, rgb(dark(pc, .3), .5)); g.fillStyle = rgb(dark(pc, .25)); g.beginPath(); g.moveTo(cx - .3, cy0 - 1.3); g.lineTo(cx, cy0 - 1.65); g.lineTo(cx + .3, cy0 - 1.3); g.closePath(); g.fill(); }
    } else if (form === 0) {    
      const A = [-hw - ov, eaveY + .14], B = [hw + ov, eaveY + .14], Pk = [0, ridgeY];
      const gv = D.sub === 1 ? 1 : 0;
      g.fillStyle = rgb(roofC); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(Pk[0], Pk[1] - .15); g.lineTo(B[0], B[1]); g.closePath(); g.fill();
      const clipT = () => { g.moveTo(-hw + .15, eaveY); g.lineTo(0, ridgeY + .72); g.lineTo(hw - .15, eaveY); g.closePath(); };
      siding(k, clipT, -hw, ridgeY, hw, eaveY, wallCol, f * .6, .19, false);
       
      g.strokeStyle = rgb(light(roofC, .4), .5); g.lineWidth = Math.max(.03, 1.2 / ppm); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(Pk[0], Pk[1] - .15); g.lineTo(B[0], B[1]); g.stroke();
      g.fillStyle = 'rgba(12,18,34,.3)'; g.beginPath(); g.moveTo(-hw + .15, eaveY); g.lineTo(0, ridgeY + .72); g.lineTo(hw - .15, eaveY); g.lineTo(hw - .45, eaveY); g.lineTo(0, ridgeY + 1.3); g.lineTo(-hw + .45, eaveY); g.closePath(); g.fill();
       
      windowAt(k, D, 0, ridgeY + rise * .52, .8, .68, D.lit && rnd() < .5 ? 1 : 0, frameCol, rnd);
       
      k.R(hw - .05, eaveY + .1, .08, h0(D) - .1, rgb(SH([196, 198, 200], f, .2)));
      if (rs) {
        for (const [t, col] of [[.2, SH([172, 190, 224], 0, 1)], [.02, SH(SNOW, snowF, 1)]]) { g.fillStyle = rgb(col); g.beginPath(); g.moveTo(A[0] - .04, A[1] - .02); g.quadraticCurveTo(A[0] + .3, A[1] - .62, A[0] + .7, A[1] - .8); g.lineTo(Pk[0] - .3, Pk[1] - .5); g.quadraticCurveTo(Pk[0], Pk[1] - .68, Pk[0] + .3, Pk[1] - .5); g.lineTo(B[0] - .7, B[1] - .8); g.quadraticCurveTo(B[0] - .3, B[1] - .62, B[0] + .04, B[1] - .02); g.lineTo(Pk[0], Pk[1] - .3 + t); g.closePath(); g.fill(); }    
        icicles(k, -hw + .2, hw - .2, eaveY + .1, rnd, h0(D) * .18);
      } else { g.fillStyle = rgb(dark(roofC, .3), .5); g.fillRect(-hw - ov, eaveY + .08, wC + ov * 2, .1); }
      if (!rs && gv) { const cx = hw * .5; k.R(cx - .17, ridgeY + .3, .34, 1.1, rgb(SH([176, 182, 188], f * .6, .2))); }
    } else if (form === 1) {    
      let hl = .1 * wC, hr = .3 * wC; const hwr = hw + ov; if (D.roofLeft) { const t0 = hl; hl = hr; hr = t0; }
      const rpoly = [-hwr, eaveY + .1, -hwr, eaveY - hl, hwr, eaveY - hr, hwr, eaveY + .1];
      g.beginPath(); g.moveTo(rpoly[0], rpoly[1]); g.lineTo(rpoly[2], rpoly[3]); g.lineTo(rpoly[4], rpoly[5]); g.lineTo(rpoly[6], rpoly[7]); g.closePath();
      g.save(); g.clip();
      const hm = Math.max(hl, hr), gr = g.createLinearGradient(0, eaveY - hm, 0, eaveY); gr.addColorStop(0, rgb(light(roofC, .12))); gr.addColorStop(1, rgb(dark(roofC, .1))); g.fillStyle = gr; g.fillRect(-hwr, eaveY - hm, hwr * 2, hm + .2);
      if (wC * ppm > 40) { for (let x = -hwr; x < hwr; x += .5) { g.strokeStyle = rgb(dark(roofC, .4), .4); g.lineWidth = Math.max(.03, 1 / ppm); g.beginPath(); g.moveTo(x, eaveY + .1); g.lineTo(x, eaveY - hm); g.stroke(); } }    
      if (old && !rs) { for (let i = 0; i < 14; i++) { g.fillStyle = rgb(rnd() < .6 ? [96, 52, 38] : [168, 120, 90], .13 + rnd() * .12); g.fillRect(-hwr + rnd() * hwr * 2, eaveY - hr * rnd(), .05 + rnd() * .1, .8 + rnd() * 1.6); } }
      g.restore();
      k.R(-hwr, eaveY + .02, hwr * 2, .15, rgb(SH(old ? [196, 188, 170] : [236, 236, 232], f, .3)));
       
      g.strokeStyle = rgb(SH(dark(roofCol, .3), roofF, 0)); g.lineWidth = Math.max(.12, 3 / ppm); g.beginPath(); g.moveTo(-hwr, eaveY - hl); g.lineTo(hwr, eaveY - hr); g.stroke();
      if (rs) {
        roofSnow(k, rnd, { x0: -hwr - .04, x1: hwr + .04, ye: eaveY + .06, xa: -hwr - .03, ya: eaveY - hl, xb: hwr + .03, yb: eaveY - hr, seed: D.seed + wC, col: roofCol, ice: h0(D) * .17 });
      } else { const cx = hw * .3; k.R(cx - .12, eaveY - hr * .78 - .75, .24, .9, rgb(SH([96, 82, 76], 0))); }
    } else {    
      const hwr = hw + .45, py = eaveY - .55;
      k.R(-hwr, py, hwr * 2, .6, rgb(SH(rs ? mix(roofCol, [96, 100, 108], .4) : roofCol, roofF, 0)));
      g.fillStyle = 'rgba(12,18,34,.2)'; g.fillRect(-hwr, py + .45, hwr * 2, .15);
      k.R(-hwr - .06, py - .08, hwr * 2 + .12, .1, rgb(SH([196, 200, 204], roofF, .3)));    
      for (const vx of [-hw + .12, hw - .22]) k.R(vx, py + .6, .1, h0(D) - .6, rgb(SH([200, 202, 204], f, .2)));    
      if (rs) {
         
        const up = x => py - .08 - (.5 + .07 * Math.sin(x * .8 + D.seed) + .05 * Math.sin(x * 2.1)) * Math.pow(clamp((hwr + .02 - Math.abs(x)) / .7, 0, 1), .45), dn = x => py + .02 + .07 * Math.sin(x * 1.7 + D.seed * 2) + .05 * Math.sin(x * 4.1), nn = Math.ceil(hwr * 8);
        for (const [q, col] of [[1, SH([168, 187, 222], 0, 1)], [.74, SH([222, 231, 245], 0, 1)], [.46, SH(SNOW, snowF, 1)]]) { g.fillStyle = rgb(col); g.beginPath(); for (let i = 0; i <= nn; i++) { const x = -hwr + hwr * 2 * i / nn; g.lineTo(x, up(x)); } for (let i = nn; i >= 0; i--) { const x = -hwr + hwr * 2 * i / nn; g.lineTo(x, up(x) + (dn(x) - up(x)) * clamp(q + (q < 1 ? .14 * Math.sin(x * 1.1 + q * 9 + D.seed) : 0), 0, 1)); } g.closePath(); g.fill(); }
        icicles(k, -hw * .8, -hw * .1, py + .6, rnd, h0(D) * .13); icicles(k, hw * .35, hw * .95, py + .6, rnd, h0(D) * .13);
      } else { const cx = hw * (D.flipC ? -.3 : .35); k.R(cx - .3, py - .5, .6, .42, rgb(SH([170, 176, 182], roofF, .2))); k.R(cx - .36, py - .56, .72, .08, rgb(SH([120, 124, 130], roofF, .2))); }
    }
    if (D.sub === 1 && form !== 2 && d !== 2 && !rs) { const ax = hw * (D.flipC ? .3 : -.35), ay = ridgeY + (form === 1 ? rise * .92 : .3); k.line(ax, ay, ax, ay - 1.7, rgb(SH([96, 98, 104], 0)), 1); k.line(ax - .7, ay - 1.5, ax + .7, ay - 1.5, rgb(SH([96, 98, 104], 0)), 1); k.line(ax - .45, ay - 1.15, ax + .45, ay - 1.15, rgb(SH([96, 98, 104], 0)), 1); }    

     
    if (rs) {
      const sc = SH(SNOW, .4, 1);
       
      const side = D.flipC ? -1 : 1;
      snowMound(k, -hw - 1.2, 3.2, .85, rnd, .08); snowMound(k, hw - 2.6, 4.6, 1.15, rnd, .1);
      { const x0 = -hw - 1.5, x1 = hw + 1.5, top = x => { const t = (x - x0) / (x1 - x0), tp = Math.min(1, Math.min(t, 1 - t) * 6); return -(.1 + tp * (.42 + .16 * Math.sin(x * .9 + D.seed) + .1 * Math.sin(x * 2.3 + D.seed * 2))); };
        g.fillStyle = rgb(sc); g.beginPath(); g.moveTo(x0, .12); for (let x = x0; x <= x1 + .01; x += .25) g.lineTo(x, top(x)); g.lineTo(x1, .12); g.closePath(); g.fill();
        g.fillStyle = rgb(SH(SNOW_SH, -.6, 1), .32); g.beginPath(); g.moveTo(x0, .12); for (let x = x0; x <= x1 + .01; x += .25) g.lineTo(x, top(x) * .42 - .02); g.lineTo(x1, .12); g.closePath(); g.fill();
        g.strokeStyle = rgb(SH(SNOW, .8, 1), .8); g.lineWidth = Math.max(.04, 1.2 / ppm); g.beginPath(); for (let x = x0; x <= x1 + .01; x += .25) { const yy = top(x) - .02; if (x === x0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
       
      const dx = porchOn ? -hw - .2 * wC * .2 : doorX;
      g.fillStyle = rgb(SH([198, 212, 232], -.4, 1), .95); g.beginPath(); g.ellipse(dx, .28, 1.35, .46, 0, 0, 6.3); g.fill();
      g.fillStyle = rgb(SH([230, 238, 248], .5, 1), .8); g.beginPath(); g.ellipse(dx - .15, .2, 1.0, .3, 0, 0, 6.3); g.fill();
      g.fillStyle = rgb(SH(SNOW_SH, -1, 1), .55); g.beginPath(); g.ellipse(dx + 1.45, .24, .6, .2, 0, 0, 6.3); g.fill();
    } else {
      const gc = se.late ? [150, 134, 90] : se.spring ? [128, 168, 76] : se.autumn ? [150, 140, 76] : [92, 128, 64];
      g.fillStyle = rgb(SH(gc, 0), .9);
      g.fillStyle = rgb(SH([84, 74, 58], 0), .8); g.fillRect(-hw, -.08, wC, .12);
      for (let i = 0; i < 95; i++) { const gx = -hw - 1.5 + rnd() * (wC + 3), gh2 = .14 + rnd() * .42; g.fillStyle = rgb(SH(rnd() < .5 ? gc : mix(gc, [60, 100, 50], .4), 0), .92); g.beginPath(); g.moveTo(gx - .05, .05); g.quadraticCurveTo(gx, -gh2 * .6, gx + wob(rnd, .12), -gh2); g.quadraticCurveTo(gx + .02, -gh2 * .5, gx + .05, .05); g.fill(); }
      if (!se.late) for (let i = 0; i < 7; i++) { const gx = -hw + .6 + rnd() * (wC - 1.2); g.fillStyle = rgb(SH([[236, 120, 140], [250, 214, 80], [240, 240, 244], [198, 120, 210]][i & 3], 0, .3), .95); g.beginPath(); g.arc(gx, -.1 - rnd() * .12, .06 + rnd() * .03, 0, 6.3); g.fill(); }
    }
     
  }
  function L0(env) { return env.L || {}; }
  function cs0(env) { const L = env.L || {}; return L.sun && L.sun.alt > 0 ? Math.cos(L.sun.da) : 0; }
  function h0(D) { return D.hC; }

  function house(c, th, env) {
    const s = env.f / (th.dk * 1000), key = th.key, wm = 7 + 6 * th.r1, hm = 4.2 + 2.6 * th.r2;
    if (wm * s < 22) return false;
    const L = env.L || {}, v = hash(key, 3), form = v < .4 ? 0 : v < .65 ? 1 : 2;
    const wcI = th.r1 < .5 ? 0 : 1, hcI = th.r2 < .5 ? 0 : 1, wC = wcI ? 11.5 : 8.5, hC = hcI ? 6.15 : 4.85;
    const bin = Math.min(5, (th.r3 * 6) | 0), sub = hash(key, 7) < .5 ? 0 : 1;
    const design = form === 0 ? (hash(key, 8) * 4 | 0) : form === 1 ? 4 + (hash(key, 8) < .5 ? 0 : 1) : 6 + (hash(key, 8) < .5 ? 0 : 1);
    const porch = wm >= 10 && hash(key, 4) < .6, entLeft = hash(key, 5) < .5;
    const lightOn = env.night > .3 && th.r2 < .86, ni = lightOn ? Math.round(Math.min(1, env.night * 1.3) * 4) / 4 : 0;
    const kmq = airStep(th.dk), sc = Math.sqrt((wm / wC) * (hm / hC));
     
    const flip = !entLeft, roofLeft = form === 1 && !entLeft;
    const entR = form === 1 && !entLeft;    
    const Hm = hC + .38 * wC + 2.3 + MB, Wm = wC + 9;
    const variant = ((((design * 2 + sub) * 2 + wcI) * 2 + hcI) * 6 + (env.se.snow ? 0 : bin)) * 2 + (porch ? 1 : 0);
    const hpx = Hm * s * sc;
    const lk = env.lightKey + '.' + kmq + '.' + (lightOn ? 'L' + ni : 'd');
    const snowRoof = env.se.snow, wallBase = mix([226, 220, 208], [196, 200, 204], (bin + .5) / 6), roofBase = snowRoof ? ROOFS[(design * 5 + sub * 2 + hcI) % 6] : ROOFS[bin];    
    const D = { env, design, sub, wC, hC, Hm, Wm, kmq, wall: wallBase, roof: roofBase, lit: lightOn, ni, porch, seed: design * 1.7 + sub, flipC: false, day: env.day, entR, roofLeft };
    const sp = P.bake('house', variant + (entR ? 1000 : 0), hpx, Wm / Hm, lk, (g, w, h, rnd) => paintHouse(g, w, h, rnd, D));
    if (!sp) return false;
    groundShadow(c, th, env, s, th.x, hm + (form === 0 && design >= 2 ? .38 * wm : 0), form === 2 ? 11 : 9, 20);
    const dw = Wm * s * sc, dh = Hm * s * sc;
    blit(c, sp, th.x, th.y, dw, dh, MB * s * sc, flip);
     
    if (lightOn) {
      const a = Math.min(1, env.night * 1.3), w2 = wm * s;
      c.fillStyle = `rgba(255,214,150,${(env.se.snow ? .16 : .07) * a})`; c.beginPath(); c.ellipse(th.x, th.y + hm * s * .06, w2 * .8, Math.max(1, hm * s * .1), 0, 0, 6.3); c.fill();
      if (env.se.snow) { c.fillStyle = `rgba(255,214,150,${.07 * a})`; c.beginPath(); c.ellipse(th.x, th.y + hm * s * .1, w2 * 1.15, Math.max(1.4, hm * s * .16), 0, 0, 6.3); c.fill(); }
    }
    return true;
  }


   
  const BX0 = 10.5, BWM = 26, BHM = 13.9;    
  function silo(g, k, D, xs, r, top, kind, rnd) {
    const { se } = k, sl = k.sx >= 0 ? 1 : -1, f = kind;
    const base = kind === 0 ? [172, 92, 72] : kind === 1 ? [58, 104, 166] : [200, 204, 208];
    const lc = k.SH(base, .8 * sl, .2), dc = k.SH(base, -.8, .2), mid = k.SH(base, 0, .2);
    const gr = g.createLinearGradient(xs - r, 0, xs + r, 0);
    gr.addColorStop(0, rgb(sl > 0 ? dc : lc)); gr.addColorStop(.5, rgb(mid)); gr.addColorStop(sl > 0 ? .78 : .22, rgb(light(lc, .22))); gr.addColorStop(1, rgb(sl > 0 ? lc : dc));
    g.fillStyle = gr; g.fillRect(xs - r, -top, r * 2, top);
    g.save(); g.beginPath(); g.rect(xs - r, -top, r * 2, top); g.clip();
    if (kind === 0) {    
      for (let y = 0, i = 0; y < top; y += .16, i++) { g.fillStyle = 'rgba(40,20,14,.28)'; g.fillRect(xs - r, -y - .02, r * 2, .02); if (k.ppm * .16 > 3) for (let x = xs - r + (i & 1) * .22; x < xs + r; x += .44) g.fillRect(x, -y - .16, .015, .14); }
      for (let y = 1.0; y < top; y += 3.1) { g.fillStyle = 'rgba(30,16,10,.35)'; g.fillRect(xs - r, -y, r * 2, .1); }
    } else if (kind === 1) {    
      for (let y = 0; y < top; y += 1.25) { g.fillStyle = 'rgba(14,30,60,.28)'; g.fillRect(xs - r, -y - .03, r * 2, .04); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(xs - r, -y - .07, r * 2, .03); }
      for (const vx of [-.55, .35, .8]) { g.fillStyle = 'rgba(14,30,60,.2)'; g.fillRect(xs + vx * r, -top, .04, top); }
      const lx = xs + r * .1; g.strokeStyle = rgb(k.SH([196, 198, 202], 0)); g.lineWidth = Math.max(.03, 1 / k.ppm); g.beginPath(); g.moveTo(lx - .22, 0); g.lineTo(lx - .22, -top); g.moveTo(lx + .22, 0); g.lineTo(lx + .22, -top);
      for (let y = .4; y < top; y += .4) { g.moveTo(lx - .22, -y); g.lineTo(lx + .22, -y); } g.stroke();
      for (let y = 2.6; y < top; y += 1.9) { g.beginPath(); g.ellipse(lx, -y, .5, .12, 0, Math.PI, 2 * Math.PI); g.stroke(); }
    } else {    
      for (let y = 0; y < top; y += .5) { g.fillStyle = 'rgba(40,46,56,.2)'; g.fillRect(xs - r, -y - .02, r * 2, .025); }
      for (let y = 1.2; y < top; y += 1.6) { g.fillStyle = 'rgba(60,66,76,.45)'; g.fillRect(xs - r, -y, r * 2, .08); }
      for (let i = 0; i < 10; i++) { g.fillStyle = rgb([120, 100, 70], .06 + rnd() * .08); g.fillRect(xs - r + rnd() * r * 2, -top * rnd() * .9 - .6, .08 + rnd() * .2, .8 + rnd() * 2.5); }
    }
    g.restore();
     
    const dome = kind === 1 ? [200, 206, 212] : [150, 62, 54], dl = k.SH(dome, .8 * sl, .2), dd = k.SH(dome, -.8, .2);
    const dg = g.createLinearGradient(xs - r, 0, xs + r, 0); dg.addColorStop(0, rgb(sl > 0 ? dd : dl)); dg.addColorStop(1, rgb(sl > 0 ? dl : dd));
    g.fillStyle = dg; g.beginPath(); g.moveTo(xs - r - .08, -top); g.bezierCurveTo(xs - r, -top - r * 1.05, xs + r, -top - r * 1.05, xs + r + .08, -top); g.closePath(); g.fill();
    k.R(xs - r - .1, -top - .06, r * 2 + .2, .14, rgb(k.SH([92, 94, 98], 0)));
    k.R(xs - .12, -top - r * .95 - .18, .24, .24, rgb(k.SH([80, 84, 90], 0)));
    if (se.snow) { g.fillStyle = rgb(k.SH(SNOW, .6, 1), .96); g.beginPath(); g.moveTo(xs - r * .9, -top - r * .28); g.bezierCurveTo(xs - r * .5, -top - r * 1.06, xs + r * .5, -top - r * 1.06, xs + r * .9, -top - r * .28); g.bezierCurveTo(xs + r * .4, -top - r * .6, xs - r * .4, -top - r * .6, xs - r * .9, -top - r * .28); g.fill(); }
     
    g.fillStyle = 'rgba(12,18,34,.18)'; g.fillRect(xs + (sl > 0 ? -r : r * .55), -top, r * .45, top);
     
    k.R(xs - r - .1, -.45, r * 2 + .2, .45, rgb(k.SH([150, 150, 146], 0, .2)));
  }

  function paintBarn(g, w, h, rnd, D) {
    const env = D.env, se = env.se, ppm = h / BHM;
    g.setTransform(ppm, 0, 0, ppm, w * BX0 / BWM, h - MB * ppm);
    const k = kit(g, env, ppm, D.kmq), { SH } = k, f = k.front, d = D.design, rs = se.snow;
    const W = 16, Hh = 7, hw = W / 2;
    const wallC = d === 4 ? [214, 218, 220] : d === 3 ? [190, 192, 188] : [198, 76, 64], trim = [226, 214, 204], roofC = rs ? SNOW : d === 3 ? [136, 142, 148] : [138, 56, 50];
    g.fillStyle = 'rgba(20,30,28,.3)'; g.beginPath(); g.ellipse(0, .06, hw + 1, .3, 0, 0, 6.3); g.fill();
     
    if (d !== 4) silo(g, k, D, .66 * W, 1.6, 1.5 * Hh, d === 0 ? 0 : d === 1 ? 1 : d === 2 ? 2 : 2, rnd);
    else {    
      const x0 = 9, wd = 4.4;
      g.fillStyle = rgb(SH([96, 66, 46], 0, .2)); g.beginPath(); g.moveTo(x0 + .2, -.1); g.bezierCurveTo(x0 + 1, -2.0, x0 + 3, -2.2, x0 + wd - .1, -.1); g.fill();
      g.fillStyle = rgb(SH([66, 46, 34], -.6, .2), .6); g.beginPath(); g.ellipse(x0 + 2.4, -.7, 1.3, .5, 0, 0, 6.3); g.fill();
      for (const px of [x0, x0 + wd / 2, x0 + wd]) k.R(px - .08, -3.4, .16, 3.4, rgb(SH([120, 100, 80], f * .3)));
      g.fillStyle = rgb(SH(rs ? SNOW : [128, 132, 138], 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(x0 - .4, -3.1); g.lineTo(x0 + wd + .4, -3.9); g.lineTo(x0 + wd + .4, -3.6); g.lineTo(x0 - .4, -2.8); g.closePath(); g.fill();
      if (rs) { g.fillStyle = rgb(SH(SNOW, .6, 1)); g.beginPath(); g.moveTo(x0 - .5, -2.9); g.lineTo(x0 - .3, -3.2); g.lineTo(x0 + wd + .5, -4.0); g.lineTo(x0 + wd + .5, -3.7); g.closePath(); g.fill(); }
      silo(g, k, D, 14.6, .95, 5.2, 1, rnd);    
    }
     
    if (d <= 2) {    
      const poly = [-hw, 0, -hw, -Hh * .48, -W * .4, -Hh * .8, 0, -Hh * 1.02, W * .4, -Hh * .8, hw, -Hh * .48, hw, 0];
      const clip = () => { g.moveTo(poly[0], poly[1]); for (let i = 2; i < poly.length; i += 2) g.lineTo(poly[i], poly[i + 1]); g.closePath(); };
      siding(k, clip, -hw, -Hh * 1.05, hw, 0, wallC, f * .6, .3, true);
       
      g.lineJoin = 'round'; g.lineCap = 'butt';
      g.strokeStyle = rgb(SH(roofC, 0, rs ? 1 : 0)); g.lineWidth = rs ? .95 : .62; g.beginPath(); g.moveTo(poly[2], poly[3]); for (let i = 4; i <= 10; i += 2) g.lineTo(poly[i], poly[i + 1]); g.stroke();
      g.strokeStyle = rgb(SH(trim, f, .2)); g.lineWidth = .14; g.beginPath(); g.moveTo(poly[2], poly[3] + .36); for (let i = 4; i <= 10; i += 2) g.lineTo(poly[i], poly[i + 1] + .36); g.stroke();
      if (!rs) { for (let i = 0; i < 4; i++) { g.strokeStyle = rgb(dark(roofC, .3), .4); g.lineWidth = .05; g.beginPath(); g.moveTo(poly[2 + i * 2] , poly[3 + i * 2] - .2); g.lineTo(poly[4 + i * 2], poly[5 + i * 2] - .2); g.stroke(); } }
       
      { const cy = -Hh * 1.02 - .2; k.R(-.65, cy - 1.0, 1.3, 1.0, rgb(SH(wallC, f * .5, .2))); for (let i = 0; i < 5; i++) k.R(-.55, cy - .9 + i * .17, 1.1, .06, rgb(dark(wallC, .5), .6)); g.fillStyle = rgb(SH(roofC, 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(-.85, cy - 1.0); g.lineTo(0, cy - 1.7); g.lineTo(.85, cy - 1.0); g.closePath(); g.fill(); k.line(0, cy - 1.7, 0, cy - 2.3, rgb(k.SH([50, 50, 54], 0)), 1); }
       
      const dx = 2.7, dh = 3.6;
      k.R(-dx - .2, -dh - .2, dx * 2 + .4, dh + .2, rgb(SH(trim, f, .3)));
      k.R(-dx, -dh, dx * 2, dh, rgb(SH(dark(wallC, .1), f * .5, .2)));
      siding(k, () => g.rect(-dx, -dh, dx * 2, dh), -dx, -dh, dx, 0, dark(wallC, .1), f * .5, .24, true);
      g.strokeStyle = rgb(SH(trim, f, .3), .95); g.lineWidth = .16; g.beginPath(); g.moveTo(-dx, -dh); g.lineTo(0, -.05); g.moveTo(0, -dh); g.lineTo(-dx, -.05); g.moveTo(0, -dh); g.lineTo(dx, -.05); g.moveTo(dx, -dh); g.lineTo(0, -.05); g.stroke(); g.strokeRect(-dx + .08, -dh + .08, dx - .16, dh - .1); g.strokeRect(0 + .08, -dh + .08, dx - .16, dh - .1);
      k.R(-dx - .5, -dh - .5, dx * 2 + 1, .09, rgb(SH([80, 82, 88], 0))); for (const bx of [-dx - .3, 0, dx + .3]) k.R(bx - .04, -dh - .5, .08, .3, rgb(SH([80, 82, 88], 0)));
       
      k.R(-.95, -5.9, 1.9, 1.6, rgb(SH(trim, f, .3))); k.R(-.8, -5.75, 1.6, 1.3, rgb(SH(dark(wallC, .5), f * .3, .1))); g.strokeStyle = rgb(SH(trim, f, .3)); g.lineWidth = .1; g.beginPath(); g.moveTo(0, -5.75); g.lineTo(0, -4.45); g.stroke();
      k.R(-.08, -6.8, .16, .9, rgb(SH([90, 70, 56], 0)));
       
      for (const wx of [-5.4, 5.4]) { k.R(wx - .75, -2.9, 1.5, 1.2, rgb(SH(trim, f, .3))); const gg = g.createLinearGradient(wx - .6, -2.8, wx + .6, -1.8); gg.addColorStop(0, rgb(k.LT(mix([66, 84, 104], k.sky, .5)))); gg.addColorStop(1, rgb(k.LT([40, 54, 74]))); g.fillStyle = gg; g.fillRect(wx - .6, -2.8, 1.2, 1.0); g.fillStyle = rgb(SH(trim, f, .3)); g.fillRect(wx - .02, -2.8, .04, 1.0); g.fillRect(wx - .6, -2.3, 1.2, .04); g.fillRect(wx - .6, -2.05, 1.2, .0); }
       
      k.R(-hw - .05, -.5, W + .1, .5, rgb(SH([150, 150, 146], f * .5, .2))); g.fillStyle = 'rgba(30,34,40,.22)'; g.fillRect(-hw, -.5, W, .08);
       
      const eg = g.createLinearGradient(0, -Hh * .48, 0, -Hh * .48 + 1.4); eg.addColorStop(0, 'rgba(12,18,34,.3)'); eg.addColorStop(1, 'rgba(12,18,34,0)'); g.fillStyle = eg; g.fillRect(-hw, -Hh * .48, W, 1.4);
      if (d === 0 || d === 2) {  
        const mx = -hw - 3.2; k.R(mx, -2.7, 3.3, 2.7, rgb(SH([220, 220, 212], f * .6, .2))); g.fillStyle = rgb(SH(rs ? SNOW : [110, 116, 122], 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(mx - .2, -2.7); g.lineTo(mx + .3, -3.4); g.lineTo(mx + 3.3, -3.4); g.lineTo(mx + 3.3, -2.7); g.closePath(); g.fill();
        k.R(mx + .5, -2.0, 1.0, 2.0, rgb(SH([196, 198, 196], f * .5, .2))); k.R(mx + 1.9, -2.2, 1.0, 1.0, rgb(k.LT(mix([66, 84, 104], k.sky, .5))));
      }
    } else if (d === 3) {    
      const ey = -4.0, ry = -5.7, ov = .8;
      k.R(-hw, -1.1, W, 1.1, rgb(SH([176, 176, 170], f * .5, .2)));    
      k.R(-hw, ey, W, -ey - 1.1, rgb(k.LT([30, 28, 28])));    
      for (let x = -hw + 1; x < hw; x += 4) k.R(x - .12, ey, .24, -ey - 1.1, rgb(SH([150, 150, 146], f * .4, .2)));
      for (let x = -hw + .3; x < hw; x += .55) k.R(x, -2.55, .06, 1.5, rgb(k.LT([80, 84, 88]), .85));    
      k.R(-hw, ey, W, .8, rgb(SH([62, 128, 106], f * .3, .2)));    
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-hw, ey + .8, W, .12);
      const rg = g.createLinearGradient(0, ry, 0, ey); const rcol = [136, 142, 148]; rg.addColorStop(0, rgb(SH(light(rcol, .1), .2))); rg.addColorStop(1, rgb(SH(dark(rcol, .08), 0)));
      g.fillStyle = rg; g.beginPath(); g.moveTo(-hw - ov, ey + .12); g.lineTo(-hw + .6, ry); g.lineTo(hw - .6, ry); g.lineTo(hw + ov, ey + .12); g.closePath(); g.fill();
      if (!rs) for (let x = -hw - ov; x < hw + ov; x += .5) { g.strokeStyle = 'rgba(30,40,50,.22)'; g.lineWidth = .04; g.beginPath(); g.moveTo(x, ey + .1); g.lineTo(x * .96, ry); g.stroke(); }
      k.R(-hw + .6, ry - .22, W - 1.2, .26, rgb(SH(rs ? SNOW : [96, 100, 106], 0, rs ? 1 : 0))); if (!rs) for (let x = -hw + 1; x < hw - 1; x += 1.4) k.R(x, ry - .5, .7, .3, rgb(SH([110, 116, 122], 0)));    
      if (rs) { roofSnow(k, rnd, { x0: -hw - ov - .04, x1: hw + ov + .04, ye: ey + .12, xa: -hw + .6, ya: ry - .1, xb: hw - .6, yb: ry - .1, seed: 3.3, col: [136, 142, 148], ice: .6 });  }
      g.fillStyle = 'rgba(12,18,34,.28)'; g.fillRect(-hw, ey + .9, W, .5);
    } else {    
      const rx = hw, ry2 = 5.6;
      const ag = g.createLinearGradient(-rx, 0, rx, 0), sl = k.sx >= 0 ? 1 : -1; ag.addColorStop(0, rgb(SH(wallC, sl > 0 ? -.8 : .8, .2))); ag.addColorStop(.5, rgb(SH(light(wallC, .08), 0, .2))); ag.addColorStop(1, rgb(SH(wallC, sl > 0 ? .8 : -.8, .2)));
      g.fillStyle = ag; g.beginPath(); g.moveTo(-rx, 0); g.lineTo(-rx, -1.2); g.bezierCurveTo(-rx, -ry2 * 1.0, -rx * .45, -ry2 * 1.34, 0, -ry2 * 1.34); g.bezierCurveTo(rx * .45, -ry2 * 1.34, rx, -ry2 * 1.0, rx, -1.2); g.lineTo(rx, 0); g.closePath(); g.fill();
      g.save(); g.clip(); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(40,52,64,.2)'; g.lineWidth = .05; g.beginPath(); g.moveTo(-rx + .6 + i * .0, 0); g.ellipse(0, -1.2, rx - i * .8 + .1, (ry2 * 1.34 - 1.2) * (1 - i * .09) , 0, Math.PI, 2 * Math.PI); g.stroke(); } g.restore();
       
      k.R(-3.4, -3.9, 6.8, 3.9, rgb(SH(mix(wallC, [90, 100, 108], .45), f * .5, .2))); k.R(-3.4, -3.9, 3.4, 3.9, rgb(SH(mix(wallC, [90, 100, 108], .5), f * .5, .2)), .0);
      g.strokeStyle = rgb(SH([240, 240, 236], f, .3)); g.lineWidth = .1; g.strokeRect(-3.4, -3.9, 6.8, 3.9); g.beginPath(); g.moveTo(0, -3.9); g.lineTo(0, 0); g.stroke();
      k.R(-hw, -.45, W, .45, rgb(SH([150, 150, 146], f * .5, .2)));
      if (rs) { g.fillStyle = rgb(SH(SNOW, .6, 1), .95); g.beginPath(); g.moveTo(-rx * .6, -ry2 * 1.18); g.bezierCurveTo(-rx * .3, -ry2 * 1.42, rx * .3, -ry2 * 1.42, rx * .6, -ry2 * 1.18); g.bezierCurveTo(rx * .3, -ry2 * 1.26, -rx * .3, -ry2 * 1.26, -rx * .6, -ry2 * 1.18); g.fill(); g.fillStyle = rgb(SH(SNOW, .5, 1), .8); g.beginPath(); g.ellipse(-rx * .95, -2.4, .5, 1.8, 0, 0, 6.3); g.ellipse(rx * .95, -2.4, .5, 1.8, 0, 0, 6.3); g.fill(); }
    }
     
    if (D.lit) { const lx = d === 3 ? -4.5 : d === 4 ? -3.8 : -dxL(); const gr = g.createRadialGradient(lx, -4.0, 0, lx, -4.0, 2.4); gr.addColorStop(0, rgb([255, 214, 140], .5 * D.ni)); gr.addColorStop(1, rgb([255, 214, 140], 0)); g.fillStyle = gr; g.fillRect(lx - 2.4, -6.4, 4.8, 4.8); g.fillStyle = rgb([255, 236, 190], D.ni); g.beginPath(); g.arc(lx, -4.0, .12, 0, 6.3); g.fill(); }
     
    if (rs) { snowMound(k, -hw - 1.5, 5.5, .9, rnd, .08); snowMound(k, hw - 4.5, 5, 1.0, rnd, .1); g.fillStyle = rgb(SH(SNOW, .4, 1)); g.fillRect(-hw - 1, -.35, W + 2, .42); g.fillStyle = rgb(SH([198, 212, 232], -.4, 1), .95); g.beginPath(); g.ellipse(0, .32, 3.4, .5, 0, 0, 6.3); g.fill(); }
    else { const gc = se.late ? [150, 134, 90] : se.spring ? [128, 168, 76] : se.autumn ? [150, 140, 76] : [92, 128, 64]; g.fillStyle = rgb(SH(gc, 0), .9); for (let i = 0; i < 60; i++) { const gx = -hw - 2 + rnd() * (W + 8), gh2 = .15 + rnd() * .4; g.beginPath(); g.moveTo(gx - .06, .05); g.quadraticCurveTo(gx, -gh2 * .6, gx + wob(rnd, .15), -gh2); g.quadraticCurveTo(gx + .02, -gh2 * .5, gx + .06, .05); g.fill(); } g.fillStyle = rgb(SH([120, 106, 84], 0), .55); g.beginPath(); g.ellipse(0, .1, 4, .3, 0, 0, 6.3); g.fill(); }
  }
  function dxL() { return 0; }

  function barn(c, th, env) {
    const s = env.f / (th.dk * 1000), w = 16 * s;
    if (w < 24) return false;
    const design = hash(th.key, 12) * 5 | 0, lightOn = env.night > .3 && hash(th.key, 13) < .5, ni = lightOn ? Math.round(Math.min(1, env.night * 1.3) * 4) / 4 : 0, kmq = airStep(th.dk);
    const D = { env, design, kmq, lit: lightOn, ni, day: env.day };
    const hpx = BHM * s, lk = env.lightKey + '.' + kmq + '.' + (lightOn ? 'L' + ni : 'd');
    const sp = P.bake('barn', design, hpx, BWM / BHM, lk, (g, w2, h2, rnd) => paintBarn(g, w2, h2, rnd, D));
    if (!sp) return false;
    groundShadow(c, th, env, s, th.x, 7 * 1.1, 14, 20); groundShadow(c, th, env, s, th.x + w * .66, 7 * 1.5, 3, 20);
    c.drawImage(sp, th.x - BX0 * s, th.y + MB * s - BHM * s, BWM * s, BHM * s);
    return true;
  }

   
   
   
  const LITC = { 1: [255, 208, 124], 2: [236, 244, 255], 3: [238, 196, 142], 4: [176, 202, 255] };
  const SIGNS = [[200, 64, 58], [44, 102, 170], [232, 182, 44], [58, 150, 92], [214, 124, 54], [150, 70, 150]];
  const q3 = r => r < .34 ? 0 : r < .67 ? .5 : 1;
  const HPALS = [[[120, 150, 170], [104, 142, 150], [132, 148, 176]], [[172, 104, 84], [158, 118, 92], [190, 160, 120]], [[226, 214, 194], [236, 230, 218], [214, 196, 170]], [[232, 232, 226], [220, 226, 230], [238, 226, 204]], [[88, 100, 120], [96, 92, 104], [80, 104, 110]], [[190, 190, 184], [176, 178, 176], [200, 194, 180]], [[214, 196, 176], [200, 186, 170], [224, 210, 190]], [[232, 232, 230], [226, 232, 238], [236, 230, 222]]];
   
  const mkRnd = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } let a = h | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const HV = [[6, 16, 18, 34, 5, 3.4], [5, 11, 16, 28, 4.6, 3.5], [5, 14, 16, 30, 3.6, 3.0], [4, 10, 18, 36, 3.6, 3.0], [8, 14, 18, 28, 5.2, 3.2], [3, 5, 16, 26, 3.2, 3.0], [4, 7, 28, 40, 5.0, 4.4], [15, 20, 15, 21, 4.2, 3.1]];    
  const FV = [[22, 40, 9, 12], [24, 50, 8, 11], [24, 40, 9, 14], [28, 50, 8, 11], [24, 44, 8, 10], [20, 34, 10, 15], [24, 40, 8, 11], [24, 46, 6, 9]];    
  const PV = [[32, 56, 3], [34, 60, 4], [30, 50, 5], [30, 46, 4], [30, 48, 2], [30, 44, 2], [36, 60, 6], [34, 56, 3]];    

  function urbDims(th, urb) {
    const key = th.key, pal = Math.min(2, th.r3 * 3 | 0);
    if (urb === 'H') {
      let v = hash(key, 21) * 7 | 0; if (hash(key, 22) < .07 && !(th.cap < 15)) v = 7; if (v === 5 && hash(key, 24) < .6) v = 1 + (hash(key, 25) * 3 | 0);    
      const T = HV[v], n = Math.min(th.cap || 99, Math.round(T[0] + (T[1] - T[0]) * q3(th.r2))), wm = Math.round(T[2] + (T[3] - T[2]) * q3(th.r1));
      return { kind: 'H', v, wm, n, g0: T[4], fl: T[5], hm: T[4] + (n - 1) * T[5], pal, top: 9, mx: 3 };
    }
    if (urb === 'D') {
      const dv = hash(key, 31) * 24 | 0, nu = 2 + (dv & 1), units = []; let tw = 0, hm = 0;
      for (let i = 0; i < nu; i++) {
        const uw = Math.round((nu === 2 ? 6 + 4 * hash(dv, 10 + i) : 4 + 2.7 * hash(dv, 10 + i)) * 2) / 2, nf = hash(dv, 20 + i) < .45 ? 3 : 2, st = Math.floor(hash(dv, 40 + i) * 4);
        units.push({ uw, nf, st, h: 3.6 + (nf - 1) * 3.05 }); tw += uw; hm = Math.max(hm, 3.6 + (nf - 1) * 3.05);
      }
      return { kind: 'D', v: dv, units, wm: tw, hm, pal, top: 5, mx: 2 };
    }
    if (urb === 'F') {
      const v = hash(key, 41) * 8 | 0, T = FV[v], wm = Math.round(T[0] + (T[1] - T[0]) * q3(th.r1)), hm = Math.round(T[2] + (T[3] - T[2]) * q3(th.r2)), chim = v === 0 || v === 5 ? 30 + Math.round(10 * th.r3) : 0;
      return { kind: 'F', v, wm, hm, chim, pal, top: Math.max(chim, hm + (v === 2 ? 7 : 3)) - hm + 2, mx: 4 };
    }
    const v = th.pv != null ? th.pv : hash(key, 51) * 8 | 0, T = PV[v], wm = Math.round(T[0] + (T[1] - T[0]) * q3(th.r1)), nf = T[2], fl = v === 4 || v === 5 ? 1 : 3.6;
    const hm = v === 4 ? 13 : v === 5 ? 8.5 : nf * 3.7 + 1.2;
    return { kind: 'P', v, wm, n: nf, hm, pal, top: 7, mx: 6 };
  }

  const snowDrift = (k, D, x0, x1) => {
    const { g, ppm } = k, top = x => { const t = (x - x0) / (x1 - x0), tp = Math.min(1, Math.min(t, 1 - t) * 6); return -(.1 + tp * (.4 + .16 * Math.sin(x * .8 + D.v) + .1 * Math.sin(x * 2.1))); };
    g.fillStyle = rgb(k.SH(SNOW, .4, 1)); g.beginPath(); g.moveTo(x0, .12); for (let x = x0; x <= x1 + .01; x += .3) g.lineTo(x, top(x)); g.lineTo(x1, .12); g.closePath(); g.fill();
    g.fillStyle = rgb(k.SH(SNOW_SH, -.6, 1), .32); g.beginPath(); g.moveTo(x0, .12); for (let x = x0; x <= x1 + .01; x += .3) g.lineTo(x, top(x) * .42 - .02); g.lineTo(x1, .12); g.closePath(); g.fill();
  };
  const lampPick = r => { const q = r(); return q < .4 ? 1 : q < .62 ? 2 : q < .8 ? 3 : 4; };    
   
  function winGrid(k, D, rnd, x0, y0, cols, rows, cw, ch, gw, gh, ox, oy, o) {
    const { g, ppm } = k, gcol = k.LT(mix(o.glass || [58, 74, 96], k.sky, o.refl == null ? .4 : o.refl)), fr = o.frame ? k.SH(o.frame, k.front, .3) : null, big = gw * ppm >= 5;
    for (let r = 0; r < rows; r++) {
      const rowLit = D.lit && rnd() < (o.pRow == null ? 1 : o.pRow);
      for (let c = 0; c < cols; c++) {
        const x = x0 + c * cw + ox, y = y0 + r * ch + oy;
        const st = !D.lit ? 0 : o.mode === 'floor' ? (rowLit && rnd() < .88 ? (rnd() < .7 ? 2 : 1) : 0) : (rnd() < (o.p == null ? .45 : o.p) ? lampPick(rnd) : 0);
        if (fr && big) { g.fillStyle = rgb(fr); g.fillRect(x - .09, y - .09, gw + .18, gh + .18); }
        g.fillStyle = rgb(gcol); g.fillRect(x, y, gw, gh);
        if (st) { g.fillStyle = rgb(LITC[st], (st === 3 ? .8 : st === 4 ? .78 : 1) * D.ni); g.fillRect(x, y, gw, gh); if (st === 4 && big) { g.fillStyle = rgb([90, 120, 200], .3 * D.ni); g.fillRect(x + gw * .1, y + gh * .45, gw * .8, gh * .55); } if (st === 3 && big) { g.fillStyle = rgb([190, 140, 100], .4 * D.ni); g.fillRect(x, y, gw * .25, gh); g.fillRect(x + gw * .75, y, gw * .25, gh); } }
        else if (big && D.day > .25) { g.fillStyle = rgb(light(k.sky, .6), .2 * D.day); g.fillRect(x, y, gw, gh * .38); }
        if (o.mull && big) { g.fillStyle = fr ? rgb(fr) : 'rgba(20,24,36,.5)'; g.fillRect(x + gw / 2 - .025, y, .05, gh); }
        if (gw * ppm >= 20) {    
          g.fillStyle = 'rgba(8,14,28,.32)'; g.fillRect(x, y, gw, .13); g.fillRect(x, y, .09, gh);
          g.fillStyle = rgb(k.SH(light(o.frame || [214, 214, 208], .3), k.front, .3)); g.fillRect(x - .1, y + gh, gw + .2, .1);
          g.fillStyle = 'rgba(8,14,28,.2)'; g.fillRect(x - .08, y + gh + .1, gw + .16, .09);
        }
      }
    }
  }
  function slab(k, x0, y0, x1, y1, col, face, keep) {
    const { g } = k, base = k.SH(col, face, keep == null ? .2 : keep); g.fillStyle = rgb(base); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, rgb(light(base, .1), .14)); gr.addColorStop(.7, rgb(base, 0)); gr.addColorStop(1, rgb(dark(base, .3), .18)); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (k.ppm >= 14 && x1 - x0 > 4) {    
      g.fillStyle = 'rgba(30,36,46,.1)'; for (let x = x0 + 1.5; x < x1 - .2; x += 1.5) g.fillRect(x, y0, .035, y1 - y0); for (let y = -3; y > y0; y -= 3) g.fillRect(x0, y, x1 - x0, .035);
      g.fillStyle = 'rgba(255,255,255,.07)'; for (let x = x0 + 1.5; x < x1 - .2; x += 1.5) g.fillRect(x + .035, y0, .025, y1 - y0);
    }
    return base;
  }
  function acUnit(k, x, y, w) { const { g } = k; k.R(x, y - .8, w, .8, rgb(k.SH([214, 216, 214], k.front * .4, .2))); g.fillStyle = rgb(k.SH([66, 70, 76], 0)); g.beginPath(); g.arc(x + w * .32, y - .4, .27, 0, 6.3); g.fill(); k.R(x + w * .62, y - .7, w * .3, .5, 'rgba(40,46,56,.4)'); }
  function waterTank(k, x, y, r, h) {
    const { g } = k, col = k.SH([200, 204, 208], k.front * .5, .2);
    for (const lx of [-r * .8, r * .8]) k.R(x + lx - .08, y - 1.2, .16, 1.2, rgb(k.SH([90, 94, 100], 0)));
    k.R(x - r * 1.05, y - 1.25, r * 2.1, .14, rgb(k.SH([90, 94, 100], 0)));
    const gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, rgb(dark(col, .15))); gr.addColorStop(.35, rgb(light(col, .3))); gr.addColorStop(1, rgb(dark(col, .25))); g.fillStyle = gr; g.fillRect(x - r, y - 1.2 - h, r * 2, h);
    g.fillStyle = rgb(dark(col, .2)); g.beginPath(); g.ellipse(x, y - 1.2 - h, r, r * .28, 0, Math.PI, 2 * Math.PI); g.fill();
    for (let i = 1; i < 3; i++) k.R(x - r, y - 1.2 - h * i / 3, r * 2, .06, 'rgba(40,46,56,.35)');
  }
  function signPanel(k, D, rnd, x, y, w, h, col) {
    const { g } = k, c2 = k.SH(col, k.front * .4, .6);
    if (D.lit) { g.fillStyle = rgb(col, .07 * D.ni); g.fillRect(x - .35, y - .35, w + .7, h + .7); g.fillStyle = rgb(col, .04 * D.ni); g.fillRect(x - .8, y - .8, w + 1.6, h + 1.6); }    
    k.R(x, y, w, h, rgb(D.lit ? mix(c2, col, D.ni * .6) : c2)); g.strokeStyle = rgb(k.SH([50, 54, 60], 0)); g.lineWidth = Math.max(.05, 1.2 / k.ppm); g.strokeRect(x, y, w, h);
    if (h > w * 1.8) {    
      g.fillStyle = rgb(dark(col, .25), .35); for (let q = 1; q < 4; q++) g.fillRect(x, y + h * q / 4 - .03, w, .06);
      g.fillStyle = rgb(light(col, .35), .3); g.fillRect(x + w * .12, y + .1, w * .1, h - .2);
    } else {    
      g.fillStyle = rgb(light(col, .5), .6); const nb = h > 1.6 ? 3 : 2;
      for (let i = 0; i < nb; i++) { const bw = w * (.35 + .45 * rnd()), by = y + h * (i + .7) / (nb + .4); g.fillRect(x + w * (.08 + .25 * rnd()), by - h * .05, bw, h * .1); }
    }
  }
  function signFrame(k, D, rnd, x, y, w, h, col) {
    const { g } = k, fc = rgb(k.SH([88, 92, 98], 0));
    for (const px of [x + .3, x + w - .4]) k.R(px, y, .1, h + 1.2, fc);
    k.R(x, y + h, w, .12, fc); signPanel(k, D, rnd, x + .15, y, w - .3, h, col);
  }
  function aviation(k, D, x, y) {
    const { g } = k; if (D.lit) { const r = .5, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgb([255, 70, 60], .5 * D.ni)); gr.addColorStop(1, rgb([255, 70, 60], 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.fillStyle = rgb(D.lit ? [255, 120, 110] : [196, 70, 60]); g.beginPath(); g.arc(x, y, .1, 0, 6.3); g.fill();
  }
  const snowCap = (k, x, y, w, t) => { const { g } = k; g.fillStyle = rgb(k.SH(SNOW, .5, 1)); g.beginPath(); g.moveTo(x - .05, y); g.quadraticCurveTo(x + w / 2, y - t * 2.2, x + w + .05, y); g.closePath(); g.fill(); };
  function lobby(k, D, rnd, x0, x1, hh, canopyCol) {
    const { g, ppm } = k, w = x1 - x0, gc = k.LT(mix([40, 56, 76], k.sky, .3));
    k.R(x0, -hh, w, hh, rgb(gc));
    if (D.lit) { g.fillStyle = rgb([255, 214, 150], .85 * D.ni); g.fillRect(x0 + .2, -hh + .5, w - .4, hh - .7); g.fillStyle = rgb([255, 244, 214], .35 * D.ni); g.fillRect(x0 + w * .35, -hh + .5, w * .2, hh - .7); }
    else if (D.day > .25) { g.fillStyle = rgb(light(k.sky, .6), .2 * D.day); g.fillRect(x0, -hh, w, hh * .4); }
    g.fillStyle = rgb(k.SH([196, 200, 204], k.front, .3)); for (let x = x0; x <= x1 + .01; x += 2.4) g.fillRect(x - .05, -hh, .1, hh);
    const dx = (x0 + x1) / 2; k.R(dx - 1.5, -2.5, 3, 2.5, rgb(k.SH([36, 42, 54], 0))); if (D.lit) k.R(dx - 1.4, -2.4, 2.8, 2.3, rgb([255, 226, 170], .7 * D.ni)); k.R(dx - .04, -2.5, .08, 2.5, rgb(k.SH([196, 200, 204], 0)));
    k.R(x0 - .3, -hh - .5, w + .6, .5, rgb(k.SH(canopyCol || [236, 236, 232], k.front, .3))); g.fillStyle = 'rgba(12,18,34,.22)'; g.fillRect(x0, -hh, w, .5);
    if (D.snow) snowCap(k, x0 - .3, -hh - .5, w + .6, .3);
    if (k.ppm >= 14) {    
      g.fillStyle = 'rgba(8,14,28,.22)'; g.fillRect(x0 - .3, -hh, w + .6, .12);
      const gcol = D.snow ? [226, 234, 242] : [66, 118, 62];
      for (const px of [x0 + .2, x1 - 1.9]) {
        k.R(px, -.62, 1.7, .62, rgb(k.SH([130, 126, 118], k.front, .2))); k.R(px, -.62, 1.7, .08, rgb(k.SH([156, 152, 144], k.front, .3)));
        for (let q = 0; q < 4; q++) { g.fillStyle = rgb(k.SH(mix(gcol, [30, 70, 40], q * .1), 0, .2)); g.beginPath(); g.ellipse(px + .3 + q * .38, -.82 - (q & 1) * .12, .3, .3, 0, 0, 6.3); g.fill(); }
      }
      if (!D.snow && w > 12) {    
        const bx0 = x0 + 3.2; g.strokeStyle = rgb(k.SH([60, 62, 68], 0), .9); g.lineWidth = Math.max(.04, 1.4 / k.ppm);
        for (let q = 0; q < 5; q++) { const bx = bx0 + q * .62; g.beginPath(); g.arc(bx, -.34, .33, 0, 6.3); g.arc(bx + .78, -.34, .33, 0, 6.3); g.moveTo(bx, -.34); g.lineTo(bx + .35, -.9); g.lineTo(bx + .78, -.34); g.moveTo(bx + .3, -.95); g.lineTo(bx + .5, -.95); g.stroke(); }
        k.R(bx0 - .2, -.08, 3.6, .08, rgb(k.SH([90, 92, 98], 0)));
      }
      const dx2 = (x0 + x1) / 2; k.R(dx2 - 1.6, -.1, 3.2, .1, rgb(k.SH([60, 60, 56], 0))); g.fillStyle = rgb(k.SH([196, 200, 204], 0)); g.fillRect(dx2 - 1.9, -1.05, .07, 1.0); g.fillRect(dx2 + 1.83, -1.05, .07, 1.0);    
    }
  }

  function paintH(k, D, rnd) {
    const { g, ppm } = k, hw = D.wm / 2, v = D.v, n = D.n, fl = D.fl, g0 = D.g0, top = -D.hm, f = k.front, rs = D.snow, wm = D.wm;
    const PALS = HPALS;
    const col = PALS[v][D.pal], accent = SIGNS[(D.v * 2 + D.pal + D.n) % 6];
    const roofY = top;
    if (v === 0) {    
      const base = slab(k, -hw, top, hw, 0, col, f * .5);
      for (let i = 1; i < n; i++) {
        const yb = -(g0 + (i - 1) * fl), yt = yb - fl;
        k.R(-hw, yb - .95, wm, .95, rgb(k.SH([62, 74, 86], f * .4, .2)));
        if (D.dim > .05) { g.fillStyle = 'rgba(150,172,214,.2)'; g.fillRect(-hw, yb - .95, wm, .07); g.fillStyle = 'rgba(150,172,214,.09)'; g.fillRect(-hw, yt, wm, .06); }    
        const gg = g.createLinearGradient(0, yt, 0, yb - .95); gg.addColorStop(0, rgb(k.LT(mix(col, k.sky, .5)), .9)); gg.addColorStop(1, rgb(k.LT(mix(col, [40, 56, 70], .3)), .9)); g.fillStyle = gg; g.fillRect(-hw, yt, wm, fl - .95);
        if (D.lit && rnd() < .55) { const st = -hw + .8 + rnd() * wm * .3, len = Math.min(wm * (.35 + .55 * rnd()), wm - 1.6 - (st + hw + .8)), lc = LITC[rnd() < .7 ? 2 : 1]; for (let bx = st; bx < st + len; bx += 1.6) { if (rnd() < .12) continue; g.fillStyle = rgb(lc, D.ni * (.62 + .3 * rnd())); g.fillRect(bx + .04, yt + .2, 1.52, fl - 1.4); g.fillStyle = rgb([30, 36, 48], .22 * D.ni); g.fillRect(bx + .04, yt + .2, 1.52, .35); } }
      }
      g.fillStyle = D.dim > .05 ? 'rgba(150,172,214,.13)' : 'rgba(30,40,56,.35)'; for (let x = -hw + 1.6; x < hw; x += 1.6) g.fillRect(x - .025, top, .05, D.hm - g0);
      g.save(); g.beginPath(); g.rect(-hw, top, wm, D.hm - g0); g.clip();    
      for (let i = 0; i < 2; i++) { g.fillStyle = rgb(light(k.sky, .8), .09 * D.day); const sx = -hw + wm * (.1 + .4 * i); g.beginPath(); g.moveTo(sx, top); g.lineTo(sx + wm * .22, top); g.lineTo(sx - wm * .1, -g0); g.lineTo(sx - wm * .32, -g0); g.closePath(); g.fill(); }
      g.restore();
      lobby(k, D, rnd, -hw, hw, g0 - .2);
    } else if (v === 1) {    
      slab(k, -hw, top, hw, 0, col, f * .5);
      if (ppm * .25 >= 2.2) { g.fillStyle = 'rgba(40,20,14,.1)'; for (let y = top; y < -g0; y += .25) g.fillRect(-hw, y, wm, .018); }
      const cols = Math.max(2, Math.floor((wm - 3) / 2.7)), cw = (wm - 3) / cols;
      winGrid(k, D, rnd, -hw + .3, top + .9, cols, n - 1, cw, fl, cw - .9, fl * .5, .45, fl * .28, { glass: [60, 76, 96], frame: [236, 236, 230], mode: 'floor', pRow: .45, mull: true });
      g.fillStyle = 'rgba(30,20,14,.28)'; g.fillRect(hw - 2.4, top, 2.4, D.hm - g0); for (let i = 0; i < n - 1; i++) { g.fillStyle = D.lit && rnd() < .5 ? rgb([255, 226, 170], .8 * D.ni) : 'rgba(20,24,36,.55)'; g.fillRect(hw - 1.5, -(g0 + i * fl) - fl * .75, .6, fl * .4); }
      for (let y = -(g0 + fl * 2); y > top; y -= fl * 3) k.R(-hw, y, wm, .2, rgb(k.SH(light(col, .3), f, .2)));
      lobby(k, D, rnd, -hw + 1, hw - 3, g0 - .2);
      signPanel(k, D, rnd, -hw + 2, top + .15, wm * .5, 1.8, accent);
    } else if (v === 2 || v === 3 || v === 7) {    
      const bal = v === 2 || (v === 7 && D.pal !== 1);
      slab(k, -hw, top, hw, 0, col, f * .5);
      const core = 2.8, x0 = -hw + core;
      for (let i = 0; i < n - 1; i++) {
        const yb = -(g0 + i * fl), yt = yb - fl;
        if (bal) {
          const cols = Math.max(2, Math.round((wm - core - .6) / 3.4)), cw = (wm - core - .6) / cols;
          winGrid(k, D, rnd, x0 + .3, yt, cols, 1, cw, fl, cw - 1.2, fl * .5, .6, fl * .12, { glass: [58, 74, 94], frame: [236, 236, 230], mode: 'rand', p: .5, mull: true });
          k.R(x0, yb - 1.05, wm - core, 1.05, rgb(k.SH([240, 240, 236], f, .3))); g.fillStyle = 'rgba(30,36,50,.2)'; for (let x = x0 + .4; x < hw; x += .35) g.fillRect(x, yb - 1.0, .04, .95);
          k.R(x0, yb - .06, wm - core, .22, rgb(k.SH([250, 250, 246], f, .3))); g.fillStyle = 'rgba(12,18,34,.25)'; g.fillRect(x0, yb + .16, wm - core, .2);
        } else {
          k.R(-hw, yb - .1, wm, .22, rgb(k.SH([200, 202, 202], f, .3)));
          k.R(x0, yb - 1.05, wm - core, .06, rgb(k.SH([60, 64, 70], 0))); g.fillStyle = 'rgba(40,46,60,.5)'; for (let x = x0 + .3; x < hw - .3; x += .5) g.fillRect(x, yb - 1.05, .03, .95);
          const cols = Math.max(2, Math.floor((wm - core - .6) / 3.2)), cw = (wm - core - .6) / cols;
          for (let c = 0; c < cols; c++) { const dx = x0 + .3 + c * cw + .3; k.R(dx, yb - 2.1, .95, 2.05, rgb(k.SH(rnd() < .5 ? [84, 70, 62] : [70, 92, 84], 0, .1))); const st = D.lit && rnd() < .5 ? lampPick(rnd) : 0; winGrid(k, D, rnd, x0 + .3 + c * cw + 1.7, yt + .9, 1, 1, 1, 1, .9, .7, 0, 0, { glass: [64, 80, 100], mode: 'rand', p: .5 }); }
        }
      }
      k.R(-hw, top, core, D.hm, rgb(k.SH(dark(col, .08), f, .2))); g.fillStyle = 'rgba(40,40,50,.2)'; g.fillRect(-hw + core - .1, top, .1, D.hm);
      for (let i = 0; i < n - 1; i++) { const yb = -(g0 + i * fl); winGrid(k, D, rnd, -hw + .8, yb - fl * .75, 1, 1, 1, 1, 1.2, .55, 0, 0, { glass: [64, 80, 100], mode: 'rand', p: .35 }); }
      lobby(k, D, rnd, -hw + 1, hw - 1, g0 - .3, [226, 226, 222]);
      k.R(-hw, top - .6, wm, .6, rgb(k.SH(light(col, .3), f, .3)));
    } else if (v === 4) {    
      const pod = Math.min(n, 4) * fl * .96;
      slab(k, -hw, top, hw, 0, col, f * .5);
      const cols = Math.max(4, Math.floor((wm - 1) / 2.4)), cw = (wm - 1) / cols;
      winGrid(k, D, rnd, -hw + .5, top + 1.2, cols, n - 4, cw, fl, cw - .9, fl * .45, .45, fl * .3, { glass: [56, 70, 92], mode: 'rand', p: .5 });
      g.fillStyle = 'rgba(200,210,226,.18)'; for (let x = -hw + .5; x <= hw; x += cw) g.fillRect(x - .06, top, .12, D.hm - pod);
      slab(k, -hw - .4, -pod, hw + .4, 0, [214, 200, 178], f * .5);
      winGrid(k, D, rnd, -hw + .8, -pod + .5, Math.floor((wm - 1.6) / 3), 2, 3, 3.2, 2.0, 2.2, .5, .2, { glass: [60, 76, 96], frame: [246, 242, 232], mode: 'rand', p: .5 });
      lobby(k, D, rnd, -hw + 1, hw - 1, g0 - .3, [150, 120, 90]);
      signPanel(k, D, rnd, -hw + wm * .2, top - 2.6, wm * .6, 2.0, accent);
    } else if (v === 5) {    
      const nf = n, fh = D.hm / nf;
      k.R(-hw, top, wm, D.hm, rgb(k.LT([34, 36, 40])));
      for (let i = 0; i < nf; i++) {
        const yb = -i * fh;
        k.R(-hw, yb - .55, wm, .55, rgb(k.SH([190, 190, 184], f * .5, .2))); g.fillStyle = 'rgba(12,18,34,.2)'; g.fillRect(-hw, yb - .1, wm, .1);
        k.R(-hw, yb - 1.35, wm, .8, rgb(k.SH([176, 176, 170], f * .5, .2)));
        if (rnd() < .9) for (let x = -hw + 1.5; x < hw - 1.5; x += 2.6 + rnd() * 3) { if (rnd() < .6) k.R(x, yb - 2.05, 2.1, .8, rgb(k.LT([[190, 40, 40], [40, 70, 140], [220, 220, 220], [60, 60, 66], [190, 190, 170]][(rnd() * 5) | 0]))); }
        if (D.lit && rnd() < .7) { g.fillStyle = rgb([255, 236, 190], .22 * D.ni); g.fillRect(-hw, yb - fh + .6, wm, fh - 1.8); }
      }
      const pc = [[150, 178, 170], [206, 176, 138], [164, 180, 200]][D.pal], np = Math.max(1, Math.round(wm / 5));    
      for (let i = 0; i < nf; i++) for (let q = 0; q < np; q++) { if (hash(i * 9 + q, 26 + n) < .5) continue; const px = -hw + q * 5 + .2, py = -i * fh - fh, pw = Math.min(4.6, hw - px); if (pw < 1) continue; k.R(px, py + .45, pw, fh - 1.75, rgb(k.SH(pc, f * .5, .2))); g.fillStyle = 'rgba(24,32,44,.32)'; for (let x = px + .25; x < px + pw; x += .5) g.fillRect(x, py + .45, .16, fh - 1.75); }
      k.R(-hw, top - 1.6, 3.4, D.hm + 1.6, rgb(k.SH(light(pc, .35), f, .2))); for (let i = 0; i < nf; i++) k.R(-hw + 1.1, -i * fh - fh * .72, 1.2, fh * .42, D.lit ? rgb([255, 236, 190], .75 * D.ni) : rgb(k.LT(mix([66, 84, 104], k.sky, .5))));
      g.fillStyle = rgb(k.SH([180, 180, 174], f, .2)); for (let x = -hw; x <= hw + .01; x += 5) g.fillRect(x - .2, top, .4, D.hm);
      g.strokeStyle = rgb(k.SH([170, 170, 164], f * .4, .2), .8); g.lineWidth = Math.max(.15, 2 / ppm); g.beginPath(); for (let i = 0; i < nf - 1; i++) { const yb = -i * fh; g.moveTo(hw - 6, yb - .6); g.lineTo(hw, yb - fh - .6); } g.stroke();
      k.R(-hw - .2, top - .5, wm + .4, .5, rgb(k.SH([176, 176, 170], f, .2)));
    } else if (v === 6) {    
      slab(k, -hw, top, hw, 0, col, f * .5);
      g.fillStyle = 'rgba(70,50,36,.16)'; for (let x = -hw; x < hw; x += 3.2) g.fillRect(x, top, .05, D.hm); for (let y = top; y < 0; y += 3.2) g.fillRect(-hw, y, wm, .05);
      winGrid(k, D, rnd, -hw + 2, top + fl * 1.5, Math.floor((wm - 4) / 5.2), 2, 5.2, fl * 1.4, 2.2, 1.8, 1.5, .5, { glass: [74, 88, 108], mode: 'rand', p: .3 });
      signPanel(k, D, rnd, -hw + wm * .08, top + 1.2, wm * .55, 2.2, accent);
      signPanel(k, D, rnd, hw - wm * .22, top + 1.0, wm * .14, D.hm * .5, SIGNS[(D.v + D.n) % 6]);
      for (let i = 0; i < 3; i++) { const bx = -hw + 7.15 + (i * 2 + 1) * 5.2 - .45; if (bx < hw - 4) signPanel(k, D, rnd, bx, top + 4.4, .9, 4.4, SIGNS[[0, 1, 2, 3, 5][(D.v + D.n + i + 2) % 5]]); }
      k.R(-hw, -g0 - .35, wm, .35, rgb(k.SH(accent, f * .4, .4)));
      lobby(k, D, rnd, -hw + 1.5, hw - 1.5, g0 - .4, [200, 60, 50]);
    }
     
    if (v !== 5) { k.R(-hw - .2, top - .8, wm + .4, .8, rgb(k.SH(light(col, .25), f, .3))); g.fillStyle = 'rgba(12,18,34,.2)'; g.fillRect(-hw, top - .15, wm, .15); }
    const ry = top - (v === 5 ? .5 : .8);
    if (rs) { snowCap(k, -hw - .2, ry, wm + .4, .45); }
    const nA = 2 + Math.floor(wm / 12);
    if (v !== 7) for (let i = 0; i < nA; i++) { const ax = -hw + 1.5 + (wm - 4) * (i + rnd() * .4) / nA; acUnit(k, ax, ry, 1.6); if (rs) snowCap(k, ax, ry - .8, 1.6, .15); }
    if (v !== 5 && v !== 7) waterTank(k, hw - 3.2, ry, 1.2, 2.2);
    if (v === 0 || v === 4 || v === 1) { const px = -hw + wm * .6; k.R(px, ry - 6.5, .1, 6.5, rgb(k.SH([88, 92, 98], 0))); for (let j = 1; j < 4; j++) k.R(px - .7 + j * .12, ry - 1.5 * j - 1.5, 1.4 - j * .24, .06, rgb(k.SH([88, 92, 98], 0))); }
    if (v === 0 || v === 2 || v === 3) { const pw = wm * .28; k.R(-hw + wm * .3, ry - 2.6, pw, 2.6, rgb(k.SH(light(col, .08), f, .3))); g.fillStyle = 'rgba(12,18,34,.18)'; g.fillRect(-hw + wm * .3, ry - 2.6, pw, .3); if (rs) snowCap(k, -hw + wm * .3, ry - 2.6, pw, .35); }
    if (v === 0 && wm >= 20) signFrame(k, D, rnd, -hw + 1.5, ry - 5.2, 6.6, 2.6, accent);
    if (D.hm >= 28) aviation(k, D, v === 7 ? 0 : hw - .8, ry - (v === 7 ? 8 : 6.5));
    if (v === 7) { k.R(-.06, ry - 8, .12, 8, rgb(k.SH([88, 92, 98], 0))); }
    if (D.dim > .02) {    
      const a = Math.min(.3, D.dim * 1.1); g.fillStyle = rgb([190, 206, 240], a); const lw2 = Math.max(.12, 1.5 / ppm);
      g.fillRect(-hw, top, lw2, D.hm); g.fillRect(hw - lw2, top, lw2, D.hm); g.fillRect(-hw - .2, top - .8, wm + .4, lw2);
    }
  }
   
  function paintD(k, D, rnd) {
    const { g, ppm } = k, hw = D.wm / 2, f = k.front, rs = D.snow; let x = -hw;
    const WALLS = [[[226, 206, 180], [236, 226, 206], [200, 190, 176]], [[196, 218, 196], [226, 226, 214], [214, 206, 190]], [[172, 112, 92], [188, 150, 112], [150, 150, 154]], [[130, 98, 74], [112, 92, 76], [146, 112, 80]]];
    D.units.forEach((u, i) => {
      const uw = u.uw, x0 = x, x1 = x + uw, top = -u.h, st = u.st, wc = WALLS[st][(D.pal + i) % 3], nf = u.nf;
      const base = slab(k, x0, top, x1, 0, wc, f * .5);
      if (st === 3) { g.fillStyle = 'rgba(20,12,6,.16)'; for (let y = top; y < 0; y += .2) { if (ppm * .2 < 2) break; g.fillRect(x0, y, uw, .02); } }
      if (st === 2 && ppm * .25 >= 2.2) { g.fillStyle = 'rgba(40,20,14,.1)'; for (let y = top; y < 0; y += .25) g.fillRect(x0, y, uw, .018); }
       
      for (let j = 1; j < nf; j++) {
        const yb = -(3.6 + (j - 1) * 3.05), yt = yb - 3.05, cols = uw > 6.5 ? 3 : 2, cw = (uw - .8) / cols;
        const gw = st === 3 ? cw * .46 : cw - 1.0, gh = st === 3 ? 1.5 : 1.35;
        winGrid(k, D, rnd, x0 + .4, yt + .4, cols, 1, cw, 1.5, gw, gh, (cw - gw) / 2, 0, { glass: [60, 76, 96], frame: st === 3 ? [150, 120, 88] : [240, 240, 234], mode: 'rand', p: .5, mull: true });
        k.R(x0, yb - .08, uw, .16, rgb(k.SH(light(wc, .3), f, .3)));
        if (st !== 3 && rnd() < .55) acUnit(k, x0 + .6 + rnd() * (uw - 2.4), yb - .02, 1.2);
        if (st === 1) { k.R(x0, yb - 1.0, uw, .06, rgb(k.SH([60, 64, 70], 0))); g.fillStyle = 'rgba(40,46,60,.5)'; for (let xx = x0 + .2; xx < x1; xx += .4) g.fillRect(xx, yb - 1.0, .03, .95); }
      }
       
      if (st === 0 || st === 2) {    
        const sx0 = x0 + .35, sx1 = x1 - .35, sg = k.LT(mix([54, 70, 90], k.sky, .3));
        k.R(sx0, -2.6, sx1 - sx0, 2.5, rgb(sg));
        if (D.lit) { g.fillStyle = rgb(rnd() < .6 ? [255, 214, 150] : [240, 248, 255], .85 * D.ni); g.fillRect(sx0 + .1, -2.5, sx1 - sx0 - .2, 2.2); g.fillStyle = 'rgba(40,30,20,.3)'; for (let xx = sx0 + .6; xx < sx1 - .5; xx += 1.2 + rnd()) g.fillRect(xx, -1.5, .5, 1.4); }
        else if (D.day > .25) { g.fillStyle = rgb(light(k.sky, .6), .2 * D.day); g.fillRect(sx0, -2.6, sx1 - sx0, 1); }
        k.R(sx0 + (rnd() < .5 ? 0 : (sx1 - sx0) - 1.1), -2.4, 1.1, 2.3, rgb(k.SH([60, 54, 50], 0, .1)));
        const ac = SIGNS[(D.v + i * 2 + D.pal) % 6], ac2 = [250, 250, 246];
        const sh = -3.5, stripes = Math.max(4, Math.floor(uw / .55));
        for (let q = 0; q < stripes; q++) { g.fillStyle = rgb(k.SH(q & 1 ? ac2 : ac, f * .4, .4)); g.fillRect(x0 + q * uw / stripes, sh, uw / stripes + .01, .75); }
        g.fillStyle = rgb(k.SH(ac, f * .4, .4)); for (let q = 0; q < stripes; q += 2) { g.beginPath(); g.arc(x0 + (q + .5) * uw / stripes, sh + .75, uw / stripes * .5, 0, Math.PI); g.fill(); }
        g.fillStyle = 'rgba(12,18,34,.25)'; g.fillRect(x0, sh + .75, uw, .35);
        signPanel(k, D, rnd, x0 + .3, -4.75, uw - .6, .95, SIGNS[(D.v + i * 3) % 6]);
        if (rs) snowCap(k, x0, sh, uw, .12);
      } else if (st === 1) {    
        const nd = Math.max(2, Math.floor(uw / 2.3)), dw = uw / nd;
        for (let c = 0; c < nd; c++) { k.R(x0 + c * dw + dw * .25, -2.05, .95, 2.05, rgb(k.SH([84, 80, 76], 0, .1))); winGrid(k, D, rnd, x0 + c * dw + dw * .25 + 1.15, -2.3, 1, 1, 1, 1, .9, .9, 0, 0, { glass: [64, 80, 100], mode: 'rand', p: .5 }); }
        if (nf > 1) { g.strokeStyle = rgb(k.SH([120, 40, 36], 0), .9); g.lineWidth = Math.max(.1, 1.5 / ppm); g.beginPath(); g.moveTo(x1 - 2.4, -.2); g.lineTo(x1 - .2, -3.4); g.stroke(); k.R(x1 - 2.4, -3.45, 2.6, .12, rgb(k.SH([120, 40, 36], 0))); for (let q = 0; q < 8; q++) k.R(x1 - 2.2 + q * .26, -.2 - q * .4 - 0, .22, .05, rgb(k.SH([90, 90, 94], 0))); }
      } else {    
        const nd = Math.max(2, Math.floor(uw / 2.6)), dw = uw / nd;
        for (let c = 0; c < nd; c++) { const dx = x0 + c * dw + dw * .18; k.R(dx, -2.05, 1.2, 2.05, rgb(k.SH([96, 70, 52], 0, .1))); g.fillStyle = 'rgba(20,12,6,.35)'; g.fillRect(dx + .6, -2.05, .04, 2.05); const wx = dx + 1.45; winGrid(k, D, rnd, wx, -2.0, 1, 1, 1, 1, dw - 1.9, 1.3, 0, 0, { glass: [64, 80, 100], frame: [150, 120, 88], mode: 'rand', p: .55 }); }
        g.fillStyle = rgb(k.SH(rs ? SNOW : [150, 88, 62], 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(x0 - .2, -3.05); g.lineTo(x1 + .2, -3.05); g.lineTo(x1 + .5, -2.5); g.lineTo(x0 - .5, -2.5); g.closePath(); g.fill();
      }
       
      k.R(x0 - .05, top - .5, uw + .1, .5, rgb(k.SH(st === 3 ? [110, 78, 60] : light(wc, .2), f, .3))); if (rs) snowCap(k, x0, top - .5, uw, .5);
       
      k.R(x1 - .35, top, .08, Math.max(1, u.h - 3.8), rgb(k.SH([196, 198, 200], f, .2)));
      g.fillStyle = 'rgba(12,18,34,.32)'; g.fillRect(x1 - .03, top - .5, .06, u.h + .5); if (i > 0) { g.fillStyle = 'rgba(12,18,34,.12)'; g.fillRect(x0, top, .4, u.h); }
      if (st === 0 && nf === 3 && rnd() < .6) { g.fillStyle = rgb(k.SH([90, 96, 104], 0)); k.R(x0 + uw * .3, top - 3, .08, 2.5, rgb(k.SH([90, 96, 104], 0))); }
      x = x1;
    });
  }
  function paintF(k, D, rnd) {
    const { g, ppm } = k, hw = D.wm / 2, f = k.front, rs = D.snow, v = D.v, wm = D.wm, hm = D.hm;
    const cc = [[168, 190, 206], [176, 178, 172], [196, 200, 204], [150, 170, 188], [196, 186, 168], [180, 178, 186], [232, 234, 236], [140, 120, 96]][v];
    const wallc = mix(cc, [150, 150, 150], D.pal * .08);
    const corr = (x0, y0, x1, y1, col) => { slab(k, x0, y0, x1, y1, col, f * .5); if (ppm * .3 >= 2.2) { g.fillStyle = 'rgba(30,40,50,.13)'; for (let x = x0 + .3; x < x1; x += .3) g.fillRect(x, y0, .03, y1 - y0); } };
    const shutter = (x, w2, h2) => { k.R(x - .12, -h2 - .12, w2 + .24, h2 + .12, rgb(k.SH([226, 226, 222], f, .3))); k.R(x, -h2, w2, h2, rgb(k.SH([176, 182, 186], f * .5, .2))); g.fillStyle = 'rgba(30,36,46,.3)'; for (let y = -h2 + .18; y < 0; y += .2) { if (ppm * .2 < 2) break; g.fillRect(x, y, w2, .025); } };
    const stack = (x, hh, r, b0 = -hm + 1) => { const sc = k.SH([196, 192, 184], f * .5, .2), gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, rgb(dark(sc, .15))); gr.addColorStop(.4, rgb(light(sc, .2))); gr.addColorStop(1, rgb(dark(sc, .3))); g.fillStyle = gr; g.beginPath(); g.moveTo(x - r, b0); g.lineTo(x - r * .62, -hh); g.lineTo(x + r * .62, -hh); g.lineTo(x + r, b0); g.closePath(); g.fill(); for (let y = hh * .22; y < hh - hm * .6; y += hh * .26) { g.fillStyle = 'rgba(160,50,40,.55)'; g.fillRect(x - r * (1 - (y / hh) * .38), -hm - y + hm * .5, r * 2 * (1 - (y / hh) * .38), hh * .06); } k.R(x - r * .72, -hh - .3, r * 1.44, .3, rgb(k.SH([80, 80, 84], 0))); };
    const tank = (x, r, hh, col) => { const tc = k.SH(col, f * .5, .2), gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, rgb(dark(tc, .15))); gr.addColorStop(.35, rgb(light(tc, .3))); gr.addColorStop(1, rgb(dark(tc, .28))); g.fillStyle = gr; g.fillRect(x - r, -hh, r * 2, hh); g.fillStyle = rgb(dark(tc, .1)); g.beginPath(); g.ellipse(x, -hh, r, r * .3, 0, Math.PI, 2 * Math.PI); g.fill(); for (let y = 1; y < hh; y += 1.6) k.R(x - r, -y, r * 2, .05, 'rgba(30,36,46,.3)'); if (rs) snowCap(k, x - r * .8, -hh - r * .1, r * 1.6, .3); };
    const pipes = (x0, x1, y) => { g.strokeStyle = rgb(k.SH([96, 100, 108], 0)); g.lineWidth = Math.max(.12, 1.6 / ppm); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.moveTo(x0, y + .5); g.lineTo(x1, y + .5); g.stroke(); for (let x = x0 + 1; x < x1; x += 3.2) k.R(x, y, .12, -y, rgb(k.SH([90, 94, 100], 0))); };
    const lights = (cx, hh) => { if (D.lit) for (let i = 0; i < 3; i++) { const x = cx + (i - 1) * wm * .25, gr = g.createRadialGradient(x, -hh, 0, x, -hh, 2.2); gr.addColorStop(0, rgb([255, 228, 170], .55 * D.ni)); gr.addColorStop(1, rgb([255, 228, 170], 0)); g.fillStyle = gr; g.fillRect(x - 2.2, -hh - 2.2, 4.4, 4.4); g.fillStyle = rgb([255, 244, 214], D.ni); g.beginPath(); g.arc(x, -hh, .12, 0, 6.3); g.fill(); } };
    if (v === 0) {    
      const bw = wm - 6; corr(-hw, -hm, -hw + bw, 0, wallc);
      winGrid(k, D, rnd, -hw + 1, -hm + 1.2, Math.floor((bw - 2) / 3), 1, 3, 2, 2.2, 1.6, .4, 0, { glass: [64, 80, 100], mode: 'rand', p: .5, frame: [226, 226, 222] });
      shutter(-hw + bw * .55, 4, 4.2); const teeth = Math.max(3, Math.round(bw / 6));
      for (let i = 0; i < teeth; i++) { const tx = -hw + i * bw / teeth, tw = bw / teeth; g.fillStyle = rgb(k.SH(rs ? SNOW : [120, 124, 130], 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(tx, -hm); g.lineTo(tx + tw, -hm - 2.8); g.lineTo(tx + tw, -hm); g.closePath(); g.fill(); g.fillStyle = rgb(k.LT(mix([70, 90, 110], k.sky, .45))); g.beginPath(); g.moveTo(tx, -hm); g.lineTo(tx, -hm - 2.6); g.lineTo(tx + tw, -hm - 2.8); g.lineTo(tx + tw * .06, -hm); g.closePath(); g.fill(); if (D.lit) { g.fillStyle = rgb([255, 232, 180], .5 * D.ni); g.fillRect(tx + .1, -hm - 2.4, tw - .3, 1.4); } }
      stack(hw - 2.4, D.hm + D.top - 2, 1.5, 0);    
      k.R(hw - 5.8, -4.2, 2.4, 4.2, rgb(k.SH([176, 168, 156], f * .4, .2)));
      if (D.chim > 30) aviation(k, D, hw - 2.4, -D.chim - .3);
    } else if (v === 1) {    
      corr(-hw, -hm, hw, 0, wallc);
      const rg = g.createLinearGradient(0, -hm - 2.4, 0, -hm); rg.addColorStop(0, rgb(k.SH(rs ? SNOW : [150, 154, 160], 0, rs ? 1 : 0))); rg.addColorStop(1, rgb(k.SH(rs ? SNOW_SH : [120, 124, 130], -.3, rs ? 1 : 0))); g.fillStyle = rg; g.beginPath(); g.moveTo(-hw - .4, -hm + .1); g.lineTo(-hw + 1, -hm - 2.4); g.lineTo(hw - 1, -hm - 2.4); g.lineTo(hw + .4, -hm + .1); g.closePath(); g.fill();
      k.R(-hw - .3, -hm, wm + .6, .35, rgb(k.SH([226, 226, 222], f, .3)));
      const nd = Math.max(2, Math.floor(wm / 12)); for (let i = 0; i < nd; i++) shutter(-hw + (i + .5) * wm / nd - 2.2, 4.4, 4.6);
      k.R(-hw, -1.1, wm, 1.1, rgb(k.SH([156, 156, 150], f * .5, .2))); g.fillStyle = 'rgba(30,34,40,.25)'; g.fillRect(-hw, -1.1, wm, .1);
      lights(0, 5.4);
    } else if (v === 2) {    
      const bw = wm * .55; corr(-hw, -hm, -hw + bw, 0, wallc);
      winGrid(k, D, rnd, -hw + 1, -hm + 1.4, Math.floor((bw - 2) / 3.2), 1, 3.2, 2, 2.2, 1.5, .5, 0, { glass: [64, 80, 100], mode: 'rand', p: .5, frame: [226, 226, 222] });
      shutter(-hw + 1.6, 3.6, 4.2);
      g.fillStyle = rgb(k.SH(rs ? SNOW : [130, 134, 140], 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(-hw - .3, -hm); g.lineTo(-hw + bw * .5, -hm - 2.2); g.lineTo(-hw + bw + .3, -hm); g.closePath(); g.fill();
      for (let i = 0; i < 3; i++) { const sx = -hw + bw + 3 + i * 3.7, shh = hm + 5 + (i === 1 ? 2 : 0); tank(sx, 1.6, shh, [204, 206, 206]); g.fillStyle = rgb(k.SH([150, 62, 54], f * .4, .2)); g.beginPath(); g.moveTo(sx - 1.65, -shh); g.bezierCurveTo(sx - 1.6, -shh - 1.7, sx + 1.6, -shh - 1.7, sx + 1.65, -shh); g.closePath(); g.fill(); }
      g.strokeStyle = rgb(k.SH([120, 124, 130], 0)); g.lineWidth = Math.max(.2, 2.4 / ppm); g.beginPath(); g.moveTo(-hw + bw, -hm - .5); g.lineTo(-hw + bw + 11.5, -hm - 8.8); g.stroke();
    } else if (v === 3) {    
      for (let i = 0; i < 3; i++) tank(-hw + 4 + i * 6.4, 2.6 - i * .3, hm - 1 + (i === 1 ? 1.5 : 0), i === 1 ? [226, 228, 228] : [196, 204, 210]);
      pipes(-hw + 1, hw - 1, -1.2);
      const bx = hw - 12; corr(bx, -5.6, hw, 0, wallc); k.R(bx - .3, -5.9, 12.6, .35, rgb(k.SH([200, 200, 196], f, .3))); shutter(bx + 1.5, 3.6, 3.6); winGrid(k, D, rnd, bx + 6, -4.6, 2, 1, 2.6, 2, 1.8, 1.4, 0, 0, { glass: [64, 80, 100], mode: 'rand', p: .5 });
      lights(0, 2.6);
    } else if (v === 4) {    
      const bw = wm * .6; corr(-hw, -hm, -hw + bw, 0, wallc); k.R(-hw - .3, -hm, bw + .6, .3, rgb(k.SH([230, 230, 226], f, .3)));
      const dn = Math.max(3, Math.floor(bw / 6)); for (let i = 0; i < dn; i++) { shutter(-hw + 1 + i * (bw - 2) / dn, 3.4, 3.8); k.R(-hw + 1 + i * (bw - 2) / dn - .2, -1.15, 3.8, 1.15, rgb(k.SH([156, 156, 150], f * .5, .2))); }
      for (let i = 0; i < 3; i++) for (let j = 0; j <= (i === 1 ? 1 : 0); j++) { const cx = -hw + bw + 1.6 + i * 6.2, cy = -j * 2.7, cc2 = [[176, 62, 52], [52, 90, 150], [64, 130, 92], [210, 168, 60]][(i * 2 + j + D.pal) % 4]; k.R(cx, cy - 2.6, 6, 2.6, rgb(k.SH(cc2, f * .4, .2))); g.fillStyle = 'rgba(20,24,30,.28)'; for (let x = cx + .4; x < cx + 6; x += .4) g.fillRect(x, cy - 2.6, .05, 2.6); if (rs) snowCap(k, cx, cy - 2.6, 6, .14); }
      lights(-hw + bw / 2, hm - 1);
    } else if (v === 5) {    
      corr(-hw, -hm, hw, 0, wallc); k.R(-hw - .3, -hm - .5, wm + .6, .5, rgb(k.SH([120, 122, 130], 0)));
      for (let y = -hm + 1.5; y < -4; y += .45) { if (ppm * .45 < 2.4) break; k.R(-hw + wm * .55, y, wm * .38, .18, 'rgba(30,36,46,.5)'); }
      shutter(-hw + 2, 5, 5.2); winGrid(k, D, rnd, -hw + 8.5, -hm + 1.5, Math.floor((wm * .5 - 8) / 3), 1, 3, 2, 2.2, 1.4, 0, 0, { glass: [64, 80, 100], mode: 'rand', p: .5 });
      stack(hw - 3.2, hm + D.top - 2, 1.4); if (D.chim > 30) aviation(k, D, hw - 3.2, -hm - D.top + 1.7);
      g.strokeStyle = rgb(k.SH([130, 134, 140], 0)); g.lineWidth = Math.max(.2, 2.6 / ppm); g.beginPath(); g.moveTo(hw - 9, -hm - .4); g.lineTo(hw - 3.2, -hm - 1.4); g.stroke();
    } else if (v === 6) {    
      corr(-hw, -hm, hw, 0, wallc); k.R(-hw - .2, -hm - .5, wm + .4, .5, rgb(k.SH([210, 212, 214], f, .3)));
      for (let i = 0; i < 3; i++) { const ux = -hw + 3 + i * wm * .28; k.R(ux, -hm - 2.2, 4.6, 1.7, rgb(k.SH([214, 216, 216], f * .4, .2))); g.fillStyle = rgb(k.SH([66, 70, 76], 0)); g.beginPath(); g.arc(ux + 1.3, -hm - 1.4, .62, 0, 6.3); g.arc(ux + 3.3, -hm - 1.4, .62, 0, 6.3); g.fill(); if (rs) snowCap(k, ux, -hm - 2.2, 4.6, .2); }
      shutter(-hw + 2, 3.8, 4.2); shutter(-hw + 7, 3.8, 4.2); k.R(hw - 6, -5, 3.4, 5, rgb(k.SH([196, 198, 200], f * .5, .2))); winGrid(k, D, rnd, hw - 12, -5.2, 2, 1, 2.6, 2, 1.8, 1.4, 0, 0, { glass: [64, 80, 100], mode: 'rand', p: .5 });
      const px = hw - 8; k.R(px, -hm - 4.6, .6, 4.6, rgb(k.SH([196, 192, 184], f * .5, .2)));
      lights(-hw + 8, 4.8);
    } else {    
      const sw = wm * .5; k.R(-hw, -hm, sw, hm, rgb(k.LT([44, 36, 30])));
      for (const px of [-hw + .2, -hw + sw / 2, -hw + sw - .2]) k.R(px - .15, -hm, .3, hm, rgb(k.SH([120, 90, 64], f * .4, .2)));
      g.fillStyle = rgb(k.SH(rs ? SNOW : [118, 122, 128], 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(-hw - .6, -hm + .2); g.lineTo(-hw + sw + .6, -hm - 1.8); g.lineTo(-hw + sw + .6, -hm - 1.4); g.lineTo(-hw - .6, -hm + .6); g.closePath(); g.fill();
      for (let i = 0; i < 4; i++) { const lx = -hw + sw + 1.2 + i * (wm - sw - 2) / 4, lw2 = (wm - sw - 2) / 4 - .4, lh = 1.4 + 1.2 * rnd() + (i & 1) * .6; g.fillStyle = rgb(k.SH([156, 112, 70], f * .4, .2)); g.fillRect(lx, -lh, lw2, lh); g.fillStyle = 'rgba(40,24,12,.4)'; for (let y = -lh + .3; y < 0; y += .34) g.fillRect(lx, y, lw2, .04); g.fillStyle = rgb(k.SH([196, 156, 108], f * .4, .3)); for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(lx + lw2 * (q + .5) / 3, -lh * .7 * (.4 + rnd() * .5), .22, 0, 6.3); g.fill(); } if (rs) snowCap(k, lx, -lh, lw2, .2); }
      k.R(-hw + sw * .2, -hm - 1, .4, hm + 1, rgb(k.SH([196, 150, 40], 0))); k.R(-hw + sw * .2, -hm - 1.2, sw * .7, .35, rgb(k.SH([196, 150, 40], 0)));
    }
    g.fillStyle = rgb(k.SH([156, 156, 150], f * .4, .2)); g.fillRect(-hw - .6, -.15, wm + 1.2, .15);
  }
  function paintP(k, D, rnd) {
    const { g, ppm } = k, hw = D.wm / 2, f = k.front, rs = D.snow, v = D.v, wm = D.wm, hm = D.hm, n = D.n;
    const pc = [[[226, 218, 198], [214, 206, 188], [232, 228, 214]], [[178, 112, 90], [168, 124, 98], [190, 160, 126]], [[238, 238, 234], [228, 232, 236], [236, 230, 218]], [[206, 200, 186], [194, 190, 180], [218, 206, 184]], [[218, 220, 222], [206, 212, 218], [228, 224, 214]], [[226, 224, 216], [214, 218, 214], [230, 226, 206]], [[238, 238, 234], [232, 234, 236], [240, 234, 222]], [[216, 206, 188], [204, 200, 190], [226, 222, 210]]][v][D.pal];
    const flag = (x, hh) => { k.R(x - .05, -hh, .1, hh, rgb(k.SH([196, 198, 200], 0))); k.R(x + .05, -hh, 1.3, .8, rgb(k.SH([232, 232, 228], f * .5, .3))); g.fillStyle = rgb(k.SH([200, 60, 56], 0)); g.beginPath(); g.arc(x + .7, -hh + .4, .22, 0, 6.3); g.fill(); };
    const parapet = (x0, x1, y, hh) => { k.R(x0 - .2, y - hh, x1 - x0 + .4, hh, rgb(k.SH(light(pc, .2), f, .3))); g.fillStyle = 'rgba(12,18,34,.2)'; g.fillRect(x0, y - .12, x1 - x0, .12); if (rs) snowCap(k, x0 - .2, y - hh, x1 - x0 + .4, .4); };
    const gym = (x0, x1, base) => {    
      const w2 = x1 - x0, rh = 3.4, wh = 6.4;
      slab(k, x0, -wh, x1, 0, [214, 214, 208], f * .5);
      for (let x = x0 + 1; x < x1 - 1; x += 3) { winGrid(k, D, rnd, x, -wh + 1.3, 1, 1, 1, 1, 1.9, 1.5, 0, 0, { glass: [74, 90, 110], mode: 'rand', p: .5 }); }
      const rg = g.createLinearGradient(0, -wh - rh, 0, -wh); rg.addColorStop(0, rgb(k.SH(rs ? SNOW : [150, 160, 170], .3, rs ? 1 : 0))); rg.addColorStop(1, rgb(k.SH(rs ? SNOW_SH : [110, 120, 132], -.3, rs ? 1 : 0)));
      g.fillStyle = rg; g.beginPath(); g.moveTo(x0 - .3, -wh); g.bezierCurveTo(x0 + w2 * .2, -wh - rh * 1.4, x1 - w2 * .2, -wh - rh * 1.4, x1 + .3, -wh); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(30,40,50,.2)'; g.lineWidth = Math.max(.04, 1 / ppm); for (let x = x0 + .8; x < x1; x += .8) { g.beginPath(); g.moveTo(x, -wh - .1); g.lineTo(x, -wh - rh * 1.02 * Math.sin(Math.PI * (x - x0) / w2) * .85); g.stroke(); }
      k.R(x0 + w2 / 2 - 1.6, -2.7, 3.2, 2.7, rgb(k.SH([60, 66, 74], 0))); if (D.lit) k.R(x0 + w2 / 2 - 1.5, -2.6, 3, 2.5, rgb([255, 224, 170], .7 * D.ni));
    };
    if (v === 0 || v === 1 || v === 7) {    
      const bw = wm * .72, x0 = -hw, nfl = n;
      slab(k, x0, -hm, x0 + bw, 0, pc, f * .5);
      const cols = Math.floor((bw - 8) / 3.2), cw = (bw - 8) / cols;
      for (let j = 0; j < nfl; j++) { const yb = -j * 3.6 - .2; k.R(x0, yb - .15, bw, .3, rgb(k.SH(light(pc, .3), f, .3))); winGrid(k, D, rnd, x0 + 1, yb - 3.2, cols, 1, cw, 3.6, cw - .5, 1.9, .25, .45, { glass: [70, 86, 106], frame: [240, 240, 234], mode: 'rand', p: .3, mull: true }); winGrid(k, D, rnd, x0 + 1 + cols * cw + 3.2, yb - 3.2, 1, 1, 3, 3, 2.2, 1.6, .4, .7, { glass: [70, 86, 106], mode: 'rand', p: .3 }); }
      const cx = x0 + bw * .5 - 2; k.R(cx, -hm - 1.4, 4, hm + 1.4, rgb(k.SH(light(pc, .06), f, .3))); winGrid(k, D, rnd, cx + .8, -hm + .6, 1, nfl, 1, 3.6, 2.4, 1.4, 0, .6, { glass: [70, 86, 106], mode: 'rand', p: .5 });
      lobby(k, D, rnd, cx - .6, cx + 4.6, 3.4, [226, 226, 222]); parapet(x0, x0 + bw, -hm, .7); parapet(cx, cx + 4, -hm - 1.4, .5);
      flag(x0 + bw + 1.2, hm + 2);
      gym(x0 + bw + 3, hw - 1, 0);
      g.strokeStyle = rgb(k.SH([66, 70, 76], 0), .7); g.lineWidth = Math.max(.05, .9 / ppm); const nx = hw + 1.6; k.R(nx, -9, .12, 9, rgb(k.SH([66, 70, 76], 0))); k.R(nx + 2.6, -9, .12, 9, rgb(k.SH([66, 70, 76], 0))); g.beginPath(); for (let y = -8.8; y < -.2; y += .55) { g.moveTo(nx, y); g.lineTo(nx + 2.7, y); } for (let x = nx; x < nx + 2.7; x += .55) { g.moveTo(x, -9); g.lineTo(x, 0); } g.stroke();
    } else if (v === 2 || v === 6) {    
      const bw = wm * .62; slab(k, -hw + wm * .12, -hm, -hw + wm * .12 + bw, 0, pc, f * .5); const bx = -hw + wm * .12, cols = Math.floor((bw - 2) / 2.6), cw = (bw - 2) / cols;
      for (let j = 1; j < n; j++) winGrid(k, D, rnd, bx + 1, -hm + (j - 1) * 3.7 + .5, cols, 1, cw, 3.7, cw - .8, 1.7, .4, .7, { glass: [70, 86, 106], frame: [240, 240, 236], mode: 'rand', p: .4 });
      g.fillStyle = rgb(k.SH([60, 130, 170], 0)); g.fillRect(bx, -hm + (n - 1) * 3.7 * 0 + .2, bw, .35);
      parapet(bx, bx + bw, -hm, .8); waterTank(k, bx + bw * .7, -hm - .8, 1.5, 2.2); for (let i = 0; i < 3; i++) acUnit(k, bx + 2 + i * 3, -hm - .8, 1.8);
      const lw = wm * .4; slab(k, -hw, -5.4, -hw + wm * .14, 0, [226, 226, 220], f * .5); const ax = bx + bw; slab(k, ax, -6.2, hw, 0, [230, 230, 224], f * .5);
      winGrid(k, D, rnd, ax + .8, -5.6, Math.floor((hw - ax - 2) / 3), 1, 3, 3, 1.9, 1.9, .5, .4, { glass: [70, 86, 106], mode: 'rand', p: .5 }); parapet(ax, hw, -6.2, .6);
      lobby(k, D, rnd, bx + bw * .3, bx + bw * .7, 3.6, [226, 226, 222]); k.R(bx + bw * .3 - 2, -4.6, bw * .4 + 4, .45, rgb(k.SH([240, 240, 236], f, .3))); for (const px of [bx + bw * .3 - 1.8, bx + bw * .7 + 1.4]) k.R(px, -4.4, .3, 4.4, rgb(k.SH([220, 220, 216], f, .3)));
      if (hm > 14) aviation(k, D, bx + bw - 1, -hm - 1.2);
    } else if (v === 3) {    
      slab(k, -hw, -hm, hw, 0, pc, f * .5); const cols = Math.floor((wm - 4) / 3.4), cw = (wm - 4) / cols;
      for (let j = 0; j < n; j++) winGrid(k, D, rnd, -hw + 2, -hm + .9 + j * 3.6, cols, 1, cw, 3.6, cw - 1.1, 2.0, .55, .2, { glass: [70, 86, 106], frame: [240, 238, 230], mode: 'rand', p: .3, mull: true });
      k.R(-hw - .3, -hm - .5, wm + .6, .6, rgb(k.SH(light(pc, .3), f, .3))); if (rs) snowCap(k, -hw - .3, -hm - .5, wm + .6, .5);
      const tw = 6, tx = -tw / 2; slab(k, tx, -hm - 4.6, tx + tw, -hm, light(pc, .08), f * .5); winGrid(k, D, rnd, tx + 1.2, -hm - 3.6, 1, 1, 1, 1, 3.6, 2.4, 0, 0, { glass: [70, 86, 106], mode: 'rand', p: .5, frame: [240, 238, 230] }); k.R(tx - .3, -hm - 5.2, tw + .6, .6, rgb(k.SH(light(pc, .3), f, .3))); flag(0, hm + 11);
      const pw = 11; for (let i = 0; i < 5; i++) k.R(-pw / 2 + i * pw / 4 - .25, -6.4, .5, 6.4, rgb(k.SH([238, 236, 228], f, .3))); k.R(-pw / 2 - .8, -6.8, pw + 1.6, .6, rgb(k.SH([226, 224, 216], f, .3))); if (rs) snowCap(k, -pw / 2 - .8, -6.8, pw + 1.6, .4); k.R(-pw / 2 + .3, -6.2, pw - .6, 6.1, rgb(k.LT([44, 50, 62]), .75)); if (D.lit) { g.fillStyle = rgb([255, 220, 160], .6 * D.ni); g.fillRect(-pw / 2 + .5, -5.6, pw - 1, 5.4); }
    } else if (v === 4) {    
      gym(-hw + 3, hw - 3, 0); parapet(-hw, -hw + 3, -3, .4); k.R(-hw, -3, 3, 3, rgb(k.SH([226, 224, 216], f * .5, .2))); flag(-hw + 1.5, 9);
    } else {    
      slab(k, -hw, -hm, hw, 0, pc, f * .5);
      const gw2 = wm * .6, gx = -hw + wm * .15; g.fillStyle = rgb(k.LT(mix([60, 80, 100], k.sky, .5))); g.fillRect(gx, -hm + 1.8, gw2, hm - 2.4); if (D.lit) { g.fillStyle = rgb([255, 224, 170], .8 * D.ni); g.fillRect(gx + .2, -hm + 2.0, gw2 - .4, hm - 2.8); }
      g.fillStyle = 'rgba(30,40,56,.4)'; for (let x = gx; x <= gx + gw2 + .01; x += 2.4) g.fillRect(x - .05, -hm + 1.8, .1, hm - 2.4);
      g.fillStyle = rgb(k.SH(rs ? SNOW : [104, 112, 124], 0, rs ? 1 : 0)); g.beginPath(); g.moveTo(-hw - .8, -hm); g.lineTo(-hw - .8, -hm - 1.6); g.lineTo(hw + .8, -hm - 3.6); g.lineTo(hw + .8, -hm); g.closePath(); g.fill();
      lobby(k, D, rnd, hw - wm * .14, hw - .5, 3.2, [226, 226, 222]);
    }
    k.R(-hw - 1, -.15, wm + 2, .15, rgb(k.SH([176, 176, 170], f * .4, .2)));
  }
  function paintUrban(g, w, h, rnd, D) {
    const ppm = h / D.Hm; g.setTransform(ppm, 0, 0, ppm, w / 2, h - MB * ppm);
    const k = kit(g, D.env, ppm, D.kmq, D.dim); rnd = mkRnd('u' + D.kind + D.vkey);
    k.R(-D.wm / 2 - 1.5, -.16, D.wm + 3, .16, rgb(k.SH(D.snow ? [214, 220, 232] : [168, 168, 162], 0, .2)));
    if (D.kind === 'H') paintH(k, D, rnd); else if (D.kind === 'D') paintD(k, D, rnd); else if (D.kind === 'F') paintF(k, D, rnd); else paintP(k, D, rnd);
    if (D.snow) snowDrift(k, D, -D.wm / 2 - 1.8, D.wm / 2 + 1.8);
  }
   
  function tinyUrban(c, th, env, d, s) {
    const w = d.wm * s, h = d.hm * s, x = th.x - w / 2, y = th.y, L = env.L || {}, night = env.night > .3;
    const cols = { H: [[150, 170, 186], [176, 130, 108], [226, 218, 200], [226, 226, 220], [112, 122, 140], [186, 186, 180], [214, 196, 176], [226, 228, 228]][d.v], D: [[226, 206, 180], [196, 218, 196], [172, 112, 92], [130, 98, 74]][d.units ? d.units[0].st : 0], F: [[168, 190, 206], [176, 178, 172], [196, 200, 204], [150, 170, 188], [196, 186, 168], [180, 178, 186], [232, 234, 236], [140, 120, 96]][d.v], P: [[226, 218, 198], [178, 112, 90], [238, 238, 234], [206, 200, 186], [218, 220, 222], [226, 224, 216], [238, 238, 234], [216, 206, 188]][d.v] }[d.kind];
    const dim = clamp(1 - env.day, 0, 1) * .3, c0 = d.kind === 'H' ? HPALS[d.v][d.pal] : cols;
    const body = env.air(mix(env.lit(sunlit(c0, L, .2)), [8, 12, 24], dim), th.dk);
    c.fillStyle = rgb(body); c.beginPath();
    if (d.kind === 'F') { c.rect(x, y - h, w, h); if (d.chim) c.rect(x + w * .8, y - d.chim * s, Math.max(1, w * .07), d.chim * s); if (d.v === 0) for (let i = 0; i < 3; i++) { const tx = x + w * .78 * i / 3; c.moveTo(tx, y - h); c.lineTo(tx + w * .26, y - h - 2.8 * s); c.lineTo(tx + w * .26, y - h); } }
    else if (d.kind === 'P') { c.rect(x, y - h, w * .72, h); c.rect(x + w * .75, y - h * .55, w * .25, h * .55); }
    else c.rect(x, y - h, w, h);
    c.fill();
    if (d.kind === 'H' && w >= 5 && h >= 8) {    
      const rows = Math.min(14, Math.floor(h / 2.6)); c.fillStyle = night ? 'rgba(255,214,140,.78)' : rgb(env.air(env.lit([60, 76, 96]), th.dk), .5);
      c.beginPath(); for (let r = 0; r < rows; r++) { if (night && hash(th.key, r) < .45) continue; c.rect(x + w * .12, y - h + (r + .7) * h / (rows + .6), w * .76, Math.max(.8, h / (rows + .6) * .38)); } c.fill();
    } else if (night && w >= 5) { c.fillStyle = 'rgba(255,214,140,.7)'; c.beginPath(); const rows = Math.max(1, Math.min(4, Math.floor(h / 3))); for (let r = 0; r < rows; r++) for (let q = 0; q < 3; q++) if (hash(th.key, r * 3 + q) < .5) c.rect(x + w * (.15 + q * .28), y - h + (r + .6) * h / (rows + .4), Math.max(1, w * .12), Math.max(1, h / (rows + .4) * .3)); c.fill(); }
  }
  function urban(c, th, env) {
    const u = th.urb;
    if (u === 'K' || u === 'V') return true;
    const d = urbDims(th, u), s = env.f / (th.dk * 1000);
    if (d.wm * s < 4) return false;
    if (d.wm * s < 22) { tinyUrban(c, th, env, d, s); return true; }
    const lightOn = env.night > .3, ni = lightOn ? Math.round(Math.min(1, env.night * 1.3) * 4) / 4 : 0, kmq = airStep(th.dk);
    const Wm = d.wm + d.mx * 2, Hm = d.hm + d.top + MB;
    const variant = d.kind === 'H' ? d.v + '.' + d.wm + '.' + d.n + '.' + d.pal : d.kind === 'D' ? d.v + '.' + d.pal : d.v + '.' + d.wm + '.' + d.hm + '.' + d.pal;
    const D = Object.assign({ env, kmq, lit: lightOn, ni, day: env.day, snow: env.se.snow, Wm, Hm, dim: clamp(1 - env.day, 0, 1) * .3, vkey: variant }, d);
    const lk = env.lightKey + '.' + kmq + '.' + (lightOn ? 'L' + ni : 'd'), flip = hash(th.key, 9) < .5;
    const sp = P.bake('urb' + d.kind, variant, Hm * s, Wm / Hm, lk, (g, w2, h2, rnd) => paintUrban(g, w2, h2, rnd, D));
    if (!sp) return false;
    groundShadow(c, th, env, s, th.x, d.hm, d.wm * .8, 20);
    blit(c, sp, th.x, th.y, Wm * s, Hm * s, MB * s, flip);
     
    if (d.kind === 'H' && Hm * s > 620 && s >= 11) {
      const Hs = 16 + MB, D2 = Object.assign({}, D, { Hm: Hs }), sp2 = P.bake('urbHs', variant, Hs * s, Wm / Hs, lk, (g, w2, h2, rnd) => paintUrban(g, w2, h2, rnd, D2));
      if (sp2) blit(c, sp2, th.x, th.y, Wm * s, Hs * s, MB * s, flip);
    }
    return true;
  }

  P.builds = (c, th, env, flat) => {
    if (th.type === 'house' && th.urb && th.urb !== 'L') { if (th.urb === 'K' || th.urb === 'V') return true; if (env.lite) return false; return urban(c, th, env); }
    if (env.lite || !P.bake) return false;
    if (th.type === 'house') return house(c, th, env);
    if (th.type === 'barn') return barn(c, th, env);
    return false;
  };
})();
