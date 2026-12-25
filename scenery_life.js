

(() => {
  'use strict';
  const P = window.RailSceneryParts, { mix, rgb, hash, clamp, sm, sunlit, sunX } = P.u;
  const PI = Math.PI, TAU = PI * 2;
  const dark = (c, t) => mix(c, [22, 20, 28], t), light = (c, t) => mix(c, [255, 250, 238], t);
  const airStep = km => clamp(Math.round(Math.log2(Math.max(.05, km) / .05) * 1.5), 0, 12);
  const airKm = q => .05 * Math.pow(2, q / 1.5);

   
  function kit(env, kmq) {
    const { lit, air } = env, L = env.L || {}, km = airKm(kmq);
    const cs = L.sun && L.sun.alt > 0 ? Math.cos(L.sun.da) : 0;
    return {
      env, se: env.se, L, cs,
      front: clamp(-cs, -1, 1) * .7,            
      top: L.sun && L.sun.alt > 0 ? .6 : 0,      
      SH: (col, f = 0, keep = 0) => air(lit(sunlit(col, L, f), keep), km),
      LT: (col, keep = 0) => air(lit(col, keep), km),
    };
  }

   
  function tube(g, pts, ws) {
    const n = pts.length, Q = [], Wd = [];
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      for (let j = 0; j < 4; j++) {
        const t = j / 4, t2 = t * t, t3 = t2 * t, cr = k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        Q.push([cr(0), cr(1)]); Wd.push(ws[i] + (ws[i + 1] - ws[i]) * t);
      }
    }
    Q.push(pts[n - 1]); Wd.push(ws[n - 1]);
    const Lf = [], Rt = [];
    for (let i = 0; i < Q.length; i++) {
      const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      Lf.push([Q[i][0] - dy * Wd[i] / 2, Q[i][1] + dx * Wd[i] / 2]); Rt.push([Q[i][0] + dy * Wd[i] / 2, Q[i][1] - dx * Wd[i] / 2]);
    }
    g.beginPath(); g.moveTo(Lf[0][0], Lf[0][1]);
    for (let i = 1; i < Lf.length; i++) g.lineTo(Lf[i][0], Lf[i][1]);
    const e = Q[Q.length - 1], w = Wd[Wd.length - 1] / 2;
    g.arc(e[0], e[1], w, Math.atan2(Lf[Lf.length - 1][1] - e[1], Lf[Lf.length - 1][0] - e[0]), Math.atan2(Rt[Rt.length - 1][1] - e[1], Rt[Rt.length - 1][0] - e[0]) + (0), true);
    for (let i = Rt.length - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
    g.closePath();
  }
  const bez = (g, s) => {  
    g.moveTo(s[0], s[1]); for (let i = 2; i + 5 < s.length; i += 6) g.bezierCurveTo(s[i], s[i + 1], s[i + 2], s[i + 3], s[i + 4], s[i + 5]);
  };
  const fillC = (g, col, a) => { g.fillStyle = rgb(col, a == null ? 1 : a); g.fill(); };

   
  function fur(g, rnd, x0, y0, x1, y1, n, cols, len, ang, lw) {
    const buckets = cols.map(() => []);
    for (let i = 0; i < n; i++) { const b = (rnd() * cols.length) | 0, x = x0 + (x1 - x0) * rnd(), y = y0 + (y1 - y0) * rnd(), a = ang + (rnd() - .5) * .7, l = len * (.6 + .8 * rnd()); buckets[b].push(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); }
    g.lineWidth = lw; g.lineCap = 'round';
    cols.forEach((col, b) => { const q = buckets[b]; if (!q.length) return; g.strokeStyle = rgb(col, .55); g.beginPath(); for (let i = 0; i < q.length; i += 4) { g.moveTo(q[i], q[i + 1]); g.lineTo(q[i + 2], q[i + 3]); } g.stroke(); });
  }

   
   
  function coat(se, a) {
    const m = se.m; let base, belly, leg, spots = false, patch = [238, 228, 208];
    if (m >= 6 && m <= 9) { base = [158, 102, 64]; belly = [216, 194, 162]; leg = [128, 90, 62]; spots = true; }
    else if (m === 10 || m === 11) { base = [128, 100, 74]; belly = [190, 170, 142]; leg = [96, 76, 58]; }
    else if (se.snow) { base = [124, 108, 94]; belly = [186, 174, 156]; leg = [92, 78, 66]; patch = [236, 227, 212]; }
    else { base = m === 4 ? [140, 120, 98] : [150, 116, 84]; belly = [196, 180, 154]; leg = [108, 88, 68]; }
    const k = [-.1, .02, .14][a.tone % 3]; base = mix(base, k > 0 ? [255, 238, 214] : [30, 22, 18], Math.abs(k) * .55);
    return { base, belly, leg, spots, patch, mane: mix(base, [40, 30, 24], .45) };
  }
   
  const front = (sx, a1, a2) => { const kx = sx + .34 * Math.sin(a1), ky = -.7 + .34 * Math.cos(a1); return [[sx, -.7], [(sx + kx) / 2, (-.7 + ky) / 2], [kx, ky], [kx + .34 * Math.sin(a2), ky + .34 * Math.cos(a2)]]; };
  const hind = (hx, t1, t2, t3) => { const sx = hx + .26 * Math.sin(t1), sy = -.8 + .26 * Math.cos(t1), kx = sx + .3 * Math.sin(t2), ky = sy + .3 * Math.cos(t2); return [[hx, -.8], [sx, sy], [kx, ky], [kx + .3 * Math.sin(t3), ky + .3 * Math.cos(t3)]]; };
  const FW = [.17, .1, .06, .04], HW = [.3, .21, .09, .046];
  const DEER_POSE = [
    { neck: [[.4, -.9], [.58, -1.06], [.73, -1.24]], ha: .3, legs: [front(.46, 0, .02), front(.26, -.14, -.06), hind(-.58, .35, -.5, .12), hind(-.5, .5, -.35, .05)] },
    { neck: [[.4, -.88], [.66, -.78], [.9, -.48]], ha: 1.3, legs: [front(.46, .2, .12), front(.24, -.28, -.12), hind(-.58, .35, -.5, .12), hind(-.5, .5, -.35, .05)] },
    { neck: [[.4, -.9], [.6, -1.02], [.78, -1.1]], ha: .5, legs: [front(.46, .45, .35), front(.34, -.3, -.5), hind(-.58, .05, -.8, -.35), hind(-.5, .65, -.1, .3)] },
  ];
  function deer(g, K, a, D, rnd) {
    const se = K.se, C = coat(se, a), ps = DEER_POSE[a.pose];
    const flank = K.SH(C.base, K.front, .1), backc = K.SH(C.base, K.top, .1), far = dark(K.SH(C.base, -.6, .1), .3), legc = K.SH(C.leg, K.front, 0), legfar = dark(K.SH(C.leg, -.6, 0), .3);
    const bellyc = K.SH(C.belly, K.front * .5 - .1, .1), headc = K.SH(mix(C.base, C.leg, .45), K.front, .1);
    const bodyP = () => { g.beginPath(); bez(g, [.46, -1, .25, -1, -.1, -.97, -.4, -.99, -.6, -1.01, -.78, -.98, -.84, -.88, -.92, -.78, -.9, -.6, -.78, -.5, -.64, -.5, -.5, -.62, -.35, -.64, -.15, -.6, .0, -.46, .2, -.44, .38, -.42, .56, -.46, .66, -.58, .72, -.72, .68, -.88, .6, -.96, .55, -1, .5, -1]); g.closePath(); };
    const limb = (pts, ws, col, hoof) => { tube(g, pts, ws); fillC(g, col); const e = pts[pts.length - 1]; g.beginPath(); g.ellipse(e[0] + .015, e[1] + .01, .03, .022, 0, 0, TAU); fillC(g, D ? [36, 30, 28] : col); };
     
    limb(ps.legs[1], FW, legfar); limb(ps.legs[3], HW, legfar);
     
    limb(ps.legs[0], FW, legc); limb(ps.legs[2], HW, legc);
    if (D) { g.save(); tube(g, ps.legs[2], HW); g.clip(); fur(g, rnd, -.9, -.9, -.2, 0, 120, [dark(legc, .2), light(legc, .1)], .05, PI / 2, .01); g.restore(); }
     
    bodyP(); fillC(g, flank);
    if (D) {
      g.save(); bodyP(); g.clip();
      let gr = g.createLinearGradient(0, -1.02, 0, -.46); gr.addColorStop(0, rgb(backc, .85)); gr.addColorStop(.28, rgb(backc, 0)); gr.addColorStop(.7, rgb(bellyc, 0)); gr.addColorStop(1, rgb(bellyc, .95));
      g.fillStyle = gr; g.fillRect(-1, -1.1, 2, .7);
      g.fillStyle = rgb(dark(flank, .25), .18); g.beginPath(); g.ellipse(-.56, -.78, .3, .24, .3, 0, TAU); g.fill();    
      g.fillStyle = rgb(light(flank, .12), .18); g.beginPath(); g.ellipse(.4, -.78, .22, .2, 0, 0, TAU); g.fill();
      if (K.cs > .15) { g.fillStyle = rgb(dark(flank, .35), .1 + .12 * K.cs); g.fillRect(-1, -.9, 2, .5); }    
      if (C.spots && D) { g.fillStyle = rgb(K.SH([246, 238, 220], K.front, .3), .9); for (let i = 0; i < 70; i++) { const x = -.75 + 1.2 * rnd(), y = -.97 + .3 * rnd() * rnd(); g.beginPath(); g.ellipse(x, y, .012 + .01 * rnd(), .008 + .006 * rnd(), -.1, 0, TAU); g.fill(); } }
      const fc = [dark(flank, .18), light(flank, .12), dark(flank, .08), flank];
      fur(g, rnd, -.9, -1.02, .65, -.5, D > 1 ? 700 : 150, fc, .06, PI - .25, .012);
       
      g.beginPath(); g.ellipse(-.83, -.8, .06, .13, .12, 0, TAU); fillC(g, K.SH(C.patch, K.front, .3)); g.strokeStyle = rgb(dark(flank, .25), .5); g.lineWidth = .008; g.stroke();
      g.restore();
    }
     
    g.beginPath(); g.ellipse(-.88, -.88, .04, .075, .3, 0, TAU); fillC(g, D ? dark(flank, .12) : flank);
     
    const horn = a.sex === 1 && se.m !== 4 && se.m !== 5 && !(se.m === 3 && hash(a.tone, 7) < .5);
    const stagNeck = a.sex === 1 && (se.m >= 9 || se.m <= 3 ? 1 : 0);
     
    const H2 = ps.neck[2], C0 = [.5, -.82], dx0 = H2[0] - C0[0], dy0 = H2[1] - C0[1], dl = Math.hypot(dx0, dy0), ux = dx0 / dl, uy = dy0 / dl, px = uy, py = -ux;
    const thick = stagNeck ? 1.3 : 1;
    const TE = [H2[0] + px * .11, H2[1] + py * .11], BE = [H2[0] - px * .1 * thick, H2[1] - py * .1 * thick];
    const neckP = () => {
      g.beginPath(); g.moveTo(.3, -.98);
      g.bezierCurveTo(.46, -1.04, TE[0] - ux * .28 + px * .02, TE[1] - uy * .28 + py * .02, TE[0], TE[1]);
      g.lineTo(BE[0], BE[1]);
      g.bezierCurveTo(BE[0] - ux * .2, BE[1] - uy * .2 + .02, .76 + (stagNeck ? .02 : 0), -.74 - .1 * (ps.ha > 1 ? 0 : 1), .7, -.6);
      g.lineTo(.5, -.62); g.closePath();
    };
    const necc = K.SH(C.base, K.front * .6, .1);
    neckP(); fillC(g, necc);
    if (D) {
      g.save(); neckP(); g.clip();
      const gr2 = g.createLinearGradient(C0[0] + px * .22, C0[1] + py * .22, C0[0] - px * .22, C0[1] - py * .22);
      gr2.addColorStop(0, rgb(backc, .55)); gr2.addColorStop(.45, rgb(backc, 0)); gr2.addColorStop(.8, rgb(bellyc, 0)); gr2.addColorStop(1, rgb(bellyc, .7)); g.fillStyle = gr2; g.fillRect(.2, -1.5, 1, 1.2);
      const rg = g.createRadialGradient(.5, -.9, 0, .5, -.9, .26); rg.addColorStop(0, rgb(dark(flank, .3), .32)); rg.addColorStop(1, rgb(dark(flank, .3), 0)); g.fillStyle = rg; g.fillRect(.2, -1.2, .6, .6);    
      fur(g, rnd, .2, Math.min(TE[1], BE[1], -1.1), 1, -.55, D > 1 ? 300 : 80, [dark(flank, .2), light(flank, .1), K.SH(stagNeck ? C.mane : C.base, 0, 0)], .06, Math.atan2(-uy, -ux) + .2, .012);
      if (stagNeck) { g.fillStyle = rgb(K.SH(C.mane, 0, 0), .35); g.beginPath(); g.ellipse(.62, -.8, .12, .2, -.5, 0, TAU); g.fill(); }
      g.restore();
    }
     
    const hp = ps.neck[2]; g.save(); g.translate(hp[0], hp[1]); g.rotate(ps.ha); g.scale(.88, .88);
    const headP = () => { g.beginPath(); bez(g, [-.04, -.05, .06, -.09, .2, -.05, .31, -.0, .38, .01, .4, .05, .35, .07, .27, .075, .15, .06, .06, .06, -.02, .04, -.06, -.0, -.04, -.05]); g.closePath(); };
     
    const ear = (dx, rot, col) => { g.save(); g.translate(dx, -.03); g.rotate(rot); g.beginPath(); bez(g, [0, 0, -.04, -.07, -.04, -.14, .0, -.19, .05, -.13, .07, -.06, .03, 0]); g.closePath(); fillC(g, col); g.restore(); };
    ear(.02, ps.ha > 1 ? -1.2 : -.2, far);
    headP(); fillC(g, headc);
    ear(-.0, ps.ha > 1 ? -.5 : -.55, K.SH(mix(C.base, C.leg, .3), K.front, 0));
    if (D) {
      g.save(); headP(); g.clip();
      g.fillStyle = rgb(K.SH([48, 40, 36], 0, 0), .9); g.beginPath(); g.ellipse(.36, .035, .09, .05, .1, 0, TAU); g.fill();    
      g.fillStyle = rgb(K.SH(light(C.belly, .1), 0, .3), .85); g.beginPath(); g.ellipse(.17, .06, .13, .02, 0, 0, TAU); g.fill();    
      g.restore();
      g.fillStyle = rgb(K.SH([16, 12, 12], 0, 0)); g.beginPath(); g.ellipse(.15, -.005, .012, .01, 0, 0, TAU); g.fill();    
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(.155, -.01, .004, 0, TAU); g.fill();
      g.fillStyle = rgb(dark(K.SH(C.base, 0, 0), .55), .9); g.beginPath(); g.ellipse(.4, .035, .012, .01, 0, 0, TAU); g.fill();
    }
    g.restore();
     
    if (horn) {
      const velvet = se.m >= 6 && se.m <= 8, grow = velvet ? .4 + .2 * (se.m - 6) : 1, bone = velvet ? [112, 90, 70] : [194, 172, 136], hc = K.SH(bone, K.front, .1);
      const hx = hp[0] - .02 * Math.cos(ps.ha), hy = hp[1] - .03, ra = ps.ha;
      const beam = (dx, scol) => {
        g.save(); g.translate(hx + dx, hy); g.rotate(ra - .15);
        const s = grow * .85, w = velvet ? .05 : .04;
        const pts = [[0, 0], [-.06 * s, -.2 * s], [-.1 * s, -.42 * s], [-.04 * s, -.62 * s], [.1 * s, -.76 * s]];
        tube(g, pts, [w * 1.25, w, w * .8, w * .6, w * .3]); fillC(g, scol);
        [[.2, .15, .18], [.34, .17, .16], [.5, .12, .2]].forEach(([u, dx2, ln]) => { const k = Math.floor(u * 4), px = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * (u * 4 - k), py = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (u * 4 - k); tube(g, [[px, py], [px + dx2 * s, py - ln * s * .6], [px + dx2 * 1.2 * s, py - ln * s]], [w * .7, w * .5, w * .15]); fillC(g, scol); });
        g.restore();
      };
      if (a.pose !== 1 || D === 0) { beam(-.045, dark(hc, .3)); beam(0, hc); }
    }
  }

   
   
  function fox(g, K, a, D, rnd) {
    const se = K.se, w = se.snow || se.m <= 4 || se.m === 11, tn = [-.08, 0, .1][a.tone % 3];
    let base = w ? [214, 138, 74] : [198, 100, 46]; base = mix(base, tn > 0 ? [240, 180, 100] : [120, 50, 24], Math.abs(tn) * 1.4);
    const fl = K.SH(base, K.front, .1), tp = K.SH(base, K.top, .1), fa = dark(K.SH(base, -.5, .1), .3), blk = K.SH([36, 30, 30], K.front * .4, 0), wh = K.SH([244, 236, 224], K.front, .3);
    const fur3 = w ? 1.1 : 1;
    const leg = (pts, ws, col, sock) => { tube(g, pts, ws); fillC(g, col); const e = pts[pts.length - 1], m = pts[pts.length - 2]; tube(g, [[m[0] + (e[0] - m[0]) * .1, m[1] + (e[1] - m[1]) * .1], e], [ws[1] * 1.05, ws[2] * 1.05]); fillC(g, sock); };
    const pose = a.pose;
    let torso, headAt, ha, legs, tail;
    if (pose === 2) {    
      torso = () => { g.beginPath(); bez(g, [.1, -.52, .0, -.46, -.12, -.38, -.22, -.28, -.3, -.2, -.32, -.08, -.24, -.03, -.12, -.01, -.0, -.02, .06, -.02, .16, -.1, .2, -.3, .2, -.42, .2, -.48, .16, -.53, .1, -.52]); g.closePath(); };
      headAt = [.17, -.56]; ha = .15;
      legs = [[[.13, -.36], [.15, -.18], [.15, -.01]], [[.07, -.34], [.08, -.17], [.09, -.01]]];
      tail = [[-.3, -.05], [-.12, .0], [.06, .0], [.22, -.02]];
    } else {
      const lo = pose === 3 ? .03 : 0;
      torso = () => { g.beginPath(); bez(g, [.2, -.4, .08, -.44, -.1, -.41, -.22, -.4, -.3, -.39, -.35, -.33, -.33, -.26, -.3, -.2, -.2, -.17, -.1, -.2, .0, -.2, .12, -.17, .2, -.2, .27, -.24, .28, -.33, .24, -.39]); g.closePath(); };
      headAt = pose === 3 ? [.3, -.34] : [.31, -.45]; ha = pose === 3 ? .55 : pose === 1 ? .12 : -.05;
      if (pose === 0) legs = [[[.2, -.22], [.2, -.11], [.2, 0]], [[.12, -.22], [.12, -.11], [.13, 0]], [[-.24, -.26], [-.17, -.14], [-.27, -.08], [-.25, 0]], [[-.2, -.26], [-.12, -.14], [-.2, -.08], [-.18, 0]]];
      else legs = [[[.2, -.22], [.28, -.12], [.31, -.02]], [[.12, -.22], [.07, -.12], [.03, -.03]], [[-.24, -.26], [-.33, -.14], [-.38, -.04]], [[-.2, -.26], [-.1, -.15], [-.1, -.02]]];
      tail = pose === 3 ? [[-.32, -.3], [-.52, -.3], [-.7, -.26], [-.8, -.2]] : [[-.32, -.34], [-.52, -.33], [-.68, -.25], [-.78, -.16]];
    }
    const TW = [.07, .13 * fur3, .14 * fur3, .11 * fur3];
     
    if (pose !== 2) { leg(legs[1], [.05, .03, .028], fa, dark(blk, 0)); leg(legs[3], [.07, .04, .03], fa, dark(blk, 0)); }
     
    tube(g, tail, TW); fillC(g, fl);
    if (D) { g.save(); tube(g, tail, TW); g.clip(); fur(g, rnd, -.9, -.4, 0, .05, D > 1 ? 160 : 50, [dark(fl, .2), light(fl, .12)], .05, PI * .95, .008); g.restore(); }
    const e = tail[3], p3 = tail[2], ta = Math.atan2(e[1] - p3[1], e[0] - p3[0]);
    g.save(); g.translate(e[0], e[1]); g.rotate(ta); g.beginPath(); g.ellipse(-.03, 0, .09, TW[3] * .5 + .01, 0, 0, TAU); g.restore(); fillC(g, wh);
    torso(); fillC(g, fl);
    if (D) {
      g.save(); torso(); g.clip();
      const gr = g.createLinearGradient(0, -.45, 0, -.17); gr.addColorStop(0, rgb(tp, .8)); gr.addColorStop(.35, rgb(tp, 0)); gr.addColorStop(.7, rgb(wh, 0)); gr.addColorStop(1, rgb(wh, .85)); g.fillStyle = gr; g.fillRect(-.5, -.6, 1, .6);
      g.fillStyle = rgb(wh, .95); g.beginPath(); g.ellipse(pose === 2 ? .15 : .22, pose === 2 ? -.3 : -.22, .06, pose === 2 ? .2 : .08, 0, 0, TAU); g.fill();    
      fur(g, rnd, -.4, -.55, .35, 0, D > 1 ? 380 : 90, [dark(fl, .22), light(fl, .12), tp, dark(fl, .1)], .04, PI - .15, .007);
      g.restore();
    }
    if (pose !== 2) { leg(legs[0], [.06, .035, .03], fl, blk); leg(legs[2], [.1, .05, .035, .03], fl, blk); }
    else { leg(legs[0], [.06, .04, .035], fl, blk); tube(g, tail.slice(1), [.1, .1, .08]); fillC(g, K.SH(mix(base, [255, 255, 255], .05), K.front, .1)); }
     
    tube(g, [[.18, -.38], [.25, -.43], headAt], [.14, .11, .09]); fillC(g, fl);
    g.save(); g.translate(headAt[0], headAt[1]); g.rotate(ha);
    const hp = () => { g.beginPath(); bez(g, [-.06, -.02, -.01, -.07, .07, -.065, .13, -.025, .18, -.005, .21, .01, .19, .03, .13, .035, .07, .05, .0, .06, -.05, .04, -.07, .01]); g.closePath(); };
     
    const ear = (dx, col) => { g.beginPath(); g.moveTo(dx - .045, -.04); g.quadraticCurveTo(dx - .04, -.09, dx - .02, -.125); g.quadraticCurveTo(dx + .025, -.09, dx + .035, -.05); g.closePath(); fillC(g, col); };
    ear(-.03, dark(blk, 0));
    hp(); fillC(g, fl);
    ear(.0, blk);
    if (D) {
      g.save(); hp(); g.clip();
      g.fillStyle = rgb(wh, .95); g.beginPath(); g.ellipse(.07, .045, .13, .028, .05, 0, TAU); g.fill();    
      g.restore();
      g.fillStyle = rgb(K.SH([22, 18, 18], 0, 0)); g.beginPath(); g.arc(.19, .005, .012, 0, TAU); g.fill();    
      g.beginPath(); g.ellipse(.085, -.017, .009, .006, -.2, 0, TAU); g.fill();    
    }
    g.restore();
  }

   
   
  function crane(g, K, a, D, rnd) {
    const wt = K.SH([246, 246, 244], K.front, .3), wtop = K.SH([252, 252, 250], K.top, .3), wfar = dark(K.SH([236, 236, 236], -.4, .2), .1), bk = K.SH([36, 34, 38], K.front * .4, .1), lg = K.SH([58, 52, 50], 0, 0), red = K.SH([204, 36, 36], 0, .2), bill = K.SH([186, 190, 130], K.front, .2);
    const pose = a.pose;
    const lp = (dx, ph) => pose === 1 ? (ph ? [[dx + .06, -.7], [dx + .2, -.4], [dx + .24, -.18], [dx + .26, 0]] : [[dx - .02, -.7], [dx - .14, -.36], [dx - .22, -.12], [dx - .24, -.04]]) : [[dx, -.7], [dx - .01, -.4], [dx, -.2], [dx + .01, 0]];
    const leg = pts => { tube(g, pts, [.04, .028, .022, .02]); fillC(g, lg); g.beginPath(); g.ellipse(pts[3][0] + .02, pts[3][1], .05, .014, 0, 0, TAU); fillC(g, lg); };
    leg(lp(-.1, 1)); leg(lp(.03, 0));
     
    const body = () => { g.beginPath(); bez(g, [.38, -.92, .3, -1.08, .0, -1.07, -.3, -1.0, -.5, -.93, -.56, -.78, -.5, -.7, -.3, -.66, -.0, -.68, .2, -.7, .36, -.78, .42, -.88, .38, -.92]); g.closePath(); };
    body(); fillC(g, wt);
    if (D) {
      g.save(); body(); g.clip(); const gr = g.createLinearGradient(0, -1.08, 0, -.66); gr.addColorStop(0, rgb(wtop, .9)); gr.addColorStop(.35, rgb(wtop, 0)); gr.addColorStop(.8, rgb(dark(wt, .22), 0)); gr.addColorStop(1, rgb(dark(wt, .22), .55)); g.fillStyle = gr; g.fillRect(-.7, -1.1, 1.3, .5);
      g.strokeStyle = rgb(dark(wt, .22), .35); g.lineWidth = .008; g.beginPath(); for (let i = 0; i < 10; i++) { const x = -.35 + .08 * i, y = -.98 + .03 * (i % 3); g.moveTo(x, y); g.quadraticCurveTo(x - .1, y + .06, x - .16, y + .16); } g.stroke(); g.restore();
    }
     
    g.beginPath(); bez(g, [.0, -1.0, -.25, -1.0, -.5, -.9, -.64, -.7, -.6, -.62, -.5, -.66, -.4, -.7, -.2, -.74, .0, -.84, .08, -.92, .0, -1.0]); g.closePath(); fillC(g, bk);
    if (D) { g.strokeStyle = rgb(light(bk, .25), .35); g.lineWidth = .01; g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(-.1 - .08 * i, -.95 + .03 * i); g.lineTo(-.5 - .02 * i, -.72); } g.stroke(); }
     
    const neck = pose === 2 ? [[.34, -.96], [.5, -.86], [.62, -.55], [.66, -.18]] : [[.34, -.98], [.42, -1.12], [.4, -1.26], [.44, -1.4]];
    tube(g, neck, [.11, .07, .06, .055]); fillC(g, bk);
    const hd = neck[3], hang = pose === 2 ? 1.5 : .12;
    g.save(); g.translate(hd[0], hd[1]); g.rotate(hang);
    g.beginPath(); g.ellipse(.0, 0, .07, .05, 0, 0, TAU); fillC(g, bk);
    g.beginPath(); g.moveTo(.05, -.015); g.lineTo(.3, .005); g.lineTo(.05, .025); g.closePath(); fillC(g, bill);
    g.beginPath(); g.ellipse(-.015, -.035, .035, .018, .1, 0, TAU); fillC(g, red);    
    g.beginPath(); g.moveTo(-.07, -.01); g.quadraticCurveTo(-.0, -.02, -.02, .03); g.quadraticCurveTo(-.1, .06, -.14, .1); g.quadraticCurveTo(-.09, .0, -.07, -.01); fillC(g, wt);    
    if (D) { g.fillStyle = rgb(K.SH([230, 190, 80], 0, .3)); g.beginPath(); g.arc(.025, -.01, .008, 0, TAU); g.fill(); }
    g.restore();
  }

   
   
  function reflect(g, K, D, drawFn, depth, a) {
    if (!D) return;
    g.save(); g.beginPath(); g.rect(-2, 0, 4, depth); g.clip(); g.translate(0, 0); g.scale(1, -.7); g.globalAlpha = a;
    drawFn(); g.restore(); g.globalAlpha = 1;
  }
  function swan(g, K, a, D, rnd) {
    const wt = K.SH([248, 248, 246], K.front, .3), wtop = K.SH([255, 255, 252], K.top, .3), sh = K.SH([206, 214, 226], -.6, .2), yel = K.SH([248, 206, 40], K.front, .3), bk = K.SH([28, 26, 28], 0, 0);
    const pose = a.pose;
    const body = () => { g.beginPath(); bez(g, [.46, -.2, .5, -.05, .4, .0, .2, .0, -.1, .02, -.4, .0, -.52, -.08, -.58, -.2, -.64, -.34, -.4, -.34, -.2, -.38, .1, -.4, .3, -.36, .44, -.28, .46, -.2]); g.closePath(); };
    const neckP = pose === 0 ? [[.4, -.26], [.52, -.5], [.5, -.74], [.54, -.95]] : pose === 1 ? [[.4, -.26], [.55, -.45], [.68, -.3], [.72, -.1]] : null;
    const draw = () => {
      body(); fillC(g, wt);
      if (D) { g.save(); body(); g.clip(); const gr = g.createLinearGradient(0, -.4, 0, .02); gr.addColorStop(0, rgb(wtop, .8)); gr.addColorStop(.4, rgb(wtop, 0)); gr.addColorStop(1, rgb(sh, .55)); g.fillStyle = gr; g.fillRect(-.7, -.45, 1.3, .5);
        g.strokeStyle = rgb(sh, .7); g.lineWidth = .01; g.beginPath(); g.moveTo(-.5, -.22); g.quadraticCurveTo(-.1, -.3, .3, -.26); g.moveTo(-.46, -.15); g.quadraticCurveTo(-.1, -.22, .26, -.17); g.stroke(); g.restore(); }
      if (pose === 2) { tube(g, [[.38, -.24], [.46, -.3], [.38, -.38]], [.14, .1, .09]); fillC(g, wt); g.beginPath(); g.ellipse(.34, -.36, .07, .05, 0, 0, TAU); fillC(g, wt); g.beginPath(); g.moveTo(.37, -.4); g.lineTo(.5, -.34); g.lineTo(.4, -.31); g.closePath(); fillC(g, yel); return; }
      tube(g, neckP, [.14, .09, .075, .07]); fillC(g, wt);
      const hd = neckP[3], ang = pose === 0 ? .1 : 1.2;
      g.save(); g.translate(hd[0], hd[1]); g.rotate(ang);
      g.beginPath(); g.ellipse(0, 0, .085, .055, 0, 0, TAU); fillC(g, wt);
      g.beginPath(); g.moveTo(.03, -.04); g.lineTo(.24, .0); g.lineTo(.03, .04); g.closePath(); fillC(g, yel);    
      g.beginPath(); g.moveTo(.18, -.012); g.lineTo(.255, .002); g.lineTo(.18, .02); g.closePath(); fillC(g, bk);
      if (D) { g.fillStyle = rgb(bk); g.beginPath(); g.arc(.01, -.01, .009, 0, TAU); g.fill(); }
      g.restore();
    };
    draw();
     
    if (D) {
      g.save(); g.beginPath(); g.rect(-1, 0, 2, .45); g.clip(); g.scale(1, -.55); g.globalAlpha = .2; draw(); g.restore(); g.globalAlpha = 1;
      const w = g.createLinearGradient(0, -.05, 0, .06); w.addColorStop(0, 'rgba(40,60,80,0)'); w.addColorStop(1, 'rgba(40,60,80,.35)'); g.fillStyle = w; g.fillRect(-.7, -.05, 1.3, .11);
    }
  }
  function duck(g, K, a, D, rnd) {    
    const drake = a.sex === 1, gr = K.SH(drake ? [150, 150, 150] : [150, 116, 84], K.front, .2), tp = K.SH(drake ? [120, 120, 124] : [118, 90, 64], K.top, .2);
    const head = K.SH(drake ? [24, 100, 66] : [140, 108, 80], K.front, .2), breast = K.SH(drake ? [120, 62, 44] : [150, 116, 84], K.front, .2), wh = K.SH([240, 238, 232], K.front, .3);
    const body = () => { g.beginPath(); bez(g, [.2, -.08, .24, 0, .12, .02, -.04, .02, -.16, .02, -.24, -.02, -.28, -.1, -.3, -.16, -.2, -.16, -.1, -.17, .04, -.18, .14, -.17, .2, -.12, .2, -.08]); g.closePath(); };
    body(); fillC(g, gr);
    g.save(); body(); g.clip(); g.fillStyle = rgb(tp, .8); g.fillRect(-.34, -.2, .5, .09); g.fillStyle = rgb(breast, 1); g.beginPath(); g.ellipse(.16, -.08, .1, .09, 0, 0, TAU); g.fill();
    if (drake) { g.fillStyle = rgb(K.SH([20, 20, 24], 0, 0)); g.beginPath(); g.ellipse(-.27, -.1, .05, .08, .3, 0, TAU); g.fill(); }
    g.restore();
    if (a.pose === 1) { tube(g, [[.18, -.1], [.26, -.06], [.3, .03]], [.07, .05, .05]); fillC(g, head); return; }
    tube(g, [[.17, -.12], [.2, -.2], [.22, -.27]], [.07, .05, .05]); fillC(g, head);
    if (drake) { g.beginPath(); g.ellipse(.185, -.19, .03, .012, -.3, 0, TAU); fillC(g, wh); }
    g.beginPath(); g.ellipse(.23, -.27, .05, .04, 0, 0, TAU); fillC(g, head);
    g.beginPath(); g.moveTo(.26, -.285); g.lineTo(.34, -.265); g.lineTo(.26, -.25); g.closePath(); fillC(g, drake ? K.SH([226, 200, 40], 0, .2) : K.SH([196, 130, 60], 0, .1));
  }
  function gull(g, K, a, D, rnd) {    
    const wt = K.SH([248, 248, 246], K.front, .3), mant = K.SH([66, 72, 82], K.top, .1), yel = K.SH([236, 200, 50], K.front, .3), bk = K.SH([30, 30, 34], 0, 0);
    const stand = a.pose === 1;
    const y0 = stand ? -.22 : 0;
    if (stand) { tube(g, [[.0, -.24], [.0, -.12], [.01, 0]], [.02, .018, .016]); fillC(g, yel); }
    g.beginPath(); bez(g, [.2, y0 - .1, .22, y0 - .02, .1, y0, -.06, y0, -.16, y0 - .01, -.22, y0 - .06, -.3, y0 - .12, -.18, y0 - .15, -.1, y0 - .18, .04, y0 - .19, .15, y0 - .18, .2, y0 - .14, .2, y0 - .1]); g.closePath(); fillC(g, wt);
    g.beginPath(); bez(g, [.12, y0 - .17, .02, y0 - .2, -.12, y0 - .17, -.28, y0 - .12, -.3, y0 - .11, -.14, y0 - .1, 0, y0 - .1, .12, y0 - .13, .15, y0 - .15, .12, y0 - .17]); g.closePath(); fillC(g, mant);    
    g.beginPath(); g.moveTo(-.2, y0 - .13); g.lineTo(-.34, y0 - .12); g.lineTo(-.2, y0 - .1); g.closePath(); fillC(g, bk);    
    g.beginPath(); g.ellipse(.18, y0 - .2, .045, .035, 0, 0, TAU); fillC(g, wt);
    g.beginPath(); g.moveTo(.21, y0 - .21); g.lineTo(.29, y0 - .19); g.lineTo(.21, y0 - .175); g.closePath(); fillC(g, yel);
    if (D) { g.fillStyle = rgb(bk); g.beginPath(); g.arc(.19, y0 - .21, .006, 0, TAU); g.fill(); }
  }
  function heron(g, K, a, D, rnd) {    
    const gy = K.SH([120, 138, 156], K.front, .1), gyt = K.SH([132, 150, 168], K.top, .1), wt = K.SH([240, 240, 236], K.front, .3), bk = K.SH([30, 30, 36], 0, 0), yel = K.SH([226, 186, 70], K.front, .3), lg = K.SH([150, 126, 70], 0, 0);
    tube(g, [[.0, -.72], [.0, -.36], [.01, -.02]], [.035, .022, .02]); fillC(g, lg); tube(g, [[-.1, -.72], [-.12, -.38], [-.1, -.02]], [.035, .022, .02]); fillC(g, dark(lg, .2));
    g.beginPath(); bez(g, [.26, -.8, .24, -.92, .0, -.98, -.2, -.9, -.32, -.82, -.4, -.7, -.3, -.64, -.14, -.6, .04, -.62, .2, -.68, .28, -.75, .26, -.8]); g.closePath(); fillC(g, gy);
    g.beginPath(); bez(g, [.1, -.9, -.1, -.96, -.3, -.84, -.4, -.72, -.3, -.68, -.1, -.72, .06, -.8, .12, -.86, .1, -.9]); g.closePath(); fillC(g, gyt);
    const neck = a.pose === 1 ? [[.2, -.84], [.2, -1.0], [.22, -1.14], [.24, -1.26]] : [[.2, -.84], [.3, -.94], [.2, -1.0], [.3, -1.08]];
    tube(g, neck, [.1, .06, .05, .05]); fillC(g, wt);
    const h = neck[3];
    g.beginPath(); g.ellipse(h[0], h[1], .06, .04, 0, 0, TAU); fillC(g, wt);
    g.beginPath(); g.moveTo(h[0] - .01, h[1] - .045); g.quadraticCurveTo(h[0] - .1, h[1] - .06, h[0] - .22, h[1] - .02); g.quadraticCurveTo(h[0] - .1, h[1] - .02, h[0] - .01, h[1] - .01); g.closePath(); fillC(g, bk);    
    g.beginPath(); g.moveTo(h[0] + .04, h[1] - .015); g.lineTo(h[0] + .22, h[1] + .005); g.lineTo(h[0] + .04, h[1] + .02); g.closePath(); fillC(g, yel);
    if (D) { g.fillStyle = rgb(bk); g.beginPath(); g.arc(h[0] + .02, h[1] - .01, .007, 0, TAU); g.fill(); }
  }

   
   
  const SP = {
     
    deer: { name: 'ezo-deer', Hm: 2.2, aspect: 1.2, cx: .12, mb: .02, paint: deer, dot: [92, 72, 58], dw: 1.5, dh: 1.0 },
    fox: { name: 'kita-kitsune', Hm: .85, aspect: 1.85, cx: -.33, mb: .02, paint: fox, dot: [190, 100, 48], dw: .9, dh: .4 },
    crane: { name: 'tancho', Hm: 1.6, aspect: .9, cx: .05, mb: .02, paint: crane, dot: [238, 238, 236], keep: .3, dw: .7, dh: 1.2 },
    swan: { name: 'ohakucho', Hm: 1.5, aspect: 1.1, cx: .15, mb: .4, paint: swan, dot: [248, 248, 246], keep: .3, dw: 1.1, dh: .45 },
    duck: { name: 'mallard', Hm: .6, aspect: 1.1, cx: .02, mb: .2, paint: duck, dot: [96, 86, 74], dw: .55, dh: .25 },
    gull: { name: 'kamome', Hm: .5, aspect: 1.3, cx: -.03, mb: .1, paint: gull, dot: [240, 240, 238], keep: .3, dw: .5, dh: .22 },
    heron: { name: 'aosagi', Hm: 1.4, aspect: .65, cx: .05, mb: .02, paint: heron, dot: [120, 134, 150], dw: .5, dh: .9 },
  };

   
  function drawOne(c, env, sp, a, x, y, s, dk, flip) {
    const def = SP[sp], S = s * (a.u || 1), hpx = def.Hm * S;
    const kmq = airStep(dk), P2 = window.RailSceneryParts;
    if (def.Hm * S < 3.2 || (sp === 'duck' && hpx < 6)) {    
      const w = Math.max(1.2, def.dw * S), hh = Math.max(.9, def.dh * S);
      c.fillStyle = rgb(env.air(env.lit(a.sex === 1 && sp === 'duck' ? [110, 110, 110] : def.dot, def.keep || 0), dk), .92);
      c.beginPath(); c.ellipse(x, y - hh * .5, w * .5, hh * .5, 0, 0, TAU); c.fill(); return;
    }
    if (hpx >= 14 && P2.bake) {
      const v = a.v, spr = P2.bake(def.name, v, hpx, def.aspect, env.lightKey + '.' + kmq, (g, w, h, rnd) => {
        const ppm = h / def.Hm; g.setTransform(ppm, 0, 0, ppm, w / 2 - def.cx * ppm, (def.Hm - def.mb) * ppm); def.paint(g, kit(env, kmq), a, hpx > 150 ? 2 : 1, rnd);
      });
      if (spr) {
        const dh = def.Hm * S, dw = dh * def.aspect, cxs = def.cx * S;
        const px = flip ? x - cxs : x + cxs;    
        c.drawImage(flip ? P2.flipped(spr) : spr, px - dw / 2, y + def.mb * S - dh, dw, dh);
        return;
      }
    }
    c.save(); c.translate(x, y); c.scale(flip ? -S : S, S); def.paint(c, kit(env, kmq), a, 0, null); c.restore();
  }

   
  function groundShadow(c, env, x, y, s, wm, hm, dk) {
    const L = env.L || {}, se = env.se;
    if (env.night > .6 || s * wm < 2) return;
    const day = env.day;
    c.fillStyle = se.snow ? `rgba(84,104,160,${.22 * day + .05})` : `rgba(18,32,22,${.14 * day + .04})`;
    c.beginPath();
    if (L.sun && L.sun.alt > .03 && day > .2) {
      const da = L.sun.da, ca = Math.cos(da), len = hm * Math.min(3.5, 1 / Math.tan(L.sun.alt)) * (ca < 0 ? .45 : 1);
      const dx = -Math.sin(da) * len * s, dy = Math.abs(ca) * len * s * 3 / (dk * 1000);
      c.ellipse(x + dx * .5, y + dy * .5, wm * s * .5 + Math.abs(dx) * .5, Math.max(.6, wm * s * .06) + Math.abs(dy) * .5, 0, 0, TAU);
    } else c.ellipse(x, y, wm * s * .5, Math.max(.6, wm * s * .06), 0, 0, TAU);
    c.fill();
  }
   
  function tracks(c, env, x, y, s, dir, step, n, dk, key, size) {
    if (!env.se.snow || s < 2.2) return;
    const col = rgb(env.lit([120, 138, 178], 1), .55 * Math.min(1, env.day + .3));
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < n; i++) {
      const xx = x - dir * (i * step + step * .8) * s, yy = y + Math.sin(i * .9 + key) * .12 * s * .4;
      c.moveTo(xx + Math.max(.8, size * s), yy); c.ellipse(xx, yy, Math.max(.8, size * s), Math.max(.45, size * s * .42), 0, 0, TAU);
    }
    c.fill();
  }

   
   
  function plan(th, env) {
    const se = env.se, m = se.m, L = env.L || {}, key = th.key, h = n => hash(key, 100 + n);
    const moonSnow = se.snow && L.moon && L.moon.alt > 0 && L.moon.frac > .3;
    if (env.night > .55 && !moonSnow) return null;    
    const land = th.land, r = h(5);
    const active = clamp(.4 + .6 * (L.low || 0) + (se.snow ? .2 : 0), 0, 1);    
    let kind = null;
    if (land === 'l' || th.water && land !== 'S') {    
      if (m >= 10 || m <= 4) kind = r < .55 ? 'swan' : 'duck';
      else if (m >= 5 && m <= 9 && r < .45) kind = 'heron';
    } else if (land === 'S') { if (r < .8) kind = 'gull'; }
    else if (land === 's') { if (r < .75) kind = 'gull'; }
    else if (land === 'p') {
      if (m >= 5 && m <= 9) kind = r < .5 ? 'heron' : r < .75 ? 'deer' : 'fox';
      else kind = r < .6 ? 'deer' : r < .85 ? 'fox' : 'crane';
    } else if (land === 'f') kind = se.snow ? (r < .5 ? 'deer' : r < .82 ? 'fox' : 'crane') : (r < .58 ? 'deer' : r < .93 ? 'fox' : 'crane');
    else if (land === 'g' || land === 'G') kind = r < .46 ? 'deer' : r < .76 ? 'fox' : r < .9 ? 'crane' : (m >= 5 && m <= 9 ? 'heron' : 'deer');
    else if (land === 'w') kind = r < .78 ? 'deer' : 'fox';
    else if (land === 'o') kind = r < .5 ? 'deer' : r < .65 ? 'fox' : null;
    if (!kind) return null;
    if (kind === 'crane') {    
      if (!(env.lon >= 143)) return null;
      if (h(6) > .5) return null;    
      if ((land === 'f' || land === 'p') && !se.snow && h(8) > .15) return null;    
    }
    if (kind === 'heron' && h(7) > .8) return null;
    if (env.night > .55 && kind !== 'deer') return null;    
    const eastNorth = env.lon > 142.5 || env.lat > 44;    
    if (kind === 'deer' ? h(0) > Math.min(1, active * (eastNorth ? 1.3 : 1)) : kind === 'fox' && h(0) > active) return null;
    return kind;
  }

   
  function members(kind, th, env) {
    const se = env.se, m = se.m, key = th.key, h = n => hash(key, 200 + n), dir = th.r1 > .5 ? 1 : -1, mem = [];
    const add = (a, off, q, flip) => mem.push({ a, off, q, flip }), dep = m => 1 / (1 + m / (th.dk * 1000));    
    if (kind === 'deer') {
      const n = se.snow ? 2 + ((h(1) * 4) | 0) : m >= 6 && m <= 9 ? 1 + ((h(1) * 3) | 0) : 1 + ((h(1) * 4) | 0);
      const lead = h(2) < (se.snow ? .4 : .25) ? 0 : h(2) < (se.snow ? .7 : .85) ? 1 : 2;    
      for (let j = 0; j < n; j++) {
        const sex = j === 0 && (m >= 9 && m <= 11) ? 1 : h(10 + j) < (se.snow ? .2 : .14) ? 1 : (j > 0 && h(20 + j) < .3 ? 2 : 0);
         
        const sj = (h(95) * n) | 0, pose = lead === 2 ? 2 : n > 1 ? (j === sj ? 0 : h(30 + j) < .8 ? 1 : 0) : (h(30 + j) < .65 ? lead : h(40 + j) < .5 ? 1 : 0), tone = (h(80 + j) * 3) | 0;
        const u = sex === 1 ? 1.05 : sex === 2 ? (m >= 6 && m <= 9 ? .62 : .75) : .93;
        add({ sex, pose, tone, u, v: sex * 9 + pose * 3 + tone }, (j - (n - 1) / 2) * (1.7 + .9 * h(60 + j)) + (h(70 + j) - .5) * .8, dep((h(50 + j) - .3) * 28), lead === 2 ? dir > 0 : (h(90 + j) < .78 ? dir > 0 : dir < 0));
      }
    } else if (kind === 'fox') {
      const pose = h(2) < .3 ? 0 : h(2) < .68 ? 1 : h(2) < .9 ? 2 : 3, tone = (h(3) * 3) | 0;
      add({ pose, tone, u: 1, v: pose * 3 + tone }, 0, 1, dir > 0);
    } else if (kind === 'crane') {
      const lead = h(2) < .4 ? 0 : h(2) < .7 ? 1 : 2;
      for (let j = 0; j < 2; j++) { const pose = j === 0 ? lead : (lead === 1 ? 1 : h(30) < .5 ? lead : 0); add({ pose, tone: 0, u: j ? .96 : 1.02, v: pose }, (j - .5) * (1.7 + h(3)), j ? .97 : 1, lead === 1 ? dir > 0 : (h(90 + j) < .75 ? dir > 0 : dir < 0)); }
    } else if (kind === 'heron') {
      const pose = h(2) < .6 ? 0 : 1; add({ pose, tone: 0, u: 1, v: pose }, 0, 1, dir > 0);
    } else if (kind === 'swan') {
      const n = 2 + ((h(1) * 5) | 0);
      for (let j = 0; j < n; j++) { const pose = h(30 + j) < .6 ? 0 : h(40 + j) < .6 ? 1 : 2; add({ pose, tone: 0, u: j > 1 && h(50 + j) < .5 ? .82 : 1, v: pose + (j > 1 ? 3 : 0) }, (j - (n - 1) / 2) * (1.9 + 1.2 * h(60 + j)), dep((h(70 + j) - .5) * 14), h(90 + j) < .8 ? dir > 0 : dir < 0); }
    } else if (kind === 'duck') {
      const n = 5 + ((h(1) * 9) | 0);
      for (let j = 0; j < n; j++) { const sex = h(10 + j) < .55 ? 1 : 0, pose = h(30 + j) < .85 ? 0 : 1; add({ sex, pose, tone: 0, u: 1, v: sex * 2 + pose }, (h(60 + j) - .5) * (3 + n * .55), dep((h(70 + j) - .5) * 12), h(90 + j) < .7 ? dir > 0 : dir < 0); }
    } else if (kind === 'gull') {
      const n = 1 + ((h(1) * 4) | 0), stand = th.land === 's';
      for (let j = 0; j < n; j++) add({ pose: stand ? 1 : 0, tone: 0, u: 1, v: stand ? 1 : 0 }, (j - (n - 1) / 2) * (1.6 + h(60 + j) * 1.5), dep((h(70 + j) - .5) * 8), h(90 + j) < .75 ? dir > 0 : dir < 0);
    }
    return mem;
  }
  const FOOT = { deer: [.72, 6, .05], fox: [.34, 9, .035], crane: [.55, 6, .04] };    
  const SHADOW = { deer: [1.6, 1], fox: [.9, .4], crane: [.9, 1.4], heron: [.7, 1.2] };    

  function group(c, th, env, s0, kind) {
    const mem = members(kind, th, env), cx = env.W / 2, wet = !SHADOW[kind];
    mem.sort((p, q) => p.q - q.q);
    for (const o of mem) {
      const a = o.a, s = s0 * o.q, x = cx + (th.x + o.off * s0 - cx) * o.q, y = env.hz + (th.y - env.hz) * o.q, S = s * a.u, dk = th.dk / o.q;
      if (x < -120 || x > env.W + 120) continue;
      if (!wet) { const sh = SHADOW[kind]; groundShadow(c, env, x, y, S, sh[0], sh[1], dk); const ft = FOOT[kind]; if (ft && (a.pose === 1 || a.pose === 2 || kind !== 'fox' || a.pose === 0)) tracks(c, env, x, y, S, o.flip ? 1 : -1, ft[0], ft[1], dk, th.key + a.v, ft[2]); }
      drawOne(c, env, kind, a, x, y, s, dk, o.flip);
    }
  }

  P.animals = (c, th, env, flat) => {
    const s0 = env.f / (th.dk * 1000);
    if (s0 < .5) return true;    
    const kind = plan(th, env); if (!kind) return true;
    group(c, th, env, s0, kind);
    return true;
  };

   
   
   
  const SLOT = 75000;
  let slotNo = -1, bplan = null;
  function makeBirdPlan(slot, env) {
    const dayn = Math.floor(((env.now || 0) + 9 * 3600000) / 86400000), se = env.se, m = se.m, L = env.L || {};
    if (env.day < .3) return null;                        
    if (hash(slot, 3) > .42) return null;                 
    const low = L.low || 0;
    const dayK = hash(dayn, 21) < .6, dayC = hash(dayn, 22) < .6, dayG = hash(dayn, 23) < .6, dayV = hash(dayn, 24) < .6;
    const mig = (m === 10 || m === 11 || m === 3 || m === 4) && low > .2 && env.day > .3 && dayV;    
    const opts = [];    
    if (mig) { opts.push(['geese', 1.4], ['swans', .6]); }
    if (dayK && env.day > .55) opts.push(['kite', .7]);
    if (dayC) opts.push(['crow', .8]);
    if (dayG) opts.push(['gull', .8]);
    if (!opts.length) return null;
    let r = hash(slot, 4) * opts.reduce((s, q) => s + q[1], 0), kind = opts[0][0];
    for (const q of opts) { if (r < q[1]) { kind = q[0]; break; } r -= q[1]; }
    const h = n => hash(slot, 40 + n), dir = h(1) < .5 ? -1 : 1;
    const o = { kind, dir, t0: h(2) * 10, dir2: h(3) < .5 ? -1 : 1, h };
    if (kind === 'kite') Object.assign(o, { dur: 45, span: 40 + 16 * h(4), y: env.hz * (.3 + .25 * h(5)), xc: env.W * (.2 + .6 * h(6)), A: 70 + 60 * h(7), per: 17 + 8 * h(8), drift: (h(9) - .5) * 14 });
    else if (kind === 'crow') Object.assign(o, { dur: 14 + 8 * h(4), span: 19 + 7 * h(5), y: env.hz * (.3 + .4 * h(6)), n: 1 + (h(7) < .35 ? 1 : 0) + (h(8) < .15 ? 1 : 0) });
    else if (kind === 'gull') Object.assign(o, { dur: 20 + 10 * h(4), span: 17 + 7 * h(5), y: env.hz * (.35 + .35 * h(6)), n: 1 + (h(7) < .3 ? 1 : 0) });
    else Object.assign(o, { dur: 38 + 14 * h(4), span: kind === 'geese' ? 10 + 3 * h(5) : 14 + 3 * h(5), y: env.hz * (.12 + .2 * h(6)), n: 7 + ((h(7) * 7) | 0) });
    return o;
  }
  

  const SHAPE = { kite: { neck: .1, tail: 'fork', chord: 1, len: 1 }, crow: { neck: .1, tail: 'fan', chord: 1.05, len: .92 }, gull: { neck: .09, tail: 'short', chord: .72, len: 1.08 }, geese: { neck: .24, tail: 'short', chord: .8, len: .95 }, swans: { neck: .34, tail: 'short', chord: .85, len: 1 } };
  function oneBird(c, x, y, B, a, bank, flap, lag, k, col, wingcol, al) {
    c.globalAlpha = al; c.lineCap = 'round'; c.lineJoin = 'round';
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(bank), sb = Math.sin(bank), ce = Math.cos(.34), se2 = Math.sin(.34);    
    const at = (u, v, w) => { const X = u * ca + v * sa * cb - w * sa * sb, Y = v * sb + w * cb, Z = u * sa - v * ca * cb + w * ca * sb; return [x + X * B, y - (Y * ce + Z * se2) * B]; };
    const poly = (pts, col2) => { c.fillStyle = rgb(col2); c.beginPath(); pts.forEach((p, i) => { const q = at(p[0], p[1], p[2]); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fill(); };
     
    const W = (s, u, v) => { const v1 = Math.min(v, .2) * k.len, v2 = Math.max(0, v - .2) * k.len; return [u * k.chord, s * (v1 * Math.cos(flap) + v2 * Math.cos(lag) + .02), v1 * Math.sin(flap) + v2 * Math.sin(lag) + .01]; };
    const wing = s => [W(s, .1, 0), W(s, .13, .2), W(s, .07, .36), W(s, .02, .5), W(s, -.03, .49), W(s, -.03, .44), W(s, -.07, .45), W(s, -.07, .36), W(s, -.09, .2), W(s, -.1, 0)];
    const far = ca > 0 ? 1 : -1;    
    poly(wing(-far), wingcol);
    poly(k.tail === 'fork' ? [[-.12, -.02, 0], [-.31, -.08, 0], [-.27, 0, 0], [-.31, .08, 0], [-.12, .02, 0]] : k.tail === 'fan' ? [[-.12, -.02, 0], [-.29, -.07, 0], [-.31, 0, 0], [-.29, .07, 0], [-.12, .02, 0]] : [[-.12, -.03, 0], [-.22, -.035, 0], [-.22, .035, 0], [-.12, .03, 0]], col);
    const line = (p, q, w) => { const m = at(...p), n = at(...q); c.strokeStyle = rgb(col); c.lineWidth = B * w; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(n[0] + .1, n[1]); c.stroke(); };
    line([-.13, 0, 0], [.1, 0, 0], .09); line([.1, 0, .005], [.1 + k.neck, 0, .015], k.neck > .15 ? .035 : .07);
    if (k.neck > .15) { const h = at(.1 + k.neck, 0, .015); c.fillStyle = rgb(col); c.beginPath(); c.arc(h[0], h[1], B * .026, 0, TAU); c.fill(); }
    poly(wing(far), mix(col, wingcol, .5));
    c.globalAlpha = 1;
  }
  function drawBirds(c, env, o, t) {
    const W = env.W, { kind, dir } = o, tc = n => env.air(env.lit(n), 3);
    if (kind === 'kite') {    
      const th = t / o.per * TAU, xc = o.xc + o.drift * t, x = xc + o.A * Math.cos(th * o.dir2), dep = Math.sin(th * o.dir2);
      const y = o.y + o.A * .12 * dep + 2 * Math.sin(t * .6);
      const w = th * o.dir2, ang = Math.atan2(Math.cos(w), -Math.sin(w)) + (o.dir2 < 0 ? Math.PI : 0);    
      const a = Math.min(1, t / 3, (o.dur - t) / 3), bank = .34 * o.dir2;
      const span = o.span * (.88 + .12 * dep);
      oneBird(c, x, y, span, ang, bank, .1, .24, SHAPE.kite, tc([62, 48, 40]), tc([84, 66, 54]), a);
      return;
    }
    const u = t / o.dur, n = o.n, fr = kind === 'crow' ? 5 : kind === 'gull' ? 3 : kind === 'geese' ? 3.2 : 2.2;
    const x0 = dir > 0 ? -40 + (W + 80) * u : W + 40 - (W + 80) * u, cols = kind === 'crow' ? [[30, 28, 34], [48, 46, 54]] : kind === 'gull' ? [[238, 240, 244], [216, 222, 232]] : kind === 'geese' ? [[74, 66, 60], [92, 84, 76]] : [[250, 250, 252], [232, 236, 242]];
    for (let j = 0; j < n; j++) {
      let dx, dy; const row = (j + 1) >> 1, side = j & 1 ? 1 : -1;
      if (kind === 'geese' || kind === 'swans') { dx = -dir * row * o.span * 2.3; dy = j === 0 ? 0 : (j & 1 ? 1 : -1) * row * o.span * 1.1; if (j === 0) { dx = 0; } }
      else { dx = -dir * j * o.span * 1.8 + (o.h(10 + j) - .5) * o.span; dy = (o.h(20 + j) - .5) * o.span * 1.4; }
      const by = o.y + dy + Math.sin(t * .7 + j) * 1.5 + (kind === 'geese' || kind === 'swans' ? (u - .5) * 6 : 0), glide = kind === 'gull' && Math.sin(t * .35 + j * 2) > .2;    
      const ph = t * fr * TAU + o.h(30 + j) * TAU, am = glide ? 0 : kind === 'gull' ? .5 : .62, flap = glide ? .16 : Math.sin(ph) * am + .12, lag = glide ? -.06 : Math.sin(ph - .8) * am * 1.15 + .02;
      const ang = (dir > 0 ? 0 : Math.PI) + (o.h(40 + j) - .5) * .3 + (kind === 'geese' || kind === 'swans' ? 0 : .3 * dir * (o.h(8) - .5));
      oneBird(c, x0 + dx, by, o.span * 1.25 * (.92 + .16 * o.h(50 + j)), ang, glide ? Math.sin(t * .5 + j) * .12 : 0, flap, lag, SHAPE[kind], tc(cols[0]), tc(cols[1]), 1);
    }
  }
   
   
  let lastNow = null, lastPerf = 0, clk = 0;
  P.birds = (c, env) => {
    if (env.night > .7) return;
    const en = env.now || 0, pf = performance.now();
    if (lastNow === null) clk = en;
    else { const dn = en - lastNow, dp = Math.min(pf - lastPerf, 1000); if (dn > 3 * dp + 1000 || dn < -3000) clk += dp; else clk = en; }
    lastNow = en; lastPerf = pf;
    const now = clk, slot = Math.floor(now / SLOT);
    if (slot !== slotNo) { slotNo = slot; bplan = makeBirdPlan(slot, env); }
    if (!bplan) return;
    const t = (now - slot * SLOT) / 1000 - bplan.t0;
    if (t < 0 || t > bplan.dur) return;
    drawBirds(c, env, bplan, t);
  };
  P.lifeParts = { drawOne, kit, SP, group, plan, members, makeBirdPlan, drawBirds, oneBird };

  

})();
