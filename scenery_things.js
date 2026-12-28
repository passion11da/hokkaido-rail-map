

(() => {
  'use strict';
  const { mix, rgb, hash, clamp, sunlit, sunX } = window.RailSceneryParts.u;
  const ROOFS = [[178, 70, 60], [62, 100, 150], [70, 120, 96], [120, 112, 108], [150, 84, 60], [90, 96, 110]];
  const PI = Math.PI, TB = new Float64Array(24);

   
  function cheapTree(c, th, env, s, h, kind) {
    const { se, lit, air } = env, km = th.dk, x = th.x, y = th.y, key = th.key;
    if (kind === 0 || (kind === 2 && hash(key, 91) < .34 && !se.snow)) {    
      const larch = kind === 2, col = larch ? (se.autumn || se.late ? mix([226, 176, 62], [208, 138, 44], th.r1) : mix([116, 156, 70], [92, 138, 64], th.r1)) : mix([38, 78, 58], [58, 100, 70], th.r1);
      const a = air(lit(col), km), wk = larch ? .62 : 1; c.fillStyle = rgb(a); c.beginPath();
      for (let j = 0; j < 3; j++) { const yy = y - h * (.18 + .27 * j), w = h * (.3 - .07 * j) * wk; c.moveTo(x, yy - h * .42); c.lineTo(x + w, yy); c.lineTo(x - w, yy); c.closePath(); }
      c.rect(x - h * .025, y - h * .2, h * .05, h * .2); c.fill();
      if (se.snow && h >= 8 && !larch) { c.fillStyle = rgb(air(lit([244, 247, 250], 1), km), .85); c.beginPath(); for (let j = 0; j < 3; j++) { const yy = y - h * (.18 + .27 * j), w = h * (.3 - .07 * j); c.moveTo(x, yy - h * .42); c.lineTo(x + w * .6, yy - h * .17); c.lineTo(x - w * .6, yy - h * .17); c.closePath(); } c.fill(); }
      return;
    }
    const bare = se.snow || se.late, birch = kind === 1;
    c.strokeStyle = rgb(air(lit(birch ? [232, 230, 222] : [92, 78, 66], birch ? .6 : 0), km)); c.lineWidth = Math.max(1, h * (birch ? .02 : .03));
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + h * .03, y - h * (bare ? .95 : .6)); c.stroke();
    if (bare) {    
      const haze = birch ? [168, 142, 132] : mix([146, 126, 112], [122, 106, 100], th.r1); c.fillStyle = rgb(air(lit(haze), km), .5); c.beginPath();
      for (let j = 0; j < 3; j++) { const ex = x + h * .03 + (hash(key, 10 + j) - .5) * h * (birch ? .18 : .34), ey = y - h * (.55 + .13 * j), er = h * (birch ? .13 : .21 - .02 * j); c.moveTo(ex + er, ey); c.ellipse(ex, ey, er, h * .15, 0, 0, 6.3); }
      c.fill();
      if (h >= 9) { c.lineWidth = Math.max(.6, h * .014); c.beginPath(); for (let j = 0; j < 4; j++) { const a = (j & 1 ? 1 : -1) * (.35 + .5 * hash(key, j)), yy = y - h * (.4 + .12 * j); c.moveTo(x + h * .02, yy); c.lineTo(x + h * .02 + Math.sin(a) * h * .26, yy - Math.cos(a) * h * .22); } c.stroke(); }
      return;
    }
    const leaf = se.autumn ? mix([214, 150, 46], [196, 82, 44], th.r1) : birch ? mix([122, 168, 84], [150, 184, 96], th.r1) : mix([62, 116, 64], [92, 140, 70], th.r1);
    c.fillStyle = rgb(air(lit(leaf), km)); c.beginPath();
    for (let j = 0; j < 4; j++) { const ex = x + (hash(key, 10 + j) - .5) * h * .3, ey = y - h * (.55 + .12 * j), er = h * (.22 - .02 * j); c.moveTo(ex + er, ey); c.ellipse(ex, ey, er, h * .17, 0, 0, 6.3); }
    c.fill();
    if (h >= 6) {    
      c.fillStyle = rgb(air(lit(mix(leaf, [232, 226, 130], .32)), km), .8); c.beginPath(); const o = sunX(env.L || {}) >= 0 ? 1 : -1;
      for (let j = 1; j < 4; j++) { const ex = x + (hash(key, 10 + j) - .5) * h * .3 + o * h * .05, ey = y - h * (.6 + .12 * j), er = h * (.13 - .015 * j); c.moveTo(ex + er, ey); c.ellipse(ex, ey, er, h * .08, 0, 0, 6.3); }
      c.fill();
    }
  }
  function cheapTuft(c, th, env, w, hh) {    
    const { se, lit, air } = env, y = th.y;
    let col, keep = 0, a = .88;
    if (se.snow) { col = [246, 248, 251]; keep = 1; a = .85; }
    else if (th.wood) col = mix([64, 92, 56], [96, 116, 64], th.r3);
    else { col = mix(se.late ? [150, 134, 90] : se.spring ? [128, 168, 76] : se.grass, [92, 108, 62], .25 + .5 * th.r3); if (se.autumn && th.r1 > .35) col = mix(col, [150, 130, 80], .4); }
    c.fillStyle = rgb(air(lit(col, keep), th.dk), a); c.beginPath(); if (se.snow) c.ellipse(th.x, y + .5, w, hh * .8, 0, Math.PI, Math.PI * 2); else c.ellipse(th.x, y - hh * .4, w, hh, 0, 0, 6.3); c.fill();    
  }

   
   
  function thing(c, th, env) {
    const P = window.RailSceneryParts, big = !env.lite || th.type === 'tree' || th.type === 'grove' || th.type === 'house' || th.type === 'tuft' || th.type === 'map';    
    if (big) { const e = env.lite ? (env.rich || (env.rich = Object.assign({}, env, { lite: false }))) : env, m0 = P.bakeMissed ? P.bakeMissed() : 0, fn = th.type === 'map' ? P.mapThing : th.type === 'grove' ? P.grove : th.type === 'house' || th.type === 'barn' ? P.builds : th.type === 'animal' ? P.animals : P.plants; if (fn && fn(c, th, e, flat)) return;
      if (P.bakeMissed && P.bakeMissed() > m0) return;    
    }
    if (P.flatLog) { const m = { tree: 12, house: 6, barn: 7, grove: 12, tuft: 1.2 }[th.type] || 0, px = m * env.f / (th.dk * 1000); if (px > 70) P.flatLog.push(th.type + ' ' + Math.round(px) + 'px'); }    
    flat(c, th, env);
  }
   
   
   
  const HC = [18, 20, 22, 25, 28, 31, 35, 39, 44, 49, 55, 61, 67], KEYS = new Map();
  function canonKey(vi, larch) {    
    const id = vi * 2 + (larch ? 1 : 0); let k = KEYS.get(id);
    if (k === undefined) { k = 7000 + vi * 131; while ((hash(k, 91) < .34) !== larch) k++; KEYS.set(id, k); }
    return k;
  }
  function groundShadow(c, th, env, s, px, hm, wm, minPx) {    
    const L = env.L || {};
    if (env.lite || env.night > .2 || !L.sun || L.sun.alt <= .03 || hm * s < minPx) return;
    const da = L.sun.da, ca = Math.cos(da), back = ca < 0, y = th.y;
    const len = hm * (back ? Math.min(.35, 1 / Math.tan(L.sun.alt)) : Math.min(5, 1 / Math.tan(L.sun.alt)));
    const dx = -Math.sin(da) * len * s, dy = Math.abs(ca) * len * s * 3 / (th.dk * 1000), bw = wm * s * .12, tw = wm * s * .38, e = Math.max(.8, wm * s * .06) + Math.abs(dy) * .15;
    c.fillStyle = env.se.snow ? `rgba(84,104,160,${.34 * env.day})` : `rgba(18,32,22,${.24 * env.day})`;
    c.beginPath(); c.moveTo(px - bw, y); c.lineTo(px + bw, y); c.lineTo(px + dx + tw, y + dy + e); c.lineTo(px + dx - tw, y + dy + e * .3); c.closePath(); c.fill();
  }
  function flatTreeSprite(c, th, env, h0, s0) {
    const P = window.RailSceneryParts; if (!P.bakeExact || env.noSprite) return false;
    let b = 0; for (let i = 1; i < HC.length; i++) if (Math.abs(Math.log(HC[i] / h0)) < Math.abs(Math.log(HC[b] / h0))) b = i;
    const hq = HC[b], kind = th.r3 < .46 ? 0 : th.r3 < .64 ? 1 : 2, larch = kind === 2 && hash(th.key, 91) < .34;
    const vi = (hash(th.key, 3) * 12) | 0, fl = hash(th.key, 8) < .5, r1q = Math.min(3, (th.r1 * 4) | 0), kq = Math.round(Math.log(th.dk) * 8.8);
    const wC = (Math.ceil(hq * .96) + 5) & ~1, hC = Math.ceil(hq * 1.14) + 4;
    const sp = P.bakeExact('ft|' + kind + (larch ? 'L' : '') + '|' + vi + '|' + hq + '|' + r1q + '|' + kq + '|' + env.lightKey, wC, hC, (g, w, h) => {
      const ck = canonKey(vi, larch), kmq = Math.exp(kq / 8.8), hmeters = 10 + 12 * hash(ck, 77), s2 = hq / hmeters;
      const th2 = { type: 'tree', x: w / 2, y: h - 2, dk: env.f / (s2 * 1000), key: ck, r1: (r1q + .5) / 4, r2: .5, r3: kind === 0 ? .2 : kind === 1 ? .55 : .8 };
      const env2 = Object.create(env); env2.air = col => env.air(col, kmq); env2.noShadow = true; env2.noSprite = true;
      flat(g, th2, env2);
    });
    if (!sp) return false;
    const hm = (10 + 12 * hash(th.key, 77)), x = th.x;
    if (h0 >= 22) groundShadow(c, th, env, s0, x, hm, kind === 0 ? 5 : kind === 1 ? 4 : 8, 22);
    c.drawImage(fl ? P.flipped(sp) : sp, Math.round(x - wC / 2), Math.round(th.y) - (hC - 2));
    return true;
  }
  function flat(c, th, env) {
    const s0 = env.f / (th.dk * 1000);    
    if (th.type === 'tree') { const h0 = (10 + 12 * hash(th.key, 77)) * s0; if (h0 < 1.5) return; if (env.lite || h0 < 18) return cheapTree(c, th, env, s0, h0, th.r3 < .46 ? 0 : th.r3 < .64 ? 1 : 2); if (h0 < 64 && flatTreeSprite(c, th, env, h0, s0)) return; }
    else if (th.type === 'tuft') { const w0 = (1.2 + 2.6 * th.r3) * s0; if (w0 < 1) return; if (env.lite || w0 < 10) return cheapTuft(c, th, env, w0, (th.wood ? .9 : .45) * (.6 + th.r1) * s0); }
    const { f, se, lit, air, night, day } = env, L = env.L || {};
    const s = s0, x = th.x, y = th.y, km = th.dk, key = th.key;
    const sx = sunX(L), fc = clamp(sx * 1.3, -1, 1) * .9;                           
    const cs = L.sun && L.sun.alt > 0 ? Math.cos(L.sun.da) : 0;                     
    const shade = (col, facing, keep) => air(lit(sunlit(col, L, facing), keep), km);

     
     
    const shadow = (px, hm, wm, minPx = 22) => {
      if (env.noShadow || env.lite || night > .2 || !L.sun || L.sun.alt <= .03 || hm * s < minPx) return;
      const da = L.sun.da, ca = Math.cos(da), back = ca < 0;
      const len = hm * (back ? Math.min(.35, 1 / Math.tan(L.sun.alt)) : Math.min(5, 1 / Math.tan(L.sun.alt)));
      const dx = -Math.sin(da) * len * s, dy = Math.abs(ca) * len * s * 3 / (th.dk * 1000), bw = wm * s * .12, tw = wm * s * .38, e = Math.max(.8, wm * s * .06) + Math.abs(dy) * .15;
      c.fillStyle = se.snow ? `rgba(84,104,160,${.34 * day})` : `rgba(18,32,22,${.24 * day})`;
      c.beginPath(); c.moveTo(px - bw, y); c.lineTo(px + bw, y); c.lineTo(px + dx + tw, y + dy + e); c.lineTo(px + dx - tw, y + dy + e * .3); c.closePath(); c.fill();
    };

     
    const cone = (px, hh, n, wmax, colL, colR, snowOn) => {
      const B = TB;    
      for (let j = 0; j < n; j++) {
        const o = j * 4; B[o] = px + (hash(key, 20 + j) - .5) * hh * .05; B[o + 1] = y - hh * (.15 + .85 * (j + 1.9) / (n + .9)); B[o + 2] = y - hh * (.15 + .6 * j / n); B[o + 3] = wmax * (1 - .7 * j / n) * (1 + (hash(key, 10 + j) - .5) * .32);
      }
      const half = (side, col) => { c.fillStyle = rgb(col); c.beginPath(); for (let o = 0; o < n * 4; o += 4) { c.moveTo(B[o], B[o + 1]); c.lineTo(B[o] + side * B[o + 3], B[o + 2]); c.lineTo(B[o], B[o + 2]); } c.fill(); };
      if (colR) { half(-1, colL); half(1, colR); }
      else { c.fillStyle = rgb(colL); c.beginPath(); for (let o = 0; o < n * 4; o += 4) { c.moveTo(B[o], B[o + 1]); c.lineTo(B[o] + B[o + 3], B[o + 2]); c.lineTo(B[o] - B[o + 3], B[o + 2]); c.closePath(); } c.fill(); }
      if (snowOn) {    
        const cap = (side, col) => { c.fillStyle = rgb(col, .93); c.beginPath(); for (let o = 0; o < n * 4; o += 4) { const m = B[o + 1] + (B[o + 2] - B[o + 1]) * .82; if (side === 0) { c.moveTo(B[o], B[o + 1]); c.lineTo(B[o] + B[o + 3] * .82, m); c.lineTo(B[o] - B[o + 3] * .82, m); } else { c.moveTo(B[o], B[o + 1]); c.lineTo(B[o] + side * B[o + 3] * .82, m); c.lineTo(B[o], m); } } c.fill(); };
        const sw = [246, 248, 252], sh = [188, 204, 228];
        if (colR) { const ls = sx >= 0 ? 1 : -1; cap(-ls, air(lit(sh, 1), km)); cap(ls, air(lit(sw, 1), km)); } else cap(0, air(lit(sw, 1), km));
      }
    };

    if (th.type === 'tree') {
      const h = (10 + 12 * hash(key, 77)) * s, kind = th.r3 < .46 ? 0 : th.r3 < .64 ? 1 : 2;    
      if (h < 1.5) return;
      const hm = h / s, big = h >= 9;
      if (h >= 22) shadow(x, hm, kind === 0 ? 5 : kind === 1 ? 4 : 8);
      if (kind === 0) {    
        const fat = hash(key, 6), n = h < 8 ? 3 : 4 + (hash(key, 7) < .4 ? 1 : 0), wmax = h * (.22 + .12 * fat);
        const base = mix([34, 74, 56], [58, 100, 70], th.r1);
        if (!big) { cone(x, h, 3, wmax, shade(base, 0), null, se.snow); return; }
        if (h >= 10) { c.fillStyle = rgb(shade([58, 46, 38], 0)); c.beginPath(); c.moveTo(x - h * .015, y); c.lineTo(x - h * .009, y - h * .17); c.lineTo(x + h * .009, y - h * .17); c.lineTo(x + h * .015, y); c.closePath(); c.fill(); }
        const two = sx !== 0 && h >= 14 && !env.lite;
        const strong = two && h >= 20 && !se.snow, fcs = se.snow ? fc * .5 : fc;    
        cone(x, h, n, wmax, strong ? mix(shade(base, -1), [14, 28, 40], .22) : shade(base, two ? -fcs : 0), two ? (strong ? mix(shade(base, 1), [190, 214, 130], .14) : shade(base, fcs)) : null, se.snow);
      } else if (kind === 1) {    
        const bare = se.snow || se.late, lw = Math.max(1, h * .03);
        c.strokeStyle = rgb(shade([236, 234, 226], 0, .6)); c.lineWidth = lw;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + h * .03, y - h * (bare ? .95 : .7)); c.stroke();
        if (h >= 14) { c.fillStyle = rgb(shade([44, 40, 38], 0)); const nh = Math.min(h * .015, 3); for (let j = 0; j < 4; j++) { const ny = y - h * (.1 + .17 * j + .04 * hash(key, 40 + j)); c.beginPath(); c.ellipse(x + h * .03 * (.1 + .2 * j), ny, Math.min(lw * .4, h * .008 + .5), nh * .5 + .3, 0, 0, 6.3); c.fill(); } }
        if (bare) {
          if (!big) return;
          c.strokeStyle = rgb(shade([214, 208, 200], 0, .5)); c.lineWidth = Math.max(.6, h * .012); c.beginPath();
          for (let j = 0; j < 6; j++) { const a = (hash(key, j) - .5) * 1.3, yy = y - h * (.4 + .09 * j), r = h * (.06 + .12 * (1 - Math.abs(j - 2.5) / 3.5)); c.moveTo(x + h * .02, yy); c.lineTo(x + Math.sin(a) * r * 2, yy - Math.cos(a) * r * 1.4); }
          c.stroke();
        } else {
          const lo = se.autumn ? [222, 176, 52] : mix([112, 160, 78], [140, 180, 92], th.r1), hi = se.autumn ? [240, 208, 84] : [168, 200, 112];
          const two = sx !== 0 && h >= 14 && !env.lite;
          c.fillStyle = rgb(shade(lo, two ? -fc * .8 : 0));
          c.beginPath(); for (let j = 0; j < 4; j++) { const ex = x + (hash(key, 10 + j) - .5) * h * .22, er = h * (.14 - .015 * j); c.moveTo(ex + er, y - h * (.5 + .13 * j)); c.ellipse(ex, y - h * (.5 + .13 * j), er, h * .12, 0, 0, 6.3); } c.fill();
          if (two) { c.fillStyle = rgb(shade(hi, fc * .8)); c.beginPath(); for (let j = 0; j < 3; j++) { const ex = x + sx * h * .05 + (hash(key, 14 + j) - .5) * h * .16, er = h * (.09 - .01 * j); c.moveTo(ex + er, y - h * (.58 + .13 * j)); c.ellipse(ex, y - h * (.58 + .13 * j), er, h * .07, 0, 0, 6.3); } c.fill(); }
        }
      } else if (hash(key, 91) < .34) {    
        const gold = se.autumn || se.late, bare = se.snow;
        if (bare) {
          c.strokeStyle = rgb(shade([96, 78, 66], 0)); c.lineWidth = Math.max(1, h * .028); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * .96); c.stroke();
          if (big) { c.lineWidth = Math.max(.6, h * .012); c.beginPath(); for (let j = 0; j < 14; j++) {    
              const s1 = j & 1 ? 1 : -1, yy = y - h * (.22 + .052 * j + .03 * hash(key, 60 + j)), r = h * .2 * (1 - j / 16) * (.55 + .6 * hash(key, 50 + j)), ex = x + s1 * r, ey = yy + r * (.35 - .5 * j / 14); c.moveTo(x, yy); c.quadraticCurveTo(x + s1 * r * .6, yy + r * .35, ex, ey);
              c.moveTo(x + s1 * r * .5, yy + r * .2); c.lineTo(x + s1 * r * .7, yy + r * .6); if (j % 3) { c.moveTo(x + s1 * r * .65, yy + r * .2); c.lineTo(x + s1 * r * .95, yy - r * .18); }
            } c.stroke(); }
        } else {
          const base = gold ? mix([226, 176, 62], [208, 138, 44], th.r1) : mix([116, 156, 70], [92, 138, 64], th.r1), two = sx !== 0 && h >= 14 && !env.lite;
          if (h >= 10) { c.fillStyle = rgb(shade([62, 50, 42], 0)); c.fillRect(x - h * .015, y - h * .2, h * .03, h * .2); }
          cone(x, h, big ? 4 : 3, h * (.17 + .05 * hash(key, 6)), shade(base, two ? -fc : 0), two ? shade(base, fc) : null, false);
        }
      } else {    
        const bare = se.snow || se.late, lw = Math.max(1, h * .03);
        c.strokeStyle = rgb(shade([66, 54, 46], 0)); c.lineWidth = Math.max(1, lw * .75);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + h * .03, y - h * (bare ? .95 : .6)); c.stroke();
        if (bare) {
          if (!big) return;
          c.fillStyle = rgb(shade(mix([146, 126, 112], [122, 106, 100], th.r1), 0), .38); c.beginPath(); for (let j = 0; j < 4; j++) { const ex = x + h * .02 + (hash(key, 10 + j) - .5) * h * .36, er = h * (.21 - .02 * j); c.moveTo(ex + er, y - h * (.55 + .11 * j)); c.ellipse(ex, y - h * (.55 + .11 * j), er, h * .14, 0, 0, 6.3); } c.fill();    
          c.lineWidth = Math.max(.6, h * .014); c.beginPath();
          for (let j = 0; j < 5; j++) { const a = (hash(key, j) - .5) * 1.5, yy = y - h * (.45 + .1 * j); c.moveTo(x + h * .02, yy); c.lineTo(x + Math.sin(a) * h * .24, yy - Math.cos(a) * h * .22); } c.stroke();
        } else {
          const lo = se.autumn ? mix([200, 128, 40], [184, 70, 40], th.r1) : mix([52, 106, 58], [80, 130, 64], th.r1), hi = se.autumn ? mix([238, 178, 62], [226, 124, 52], th.r1) : mix([96, 154, 74], [120, 168, 82], th.r1);
          const two = sx !== 0 && h >= 14 && !env.lite, nb = big ? 4 : 3;
          c.fillStyle = rgb(shade(lo, two ? -fc * .7 : 0));
          c.beginPath(); for (let j = 0; j < nb; j++) { const ex = x + (hash(key, 10 + j) - .5) * h * .3, er = h * (.22 - .02 * j); c.moveTo(ex + er, y - h * (.55 + .12 * j)); c.ellipse(ex, y - h * (.55 + .12 * j), er, h * .17, 0, 0, 6.3); } c.fill();
          if (two) {    
            c.fillStyle = rgb(shade(hi, fc * .9));
            c.beginPath(); for (let j = 1; j < nb; j++) { const ex = x + (hash(key, 10 + j) - .5) * h * .3 + sx * h * .06, er = h * (.15 - .015 * j); c.moveTo(ex + er, y - h * (.55 + .12 * j) - h * .045); c.ellipse(ex, y - h * (.55 + .12 * j) - h * .045, er, h * .1, 0, 0, 6.3); } c.fill();
          }
        }
      }
    } else if (th.type === 'house') {
      const w = (7 + 6 * th.r1) * s, h = (4.2 + 2.6 * th.r2) * s; if (w < 2) return;
      const hm = h / s, v = hash(key, 3), form = v < .4 ? 0 : v < .65 ? 1 : 2;    
      const wallBase = mix([226, 220, 208], [196, 200, 204], th.r3), roofBase = se.snow ? [236, 240, 247] : ROOFS[(th.r3 * 6) | 0];
      const wall = shade(wallBase, cs * .6, .2);
      const peak = w * .38, light = night > .3 && th.r2 < .7;
      if (w >= 8) {
        shadow(x, hm + (form === 0 ? w * .38 / s : 0), form === 2 ? 11 : 9, 20);
         
        if (w >= 10 && hash(key, 4) < .6) { const pw = w * .2, px = hash(key, 5) < .5 ? x - w / 2 - pw * .7 : x + w / 2 - pw * .3; c.fillStyle = rgb(shade(mix(wallBase, [255, 255, 255], .25), cs * .6, .2)); c.fillRect(px, y - h * .62, pw, h * .62); c.fillStyle = rgb(shade(roofBase, 0, se.snow ? 1 : 0)); c.fillRect(px - pw * .08, y - h * .66, pw * 1.16, h * .06); }
      }
      c.fillStyle = rgb(wall); c.fillRect(x - w / 2, y - h, w, h);
      const two = w >= 8 && sx !== 0 && !env.lite;
      if (form === 0) {
        const px = x + (th.r1 - .5) * w * .1;
        if (two) {
          c.fillStyle = rgb(shade(roofBase, -sx * .9, se.snow ? 1 : 0)); c.beginPath(); c.moveTo(px, y - h - peak); c.lineTo(x - w * .58, y - h); c.lineTo(px, y - h); c.closePath(); c.fill();
          c.fillStyle = rgb(shade(roofBase, sx * .9, se.snow ? 1 : 0)); c.beginPath(); c.moveTo(px, y - h - peak); c.lineTo(x + w * .58, y - h); c.lineTo(px, y - h); c.closePath(); c.fill();
        } else { c.fillStyle = rgb(shade(roofBase, 0, se.snow ? 1 : 0)); c.beginPath(); c.moveTo(px, y - h - peak); c.lineTo(x - w * .58, y - h); c.lineTo(x + w * .58, y - h); c.closePath(); c.fill(); }
        if (se.snow && w >= 10) { const t0 = Math.max(1, w * .035); c.fillStyle = rgb(shade([250, 251, 253], 0, 1)); c.beginPath(); c.moveTo(px, y - h - peak - t0 * 1.6); c.lineTo(x + w * .58 + t0, y - h + t0 * .3); c.lineTo(x - w * .58 - t0, y - h + t0 * .3); c.closePath(); c.fill(); c.fillStyle = rgb(shade(roofBase, two ? -sx * .6 : 0, 1)); c.beginPath(); c.moveTo(px, y - h - peak + t0 * .4); c.lineTo(x + w * .58 - t0 * .5, y - h - t0 * .4); c.lineTo(x - w * .58 + t0 * .5, y - h - t0 * .4); c.closePath(); c.fill(); }
        if (w >= 9 && !se.snow) { c.fillStyle = rgb(shade([96, 82, 76], 0)); c.fillRect(px + w * .17, y - h - peak * .85, w * .07, peak * .55); }
      } else if (form === 1) {
        c.fillStyle = rgb(shade(roofBase, two ? .5 - sx * .5 : 0, se.snow ? 1 : 0));
        c.beginPath(); c.moveTo(x - w * .58, y - h); c.lineTo(x - w * .58, y - h - w * .1); c.lineTo(x + w * .58, y - h - w * .3); c.lineTo(x + w * .58, y - h); c.closePath(); c.fill();
        if (se.snow && w >= 10) { c.fillStyle = rgb(shade([252, 252, 254], 0, 1)); c.beginPath(); c.moveTo(x - w * .58, y - h - w * .1); c.lineTo(x + w * .58, y - h - w * .3); c.lineTo(x + w * .58, y - h - w * .3 - h * .12); c.lineTo(x - w * .58, y - h - w * .1 - h * .12); c.closePath(); c.fill(); }
        if (w >= 9 && !se.snow) { c.fillStyle = rgb(shade([96, 82, 76], 0)); c.fillRect(x + w * .3, y - h - w * .3, w * .07, w * .12); }
      } else {
        c.fillStyle = rgb(shade(se.snow ? [96, 100, 108] : roofBase, 0, 0)); c.fillRect(x - w * .53, y - h - h * .12, w * 1.06, h * .12);
        if (se.snow) { c.fillStyle = rgb(shade([252, 252, 254], 0, 1)); c.fillRect(x - w * .5, y - h - h * .26, w, h * .16); }
      }
      if (se.snow && w >= 16 && !env.lite) {    
        c.fillStyle = rgb(shade([226, 236, 248], 0, 1), .9); c.beginPath();
        for (let j = 0; j < 5; j++) { const ix = x - w * .5 + w * (j + .5) / 5 * 1.0 + (hash(key, 60 + j) - .5) * w * .05, il = h * (.08 + .1 * hash(key, 65 + j)); c.moveTo(ix - w * .012, y - h); c.lineTo(ix + w * .012, y - h); c.lineTo(ix, y - h + il); c.closePath(); }
        c.fill();
      }
      c.fillStyle = light ? `rgba(255,212,130,${Math.min(1, night * 1.3)})` : rgb(shade([86, 100, 116], 0), .8);
      if (w > 7) { c.fillRect(x - w * .3, y - h * .68, w * .18, h * .3); c.fillRect(x + w * .08, y - h * .68, w * .18, h * .3); } else if (light) c.fillRect(x - 1, y - h * .6, 1.6, 1.6);
      if (light && w > 10) {
        const gl = c.createRadialGradient(x, y - h * .5, 0, x, y - h * .5, w * 1.4); gl.addColorStop(0, 'rgba(255,200,120,.22)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gl; c.fillRect(x - w * 1.5, y - h * 2, w * 3, h * 3);
        if (se.snow && !env.lite) { c.fillStyle = `rgba(255,214,150,${.16 * Math.min(1, night * 1.3)})`; c.beginPath(); c.ellipse(x, y + h * .06, w * .8, Math.max(1, h * .1), 0, 0, 6.3); c.fill(); }    
      }
    } else if (th.type === 'tuft') {    
      const w = (1.2 + 2.6 * th.r3) * s, hh = (th.wood ? .9 : .45) * (.6 + th.r1) * s; if (w < 1) return;
      const mound = (col, a, k = 1) => { c.fillStyle = rgb(shade(col, 0), a); c.beginPath(); c.ellipse(x, y - hh * .4, w * k, hh * k, 0, 0, 6.3); c.fill(); };
      if (se.snow) {    
        c.fillStyle = rgb(shade([246, 248, 251], 0, 1), .92); c.beginPath(); c.ellipse(x, y, w, hh * 1.1, 0, PI, 2 * PI); c.fill();
        if (w >= 3) { c.fillStyle = rgb(shade([150, 168, 204], -1, 1), .4); c.beginPath(); c.ellipse(x - sx * w * .3, y - hh * .12, w * .75, hh * .28, 0, 0, 6.3); c.fill(); }
        return;
      }
      const dead = se.late, col = th.wood ? mix([64, 92, 56], [96, 116, 64], th.r3) : mix(dead ? [150, 134, 90] : se.spring ? [128, 168, 76] : se.grass, [92, 108, 62], .25 + .5 * th.r3);
      if (se.autumn && !th.wood && th.r1 > .35) {    
        mound(mix(col, [150, 130, 80], .4), .88);
        const tall = Math.min(1.5 * s, hh * 3.2);
        if (tall >= 5) {
          const n = w >= 4 ? 2 : 1, lean = tall * (.18 + .12 * th.r2) * (hash(key, 33) < .5 ? -1 : 1), stem = shade([150, 134, 84], 0), head = shade(mix([196, 176, 130], [248, 226, 176], clamp(cs, 0, 1)), cs > 0 ? 1 : 0);
          c.strokeStyle = rgb(stem, .9); c.lineWidth = Math.max(.7, tall * .03); c.beginPath();
          for (let k = 0; k < n; k++) { const ox = (k - (n - 1) / 2) * w * .5, tx = x + ox + lean * (1 - .3 * k), ty = y - hh * .3 - tall * (.85 + .15 * k); c.moveTo(x + ox, y - hh * .3); c.quadraticCurveTo(x + ox, ty + tall * .3, tx, ty); }
          c.stroke();
          c.fillStyle = rgb(head, .95);
          for (let k = 0; k < n; k++) { const ox = (k - (n - 1) / 2) * w * .5, tx = x + ox + lean * (1 - .3 * k), ty = y - hh * .3 - tall * (.85 + .15 * k); c.beginPath(); c.ellipse(tx + lean * .1, ty - tall * .1, Math.max(.6, tall * .035), tall * .13, lean > 0 ? .35 : -.35, 0, 6.3); c.fill(); }
        }
      } else if (th.wood && th.r1 > .5) {    
        mound(mix(col, [40, 70, 44], .35), .88); c.fillStyle = rgb(shade(mix(col, [40, 70, 44], .2), 0), .88); c.beginPath(); c.ellipse(x + w * .45, y - hh * .35, w * .7, hh * .8, 0, 0, 6.3); c.fill();
      } else if (!th.wood && !dead && th.r1 > .84 && w >= 2) {    
        const kk = w >= 4 ? 4 : 2, fc0 = mix([76, 130, 60], [100, 150, 70], th.r3);    
        for (let k = 0; k < kk; k++) { const q = hash(key, 70 + k), q2 = hash(key, 75 + k); c.fillStyle = rgb(shade(mix(fc0, k & 1 ? [150, 186, 96] : [40, 84, 44], .25), 0), .92); c.beginPath(); c.ellipse(x + (k - (kk - 1) / 2 + (q - .5) * .6) * w * .55, y - hh * (.25 + .5 * q2), w * (.24 + .24 * q), hh * (.2 + .16 * q2), (q - .5) * .9, 0, 6.3); c.fill(); }
        if (se.spring && w >= 3) { c.fillStyle = rgb(shade([196, 206, 96], 0), .95); c.beginPath(); c.ellipse(x + w * .5, y - hh * .25, w * .22, hh * .25, 0, 0, 6.3); c.fill(); }    
      } else {    
        mound(col, .88);
        if (w >= 12) { c.strokeStyle = rgb(shade(mix(col, [150, 170, 90], .3), 0), .85); c.lineWidth = Math.max(.7, w * .05); c.beginPath(); for (let k = 0; k < 3; k++) { const ox = (k - 1) * w * .45, lean = (hash(key, 30 + k) - .5) * w * .5; c.moveTo(x + ox, y - hh * .7); c.lineTo(x + ox + lean, y - hh * (1.15 + .25 * hash(key, 36 + k))); } c.stroke(); }
        if (se.spring && th.r2 > .6 && w >= 2) { c.fillStyle = rgb(shade([194, 206, 92], 0), .95); c.beginPath(); c.ellipse(x + w * .5, y - hh * .5, Math.max(.8, w * .12), Math.max(.8, hh * .25), 0, 0, 6.3); c.fill(); }    
      }
    } else if (th.type === 'roll') {
      const r = .75 * s; if (r < 1.8) return;    
       
      const wv = hash(key, 8), wrap = wv < .5 ? [214, 196, 130] : wv < .75 ? [226, 230, 232] : [74, 80, 88], face = wv < .5 ? [236, 218, 156] : wv < .75 ? [246, 248, 250] : [104, 110, 120];    
      const o = hash(key, 9) < .5 ? -1 : 1, hl = r * .95, rx = r * .42, fx = x + o * hl * .75, bx = x - o * hl;
      shadow(x, 1.5, 1.6, 3);
      c.fillStyle = se.snow ? 'rgba(84,104,160,.22)' : 'rgba(18,32,22,.26)'; c.beginPath(); c.ellipse(x, y, hl + rx, Math.max(.8, r * .16), 0, 0, 6.3); c.fill();
      const gr = c.createLinearGradient(0, y - 2 * r, 0, y); gr.addColorStop(0, rgb(shade(mix(wrap, [255, 252, 236], wv < .75 ? .35 : .3), .6))); gr.addColorStop(.45, rgb(shade(wrap, 0))); gr.addColorStop(1, rgb(shade(mix(wrap, [40, 44, 52], .45), -.7)));
      c.fillStyle = gr; c.beginPath(); c.ellipse(bx, y - r, rx, r, 0, PI / 2, PI * 1.5, o < 0); c.lineTo(fx, y - 2 * r); c.lineTo(fx, y); c.closePath(); c.fill();
      c.fillStyle = rgb(shade(face, sx * o > 0 ? .5 : -.25)); c.beginPath(); c.ellipse(fx, y - r, rx, r, 0, 0, 6.3); c.fill();
      if (r >= 3.5) { c.strokeStyle = rgb(shade(mix(wrap, [60, 54, 44], .4), 0), .6); c.lineWidth = Math.max(.6, r * .07); c.beginPath(); c.ellipse(fx, y - r, rx * .55, r * .55, 0, 0, 6.3); if (r >= 5) for (const q of [-.1, -.6]) { c.moveTo(x + o * hl * q, y - 2 * r); c.quadraticCurveTo(x + o * (hl * q + rx * .9), y - r, x + o * hl * q, y); } c.stroke(); }
    } else if (th.type === 'cow') {
      const u = s; if (u < .5) return;
      for (let j = 0; j < 3; j++) {
        const xx = x + (hash(key, j) - .5) * 26 * u, dir = hash(key, 5 + j) < .5 ? 1 : -1;
        if (u < 2) {    
          c.fillStyle = rgb(air(lit([240, 238, 232], .5), km)); c.fillRect(xx - 1.1 * u, y - 1.4 * u, 2.2 * u, .9 * u); c.fillStyle = rgb(air(lit([40, 38, 38]), km)); c.fillRect(xx + (dir > 0 ? 1.1 : -1.5) * u, y - 1.5 * u, .5 * u, .5 * u); c.fillRect(xx - .2 * u, y - 1.4 * u, .9 * u, .6 * u);
          continue;
        }
        shadow(xx, 1.5, 2.6, 3);
        const blk = hash(key, 12 + j) < .3;    
        c.fillStyle = rgb(shade([66, 62, 60], 0)); c.fillRect(xx - .9 * u, y - .55 * u, .22 * u, .55 * u); c.fillRect(xx - .5 * u, y - .55 * u, .22 * u, .55 * u); c.fillRect(xx + .35 * u, y - .55 * u, .22 * u, .55 * u); c.fillRect(xx + .7 * u, y - .55 * u, .22 * u, .55 * u);
        c.fillStyle = rgb(shade(blk ? [44, 42, 44] : [240, 238, 232], cs * .5, .5)); c.fillRect(xx - 1.1 * u, y - 1.5 * u, 2.2 * u, .95 * u);
        c.fillStyle = rgb(shade(blk ? [30, 28, 30] : [150, 146, 150], -1, .3), .8); c.fillRect(xx - 1.1 * u, y - .75 * u, 2.2 * u, .2 * u);    
        if (!blk) { c.fillStyle = rgb(shade([38, 36, 38], 0)); const a = hash(key, 20 + j); c.fillRect(xx - (.9 - .7 * a) * u, y - 1.5 * u, .8 * u, .5 * u); c.fillRect(xx + (.1 + .3 * hash(key, 24 + j)) * u, y - 1.25 * u, .6 * u, .5 * u); }
        c.fillStyle = rgb(shade(hash(key, 28 + j) < .5 ? [40, 38, 38] : [236, 232, 226], 0, .4));    
        c.beginPath(); c.moveTo(xx + dir * .95 * u, y - 1.45 * u); c.lineTo(xx + dir * 1.6 * u, y - .4 * u); c.lineTo(xx + dir * 1.95 * u, y - .5 * u); c.lineTo(xx + dir * 1.2 * u, y - 1.15 * u); c.closePath(); c.fill();
        c.fillStyle = rgb(shade([44, 42, 42], 0)); c.fillRect(xx - dir * 1.15 * u, y - 1.45 * u, .14 * u, .7 * u);
      }
    } else if (th.type === 'barn') {
      const w = 16 * s, h = 7 * s; if (w < 3) return;
      const wallC = [198, 76, 64], trim = [226, 214, 204], roofC = se.snow ? [238, 242, 247] : [138, 56, 50];
      if (w >= 14) { shadow(x, h * 1.1, 14, 20); shadow(x + w * .66, h * 1.5, 3, 20); }
      c.fillStyle = rgb(shade(wallC, cs * .6)); c.beginPath();    
      c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * .48); c.lineTo(x - w * .4, y - h * .8); c.lineTo(x, y - h * 1.02); c.lineTo(x + w * .4, y - h * .8); c.lineTo(x + w / 2, y - h * .48); c.lineTo(x + w / 2, y); c.closePath(); c.fill();
      c.strokeStyle = rgb(shade(roofC, 0, se.snow ? 1 : 0)); c.lineWidth = Math.max(1, h * (se.snow ? .13 : .08)); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - w / 2, y - h * .48); c.lineTo(x - w * .4, y - h * .8); c.lineTo(x, y - h * 1.02); c.lineTo(x + w * .4, y - h * .8); c.lineTo(x + w / 2, y - h * .48); c.stroke();
      if (w >= 20) { c.fillStyle = rgb(shade(trim, cs * .6)); c.fillRect(x - w * .17, y - h * .5, w * .34, h * .5); c.fillStyle = rgb(shade(wallC, cs * .6)); c.fillRect(x - w * .15, y - h * .48, w * .3, h * .46); c.strokeStyle = rgb(shade(trim, 0), .9); c.lineWidth = Math.max(.7, w * .012); c.beginPath(); c.moveTo(x - w * .15, y - h * .48); c.lineTo(x + w * .15, y - h * .02); c.moveTo(x + w * .15, y - h * .48); c.lineTo(x - w * .15, y - h * .02); c.stroke(); }
       
      const sw = w * .2, sx0 = x + w * .66 - sw / 2, top = y - h * 1.5, mid = x + w * .66, dc = [200, 204, 208];
      if (sx !== 0 && !env.lite) { c.fillStyle = rgb(shade(dc, -fc)); c.fillRect(sx0, top, sw / 2, h * 1.5); c.fillStyle = rgb(shade(dc, fc)); c.fillRect(mid, top, sw / 2, h * 1.5); } else { c.fillStyle = rgb(shade(dc, 0, .3)); c.fillRect(sx0, top, sw, h * 1.5); }
      const dr = [150, 62, 54];
      c.fillStyle = rgb(shade(dr, sx !== 0 ? -fc : 0)); c.beginPath(); c.moveTo(mid, top); c.arc(mid, top, sw / 2, PI, 1.5 * PI); c.fill();
      c.fillStyle = rgb(shade(dr, sx !== 0 ? fc : 0)); c.beginPath(); c.moveTo(mid, top); c.arc(mid, top, sw / 2, 1.5 * PI, 2 * PI); c.fill();
      if (w >= 24) { c.fillStyle = rgb(shade([120, 124, 130], 0), .6); for (let j = 1; j < 4; j++) c.fillRect(sx0, top + h * .38 * j, sw, Math.max(.7, h * .02)); }
    }
  }
  window.RailSceneryParts.thing = thing;
  window.RailSceneryParts.smallTree = (c, th, env, h, kind) => cheapTree(c, th, env, h / 14, h, kind);    
})();
