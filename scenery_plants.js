

(() => {
  'use strict';
  const P = window.RailSceneryParts, { mix, rgb, hash, clamp, sunlit, sunX } = P.u;
  const TAU = Math.PI * 2, PI = Math.PI, SQ = Math.sqrt;
  const hstr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const mkr = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

   
  function mkC(env, th, flip) {
    const L = env.L || {}, sq = Math.round(sunX(L) * 2), km = th.dk;
    const C = { se: env.se, L, ld0: sq < 0 ? -1 : 1, side: Math.abs(sq) / 2, cs: L.sun && L.sun.alt > 0 ? Math.cos(L.sun.da) : 0, flip };
    C.ld = C.ld0 * (flip ? -1 : 1);    
    C.arr = (c, f = 0, keep = 0) => env.air(env.lit(sunlit(c, L, f), keep), km);
    C.col = (c, f = 0, keep = 0, a = 1) => rgb(C.arr(c, f, keep), a);
    return C;
  }
  const PAL = (C, d, l, n = 7) => { const a = []; for (let i = 0; i < n; i++) { const q = i / (n - 1); a.push(C.col(mix(d, l, q), (q - .5) * 1.7)); } return a; };
  const ti = (q, n) => q <= 0 ? 0 : q >= 1 ? n - 1 : (q * n) | 0;
  const lists = n => { const a = []; for (let i = 0; i < n; i++) a.push([]); return a; };
   
  const pTri = (a, x1, y1, x2, y2, x3, y3) => { if ((x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1) < 0) a.push(x1, y1, x3, y3, x2, y2); else a.push(x1, y1, x2, y2, x3, y3); };
  const fTri = (g, pal, ls) => { for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.fillStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 6) { g.moveTo(a[k], a[k + 1]); g.lineTo(a[k + 2], a[k + 3]); g.lineTo(a[k + 4], a[k + 5]); } g.fill(); } };
  const fCir = (g, pal, ls) => { for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.fillStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 3) { g.moveTo(a[k] + a[k + 2], a[k + 1]); g.arc(a[k], a[k + 1], a[k + 2], 0, TAU); } g.fill(); } };
  const fEll = (g, pal, ls) => { for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.fillStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 5) { g.moveTo(a[k] + a[k + 2] * Math.cos(a[k + 4]), a[k + 1] + a[k + 2] * Math.sin(a[k + 4])); g.ellipse(a[k], a[k + 1], a[k + 2], a[k + 3], a[k + 4], 0, TAU); } g.fill(); } };
  const fSeg = (g, pal, ls, lw) => { g.lineWidth = lw; g.lineCap = 'round'; for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.strokeStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 4) { g.moveTo(a[k], a[k + 1]); g.lineTo(a[k + 2], a[k + 3]); } g.stroke(); } };
  const quad = (a, b, c, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; };
   
  function ribbon(g, pts, w0, w1, off = 0) {
    const n = pts.length, A = [], B = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1, wd = (w0 + (w1 - w0) * i / (n - 1)) / 2, nx = -dy / l, ny = dx / l;
      A.push([pts[i][0] + nx * wd * (1 + off), pts[i][1] + ny * wd * (1 + off)]); B.push([pts[i][0] - nx * wd * (1 - off), pts[i][1] - ny * wd * (1 - off)]);
    }
    g.beginPath(); g.moveTo(A[0][0], A[0][1]); for (let i = 1; i < n; i++) g.lineTo(A[i][0], A[i][1]); for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill();
  }
  const curve = (a, b, c, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(quad(a, b, c, i / n)); return o; };

   
  function barkCracks(g, C, cx, yTop, yBot, wTop, wBot, h, n, col) {
    if (h < 160) return;
    const r = mkr(hstr('bark') + n); g.strokeStyle = col; g.lineWidth = Math.max(.8, h * .0018); g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < n; i++) { const t = r(), y = yTop + (yBot - yTop) * t, wd = wTop + (wBot - wTop) * t, x = cx + (r() - .5) * wd * .85, L = h * (.025 + .08 * r()); g.moveTo(x, y); g.lineTo(x + (r() - .5) * wd * .08, y - L); }
    g.stroke();
  }
  function barkAlong(g, pf, w0, w1, h, n, col, seed) {    
    if (h < 160) return;
    const r = mkr(hstr('bark2') + seed); g.strokeStyle = col; g.lineWidth = Math.max(.8, h * .002); g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < n; i++) { const t = r() * .95, p = pf(t), p2 = pf(Math.min(1, t + .05 + .1 * r())), wd = w0 + (w1 - w0) * t; const o = (r() - .5) * wd * .8; g.moveTo(p[0] + o, p[1]); g.lineTo(p2[0] + o * 1.05, p2[1]); }
    g.stroke();
  }
   
   
   
  const FAT = [.3, .7, .55, .2];
  const fQuad = (g, pal, ls, lw) => { g.lineWidth = lw; g.lineCap = 'round'; for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.strokeStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 6) { g.moveTo(a[k], a[k + 1]); g.quadraticCurveTo(a[k + 2], a[k + 3], a[k + 4], a[k + 5]); } g.stroke(); } };
  const fSegB = (g, pal, ls, lw) => { g.lineWidth = lw; g.lineCap = 'butt'; for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.strokeStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 4) { g.moveTo(a[k], a[k + 1]); g.lineTo(a[k + 2], a[k + 3]); } g.stroke(); } };
  function paintConifer(g, w, h, C, R, vi) {
    const spruce = vi >= 2, fat = FAT[vi], cx = w / 2, snow = C.se.snow, ld = C.ld, side = C.side, big = h >= 180;
    const wmax = h * (spruce ? .15 + .08 * fat : .2 + .1 * fat), N = spruce ? 11 + ((R() * 3) | 0) : 10 + ((R() * 2) | 0);
    const y0 = h * .04, y1 = h * (spruce ? .8 : .82), pitch = (y1 - y0) / N, u = Math.max(h * (spruce ? .0155 : .0165), 1.8), nw = Math.max(.7, h * .0024);
    const RT = mkr(hstr('cfn') + vi * 31);
    const pal = spruce ? PAL(C, [10, 30, 32], [92, 142, 98], 8) : PAL(C, [14, 40, 30], [128, 170, 84], 8);
    const brown = C.col(BARK.cf, -.2), deep = pal[0];
    const halfW = y => wmax * Math.pow(clamp((y - y0) / (y1 - y0), .03, 1), spruce ? .92 : .88) + h * .008;
     
    g.fillStyle = brown; ribbon(g, [[cx, h + 1], [cx + (R() - .5) * h * .02, h * .5], [cx, h * .03]], h * .03, h * .006);
    g.fillStyle = C.col([150, 138, 124], .6, 0, .45); ribbon(g, [[cx, h + 1], [cx + (R() - .5) * h * .02, h * .5], [cx, h * .03]], h * .011, h * .003, ld * .9);
    barkCracks(g, C, cx, h * .12, h, h * .012, h * .03, h, 20, C.col([62, 54, 48], -.4, 0, .7));
    if (h >= 100) { g.strokeStyle = brown; g.lineWidth = Math.max(.8, h * .004); g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < 4; k++) { const y = y1 + h * (.01 + .12 * R()), s = k & 1 ? 1 : -1, L = h * (.02 + .03 * R()); g.moveTo(cx, y); g.lineTo(cx + s * L, y + L * (.35 + .4 * R())); } g.stroke(); }
     
    for (let layer = 1; layer < 2; layer++) { g.fillStyle = deep; const kk = .24; g.beginPath(); g.moveTo(cx, y0 + h * .03);
    for (let i = 0; i <= 10; i++) { const y = y0 + (y1 - y0) * (i / 10); g.lineTo(cx + halfW(y) * (kk + .1 * R()), y + pitch * .5); }
    for (let i = 10; i >= 0; i--) { const y = y0 + (y1 - y0) * (i / 10); g.lineTo(cx - halfW(y) * (kk + .1 * R()), y + pitch * .5); }
    g.closePath(); g.fill(); }
    { const ci = lists(4), nc = Math.round(N * 12); for (let k = 0; k < nc; k++) { const yy = y0 + (y1 - y0) * (.03 + .97 * R()), hw = halfW(yy) * .6, xx = cx + (R() - .5) * 2 * hw, l = u * (1 + 1.4 * R()), a = Math.PI / 2 + (R() - .5) * 1.6 + (xx < cx ? .5 : -.5) * 0, sd = xx < cx ? -1 : 1; ci[ti(R() * .7 + (Math.abs(xx - cx) / hw) * .3, 4)].push(xx, yy, xx + Math.cos(a) * l * sd * .6, yy + Math.sin(a) * l); } fSegB(g, pal.slice(0, 4), ci, Math.max(.8, nw * 1.2)); }
    for (let j = 0; j < N; j++) {
      const tier = (j + .5) / N, ya = y0 + (y1 - y0) * tier + (R() - .5) * pitch * .25, nd = lists(8), sp = lists(8), br = [];
      const nb = 2 + (tier > .4 ? 1 : 0) + (tier > .75 ? 1 : 0) + (spruce ? 1 : 0);
      const mk = (s, ay, Lb, front) => {
        const sag = spruce ? .3 + .12 * R() : .12 + .1 * R(), drop = Lb * (sag + (snow ? .1 : 0)) * (front ? 1.6 : 1);
        const p0 = [cx, ay], p1 = [cx + s * Lb * .5, ay + (spruce ? drop * .15 : -Lb * .05)], p2 = [cx + s * Lb, ay + drop];
        br.push({ p0, p1, p2, s, front });
        const m = Math.max(4, Math.round(Lb / (u * (front ? 1.7 : 1.5))));
        for (let i = 0; i <= m; i++) {
          const tt = Math.min(1, .06 + .94 * (i + R() * .5) / m), pt = quad(p0, p1, p2, tt), q2 = quad(p0, p1, p2, Math.min(1, tt + .04));
          const tau = Math.atan2(q2[1] - pt[1], Math.abs(q2[0] - pt[0]) || 1e-3), tip = i === m;
           
          const hang = (spruce ? .62 + .3 * tt : .45 + .45 * tt) + (RT() - .5) * .5 + (snow ? .25 * tt : 0), ls = u * (spruce ? 1.25 + 1.0 * tt : 1.3 + 1.2 * (1 - Math.abs(tt - .55))) * (front ? .8 : 1) * (tip ? 1.1 : .7 + .6 * RT());
          const ph = tau + hang, dx = s * Math.cos(ph), dy = Math.sin(ph), ex = pt[0] + dx * ls, ey = pt[1] + dy * ls + ls * (spruce ? .12 : .1), cxq = pt[0] + dx * ls * .55, cyq = pt[1] + dy * ls * .45;
          const q = .48 + .34 * (tt - .5) + .1 * (.5 - tier) - dy * .12 + s * ld * side * .12 * (.5 + tt) + (RT() - .5) * .22;
          sp[ti(q, 8)].push(pt[0], pt[1], cxq, cyq, ex, ey);
          const nn = big && (i & 1) ? 2 : 1;    
          for (let k = 0; k < nn; k++) {
            const u2 = .25 + .75 * (k + RT() * .6) / nn, bp = quad([pt[0], pt[1]], [cxq, cyq], [ex, ey], u2), a2 = ph + (RT() < .5 ? -1 : 1) * (.55 + .5 * RT()), l2 = u * (.8 + .6 * RT());
            nd[ti(q + .18 + (RT() - .5) * .2, 8)].push(bp[0], bp[1], bp[0] + s * Math.cos(a2) * l2, bp[1] + Math.sin(a2) * l2 * (1 + .3 * (spruce ? 1 : 0)));
          }
          if (!front && !tip && RT() < .4) { const a3 = tau - (spruce ? .2 : .5) - .4 * RT(), l3 = u * (.8 + .7 * RT()); nd[ti(q + .25, 8)].push(pt[0], pt[1], pt[0] + s * Math.cos(a3) * l3, pt[1] + Math.sin(a3) * l3); }    
        }
      };
      for (const s of [-1, 1]) for (let k = 0; k < nb; k++) { const frac = nb === 1 ? 1 : k / (nb - 1); mk(s, ya + (R() - .2) * pitch * .55 + k * pitch * .18, Math.max(h * .03, halfW(ya + pitch * .9) * (k === nb - 1 ? .9 + .15 * R() : .3 + .5 * frac * R() + .1)), false); }
      for (let k = 0; k < 2; k++) { const s = k === 1 ? -1 : 1; mk(s * (R() < .5 ? 1 : -1), ya + pitch * (.2 + .6 * R()), Math.max(h * .02, halfW(ya) * (.16 + .2 * R())), true); }    
       
      g.lineCap = 'butt'; g.strokeStyle = deep; g.lineWidth = Math.max(1.2, u * 1.0); g.beginPath();
      for (const b of br) { g.moveTo(b.p0[0], b.p0[1] + u * .6); g.quadraticCurveTo(b.p1[0], b.p1[1] + u * .7, b.p2[0], b.p2[1] + u * .7); } g.stroke();
      g.strokeStyle = brown; g.lineWidth = Math.max(.9, h * .005); g.beginPath();
      for (const b of br) { g.moveTo(b.p0[0], b.p0[1]); g.quadraticCurveTo(b.p1[0], b.p1[1], b.p2[0], b.p2[1]); } g.stroke();
      fQuad(g, pal, sp, Math.max(1, u * .55));
      fSegB(g, pal, nd, nw);
      if (snow) {
        const sw = C.col([248, 250, 254], .8, 1), sb = C.col([172, 192, 224], -1, 1), sm = C.col([214, 226, 244], 0, 1);
        g.lineJoin = 'round'; g.lineCap = 'round';
        for (let pass = 0; pass < 2; pass++) for (const b of br) {
          if (b.front) continue; const lit = b.s * ld > 0 || side === 0, lw = u * (pass ? .6 : .95);
          g.strokeStyle = pass ? (lit ? sw : sm) : (lit ? sm : sb); g.lineWidth = lw; g.beginPath();
          for (let i = 0; i <= 6; i++) { const pt = quad(b.p0, b.p1, b.p2, .12 + .88 * i / 6); const yy = pt[1] - u * (pass ? .62 : .42) + (i === 6 ? u * .3 : 0); if (i) g.lineTo(pt[0], yy); else g.moveTo(pt[0], yy); }
          g.stroke();
        }
      }
    }
     
    g.strokeStyle = pal[2]; g.lineWidth = Math.max(1, h * .006); g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, y0 + h * .05); g.lineTo(cx + (R() - .5) * h * .006, h * .006); g.stroke();
    const tn = lists(8); for (let k = 0; k < 14; k++) { const yy = h * (.012 + .05 * R()), s = k & 1 ? 1 : -1, l = u * (.9 + .8 * RT()), ph = -(.3 + 1.0 * RT()); tn[ti(.35 + .4 * RT(), 8)].push(cx, yy + l * .6, cx + s * Math.cos(ph) * l * .8, yy + Math.sin(ph) * l * .6 + l * .5); } fSeg(g, pal, tn, nw);
    if (snow) { g.fillStyle = C.col([248, 250, 254], .8, 1); g.beginPath(); g.ellipse(cx, h * .035, u * .45, u * 1.1, 0, 0, TAU); g.fill(); }
  }

   
   
  const fSegR = (g, pal, ls, lw) => { g.lineWidth = lw; g.lineCap = 'round'; for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.strokeStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 4) { g.moveTo(a[k], a[k + 1]); g.lineTo(a[k + 2], a[k + 3]); } g.stroke(); } };
  function paintBirch(g, w, h, C, R, vi, sea) {
    const cx = w / 2, ld = C.ld, side = C.side, bare = sea === 'W' || sea === 'L', leafy = !bare || sea === 'L';
    const lean = (R() - .5) * h * .06, ph = R() * 6, top = h * (.07 + .03 * R()), tpt = t => [cx + lean * Math.pow(t, 1.5) + Math.sin(t * 5 + ph) * h * .006, h - (h - top) * t];
    const tr = []; for (let i = 0; i <= 14; i++) tr.push(tpt(i / 14));
    const tw0 = h * .03, tw1 = h * .0065, wAt = t => tw0 + (tw1 - tw0) * Math.pow(t, .8);
    const RL0 = mkr(hstr('bil') + vi * 53);
     
    g.fillStyle = C.col([238, 236, 228], 0, .6); ribbon(g, tr, tw0, tw1);
    g.fillStyle = C.col([150, 154, 176], -1, .4, .5); ribbon(g, tr, tw0 * .5, tw1 * .5, -ld * .9);
    g.fillStyle = C.col([255, 255, 250], 1, .8, .4); ribbon(g, tr, tw0 * .2, tw1 * .2, ld * .6);
     
    for (let k = 0; k < 4; k++) { const a = Math.round(14 * (.55 + .1 * k)), sl = tr.slice(a); g.fillStyle = C.col([112, 82, 70], -.1, .2, .26 + .1 * k); ribbon(g, sl, wAt(a / 14) * 1.02, tw1 * 1.02); }
     
    { const nb = 16, hi = h * (.06 + .035 * R()); let up = .6; g.fillStyle = C.col([40, 36, 36], -.3);
      g.beginPath(); g.moveTo(cx - tw0 * 1.45, h + 1);
      for (let k = 0; k <= nb; k++) { const t = k / nb; up = clamp(up + (R() - .5) * .7, .15, 1); const wd = tw0 * (1.4 - .55 * t), yy = h - hi * up * (1 - .3 * Math.abs(t - .5)); g.lineTo(tr[0][0] + (t - .5) * wd * 2, yy); }
      g.lineTo(cx + tw0 * 1.45, h + 1); g.closePath(); g.fill(); }
     
    const lent = []; const nl = Math.round(9 + h / 24);
    for (let i = 0; i < nl; i++) { const t = .1 + .55 * R(), p = tpt(t), wd = wAt(t); lent.push(p[0] + (R() - .5) * wd * .3, p[1], wd * (.16 + .3 * R()), h * (.0014 + .0016 * R()), (R() - .5) * .15); }
    g.fillStyle = C.col([40, 36, 36], 0); g.beginPath(); for (let k = 0; k < lent.length; k += 5) { g.moveTo(lent[k] + lent[k + 2], lent[k + 1]); g.ellipse(lent[k], lent[k + 1], lent[k + 2], lent[k + 3], lent[k + 4], 0, TAU); } g.fill();
     
    const prim = [], sec = [], droop = [], scar = [];
    const np = 14 + ((R() * 3) | 0);
    let tcur = .15;
    for (let i = 0; i < np; i++) {
      tcur += (.8 / np) * (.5 + R()); const th = Math.min(.96, tcur), u = clamp((th - .15) / .8, 0, 1);
      const p0 = tpt(th), s = (i & 1 ? 1 : -1) * (R() < .22 ? -1 : 1), crown = Math.pow(Math.sin(PI * clamp(.08 + .85 * u, 0, 1)), .7), Lb = h * (.045 + .14 * crown) * (.75 + .5 * R());
      const a = .32 + .5 * R() + .25 * (1 - u), dx = s * Math.sin(a), dy = -Math.cos(a);
      const p1 = [p0[0] + dx * Lb * .5, p0[1] + dy * Lb * .5], p2 = [p0[0] + dx * Lb + s * Lb * .08, p0[1] + dy * Lb * .92 + Lb * .1];
      prim.push({ p0, p1, p2, s, th, Lb, wd: wAt(th) });
      scar.push(p0[0] - wAt(th) * .5, p0[1] - wAt(th) * .12, p0[0] + wAt(th) * .5, p0[1] - wAt(th) * .12, p0[0] + s * wAt(th) * .12, p0[1] + wAt(th) * .85);
      const ns = 2 + (Lb > h * .12 ? 1 : 0);
      for (let k = 0; k < ns; k++) {    
        const t2 = .35 + .5 * (k + R() * .6) / ns, q0 = quad(p0, p1, p2, t2), a2 = a + (R() < .5 ? -1 : 1) * (.35 + .35 * R()), L2 = Lb * (.42 + .28 * R()) * (1 - .25 * t2);
        const d2x = s * Math.sin(a2), d2y = -Math.cos(a2), e = [q0[0] + d2x * L2, q0[1] + d2y * L2 * .85 + L2 * .12], m = [q0[0] + d2x * L2 * .5, q0[1] + d2y * L2 * .5];
        sec.push({ q0, m, e, s: d2x < 0 ? -1 : 1 });
        const nd = bare && sea === 'W' ? 6 : 3;
        for (let m2 = 0; m2 < nd; m2++) {    
          const t3 = .3 + .7 * (m2 + R() * .5) / nd, f0 = quad(q0, m, e, t3), sd = d2x < 0 ? -1 : 1, lt = h * (.07 + .07 * R()) * (1.05 - .3 * u), e2 = [f0[0] + sd * lt * (.05 + .25 * R()), f0[1] + lt * (.85 + .2 * R())], c2 = [f0[0] + sd * lt * .22, f0[1] + lt * .2];
          droop.push({ a: f0, c: c2, e: e2, sd });
        }
         
      }
      droop.push({ a: p2, c: [p2[0] + s * Lb * .1, p2[1] + Lb * .15], e: [p2[0] + s * Lb * .05, p2[1] + h * (.07 + .05 * R())], sd: s });
    }
    const tcol = bare ? C.col([112, 88, 80], 0, .1) : C.col([108, 84, 70], 0), pale = C.col([198, 192, 182], 0, .3), dark = C.col([88, 66, 58], 0);
     
    g.fillStyle = pale; for (const b of prim) ribbon(g, curve(b.p0, b.p1, b.p2, 6), Math.max(1.2, b.wd * .5), Math.max(.8, b.wd * .2));
    g.fillStyle = C.col([36, 32, 32], 0); g.beginPath(); for (let k = 0; k < scar.length; k += 6) { g.moveTo(scar[k], scar[k + 1]); g.lineTo(scar[k + 2], scar[k + 3]); g.lineTo(scar[k + 4], scar[k + 5]); } g.fill();
    g.fillStyle = dark; for (const b of prim) ribbon(g, curve(quad(b.p0, b.p1, b.p2, .55), quad(b.p0, b.p1, b.p2, .78), b.p2, 3), Math.max(1, b.wd * .22), Math.max(.7, b.wd * .12));
    g.strokeStyle = dark; g.lineWidth = Math.max(.8, h * .0036); g.lineCap = 'round'; g.beginPath(); for (const q of sec) { g.moveTo(q.q0[0], q.q0[1]); g.quadraticCurveTo(q.m[0], q.m[1], q.e[0], q.e[1]); } g.stroke();
    g.strokeStyle = tcol; g.lineWidth = Math.max(.7, h * .0026); g.beginPath(); for (const d of droop) { g.moveTo(d.a[0], d.a[1]); g.quadraticCurveTo(d.c[0], d.c[1], d.e[0], d.e[1]); } g.stroke();
    if (sea === 'W') {    
      g.lineWidth = Math.max(.6, h * .0018); g.beginPath();
      for (const d of droop) for (let m = 0; m < 3; m++) { const u = .3 + .6 * R(), q = quad(d.a, d.c, d.e, u); g.moveTo(q[0], q[1]); g.lineTo(q[0] + d.sd * h * (.006 + .012 * R()), q[1] + h * (.02 + .03 * R())); }
      g.stroke();
    }
    if (leafy) {
      const lp = sea === 'A' ? [[168, 118, 24], [252, 222, 96]] : sea === 'S' ? [[110, 160, 62], [206, 228, 128]] : sea === 'L' ? [[170, 120, 44], [226, 182, 80]] : [[56, 104, 48], [172, 206, 104]];
      const lpal = PAL(C, lp[0], lp[1], 7), dens = sea === 'L' ? .12 : sea === 'S' ? .5 : 1, ls0 = Math.max(1.1, h * .0072) * (sea === 'S' ? .8 : 1), leaves = lists(7);
      for (const d of droop) {
        const RL = mkr(hstr('bil') + vi * 53 + ((d.a[0] * 7 + d.a[1] * 13) | 0)), nlf = Math.round((7 + 4 * RL()) * dens * Math.min(1.25, h / 160 + .5));
        for (let m = 0; m < nlf; m++) {
          const u = .1 + .9 * RL(), q = quad(d.a, d.c, d.e, u), x = q[0] + (RL() - .5) * h * .008, y = q[1] + (RL() - .5) * h * .008, ls = ls0 * (.75 + .6 * RL());
          const qq = .28 + .34 * (1 - clamp((y / h - .08) / .75, 0, 1)) + (x - cx) / (h * .3) * ld * side * .2 + (RL() - .5) * .34;
          const an = (RL() - .5) * 1.8 + 1.4 * d.sd, ll = ls * .95; leaves[ti(qq, 7)].push(x - Math.cos(an) * ll, y - Math.sin(an) * ll, x + Math.cos(an) * ll, y + Math.sin(an) * ll);
        }
      }
      fSegR(g, lpal, leaves, ls0 * 1.0);
    }
  }

   
   
  const fSegL = (g, pal, ls, lw) => { g.lineWidth = lw; g.lineCap = 'round'; for (let i = 0; i < ls.length; i++) { const a = ls[i]; if (!a.length) continue; g.strokeStyle = pal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 4) { g.moveTo(a[k], a[k + 1]); g.lineTo(a[k + 2], a[k + 3]); } g.stroke(); } };
  function paintLarch(g, w, h, C, R, vi, sea) {
    const cx = w / 2, ld = C.ld, side = C.side, wmax = h * (.15 + .05 * (vi / 3)), bare = sea === 'W', late = sea === 'L';
    const gold = sea === 'A' || late, lp = sea === 'A' ? [[168, 96, 24], [252, 214, 92]] : late ? [[150, 98, 34], [226, 178, 72]] : sea === 'S' ? [[104, 154, 56], [208, 232, 128]] : [[50, 98, 46], [150, 192, 86]];
    const pal = PAL(C, lp[0], lp[1], 7), bark = C.col(bare ? [96, 78, 68] : [92, 70, 56], -.2), RT = mkr(hstr('lat') + vi * 17);
    const lean = (R() - .5) * h * .02, lp0 = [cx, h + 1], lp1 = [cx + lean * .4, h * .5], lp2 = [cx + lean, h * .01];
    g.fillStyle = bark; ribbon(g, [lp0, lp1, lp2], h * .021, h * .004);
    barkAlong(g, t => quad(lp0, lp1, lp2, t), h * .021, h * .005, h, 18, C.col([46, 34, 28], -.4, 0, .75), vi);
    const trunkX = y => quad(lp0, lp1, lp2, clamp(1 - y / h, 0, 1))[0];
    const nbr = 42, u = Math.max(h * .019, 1.6), tufts = lists(7), puffs = lists(5), segs = [], lat = [], tw = [], knob = [];
    const dens = sea === 'S' ? .9 : late ? .5 : 1;
    const tuft = (x, y, s, tt, tier, sc) => {    
      if (RT() > dens) return;
      if (false) { const qd = .3 + .3 * (tier - .5) + .3 * (tt - .5) + (RT() - .5) * .3; puffs[ti(qd, 5)].push(x + (RT() - .5) * u * .4, y + u * (.3 + .3 * RT()), x + (RT() - .5) * u * .4 + .01, y + u * (.3 + .3 * RT())); }
      const n = h >= 200 ? 7 : 5, base = Math.PI / 2 + (RT() - .5) * .6;
      for (let k = 0; k < n; k++) {
        const a = base + (RT() - .5) * Math.PI * 1.35, l = u * sc * (.5 + .55 * RT()), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l * .85 + l * .12;
        const q = .46 - Math.sin(a) * .22 + .12 * (tier - .5) + .18 * (tt - .5) + (Math.cos(a) * s > 0 ? 1 : -1) * ld * side * .08 + (RT() - .5) * .24;
        tufts[ti(q, 7)].push(x, y, ex, ey);
      }
    };
    let tc = .1;
    for (let i = 0; i < nbr; i++) {
      tc += (.86 / nbr) * (.45 + 1.1 * R()); const t = Math.min(.97, tc), y = h * (1 - t), s = R() < .5 ? -1 : 1, rel = 1 - t;
      const Lb = wmax * 1.25 * Math.pow(clamp((rel - .02) / .8, .05, 1), .85) * (.6 + .5 * R());
      if (Lb < h * .018) continue;
      const x0 = trunkX(y), dy = Lb * (.36 - .68 * t + (R() - .5) * .36), tier = t;    
      const p0 = [x0, y], p1 = [x0 + s * Lb * (.4 + .25 * R()), y + Lb * (.02 + .26 * R())], p2 = [x0 + s * Lb, y + dy];
      segs.push([p0, p1, p2]);
      const nTuft = Math.max(3, Math.round(Lb / (u * 1.0)));
      for (let k = 1; k <= nTuft; k++) {
        const tt = .15 + .85 * k / nTuft, q = quad(p0, p1, p2, tt);
        if (bare) { if (k % 2) knob.push(q[0], q[1], q[0] + (RT() - .5) * u * .5, q[1] + u * (.2 + .3 * RT())); continue; }
        tuft(q[0], q[1], s, tt, tier, k === nTuft ? 1.25 : 1);
      }
      for (let k = 0, m = Math.round(Lb / (u * (bare ? .55 : 1.1))); k < m; k++) {    
        const t3 = .25 + .75 * Math.sqrt((k + RT()) / m), q3 = quad(p0, p1, p2, t3), l3 = Lb * (.1 + .2 * RT()) * (bare ? 1 : .7), a3 = RT() < .38 ? -.35 - .6 * RT() : .35 + .95 * RT();
        const ex = q3[0] + s * Math.cos(a3) * l3, ey = q3[1] + Math.sin(a3) * l3; tw.push(q3[0], q3[1], ex, ey); if (bare && RT() < .6) { const mx = (q3[0] + ex) / 2, my = (q3[1] + ey) / 2; tw.push(mx, my, mx + s * l3 * .35, my + (RT() - .4) * l3 * .5); }
      }
      const nl = 1 + (Lb > h * .07 ? 1 : 0);
      for (let k = 0; k < nl; k++) {    
        const t2 = .3 + .6 * (k + R() * .6) / nl, q0 = quad(p0, p1, p2, t2), L2 = Lb * (.2 + .18 * R()), sd = R() < .6 ? s : -s;
        const e = [q0[0] + sd * L2 * (.4 + .5 * R()), q0[1] + L2 * (.55 + .4 * R())], c = [q0[0] + sd * L2 * .25, q0[1] + L2 * .15];
        lat.push(q0[0], q0[1], c[0], c[1], e[0], e[1]);
        const n2 = Math.max(2, Math.round(L2 / (u * 1.1)));
        for (let m = 1; m <= n2; m++) { const tt2 = m / n2, q = quad(q0, c, e, tt2); if (bare) { if (m & 1) knob.push(q[0], q[1], q[0] + (RT() - .5) * u * .4, q[1] + u * .35); continue; } tuft(q[0], q[1], sd, t2, tier, m === n2 ? 1.15 : .85); }
      }
    }
    g.strokeStyle = C.col(bare ? [134, 108, 92] : [112, 88, 68], .1); g.lineWidth = Math.max(.6, h * .0015); g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < tw.length; k += 4) { g.moveTo(tw[k], tw[k + 1]); g.lineTo(tw[k + 2], tw[k + 3]); } g.stroke();
    g.strokeStyle = bark; g.lineWidth = Math.max(.9, h * .0046); g.beginPath(); for (const s of segs) { const a = quad(s[0], s[1], s[2], .25), b = quad(s[0], s[1], s[2], .5); g.moveTo(s[0][0], s[0][1]); g.quadraticCurveTo(a[0], a[1], b[0], b[1]); } g.stroke();    
    g.lineWidth = Math.max(.8, h * .0026); g.beginPath(); for (const s of segs) { g.moveTo(s[0][0], s[0][1]); g.quadraticCurveTo(s[1][0], s[1][1], s[2][0], s[2][1]); } g.stroke();
    g.lineWidth = Math.max(.7, h * .0026); g.beginPath(); for (let k = 0; k < lat.length; k += 6) { g.moveTo(lat[k], lat[k + 1]); g.quadraticCurveTo(lat[k + 2], lat[k + 3], lat[k + 4], lat[k + 5]); } g.stroke();
    if (bare) { g.lineWidth = Math.max(1, h * .0045); g.beginPath(); for (let k = 0; k < knob.length; k += 4) { g.moveTo(knob[k], knob[k + 1]); g.lineTo(knob[k + 2], knob[k + 3]); } g.stroke(); return; }
    fSegL(g, pal, tufts, Math.max(.9, h * .0036));
     
    g.strokeStyle = bark; g.lineWidth = Math.max(.8, h * .004); g.beginPath(); g.moveTo(lp2[0], h * .09); g.lineTo(lp2[0], h * .012); g.stroke();
    const tt = lists(7); for (let k = 0; k < 4; k++) { const yy = h * (.02 + .02 * k); for (let m = 0; m < 5; m++) { const a = -Math.PI / 2 + (RT() - .5) * 2.2, l = u * (.6 + .5 * RT()); tt[ti(.5 + .3 * RT(), 7)].push(lp2[0], yy, lp2[0] + Math.cos(a) * l, yy + Math.sin(a) * l); } } fSegL(g, pal, tt, Math.max(.8, h * .0028));
  }

   
  function grow(R, h, cx, maxD) {
    const limbs = [], terms = [], tt = [cx + (R() - .5) * .05 * h, h * (.46 + .08 * R())];
    limbs.push({ d: 0, pts: curve([cx, h], [cx + (R() - .5) * .07 * h, h * .75], tt, 6), w0: h * .06, w1: h * .042 });
    const br = (x, y, ang, len, wd, d) => {
      const x1 = x + Math.sin(ang) * len, y1 = y - Math.cos(ang) * len * .9, m = [x + Math.sin(ang * .7) * len * .55 + (R() - .5) * len * .12, y - Math.cos(ang * .7) * len * .5];
      limbs.push({ d, pts: curve([x, y], m, [x1, y1], 5), w0: wd, w1: wd * .72 });
      if (d >= maxD) { terms.push({ x: x1, y: y1, d }); return; }
      const nc = d === 1 ? 3 : 2 + (R() < .35 ? 1 : 0);
      for (let k = 0; k < nc; k++) br(x1, y1, ang + (k - (nc - 1) / 2) * (.55 + .3 * R()) + (R() - .5) * .3, len * (.62 + .16 * R()), wd * .6, d + 1);
    };
    const nL = 3 + (R() < .5 ? 1 : 0);
    for (let k = 0; k < nL; k++) br(tt[0], tt[1] + h * .01, (k - (nL - 1) / 2) * (.72 + .14 * R()) + (R() - .5) * .25, h * (.2 + .07 * R()), h * .036, 1);
    return { limbs, terms, tt };
  }
  function clump(g, C, cx, cy, Rr, pal, ld, dens, R, leafSz) {
    const l0 = lists(5), sc = Math.min(1.1, Math.max(.4, Rr / 30)), sd = .4 + C.side;
    const put = (k, nn, dx, dy, spread, r0, r1) => { nn = Math.max(3, Math.round(nn * sc)); for (let i = 0; i < nn; i++) { const a = R() * TAU, d = SQ(R()) * spread; l0[k].push(cx + (dx + Math.cos(a) * d) * Rr, cy + (dy + Math.sin(a) * d * .8) * Rr, Rr * (r0 + (r1 - r0) * R())); } };
    if (dens >= .4) {    
      put(0, 28, 0, .05, .78, .16, .30); put(1, 22, ld * .1 * sd, -.12, .68, .12, .24); put(2, 15, ld * .18 * sd, -.24, .52, .09, .19); put(3, 8, ld * .24 * sd, -.34, .36, .07, .14);
      if (dens < 1) for (const a of l0) for (let i = a.length - 3; i >= 0; i -= 3) if (R() > dens) a.splice(i, 3);
      fCir(g, pal, l0);
    }
    const sp = lists(5), ns = Math.round(58 * sc * dens), ls = leafSz;
    for (let i = 0; i < ns; i++) {
      const a = R() * TAU, d = R() < .5 ? .72 + .32 * R() : SQ(R()) * .8, x = cx + Math.cos(a) * Rr * d, y = cy + Math.sin(a) * Rr * d * .8, up = -Math.sin(a), q = .3 + .34 * up * (d > .6 ? 1 : .6) + Math.cos(a) * ld * C.side * .22 + (R() - .5) * .34;
      sp[ti(q, 5)].push(x, y, ls * (.7 + .6 * R()));
    }
    fCir(g, pal, sp);
  }
  const AUT = [[176, 52, 36], [204, 78, 36], [226, 130, 40], [236, 186, 58], [214, 160, 48], [188, 96, 36]];
  function paintBroad(g, w, h, C, R, vi, sea) {
    const cx = w / 2, ld = C.ld, bare = sea === 'W', maxD = bare ? 5 : sea === 'L' ? 4 : sea === 'S' ? 3 : 2, T = grow(R, h, cx, maxD), fork = T.tt;
    const thinA = bare ? clamp(h / 190, .26, 1) : 1, twig = bare ? C.col(mix([128, 116, 116], [70, 56, 46], thinA), -.1, 0, .3 + .7 * thinA) : null;    
    const bark = C.col(bare ? mix([98, 84, 78], [70, 56, 46], thinA) : [70, 56, 46], -.2), barkL = C.col([112, 92, 76], 1, 0, .6), Rc = h * (.17 + .04 * R());
    let top = h, mx = 0; for (const t of T.terms) { top = Math.min(top, t.y - Rc * .8); mx = Math.max(mx, Math.abs(t.x - cx) + Rc * .9); }
    let k = clamp((fork[1] - h * .02) / Math.max(1, fork[1] - top), .7, 1.3), dx0 = 1; for (const t of T.terms) dx0 = Math.max(dx0, Math.abs(t.x - cx)); const kx = clamp((w / 2 - 2 - Rc * k) / dx0, .4, k);
    const tf = p => [cx + (p[0] - cx) * kx, fork[1] + (p[1] - fork[1]) * k];
    const strokeDepth = (d, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (const L of T.limbs) { if (L.d !== d) continue; const p = L.pts.map(tf); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); } g.stroke(); };
     
    g.fillStyle = bark; const tl = T.limbs[0]; ribbon(g, tl.pts, h * .062, h * .042); g.fillStyle = barkL; ribbon(g, tl.pts, h * .02, h * .014, C.ld * .75);
    barkAlong(g, t => { const f = t * (tl.pts.length - 1), i = Math.min(tl.pts.length - 2, f | 0), u = f - i; return [tl.pts[i][0] + (tl.pts[i + 1][0] - tl.pts[i][0]) * u, tl.pts[i][1] + (tl.pts[i + 1][1] - tl.pts[i][1]) * u]; }, h * .06, h * .042, h, 26, C.col([40, 32, 28], -.4, 0, .75), vi);
    g.fillStyle = bark; for (const L of T.limbs) { if (L.d !== 1) continue; ribbon(g, L.pts.map(tf), L.w0, L.w1); }
    for (let d = 2; d <= maxD; d++) strokeDepth(d, Math.max(bare ? .55 : .9, h * (.026 - .0045 * d)), twig && d > 2 ? twig : bark);
    const winterSnow = C.se.snow;
    if (winterSnow) { g.strokeStyle = C.col([246, 248, 252], .8, 1, .9); g.lineWidth = Math.max(.7, h * .004); g.beginPath(); for (const L of T.limbs) { if (L.d < 1 || L.d > 3) continue; const p = L.pts.map(tf); g.moveTo(p[0][0], p[0][1] - h * .004); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1] - h * .004); } g.stroke(); }
     
    const low = [], RL = mkr(hstr('brl') + vi * 61), nLow = 3 + vi % 2;
    for (let i = 0; i < nLow; i++) {
      const s = (i + vi) & 1 ? 1 : -1, y = h * (.57 + .3 * (i + .7 * RL()) / nLow), L = Math.min(w * .4, h * (.09 + .11 * RL())), x0 = cx + (tl.pts[3][0] - cx) * .6, e = [x0 + s * L, y - L * (.1 + .6 * RL())], m = [x0 + s * L * .5, y - L * .05];
      g.fillStyle = bark; ribbon(g, curve([x0, y + h * .008], m, e, 6), h * .015, h * .004); low.push(e);
      g.strokeStyle = bark; g.lineWidth = Math.max(.7, h * .0028); g.beginPath();
      for (let k = 0; k < 8; k++) { const q = quad([x0, y], m, e, .35 + .65 * k / 7), l = L * (.18 + .3 * RL()), a = -.2 - 1.1 * RL() + (k & 1 ? 1.3 : 0), ex = q[0] + s * Math.cos(a) * l, ey = q[1] + Math.sin(a) * l; g.moveTo(q[0], q[1]); g.lineTo(ex, ey); if (k > 2) low.push([ex, ey]); for (const z of [-.5, .4]) { const mx = q[0] + (ex - q[0]) * .55, my = q[1] + (ey - q[1]) * .55; g.moveTo(mx, my); g.lineTo(mx + s * Math.cos(a + z) * l * .5, my + Math.sin(a + z) * l * .5); } }
      g.stroke();
    }
    if (bare || sea === 'L') {  
      const fine = []; for (const t of T.terms) { const q = tf([t.x, t.y]); for (let i = 0; i < 4; i++) { const a = (R() - .5) * 2.4, l = h * (.03 + .04 * R()); fine.push(q[0], q[1], q[0] + Math.sin(a) * l, q[1] - Math.cos(a) * l * .9); } }
      g.strokeStyle = twig || bark; g.lineWidth = Math.max(bare ? .4 : .6, h * .0024); g.beginPath(); for (let i = 0; i < fine.length; i += 4) { g.moveTo(fine[i], fine[i + 1]); g.lineTo(fine[i + 2], fine[i + 3]); } g.stroke(); if (bare) return;
    }
    const ordered = low.map(q => ({ q, d: 1, low: true })).concat(T.terms.map(t => Object.assign({ q: tf([t.x, t.y]) }, t))).sort((a, b) => a.q[1] - b.q[1]), RcS = Rc * (k + kx) / 2;
    const base = sea === 'S' ? [[74, 120, 54], [118, 168, 74], [178, 210, 104], [220, 236, 146]] : [[26, 66, 42], [52, 106, 58], [112, 164, 76], [172, 202, 100]];
    const dens = sea === 'L' ? .3 : sea === 'S' ? .38 : 1, leafSz = Math.max(1.2, h * .007) * (sea === 'S' ? 1.3 : sea === 'L' ? 1.6 : 1);
    let ci = 0;
    for (const t of ordered) {
      let pal;
      if (sea === 'A') { const hue = AUT[(R() * AUT.length) | 0], hue2 = mix(hue, AUT[(R() * AUT.length) | 0], .3); pal = PAL(C, mix(hue2, [56, 22, 20], .45), mix(hue2, [255, 238, 150], .4), 5); }
      else if (sea === 'L') { const hue = mix([176, 108, 48], [214, 150, 60], R()); pal = PAL(C, mix(hue, [60, 30, 20], .5), mix(hue, [255, 220, 140], .3), 5); }
      else pal = PAL(C, mix(base[0], base[1], R() * .4), mix(base[2], base[3], R() * .4), 5);
      const rr = t.low ? h * (.026 + .02 * RL()) : RcS * (.85 + .3 * R()) * (t.d === maxD ? 1 : .8);
      clump(g, C, t.q[0], t.q[1], rr, pal, ld, dens, mkr(hstr('brc') + vi * 977 + (ci++) * 131), leafSz);
    }
  }

   
  function fukiLeaf(g, x, y, rl, sy, rot, ph, ld, bc, col) {
    const NN = 34;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, sy);
    const edge = a => { let d = a - PI / 2; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return rl * (1 + .05 * Math.sin(a * 5 + ph) + .03 * Math.sin(a * 11 + ph * 2)) * (1 - .8 * Math.exp(-d * d / .035)); };
    const shape = () => { g.beginPath(); for (let j = 0; j <= NN; j++) { const a = PI / 2 + TAU * j / NN, r = edge(a); if (j) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
    g.fillStyle = col(mix(bc, [20, 50, 30], .45), -.4, 0, 1); g.save(); g.translate(0, rl * .07); shape(); g.fill(); g.restore();    
    const gr = g.createLinearGradient(-ld * rl, rl * .5, ld * rl, -rl * .5); gr.addColorStop(0, col(mix(bc, [22, 58, 36], .35), -.5, 0, 1)); gr.addColorStop(.5, col(bc, 0, 0, 1)); gr.addColorStop(1, col(mix(bc, [184, 206, 110], .45), .8, 0, 1)); g.fillStyle = gr; shape(); g.fill();
    g.lineCap = 'round'; g.strokeStyle = col(mix(bc, [206, 224, 150], .55), .6, 0, .75); g.lineWidth = Math.max(.6, rl * .035); g.beginPath();
    for (let k = 0; k < 7; k++) { const a = -PI / 2 + (k - 3) * .72, e = edge(a) * .88, b = a + (k - 3) * .1, bx = Math.cos(b) * e * .5, by = Math.sin(b) * e * .5; g.moveTo(0, rl * .12); g.quadraticCurveTo(bx, by, Math.cos(a) * e, Math.sin(a) * e); if (rl > 14) for (const z of [-.28, .28]) { g.moveTo(bx, by); g.lineTo(Math.cos(a + z) * e * .85, Math.sin(a + z) * e * .85); } }
    g.stroke(); g.restore();
  }
   
  function paintTuft(g, w, h, C, R, kind, sub, sea, wood) {
    const ld = C.ld, se = C.se, m = se.m;
    const gp = wood ? [[30, 58, 38], [92, 126, 62]] : sea === 'S' ? [[72, 112, 46], [164, 200, 96]] : sea === 'A' ? [[104, 112, 52], [196, 182, 98]] : sea === 'L' ? [[108, 92, 58], [194, 172, 114]] : [[40, 82, 44], [140, 184, 86]];
    const pal = PAL(C, gp[0], gp[1], 6), Y = h;
    const blade = (ls, x, hb, lean, bw) => { const y0 = Y + 1; pTri(ls, x - bw, y0, x + bw, y0, x + lean, y0 - hb); };
    const ground = () => { const sc = mix(gp[0], [30, 40, 30], .35), ry = Math.max(1.5, h * .1); g.save(); g.translate(w / 2, Y - ry * .9); g.scale(w * .5 / ry, 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, ry); gr.addColorStop(0, C.col(sc, 0, 0, .5)); gr.addColorStop(.55, C.col(sc, 0, 0, .3)); gr.addColorStop(1, C.col(sc, 0, 0, 0)); g.fillStyle = gr; g.fillRect(-ry, -ry, 2 * ry, 2 * ry); g.restore(); };    
    const grass = (nb, hmax, ww) => {
      ground();
      for (let pass = 0; pass < 2; pass++) {
        const ls = lists(6); const bw = Math.max(.6, h * .014) * (pass ? 1 : 1.2);
        for (let i = 0; i < nb; i++) {
          const x = w * (.02 + .96 * R()), e = Math.pow(Math.sin(PI * x / w), .6), hb = h * hmax * (.35 + .65 * e) * (.65 + .35 * R()) * (pass ? .72 : 1), lean = (R() - .5) * hb * .5 + (x / w - .5) * hb * .35;
          const q = (pass ? .5 : .12) + .4 * (hb / (h * hmax)) + (R() - .5) * .22 + (lean * ld > 0 ? .1 * C.side : 0);
          const wide = bw * (.8 + .5 * R()); pTri(ls[ti(q, 6)], x - wide, Y + 1, x + wide, Y + 1, x + lean, Y - hb);
        }
        fTri(g, pal, ls);
      }
       
      if (!wood && (sea === 'U' || sea === 'A' || sea === 'L')) {
        const ls = lists(2), hp = [C.col([214, 208, 150], .3), C.col([150, 134, 82], 0)];
        for (let i = 0; i < nb * .1; i++) { const x = w * (.04 + .92 * R()), e = Math.pow(Math.sin(PI * x / w), .6), hb = h * hmax * (.5 + .5 * e) * (.8 + .2 * R()); ls[R() < .5 ? 0 : 1].push(x + (R() - .5) * hb * .2, Y - hb, Math.max(.9, h * .014), Math.max(1.6, h * .05), .1 * (R() - .5)); }
        fEll(g, hp, ls);
      }
    };
    const stem = (x0, y0, x1, y1, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (x1 - x0) * .2, (y0 + y1) / 2, x1, y1); g.stroke(); };
    if (kind === 'snow') {    
      const pk = .34 + .32 * R(), tw2 = R() < .6, am = .35 + .4 * R(), pk2 = clamp(pk + (.2 + .1 * R()) * (pk > .5 ? -1 : 1), .16, .84), wa = .17 + .09 * R(), wb = .13 + .06 * R(), vS = R() * 6, tall = .4 + .24 * R(), N = 36, ys = [];
      const raw = u => (1 / (1 + Math.pow(Math.abs(u - pk) / wa, 3)) + (tw2 ? am * Math.exp(-Math.pow((u - pk2) / wb, 2)) : 0) + .3 * Math.sin(PI * u) * (1 + .3 * Math.sin(u * 13 + vS))) * Math.pow(Math.sin(PI * clamp(u, 0, 1)), .5);
      let mx = 0; for (let i = 0; i <= N; i++) { ys.push(raw(i / N)); mx = Math.max(mx, ys[i]); }
      const prof = x => { const q = clamp(x / w, 0, 1) * N, i = Math.min(N - 1, q | 0); return h * (1 - tall * (ys[i] + (ys[i + 1] - ys[i]) * (q - i)) / mx); };
      const outline = () => { g.beginPath(); g.moveTo(0, Y + 1); for (let i = 0; i <= N; i++) g.lineTo(w * i / N, prof(w * i / N)); g.lineTo(w, Y + 1); g.closePath(); };
      const dc = [C.col([112, 86, 66], -.1), C.col([150, 128, 98], .2)], twig = (x, y, l, a, lw, col, d) => { const ex = x + Math.sin(a) * l, ey = y - Math.cos(a) * l; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a * .4) * l * .5, y - l * .5, ex, ey); g.stroke(); if (d > 0) for (const s of [-1, 1]) twig(x + (ex - x) * (.5 + .2 * R()), y + (ey - y) * (.5 + .2 * R()), l * (.35 + .25 * R()), a + s * (.35 + .4 * R()), Math.max(.6, lw * .65), col, d - 1); };
      const stick = (x, k) => { const l = h * (.2 + .3 * R()) * k; twig(x, prof(x) + h * .05, l, (R() - .5) * .9 + (x / w - pk) * .5, Math.max(.7, h * .011), dc[R() < .5 ? 0 : 1], wood || R() < .4 ? 1 : 0); };
      g.lineCap = 'round'; const nd = Math.round(4 + w / h * 1.6); for (let i = 0; i < nd; i++) stick(w * clamp(pk + (R() - .5) * .62, .1, .9), 1);    
      outline(); g.fillStyle = C.col([234, 239, 246], .2, 1); g.fill();
      g.save(); g.clip();
      const flank = (u, r, col, a) => { const x = w * u, y = prof(x) + h * .16; g.save(); g.translate(x, y); g.scale(w * r / (h * .5), 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, h * .5); gr.addColorStop(0, C.col(col, -.6, 1, a)); gr.addColorStop(.5, C.col(col, -.6, 1, a * .6)); gr.addColorStop(1, C.col(col, -.6, 1, 0)); g.fillStyle = gr; g.fillRect(-h * .5, -h * .5, h, h); g.restore(); };
      flank(pk - ld * wa * .95, .2, [160, 180, 220], .85); if (tw2) flank(pk2 - ld * wb * .9, .13, [168, 186, 222], .6);
      g.globalAlpha = .9; g.fillStyle = C.col([250, 251, 254], .9, 1); g.beginPath();    
      for (let i = 0; i <= 10; i++) { const x = w * (pk + ld * (-.03 + .26 * i / 10)); if (i) g.lineTo(x, prof(x) - 1); else g.moveTo(x, prof(x) - 1); }
      for (let i = 10; i >= 0; i--) { const x = w * (pk + ld * (-.03 + .26 * i / 10)); g.lineTo(x, prof(x) + h * (.02 + .13 * Math.sin(PI * i / 10) * (1 + .3 * Math.sin(i * .8 + vS)))); }
      g.closePath(); g.fill(); g.globalAlpha = 1; g.restore();
      for (let i = 0; i < 2 + sub % 3; i++) { const x = w * (.15 + .7 * R()); twig(x, prof(x) + h * .07, h * (.1 + .12 * R()), (R() - .5) * 1.2, Math.max(.6, h * .008), dc[i & 1], 0); }    
      { const m = g.createLinearGradient(0, h * .88, 0, h); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, w, h); g.restore(); }
      return;
    }
    if (kind === 'sasa') {
      const lp = sea === 'A' || sea === 'L' ? [[56, 92, 48], [150, 170, 84]] : sea === 'S' ? [[56, 92, 48], [136, 170, 84]] : [[28, 66, 40], [112, 156, 70]], lpal = PAL(C, lp[0], lp[1], 6), edge = (sea === 'L' || sea === 'S') ? C.col([172, 186, 112], .2, .2) : null;
      ground(); const nst = Math.max(6, Math.round(w / (h * .26)));
      const layer = [lists(6), lists(6)];
      for (let i = 0; i < nst; i++) {
        const x0 = w * (.04 + .92 * R()), e = Math.pow(Math.sin(PI * x0 / w), .5), top = h * (.35 + .6 * e) * (.65 + .35 * R()), lean = (R() - .5) * h * .5 + (x0 / w - .5) * h * .5, sx = x0 + lean, sy = Y - top;
        const nw = 2 + ((R() * 3) | 0), ll = h * (.22 + .1 * R()), front = R() < .4 ? 1 : 0;
        g.strokeStyle = C.col([92, 112, 56], 0); g.lineWidth = Math.max(.6, h * .008); g.beginPath(); g.moveTo(x0, Y); g.quadraticCurveTo(x0, sy + top * .4, sx, sy); g.stroke();
        for (let k = 0; k < nw; k++) {
          const wy = sy + k * ll * .55, wx = sx - lean * (k * .1);
          for (let j = 0; j < 6; j++) {
            const a = -1.5 + 3 * (j + R() * .6) / 6 + .1, len = ll * (.75 + .5 * R()) * (1 - .1 * k), ex = wx + Math.sin(a) * len, ey = wy - Math.cos(a) * len * .35 + len * .45, q = .2 + .4 * (1 - k / nw) + (ex > wx ? 1 : -1) * ld * C.side * .16 + (R() - .5) * .25 + front * .15;
            const ls = layer[front][ti(q, 6)], nx = -(ey - wy), ny = ex - wx, nl = Math.hypot(nx, ny) || 1, wd = len * .2;
            ls.push(wx, wy, ex, ey, wx + (ex - wx) * .5 + nx / nl * wd, wy + (ey - wy) * .5 + ny / nl * wd, wx + (ex - wx) * .5 - nx / nl * wd, wy + (ey - wy) * .5 - ny / nl * wd);
          }
        }
      }
      for (const l of layer) for (let i = 0; i < 6; i++) { const a = l[i]; if (!a.length) continue; if (edge) { g.fillStyle = edge; g.beginPath(); for (let k = 0; k < a.length; k += 8) leaf(g, a, k, 1.1); g.fill(); } g.fillStyle = lpal[i]; g.beginPath(); for (let k = 0; k < a.length; k += 8) leaf(g, a, k, 1); g.fill(); }
      return;
    }
    if (kind === 'susuki') {
      const dead = sea === 'L', ns = Math.max(5, Math.round(w / (h * .12))), bl = lists(6), spal = PAL(C, dead ? [96, 80, 52] : [96, 100, 50], dead ? [190, 168, 112] : [200, 188, 108], 6);
      ground();
      for (let i = 0; i < ns * 3; i++) { const x = w * (.05 + .9 * R()), hb = h * (.35 + .4 * R()) * (.5 + .5 * Math.sin(PI * x / w)), lean = (R() - .5) * hb * .9 + (x / w - .5) * hb * .6, hb2 = hb; const wd = Math.max(.7, h * .012); pTri(bl[ti(.15 + .6 * R() + (lean * ld > 0 ? .1 * C.side : 0), 6)], x - wd, Y + 1, x + wd, Y + 1, x + lean * 1.6, Y - hb2); }
      fTri(g, spal, bl);
      const plume = C.cs > .2 && !dead ? [C.col([255, 244, 214], 1, 1), C.col([252, 222, 150], 1, 1)] : [C.col(dead ? [196, 184, 156] : [226, 208, 164], .3), C.col([168, 146, 100], 0)], stemC = C.col(dead ? [150, 122, 84] : [156, 140, 84], 0);
      const pl = [[], []];
      for (let i = 0; i < ns; i++) {
        const x = w * (.08 + .84 * R()), hb = h * (.5 + .27 * R()) * (.6 + .4 * Math.sin(PI * x / w)), lean = ((x / w - .5) * .6 + (R() - .5) * .6) * hb * .45, tx = x + lean, ty = Y - hb;
        stem(x, Y, tx, ty, Math.max(.7, h * .01), stemC);
        const ln = h * (.17 + .06 * R()), dx = (lean > 0 ? 1 : -1) * (.3 + .3 * R()), nsp = 13;    
        let px = tx, py = ty;
        for (let k = 0; k < nsp; k++) {
          const t = k / (nsp - 1), nx = tx + dx * ln * .75 * t, ny = ty - ln * (.95 * t - .3 * t * t), sl = ln * .3 * (1 - .45 * t);
          pl[1].push(px, py, nx, ny); px = nx; py = ny;
          pl[0].push(nx, ny, nx - sl * .55 + dx * sl * .3, ny - sl * .75); pl[0].push(nx, ny, nx + sl * .55 + dx * sl * .3, ny - sl * .7);
        }
      }
      g.lineCap = 'round'; g.lineWidth = Math.max(.7, h * .012); g.strokeStyle = plume[1]; g.beginPath(); for (let k = 0; k < pl[1].length; k += 4) { g.moveTo(pl[1][k], pl[1][k + 1]); g.lineTo(pl[1][k + 2], pl[1][k + 3]); } g.stroke();
      g.lineWidth = Math.max(.6, h * .008); g.strokeStyle = plume[0]; g.beginPath(); for (let k = 0; k < pl[0].length; k += 4) { g.moveTo(pl[0][k], pl[0][k + 1]); g.lineTo(pl[0][k + 2], pl[0][k + 3]); } g.stroke();
      return;
    }
    if (kind === 'fuki') {
      if (sea === 'S') {    
        grass(Math.round(w / 2.4), .42, 1);
        const bud = lists(3), bp = [C.col([150, 168, 70], 0), C.col([200, 208, 112], .4), C.col([232, 232, 150], .8)];
        for (let i = 0; i < 4 + (w / (h * 2) | 0); i++) { const x = w * (.1 + .8 * R()), by = Y - h * (.1 + .12 * R()), r = h * (.11 + .05 * R()); bud[ti(R(), 3)].push(x, by - r * .6, r * .8, r * 1.15, 0); }
        fEll(g, bp, bud); return;
      }
      grass(Math.round(w / 3), .3, 1);
       
      const nl = 5 + ((R() * 3) | 0) + (w > h * 3 ? 2 : 0), lv = [];
      for (let i = 0; i < nl; i++) { const rl = h * (.14 + .24 * Math.pow(R(), 1.4)); lv.push({ rl, x: clamp(w * (.14 + .72 * (i + R()) / nl), rl, w - rl), y: Y - h * (.2 + .5 * R()), sy: .34 + .42 * R(), rot: (R() - .5) * 1.0, ph: R() * 6, t: R() }); }
      lv.sort((a, b) => a.y - b.y);
      lv.forEach((l, i) => {
        const dp = i / nl, bc = mix(mix([54, 108, 52], [104, 160, 72], .25 + .6 * l.t), [28, 70, 42], .35 * (1 - dp));
        stem(l.x + (R() - .5) * l.rl * .8, Y, l.x, l.y, Math.max(1, h * .016), C.col([128, 158, 84], -.2));
        fukiLeaf(g, l.x, Math.max(l.y, l.rl * l.sy + 1), l.rl, l.sy, l.rot, l.ph, ld, bc, C.col);
      });
      return;
    }
     
    grass(Math.round(Math.min(w / (Math.max(1.5, h * .06)), 340)), wood ? .8 : .72, 1);
    if (wood || sea === 'W') return;
    if (sub === 1 && sea !== 'S') {    
      const lp = lists(3), yp = [C.col(sea === 'L' ? [142, 126, 92] : [92, 130, 92], 0), C.col(sea === 'L' ? [170, 150, 110] : [130, 168, 116], .3), C.col(sea === 'L' ? [196, 176, 132] : [176, 202, 150], .6)];
      for (let i = 0; i < 2 + (w > h * 3 ? 1 : 0); i++) { const x = w * (.2 + .6 * R()), hb = h * (.62 + .22 * R()), lean = (R() - .5) * hb * .3; stem(x, Y, x + lean, Y - hb, Math.max(.7, h * .01), yp[0]); for (let k = 0; k < 9; k++) { const t = .25 + .75 * k / 8, px = x + lean * t * t, py = Y - hb * t, ln = h * .17 * (1.05 - .6 * t); for (const s of [-1, 1]) { lp[ti(R(), 3)].push(px, py, px + s * ln, py - ln * (.4 + .3 * R()), px + s * ln * .45, py - ln * .1 + ln * .18); } } }
      g.lineCap = 'round'; g.lineWidth = Math.max(.9, h * .02); for (let i = 0; i < 3; i++) { const a = lp[i]; if (!a.length) continue; g.strokeStyle = yp[i]; g.beginPath(); for (let k = 0; k < a.length; k += 6) { g.moveTo(a[k], a[k + 1]); g.quadraticCurveTo(a[k + 4], a[k + 5], a[k + 2], a[k + 3]); } g.stroke(); }
    } else if (sub === 2 && (sea === 'U' || sea === 'A' || sea === 'L')) {    
      const colr = sea === 'A' ? [[150, 110, 40], [230, 156, 60]] : sea === 'L' ? [[124, 96, 62], [170, 138, 86]] : [[44, 96, 46], [130, 176, 80]], ip = PAL(C, colr[0], colr[1], 5), ls = lists(5);
      const ni = 2 + (w > h * 3 ? 1 : 0), sc = C.col(sea === 'L' ? [128, 92, 66] : sea === 'A' ? [140, 104, 66] : [96, 112, 62], 0);
      for (let i = 0; i < ni; i++) {
        const x = w * (.22 + .56 * (i + R() * .4) / ni), hb = h * (.8 + .18 * R()), lean = (R() - .5) * h * .25; stem(x, Y, x + lean, Y - hb, Math.max(1, h * .02), sc);
        const nl2 = sea === 'L' ? 3 : 7; for (let k = 0; k < nl2; k++) { const t = .3 + .7 * k / (nl2 - 1), px = x + lean * t, py = Y - hb * t, s = k & 1 ? 1 : -1, ln = h * (.3 - .1 * t) * (.65 + .6 * R()), a = (s > 0 ? .25 - .75 * t : PI - .25 + .75 * t) + (R() - .5) * .9; ls[ti(.25 + .5 * t + s * ld * C.side * .15 + (R() - .5) * .3, 5)].push(px + Math.cos(a) * ln * .5, py + Math.sin(a) * ln * .5, ln * .62, ln * .34, a); }
        if (sea === 'U') { g.fillStyle = C.col([244, 240, 226], 1, .4); g.beginPath(); for (let k = 0; k < 9; k++) { const fx = x + lean + (R() - .5) * h * .16, fy = Y - hb - R() * h * .12; g.moveTo(fx + Math.max(.9, h * .012), fy); g.arc(fx, fy, Math.max(.9, h * .012), 0, TAU); } g.fill(); }
      }
      fEll(g, ip, ls);
    } else if (sub === 3 && (sea === 'U') && m >= 6 && m <= 8) {    
      const flw = R() < .15 ? 'rose' : m <= 7 ? (R() < .75 ? 'lupin' : 'kanzo') : 'kanzo', nf = flw === 'rose' ? 3 : 2 + (w > h * 3 ? 2 : 0);
      for (let i = 0; i < nf; i++) {
        const x = w * (.12 + .76 * R()), lean = (R() - .5) * h * .2;
        if (flw === 'lupin') {
          const hb = h * (.78 + .2 * R()); stem(x, Y, x + lean, Y - hb, Math.max(.8, h * .012), C.col([80, 120, 60], 0));
          const lc = [[112, 78, 170], [146, 104, 190], [214, 130, 176], [236, 190, 214]], base = R() < .7 ? 0 : 2, fl = lists(2); const nn = Math.round(16 + 10 * R());
          for (let k = 0; k < nn; k++) { const t = .55 + .45 * k / nn, fx = x + lean * t + (R() - .5) * h * .05, fy = Y - hb * t + (R() - .5) * h * .02, r = h * (.032 - .012 * (k / nn)); fl[R() < .5 ? 0 : 1].push(fx, fy, Math.max(.8, r)); }
          fCir(g, [C.col(lc[base], 0), C.col(lc[base + 1], 1)], fl);
          const lf = lists(2); for (let k = 0; k < 6; k++) { const a = -1.2 + 2.4 * k / 5; lf[k & 1].push(x, Y, x + Math.sin(a) * h * .22, Y - Math.cos(a) * h * .16); } fSeg(g, [C.col([52, 100, 52], 0), C.col([96, 144, 70], 1)], lf, Math.max(1, h * .02));
        } else if (flw === 'kanzo') {
          const hb = h * (.6 + .25 * R()); stem(x, Y, x + lean, Y - hb, Math.max(.8, h * .012), C.col([90, 130, 60], 0));
          const kk = lists(2); for (let k = 0; k < 3; k++) kk[k & 1].push(x + lean + (k - 1) * h * .05, Y - hb - h * .02 * (k & 1), Math.max(1, h * .045));
          fCir(g, [C.col([236, 140, 30], 0, .3), C.col([252, 178, 60], 1, .3)], kk);
        } else {
          const hb = h * (.4 + .2 * R()), fx = x + lean, fy = Y - hb; stem(x, Y, fx, fy, Math.max(.8, h * .012), C.col([70, 100, 50], 0));
          g.fillStyle = C.col([212, 64, 120], 0, .3); g.beginPath(); for (let k = 0; k < 5; k++) { const a = TAU * k / 5, r = Math.max(1, h * .045); g.moveTo(fx + Math.cos(a) * r * 1.1 + r, fy + Math.sin(a) * r * 1.1); g.arc(fx + Math.cos(a) * r * 1.1, fy + Math.sin(a) * r * 1.1, r, 0, TAU); } g.fill();
          g.fillStyle = C.col([250, 214, 70], 1, .3); g.beginPath(); g.arc(fx, fy, Math.max(.8, h * .028), 0, TAU); g.fill();
        }
      }
    } else if (sea === 'S' && sub === 2 && m === 4) {    
      const x0 = w * (.25 + .5 * R()), rx = Math.min(w * .16, h * .7), ry = Math.max(1.6, h * .14); for (const p of [0, 1]) { g.fillStyle = C.col(p ? [244, 247, 251] : [176, 192, 216], p ? .6 : -.4, 1, .95); g.beginPath(); g.moveTo(x0 - rx, Y); for (let i = 1; i < 9; i++) g.lineTo(x0 - rx + 2 * rx * i / 9, Y - ry * (p ? .35 : 0) - ry * Math.sin(PI * i / 9) * (.75 + .25 * Math.sin(i * 2.3 + sub))); g.lineTo(x0 + rx, Y); g.closePath(); g.fill(); }
    } else if (sea === 'S' && sub === 1) {    
      const bud = lists(2), bp = [C.col([172, 188, 84], 0), C.col([218, 224, 130], .5)];
      for (let i = 0; i < 3; i++) { const x = w * (.1 + .8 * R()), r = h * (.09 + .04 * R()); bud[i & 1].push(x, Y - r * 1.2, r * .75, r * 1.1, 0); }
      fEll(g, bp, bud);
    }
  }
  function leaf(g, a, k, sc) { const cx = a[k], cy = a[k + 1], ex = a[k + 2], ey = a[k + 3]; if (sc === 1) { g.moveTo(cx, cy); g.quadraticCurveTo(a[k + 4], a[k + 5], ex, ey); g.quadraticCurveTo(a[k + 6], a[k + 7], cx, cy); } else { const f = sc; g.moveTo(cx, cy); g.quadraticCurveTo(cx + (a[k + 4] - cx) * f, cy + (a[k + 5] - cy) * f, ex + (ex - cx) * .06, ey + (ey - cy) * .06); g.quadraticCurveTo(cx + (a[k + 6] - cx) * f, cy + (a[k + 7] - cy) * f, cx, cy); } }

   
  function paintRoll(g, w, h, C, R, wrapKind, tilt) {
    const ld = C.ld, ry = h / 2, rx = h * .2, fx = rx + 1, ex = w - rx - 1;    
    const cols = wrapKind === 0 ? [[214, 192, 118], [236, 218, 150], [150, 128, 70]] : wrapKind === 1 ? [[226, 230, 234], [250, 252, 254], [160, 168, 184]] : [[44, 48, 56], [92, 98, 112], [18, 20, 26]];
    const body = new Path2D(); body.moveTo(fx, 1); body.lineTo(ex, 1); body.ellipse(ex, ry, rx, ry - 1, 0, -PI / 2, PI / 2); body.lineTo(fx, h - 1); body.closePath();
     
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, C.col(cols[1], 1, wrapKind === 1 ? .6 : .2)); gr.addColorStop(.45, C.col(cols[0], 0.2)); gr.addColorStop(1, C.col(cols[2], -.9));
    g.fillStyle = gr; g.fill(body);
    g.save(); g.clip(body);
     
    g.strokeStyle = C.col(cols[2], -.3, 0, wrapKind === 0 ? .5 : .35); g.lineWidth = Math.max(.7, h * .012);
    for (let i = 1; i < 8; i++) { const x = fx + (ex - fx) * i / 8 + (R() - .5) * 2; g.beginPath(); g.ellipse(x, ry, rx * .55, ry, 0, -PI / 2, PI / 2); g.stroke(); }
    if (wrapKind === 0) { g.strokeStyle = C.col([250, 238, 180], .8, 0, .5); g.lineWidth = Math.max(.6, h * .008); g.beginPath(); for (let i = 0; i < 26; i++) { const x = fx + (ex - fx) * R(), y = h * R(); g.moveTo(x, y); g.lineTo(x + h * .1, y + (R() - .5) * h * .03); } g.stroke(); }
    else {  
      g.fillStyle = C.col([255, 255, 255], 1, 1, wrapKind === 1 ? .5 : .32); g.beginPath(); g.ellipse((fx + ex) / 2 + ld * (ex - fx) * .12, h * .24, (ex - fx) * .42, h * .06, 0, 0, TAU); g.fill();
      g.strokeStyle = C.col(cols[wrapKind === 1 ? 2 : 1], 0, 0, .3); g.lineWidth = Math.max(.7, h * .01); g.beginPath(); for (let i = 0; i < 5; i++) { const y = h * (.18 + .15 * i + .05 * R()); g.moveTo(fx, y); g.quadraticCurveTo((fx + ex) / 2, y + h * .05 * (R() - .3), ex, y - h * .02); } g.stroke();
    }
    g.restore();
     
    g.save(); g.beginPath(); g.ellipse(fx, ry, rx, ry - 1, 0, 0, TAU); g.clip();
    if (wrapKind === 0) {
      g.fillStyle = C.col(cols[0], 0); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { const k = 1 - i / 14; g.strokeStyle = C.col(i & 1 ? [196, 168, 92] : [236, 214, 140], i & 1 ? -.3 : .5, 0, .9); g.lineWidth = Math.max(.7, h * .016); g.beginPath(); g.ellipse(fx + (R() - .5) * 1.5, ry + (R() - .5) * 1.5, rx * k, (ry - 1) * k, 0, 0, TAU); g.stroke(); }
      g.fillStyle = C.col([120, 98, 52], -.5); g.beginPath(); g.ellipse(fx, ry, rx * .08, ry * .08, 0, 0, TAU); g.fill();
    } else {
      const g2 = g.createRadialGradient(fx - rx * .2 * ld, ry - ry * .25, 1, fx, ry, ry); g2.addColorStop(0, C.col(cols[1], 1, .6)); g2.addColorStop(1, C.col(cols[wrapKind === 1 ? 0 : 0], -.4));
      g.fillStyle = g2; g.fillRect(0, 0, w, h); g.strokeStyle = C.col(cols[2], 0, 0, .35); g.lineWidth = Math.max(.7, h * .012);
      for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(fx, ry, rx * (.25 + .25 * i), (ry - 1) * (.25 + .25 * i), 0, 0, TAU); g.stroke(); }
    }
    g.restore();
    g.strokeStyle = C.col(cols[2], -.4, 0, .5); g.lineWidth = Math.max(.7, h * .012); g.beginPath(); g.ellipse(fx, ry, rx, ry - 1, 0, 0, TAU); g.stroke();
  }

   
  function paintCow(g, w, h, C, R, pose, pat) {
    const X = x => x * h, black = pat === 0, lie = pose === 2, by = lie ? .3 : 0, ld = C.ld;
    const white = black ? [46, 44, 48] : [240, 238, 232], dk = [34, 32, 36];
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(X(pts[0]), X(pts[1])); for (let i = 2; i < pts.length; i += 2) g.lineTo(X(pts[i]), X(pts[i + 1])); g.closePath(); g.fill(); };
    const hoof = C.col([48, 44, 44], 0), legW = C.col(black ? [50, 48, 52] : [226, 224, 220], 0, .1), legFar = C.col(black ? [30, 28, 32] : [150, 150, 160], -1, .1);
    const hind = (x, col) => { poly([x, .5, x + .15, .5, x + .11, .74, x + .14, .94, x + .14, 1, x + .03, 1, x + .05, .76], col); g.fillStyle = hoof; g.fillRect(X(x + .03), X(.95), X(.11), X(.05)); };
    const fore = (x, col) => { poly([x, .52, x + .11, .52, x + .09, .94, x + .1, 1, x, 1, x + .01, .94], col); g.fillStyle = hoof; g.fillRect(X(x), X(.95), X(.1), X(.05)); };
    if (!lie) { hind(.46, legFar); fore(1.2, legFar); }
     
    const body = new Path2D(), Y = y => y + by, bz = (p, a) => p.bezierCurveTo(X(a[0]), X(Y(a[1])), X(a[2]), X(Y(a[3])), X(a[4]), X(Y(a[5])));
    body.moveTo(X(.2), X(Y(.26))); bz(body, [.16, .12, .3, .09, .5, .12]); bz(body, [.8, .15, 1.1, .1, 1.35, .08]); bz(body, [1.5, .08, 1.58, .2, 1.55, .4]); bz(body, [1.52, .58, 1.4, .66, 1.2, .64]); bz(body, [.9, .68, .6, .66, .38, .62]); bz(body, [.24, .56, .21, .42, .2, .26]); body.closePath();
    const neck = new Path2D(), nz = (a) => neck.bezierCurveTo(X(a[0]), X(a[1]), X(a[2]), X(a[3]), X(a[4]), X(a[5]));
    let hc, ear;
    if (pose === 1) { neck.moveTo(X(1.26), X(.1)); nz([1.5, .05, 1.72, .17, 1.86, .3]); neck.lineTo(X(1.92), X(.47)); nz([1.76, .42, 1.62, .5, 1.5, .62]); neck.closePath(); hc = [1.97, .43, .17, .085, 1.0]; ear = [1.83, .27, -.5]; }
    else if (pose === 0) { neck.moveTo(X(1.26), X(.1)); nz([1.5, .1, 1.72, .3, 1.8, .6]); neck.lineTo(X(1.9), X(.86)); neck.lineTo(X(1.72), X(.84)); nz([1.66, .68, 1.58, .56, 1.5, .6]); neck.closePath(); hc = [1.88, .91, .17, .08, 1.38]; ear = [1.76, .76, -.3]; }
    else { neck.moveTo(X(1.3), X(.42)); nz([1.45, .32, 1.58, .22, 1.7, .15]); neck.lineTo(X(1.84), X(.25)); nz([1.72, .34, 1.62, .46, 1.5, .62]); neck.closePath(); hc = [1.86, .26, .17, .085, .65]; ear = [1.72, .13, -.5]; }
    const fill = new Path2D(); fill.addPath(body); fill.addPath(neck);
    const g1 = g.createLinearGradient(0, X(.1), 0, X(.72 + by)); g1.addColorStop(0, C.col(white, 1, .3)); g1.addColorStop(.5, C.col(white, .15, .2)); g1.addColorStop(1, C.col(mix(white, [96, 104, 140], .5), -1, .2));
    g.fillStyle = g1; g.fill(fill);
    if (!black) {
      g.save(); g.clip(fill); g.fillStyle = C.col(dk, 0, .1); g.beginPath();
      const nb = 4 + ((R() * 3) | 0);
      for (let i = 0; i < nb; i++) {
        const cx0 = X(.3 + 1.1 * R()), cy0 = X(Y(.2 + .35 * R())), r0 = X(.08 + .14 * R()), n = 8, ph = R() * 6, pts = [];
        for (let k = 0; k < n; k++) { const a = TAU * k / n, rr = r0 * (.55 + .65 * R()); pts.push([cx0 + Math.cos(a + ph) * rr * 1.3, cy0 + Math.sin(a + ph) * rr * .9]); }
        g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
      }
      g.fill();
      const g2 = g.createLinearGradient(0, X(.1), 0, X(.72 + by)); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.55, 'rgba(0,0,0,0)'); g2.addColorStop(1, C.col([40, 44, 80], -1, .3, .42)); g.fillStyle = g2; g.fillRect(0, 0, w, h);
      g.restore();
    } else { g.save(); g.clip(fill); const g2 = g.createLinearGradient(0, X(.1), 0, X(.72 + by)); g2.addColorStop(0, C.col([130, 134, 150], 1, .3, .5)); g2.addColorStop(.3, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = g2; g.fillRect(0, 0, w, h); g.restore(); }
     
    g.strokeStyle = C.col(black ? [30, 28, 30] : [222, 220, 216], 0); g.lineWidth = Math.max(1, h * .022); g.lineCap = 'round'; g.beginPath(); g.moveTo(X(.2), X(Y(.2))); g.quadraticCurveTo(X(.11), X(Y(.45)), X(.14), X(Y(.74))); g.stroke();
    g.fillStyle = C.col(dk, 0); g.beginPath(); g.ellipse(X(.14), X(Y(.79)), X(.022), X(.06), .05, 0, TAU); g.fill();
     
    g.fillStyle = C.col([226, 172, 170], 0); g.beginPath(); g.ellipse(X(.5), X(Y(.66)), X(.07), X(.04), 0, 0, TAU); g.fill();
    if (!lie) { hind(.3, legW); fore(1.36, legW); }
    else { g.fillStyle = legW; g.beginPath(); g.ellipse(X(.5), X(.93), X(.32), X(.065), 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(X(1.35), X(.95), X(.22), X(.05), .04, 0, TAU); g.fill(); }
     
    const headCol = black ? [38, 36, 40] : (pat % 2 ? [240, 238, 232] : dk);
    g.fillStyle = C.col(headCol, 0, .2); g.beginPath(); g.ellipse(X(hc[0]), X(hc[1]), X(hc[2]), X(hc[3]), hc[4], 0, TAU); g.fill();
    if (!black && pat % 2 === 0) { g.fillStyle = C.col([244, 242, 238], .5, .3); g.beginPath(); g.ellipse(X(hc[0] + .03 * Math.cos(hc[4])), X(hc[1] + .03 * Math.sin(hc[4])), X(.12), X(.018), hc[4], 0, TAU); g.fill(); }
    g.fillStyle = C.col([206, 160, 160], 0); g.beginPath(); g.ellipse(X(hc[0] + .14 * Math.cos(hc[4])), X(hc[1] + .14 * Math.sin(hc[4])), X(.05), X(.04), hc[4], 0, TAU); g.fill();
    g.fillStyle = C.col([30, 28, 30], 0); g.beginPath(); g.ellipse(X(ear[0]), X(ear[1]), X(.075), X(.03), ear[2], 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(X(hc[0] - .05 * Math.cos(hc[4]) - .02), X(hc[1] - .05 * Math.sin(hc[4]) - .03), Math.max(.5, h * .008), 0, TAU); g.fill();
  }

   
  const SEA = se => se.snow ? 'W' : se.late ? 'L' : se.autumn ? 'A' : se.spring ? 'S' : 'U';
  const fogOf = (env, km) => { const a = env.air([0, 0, 0], km), b = env.air([255, 255, 255], km); return Math.round(clamp(1 - (b[0] - a[0]) / 255, 0, 1) * 5); };
  function keyOf(env, th, sea, backlit) {    
    const L = env.L || {}, cs = backlit ? (L.sun && L.sun.alt > 0 ? Math.round(Math.cos(L.sun.da) * 2) : 9) : 0;
    return env.lightKey + '.' + sea + '.' + fogOf(env, th.dk) + '.' + cs;
  }
   
  function shadow(c, th, env, px, hm, wm, minPx) {
    const L = env.L || {}, s = env.f / (th.dk * 1000);
    if (env.lite || env.night > .2 || !L.sun || L.sun.alt <= .03 || hm * s < minPx) return;
    const da = L.sun.da, ca = Math.cos(da), back = ca < 0, y = th.y;
    const len = hm * (back ? Math.min(.35, 1 / Math.tan(L.sun.alt)) : Math.min(5, 1 / Math.tan(L.sun.alt)));
    const dx = -Math.sin(da) * len * s, dy = Math.abs(ca) * len * s * 3 / (th.dk * 1000), bw = wm * s * .12, tw = wm * s * .38, e = Math.max(.8, wm * s * .06) + Math.abs(dy) * .15;
    c.fillStyle = env.se.snow ? `rgba(84,104,160,${.34 * env.day})` : `rgba(18,32,22,${.24 * env.day})`;
    c.beginPath(); c.moveTo(px - bw, y); c.lineTo(px + bw, y); c.lineTo(px + dx + tw, y + dy + e); c.lineTo(px + dx - tw, y + dy + e * .3); c.closePath(); c.fill();
  }
   
   
  function blit(c, sp, x, y, hpx) {
    const w = hpx * sp.width / sp.height;
    if (hpx >= 26 && hpx <= sp.height) { c.imageSmoothingEnabled = false; c.drawImage(sp, x - w / 2, y - hpx, w, hpx); c.imageSmoothingEnabled = true; }
    else c.drawImage(sp, x - w / 2, y - hpx, w, hpx);
  }
   
  const TWK = { cf: .016, bi: .017, la: .015, br: .031 }, BARK = { cf: [96, 84, 74], bi: [238, 236, 228], la: [92, 70, 56], br: [70, 56, 46] };
  function ground(g, w, h, C, R, sea, kind, shrubOn) {
    const cx = w / 2, tw = h * TWK[kind], snow = sea === 'W', ld = C.ld, spread = Math.min(w * .34, h * .13), gp = { U: [[40, 82, 44], [140, 184, 86]], S: [[72, 112, 46], [164, 200, 96]], A: [[104, 112, 52], [196, 182, 98]], L: [[108, 92, 58], [194, 172, 114]], W: [[120, 100, 76], [170, 150, 112]] }[sea];
    g.fillStyle = C.col(BARK[kind], kind === 'bi' ? 0 : -.2, kind === 'bi' ? .5 : 0);
    g.beginPath(); g.moveTo(cx - tw * 2.8, h + 1); g.quadraticCurveTo(cx - tw * 1.15, h - tw * .45, cx - tw, h - tw * 3.4); g.lineTo(cx + tw, h - tw * 3.4); g.quadraticCurveTo(cx + tw * 1.15, h - tw * .45, cx + tw * 2.8, h + 1); g.closePath(); g.fill();
    if (h < 48) return;
    if (shrubOn && h >= 64) {
      const n = 2 + ((R() * 3) | 0);
      for (let k = 0; k < n; k++) {
        const sd = k & 1 ? 1 : -1, x = cx + sd * spread * (.35 + .9 * R()), r = h * (.028 + .03 * R()), y = h - r * .5;
        if (snow) {
          g.fillStyle = C.col([226, 234, 246], 0, 1); g.beginPath(); g.ellipse(x, y + r * .25, r * 1.25, r * .62, 0, PI, TAU); g.fill();
          g.fillStyle = C.col([170, 190, 224], -1, 1, .7); g.beginPath(); g.ellipse(x - ld * r * .35, y + r * .3, r * .8, r * .3, 0, PI, TAU); g.fill();
          g.strokeStyle = C.col([128, 82, 66], 0, .1); g.lineWidth = Math.max(.7, h * .003); g.beginPath(); for (let t = 0; t < 4; t++) { const bx = x + (R() - .5) * r * 1.4; g.moveTo(bx, y); g.lineTo(bx + (R() - .5) * r * .9, y - r * (.9 + .8 * R())); } g.stroke();
        } else {
          let pal, dens = 1;
          if (sea === 'A') { const hue = AUT[(R() * AUT.length) | 0]; pal = PAL(C, mix(hue, [56, 22, 20], .45), mix(hue, [255, 238, 150], .4), 5); }
          else if (sea === 'L') { const hue = mix([176, 108, 48], [214, 150, 60], R()); pal = PAL(C, mix(hue, [60, 30, 20], .5), mix(hue, [255, 220, 140], .3), 5); dens = .5; }
          else if (sea === 'S') { pal = PAL(C, [74, 118, 50], [176, 208, 100], 5); dens = .5; }
          else pal = PAL(C, [24, 62, 38], [112, 162, 74], 5);
          clump(g, C, x, y, r, pal, ld, dens, R, Math.max(1, r * .14));
        }
      }
    }
    const nb = Math.min(110, Math.round(spread * 2 / Math.max(1.5, h * .006))), ls = lists(5), pal = PAL(C, gp[0], gp[1], 5);
    if (snow) {
      g.fillStyle = C.col([240, 245, 252], .4, 1); g.beginPath(); g.ellipse(cx, h + h * .004, spread * .95, h * .02, 0, PI, TAU); g.fill();
      g.fillStyle = C.col([176, 194, 226], -1, 1, .65); g.beginPath(); g.ellipse(cx - ld * spread * .35, h + h * .004, spread * .6, h * .013, 0, PI, TAU); g.fill();
    }
    for (let i = 0; i < (snow ? Math.round(nb * .25) : nb); i++) {
      const x = cx + (R() - .5) * 2 * spread, e = 1 - Math.abs(x - cx) / spread * .55, hb = h * (.012 + .03 * R()) * e + 1, lean = (R() - .5) * hb * .8, bw = Math.max(.6, h * .0022);
      pTri(ls[ti(.2 + .6 * R() + (lean * ld > 0 ? .1 * C.side : 0), 5)], x - bw, h + 1, x + bw, h + 1, x + lean, h - hb);
    }
    fTri(g, pal, ls);
  }
  const run = (th, env, name, vi, flip, hpx, aspect, sea, draw, backlit, seedName) => {    
    const f = (g, w, h) => { const C = mkC(env, th, flip); if (flip) { g.translate(w, 0); g.scale(-1, 1); } draw(g, w, h, C, mkr(hstr(seedName || name) + vi * 7919)); };
    return P.bake(name, vi * 2 + (flip ? 1 : 0), hpx, aspect, keyOf(env, th, sea, backlit), f);
  };

  function tree(c, th, env) {
    const s = env.f / (th.dk * 1000), key = th.key, h = (10 + 12 * hash(key, 77)) * s;
    const X = P.__x || {};    
    if (h < MIN_TREE || X.notree || (X.nobig && h >= BIG_TREE)) return false;
    const kind = th.sp ? ('teasp'.includes(th.sp) ? 0 : 'cd'.includes(th.sp) ? 1 : 2) : th.r3 < .46 ? 0 : th.r3 < .64 ? 1 : 2, se = env.se, sea = SEA(se), x = th.x, fl = hash(key, 8) < .5;
    let name, vi, asp, paint, wm, kk;
    if (kind === 0) { vi = (hash(key, 6) * 4) | 0; name = 'cf' + (se.snow ? 'W' : ''); asp = (.44 + .24 * FAT[vi]) * 1.12; kk = 'cf'; wm = 5; paint = (g, w, hh, C, R) => { paintConifer(g, w, hh, C, R, vi); ground(g, w, hh, C, R, sea, 'cf', vi < 2); }; }
    else if (kind === 1) { vi = (hash(key, 7) * 4) | 0; name = 'bi' + sea; asp = .74; kk = 'bi'; wm = 4; paint = (g, w, hh, C, R) => { paintBirch(g, w, hh, C, R, vi, sea); ground(g, w, hh, C, R, sea, 'bi', vi !== 1); }; }
    else if (th.sp ? th.sp === 'k' : hash(key, 91) < .34) { vi = (hash(key, 7) * 4) | 0; name = 'la' + sea; asp = .58; kk = 'la'; wm = 5; paint = (g, w, hh, C, R) => { paintLarch(g, w, hh, C, R, vi, sea); ground(g, w, hh, C, R, sea, 'la', vi < 2); }; }
    else { vi = (hash(key, 7) * 4) | 0; name = 'br' + sea; asp = .86 + .03 * vi; kk = 'br'; wm = 8; paint = (g, w, hh, C, R) => { paintBroad(g, w, hh, C, R, vi, sea); ground(g, w, hh, C, R, sea, 'br', vi !== 2); }; }
    const lk = se.snow && kind === 0 ? 'W' : sea, big = h >= BIG_TREE;
     
    const sp = run(th, env, name, vi, fl, big ? Math.min(h, 512) : h, asp, lk, paint);
    if (!sp) return false;
    let low = null;
    if (big) { low = run(th, env, name + 'c', vi, fl, h * .5, asp * 2, lk, (g, w, hh, C, R) => { g.translate(0, -hh); paint(g, w, hh * 2, C, R); }, false, name); if (!low) return false; }
     
    const rx = Math.max(2, h * (kk === 'br' ? .075 : .042)), ry = rx * .27;
    if (!X.noshadow) { c.fillStyle = se.snow ? 'rgba(54,70,120,.28)' : 'rgba(8,18,10,.38)'; c.beginPath(); c.ellipse(x, th.y + ry * .2, rx, ry, 0, 0, TAU); c.fill(); }
    shadow(c, th, env, x, h / s, wm, 22);
    if (big) {
      c.save(); c.beginPath(); c.rect(x - h, th.y - h - 4, 2 * h, h * .508 + 8); c.clip(); blit(c, sp, x, th.y + h * .008, h); c.restore();
      blit(c, low, x, th.y + h * .008, h * .5);
    } else blit(c, sp, x, th.y + h * .008, h);
    return true;
  }
  const MIN_TREE = 26, BIG_TREE = 520;    
  const TA = [1.8, 2.6, 3.8, 5.5, 8];
  function tuft(c, th, env) {
    const s = env.f / (th.dk * 1000), key = th.key, se = env.se, w0 = (1.2 + 2.6 * th.r3) * s;
    if (w0 < 10) return false;
    const hh = (th.wood ? .9 : .45) * (.6 + th.r1) * s, sea = SEA(se), flip = hash(key, 9) < .5, sub0 = hash(key, 10);
    let kind = 'grass', sub = (sub0 * 4) | 0;
    if (se.snow) { kind = 'snow'; sub = (sub0 * 8) | 0; } else if (se.autumn && !th.wood && th.r1 > .35) kind = 'susuki'; else if (th.wood && th.r1 > .5) kind = 'sasa'; else if (!se.late && !th.wood && th.r1 > .84) kind = 'fuki';
    const want = 2 * w0 / (hh * (kind === 'susuki' ? 2.4 : kind === 'sasa' ? 1.8 : kind === 'fuki' ? 1.8 : 1.5)); let b = 0; for (let i = 1; i < 5; i++) if (Math.abs(Math.log(TA[i] / want)) < Math.abs(Math.log(TA[b] / want))) b = i;
    if (kind === 'susuki' || kind === 'sasa') b = Math.min(b, 3);
    const hpx = 2 * w0 / TA[b], vi = kind === 'snow' ? 40 + b * 8 + sub : b * 4 + sub, wood = !!th.wood;    
    const sp = run(th, env, 'tu-' + kind + (wood ? 'w' : ''), vi, flip, hpx, TA[b], sea, (g, w, hg, C, R) => paintTuft(g, w, hg, C, R, kind, sub, sea, wood), kind === 'susuki');
    if (!sp) return false;
    blit(c, sp, th.x, th.y + hpx * .04, hpx);
    return true;
  }
  function roll(c, th, env) {
    const s = env.f / (th.dk * 1000), r = .75 * s, hpx = 2 * r; if (hpx < 14) return false;
    const wv = hash(th.key, 8), wk = wv < .5 ? 0 : wv < .75 ? 1 : 2, flip = hash(th.key, 9) < .5, vi = wk * 3 + ((hash(th.key, 10) * 3) | 0), sea = SEA(env.se);
    const sp = run(th, env, 'rl' + wk, vi, flip, hpx, 1.3, 'U', (g, w, hg, C, R) => paintRoll(g, w, hg, C, R, wk, 0));
    if (!sp) return false;
    shadow(c, th, env, th.x, 1.5, 1.6, 3); blit(c, sp, th.x, th.y, hpx); return true;
  }
  function cow(c, th, env) {
    const u = env.f / (th.dk * 1000); if (u < 4) return false;
    const key = th.key, got = [];
    for (let j = 0; j < 3; j++) {
      const xx = th.x + (hash(key, j) - .5) * 26 * u, dir = hash(key, 5 + j) < .5 ? 1 : -1, pr = hash(key, 12 + j), pat = pr < .3 ? 0 : 1 + ((hash(key, 20 + j) * 5) | 0), pz = hash(key, 30 + j), pose = pz < .5 ? 0 : pz < .8 ? 1 : 2;
      const hpx = (pose === 2 ? 1.3 : 1.55) * u, asp = 2.2;
      const sp = run(th, env, 'co' + pose, pat, dir < 0, hpx, asp, 'U', (g, w, hg, C, R) => paintCow(g, w, hg, C, R, pose, pat));
      if (!sp) return false;
      got.push(sp, xx, hpx);
    }
    for (let j = 0; j < 3; j++) { shadow(c, th, env, got[j * 3 + 1], 1.5, 2.6, 3); blit(c, got[j * 3], got[j * 3 + 1], th.y, got[j * 3 + 2]); }
    return true;
  }
  P.plants = (c, th, env, flat) => {
    if (!P.bake) return false;
    if (P.__x && P.__x['no' + th.type]) return false;
    switch (th.type) { case 'tree': return tree(c, th, env); case 'tuft': return tuft(c, th, env); case 'roll': return roll(c, th, env); case 'cow': return cow(c, th, env); }
    return false;
  };
  P.treePaint = { paintConifer, paintBirch, paintLarch, paintBroad, paintTuft, fukiLeaf, mkC, mkr, hstr, SEA, FAT };    
})();
