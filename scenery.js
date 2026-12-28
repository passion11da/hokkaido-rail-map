

(() => {
  'use strict';
  const P = window.RailSceneryParts, { mix, rgb, hash, clamp } = P.u;
  let fontCache = null, fontAt = 0; const FONT = () => { const now = performance.now(); if (!fontCache || now - fontAt > 3000) { fontCache = getComputedStyle(document.body).fontFamily; fontAt = now; } return fontCache; };
  const tri = (day, n, tw, d) => day < .5 ? mix(n, tw, day * 2) : mix(tw, d, day * 2 - 1);

   
  const parts = {};
  window.RAIL_SCENERY_PART = (id, o) => {
    const idx = {}; for (let i = 0; i < o.abc.length; i++) idx[o.abc[i]] = i;
    const dec = (s, k) => { const a = new Int16Array(s.length / 2); for (let i = 0; i < a.length; i++) a[i] = (idx[s[2 * i]] * 90 + idx[s[2 * i + 1]]) * 4; return a; };
    parts[id] = { step: o.step, n: o.n, L: o.L, E: o.E, land: o.land, flag: o.flag, elev: dec(o.elev), rail: dec(o.rail) };
  };
   
  let LIVE = false; const eraNow = () => LIVE && P.sotoView && P.soto ? P.sotoView.era : 'now', ERAS = {};
  const sotoOf = (id, sc) => { const S = P.soto ? P.soto(id) : null; return S && S.n === sc.n ? S : null; };
   
  function get(route) {
    const sc = base(route), e = eraNow(); if (!sc || e !== '76') return sc;    
    const key = e + route.id; if (ERAS[key]) return ERAS[key];
    const S = sotoOf(route.id, sc); if (!S) return sc;
    const v = Object.create(sc); v.far7 = null; v.gentle = null; v.now = sc; v.land = S.land;
    return ERAS[key] = v;
  }
   
  const X76 = {}, xtra = id => { const X = P.extra ? P.extra(id) : null; if (!X || eraNow() !== '76') return X; return X76[id] || (X76[id] = { n: X.n, urb: () => '', did: () => false, lakes: X.lakes, airports: [] }); };
  function base(route) {
    const id = route.id;
    if (parts[id] === undefined) {
      parts[id] = null;
      const s = document.createElement('script'); s.src = 'data/scenery/' + id + '.js'; s.onerror = () => { parts[id] = false; };
      document.head.appendChild(s);
    }
    return parts[id];
  }

   
  const SNOWLINE = [0, 0, 0, 0, 400, 900, 1500, 9999, 9999, 9999, 1500, 500, 0];
  function season(m) {
    const snow = m === 12 || m <= 3, autumn = m === 10, late = m === 11, spring = m === 4 || m === 5;
    return {
      snow, autumn, late, spring, m, snowline: SNOWLINE[m],
      grass: snow ? [238, 242, 247] : late ? [156, 146, 104] : autumn ? [172, 164, 96] : spring ? [150, 176, 98] : [112, 158, 82],
      paddy: snow ? [236, 241, 247] : m <= 6 ? [142, 176, 168] : m <= 8 ? [106, 168, 78] : m === 9 ? [204, 184, 92] : [170, 150, 106],
      water: snow ? [150, 172, 190] : [104, 146, 178], sea: snow ? [76, 94, 110] : [66, 112, 152],    
    };
  }
   
  const FIELDS = [[150, 178, 96], [196, 186, 104], [120, 160, 84], [168, 140, 100], [88, 134, 72], [176, 194, 120]];
   
  const OCT = [[150, 168, 96], [136, 170, 92], [134, 108, 82], [164, 130, 94], [76, 116, 66], [186, 174, 110]];
  function crop(idx, se) {
    const m = se.m; let c = FIELDS[idx];
    if (m >= 10) c = OCT[idx];    
    else if (idx === 1) c = m <= 6 ? [146, 174, 88] : m === 7 ? [180, 180, 92] : m === 8 ? [214, 184, 86] : m === 9 ? [200, 176, 112] : [150, 126, 92];
    if (m === 4) c = mix(c, [128, 100, 72], .6); else if (m === 5) c = mix(c, [128, 100, 72], .25);
    return c;
  }
  function cropKind(idx, se) {
    const m = se.m; if (m === 4 && idx !== 0) return 'soil';
    if (m >= 10) return idx === 2 || idx === 3 ? 'soil' : idx === 1 ? 'wheat' : idx === 4 ? 'beet' : 'pasture';
    return ['pasture', 'wheat', 'potato', 'soil', 'beet', 'hay'][idx];
  }
  function ground(k, se, i, depth) {
    switch (k) {
      case 'p': return se.paddy;
      case 'f': { const c = crop((hash(i >> 1, depth) * FIELDS.length) | 0, se); return se.snow ? se.grass : se.late ? mix(c, [150, 138, 104], .6) : c; }
      case 'w': return se.snow ? (depth <= 2 ? [226, 232, 241] : [86, 106, 100]) : se.autumn ? [150, 122, 60] : se.late ? [96, 98, 78] : [58, 98, 66];
      case 'g': return se.snow ? se.grass : mix(se.grass, [150, 150, 104], .6);
      case 'b': return se.snow ? [222, 226, 232] : mix(se.grass, [182, 174, 156], .55);    
      case 'r': return se.snow ? [214, 218, 224] : [136, 136, 134];
      case 'l': return se.water;
      case 's': return se.snow ? [230, 232, 232] : [220, 208, 172];
      case 'S': return se.sea;
      case 'G': return se.grass;
      default: return se.snow ? se.grass : [164, 160, 142];
    }
  }

   
   
   
   
  const TILE_T = { grass: 6, wood: 6, snow: 7, sand: 2, paddy: 4, wheat: 3, pasture: 3.2, potato: 4, soil: 3.2, beet: 4, hay: 3.2, bean: 3.2, corn: 4, town: 3 };
  TILE_T.sea = 9;
  const TILE_PERSP = { sea: 1, paddy: 1, potato: 1, soil: 1, beet: 1, bean: 1, corn: 1 };    
  const TILE_S = { grass: 256, wood: 256 };    
const TILE_MIN = { paddy: 30, wood: 22 };
  const TWO_PI = Math.PI * 2;
   
  function wrapDraw(g, w, h, x, y, r, fn) {
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const X = x + ox * w, Y = y + oy * h;
      if (X < -r || X > w + r || Y < -r || Y > h + r) continue;
      fn(X, Y);
    }
  }
  function blades(g, w, h, rnd, n, len, cols, lean, lw, ar) {
    g.lineCap = 'round';
    for (let j = 0; j < n; j++) {
      const x = rnd() * w, y = rnd() * h, L = len[0] + (len[1] - len[0]) * rnd(), ln = (rnd() - .5) * 2 * lean, ci = (rnd() * cols.length) | 0;
      g.strokeStyle = cols[ci]; g.lineWidth = lw * (.7 + .6 * rnd());
      wrapDraw(g, w, h, x, y, L + 4, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + ln * L * .35, Y - L * .6, X + ln * L, Y - L); g.stroke(); });
    }
  }
   
  function fineBlades(g, w, h, rnd, n, len, cols, lean, lw) {
    g.lineCap = 'butt'; g.lineWidth = lw;
    const per = Math.ceil(n / cols.length);
    for (let ci = 0; ci < cols.length; ci++) {
      g.strokeStyle = cols[ci]; g.beginPath();
      for (let j = 0; j < per; j++) {
        const x = rnd() * w, y = rnd() * h, L = len[0] + (len[1] - len[0]) * rnd(), dx = (rnd() - .5) * 2 * lean * L;
        for (let oy = y > h - L ? -1 : 0; oy <= (y < L ? 1 : 0); oy++) for (let ox = (x < L ? 0 : x > w - L ? -1 : 0); ox <= (x < L ? 1 : 0); ox++) { g.moveTo(x + ox * w, y + oy * h); g.lineTo(x + ox * w + dx, y + oy * h - L); }
      }
      g.stroke();
    }
  }
   
  function softBlob(g, w, h, rnd, n, r, col, a) {
    for (let j = 0; j < n; j++) {
      const x = rnd() * w, y = rnd() * h, R = r[0] + (r[1] - r[0]) * rnd(), sq = .45 + .5 * rnd(), c3 = col(rnd());
      for (let oy = y > h - R ? -1 : 0; oy <= (y < R ? 1 : 0); oy++) for (let ox = x > w - R ? -1 : 0; ox <= (x < R ? 1 : 0); ox++) {
        g.save(); g.translate(x + ox * w, y + oy * h); g.scale(1, sq);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, rgb(c3, a)); gr.addColorStop(1, rgb(c3, 0));
        g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
      }
    }
  }
  function blob(g, w, h, rnd, n, rx, ry, col, aMax) {
    for (let j = 0; j < n; j++) {
      const x = rnd() * w, y = rnd() * h, a = rx[0] + (rx[1] - rx[0]) * rnd(), b = a * (ry[0] + (ry[1] - ry[0]) * rnd());
      g.fillStyle = col(rnd()); g.globalAlpha = aMax * (.4 + .6 * rnd());
      wrapDraw(g, w, h, x, y, a + 2, (X, Y) => { g.beginPath(); g.ellipse(X, Y, a, b, 0, 0, TWO_PI); g.fill(); });
    }
    g.globalAlpha = 1;
  }
  const TILE = {
    grass(g, w, h, rnd, E) {
      const { se, lit, T } = E, dry = se.autumn || se.late || se.snow, m = se.m;
      const tones = dry ? [lit([112, 98, 58]), lit([158, 142, 84]), lit([196, 178, 112]), lit([130, 120, 66])] : se.spring ? [lit([70, 116, 52]), lit([112, 158, 70]), lit([162, 198, 100]), lit([92, 138, 62])] : [lit([46, 88, 44]), lit([84, 132, 60]), lit([136, 176, 86]), lit([186, 190, 104])];
       
      softBlob(g, w, h, rnd, 16, [30, 70], v => v < .55 ? tones[0] : tones[2], .085);    
      if (!dry) softBlob(g, w, h, rnd, 5, [16, 34], v => lit([176, 160, 96]), .1);    
      else softBlob(g, w, h, rnd, 5, [16, 34], v => lit([86, 100, 52]), .11);    
      fineBlades(g, w, h, rnd, 2600, [3, 7], [rgb(tones[0], .8), rgb(tones[1], .8), rgb(tones[2], .7), rgb(tones[3], .55)], .5, .9);
      for (let j = 0; j < 11; j++) {    
        const x = rnd() * w, y = rnd() * h, ns = 4 + (rnd() * 4 | 0), Lh = 9 + 9 * rnd();
        g.lineCap = 'round'; g.lineWidth = .9;
        for (let q = 0; q < ns; q++) { const an = (q / ns - .5) * 1.3 + (rnd() - .5) * .3, L = Lh * (.6 + .4 * rnd()); g.strokeStyle = rgb(tones[1 + (q % 3)], .85);
          wrapDraw(g, w, h, x, y, L + 4, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.sin(an) * L * .3, Y - L * .6, X + Math.sin(an) * L, Y - Math.cos(an) * L); g.stroke(); }); }
      }
      if (!dry && m >= 5 && m <= 6) {    
        for (let j = 0; j < 16; j++) { const x = rnd() * w, y = rnd() * h, r = 1.5 + 1.6 * rnd(), yel = j % 3 !== 0;
          g.fillStyle = yel ? rgb(lit([244, 204, 40], .6)) : rgb(lit([250, 248, 240], .6));
          wrapDraw(g, w, h, x, y, r, (X, Y) => { g.beginPath(); g.arc(X, Y, r, 0, TWO_PI); g.fill(); if (yel) { g.fillStyle = rgb(lit([255, 232, 110], .6), .8); g.beginPath(); g.arc(X - r * .3, Y - r * .3, r * .45, 0, TWO_PI); g.fill(); g.fillStyle = rgb(lit([244, 204, 40], .6)); } }); }
      } else if (!dry && m >= 7 && m <= 8) {    
        blades(g, w, h, rnd, 36, [10, 18], [rgb(lit([200, 190, 120]), .8)], .25, 1);
        for (let j = 0; j < 12; j++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rgb(lit(j % 2 ? [248, 246, 238] : [190, 150, 210], .5), .9); wrapDraw(g, w, h, x, y, 3, (X, Y) => { g.beginPath(); g.arc(X, Y, 1.5, 0, TWO_PI); g.fill(); }); }
      } else if (se.autumn) {    
        for (let j = 0; j < 14; j++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rgb(lit(j % 2 ? [196, 110, 44] : [214, 168, 56], .3), .8); wrapDraw(g, w, h, x, y, 4, (X, Y) => { g.beginPath(); g.ellipse(X, Y, 2.6, 1.4, rnd() * 3, 0, TWO_PI); g.fill(); }); }
      }
    },
    wood(g, w, h, rnd, E) {    
      const { se, lit } = E;
      if (se.snow) {
        blob(g, w, h, rnd, 4, [26, 46], [.1, .2], v => rgb(lit([120, 150, 214], 1)), .1);
        blob(g, w, h, rnd, 4, [22, 40], [.08, .16], v => rgb(lit([252, 253, 255], 1)), .18);
        blades(g, w, h, rnd, 7, [6, 12], [rgb(lit([78, 104, 70]), .6), rgb(lit([62, 84, 62]), .6)], .35, 1.1);    
        for (let j = 0; j < 4; j++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rgb(lit([90, 78, 72]), .45); wrapDraw(g, w, h, x, y, 3, (X, Y) => g.fillRect(X, Y, 2 + 5 * rnd(), 1)); }    
        return;
      }
      const auto = se.autumn || se.late, sasa = auto ? [lit([76, 100, 52]), lit([110, 124, 62]), lit([150, 130, 70])] : [lit([36, 78, 46]), lit([62, 116, 60]), lit([110, 160, 78])];
       
      softBlob(g, w, h, rnd, 18, [26, 60], v => v < .6 ? lit([20, 38, 26]) : sasa[2], .1);
      fineBlades(g, w, h, rnd, 2400, [3, 8], [rgb(sasa[0], .85), rgb(sasa[1], .8), rgb(sasa[2], .6)], .6, 1);
      for (let j = 0; j < 12; j++) {
        const x = rnd() * w, y = rnd() * h, ns = 4 + (rnd() * 4 | 0), Lh = 10 + 10 * rnd(); g.lineCap = 'round'; g.lineWidth = 1.2;
        for (let q = 0; q < ns; q++) { const an = (q / ns - .5) * 1.6 + (rnd() - .5) * .3, L = Lh * (.6 + .4 * rnd()); g.strokeStyle = rgb(sasa[1 + (q & 1)], .85);
          wrapDraw(g, w, h, x, y, L + 4, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.sin(an) * L * .3, Y - L * .6, X + Math.sin(an) * L, Y - Math.cos(an) * L); g.stroke(); }); }
      }
      for (let j = 0; j < 0; j++) {    
        const x = rnd() * w, y = rnd() * h, L = 30 + 28 * rnd(), th = 4 + 3 * rnd(), an = (rnd() - .5) * .3;
        wrapDraw(g, w, h, x, y, L, (X, Y) => { g.save(); g.translate(X, Y); g.rotate(an); g.fillStyle = rgb(lit([70, 52, 40])); g.fillRect(0, -th, L, th * 1.4); g.fillStyle = rgb(lit([86, 118, 60]), .65); g.fillRect(L * .1, -th, L * .6, th * .45); g.fillStyle = rgb(lit([184, 150, 104], .4)); g.beginPath(); g.ellipse(L, -th * .3, th * .45, th * .7, 0, 0, TWO_PI); g.fill(); g.restore(); });
      }
      softBlob(g, w, h, rnd, 6, [12, 34], v => lit([250, 238, 150], .8), .1);    
    },
    snow(g, w, h, rnd, E) {    
      const { lit, se } = E;
      for (let j = 0; j < 34; j++) {
        const x = rnd() * w, y = rnd() * h, a = 14 + 30 * rnd(), b = 1.6 + 2.6 * rnd(), an = (rnd() - .5) * .12;
        wrapDraw(g, w, h, x, y, a + 4, (X, Y) => {
          g.save(); g.translate(X, Y); g.rotate(an);
          g.fillStyle = rgb(lit([110, 140, 206], 1), .26); g.beginPath(); g.ellipse(a * .12, b * .9, a, b, 0, 0, TWO_PI); g.fill();
          g.fillStyle = rgb(lit([255, 255, 255], 1), .5); g.beginPath(); g.ellipse(-a * .06, -b * .35, a * .9, b * .75, 0, 0, TWO_PI); g.fill(); g.restore();
        });
      }
      g.fillStyle = rgb(lit([255, 255, 255], 1), .8); for (let j = 0; j < 40; j++) g.fillRect(rnd() * w, rnd() * h, 1, 1);
       
    },
    sand(g, w, h, rnd, E) {
      const { lit } = E;
      blob(g, w, h, rnd, 20, [6, 20], [.3, .6], v => rgb(v < .5 ? lit([164, 148, 112]) : lit([240, 228, 190])), .3);
      for (let j = 0; j < 160; j++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rgb(rnd() < .5 ? lit([130, 116, 90]) : lit([250, 244, 220]), .6); g.fillRect(x, y, 1 + rnd() * 1.4, 1); }
      for (let j = 0; j < 7; j++) { const x = rnd() * w, y = rnd() * h, r = 2 + 3 * rnd(); g.fillStyle = rgb(lit([112, 108, 100]), .8); wrapDraw(g, w, h, x, y, r, (X, Y) => { g.beginPath(); g.ellipse(X, Y, r, r * .6, 0, 0, TWO_PI); g.fill(); }); }
    },
    paddy(g, w, h, rnd, E) {    
      const { se, lit } = E, m = se.m, sp = 16;
      if (m <= 6) {    
        g.fillStyle = rgb(lit([246, 250, 255], .6), .25); for (let j = 0; j < 14; j++) g.fillRect(rnd() * w, rnd() * h, 10 + 30 * rnd(), 2);
        for (let r = 0; r < 8; r++) { const sh = (rnd() - .5) * 8, wob = rnd() * 6; for (let q = 0; q < 8; q++) { if (rnd() < .07) continue; const x = q * sp + 4 + sh + (rnd() - .5) * 8, y = r * sp + 6 + 1.6 * Math.sin(q * .9 + wob) + (rnd() - .5) * 4, s = .7 + .6 * rnd();    
          g.fillStyle = rgb(lit([64, 120, 56]), .9); g.beginPath(); g.ellipse(x, y, 3.2 * s, 1.8 * s, 0, 0, TWO_PI); g.fill();
          g.strokeStyle = rgb(lit(rnd() < .5 ? [100, 156, 80] : [84, 140, 70]), .9); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3 * s, y - 6.5 * s); g.moveTo(x, y); g.lineTo(x + 3 * s, y - 6 * s); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 2, y - 7.5 * s); g.stroke();
          g.fillStyle = rgb(lit([60, 80, 100], .5), .3); g.fillRect(x - 2, y + 2, 5 * s, 1); } }    
        return;
      }
      if (m <= 8) {    
        for (let r = 0; r < 8; r++) { g.fillStyle = rgb(lit([34, 78, 36]), .35); g.fillRect(0, r * sp + 11, w, 4);
          for (let q = 0; q < 26; q++) { const x = rnd() * w, y = r * sp + 8 + rnd() * 6; g.strokeStyle = rgb(rnd() < .5 ? lit([86, 152, 62]) : lit([128, 188, 84]), .9); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + (rnd() - .5) * 6, y, x + (rnd() - .3) * 9, y - 7); g.stroke(); } }
        return;
      }
      if (m === 9) {    
        for (let r = 0; r < 8; r++) { g.fillStyle = rgb(lit([120, 100, 48]), .3); g.fillRect(0, r * sp + 11, w, 4);
          for (let q = 0; q < 24; q++) { const x = rnd() * w, y = r * sp + 7 + rnd() * 6; g.strokeStyle = rgb(rnd() < .5 ? lit([212, 178, 62]) : lit([236, 206, 98]), .9); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y + 7); g.quadraticCurveTo(x + 1, y - 5, x + 7, y - 4); g.stroke(); g.strokeStyle = rgb(lit([150, 150, 70]), .7); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 7); g.lineTo(x - 1, y); g.stroke(); } }
        return;
      }
      for (let j = 0; j < 220; j++) { const x = rnd() * w, y = rnd() * h; g.strokeStyle = rgb(rnd() < .5 ? lit([150, 122, 74]) : lit([192, 168, 108]), .9); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 3, y - 3 - 4 * rnd()); g.stroke(); }    
      for (let r = 0; r < 8; r++) { g.fillStyle = rgb(lit([86, 66, 44]), .25); g.fillRect(0, r * sp + 12, w, 2); }
    },
    wheat(g, w, h, rnd, E) {    
      const { se, lit } = E, m = se.m, young = m <= 6 || m >= 10;
      const c1 = young ? [lit([96, 150, 62]), lit([138, 184, 82])] : m === 7 ? [lit([172, 168, 74]), lit([208, 190, 92])] : m === 8 ? [lit([210, 168, 62]), lit([236, 202, 98])] : [lit([186, 160, 98]), lit([212, 188, 124])];
      blob(g, w, h, rnd, 10, [20, 40], [.1, .22], v => rgb(v < .5 ? lit([40, 60, 30]) : c1[1]), .22);
      blades(g, w, h, rnd, 520, [9, 18], [rgb(c1[0], .8), rgb(c1[1], .8)], .35, 1.1);
      if (!young) for (let j = 0; j < 150; j++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rgb(rnd() < .5 ? c1[1] : lit([238, 218, 130]), .9); wrapDraw(g, w, h, x, y, 4, (X, Y) => { g.beginPath(); g.ellipse(X, Y - 2, .9, 3, .25, 0, TWO_PI); g.fill(); }); }
      g.fillStyle = rgb(lit([255, 250, 220]), .12); for (let j = 0; j < 5; j++) { const y = rnd() * h; g.fillRect(0, y, w, 2 + 3 * rnd()); }    
    },
    pasture(g, w, h, rnd, E) {    
      const { se, lit } = E, dry = se.late || se.autumn || se.m <= 4;
      const c1 = dry ? [lit([142, 130, 76]), lit([186, 168, 98])] : [lit([84, 138, 62]), lit([150, 190, 90])];
      for (let j = 0; j < 5; j++) { const y = rnd() * h; g.fillStyle = rgb(j & 1 ? c1[1] : lit([40, 76, 40]), .14); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y - 5, w * .7, y + 5, w, y); g.lineTo(w, y + 14); g.bezierCurveTo(w * .7, y + 19, w * .3, y + 9, 0, y + 14); g.fill(); }
      blades(g, w, h, rnd, 600, [4, 9], [rgb(c1[0], .7), rgb(c1[1], .7)], .5, 1.2);
      if (!dry && se.m >= 6) for (let j = 0; j < 3; j++) { const y = 12 + rnd() * (h - 24); g.strokeStyle = rgb(lit([176, 188, 96]), .7); g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 3, w * .6, y - 3, w, y); g.stroke(); g.strokeStyle = rgb(lit([120, 150, 70]), .7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y + 3); g.bezierCurveTo(w * .3, y + 6, w * .6, y, w, y + 3); g.stroke(); }    
    },
    potato(g, w, h, rnd, E) {    
      const { se, lit } = E, m = se.m, sp = 21;
      for (let r = 0; r < 6; r++) {
        const y = r * sp + 4;
        g.fillStyle = rgb(lit([52, 38, 26]), m <= 5 || m >= 10 ? .55 : .34); g.fillRect(0, y + 12, w, 8);    
        if (m >= 5 && m <= 9) for (let q = 0; q < 34; q++) { const x = rnd() * w, yy = y + 2 + rnd() * 10; g.fillStyle = rgb(rnd() < .5 ? lit([64, 112, 52]) : lit([108, 156, 70]), .95); g.beginPath(); g.ellipse(x, yy, 4 + 3 * rnd(), 3 + 2 * rnd(), rnd() * 2, 0, TWO_PI); g.fill(); }
        if (m === 7) for (let q = 0; q < 16; q++) { g.fillStyle = rgb(lit(q % 3 ? [248, 246, 250] : [226, 196, 232], .6)); g.beginPath(); g.arc(rnd() * w, y + 1 + rnd() * 8, 1.6, 0, TWO_PI); g.fill(); }
        if (m >= 9) for (let q = 0; q < 30; q++) { g.fillStyle = rgb(lit([140, 118, 70]), .85); g.fillRect(rnd() * w, y + 2 + rnd() * 10, 4, 1.4); }    
      }
    },
    soil(g, w, h, rnd, E) {    
      const { lit } = E;
      blob(g, w, h, rnd, 8, [30, 60], [.15, .3], v => rgb(v < .5 ? lit([44, 32, 26]) : lit([104, 78, 58])), .3);    
      for (let r = 0, y = 6; r < 6; r++, y += 14 + 12 * rnd()) { g.fillStyle = rgb(lit([30, 22, 18]), .28); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y - 2 - 2 * rnd(), w * .7, y + 2 + 2 * rnd(), w, y); g.lineTo(w, y + 3); g.lineTo(0, y + 3); g.fill(); g.fillStyle = rgb(lit([150, 118, 88], .3), .3); g.fillRect(0, y + 3, w, 1); }    
      for (let j = 0; j < 95; j++) { const x = rnd() * w, y = rnd() * h, r = 1.2 + 7 * rnd() * rnd() * rnd(), l = rnd() < .45, an = (rnd() - .5) * .7; g.fillStyle = rgb(l ? lit([126 + 20 * rnd(), 96, 70]) : lit([54 + 12 * rnd(), 40, 32]), .88); wrapDraw(g, w, h, x, y, r * 1.4, (X, Y) => { g.beginPath(); g.ellipse(X, Y, r * (1 + .5 * rnd()), r * .55, an, 0, TWO_PI); g.fill(); if (l && r > 2) { g.fillStyle = rgb(lit([170, 136, 100], .3), .5); g.beginPath(); g.ellipse(X - r * .2, Y - r * .22, r * .5, r * .2, an, 0, TWO_PI); g.fill(); g.fillStyle = rgb(lit([126, 96, 70])); } }); }    
    },
    beet(g, w, h, rnd, E) {    
      const { lit } = E, sp = 21;
      for (let r = 0; r < 6; r++) {
        const y = r * sp + 4; g.fillStyle = rgb(lit([50, 36, 26]), .45); g.fillRect(0, y + 12, w, 8);
        for (let q = 0; q < 14; q++) { const x = rnd() * w, yy = y + 4 + rnd() * 6, a = 6 + 3 * rnd(); g.fillStyle = rgb(rnd() < .5 ? lit([40, 100, 52]) : lit([66, 132, 62]), .97);
          wrapDraw(g, w, h, x, yy, a + 2, (X, Y) => { g.beginPath(); g.ellipse(X, Y, a, a * .62, (rnd() - .5) * .8, 0, TWO_PI); g.fill(); g.fillStyle = rgb(lit([176, 214, 130], .8), .55); g.beginPath(); g.ellipse(X - a * .25, Y - a * .22, a * .45, a * .2, -.3, 0, TWO_PI); g.fill(); g.strokeStyle = rgb(lit([156, 96, 84]), .7); g.lineWidth = .8; g.beginPath(); g.moveTo(X - a * .7, Y); g.lineTo(X + a * .7, Y); g.stroke(); }); }
      }
    },
    bean(g, w, h, rnd, E) {    
      const { lit } = E, sp = 16;
      for (let r = 0; r < 8; r++) { const y = r * sp + 4; g.fillStyle = rgb(lit([60, 44, 30]), .4); g.fillRect(0, y + 9, w, 5);
        for (let q = 0; q < 24; q++) { const x = rnd() * w, yy = y + 2 + rnd() * 6; g.fillStyle = rgb(rnd() < .5 ? lit([80, 130, 62]) : lit([116, 164, 76]), .95); g.beginPath(); g.ellipse(x, yy, 3.2, 2.4, rnd() * 2, 0, TWO_PI); g.fill(); } }
    },
    corn(g, w, h, rnd, E) {    
      const { lit } = E, sp = 21;
      for (let r = 0; r < 6; r++) { const y = r * sp + 10; g.fillStyle = rgb(lit([34, 40, 24]), .4); g.fillRect(0, y + 6, w, 5);
        for (let q = 0; q < 7; q++) { const x = q * 19 + (r & 1) * 8 + rnd() * 3; for (let l = 0; l < 6; l++) { const an = l * 1.05 + rnd(); g.strokeStyle = rgb(rnd() < .5 ? lit([58, 112, 46]) : lit([100, 152, 62]), .95); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(an) * 6, y + Math.sin(an) * 3 - 5, x + Math.cos(an) * 12, y + Math.sin(an) * 5 - 3); g.stroke(); } } }
    },
  };
  TILE.mtn = (g, w, h, rnd, E) => {    
    const { se, lit } = E;
    const dk = se.snow ? lit([40, 62, 74], 1) : se.autumn ? lit([96, 70, 40]) : se.late ? lit([74, 66, 60]) : lit([20, 48, 36]), lt = se.snow ? lit([250, 252, 255], 1) : se.autumn ? lit([226, 150, 60]) : se.late ? lit([170, 156, 138]) : lit([120, 160, 84]);
    for (let j = 0; j < 150; j++) { const x = rnd() * w, y = rnd() * h, r = se.late ? 1 + 1.8 * rnd() : 3 + 6 * rnd(), c1 = rnd() < .55 ? dk : lt;    
       g.fillStyle = rgb(c1, .2 + .22 * rnd());
      wrapDraw(g, w, h, x, y, r * 1.6, (X, Y) => { g.beginPath(); g.ellipse(X, Y, r, r * 1.35, 0, 0, TWO_PI); g.fill(); }); }
    g.lineCap = 'round';
    for (let j = 0; j < 16; j++) { const x = rnd() * w, y0 = rnd() * h * .5, L = 30 + 60 * rnd(), lean = (rnd() - .5) * 14, dark = j % 3 !== 0; g.strokeStyle = rgb(dark ? dk : lt, dark ? .34 : .26); g.lineWidth = 1.4 + 2.4 * rnd();
      wrapDraw(g, w, h, x, y0, L + 10, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + lean, Y + L * .5, X + lean * .4, Y + L); g.stroke(); }); }
  };
  TILE.sea = (g, w, h, rnd, E) => {    
    const { se, lit } = E, lt = se.snow ? lit([244, 248, 252], 1) : lit([226, 240, 252], .6), dk = se.snow ? lit([48, 60, 78], 1) : lit([12, 34, 62]);
    g.lineCap = 'round';
    for (let j = 0; j < 46; j++) {
      const x = rnd() * w, y = rnd() * h, L = 14 + 40 * rnd() * rnd() + 8, up = rnd() < .5, a = (up ? .26 : .2) * (.5 + .5 * rnd()) * (se.snow ? .7 : 1);
      g.strokeStyle = rgb(up ? lt : dk, a); g.lineWidth = 2 + 4 * rnd();
      wrapDraw(g, w, h, x, y, L + 6, (X, Y) => { g.beginPath(); g.moveTo(X - L / 2, Y + 1); g.quadraticCurveTo(X, Y - 3 - 4 * rnd(), X + L / 2, Y + (rnd() - .5) * 3); g.stroke(); });
    }
    g.fillStyle = rgb(lt, .5); for (let j = 0; j < 30; j++) g.fillRect(rnd() * w, rnd() * h, 1 + 3 * rnd(), 1);
  };
  TILE.hay = TILE.pasture;
  const patOf = new WeakMap();
  function tilePat(c, E, kind, variant) {
    const cv = P.bake('gt-' + kind, variant, TILE_S[kind] || 128, 1, E.lightKey, (g, w, h, rnd) => TILE[kind](g, w, h, rnd, E));
    if (!cv) return null;
    let m = patOf.get(c); if (!m) patOf.set(c, m = new WeakMap());
    let p = m.get(cv); if (!p) { p = c.createPattern(cv, 'repeat'); if (!p || !p.setTransform) return null; m.set(cv, p); }
    return p;
  }

  

  

  

  const HPAL = [[188, 192, 198], [158, 170, 186], [204, 198, 184], [142, 152, 168], [176, 188, 198], [214, 212, 206], [124, 136, 154]];
  const DWALL = [[214, 208, 196], [190, 184, 172], [170, 176, 184], [226, 222, 214], [196, 170, 150], [160, 168, 150]], DROOF = [[88, 92, 100], [120, 86, 72], [70, 84, 110], [96, 110, 92], [140, 130, 120], [150, 70, 58]];
  const FWALL = [[196, 198, 200], [168, 176, 184], [210, 200, 186], [184, 190, 176]];
  function urbanWall(c, kd, i, k, xa, xb, y1, y2, ya, yb, s, km, col, E) {
    const { lit, air, se, night, day, sx } = E, snow = se.snow, dir = xb >= xa ? 1 : -1, cellW = Math.abs(xb - xa);
    const yAt = t => y1 + (y2 - y1) * (t / (cellW || 1)), XX = t => xa + dir * t, bot0 = Math.max(y1, ya) + 2, bot1 = Math.max(y2, yb) + 2;
    const glow = Math.min(1, night * 1.15), sunSide = sx > 0 ? 1 : -1;
    if (kd === 'V') return;
    if (kd === 'K') {    
      c.fillStyle = rgb(air(snow ? lit([128, 120, 112], .6) : lit(mix(col, [40, 84, 50], .55)), km));
      c.beginPath(); c.moveTo(xa - .6 * dir, bot0);
      let t = 0, j = 0;
      while (t < cellW) {
        const w = Math.max(3, s * (6 + 6 * hash(i * 31 + j, k + 2000))), h = s * (7 + 7 * hash(i * 31 + j, k + 2010)), t1 = Math.min(cellW, t + w), tm = (t + t1) / 2, ym = yAt(tm) - h;
        c.lineTo(XX(t), yAt(t) - h * .35); c.quadraticCurveTo(XX(t), ym, XX(tm), ym); c.quadraticCurveTo(XX(t1), ym, XX(t1), yAt(t1) - h * .35); t = t1; j++;
      }
      c.lineTo(xb + .6 * dir, bot1); c.closePath(); c.fill(); return;
    }
    if (kd === 'H') {    
      c.fillStyle = rgb(air(lit(snow ? [172, 176, 186] : [150, 148, 146], snow ? 1 : 0), km));    
      c.beginPath(); c.moveTo(xa - .6 * dir, bot0);
      { const n = Math.max(2, Math.round(cellW / Math.max(3, s * 6))); for (let j = 0; j <= n; j++) { const u = j / n; c.lineTo(xa + (xb - xa) * u, y1 + (y2 - y1) * u - s * (8 + 7 * hash(i * 31 + j, k + 2090))); } }
      c.lineTo(xb + .6 * dir, bot1); c.closePath(); c.fill();
      let t = hash(i, k + 2100) * s * 3, j = 0;
      while (t < cellW && j < 8) {
        const hh = hash(i * 31 + j, k + 2110), wm = 13 + 20 * hash(i * 31 + j, k + 2120), hm = 20 + 40 * Math.pow(hh, 2.2), t1 = Math.min(cellW, t + s * wm), gap = s * (.6 + 5 * hash(i * 31 + j, k + 2130));
        const xL = XX(t), xR = XX(t1), bx = Math.min(xL, xR), bw = Math.abs(xR - xL);
        if (bw < 1) { t = t1 + gap; j++; continue; }
        const base = yAt((t + t1) / 2) + 2, top = base - s * hm, pc = HPAL[(hash(i * 31 + j, k + 2140) * HPAL.length) | 0], body = air(lit(pc), km);
        c.fillStyle = rgb(body); c.fillRect(bx, top, bw, base - top);
        if (bw >= 4) { c.fillStyle = rgb(mix(body, [18, 30, 56], .28), .5); c.fillRect(sunSide > 0 ? bx : bx + bw * .7, top, bw * .3, base - top); }    
        c.fillStyle = rgb(air(lit([214, 216, 220], snow ? 1 : .3), km), .9); c.fillRect(bx - .4, top - Math.max(.8, s * .9), bw + .8, Math.max(.8, s * .9));    
        if (bw >= 5) { const ew = bw * (.2 + .2 * hash(i * 31 + j, k + 2150)), eh = s * (2 + 2.4 * hash(i * 31 + j, k + 2160)); c.fillStyle = rgb(mix(body, [60, 66, 78], .5)); c.fillRect(bx + (bw - ew) * hash(i * 31 + j, k + 2170), top - s * .9 - eh, ew, eh); }    
        if (hm >= 40 && bw >= 4) { c.strokeStyle = rgb(mix(body, [50, 54, 64], .5)); c.lineWidth = 1; c.beginPath(); const ax = bx + bw * .5; c.moveTo(ax, top - s * .9); c.lineTo(ax, top - s * 9); c.stroke(); }
        if (s * 3.4 >= 2 && bw >= 6) {    
          const ncol = Math.max(2, Math.min(8, Math.floor(bw / (s * 3.2)))), pw = bw / ncol, wh = Math.max(1, s * 1.7), pitch = s * 3.4;
          if (night < .7) {
            c.strokeStyle = rgb(air(lit([72, 98, 130]), km), .5 * (1 - night * .6)); c.lineWidth = Math.max(1, pw * .5); c.setLineDash([wh, pitch - wh]); c.beginPath();
            for (let q = 0; q < ncol; q++) { const x = bx + pw * (q + .5); c.moveTo(x, base - s * 1.6); c.lineTo(x, top + s * 1.2); }
            c.stroke();
          }
          if (night > .25) {
            c.strokeStyle = `rgba(255,214,150,${(.5 + .4 * hash(i * 31 + j, k + 2180)) * glow})`; c.lineWidth = Math.max(1, pw * .5); c.setLineDash([wh, pitch * 3 - wh]); c.beginPath();
            for (let q = 0; q < ncol; q++) { const x = bx + pw * (q + .5), ph = Math.floor(hash(i * 31 + j + q * 7, k + 2190) * 3) * pitch; c.moveTo(x, base - s * 1.6 - ph); c.lineTo(x, top + s * 1.2); }
            c.stroke();
          }
          c.setLineDash([]);
        } else if (night > .3 && s * wm >= 3) {    
          c.fillStyle = `rgba(255,214,150,${.75 * glow})`; for (let q = 0; q < 4; q++) if (hash(i * 31 + j + q * 5, k + 2200) < .6) c.fillRect(bx + bw * hash(i * 31 + j + q, k + 2210), top + (base - top) * (.1 + .8 * hash(i * 31 + j + q * 3, k + 2220)), 1.2, 1.2);
        }
        if (hm >= 42 && night > .2) { c.fillStyle = `rgba(255,56,48,${.95 * glow})`; c.fillRect(bx + bw * .5 - 1, top - s * 9 - 1.2, 2.4, 2.4); c.fillStyle = `rgba(255,56,48,${.2 * glow})`; c.fillRect(bx + bw * .5 - 3, top - s * 9 - 3, 6, 6); }    
        t = t1 + gap; j++;
      }
      return;
    }
    if (kd === 'D') {    
      for (let row = 0; row < 2; row++) {
        const lift = row ? 0 : s * 1.6;
        if (row === 0) { c.fillStyle = rgb(air(lit(snow ? [186, 190, 200] : [150, 140, 132], snow ? 1 : 0), km)); c.beginPath(); c.moveTo(xa - .6 * dir, bot0); c.lineTo(xa, y1 - s * 6.5 - lift); c.lineTo(xb, y2 - s * 6.5 - lift); c.lineTo(xb + .6 * dir, bot1); c.closePath(); c.fill(); }
        let t = hash(i, k + 2300 + row) * s * 3, j = 0;
        while (t < cellW && j < 9) {
          const r = hash(i * 31 + j + row * 77, k + 2310), apt = r < .16, wm = apt ? 11 + 4 * hash(i * 31 + j + row * 77, k + 2320) : 6.5 + 4.5 * hash(i * 31 + j + row * 77, k + 2330), hm = apt ? 12 + 4 * hash(i * 31 + j + row * 77, k + 2340) : 5.8 + 2 * hash(i * 31 + j + row * 77, k + 2350);
          const t1 = Math.min(cellW, t + s * wm), gap = s * (.3 + 1.6 * hash(i * 31 + j + row * 77, k + 2360)), xL = XX(t), xR = XX(t1), bx = Math.min(xL, xR), bw = Math.abs(xR - xL);
          if (bw < .8) { t = t1 + gap; j++; continue; }
          const base = yAt((t + t1) / 2) + 2 - lift, top = base - s * hm, gab = !apt && hash(i * 31 + j + row * 77, k + 2370) < .6, rh = gab ? bw * .26 : s * .7;
          const wc = air(lit(DWALL[(hash(i * 31 + j + row * 77, k + 2380) * DWALL.length) | 0]), km), rc2 = snow ? air(lit([238, 242, 248], 1), km) : air(lit(DROOF[(hash(i * 31 + j + row * 77, k + 2390) * DROOF.length) | 0]), km);
          c.fillStyle = rgb(row ? wc : mix(wc, air(lit([150, 156, 170]), km), .25)); c.fillRect(bx, top, bw, base - top);
          if (bw >= 3) { c.fillStyle = rgb(mix(wc, [18, 30, 56], .3), .45); c.fillRect(sunSide > 0 ? bx : bx + bw * .72, top, bw * .28, base - top); }
          c.fillStyle = rgb(rc2); c.beginPath();
          if (gab) { c.moveTo(bx - bw * .05, top); c.lineTo(bx + bw * .5, top - rh); c.lineTo(bx + bw * 1.05, top); } else { c.moveTo(bx - bw * .03, top); c.lineTo(bx, top - rh); c.lineTo(bx + bw, top - rh); c.lineTo(bx + bw * 1.03, top); }
          c.closePath(); c.fill();
          if (s * wm >= 6 && night < .5) { c.fillStyle = rgb(mix(wc, [40, 54, 76], .55), .7); const nf = apt ? 4 : 2, wh2 = (base - top) / (apt ? 5 : 3.6); for (let q = 0; q < nf; q++) { c.fillRect(bx + bw * .16, top + wh2 * (.5 + q * 1.05), bw * .2, wh2 * .5); c.fillRect(bx + bw * .56, top + wh2 * (.5 + q * 1.05), bw * .2, wh2 * .5); if (!apt && q > 0) break; } }
          t = t1 + gap; j++;
        }
      }
      return;
    }
    if (kd === 'F') {    
      c.fillStyle = rgb(air(lit(snow ? [176, 180, 190] : [136, 132, 126], snow ? 1 : 0), km)); c.beginPath(); c.moveTo(xa - .6 * dir, bot0); c.lineTo(xa, y1 - s * 3); c.lineTo(xb, y2 - s * 3); c.lineTo(xb + .6 * dir, bot1); c.closePath(); c.fill();
      let t = hash(i, k + 2400) * s * 4, j = 0;
      while (t < cellW && j < 3) {
        const wm = 26 + 24 * hash(i * 31 + j, k + 2410), hm = 8 + 5 * hash(i * 31 + j, k + 2420), t1 = Math.min(cellW, t + s * wm), gap = s * (2 + 10 * hash(i * 31 + j, k + 2430)), xL = XX(t), xR = XX(t1), bx = Math.min(xL, xR), bw = Math.abs(xR - xL);
        if (bw < 1.5) { t = t1 + gap; j++; continue; }
        const base = yAt((t + t1) / 2) + 2, top = base - s * hm, wc = air(lit(FWALL[(hash(i * 31 + j, k + 2440) * FWALL.length) | 0]), km), roof = snow ? air(lit([232, 238, 246], 1), km) : air(lit([140, 150, 160]), km), saw = hash(i * 31 + j, k + 2450) < .4;
        c.fillStyle = rgb(wc); c.fillRect(bx, top, bw, base - top);
        c.fillStyle = rgb(mix(wc, [18, 30, 56], .3), .4); c.fillRect(bx, top + (base - top) * .38, bw, (base - top) * .12);    
        c.fillStyle = rgb(roof); c.beginPath();
        if (saw && bw >= 8) { const nt = Math.max(2, Math.min(5, Math.round(bw / (s * 8)))); c.moveTo(bx, top); for (let q = 0; q < nt; q++) { c.lineTo(bx + bw * (q + .15) / nt, top - s * 2.6); c.lineTo(bx + bw * (q + 1) / nt, top); } c.closePath(); }
        else { c.moveTo(bx - 1, top); c.lineTo(bx + bw * .15, top - s * 1.4); c.lineTo(bx + bw * .85, top - s * 1.4); c.lineTo(bx + bw + 1, top); c.closePath(); }
        c.fill();
        if (night > .3) { c.fillStyle = `rgba(255,236,190,${.7 * glow})`; for (let q = 0; q < 5; q++) if (hash(i * 31 + j + q, k + 2460) < .6) c.fillRect(bx + bw * (q + .5) / 5, top + (base - top) * .42, 1.4, 1.4); }
        if (j === 0 && ((i % 7) + 7) % 7 === ((hash(Math.floor(i / 7), k + 2471) * 7) | 0) && hash(Math.floor(i / 7), k + 2470) < .6) {    
          const cw = Math.max(1.4, s * 2.4), ch = s * (26 + 14 * hash(i * 31 + j, k + 2480)), cx = bx + bw * (.2 + .6 * hash(i * 31 + j, k + 2490));
          c.fillStyle = rgb(air(lit([214, 210, 204]), km)); c.fillRect(cx - cw / 2, top - ch, cw, ch);
          c.fillStyle = rgb(air(lit([196, 70, 56]), km)); c.fillRect(cx - cw / 2, top - ch, cw, ch * .12); c.fillRect(cx - cw / 2, top - ch * .72, cw, ch * .12);
          if (snow || se.late) { c.fillStyle = rgb(air(lit([244, 246, 250], 1), km), .28); c.beginPath(); c.ellipse(cx + dir * cw * 1.5, top - ch - s * 4, s * 4.5, s * 3, 0, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(cx + dir * cw * 4.5, top - ch - s * 7, s * 7, s * 4, 0, 0, 6.3); c.fill(); }
          if (night > .3) { c.fillStyle = `rgba(255,56,48,${.95 * glow})`; c.fillRect(cx - 1, top - ch - 1.5, 2.2, 2.2); }
        }
        if (hash(i * 31 + j, k + 2500) < .4 && bw > 6) {    
          const tw = s * 9, th2 = s * 12, tx = bx + bw + tw * .2 * dir, tb = base;
          c.fillStyle = rgb(air(lit([200, 206, 212]), km)); c.fillRect(Math.min(tx, tx + dir * tw), tb - th2, tw, th2);
          c.fillStyle = rgb(mix(air(lit([200, 206, 212]), km), [18, 30, 56], .3), .4); c.fillRect(sunSide > 0 ? Math.min(tx, tx + dir * tw) : Math.min(tx, tx + dir * tw) + tw * .7, tb - th2, tw * .3, th2);
          c.fillStyle = rgb(air(lit([214, 218, 224], snow ? 1 : .4), km)); c.beginPath(); c.ellipse(Math.min(tx, tx + dir * tw) + tw / 2, tb - th2, tw / 2, tw * .13, 0, 0, 6.3); c.fill();
        }
        t = t1 + gap; j++;
      }
    }
  }
   
  function urbanAirport(c, ap, G) {
    const { f, lit, air, se, night, sx, SK, step, dA } = G, snow = se.snow, i0 = ap.km / step, glow = Math.min(1, night * 1.15), sunSide = sx > 0 ? 1 : -1;
    const XX = (off, d) => G.px(i0 + off / step, d), Yg = d => G.gy(Math.round(i0), d), s = f / (dA * 1000), base = Yg(dA);
    const quad = (o0, o1, d0, d1, col, a) => { c.fillStyle = rgb(col, a); c.beginPath(); c.moveTo(XX(o0, d1), Yg(d1)); c.lineTo(XX(o1, d1), Yg(d1)); c.lineTo(XX(o1, d0), Yg(d0)); c.lineTo(XX(o0, d0), Yg(d0)); c.closePath(); c.fill(); };
    const dR = dA * 2.1;
    quad(-1.4, 1.4, dR * .97, dR * 1.03, air(lit(snow ? [196, 202, 214] : [86, 88, 94], snow ? 1 : 0), dR));    
    { c.fillStyle = rgb(air(lit([246, 246, 240], 1), dR), .8); const yR = Yg(dR), hR = Math.max(1, f * .8 / (dR * 1000)); for (let o = -1.3; o < 1.3; o += .12) c.fillRect(Math.min(XX(o, dR), XX(o + .06, dR)), yR - hR * .5, Math.abs(XX(o + .06, dR) - XX(o, dR)), hR); }
    quad(-.95, .7, dA * .8, dA * 1.3, air(lit(snow ? [214, 220, 230] : [136, 138, 142], snow ? 1 : 0), dA), .95);    
     
    for (const [o0, o1, hh] of [[-.62, -.47, 13], [-.9, -.78, 11]]) {
      const x0 = XX(o0, dA), x1 = XX(o1, dA), xm = (x0 + x1) / 2, wc = air(lit([184, 190, 198]), dA);
      c.fillStyle = rgb(wc); c.beginPath(); c.moveTo(x0, base); c.lineTo(x0, base - s * hh * .6); c.quadraticCurveTo(xm, base - s * hh * 1.5, x1, base - s * hh * .6); c.lineTo(x1, base); c.closePath(); c.fill();
      c.fillStyle = rgb(mix(wc, [18, 30, 56], .3), .5); c.fillRect(Math.min(x0, x1) + Math.abs(x1 - x0) * (sunSide > 0 ? 0 : .7), base - s * hh * .6, Math.abs(x1 - x0) * .3, s * hh * .6);
      c.fillStyle = rgb(mix(wc, [30, 40, 56], .55)); c.fillRect(Math.min(x0, x1) + Math.abs(x1 - x0) * .15, base - s * hh * .5, Math.abs(x1 - x0) * .7, s * hh * .5);    
    }
     
    { const x0 = XX(-.22, dA), x1 = XX(.3, dA), bx = Math.min(x0, x1), bw = Math.abs(x1 - x0), wc = air(lit([218, 220, 224]), dA), top = base - s * 15;
      c.fillStyle = rgb(wc); c.fillRect(bx, top, bw, base - top);
      c.fillStyle = rgb(air(mix(lit([70, 102, 136]), SK.bot, .35), dA)); c.fillRect(bx, base - s * 9.5, bw, s * 6);
      c.fillStyle = rgb(air(lit(snow ? [240, 244, 250] : [232, 232, 230], snow ? 1 : .3), dA)); c.fillRect(bx - s * 1.5, top - s * 1.4, bw + s * 3, s * 2);
      if (s * 6 >= 3) { c.strokeStyle = rgb(wc, .8); c.lineWidth = 1; c.beginPath(); for (let x = bx + s * 6; x < bx + bw; x += s * 6) { c.moveTo(x, base - s * 9.5); c.lineTo(x, base - s * 3.5); } c.stroke(); }
      if (night > .25) { c.fillStyle = `rgba(255,222,170,${.85 * glow})`; c.fillRect(bx, base - s * 9.5, bw, s * 6); }
      c.fillStyle = rgb(air(lit([160, 164, 170]), dA)); for (let q = 0; q < 3; q++) { const bx2 = XX(-.12 + .12 * q, dA); c.fillRect(bx2 - s * 1.2, base - s * 6.5, s * 2.4, s * 3.2); }    
      { const h0 = XX(-.07, dA), h1 = XX(.09, dA), hx = Math.min(h0, h1), hw = Math.abs(h1 - h0), hTop = base - s * 24;    
        c.fillStyle = rgb(air(lit([226, 228, 232]), dA)); c.fillRect(hx, hTop, hw, base - hTop);
        c.fillStyle = rgb(air(mix(lit([74, 106, 140]), SK.bot, .35), dA)); c.fillRect(hx + hw * .08, hTop + s * 3, hw * .84, s * 15);
        c.fillStyle = rgb(air(lit(snow ? [240, 244, 250] : [214, 214, 212], snow ? 1 : .3), dA)); c.fillRect(hx - s, hTop - s * 1.2, hw + s * 2, s * 1.8);
        if (night > .25) { c.fillStyle = `rgba(255,222,170,${.9 * glow})`; c.fillRect(hx + hw * .08, hTop + s * 3, hw * .84, s * 15); }
      }
    }
     
    { const cx = XX(.36, dA), sw = Math.max(1.6, s * 5), hT = s * 46, wc = air(lit([214, 214, 212]), dA);
      c.fillStyle = rgb(wc); c.fillRect(cx - sw / 2, base - hT, sw, hT);
      c.fillStyle = rgb(mix(wc, [18, 30, 56], .3), .4); c.fillRect(sunSide > 0 ? cx - sw / 2 : cx + sw * .2, base - hT, sw * .3, hT);
      const cw = sw * 2.4, chh = s * 6; c.fillStyle = rgb(air(lit([188, 190, 192]), dA)); c.beginPath(); c.moveTo(cx - sw / 2, base - hT); c.lineTo(cx - cw / 2, base - hT - chh * .35); c.lineTo(cx + cw / 2, base - hT - chh * .35); c.lineTo(cx + sw / 2, base - hT); c.closePath(); c.fill();
      c.fillStyle = rgb(air(night > .3 ? [255, 222, 160] : mix(lit([60, 100, 130]), SK.bot, .3), dA)); c.fillRect(cx - cw / 2, base - hT - chh * 1.2, cw, chh * .85);
      c.fillStyle = rgb(wc); c.fillRect(cx - cw * .58, base - hT - chh * 1.35, cw * 1.16, chh * .15);
      c.strokeStyle = rgb(mix(wc, [60, 64, 70], .5)); c.lineWidth = 1; c.beginPath(); c.moveTo(cx, base - hT - chh * 1.35); c.lineTo(cx, base - hT - chh * 2.6); c.stroke();
      if (night > .2) { c.fillStyle = `rgba(255,56,48,${.95 * glow})`; c.fillRect(cx - 1.2, base - hT - chh * 2.6 - 1, 2.4, 2.4); }
    }
     
    if (night > .25) {
      const yR = Yg(dR), hR = f * 30 / (dR * 1000);
      for (let o = -1.35; o < 1.36; o += .05) {
        c.fillStyle = `rgba(255,252,240,${.9 * glow})`; c.fillRect(XX(o, dR), yR - hR - .5, 1.6, 1.6); c.fillRect(XX(o, dR), yR + hR - .5, 1.6, 1.6);
        if (((o * 20 + 40) | 0) % 2 === 0) c.fillRect(XX(o, dR), yR - .5, 1.4, 1.4);
      }
      const yT = Yg(dA * 1.3);
      for (let o = -.9; o < .7; o += .07) { c.fillStyle = `rgba(90,150,255,${.9 * glow})`; c.fillRect(XX(o, dA * 1.3), yT - .5, 1.6, 1.6); }
    }
  }
  const warm = { k: '', d: 0, now: 0, on: false, t0: 0, t1: -1e9, tj: -1e9, ok: 0 };
  let bakeMissed = 0, bakeTick = 0;
  const LAYERS = new Map(), LM = 40;
  function layerGet(name, W, H, hz) {
    let L = LAYERS.get(name);
    if (!L || L.W !== W || L.H !== H) { const cv = document.createElement('canvas'); cv.width = W + 2 * LM; cv.height = hz + 4; L = { cv, g: cv.getContext('2d'), W, H, key: '', ok: false, y0: 0, y1: 0, pos: 0, eye: 0 }; LAYERS.set(name, L); }
    return L;
  }
  

  const horizons = {};
  window.RAIL_HORIZON = (id, o) => {
    const idx = {}; for (let i = 0; i < o.abc.length; i++) idx[o.abc[i]] = i;
    const T = o.abc.split('').map((_, v) => Math.tan(16 * (v / 89) * (v / 89) * Math.PI / 180)), a = new Float32Array(o.a.length), xy = o.xy.slice();
    for (let i = 0; i < a.length; i++) a[i] = T[idx[o.a[i]]];
    for (let i = 2; i < xy.length; i++) xy[i] += xy[i - 2];
    const la0 = xy[1] / 1e4 * Math.PI / 180, X = [], Y = []; for (let i = 0; i < o.n; i++) { X.push(xy[2 * i] / 1e4 * 111.32 * Math.cos(la0)); Y.push(xy[2 * i + 1] / 1e4 * 111.32); }
    horizons[id] = { s: o.s, n: o.n, km: o.km, a, X, Y, cos: Math.cos(la0) };
  };
  function getHorizon(id) {
    if (horizons[id] === undefined) { horizons[id] = null; const s = document.createElement('script'); s.src = 'data/horizon/' + id + '.js'; s.onerror = () => { horizons[id] = false; }; document.head.appendChild(s); }
    return horizons[id];
  }
  const HZ_KM = [9, 18, 38];
   
  function hzHere(h, d) { const at = i => i >= h.n - 1 ? h.km : i * h.s; let a = Math.min(h.n - 1, Math.max(0, Math.floor(d / h.s))); const b = Math.min(h.n - 1, a + 1), w = at(b) - at(a), q = w > 0 ? clamp((d - at(a)) / w, 0, 1) : 0; return { a, b, q, x: h.X[a] + (h.X[b] - h.X[a]) * q, y: h.Y[a] + (h.Y[b] - h.Y[a]) * q }; }
  function skyline(h, H0, band, az) {
    const R = HZ_KM[band], wx = H0.x + Math.sin(az) * R, wy = H0.y + Math.cos(az) * R; let v = 0;
    for (const [i, w] of [[H0.a, 1 - H0.q], [H0.b, H0.q]]) {
      if (w <= 0) continue;
      const dx = wx - h.X[i], dy = wy - h.Y[i], u = ((Math.atan2(dx, dy) * 90 / Math.PI) + 180) % 180, k = Math.floor(u), g = u - k, o = (i * 3 + band) * 180;
      v += w * (h.a[o + k] * (1 - g) + h.a[o + (k + 1) % 180] * g) * Math.hypot(dx, dy) / R;
    }
    return v;
  }
  

  const CUT_MAX = 6;    
  const nI = (sc, i) => clamp(i, 0, sc.n - 1);
  const forestAt = (sc, i, side) => { const l = k => sc.land[nI(sc, i) * 14 + side * 7 + k]; return l(0) !== 'w' ? 0 : l(1) === 'w' ? 2 : 1; };
  const townAt = (sc, i, side, XD) => {
    let b = 0, n = 0; for (let a = -4; a <= 4; a += 2) for (let k = 0; k < 3; k++) { n++; const l = sc.land[nI(sc, i + a) * 14 + side * 7 + k]; if (l === 'b') b++; else if (l === 'r') b += .5; }
    return Math.min(.92, .1 + .6 * b / n + (XD && XD.did(nI(sc, i)) ? .24 : 0));
  };
  const cutAt = (sc, i) => { i = nI(sc, i); const f = sc.flag[i]; if (f === 't' || f === 'b' || f === 'v') return 0; const D = sc.elev[i * 17] - sc.rail[i]; return D < 4 ? 0 : Math.min(2.8, 1 + (D - 4) * .16 + 1.1 * hash(i >> 2, 1420)); };    
   
  function withView(fn, view) { const a = LIVE, v = P.sotoView; LIVE = true; if (view) P.sotoView = Object.assign({ era: 'now', data: false }, view); try { return fn(); } finally { LIVE = a; P.sotoView = v; } }
  function draw(c, W, H, t, o) { return o.view ? withView(() => drawAll(c, W, H, t, o), o.view) : drawAll(c, W, H, t, o); }
  function drawAll(c0, W, H, t, o) {
    let c = c0;    
     
     
    if (!(W >= 8 && H >= 8)) return;    
     
    const ms0 = P.bakeStats ? P.bakeStats().misses : 0, short = ms0 - bakeMissed; bakeMissed = ms0;
     
    let fogA = 0;
    if (!o.still && P.bakeForget && !P.noFog) {    
      const tn = performance.now(), sk = o.month + '|' + t.r.id + eraNow() + '|' + o.win, jump = warm.k !== sk || Math.abs(t.d - warm.d) > .4 || Math.abs((o.now || 0) - warm.now) > 25 * 60e3;
      const again = jump && warm.k === sk && tn - warm.tj < 1500; if (jump) warm.tj = tn;    
       
      const bk0 = o.month + '|' + t.r.id + '|' + o.win, turn = warm.b === bk0 && warm.e !== eraNow() && Math.abs(t.d - warm.d) < .4; warm.b = bk0; warm.e = eraNow();
      if (jump) { warm.pic = null; if (turn && c0.canvas && c0.canvas.width) { const v = warm.cv || (warm.cv = document.createElement('canvas')); v.width = c0.canvas.width; v.height = c0.canvas.height; v.getContext('2d').drawImage(c0.canvas, 0, 0); warm.pic = v; } }
      if (again && !warm.pic) { warm.on = false; warm.t1 = -1e9; } else if (jump) { if (warm.k.split('|')[0] !== String(o.month) || Math.abs((o.now || 0) - warm.now) > 25 * 60e3) P.bakeForget(); if (P.groveTick) P.groveTick(true); warm.on = true; warm.t0 = tn; warm.ok = 0; warm.k = sk; }
      warm.d = t.d; warm.now = o.now || 0; if (P.groveTick) P.groveTick(false);
      if (warm.on) { warm.ok = short === 0 && tn - warm.t0 > 60 && get(t.r) ? warm.ok + 1 : 0; if (warm.ok >= 3 || tn - warm.t0 > 4000) { warm.on = false; warm.t1 = tn; } }
      P.warming = warm.on;    
      fogA = warm.on ? 1 : clamp(1 - (tn - warm.t1) / 700, 0, 1);
    }
    if (P.bakeFrame) P.bakeFrame(o.still ? 4000 : warm.on ? 45 : short > 10 ? 16 : short > 3 ? 7 : (bakeTick++ & 1) ? 0 : -1);    
    const L = P.light(o), sc = get(t.r), day = L.day, night = 1 - day, se = season(o.month), U = P.u;
    const hz = Math.round(H * .6);    
    if (!sc) { P.sky(c, W, H, hz, L, { f: W, se, lite: true, now: o.now }); if (sc === false || t.r.kind === 'subway') tunnel(c, W, H, t, 1, o, day); else { c.fillStyle = 'rgba(128,128,128,.25)'; c.fillRect(0, hz, W, H - hz); } return; }

     
    const moonA = L.moon && L.moon.alt > 0 ? clamp(L.moon.frac, 0, 1) * (.6 + .4 * Math.min(1, L.moon.alt * 3)) : 0;
    const nTint = mix([24, 37, 66], [38, 57, 100], moonA);    
     
    const wx = L.wx || { type: 0, veil: 0, shade: 0 }, warmA = L.sun ? (1 - wx.veil) * L.low * day * (.5 + .3 * clamp(-Math.cos(L.sun.da) + .4, 0, 1)) : 0;
    const dayCol = col => { let r = col[0], g = col[1], b = col[2]; if (wx.veil) { const m = (r + g + b) / 3 * .97; const v = .16 * wx.veil; r += (m - r) * v; g += (m - g) * v; b += (m + 6 - b) * v; } if (warmA > .01) { r += (Math.min(255, r * 1.1 + 8) - r) * warmA; g += (g * .93 - g) * warmA; b += (b * .68 - b) * warmA; } return [r, g, b]; };
    const lit = (col, keep = 0) => tri(day, mix(col, nTint, .7 - keep * .2 - moonA * (.05 + .1 * keep)), mix(col, [84, 70, 122], .46), dayCol(col));
    const side = (o.win === 0) !== (t.dir === 1) ? 0 : 1;           
    const fwd = (o.win === 0 ? 1 : -1) * (t.dir ? -1 : 1);             
    const pos = clamp(t.d / sc.step, 0, sc.n - 1.001), i0 = Math.floor(pos), fr = pos - i0;
    const f = (W / 2) / Math.tan(33 * Math.PI / 180);                 
    const eye = sc.rail[i0] * (1 - fr) + sc.rail[i0 + 1] * fr + 3;    
    const ci = i => clamp(i, 0, sc.n - 1);
     
    const far7 = sc.far7 || (sc.far7 = new Array(sc.n * 14));
    const land = (i, k) => {
      const a = ci(i), q = a * 14 + side * 7 + k; if (k < 4) return sc.land[q];
      let v = far7[q]; if (v) return v; v = sc.land[q];
      if (v !== 'S' && v !== 'l') { const m = {}, r = k === 4 ? 2 : k === 5 ? 4 : 7; let best = 0; for (let d = -r; d <= r; d++) { const l = sc.land[ci(a + d) * 14 + side * 7 + k]; if (l === 'S' || l === 'l') continue; m[l] = (m[l] || 0) + 1 + (d === 0 ? .5 : 0); } for (const l in m) if (m[l] > best) { best = m[l]; v = l; } }
      return far7[q] = v;
    };
     
    let XD = xtra(t.r.id); if (XD && XD.n < sc.n - 2) XD = null;
    const urbAt = XD ? (i, k) => XD.urb(ci(i), side, k) : null;
     
    const urbCap = i => { const m = XD.hc || (XD.hc = new Map()), q = Math.round(i / 5) * 5, key = q * 2 + side; let v = m.get(key); if (v === undefined) { let n = 0; for (let a = -15; a <= 15; a++) for (let k = 0; k < 7; k++) if (XD.urb(ci(q + a), side, k) === 'H') n++; v = n <= 3 ? 6 : n <= 6 ? 10 : n <= 12 ? 14 : 99; m.set(key, v); } return v; };
    const elevE = (i, j) => sc.elev[ci(i) * 17 + 1 + side * 8 + j];
     
    const es = sc.es || (sc.es = {}), elevFar = (i, j) => { const a = ci(i), q = (a * 8 + j) * 2 + side; let v = es[q]; if (v !== undefined) return v; const r = j === 3 ? 3 : j === 4 ? 7 : 9; let t = 0, w = 0; for (let d = -r; d <= r; d++) { const u = r + 1 - Math.abs(d); t += u * elevE(a + d, j); w += u; } v = t / w; if (elevE(a, j) <= 0) v = Math.min(v, elevE(a, j)); return es[q] = v; };
    

    const gc_ = sc.gentle || (sc.gentle = {}), GE = [0, .087, .212, .424, .85, 2];
    const gentle = (i, km) => {
      const a = ci(i), q = a * 2 + side; let G = gc_[q];
      if (!G) { G = gc_[q] = [Math.min(sc.elev[a * 17], sc.rail[a] + 1)]; for (let k = 0; k < 5; k++) { const l = sc.land[a * 14 + side * 7 + k]; G.push(G[k] + (k === 4 ? 1 : l === 'p' || l === 'l' || l === 'S' ? .008 : l === 'b' ? .055 : l === 'f' ? .07 : l === 'w' ? [.1, .12, .2, .45][k] : [.07, .11, .15, .2][k]) * (GE[k + 1] - GE[k]) * 1000); } }
      let k = 0; while (k < 4 && km > GE[k + 1]) k++; return G[k] + (G[k + 1] - G[k]) * (km - GE[k]) / (GE[k + 1] - GE[k]);
    };
    const elevAt = (i, km) => {                                       
      const E = sc.E; let a = 0, za = sc.elev[ci(i) * 17], j = 0;
      for (; j < E.length; j++) { const zb = j >= 3 && j <= 5 ? elevFar(i, j) : elevE(i, j); if (km <= E[j]) return Math.min(za + (zb - za) * (km - a) / (E[j] - a), km < 2 ? gentle(i, km) : 1e9); a = E[j]; za = zb; }
      return za;
    };
    const px = (i, km) => W / 2 + fwd * f * (i - pos) * sc.step / km;    
    const py = (z, km, ve = 1) => hz - f * (z - eye) * ve / (km * 1000);   
    const haze = km => 1 - Math.exp(-km / (11 - 5 * night));
    const SK = P.sky(c, W, H, hz, L, { f, se, lite: !!o.lite, now: o.now, still: !!o.still });    
    const airCol = SK.air;
    const air = (col, km) => mix(col, airCol, haze(km) * .92);

     
     
    const sx = !L.sun ? -.45 : U.sunX(L);
    const bk = L.sun && L.sun.alt > -.12 ? clamp(1 - Math.abs(L.sun.da) / 1.0, 0, 1) * clamp(1 - Math.max(0, L.sun.alt) / .5, 0, 1) : 0;
    const now = o.now || 0;
     
    const seaDeep = mix(lit(se.sea), [10, 24, 44], .16 * day), hzc = mix(SK.bot, lit(se.sea), .36);
    const wc = d => { const u = clamp(Math.log(d / .012) / Math.log(7.5 / .012), 0, 1), cw = mix(seaDeep, hzc, Math.pow(u, .6)); return se.snow || o.lite ? cw : mix(cw, [48, 128, 116], Math.pow(1 - u, 1.6) * .34 * day); };    
    const dayN = Math.floor((o.now || 0) / 864e5), calm = hash(dayN, 17) < .4 || (L.low > .2 && hash(dayN, 18) < .8);    
    const iceCol = lit([222, 231, 241], 1);
    const lakeCol = (zt) => mix(lit(se.water), mix(SK.bot, SK.top, zt), .48);
     
    let gl = null;
    if (L.sun && L.sun.alt > 0 && L.sun.inView) gl = { x: W / 2 + f * Math.tan(L.sun.da), col: mix([255, 250, 235], [255, 170, 90], L.low), a: .95 };
    else if (L.moon && L.moon.alt > 0 && L.moon.inView && night > .4) gl = { x: W / 2 + f * Math.tan(L.moon.da), col: [214, 226, 255], a: .3 + .6 * clamp(L.moon.frac, 0, 1) };

     
    const farSea = elevE(i0, 7) <= 0 && elevE(i0, 6) <= 0 && land(i0, 6) === 'S';
    c.fillStyle = rgb(farSea ? hzc : air(lit(ground('w', se, 0, 0)), 30)); c.fillRect(0, hz, W, H - hz);

     
    const lightKey = o.month + '.' + Math.round(day * 8) + '.' + Math.round(U.sunX(L) * 2) + '.' + Math.round(L.low * 3) + '.' + (L.moon && L.moon.alt > 0 && L.moon.frac > .3 ? 1 : 0) + '.' + (wx.veil > .1 ? 'v' + Math.round(wx.veil * 3) + '.' : '') + (warmA > .05 ? Math.round(warmA * 4) : 0);
    const env = { f, se, lit, air, night, day, L, W, H, hz, lite: !!o.lite, lightKey, now: o.now, lat: o.lat, lon: o.lon };    
    if (P.birds && !o.lite) P.birds(c, env);    
     
     
     
     
    const shadeA = o.lite ? 0 : wx.shade * clamp((day - .5) * 2, 0, 1) * (1 - L.low * .7) * (se.snow ? .6 : .72);    
    const veOf = z => 1 + .5 * clamp((z - 300) / 700, 0, 1);
    const useLayers = !o.lite && !o.still, q50 = v => Math.round(v * 50), qc = a => (a[0] / 3 | 0) + ',' + (a[1] / 3 | 0) + ',' + (a[2] / 3 | 0);
    const farKey = useLayers ? [t.r.id, eraNow(), side, fwd, W, H, hz, Math.round(f), se.m, lightKey, q50(day), q50(L.low), q50(bk), q50(sx), q50(moonA), qc(SK.air), qc(SK.bot), calm ? 1 : 0, XD ? 1 : 0, wx.n, Math.round(wx.shade * 12)].join('|') : '';
     
    const HZD = t.r.kind === 'subway' ? null : getHorizon(t.r.id), H0 = HZD && HZD.n > 1 ? hzHere(HZD, t.d) : null;
    let wa = 0;
    if (H0) {
      let hd = o.heading != null ? o.heading * Math.PI / 180 : Math.atan2(HZD.X[H0.b] - HZD.X[H0.a === H0.b ? H0.a - 1 : H0.a], HZD.Y[H0.b] - HZD.Y[H0.a === H0.b ? H0.a - 1 : H0.a]) + (t.dir ? Math.PI : 0);
      wa = hd + (o.win === 0 ? -1 : 1) * Math.PI / 2;
    }
    const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
    for (const [j, hzv] of [[7, .5], [6, .34], [5, .2]]) {
      const km = sc.E[j];
      let ML = null, bakeMiss0 = 0;
      if (useLayers) {
        ML = layerGet('m' + j, W, H, hz);
        const rot = H0 ? turn(wa - (ML.wa || 0)) * f : 0, sh = -fwd * f * (pos - ML.pos) * sc.step / (H0 ? HZ_KM[j - 5] : km) - rot;    
        if (ML.ok && ML.key === farKey && ML.hz === !!H0 && Math.abs(sh) <= (Math.abs(rot) > 1 ? 5 : 2) && Math.abs(eye - ML.eye) * f / (km * 1000) <= .35) {    
          if (ML.y1 > ML.y0) c0.drawImage(ML.cv, 0, ML.y0, ML.cv.width, ML.y1 - ML.y0, Math.round(sh) - LM, ML.y0, ML.cv.width, ML.y1 - ML.y0);
          continue;
        }
        ML.g.setTransform(1, 0, 0, 1, 0, 0); ML.g.clearRect(0, 0, ML.cv.width, ML.cv.height); ML.g.setTransform(1, 0, 0, 1, LM, 0);
        c = ML.g; bakeMiss0 = P.bakeStats ? P.bakeStats().misses : 0; ML.y0 = 0; ML.y1 = 0;
      }
      const XL = ML ? LM : 0, half = Math.ceil(km * (.68 + XL / f) / sc.step) + 2, st = Math.max(1, Math.round(km / 4)), X0 = -XL, WL = W + 2 * XL;    
      mtnBody: {
      c.beginPath(); let any = false, first = true, top = hz;
      const xs = [], ys = [], is = [], need = !o.lite || (se.snowline < 3000 && !se.snow), jx = [], jy = [], js = [];
      let lx = 0, ly = 0, li = 0;
       
       
      const jag = (x1, y1) => {
         
        const dx = x1 - lx, n = o.lite ? 1 : Math.min(j === 7 ? 12 : 8, Math.max(1, Math.round(Math.abs(dx) / (j === 7 ? 4 : 6))));
        if (n > 1 && !(ly >= hz && y1 >= hz)) {
          const amp = Math.min(H * .013, (j === 7 ? .075 : j === 6 ? .06 : .05) * (hz - Math.min(ly, y1))) + .6;    
          for (let q = 1; q < n; q++) {
            const u = q / n, nz = (hash(li * 16 + q, j + 60) - .5) * 2 + .5 * (hash(li * 32 + q * 2 + 1, j + 61) - .5) * 2 + .35 * (hash(li * 64 + q * 3 + 2, j + 62) - .5) * 2;
            const yy = Math.min(ly + (y1 - ly) * u + nz * amp * Math.sin(Math.PI * u) ** .5, hz + 1), xx = lx + dx * u;
            c.lineTo(xx, yy); jx.push(xx); jy.push(yy); js.push(li * 16 + q); if (yy < top) top = yy;
          }
        }
        c.lineTo(x1, y1); jx.push(x1); jy.push(y1); js.push(li * 16 + 15); lx = x1; ly = y1;
      };
       
      const aHalf = Math.atan((W / 2 + XL + 12) / f), dA = 1.5 * Math.PI / 180, iA = H0 ? Math.floor((wa - aHalf) / dA) : Math.floor((i0 - half) / st) * st, iB = H0 ? Math.ceil((wa + aHalf) / dA) : i0 + half + st;
      for (let i = iA; i <= iB; i += H0 ? 1 : st) {
        let x, y, z;
        if (H0) { const tn = skyline(HZD, H0, j - 5, i * dA); z = tn > 0 ? eye + tn * HZ_KM[j - 5] * 1000 : 0; x = W / 2 + f * Math.tan(clamp(i * dA - wa, -1.4, 1.4)); y = Math.min(tn > 0 ? hz - f * tn * veOf(z) : hz + 1, hz + 1); }
        else { z = elevE(i, j); x = px(i, km); y = Math.min(z > 0 ? py(z, km, veOf(z)) : hz + 1, hz + 1); }
        if (z > 0) any = true;
        if (first) { c.moveTo(x, hz + 2); c.lineTo(x, y); jx.push(x); jy.push(y); js.push(li * 16 + 15); lx = x; ly = y; li = i; first = false; } else { jag(x, y); }
        li = i; if (need) { xs.push(x); ys.push(y); is.push(i); } if (y < top) top = y;
      }
      if (!any) break mtnBody;
      if (ML) { ML.y0 = Math.max(0, Math.floor(top - 6)); ML.y1 = Math.min(ML.cv.height, hz + 4); }    
      c.lineTo(lx, hz + 2); c.closePath();
      const base = se.snow ? [206, 214, 226] : se.autumn ? [120, 108, 86] : [70, 98, 92], col = lit(base, se.snow ? 1 : 0);
      const h1 = clamp(hzv + night * .1, 0, .85), h2 = Math.min(.95, h1 + .28 + .3 * L.low + .1 * night);
       
      const farBl = o.lite ? 0 : j === 7 ? .6 : j === 6 ? .5 : .34, colB = farBl ? mix(col, se.snow ? [186, 202, 232] : lit(j === 7 ? [66, 104, 178] : j === 6 ? [48, 92, 160] : [40, 104, 116]), farBl) : col;    
       
      const hazeT = o.lite ? airCol : mix(airCol, se.snow ? [170, 190, 232] : [112, 146, 206], j === 7 ? .62 : j === 6 ? .48 : .24);
      let rc = mix(colB, hazeT, h1 * (o.lite ? 1 : .6)), fc = mix(colB, hazeT, h2 * (o.lite ? 1 : .72));
      if (bk > 0) { rc = mix(rc, [38, 34, 74], bk * .6 * (1 - h1 * .5)); fc = mix(fc, mix(SK.bot, [255, 196, 140], .5), bk * .55); }    
      else if (L.low > .25 && !o.lite) { const pk = L.low * day * (se.snow ? .22 : .3) * (j === 7 ? .35 : j === 6 ? .6 : 1); rc = mix(rc, [228, 150, 176], pk * (1 - h1 * .4)); fc = mix(fc, [250, 188, 176], pk * .9); }    
      if (o.lite) c.fillStyle = rgb(mix(rc, fc, .5));    
      else { const gr = c.createLinearGradient(0, top - 2, 0, hz + 2); gr.addColorStop(0, rgb(rc)); gr.addColorStop(1, rgb(fc)); c.fillStyle = gr; }
      c.fill();
      const clipped = !o.lite || (se.snowline < 3000 && !se.snow); if (clipped) { c.save(); c.clip(); }
      if (se.snowline < 3000 && !se.snow) {            
        c.beginPath(); c.moveTo(xs[0], -2);
        for (let q = 0; q < xs.length; q++) { const zs = se.snowline + 110 * (hash(is[q], j + 40) - .5); c.lineTo(xs[q], Math.max(-2, py(zs, km, veOf(zs)))); }
        c.lineTo(xs[xs.length - 1], -2); c.closePath();
        if (o.lite) c.fillStyle = rgb(mix(lit([240, 244, 250], 1), airCol, h1 * .75));
        else { const gs = c.createLinearGradient(0, top, 0, Math.max(top + 2, py(se.snowline, km, veOf(se.snowline)))), fr = j - 5; gs.addColorStop(0, rgb(mix(mix(lit([248, 250, 255], 1), airCol, h1 * .7), rc, .1 + .16 * fr))); gs.addColorStop(.6, rgb(mix(mix(lit([214, 224, 244], 1), airCol, h1 * .6), rc, .16 + .2 * fr))); gs.addColorStop(1, rgb(mix(mix(lit([188, 204, 236], 1), airCol, h1 * .6), rc, .3 + .28 * fr)));    
          c.fillStyle = gs; }    
        c.fill();
      }
      if (!o.lite && j !== 7 && xs.length > 1) {    
        const zy = z => py(z, km, veOf(z)), aa = (1 - h1 * .8) * (1 - .4 * bk), rg = (z0, z1, col, a) => { if (a * aa < .02) return; const y0 = Math.max(-2, zy(z1)), y1 = Math.min(hz + 2, zy(z0)); if (y1 <= y0) return; const q = lit(col, se.snow ? 1 : 0), m = Math.max(6, (zy(z0) - zy(z1)) * .42), g0 = y0 - m, g1 = y1 + (z0 > 0 ? m : 0), G = c.createLinearGradient(0, g0, 0, g1), sp = Math.max(1, g1 - g0); G.addColorStop(0, rgb(q, 0)); G.addColorStop(clamp(2 * m / sp, 0, .5), rgb(q, a * aa)); if (z0 > 0) { G.addColorStop(clamp(1 - 2 * m / sp, .5, 1), rgb(q, a * aa)); G.addColorStop(1, rgb(q, 0)); } c.fillStyle = G; c.fillRect(X0, g0, WL, g1 - g0); };    
        if (se.snow) { rg(0, 700, [30, 50, 58], .5); rg(700, 1300, [90, 112, 150], .22); }    
        else if (se.autumn) { rg(0, 350, [58, 82, 52], .3); rg(350, 600, [214, 150, 52], .34); rg(600, 1300, [172, 70, 38], .42); rg(1300, 3000, [128, 112, 100], .4); }    
        else if (se.late) { rg(0, 400, [70, 74, 58], .3); rg(400, 1300, [112, 92, 74], .3); rg(1300, 3000, [126, 116, 108], .38); }
        else { rg(0, 800, [20, 50, 36], .26); rg(800, 1350, [128, 170, 92], .3); rg(1350, 3000, [138, 126, 112], .42); }    
        const tp = j === 5 ? tilePat(c, env, 'mtn', 0) : null;    
        if (tp) { const sc2 = clamp(4.6 / km, .3, .8); tp.setTransform({ a: sc2, b: 0, c: 0, d: sc2, e: px(0, km), f: 0 }); c.globalAlpha = (se.late ? .25 : se.snow ? .42 : .85) * aa; c.fillStyle = tp; c.imageSmoothingEnabled = false; c.fillRect(X0, Math.max(-2, top - 2), WL, hz - Math.max(-2, top - 2) + 2); c.imageSmoothingEnabled = true; c.globalAlpha = 1; }
      }
      if (!o.lite && jx.length > 2) {    
        const dkS = [], ltS = [], ha = 1 - h1 * .55;
        c.lineWidth = j === 7 ? 4 : 3; c.lineCap = 'butt';
        for (let q = 0; q + 1 < jx.length; q++) {
          const dx = jx[q + 1] - jx[q], dy = jy[q + 1] - jy[q], y0 = jy[q]; if (y0 >= hz - 2 || Math.abs(dx) < .5) continue;
          const sl = dy / dx, r = hash(js[q], j + 80);
          if (r < .68) continue;
          const len = (hz - y0) * (.18 + .55 * hash(js[q], j + 81)), lean = (hash(js[q], j + 82) - .5) * len * .25 + (sl > 0 ? -1 : 1) * len * .1;
          ((Math.abs(sx) > .1 ? sl * sx < 0 : r < .7) ? ltS : dkS).push(jx[q], y0 + 1, jx[q] + lean, y0 + 1 + len);
        }
        const stroke = (arr, col, a) => { if (!arr.length || a < .01) return; c.strokeStyle = rgb(col, a); c.beginPath(); for (let q = 0; q < arr.length; q += 4) { c.moveTo(arr[q], arr[q + 1]); c.lineTo(arr[q + 2], arr[q + 3]); } c.stroke(); };
        stroke(dkS, mix(colB, [14, 34, 68], .62), .1 * ha * (1 - .3 * bk));
        stroke(ltS, mix(lit([252, 240, 214], 1), mix(SK.bot, [255, 214, 170], .5), L.low * .6), .07 * ha * day * (1 + L.low) * (1 - bk * .8));
        if (j >= 6) { const yb = hz - (hz - top) * .45, gh = c.createLinearGradient(0, yb, 0, hz); gh.addColorStop(0, rgb(airCol, 0)); gh.addColorStop(1, rgb(airCol, .22)); c.fillStyle = gh; c.fillRect(X0, yb, WL, hz + 2 - yb); }    
      }
      if (Math.abs(sx) > .1 && !o.lite) {    
        const am = (H0 ? .075 : .14) * (1 - h1 * .75);
        for (let pass = 0; pass < 2; pass++) {
          c.beginPath();
          for (let q = 0; q + 1 < xs.length; q++) {
            const dx = xs[q + 1] - xs[q], dy = ys[q + 1] - ys[q], r = dy / Math.max(1, Math.abs(dx));
            if (Math.abs(r) < .03 || (ys[q] >= hz && ys[q + 1] >= hz) || ((r * sx > 0) === (pass === 1))) continue;
            const dh = Math.min((hz - Math.min(ys[q], ys[q + 1])) * (H0 ? .3 + .35 * hash(is[q], j + 90) : .7), H * .3), sh = dx * (H0 ? .9 * (hash(is[q], j + 91) - .3) : .9);
            c.moveTo(xs[q], ys[q]); c.lineTo(xs[q + 1], ys[q + 1]); c.lineTo(xs[q + 1] + sh, ys[q + 1] + dh); c.lineTo(xs[q] + sh, ys[q] + dh); c.closePath();
          }
          c.fillStyle = pass === 0 ? `rgba(255,238,206,${am * (1 + L.low) * day})` : `rgba(26,38,84,${am * 1.25})`; c.fill();
        }
      }
      if (clipped && shadeA > .02 && P.cloudShade && xs.length > 1) for (let q = 0; q < xs.length; q += 1) {    
        const id = is[q]; if (hash(id, 960 + j) > [.1, .13, .16][j - 5] || (q && is[q - 1] === id)) continue; const hh = hz - ys[q]; if (hh < 8) continue;
        P.cloudShade(c, xs[q], ys[q] + hh * (.3 + .45 * hash(id, 963)), f * (.5 + .8 * hash(id, 961)) / Math.max(3, km * .6), Math.min(hh * .5, 6 + hh * .28), shadeA * (1 - h1) * (se.snow ? .35 : .7), se.snow, hash(id, 962) < .5);
      }
      if (clipped) c.restore();
      }    
      if (ML) {    
        c = c0; ML.g.setTransform(1, 0, 0, 1, 0, 0);
        ML.ok = !(P.bakeStats && P.bakeStats().misses !== bakeMiss0); ML.key = farKey; ML.pos = pos; ML.eye = eye; ML.wa = wa; ML.hz = !!H0;
        if (ML.y1 > ML.y0) c0.drawImage(ML.cv, 0, ML.y0, ML.cv.width, ML.y1 - ML.y0, -LM, ML.y0, ML.cv.width, ML.y1 - ML.y0);
      }
    }

     
    const GD = P.guideTowers && !o.lite && H0 && sc.flag[ci(Math.round(pos))] !== 't', towers = GD ? P.guideTowers({ x0: H0.x, y0: H0.y, cos: HZD.cos, eye, wa, half: Math.atan(W / 2 / f) * 1.08, near: nearTan(sc, side, eye, pos, fwd) }).filter(T => eraNow() !== '76' || T.kind === 'tv') : [];    
    const dataOn = LIVE && P.sotoView && P.sotoView.data && !o.lite && t.r.kind !== 'subway';    
    const guideOn = o.names !== false && (!P.guide || P.guide.on) && !dataOn;
    const labels = H0 && P.mapPeaks && W >= 420 && guideOn ? farLabels(t, sc, side, H0, HZD, wa, W, f, eye, XD, !!o.still, towers, night >= .8) : [];
     
    const MD = !o.lite && P.map && t.r.kind !== 'subway' ? P.map(t.r.id) : null, zEdge = (e, d) => (elevAt(Math.floor(e), d) + elevAt(Math.ceil(e), d)) / 2;
    const zAtI = (i, d) => { const a = Math.floor(i + .5) - .5, u = i - a; return zEdge(a, d) * (1 - u) + zEdge(a + 1, d) * u; };
    const GM = MD && eraNow() !== '76' && { M: MD, near: MD.x.filter(x => Math.abs(x[0] - t.d) < .6), side, pos, step: sc.step, px, py, hz, W, H, f, fwd, se, lit, air, night, now: o.now || 0, hour: ((o.now || 0) / 3600e3 + 9) % 24, eye, flag: i => sc.flag[ci(i)], landAt: (i, k) => land(i, k), things: null, zAt: zAtI,
      yAt: (i, d) => { let k = 0; while (k < 6 && d > edge(k)) k++; const dF = edge(k), dN = k ? edge(k - 1) : .012, zF = zAtI(i, dF); let zN = zAtI(i, dN); if (!k) zN = Math.min(zN, eye + (zF - eye) * dN / dF - .3); return py(zF + (zN - zF) * (dF - d) / (dF - dN), d); } };
     
     
    const nearStop = !!(o.stop && Math.abs(o.stop.d - t.d) < .09);    
    const UE = { lit, air, se, night, day, sx };    
     
    let apD = null;
    if (XD && XD.airports.length && !o.lite && sc.flag[ci(Math.round(pos))] !== 't') for (const a of XD.airports) if (a.side === side && a.dist <= 1 && Math.abs(a.km - t.d) < 2.2) { apD = { ap: a, dA: clamp(a.dist + .4, .45, .8) }; break; }
    const things = [], Lk = sc.L, edge = k => k < 0 ? .012 : k >= Lk.length ? 7.5 : Math.sqrt(Lk[k] * Lk[Math.min(Lk.length - 1, k + 1)]) * (k === Lk.length - 1 ? 1.5 : 1);
    let X = 0, Y = 0;
     
     
     
    const rc = (xF, yF, xN, yN) => yF >= H + 2 ? [xF, H + 2] : yN - yF < .5 ? [xN, H + 2] : [xF + (xN - xF) * (H + 2 - yF) / (yN - yF), H + 2];
    

    function cutBank() {
      if (land(i0, 0) === 'S' || land(i0, 1) === 'S') return false;    
      const half = W / 2 * .02 / f / sc.step + 1; let any = 0; for (let i = Math.floor(pos - half); i <= Math.ceil(pos + half); i++) any = Math.max(any, cutAt(sc, i));
      if (!any) return false;
      const D = q => { const a = Math.floor(q), u = q - a, m = u * u * (3 - 2 * u); return cutAt(sc, a) * (1 - m) + cutAt(sc, a + 1) * m; }, D0 = D(pos); if (D0 < .8) return false;
      const dc = .004 + .0011 * D0, ppm = f / (dc * 1000), g0 = se.snow ? lit([232, 238, 246], 1) : lit(U.sunlit(mix(se.grass, [84, 96, 56], .35), L, .5)), step = 7 / ppm;    
      const m0 = pos * sc.step * 1000, x2m = x => m0 + fwd * (x - W / 2) / ppm, pts = [];
      const a0 = Math.min(x2m(-20), x2m(W + 20)), a1 = Math.max(x2m(-20), x2m(W + 20));
      for (let n = Math.floor(a0 / step); n <= Math.ceil(a1 / step); n++) { const m = n * step, h = D(m / 1000 / sc.step) * (.97 + .05 * Math.sin(m / 5.3) + .03 * Math.sin(m / 1.9 + 1)) + .16 * hash(n, 1410); pts.push(W / 2 + fwd * (m - m0) * ppm, hz - (h - 3) * ppm); }
      const path = dy => { c.beginPath(); c.moveTo(pts[0], H + 2); for (let q = 0; q < pts.length; q += 2) c.lineTo(pts[q], pts[q + 1] + dy); c.lineTo(pts[pts.length - 2], H + 2); c.closePath(); };
      const top = hz - (D0 - 3) * ppm;
      path(0); c.fillStyle = rgb(mix(g0, se.snow ? lit([250, 252, 255], 1) : lit([176, 196, 104]), .28)); c.fill();    
      path(7); c.fillStyle = rgb(g0); c.fill();
      const tp = night < .75 ? tilePat(c, env, se.snow ? 'snow' : 'wood', 0) : null;
      if (tp) { const sc1 = .9; tp.setTransform({ a: sc1, b: 0, c: 0, d: sc1 * .8, e: W / 2 - fwd * m0 * ppm % (256 * sc1), f: top }); c.fillStyle = tp; c.imageSmoothingEnabled = false; c.fill(); c.imageSmoothingEnabled = true; }
      for (let b = 0; b < 4; b++) { c.fillStyle = rgb(lit(se.snow ? [120, 146, 196] : [26, 40, 30]), .09); path(12 + (H - top) * (.3 + .17 * b)); c.fill(); }    
      return true;
    }
    

    const depthRows = (kind, i, k, dN, dF, gY) => {
      if (kind === 'w') {
        const thin = k === 0 && forestAt(sc, i, side) === 1, u = i / 4, a = Math.floor(u), q = u - a, sm = q * q * (3 - 2 * q), at = n => hash(n, 1200) * (1 - sm) + hash(n + 1, 1200) * sm;
        const hP = 8.5 + 11 * at(a), dE = .026 + .012 * (hash(i >> 2, 1210));    
        for (const [r, d0, p] of k === 0 ? (thin ? [[0, dE, .6]] : [[0, dE, .84], [1, dE + .026, .92]]) : k === 1 ? [[2, .108, .9], [3, .165, .9]] : [[4, .26, .9], [5, .35, .85]]) for (let j = 0; j < 6; j++) {
          const sd = i * 41 + j * 7 + r; if (hash(sd, 1220) > p) continue;
          const uu = (j + .5 + (hash(sd, 1230) - .5) * .5 + (r % 2) * .5) / 6, dk = clamp(d0 * (1 + (hash(sd, 1240) - .5) * .16), dN, dF * .99), x = px(i - .5 + uu, dk), hw = f * 11 / (dk * 1000);
          if (x < -hw || x > W + hw) continue;
          const fv = MD ? MD.forest(i, side, k) : '', AG = [0, 6.5, 11, 15, 18][+fv[2] || 0], plant = fv[3] === 'P';    
          things.push({ type: 'grove', x, dk, y: gY(clamp(uu, 0, 1), dk), sp: MD ? P.mapSpecies(MD, i, side, k, hash(plant ? i >> 2 : sd, 1290)) : '', h: (AG || hP) * (plant ? .94 + .12 * hash(sd, 1250) : .82 + .34 * hash(sd, 1250)), r1: hash(sd, 1260), r2: hash(sd, 1270), r3: hash(sd, 1280), key: sd, thin });
        }
        return;
      }
      const den = townAt(sc, i, side, XD), nearDen = k >= 2 && land(i, 0) === 'b' && land(i, 1) === 'b' ? townAt(sc, i, side, XD) : 0;
      for (const [r, d0] of [[[0, .034], [1, .064]], [[2, .1], [3, .14], [4, .185]], [[5, .25], [6, .34]], [[7, .5], [8, .7]]][k]) {
        if (k === 0 && nearStop) continue;
        const p = den * (r === 0 ? .92 : 1) * (1 - .6 * nearDen);
        for (let j = 0; j < 8; j++) {
          const sd = i * 37 + j * 5 + r; if (hash(sd, 1300) > p) continue;
          const uu = (j + .5 + (hash(sd, 1310) - .5) * .35) / 8, dk = clamp(d0 * (1 + (hash(sd, 1320) - .5) * .14), dN, dF * .99), x = px(i - .5 + uu, dk); if (x < -f * 9 / (dk * 1000) || x > W + f * 9 / (dk * 1000)) continue;
          const r1 = hash(sd, 1330), r2 = hash(sd, 1340), r3 = hash(sd, 1350);
          if (hash(sd, 1360) < .1) things.push({ type: 'tree', x, dk, y: gY(uu, dk), r1, r2, r3, key: sd });    
          else things.push({ type: 'house', x, dk, y: gY(uu, dk), r1, r2, r3, key: sd });
        }
      }
    };
    const SO = P.soto && !o.lite && t.r.kind !== 'subway' ? sotoOf(t.r.id, sc) : null, pubNow = [];
    const pubAt = (i, k, dN, dF) => { if (!SO || o.lite || eraNow() === '76' || nearStop && k === 0) return null; const a = (i - .5) * sc.step - 1e-6, z = a + sc.step; let r = null; for (const b of SO.b) { if (b[0] < a) continue; if (b[0] >= z) break; if (b[1] === side && Math.max(50, b[2]) >= dN * 1000 && Math.max(50, b[2]) < dF * 1000) (r = r || []).push(b); } return r; };
    const flagHere = sc.flag[ci(Math.round(pos))] || '';
    for (let k = 6; k >= 0; k--) {
      if (k <= 3 && towers.length) for (const T of towers) if (!T.done && (T.d > edge(k) || k === 0)) { T.done = true; P.guideTower(c, T, { f, W, hz, lit, air, night, wa, eye }); }    
       
       
      let CL = null, cbm0 = 0, cy0 = 1e9, cy1 = -1e9;
      if (useLayers && k >= 4) {
        CL = layerGet('k' + k, W, H, H);
        const sh = -fwd * f * (pos - CL.pos) * sc.step / edge(k);
        if (CL.ok && CL.key === farKey && Math.abs(sh) <= 1.5 && Math.abs(eye - CL.eye) * f / (edge(k - 1) * 1000) <= .35 && (!CL.timed || CL.tb === Math.floor(now / 500))) {
          if (CL.y1 > CL.y0) c0.drawImage(CL.cv, 0, CL.y0, CL.cv.width, CL.y1 - CL.y0, Math.round(sh) - LM, CL.y0, CL.cv.width, CL.y1 - CL.y0);
          continue;
        }
        CL.g.setTransform(1, 0, 0, 1, 0, 0); CL.g.clearRect(0, 0, CL.cv.width, CL.cv.height); CL.g.setTransform(1, 0, 0, 1, LM, 0);
        c = CL.g; cbm0 = P.bakeStats ? P.bakeStats().misses : 0; CL.timed = false;
      }
      const XL = CL ? LM : 0;
      const km = Lk[k], dF = edge(k), dN = k === 0 ? .012 : edge(k - 1), half = Math.ceil(dF * (.68 + XL / f) / sc.step) + 1;
      const gnd = shadeA > .02 && k >= 2 && k <= 5 ? new Path2D() : null;    
      const late = [];    
      for (let i = i0 - half; i <= i0 + half; i++) {
        let cls = land(i, k); if (cls === 'r' || (cls === 'o' && k !== 2)) cls = k <= 2 ? 'G' : 'g';    
        if (cls === 'l' && k >= 1) {    
          if (Math.abs(elevAt(i, dF) - elevAt(i, dN)) > 5 + 6 * (dF - dN)) { cls = ''; for (let q = 1; q < 9 && !cls; q++) for (const w of [i - q, i + q]) { const l = land(w, k); if (!cls && l !== 'l' && l !== 'S') cls = l; } cls = cls || 'w'; }
        }
        if (cls === 'p' && k >= 3 && Math.abs(elevAt(i, dF) - elevAt(i, dN)) > 4 + 12 * (dF - dN)) cls = 'g';    
        const iced = cls === 'l' && se.snow && k <= 5 && (o.month === 1 || o.month === 2); if (iced) cls = 'g';    
        const ub = cls === 'b' && urbAt && !o.lite ? urbAt(i, k) : '';    
        const paved = ub === 'H' || ub === 'D' || ub === 'F';
        const xaF = px(i - .5, dF), xbF = px(i + .5, dF), xaN = px(i - .5, dN), xbN = px(i + .5, dN);
        if (Math.max(xaF, xbF, xaN, xbN) < -2 - XL || Math.min(xaF, xbF, xaN, xbN) > W + 2 + XL) continue;
        const water = cls === 'S' || cls === 'l';
        const zz = (ii, d) => { const z = (elevAt(Math.floor(ii), d) + elevAt(Math.ceil(ii), d)) / 2; if (water) return cls === 'S' ? Math.min(z, 0) : Math.min(elevAt(Math.floor(ii), d), elevAt(Math.ceil(ii), d));    
          if (k >= 3 && z > 6) for (let q = 0; q < 4; q++) if (land(Math.floor(ii) - q, k) === 'S' || land(Math.ceil(ii) + q, k) === 'S') return Math.min(z, 6 + 28 * q); return z; };    
        const zaF = zz(i - .5, dF), zbF = zz(i + .5, dF);
        let zaN = zz(i - .5, dN), zbN = zz(i + .5, dN);
         
         
        if (k === 0) { const q = dN / dF; zaN = Math.min(zaN, eye + (zaF - eye) * q - .3); zbN = Math.min(zbN, eye + (zbF - eye) * q - .3); }
        const ya = py(zaF, dF), yb = py(zbF, dF), yaN = py(zaN, dN), ybN = py(zbN, dN);
        if (CL) { cy0 = Math.min(cy0, ya, yb, yaN, ybN) - 3; cy1 = Math.max(cy1, yaN + 3, ybN + 3, hz + 3, water ? py(0, dN) + 3 : 0); if (water) CL.timed = true; }    
        const fidx = cls === 'f' ? (hash(i >> 1, k) * FIELDS.length) | 0 : -1;    
        let col0 = ground(cls, se, i, k);
        if (cls === 'w' && k <= 1 && !se.snow) col0 = mix(ground('G', se, i, k), col0, k ? .6 : .3);    
        if (!'fpwblsS'.includes(cls) && !se.snow && k <= 3) { const h = hash(i >> 1, k + 300); col0 = mix(col0, h < .33 ? [128, 164, 90] : h < .66 ? [176, 150, 104] : [192, 182, 114], .26 + .12 * hash(i, k + 310)); }    
        if (ub && ub !== 'L') {    
          col0 = paved ? (ub === 'F' ? (se.snow ? [204, 208, 214] : [138, 134, 128]) : se.snow ? [200, 204, 212] : [146, 148, 152]) : ub === 'P' ? (se.snow ? [226, 230, 236] : [178, 160, 122]) : ub === 'K' ? (se.snow ? se.grass : mix(se.grass, [90, 140, 70], .25)) : ground('g', se, i, k);
        }
        if (!o.lite && !water && k <= 3) col0 = U.sunlit(col0, L, .6);                     
        if (k >= 5 && !water && cls !== 'w') col0 = mix(col0, se.snow ? [222, 228, 236] : mix(se.grass, [150, 150, 96], .4), k === 5 ? .38 : .55);    
        let col = lit(col0, se.snow && cls !== 'w' && !water ? 1 : 0);
        col = mix(col, lit([60, 70, 60]), .1 * hash(i, k + 200) * (water ? 0 : 1));
        if (!o.lite && !water && L.sun && L.sun.alt > 0 && day > .2 && k >= 1) {    
          const w3 = k >= 5 ? 3 : 0, dz0 = w3 ? (zz(i + .5 + w3, dF) - zz(i - .5 - w3, dF) + zz(i + .5 + w3, dN) - zz(i - .5 - w3, dN)) / (1 + 2 * w3) : zbF - zaF + zbN - zaN, dzs = fwd > 0 ? dz0 : -dz0, fs = clamp(-dzs / 24, -1, 1) * (sx > 0 ? 1 : -1) * Math.min(1, Math.abs(sx) * 2.5) * day;
          { const mm = fs > 0 ? 1 + fs * .1 : 1 + fs * .13; col = [col[0] * mm, col[1] * mm, col[2] * (fs > 0 ? mm : 1 + fs * .09)]; }    
        }
        if (bk > 0 && !water && k <= 4) col = mix(col, [50, 50, 82], bk * .28);    
        if (!o.lite && !water) {
           
          const lowK = L.low * day * (L.sun && L.sun.alt > 0 ? 1 : 0);
          if (lowK > .12 && k <= 5) {
             
            const sm = .5 * hash(i, k + 250) + .25 * hash(i - 1, k + 250) + .25 * hash(i + 1, k + 250), shd = clamp((.5 - sm) * 2.4, 0, 1), wk = Math.min(1, lowK * 1.2) * (1 - bk * .6);
            if (se.snow) col = mix(mix(col, [255, 200, 204], .09 * wk * (1 - shd)), [128, 142, 214], .11 * wk * shd);
            else col = mix(mix(col, [255, 170, 96], .26 * wk * (1 - shd)), [74, 66, 124], .15 * wk * shd);
          }
           
          if (night > .45 && !se.snow) {
             
            const nw2 = clamp((night - .45) / .4, 0, 1), lm = (.3 * col0[0] + .59 * col0[1] + .11 * col0[2]) / 255;
            const v = (.75 + .5 * hash(i, k + 210)) * (cls === 'w' ? .78 : cls === 'b' ? .9 : 1) * (.8 + .4 * hash(i >> 1, k + 205)), e = 1 + (k >= 3 ? .35 : 0);
            const nc = [(15 + 40 * lm) * v * e, (25 + 52 * lm) * v * e, (46 + 68 * lm) * v * e];
            col = mix(col, nc, nw2 * (1 - moonA * .6));
          } else if (night > .45 && se.snow) { const v = .84 + .3 * hash(i, k + 210) - (cls === 'w' ? .06 : 0); col = mix([col[0] * v, col[1] * v, col[2] * v], [60, 82, 150], .08 * night * (1 - moonA)); }
          if (cls === 'b' && night > .4) col = mix(col, se.snow ? [200, 186, 190] : [128, 100, 84], .12 * night);    
        }
        if (cls === 'w' && k <= 2) col = mix(col, lit(se.snow ? [226, 232, 238] : mix(se.grass, [70, 80, 56], .5), se.snow ? 1 : 0), .55);    
         
        const mirror = cls === 'p' && !se.snow && (se.m === 5 || se.m === 6);
        let colF = col, colN = col;
        if (mirror) { colF = mix(col, mix(SK.bot, SK.top, .1), .55); colN = mix(col, mix(SK.bot, SK.top, k === 0 ? .55 : .3), .55); }
        const cf = air(colF, k >= 4 ? km : dF), cn = air(colN, k >= 4 ? km : Math.max(dN, km * .6));
        const moonSnow = se.snow && !!L.moon && L.moon.alt > 0 && L.moon.frac > .3;    
        const pat = (!o.lite || k === 0) && !water && k <= 2 && (k === 0 || Math.abs(xbF - xaF) >= 24);    
        if (cls === 'S') c.fillStyle = rgb(wc(Math.sqrt(dF * dN)));
        else if (cls === 'l') c.fillStyle = rgb(air(lakeCol(.2 + .4 * (k === 0)), k >= 4 ? km : dF));    
        else if (k === 0 && !o.lite && !pat) { const gr = c.createLinearGradient(0, Math.min(ya, yb), 0, Math.max(yaN, ybN, Math.min(ya, yb) + 1)); gr.addColorStop(0, rgb(cf)); gr.addColorStop(1, rgb(cn)); c.fillStyle = gr; } else c.fillStyle = rgb(k <= 3 ? mix(cf, cn, .4) : cf);    
         
         
        const yBa = k === 0 ? H + 2 : water ? yaN + 1 : Math.max(yaN + 1, hz + 1), yBb = k === 0 ? H + 2 : water ? ybN + 1 : Math.max(ybN + 1, hz + 1);
        if (cls === 'S' && !o.lite && k <= 5) {
           
          const nb = k <= 2 ? 3 : k <= 4 ? 2 : 1;
          for (let b = 0; b < nb; b++) {
            const d0 = dF * Math.pow(dN / dF, b / nb), d1 = dF * Math.pow(dN / dF, (b + 1) / nb), y0 = py(0, d0), y1 = py(0, d1) + 1;
            const xl0 = px(i - .5, d0), xr0 = px(i + .5, d0), pl = rc(xl0, y0, px(i - .5, d1), y1), pr = rc(xr0, y0, px(i + .5, d1), y1);
            c.fillStyle = rgb(wc(Math.sqrt(d0 * d1)));
            c.beginPath(); c.moveTo(xl0, y0); c.lineTo(xr0, y0); c.lineTo(pr[0], pr[1]); c.lineTo(pl[0], pl[1]); c.closePath(); c.fill();
            const dmS = Math.sqrt(d0 * d1), sxS = Math.min(1.25, f * TILE_T.sea / (dmS * 1000) / 128);
            if (k <= 2 && night < .85 && sxS * 128 >= 14) {    
              const tpS = tilePat(c, env, 'sea', 0);
              if (tpS) { tpS.setTransform({ a: sxS, b: 0, c: 0, d: sxS * clamp(3 / (dmS * 1000) * 2.4, .08, 1), e: px(0, dmS), f: y0 }); c.fillStyle = tpS; c.imageSmoothingEnabled = false; c.fill(); c.imageSmoothingEnabled = true; }
            }
          }
        } else {
          c.beginPath(); c.moveTo(xaF, ya); c.lineTo(xbF, yb);
          if (k === 0) { const pb = rc(xbF, yb, xbN, ybN + 1), pa = rc(xaF, ya, xaN, yaN + 1); c.lineTo(pb[0], pb[1]); c.lineTo(pa[0], pa[1]); } else { c.lineTo(xbN, yBb); c.lineTo(xaN, yBa); }
          c.closePath(); c.fill();
        }
        if (k <= 1 && !water) {    
          for (const sd of [-1, 1]) {
            if (land(i + sd, k) !== 'S') continue;
            const xF = sd < 0 ? xaF : xbF, yF = sd < 0 ? ya : yb, xN = sd < 0 ? xaN : xbN, yN = sd < 0 ? yaN : ybN, yw0 = py(0, dF), yw1 = py(0, dN);
            if (yw0 <= yF + .5) continue;
             
            const lF = sd * f * .025 / dF, lN = sd * f * .025 / dN;
            const pn = rc(xF, yF, xN, yN + 1), pw = rc(xF + lF, yw0, xN + lN, yw1 + 1);
            const gb = c.createLinearGradient(0, yF, 0, yw0), wcol = wc(Math.sqrt(dF * dN));    
            const wet = mix(mix(cf, [70, 62, 50], .38), lit([96, 92, 80]), .2);
            gb.addColorStop(0, rgb(mix(cf, [60, 56, 44], .1))); gb.addColorStop(.7, rgb(wet)); gb.addColorStop(1, rgb(mix(wet, wcol, .45))); c.fillStyle = gb;
            c.beginPath(); c.moveTo(xF, yF); c.lineTo(xF + lF, yw0); c.lineTo(pw[0], pw[1]); c.lineTo(pn[0], pn[1]); c.closePath(); c.fill();
            if (day > .05) { c.strokeStyle = rgb(lit([250, 252, 255], .7), .55); c.lineWidth = 1.2; c.beginPath(); c.moveTo(xF + lF, yw0); c.lineTo(pw[0], pw[1]); c.stroke(); }    
          }
        }
         
         
        const cpt = (u, v) => { const d = dF * Math.pow(dN / dF, v), q = (d - dF) / (dN - dF), z = (zaF + (zbF - zaF) * u) * (1 - q) + (zaN + (zbN - zaN) * u) * q;    
 X = px(i - .5 + u, d); Y = py(z, d); return d; };
        const texQuad = (kd, vr, u0, u1) => { c.imageSmoothingEnabled = false; texQuad0(kd, vr, u0, u1); c.imageSmoothingEnabled = true; };    
        const texQuad0 = (kd, vr, u0, u1) => {
           
           
          const one = kd === 'snow'; if (one) vr = (k + side) & 1;    
          const nb = k === 0 ? 5 : 1, TT = TILE_T[kd] || 3, minPx = TILE_MIN[kd] || 14, TS = TILE_S[kd] || 128;
          for (let b = 0; b < nb; b++) {
             
             
            const vj = (q, sd) => q <= 0 || q >= nb ? q / nb : (q + (hash(one ? q : i * 3 + q, k + 77 + (one ? 0 : sd)) - .5) * .8) / nb;
            const v0 = vj(b, 0), v1 = vj(b + 1, 0), v0r = vj(b, 1), v1r = vj(b + 1, 1), dm = cpt((u0 + u1) / 2, (v0 + v1) / 2);
            const sx = Math.min(1.25, f * TT / (dm * 1000) / TS);
            cpt(u0, v0); const xa0 = X, ya0 = Y; cpt(u1, v0r); const xb0 = X, yb0 = Y; cpt(u1, v1r); const xb1 = X, yb1 = Y; cpt(u0, v1); const xa1 = X, ya1 = Y;
            if (sx * TS < minPx) { if (kd === 'paddy') { c.globalAlpha = .2; c.fillStyle = rgb(lit(se.m <= 6 ? [96, 132, 96] : se.m <= 8 ? [64, 118, 56] : se.m === 9 ? [176, 150, 70] : [120, 104, 68])); c.beginPath(); c.moveTo(xa0, ya0); c.lineTo(xb0, yb0); c.lineTo(xb1, yb1 + 1); c.lineTo(xa1, ya1 + 1); c.closePath(); c.fill(); c.globalAlpha = 1; } continue; }    
            const tp = tilePat(c, env, kd, vr); if (!tp) continue;
            const far = clamp((dm - .02) / .09, 0, 1);    
            const sy = TILE_PERSP[kd] ? sx * clamp(3 / (dm * 1000) * 2.4, .08, 1) : sx * (1 - .5 * far);
            tp.setTransform({ a: sx, b: 0, c: 0, d: sy, e: one ? px(0, dm) % (TS * sx) : xa0 + hash(i * 5, k + 71) * TS * sx, f: one ? hz + hash(b, k + 72) * TS * sy : Math.min(ya0, yb0) + hash(i * 3, k + 72) * TS * sy });
            const al = 1 - .5 * far * far - (k >= 1 ? .2 : 0); c.globalAlpha = al;
            c.fillStyle = tp; c.beginPath(); c.moveTo(xa0, ya0); c.lineTo(xb0, yb0); c.lineTo(xb1, yb1 + 1); c.lineTo(xa1, ya1 + 1); c.closePath(); c.fill();
            if (k === 0 && b === nb - 1 && Math.max(ya1, yb1) < H + 2) {    
              const pb = rc(xb0, yb0, xb1, yb1 + 1), pa = rc(xa0, ya0, xa1, ya1 + 1);
              tp.setTransform({ a: sx * 1.3, b: 0, c: 0, d: sy * 1.3, e: one ? px(0, dm) % (TS * sx * 1.3) : xa0, f: one ? hz : Math.min(ya0, yb0) });
              c.beginPath(); c.moveTo(xa1, ya1); c.lineTo(xb1, yb1); c.lineTo(pb[0], pb[1]); c.lineTo(pa[0], pa[1]); c.closePath(); c.fill();
            }
            c.globalAlpha = 1;
          }
        };
        if (pat && cls !== 'r' && cls !== 'o') {    
          const kd = se.snow ? 'snow' : cls === 'w' ? 'wood' : cls === 'p' ? 'paddy' : cls === 's' ? 'sand' : cls === 'f' ? cropKind(fidx, se) : ub === 'P' ? 'sand' : 'grass';
          if (!paved) texQuad(kd, (hash(i, k + 55) * (kd === 'grass' || kd === 'wood' ? 3 : 2)) | 0, 0, 1);
        }
        if (pat && (k <= 1 || !se.snow) && cls !== 'b' && cls !== 'w' && cls !== 'r' && cls !== 'o') {
           
           
          const ori = hash(i >> 1, k + 500) < .78 ? 0 : 1;    
          if (cls === 'f' && !se.snow) {    
            const u0 = hash(i, k + 560) * .5, uw = .25 + .3 * hash(i, k + 570), ci = (fidx + 2 + ((hash(i, k + 580) * 3) | 0)) % FIELDS.length;
            c.fillStyle = rgb(mix(lit(crop(ci, se)), col, .15), .75); c.beginPath();
            cpt(u0, 0); c.moveTo(X, Y); cpt(u0 + uw, 0); c.lineTo(X, Y); cpt(u0 + uw, 1); c.lineTo(X, Y); cpt(u0, 1); c.lineTo(X, Y); c.closePath(); c.fill();
            texQuad(cropKind(ci, se), 1, u0, u0 + uw);
          }
          if (se.snow) {
            if ((cls === 'f' || cls === 'p') && night < .7) {
              c.strokeStyle = rgb(lit([110, 140, 196], 1), .42); c.lineWidth = k === 0 ? 1.8 : 1.2; c.beginPath();
              const nr = cls === 'p' ? 0 : [10, 8, 6][k];
              for (let j = 0; j < nr; j++) { const u = (j + .5) / nr; if (ori) { cpt(0, u); c.moveTo(X, Y); cpt(1, u); c.lineTo(X, Y); } else { cpt(u, 0); c.moveTo(X, Y); cpt(u, 1); c.lineTo(X, Y); } }
              if (cls === 'p') { cpt(0, 0); c.moveTo(X, Y); cpt(0, 1); c.lineTo(X, Y); cpt(1, 1); c.lineTo(X, Y); }    
              c.stroke();
            }
            {    
              const nb = [5, 4, 3][k], ph = 0, wv = (e, b) => b <= 0 ? 0 : b >= nb ? 1 : (b + (hash(e, b * 7 + k + 530) - .5) * .8) / nb;    
              for (let pass = 0; pass < 2; pass++) {
                c.fillStyle = pass === 0 ? rgb(lit([238, 244, 255], 1), .2 + .2 * moonA) : rgb(lit([96, 126, 196], 1), .17 + .14 * moonA); c.beginPath();
                for (let b = 0; b < nb; b++) if (((b + ph) & 1) === pass) { cpt(0, wv(i, b)); c.moveTo(X, Y); cpt(1, wv(i + 1, b)); c.lineTo(X, Y); cpt(1, wv(i + 1, b + 1)); c.lineTo(X, Y); cpt(0, wv(i, b + 1)); c.lineTo(X, Y); c.closePath(); }
                c.fill();
              }
            }
            if (!o.lite && (night < .7 || moonSnow) && cls !== 'p') {    
              const na = [14, 9, 5][k], sa = night > .6 ? .3 + .5 * moonA : .22;
              for (let pass = 0; pass < 2; pass++) {
                c.strokeStyle = pass === 0 ? rgb(lit([250, 252, 255], 1), sa) : rgb(lit([86, 112, 190], 1), sa * .9); c.lineWidth = k === 0 ? 1.3 : 1; c.beginPath();
                for (let j = 0; j < na; j++) {
                  const u = .04 + .88 * hash(i * 9 + j, k + 1200), v = .04 + .9 * hash(i * 11 + j, k + 1210), ln = .05 + .08 * hash(i * 5 + j, k + 1220);
                  const dv = pass ? .012 : 0; cpt(u, Math.min(1, v + dv)); c.moveTo(X, Y); const d = cpt(u + ln * .5, Math.min(1, v + dv - .008 + .016 * hash(i + j, k + 1230))); const cx = X, cy = Y; cpt(Math.min(1, u + ln), Math.min(1, v + dv)); c.quadraticCurveTo(cx, cy - (pass ? 0 : f * .12 / (d * 1000) + .3), X, Y);
                }
                c.stroke();
              }
            }
            c.fillStyle = rgb(lit([110, 142, 206], 1), .34);
            for (let j = 0; j < (night < .7 || moonSnow ? 4 : 0); j++) {
              const d = cpt(.1 + .8 * hash(i * 3 + j, k + 600), hash(i * 5 + j, k + 620)), rx = Math.min(W * .16, f * (10 + 26 * hash(i + j, k + 640)) / (d * 1000));
              if (P.cloudShade && !o.lite) P.cloudShade(c, X, Y, rx * 1.25, rx * .1 + 1.5, .34 * Math.max(.3, day), true, hash(i + j, k + 645) < .5); else { c.beginPath(); c.ellipse(X, Y, rx, rx * .09 + 1, 0, 0, 6.3); c.fill(); }    
              if (night >= .7 && L.moon && j < 3) {    
                const dx = (L.moon.da > 0 ? -1 : 1) * Math.min(W * .3, rx * (3 + 4 * hash(i + j, k + 650))); c.fillStyle = rgb(lit([34, 52, 112], 1), .3 * moonA); c.beginPath(); c.ellipse(X + dx * .4, Y, Math.abs(dx) * .6, rx * .06 + .8, 0, 0, TWO_PI); c.fill();     c.fillStyle = rgb(lit([110, 142, 206], 1), .34);
              }
            }
          } else if (cls === 'f' || cls === 'g' || cls === 'G' || cls === 'p') {
            const mow = cls === 'g' || cls === 'G' || fidx === 0 || fidx === 5;
            if (mow || ori) {    
              const nb = [6, 5, 4][k], ph = 0;
              c.fillStyle = rgb(mix(col, lit([255, 250, 214]), .18), .5); c.beginPath();
              for (let b = 0; b < nb; b++) if (((b + ph) & 1) === 1) { cpt(0, b / nb); c.moveTo(X, Y); cpt(1, b / nb); c.lineTo(X, Y); cpt(1, (b + 1) / nb); c.lineTo(X, Y); cpt(0, (b + 1) / nb); c.lineTo(X, Y); c.closePath(); }
              c.fill();
            } else {             
              const nr = (cls === 'p' ? [9, 7, 5] : fidx === 1 ? [12, 9, 7] : [9, 7, 5])[k], mirrorP = cls === 'p' && mirror;
              c.lineWidth = k === 0 ? 2.2 : 1.4;
              c.strokeStyle = rgb(mix(col, lit(mirrorP ? [90, 140, 90] : [44, 40, 26]), mirrorP ? .45 : .5), mirrorP ? .4 : .46); c.beginPath();
              for (let j = 0; j < nr; j++) { const u = (j + .25) / nr; cpt(u, 0); c.moveTo(X, Y); cpt(u, 1); c.lineTo(X, Y); }
              c.stroke();
              if (!mirrorP && k <= 1) { c.strokeStyle = rgb(mix(col, lit([255, 246, 206]), .35), .3); c.beginPath(); for (let j = 0; j < nr; j++) { const u = (j + .75) / nr; cpt(u, 0); c.moveTo(X, Y); cpt(u, 1); c.lineTo(X, Y); } c.stroke(); }
            }
            if (cls === 'p') {    
              c.strokeStyle = rgb(mix(col, lit([60, 70, 40]), .5), mirror ? .5 : .3); c.lineWidth = 1; c.beginPath();
              cpt(0, 0); c.moveTo(X, Y); cpt(0, 1); c.lineTo(X, Y); cpt(1, 1); c.lineTo(X, Y); c.stroke();
            }
          }
        } else if (pat && cls === 'w') {
           
          const sk = clamp(-sx, -1, 1) * .5, ns = [3, 2, 1][k], cu = u => u < 0 ? 0 : u > 1 ? 1 : u;
          if (!se.snow && day > .05) for (const e of [0, 1]) {    
            const nb = land(i + (e ? 1 : -1), k); if (!'Gfgro'.includes(nb)) continue;
            const u1 = e ? .45 : .55; cpt(e, .5); const x0 = X, y0 = Y; cpt(u1, .5); const gE = c.createLinearGradient(x0, y0, X, y0), ni = i + (e ? 1 : -1), hh = hash(ni >> 1, k + 300), nc = lit(nb === 'f' ? ground('f', se, ni, k) : mix(ground(nb === 'r' || nb === 'o' ? 'G' : nb, se, ni, k), hh < .33 ? [128, 164, 90] : hh < .66 ? [176, 150, 104] : [192, 182, 114], .26 + .12 * hash(ni, k + 310)));    
            if (Math.abs(X - x0) < 3) continue;
            gE.addColorStop(0, rgb(mix(nc, [255, 255, 220], .06), .92)); gE.addColorStop(.35, rgb(nc, .45)); gE.addColorStop(1, rgb(nc, 0)); c.fillStyle = gE; c.beginPath(); cpt(e, 0); c.moveTo(X, Y); cpt(u1, 0); c.lineTo(X, Y); cpt(u1, 1); c.lineTo(X, Y); cpt(e, 1); c.lineTo(X, Y); c.closePath(); c.fill();
          }
          if (P.cloudShade) for (let j = 0; j < ns; j++) {    
            const d = cpt(cu(.08 + .84 * hash(i * 7 + j, k + 900) + sk * .1), .12 + .75 * hash(i * 5 + j, k + 920)), rx = Math.min(W * .3, f * (7 + 9 * hash(i + j, k + 940)) / (d * 1000));
            P.cloudShade(c, X, Y, rx, rx * .1 + 3, se.snow ? .4 : .5, se.snow, hash(i * 3 + j, k + 960) < .5);
          }
          if (!se.snow && P.cloudShade && day > .1) for (let j = 0; j < (k === 0 ? ns : 1); j++) {
            const d = cpt(.1 + .8 * hash(i * 3 + j, k + 980), .1 + .8 * hash(i * 9 + j, k + 990)), rx = Math.min(W * .09, f * (5 + 12 * hash(i + j, k + 995)) / (d * 1000));
            P.cloudShade(c, X, Y, rx * 1.5, rx * .2 + 2, .3 * day, 'lit', hash(i + j, k + 997) < .5);    
          }
          if (se.snow && k <= 1) {    
            const nb = k === 0 ? 4 : 3, ph = hash(i, k + 1100) < .5 ? 1 : 0;
            {    
              c.fillStyle = rgb(mix(col, lit([96, 124, 200], 1), .26)); c.beginPath();
              for (let b = 0; b < nb; b++) if (((b + ph) & 1) === 1) { const va = (b + (hash(i * 3 + b, k + 1110) - .5) * .5) / nb, vb = va + .5 / nb; cpt(0, Math.max(0, va)); c.moveTo(X, Y); cpt(1, Math.max(0, va + .08)); c.lineTo(X, Y); cpt(1, Math.min(1, vb + .08)); c.lineTo(X, Y); cpt(0, Math.min(1, vb)); c.lineTo(X, Y); c.closePath(); }
              c.fill();
            }
            if (hash(i, k + 1120) < .55) {    
              const v0 = .2 + .6 * hash(i, k + 1121), sl = (hash(i, k + 1122) - .5) * .3; c.fillStyle = rgb(lit([86, 108, 176], 1), .5);
              c.beginPath();    
              for (let q = 0; q < 8; q++) { const u = (q + .5) / 8, d = cpt(u, Math.min(1, Math.max(0, v0 + sl * u + .04 * Math.sin(u * 9 + i) + (q & 1 ? .012 : -.012)))), r = Math.max(.8, f * .1 / (d * 1000)); c.moveTo(X + r * 1.5, Y); c.ellipse(X, Y, r * 1.5, r * .7, 0, 0, 6.3); }
              c.fill();
            }
            c.strokeStyle = rgb(lit([196, 176, 118], .8), .8); c.lineWidth = k === 0 ? 1.4 : 1; c.beginPath();    
            for (let j = 0; j < (k === 0 ? 9 : 5); j++) { const d = cpt(.05 + .9 * hash(i * 5 + j, k + 1130), .1 + .85 * hash(i * 7 + j, k + 1140)), hh = f * (.25 + .3 * hash(i + j, k + 1150)) / (d * 1000), ln = (hash(i * 11 + j, k + 1160) - .5) * hh; c.moveTo(X, Y); c.quadraticCurveTo(X + ln * .3, Y - hh * .6, X + ln, Y - hh); }
            c.stroke();
          }
        } else if (pat && ub && ub !== 'L') {
           
          const snw = se.snow, dpt = Math.max(1, (dF - dN) * 1000), poly = (u0, u1, v0, v1) => { cpt(u0, v0); c.moveTo(X, Y); cpt(u1, v0); c.lineTo(X, Y); cpt(u1, v1); c.lineTo(X, Y); cpt(u0, v1); c.lineTo(X, Y); c.closePath(); };
          const treeAt = (u, v, big) => {
            const dd = cpt(u, v), x = X, y = Y, sc3 = f / (dd * 1000), cr = sc3 * (big ? 3.2 : 2.4), th3 = sc3 * (big ? 7 : 5.5);
            if (cr < 1.2 || x < -20 || x > W + 20) return;
            if (snw) { c.strokeStyle = rgb(lit([70, 58, 52]), .9); c.lineWidth = Math.max(1, cr * .22); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - th3 * .6); for (let q = 0; q < 4; q++) { const a = (q - 1.5) * .5; c.moveTo(x, y - th3 * .45); c.lineTo(x + Math.sin(a) * cr * 1.3, y - th3 * (.8 + .12 * (q & 1))); } c.stroke(); }
            else { c.strokeStyle = rgb(lit([74, 58, 44])); c.lineWidth = Math.max(1, cr * .3); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - th3 * .55); c.stroke(); const cc = se.autumn ? [204, 134, 48] : se.late ? [138, 120, 76] : [58, 108, 54]; c.fillStyle = rgb(lit(mix(cc, [24, 50, 34], .25))); c.beginPath(); c.ellipse(x, y - th3 * .72, cr, cr * 1.15, 0, 0, 6.3); c.fill(); c.fillStyle = rgb(U.sunlit(lit(mix(cc, [150, 190, 90], .4)), L, .5), .6); c.beginPath(); c.ellipse(x + (sx > 0 ? cr * .25 : -cr * .25), y - th3 * .8, cr * .6, cr * .66, 0, 0, 6.3); c.fill(); }
          };
          if (ub === 'H' || ub === 'D') {
            const walk = lit(snw ? [236, 240, 247] : [176, 174, 168], snw ? 1 : 0), asph = lit(snw ? [84, 88, 98] : [62, 64, 70]), vr = .3 + .4 * hash(i, k + 2400), hw = clamp(4.2 / dpt, .012, .09), sw2 = clamp(2.6 / dpt, .008, .05);
            const cross = hash(i, k + 2410) < .55, uc = .2 + .6 * hash(i, k + 2415);
            c.fillStyle = rgb(walk, .92); c.beginPath(); poly(0, 1, vr - hw - sw2, vr - hw); poly(0, 1, vr + hw, vr + hw + sw2); if (cross) { poly(uc - .055, uc + .055, 0, 1); } c.fill();
            c.fillStyle = rgb(asph); c.beginPath(); poly(0, 1, vr - hw, vr + hw); if (cross) poly(uc - .04, uc + .04, 0, 1); c.fill();
            const lw = clamp(f * .15 / (Math.sqrt(dF * dN) * 1000), 1, 3);    
            c.strokeStyle = rgb(lit([244, 244, 236]), .85); c.lineWidth = lw; c.beginPath();
            for (let j = 0; j < 6; j++) { if (cross && Math.abs((j + .5) / 6 - uc) < .1) continue; cpt(j / 6 + .02, vr); c.moveTo(X, Y); cpt(j / 6 + .11, vr); c.lineTo(X, Y); }
            c.stroke();
            if (cross) { c.fillStyle = rgb(lit([240, 240, 232]), .8); c.beginPath(); for (let j = 0; j < 5; j++) poly(uc + .055 + j * .012, uc + .055 + j * .012 + .006, vr - hw, vr + hw); c.fill(); }
            const vb = vr - hw - sw2 - .035;
            if (k <= 1 && vb > .1 && hash(i, k + 2420) < .6 && (k === 1 || ub === 'D')) {    
              const u0 = .04 + .2 * hash(i, k + 2421), u1 = u0 + .4;
              c.strokeStyle = rgb(lit([240, 240, 232]), .7); c.lineWidth = Math.max(1, lw * .7); c.beginPath();
              for (let j = 0; j <= 10; j++) { const u = u0 + (u1 - u0) * j / 10; cpt(u, vb); c.moveTo(X, Y); cpt(u, vb - Math.min(.16, vb * .6)); c.lineTo(X, Y); }
              c.stroke();
              const CARS = [[196, 198, 204], [52, 56, 66], [168, 44, 40], [226, 226, 222], [60, 92, 140], [120, 124, 130]];
              for (let j = 0; j < 10; j++) { if (hash(i * 13 + j, k + 2430) < .45) continue; const u = u0 + (u1 - u0) * (j + .2) / 10; c.fillStyle = rgb(lit(CARS[(hash(i * 13 + j, k + 2440) * CARS.length) | 0], snw ? 1 : 0)); c.beginPath(); poly(u, u + (u1 - u0) / 10 * .6, vb - .012, vb - Math.min(.14, vb * .55)); c.fill(); }
            }
            if (k >= 2) for (let j = 0; j < 4; j++) treeAt((j + .5 + .3 * (hash(i * 7 + j, k + 2450) - .5)) / 4, vr + hw + sw2 * .5, false);    
            if (snw) {    
              c.fillStyle = rgb(lit([246, 248, 252], 1), .95);
              for (const sd of [-1, 1]) for (let j = 0; j < 6; j++) {
                const d = cpt((j + .5 + .3 * (hash(i * 5 + j + sd * 3, k + 2460) - .5)) / 6, vr + sd * (hw + sw2 * .1)), rx = f * (3 + 2.5 * hash(i * 3 + j + sd, k + 2470)) / (d * 1000), ry = f * (.7 + .7 * hash(i * 9 + j + sd, k + 2480)) / (d * 1000);
                if (rx < 1.5) continue; c.beginPath(); c.ellipse(X, Y, rx, ry + .5, 0, Math.PI, 0); c.closePath(); c.fill();
              }
            }
            if (night > .35 && k <= 2) {    
              c.fillStyle = `rgba(255,214,140,${.16 * night})`;
              for (let j = 0; j < 3; j++) { const d = cpt((j + .5) / 3, vr + hw + sw2 * .3), rl = Math.min(W * .06, f * 9 / (d * 1000)); if (rl < 2) continue; c.beginPath(); c.ellipse(X, Y + 1, rl, rl * .24 + .5, 0, 0, 6.3); c.fill(); c.fillStyle = `rgba(255,226,170,${.55 * night})`; c.fillRect(X - .6, Y - f * 6 / (d * 1000), 1.2, f * 6 / (d * 1000)); c.fillStyle = `rgba(255,214,140,${.16 * night})`; }
            }
          } else if (ub === 'F') {
            const CT = [[184, 84, 64], [60, 100, 150], [210, 176, 70], [96, 130, 96], [200, 200, 198]];
            c.fillStyle = rgb(lit(snw ? [188, 194, 204] : [118, 116, 112]), .6); c.beginPath(); poly(.05, .95, .08, .9); c.fill();
            for (let j = 0; j < 5; j++) { const u0 = .06 + .8 * hash(i * 5 + j, k + 2500), v0 = .15 + .6 * hash(i * 7 + j, k + 2510); c.fillStyle = rgb(lit(snw ? mix(CT[j % 5], [240, 244, 250], .55) : CT[(hash(i + j, k + 2520) * 5) | 0], snw ? 1 : 0)); c.beginPath(); poly(u0, u0 + .1, v0, v0 + .1 + .04 * hash(i + j, k + 2530)); c.fill(); }
            c.strokeStyle = rgb(lit([70, 76, 84]), .8); c.lineWidth = 1; c.beginPath();    
            for (let j = 0; j <= 10; j++) { const d = cpt(j / 10, .96), hh = f * 2 / (d * 1000); c.moveTo(X, Y); c.lineTo(X, Y - hh); }
            { const d0 = cpt(0, .96), h0 = f * 2 / (d0 * 1000); c.moveTo(X, Y - h0); const d1 = cpt(1, .96), h1 = f * 2 / (d1 * 1000); c.lineTo(X, Y - h1); }
            c.stroke();
          } else if (ub === 'P') {
            if (!snw) { c.fillStyle = rgb(lit([96, 140, 78]), .85); c.beginPath(); for (let j = 0; j < 24; j++) { const a = j / 24 * Math.PI * 2; cpt(.5 + .34 * Math.cos(a), .5 + .26 * Math.sin(a)); if (j) c.lineTo(X, Y); else c.moveTo(X, Y); } c.closePath(); c.fill(); }
            c.strokeStyle = rgb(lit(snw ? [150, 160, 184] : [246, 244, 238], snw ? 1 : .5), snw ? .5 : .8); c.lineWidth = Math.max(1, k === 0 ? 2 : 1.2); c.beginPath();    
            for (let j = 0; j <= 24; j++) { const a = j / 24 * Math.PI * 2; cpt(.5 + .4 * Math.cos(a), .5 + .31 * Math.sin(a)); if (j) c.lineTo(X, Y); else c.moveTo(X, Y); }
            c.stroke();
          } else if (ub === 'K') {
            c.fillStyle = rgb(lit(snw ? [222, 228, 240] : [204, 192, 158], snw ? 1 : 0), .95); c.beginPath();    
            const pv = j => .5 + .17 * Math.sin(j / 8 * 5 + i);
            for (let j = 0; j <= 8; j++) { cpt(j / 8, pv(j) - .035); if (j) c.lineTo(X, Y); else c.moveTo(X, Y); }
            for (let j = 8; j >= 0; j--) { cpt(j / 8, pv(j) + .035); c.lineTo(X, Y); }
            c.closePath(); c.fill();
          }
        } else if (pat && cls === 'b') {
           
          const garden = se.snow ? lit([240, 244, 250], 1) : lit([112, 152, 86]), vacant = se.snow ? lit([214, 220, 232], 1) : lit([196, 176, 138]);
          for (let j = 0; j < 3; j++) {
            const u0 = hash(i * 7 + j, k + 900) * .6, v0 = hash(i * 5 + j, k + 920) * .6, w = .22 + .2 * hash(i + j, k + 940), vl = .2 + .22 * hash(i * 3 + j, k + 960);
            c.fillStyle = rgb(mix(col, j & 1 ? vacant : garden, .3), .4); c.beginPath();
            cpt(u0, v0); c.moveTo(X, Y); cpt(u0 + w, v0); c.lineTo(X, Y); cpt(u0 + w, v0 + vl); c.lineTo(X, Y); cpt(u0, v0 + vl); c.lineTo(X, Y); c.closePath(); c.fill();
          }
          const rd = rgb(mix(col, se.snow ? lit([184, 192, 206], 1) : lit([126, 126, 124]), .6), .7);
          c.beginPath();
          const vr = .25 + .5 * hash(i, k + 905);
          if (hash(i, k + 900) < .6) { cpt(0, vr - .025); c.moveTo(X, Y); cpt(1, vr - .025); c.lineTo(X, Y); cpt(1, vr + .025); c.lineTo(X, Y); cpt(0, vr + .025); c.lineTo(X, Y); c.closePath(); }
          if (k >= 1 && hash(i, k + 910) < .3) { cpt(.48, 0); c.moveTo(X, Y); cpt(.52, 0); c.lineTo(X, Y); cpt(.52, 1); c.lineTo(X, Y); cpt(.48, 1); c.lineTo(X, Y); c.closePath(); }
          c.fillStyle = rd; c.fill();
          if (night > .3) { c.fillStyle = `rgba(255,222,160,${.13 * night})`; c.fill(); }    
          if (night > .35 && !o.lite && k <= 2 && Math.abs(xbF - xaF) > 30) {    
            c.fillStyle = `rgba(255,214,140,${.14 * night})`;
            for (let j = 0; j < 3; j++) { const d = cpt((j + .5 + .4 * hash(i * 3 + j, k + 930)) / 3, vr), rl = Math.min(W * .05, f * 7 / (d * 1000)); if (rl < 2) continue; c.beginPath(); c.ellipse(X, Y, rl, rl * .22 + .5, 0, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(X, Y, rl * .55, rl * .12 + .4, 0, 0, 6.3); c.fill(); c.fillStyle = `rgba(255,226,170,${.5 * night})`; c.fillRect(X - .6, Y - f * 5 / (d * 1000), 1.2, f * 5 / (d * 1000)); c.fillStyle = `rgba(255,214,140,${.14 * night})`; }
          }
          if (night > .35 && !o.lite && k <= 2 && Math.abs(xbF - xaF) > 30) {    
            const wa = (se.snow ? .2 : .12) * night;
            for (let j = 0; j < 3; j++) {
              const u0 = .08 + .8 * hash(i * 5 + j, k + 1600), v0 = .1 + .6 * hash(i * 7 + j, k + 1610), nw = 2 + ((hash(i + j, k + 1620) * 2) | 0);
              for (let q = 0; q < nw; q++) { const uu = u0 + q * .05; c.fillStyle = `rgba(255,200,120,${wa * (.7 + .5 * hash(i * 3 + j * 5 + q, k + 1630))})`; c.beginPath();
                cpt(uu, v0); c.moveTo(X, Y); cpt(uu + .035, v0); c.lineTo(X, Y); cpt(uu + .035 + .01, v0 + .12); c.lineTo(X, Y); cpt(uu + .01, v0 + .12); c.lineTo(X, Y); c.closePath(); c.fill(); }
            }
          }
        } else if (k === 3 && (cls === 'f' || cls === 'p') && !se.snow) {     
          c.strokeStyle = rgb(air(mix(col, lit([70, 66, 50]), .5), km), .32); c.lineWidth = 1;
          for (let j = 1; j <= 3; j++) { const u = j / 4, d = dF * Math.pow(dN / dF, u), xa = px(i - .5, d), xb = px(i + .5, d), y1 = py(zaF + (zaN - zaF) * u, d), y2 = py(zbF + (zbN - zbF) * u, d); c.beginPath(); c.moveTo(xa, y1); c.lineTo(xb, y2); c.stroke(); }
        }
        if (cls === 'f' && !o.lite && k >= 1 && k <= 4 && night < .85 && cpt) {
           
          for (const sd of [-1, 1]) {
            const nb = land(i + sd, k), edgeF = nb !== 'f' || (sd > 0 ? (i & 1) === 1 : (i & 1) === 0); if (!edgeF) continue;
            const xF = sd < 0 ? xaF : xbF, yF = sd < 0 ? ya : yb, xN = sd < 0 ? xaN : xbN, yN = sd < 0 ? yaN : ybN, hb = hash((i + (sd > 0 ? 1 : 0)) >> 1, k + 1500), wind = hb < .25 && (nb !== 'w');
            const wF = Math.max(1, f * 1.8 / (dF * 1000)), wN = Math.max(1, f * 1.8 / (Math.max(dN, .02) * 1000));
            c.fillStyle = se.snow ? rgb(lit([196, 204, 220], 1), .45) : rgb(mix(col, lit(se.autumn || se.late ? [96, 84, 48] : [52, 86, 44]), .5), .6);
            c.beginPath(); c.moveTo(xF, yF); c.lineTo(xN, yN + 1); c.lineTo(xN - sd * wN, yN + 1); c.lineTo(xF - sd * wF, yF); c.closePath(); c.fill();
            if (wind && k >= 3) {    
              const m = k <= 3 ? 5 : 3;
              for (let q = 0; q < m; q++) {
                const v = (q + .3 + .5 * hash(i * 9 + q, k + 1510)) / m, dd = cpt(sd < 0 ? 0 : 1, v), s3 = f / (dd * 1000), hq = s3 * (9 + 9 * hash(i * 5 + q, k + 1520));
                if (hq < 2) continue;
                P.smallTree(c, { dk: dd, x: X, y: Y + 1, key: i * 13 + q * 5 + k, r1: hash(i * 3 + q, k + 1540) }, env, hq, hash(i * 13 + q, k + 1550) < .55 ? 0 : 2);    
              }
            }
          }
        }
        if (water) {
          const wz = cls === 'S' ? 0 : Math.min(zaF, zbF), sea = cls === 'S';
          if (cls === 'l' && k <= 3) {    
            const lF = land(i, k + 1), wF = 'Sl'.includes(lF), av = (a, d) => (elevAt(a - 1, d) + elevAt(a, d)) / 2, bA = py(av(i, dF), dF) - 1, bB = py(av(i + 1, dF), dF) - 1;
            const bank = (cl, seed, x0, t0, b0, x1, t1, b1, up) => {    
              if (b0 - t0 < 1 && b1 - t1 < 1) return;
              const g0 = cl === 'w' ? mix(ground('G', se, i, k + 1), ground('w', se, i, k + 1), .5) : ground(cl === 'l' || cl === 'S' ? 'G' : cl, se, i, k + 1), sn = se.snow ? 1 : 0, gB = c.createLinearGradient(0, Math.min(t0, t1), 0, Math.max(b0, b1) + 2);
              gB.addColorStop(0, rgb(air(lit(g0, sn), dF))); gB.addColorStop(1, rgb(air(lit(mix(g0, sn ? [150, 172, 212] : [40, 50, 34], up), sn), dF)));
              c.fillStyle = gB; c.beginPath(); c.moveTo(x0, t0); c.lineTo(x1, t1); c.lineTo(x1, b1 + 1.5); c.lineTo(x0, b0 + 1.5); c.closePath(); c.fill();
              const xl = Math.max(-20, Math.min(x0, x1)), xr = Math.min(W + 20, Math.max(x0, x1)), hm = Math.max(b0 - t0, b1 - t1); if (o.lite || hm < 5 || xr - xl < 6) return;
              for (let p = 0; p < 2; p++) {    
                c.strokeStyle = rgb(air(lit(sn ? (p ? [176, 150, 108] : [196, 208, 230]) : mix(g0, p ? [186, 196, 110] : [34, 48, 30], .42), sn), dF), .8); c.lineWidth = clamp(hm * .035, .8, 1.8); c.beginPath();
                for (let q = 0, n = Math.min(sn && p ? 26 : 90, (xr - xl) / 7 | 0); q < n; q++) { const u = hash(i * 13 + q, seed + p), x = x0 + (x1 - x0) * u, v = hash(i * 17 + q, seed + 4 + p), y = (t0 + (t1 - t0) * u) * (1 - v) + (b0 + (b1 - b0) * u) * v, h = Math.min(hm * (.1 + .13 * hash(q, seed + 8)), f * (.7 + .6 * hash(q, seed + 9)) / (dF * 1000)); for (let z = -1; z < 2; z++) { c.moveTo(x, y); c.lineTo(x + z * h * .45, y - h * (z ? .75 : 1)); } }
                c.stroke();
              }
            };
            if (!wF) {
              bank(lF, k + 1520, xaF, bA, ya, xbF, bB, yb, .5);
              const sg = Math.sign(xbF - xaF) || 1, end = (x, t0, b0, s) => { const hm = b0 - t0; if (hm > 4) late.push(() => { const g0 = lF === 'w' ? mix(ground('G', se, i, k + 1), ground('w', se, i, k + 1), .5) : ground(lF, se, i, k + 1), sn = se.snow ? 1 : 0, gB = c.createLinearGradient(0, t0, 0, b0 + 2); gB.addColorStop(0, rgb(air(lit(g0, sn), dF))); gB.addColorStop(1, rgb(air(lit(mix(g0, sn ? [150, 172, 212] : [40, 50, 34], .5), sn), dF))); c.fillStyle = gB; c.beginPath(); c.moveTo(x, t0); c.quadraticCurveTo(x + s * hm * 1.6, t0 + hm * .15, x + s * hm * 3.4, b0 + 1.5); c.lineTo(x, b0 + 1.5); c.fill(); }); };    
              if (!'Sl'.includes(land(i - 1, k))) end(xaF, bA, ya, -sg); if (!'Sl'.includes(land(i + 1, k))) end(xbF, bB, yb, sg);
            }
            if (!'Sl'.includes(land(i - 1, k))) bank(land(i - 1, k), k + 1540, xaF, bA, ya, xaN, Math.min(yaN, py(av(i, dN), dN)), yaN, .4);
            if (!'Sl'.includes(land(i + 1, k))) bank(land(i + 1, k), k + 1560, xbF, bB, yb, xbN, Math.min(ybN, py(av(i + 1, dN), dN)), ybN, .4);
            if (CL) cy0 = Math.min(cy0, bA, bB) - 2;
          }
          if (cls === 'l' && !o.lite && k <= 4 && Math.abs(xbF - xaF) > 3 && !se.snow) {
             
             
            const nb = k <= 2 ? 3 : 2;
            for (let b = 0; b < nb; b++) {
              const d0 = dF * Math.pow(dN / dF, b / nb), d1 = dF * Math.pow(dN / dF, (b + 1) / nb), y0 = py(wz, d0), y1 = py(wz, d1) + 1;
              const xl0 = px(i - .5, d0), xr0 = px(i + .5, d0), pl = rc(xl0, y0, px(i - .5, d1), y1), pr = rc(xr0, y0, px(i + .5, d1), y1), zt = .04 + .5 * (b + .5) / nb;
              c.fillStyle = rgb(air(mix(lit(se.water), mix(SK.bot, SK.top, zt), calm ? .62 : .5), dF), .8);
              c.beginPath(); c.moveTo(xl0, y0); c.lineTo(xr0, y0); c.lineTo(pr[0], pr[1]); c.lineTo(pl[0], pl[1]); c.closePath(); c.fill();
              if (day > .1 && k <= 3) {
                const dm2 = Math.sqrt(d0 * d1), cwid = Math.abs(xr0 - xl0);
                if (calm) { c.fillStyle = rgb(mix(SK.bot, [255, 250, 244], .5), .13 * day); for (let j = 0; j < 2; j++) { const xx = xl0 + (xr0 - xl0) * hash(i * 7 + j + b * 3, k + 1800), ww = cwid * (.2 + .25 * hash(i * 5 + j + b, k + 1810)), yy = py(wz, dm2); if (P.cloudShade) P.cloudShade(c, xx, yy + 1, ww * 1.4, Math.max(1.5, Math.min((y1 - y0) * .5, f * 2.2 / (dm2 * 1000))), .4 * day, 'sky', j === 1); } }
                else { c.fillStyle = rgb(mix(SK.bot, [255, 255, 255], .5), .2 * day); for (let j = 0; j < 7; j++) { const dd = d0 * Math.pow(d1 / d0, hash(i * 13 + j + b * 5, k + 1820)), xx = px(i - .5 + hash(i * 9 + j + b, k + 1830), dd), ln = f * (4 + 12 * hash(i * 3 + j, k + 1840)) / (dd * 1000); c.fillRect(xx, py(wz, dd), Math.max(2, ln), 1); } }
              }
            }
          }
          if (cls === 'l' && !o.lite && k <= 5 && Math.abs(xbF - xaF) > 3) {
             
            const lNear = k === 0 ? 'G' : land(i, k - 1), lFar = k >= 6 ? 'S' : land(i, k + 1), isW = q => q === 'l' || q === 'S', nearL = !isW(lNear), farL = !isW(lFar);
            const dm = Math.sqrt(dF * dN), icy = se.snow;
            if (icy && (nearL || farL)) {    
              c.fillStyle = rgb(lit([228, 236, 246], 1), .88); c.beginPath();
              const nj = 7;
              if (farL) { cpt(0, 0); c.moveTo(X, Y); for (let j = 1; j <= nj; j++) { cpt((j - .5) / nj + .0, .22 + .26 * hash(i * 9 + j, k + 1400)); c.lineTo(X, Y); } cpt(1, 0); c.lineTo(X, Y); c.closePath(); }
              if (nearL) { cpt(0, 1); c.moveTo(X, Y); for (let j = 1; j <= nj; j++) { cpt((j - .5) / nj, .74 - .26 * hash(i * 9 + j, k + 1410)); c.lineTo(X, Y); } cpt(1, 1); c.lineTo(X, Y); c.closePath(); }
              c.fill();
            } else if (farL && day > .1) {    
              const fc2 = lFar === 'w' ? (se.autumn ? [120, 86, 40] : [34, 66, 50]) : ground(lFar, se, i, k + 1), hN = Math.max(yaN, ybN), yT = Math.min(ya, yb), len = Math.min(H * .34, (hN - yT) * .62);
              const rcol = mix(lit(fc2), mix(SK.bot, SK.top, .3), lFar === 'w' ? .22 : .45), a0 = (lFar === 'w' ? .46 : .3) * day;
              if (len > 3) {
                const g = c.createLinearGradient(0, yT, 0, yT + len); g.addColorStop(0, rgb(rcol, a0)); g.addColorStop(.45, rgb(rcol, a0 * .6)); g.addColorStop(1, rgb(rcol, 0));
                const v = len / Math.max(1, hN - yT);
                c.fillStyle = g; c.beginPath(); c.moveTo(xaF, ya); c.lineTo(xbF, yb); c.lineTo(xbF + (xbN - xbF) * v, yb + len); c.lineTo(xaF + (xaN - xaF) * v, ya + len); c.closePath(); c.fill();
                c.fillStyle = rgb(mix(SK.bot, [255, 255, 255], .35), .3 * day); const nr = Math.min(9, 2 + Math.round(Math.abs(xbF - xaF) / 26));
                c.beginPath(); for (let q = 0; q < nr; q++) { const u = hash(i * 7 + q, k + 1420), w2 = hash(i * 5 + q, k + 1430), y = ya + (yb - ya) * u + len * (.12 + .8 * w2 * w2 + .05 * hash(i + q, k + 1435)), ww = (10 + 46 * hash(i * 3 + q, k + 1440)) * (.4 + y / H), x = xaF + (xbF - xaF) * u; c.rect(x - ww / 2, y, ww, 1.2 + 1.6 * w2); } c.fill();
              }
            }
            {    
              const rcl = se.snow ? lit([204, 188, 148], .7) : se.autumn || se.late ? lit([184, 156, 96]) : lit([86, 124, 56]), rcd = se.snow ? lit([150, 136, 108], .5) : se.autumn || se.late ? lit([120, 96, 56]) : lit([46, 82, 42]);
              for (const [edge, ok] of [[0, farL], [1, nearL]]) {
                if (!ok) continue;
                const xA = edge ? xaN : xaF, xB = edge ? xbN : xbF, yA = edge ? yaN : ya, yB = edge ? ybN : yb, dd = edge ? dN : dF, hR = f * (edge ? 1.8 : 1.5) / (dd * 1000);
                if (hR < 1.5 || hR > 60) continue;    
                 
                const nr = Math.min(16, Math.max(2, Math.round(Math.abs(xB - xA) / (edge ? 7 : 6)))), lw = clamp(hR * .045, 1, 2);
                for (let pass = 0; pass < 2; pass++) {
                  c.strokeStyle = rgb(pass ? rcd : rcl, pass ? .85 : .9); c.lineWidth = lw; c.beginPath();
                  if (!pass) c.fillStyle = rgb(se.snow ? lit([170, 148, 112], .6) : lit([150, 116, 74]), .95);
                  const tips = [];
                  for (let s2 = 0; s2 < nr; s2++) {
                    if (hash(i * 31 + s2, k + 1460 + edge) < (pass ? .3 : .08)) continue;
                    const u = (s2 + hash(i * 3 + s2, k + 1470)) / nr, x = xA + (xB - xA) * u, y = yA + (yB - yA) * u + 1, hh0 = hR * (.45 + .55 * hash(i * 17 + s2, k + 1480)) * (pass ? .75 : 1), nb = 4 + ((hash(i * 7 + s2, k + 1500) * 3) | 0);
                    for (let q = 0; q < nb; q++) {
                      const ang = ((q - (nb - 1) / 2) * .17 + (hash(i * 13 + s2 * 5 + q, k + 1490) - .5) * .12) * (pass ? 1.2 : 1), hb = hh0 * (.72 + .28 * hash(i * 19 + s2 * 3 + q, k + 1510)), tx = x + Math.sin(ang) * hb, ty = y - Math.cos(ang) * hb;
                      c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(ang) * hb * .35, y - hb * .62, tx, ty);
                      if (!pass && q % 2 === 0 && hb > 6) tips.push(tx, ty, Math.sin(ang));
                    }
                  }
                  c.stroke();
                  if (tips.length) { c.beginPath(); for (let q = 0; q < tips.length; q += 3) { const r2 = Math.max(.9, hR * .018); c.moveTo(tips[q] + r2, tips[q + 1] - r2 * 1.6); c.ellipse(tips[q], tips[q + 1] - r2 * 1.6, r2 * .8, r2 * 2.2, tips[q + 2] * .5, 0, 6.3); } c.fill(); }
                }
              }
            }
          }
           
          if (sea && k >= 1 && day > .05 && !'Sl'.includes(land(i, k - 1))) {
            const fw = clamp(f * .9 / (dN * 1000), 1.2, 2.6); c.strokeStyle = rgb(lit([250, 252, 255], .7), .85); c.lineWidth = fw;
            c.beginPath(); c.moveTo(xaN, yaN); c.lineTo(xbN, ybN); c.stroke();
            if (!o.lite) {    
              c.fillStyle = rgb(lit([86, 74, 56], .5), .26); c.beginPath(); c.moveTo(xaN, yaN + fw * .5); c.lineTo(xbN, ybN + fw * .5); c.lineTo(xbN, ybN + fw * 3.2); c.lineTo(xaN, yaN + fw * 3.2); c.closePath(); c.fill();
              c.fillStyle = rgb(lit([240, 246, 252], .8), .1); c.beginPath(); c.moveTo(xaN, yaN + fw * 1.4); c.lineTo(xbN, ybN + fw * 1.4); c.lineTo(xbN, ybN + fw * 2); c.lineTo(xaN, yaN + fw * 2); c.closePath(); c.fill();
              c.strokeStyle = rgb(lit([250, 252, 255], .7), .4); c.lineWidth = Math.max(1, fw * .6); c.setLineDash([fw * (3 + 4 * hash(i, k + 811)), fw * (2 + 3 * hash(i, k + 812))]);
              c.beginPath(); c.moveTo(xaN, yaN - fw * 1.8); c.lineTo(xbN, ybN - fw * 1.8); c.stroke(); c.setLineDash([]);
            }
          }
          if (!o.lite && (night < .7 || gl)) {
             
            const nw = night > .7 || Math.abs(xbF - xaF) < 20 ? 0 : sea ? [5, 4, 4, 3, 2, 2, 1][k] : [3, 2, 2, 1, 1, 1, 1][k];
            const tw = .55 + .45 * Math.sin(now / 1400 + hash(i, k + 800) * 30);
            for (let pass = 0; pass < 2; pass++) {
              c.fillStyle = pass === 0 ? rgb(se.snow ? [236, 241, 246] : mix(hzc, [240, 248, 255], .55), (sea ? .2 : .26) * (.5 + .5 * tw) * (.35 + .65 * day)) : rgb(mix(seaDeep, [8, 20, 40], .35), .24);
              for (let j = pass; j < nw; j += 2) {
                const d = dF * Math.pow(dN / dF, hash(i * 13 + j, k + 720)), x = px(i - .5 + hash(i * 9 + j, k + 700), d), len = f * (14 + 56 * hash(i * 3 + j, k + 740)) / (d * 1000);
                c.fillRect(x - len / 2, py(wz, d), len, Math.max(1, f * .16 / (d * 1000)));
              }
            }
            if (se.snow && sea && k <= 4) {    
              c.fillStyle = rgb(lit([246, 249, 252], 1), .55 * (.4 + .6 * tw));
              for (let j = 0; j < 3; j++) { const d = dF * Math.pow(dN / dF, hash(i * 17 + j, k + 760)), x = px(i - .5 + hash(i * 19 + j, k + 780), d), len = f * (3 + 7 * hash(i + j, k + 790)) / (d * 1000); c.fillRect(x, py(wz, d), len, Math.max(1, f * .2 / (d * 1000))); }
            }
            if (!se.snow && sea && k >= 2 && k <= 5 && day > .1) {    
              c.fillStyle = rgb(mix([246, 250, 255], hzc, .25), (.5 - .05 * k) * (.4 + .6 * tw) * (.4 + .6 * day));
              for (let j = 0; j < 4; j++) { const d = dF * Math.pow(dN / dF, hash(i * 17 + j, k + 860)), x = px(i - .5 + hash(i * 19 + j, k + 880), d), len = f * (10 + 36 * hash(i + j, k + 890)) / (d * 1000); c.fillRect(x, py(wz, d), len, Math.max(1, f * .14 / (d * 1000))); }
            }
             
            if (gl) {
              const sg = W * .02 + (Math.max(ybN, yaN) - hz) * .5;
              if (gl.x > Math.min(xaF, xaN, xbF, xbN) - 3 * sg && gl.x < Math.max(xaF, xaN, xbF, xbN) + 3 * sg) {
                c.fillStyle = rgb(gl.col, gl.a * (.6 + .4 * Math.sin(now / 420 + hash(i, k + 480) * 40)));
                for (let j = 0, nj = (k <= 3 ? 24 : 10) * (1 + .5 * L.low); j < nj; j++) {
                  const d = dF * Math.pow(dN / dF, hash(i * 7 + j, k + 420)), x = px(i - .5 + hash(i * 5 + j, k + 400), d), y = py(wz, d), s2 = W * .02 + (y - hz) * .5, w = Math.exp(-(x - gl.x) * (x - gl.x) / (2 * s2 * s2));
                  if (hash(i * 11 + j, k + 440) < w * 1.6) { const len = (3 + (y - hz) * .09 * (.5 + hash(i * 3 + j, k + 460))) * (1 + L.low * 1.5); c.fillRect(x - len / 2, y, len, 1 + (y - hz) / 150); }
                }
              }
            }
          }
        }
        if (gnd) { gnd.moveTo(xaF, ya); gnd.lineTo(xbF, yb); gnd.lineTo(xbN, ybN); gnd.lineTo(xaN, yaN); gnd.closePath(); }
        if (k >= 3 && k <= 5 && 'fpg'.includes(cls) && !o.lite && Math.abs((yaN + ybN) - (ya + yb)) > 22 && Math.abs(xbF - xaF) > 3) late.push(() => {    
          const tall = Math.abs((yaN + ybN) - (ya + yb)) / 2, n = Math.min(9, Math.floor(tall / 7)), P4 = (u, v) => [(xaF + (xaN - xaF) * v) * (1 - u) + (xbF + (xbN - xbF) * v) * u, (ya + (yaN - ya) * v) * (1 - u) + (yb + (ybN - yb) * v) * u];
          for (const pass of [0, 1]) { c.strokeStyle = rgb(air(mix(col, pass ? lit([255, 250, 222], 1) : lit(se.snow ? [120, 146, 196] : [44, 62, 34]), .5), km), se.snow ? .2 : .26); c.lineWidth = pass ? 1 : 1.5; c.beginPath(); for (let r = 0; r < n; r++) { const v = Math.pow((r + .6) / n, 1.25), a = P4(0, v), b = P4(1, v); c.moveTo(a[0], a[1] + pass * 1.6); c.lineTo(b[0], b[1] + pass * 1.6); } c.stroke(); }
        });
        if (k >= 3 && cls === 'w' && !o.lite) late.push(() => {    
          const yT = (ya + yb) / 2, yB = (yaN + ybN) / 2, sF = f / (dF * 1000), sN = f / (Math.max(dN, km * .75) * 1000), tall = yB - yT, nR = Math.min(9, Math.floor(tall / Math.max(3.4, (sF + sN) * 3.6)));
          if (se.snow && nR >= 1) { c.fillStyle = rgb(air(lit([226, 232, 242], 1), km), .5); c.beginPath(); c.moveTo(xaF, ya); c.lineTo(xbF, yb); c.lineTo(xbN, ybN); c.lineTo(xaN, yaN); c.closePath(); c.fill(); }    
          if (nR >= 1 && Math.abs(xbF - xaF) > 2) for (let r = 0; r < nR; r++) {
            const v = (r + .75) / (nR + .5), sR = sF + (sN - sF) * v, xL = xaF + (xaN - xaF) * v, xR = xbF + (xbN - xbF) * v, yL = ya + (yaN - ya) * v, yR = yb + (ybN - yb) * v, cw = Math.max(2.6, sR * 8), n = Math.min(60, Math.ceil(Math.abs(xR - xL) / cw)), sgn = sx > 0 ? 1 : -1;
            for (const pass of [0, 1]) {
              c.beginPath();
              for (let q = 0; q < n; q++) {
                const h1 = hash(i * 61 + q + r * 17, k + 1810), h2 = hash(i * 67 + q + r * 19, k + 1820); if (se.snow && hash(i * 71 + q + r * 23, k + 1850) < .3) continue; const u = (q + .5 + (h1 - .5) * .7) / n, x = xL + (xR - xL) * u, y = yL + (yR - yL) * u + sR * 3 * (h2 - .5), ht = Math.max(3, sR * (11 + 7 * h1)), w = cw * (.5 + .22 * h2), con = h2 < .2 + .6 * hash(i >> 1, r + 1840), rx = ht * (.34 + .12 * h1), ry = ht * (.3 + .06 * h2);    
                if (pass) { if (con) { c.moveTo(x, y - ht); c.lineTo(x + sgn * w * .72, y); c.lineTo(x + sgn * w * .06, y); } else { const X2 = x + sgn * rx * .28, Y2 = y - ry * 1.25; c.moveTo(X2 + rx * .58, Y2); c.ellipse(X2, Y2, rx * .58, ry * .5, 0, 0, TWO_PI); } }
                else if (con) { c.moveTo(x, y - ht); c.lineTo(x + w * .72, y + 1); c.lineTo(x - w * .72, y + 1); } else { c.moveTo(x + rx, y - ry * .95); c.ellipse(x, y - ry * .95, rx, ry, 0, 0, TWO_PI); }
              }
              const t1 = .5 + .5 * hash(i >> 1, r + 1830), base = se.snow ? lit(mix([104, 104, 112], [70, 88, 88], t1), .5) : se.autumn ? lit(mix([150, 104, 46], [58, 88, 54], t1)) : se.late ? lit(mix([116, 98, 70], [66, 84, 62], t1)) : mix(col, lit([30, 62, 42]), .42 + .2 * t1);
              c.fillStyle = pass ? rgb(air(mix(base, se.snow ? lit([226, 234, 244], 1) : lit(se.autumn ? [226, 164, 74] : [150, 186, 100]), se.snow ? .3 : .24), km), se.snow ? .55 : .7) : rgb(air(base, km)); c.fill();
            }
          }
        });
        if (k >= 3 && (cls === 'w' || cls === 'b')) {          
          const wallU = ub === 'H' || ub === 'D' || ub === 'F' || ub === 'K' || ub === 'V';    
          const lift = cls === 'w' ? 15 : ub === 'H' ? 66 : ub === 'F' ? 42 : 6, d = Math.max(dN, km * .75), xa = px(i - .5, d), xb = px(i + .5, d), y1 = py(zz(i - .5, d), d), y2 = py(zz(i + .5, d), d), s = f / (d * 1000);
          if (CL) cy0 = Math.min(cy0, y1, y2) - s * lift * 1.6 - 4;    
          let wc2 = cls === 'w' ? mix(col, lit([36, 64, 50]), .35 + .3 * hash(i, k)) : mix(col, lit([120, 118, 122]), .5);
          if (cls === 'w' && night > .5 && !o.lite) wc2 = mix(wc2, [5, 9, 20], .45 * night * (1 - moonA * .5));    
          c.fillStyle = rgb(air(wc2, km));
           
           
          const cellW = Math.abs(xb - xa), dir = xb >= xa ? 1 : -1;
          if (wallU) {
            urbanWall(c, ub, i, k, xa, xb, y1, y2, ya, yb, s, km, col, UE);
          } else if (cls === 'w' && !o.lite && k <= 4 && cellW > 3 && s * 7 >= 1.6) {
             
            const topAt = t => y1 + (y2 - y1) * (t / (cellW || 1)), crowns = [];
            c.beginPath(); c.moveTo(xa - .6 * dir, Math.max(y1, ya) + 2);
            let t = 0, jj = 0;
            while (t < cellW) {
              const rr = hash(i * 31 + jj, k), wj = Math.max(3, s * 7 * (.7 + .6 * hash(i * 31 + jj, k + 5))), ht = s * lift * (.55 + .6 * rr), con = hash(i * 31 + jj, k + 9) < .5;
              const t1 = Math.min(cellW, t + wj), tm = (t + t1) / 2, ym = topAt(tm) - ht, xL = xa + dir * t, xM = xa + dir * tm, xR = xa + dir * t1, yv = topAt(t) - ht * (con ? .3 : .4);
              c.lineTo(xL, yv);
              if (con) c.lineTo(xM, ym - ht * .12); else { c.quadraticCurveTo(xL, ym, xM, ym); c.quadraticCurveTo(xR, ym, xR, topAt(t1) - ht * .4); }
              crowns.push(xM, con ? ym - ht * .12 : ym, t1 - t, ht, con ? 1 : 0);
              t = t1; jj++;
            }
            c.lineTo(xb + .6 * dir, Math.max(y2, yb) + 2); c.closePath(); c.fill();
            if (crowns.length && s * 7 >= 3) {
              const sgn = sx > 0 ? 1 : -1, base = air(wc2, km);
              const poly = (col, a, pick) => { c.fillStyle = rgb(col, a); c.beginPath(); for (let q = 0; q < crowns.length; q += 5) { const cx = crowns[q], ty = crowns[q + 1], cw = Math.abs(crowns[q + 2]), ch = crowns[q + 3], con = crowns[q + 4]; if (!pick(q, cw, con)) continue;
                const sd = pick.side || sgn; c.moveTo(cx, ty); c.lineTo(cx + sd * cw * .5, ty + ch * (con ? .8 : .55)); c.lineTo(cx, ty + ch * (con ? .8 : .95)); c.closePath(); } c.fill(); };
              const dark = mix(wc2, lit([12, 28, 24]), .42);
              const pk = (q, cw) => cw >= 3.4; const pd = (q, cw) => cw >= 3.4; pd.side = -sgn;
              if (se.snow) {    
                c.fillStyle = rgb(air(lit([236, 242, 250], 1), km), .72); c.beginPath();
                for (let q = 0; q < crowns.length; q += 5) { const cx = crowns[q], ty = crowns[q + 1], cw = Math.abs(crowns[q + 2]), ch = crowns[q + 3]; if (cw < 3.4) continue; c.moveTo(cx, ty); c.lineTo(cx + cw * .46, ty + ch * .42); c.lineTo(cx - cw * .46, ty + ch * .42); c.closePath(); }
                c.fill();
                poly(air(dark, km), .4, pd);
              } else {
                poly(air(dark, km), .45, pd);
                poly(air(mix(wc2, se.autumn ? lit([232, 170, 70]) : lit([176, 208, 112]), se.autumn ? .4 : .3), km), .55 * (.4 + .6 * day), pk);
                if (se.autumn || se.late) {    
                  const pal = se.autumn ? [[214, 150, 52], [190, 76, 40], [226, 184, 60]] : [[150, 108, 62], [176, 128, 70]];
                  for (let q = 0; q < crowns.length; q += 5) { if (crowns[q + 4] || Math.abs(crowns[q + 2]) < 3.4) continue; const hq = hash(i * 7 + q, k + 12); if (hq > (se.autumn ? .6 : .3)) continue;
                    const pc = mix(pal[(hq * 10 | 0) % pal.length], [120, 108, 56], .18), ccx = crowns[q], cw = Math.abs(crowns[q + 2]), ch = crowns[q + 3], ty = crowns[q + 1];
                     
                    for (const [ps, sh, al] of [[0, -.26, .9], [1, .2, .7]]) { c.fillStyle = rgb(air(lit(mix(pc, sh < 0 ? [40, 34, 24] : [255, 226, 150], Math.abs(sh))), km), al); c.beginPath(); for (let v = 0; v < 5; v++) { const r1 = hash(i * 11 + q + v, k + 14), r2 = hash(i * 13 + q + v, k + 15), rr = cw * (ps ? .13 + .08 * r2 : .2 + .1 * r2), lx = ccx + (r1 - .5) * cw * .62 + (ps ? (sx > 0 ? 1 : -1) * cw * .1 : 0), ly = ty + ch * (.16 + .13 * v) - (ps ? cw * .08 : 0); c.moveTo(lx + rr, ly); c.arc(lx, ly, rr, 0, TWO_PI); } c.fill(); } }
                }
              }
            }
          } else if (cls === 'b' && !o.lite && k === 3 && cellW > 3 && s * 9 >= 2.5) {
             
            c.beginPath(); c.moveTo(xa - .6 * dir, Math.max(y1, ya) + 2);
            const nn = Math.max(2, Math.round(cellW / 4));
            for (let j = 0; j <= nn; j++) { const u = j / nn; c.lineTo(xa + (xb - xa) * u, y1 + (y2 - y1) * u - s * 5 * (.5 + .6 * hash(i * 31 + j, k))); }
            c.lineTo(xb + .6 * dir, Math.max(y2, yb) + 2); c.closePath(); c.fill();
            const WALL = [[226, 214, 190], [196, 178, 150], [172, 196, 214], [236, 232, 222], [208, 160, 128], [150, 170, 140]], ROOF = [[168, 66, 52], [72, 92, 124], [92, 120, 86], [120, 96, 84], [60, 66, 74]];
            let t = hash(i, k + 700) * s * 6;
            for (let jj = 0; t < cellW && jj < 6; jj++) {
              const hw = s * (8 + 7 * hash(i * 31 + jj, k + 710)), hh = s * (4 + 2.4 * hash(i * 31 + jj, k + 720)), gab = hash(i * 31 + jj, k + 730) < .6, rh = gab ? hw * .3 : hh * .12;
              const gap = s * (3 + 12 * hash(i * 31 + jj, k + 740)); if (hash(i * 31 + jj, k + 750) < .22) { t += hw + gap; continue; }
              const t1 = Math.min(cellW, t + hw), xL = xa + dir * t, xR = xa + dir * t1;
              const yg = y1 + (y2 - y1) * ((t + t1) / 2 / (cellW || 1)), wallC = air(lit(WALL[(hash(i * 31 + jj, k + 760) * WALL.length) | 0]), km), roofC = se.snow ? air(lit([236, 240, 248], 1), km) : air(lit(ROOF[(hash(i * 31 + jj, k + 770) * ROOF.length) | 0]), km);
              c.fillStyle = rgb(wallC); c.fillRect(Math.min(xL, xR), yg - hh, Math.abs(xR - xL), hh + 1.5);
              c.fillStyle = rgb(roofC); c.beginPath();
              if (gab) { c.moveTo(xL - dir * hw * .06, yg - hh); c.lineTo((xL + xR) / 2, yg - hh - rh); c.lineTo(xR + dir * hw * .06, yg - hh); } else { c.moveTo(xL - dir * hw * .05, yg - hh); c.lineTo(xL, yg - hh - rh); c.lineTo(xR, yg - hh - rh); c.lineTo(xR + dir * hw * .05, yg - hh); }
              c.closePath(); c.fill();
              if (s * 9 >= 3.5 && night < .5) { c.fillStyle = rgb(mix(wallC, [40, 54, 76], .55), .7); c.fillRect(Math.min(xL, xR) + Math.abs(xR - xL) * .2, yg - hh * .72, Math.abs(xR - xL) * .22, hh * .32); c.fillRect(Math.min(xL, xR) + Math.abs(xR - xL) * .58, yg - hh * .72, Math.abs(xR - xL) * .22, hh * .32); }
              t = t1 + gap;
            }
          } else {
            c.beginPath(); c.moveTo(xa - .6, Math.max(y1, ya) + 2);
            const n = Math.max(2, Math.round(Math.abs(xb - xa) / 4));
            for (let j = 0; j <= n; j++) { const u = j / n, r = hash(i * 31 + j, k); c.lineTo(xa + (xb - xa) * u, y1 + (y2 - y1) * u - s * (cls === 'w' ? lift * (.6 + .55 * r) : lift * (r < .5 ? .55 : 1))); }
            c.lineTo(xb + .6, Math.max(y2, yb) + 2); c.closePath(); c.fill();
          }
          if (cls === 'b' && night > .3 && !wallU) {
            c.fillStyle = `rgba(255,214,140,${Math.min(1, night * 1.2)})`; for (let j = 0; j < 5; j++) if (hash(i, k * 9 + j) < .7) c.fillRect(xa + (xb - xa) * hash(i, 60 + j + k), Math.min(y1, y2) - s * lift * .5 * hash(i, 70 + j), 1.4, 1.4);
            if (!o.lite) {    
              for (let j = 0; j < 12; j++) {
                const hh = hash(i * 17 + j, k + 1700); if (hh < .35) continue;
                const px2 = xa + (xb - xa) * hash(i * 13 + j, k + 1710), py2 = Math.min(y1, y2) + (Math.max(y1, y2) - Math.min(y1, y2)) * .3 - s * lift * .45 * hash(i * 19 + j, k + 1720), a2 = Math.min(1, night * 1.1) * (.45 + .55 * hash(i * 23 + j, k + 1730));
                c.fillStyle = `rgba(${hh > .8 ? '200,226,255' : hh > .55 ? '255,226,160' : '255,196,110'},${a2})`; c.fillRect(px2, py2, 1.3, 1.3);
                if (hh > .7) { c.fillStyle = `rgba(255,190,110,${a2 * .12})`; c.fillRect(px2 - 2, py2 - 2, 5.3, 5.3); }
              }
            }
          }
        }
         
         
         
         
        const gY = (u, dk) => { cpt(u, Math.log(dk / dF) / Math.log(dN / dF)); return Y; };
        if (k === 0 && !water && !iced && cls !== 'b' && cls !== 'p') {    
          for (let j = 0; j < (o.lite ? 13 : 26); j++) {
            const r1 = hash(i * 23 + j, 301), r2 = hash(i * 29 + j, 302), dk = dN + (dF - dN) * r2 * r2, x = px(i - .5 + r1, dk);
            if (x > -40 && x < W + 40) things.push({ type: 'tuft', x, dk, y: gY(r1, dk), r1, r2, r3: hash(i + j, 303), key: i * 31 + j, wood: cls === 'w' });
          }
        }
        if (k <= 3) {
          let cnt = cls === 'w' ? [16, 24, 26, 0][k] : cls === 'b' ? [2, 4, 5, 6][k] : (cls === 'f' || cls === 'p' || cls === 'g' || cls === 'G') ? 3 : 0;
           
          if (ub && ub !== 'L') cnt = ub === 'H' ? [1, 3, 3, 4][k] : ub === 'D' ? [4, 6, 8, 9][k] : ub === 'F' ? 1 + (hash(i, k + 1950) < .5 ? 1 : 0) : ub === 'P' ? 1 : ub === 'K' ? [6, 8, 8, 0][k] : 0;
          const pubs = cls === 'b' || k <= 2 ? pubAt(i, k, dN, dF) : null; if (pubs && ub === 'P') cnt = 0;    
           
          const rows = P.grove && cls === 'w' && k <= (o.lite ? 1 : 2) ? 'w' : (!o.lite || k <= 1) && cls === 'b' && (!ub || ub === 'L') ? 'b' : '';
          if (rows === 'w') cnt = [3, 3, 2][k]; else if (rows === 'b') cnt = 0;
          if (rows) depthRows(rows, i, k, dN, dF, gY);
          if (pubs) for (const b of pubs) {    
            const dk = clamp(b[2] / 1000, Math.max(dN, .05), dF * .99), u = clamp(b[0] / sc.step - i + .5, 0, 1), x = W / 2 + fwd * f * (b[0] - t.d) / dk; if (Math.abs(x - W / 2) > W * .5 + f * .04 / dk) continue;
            const h = [hash(Math.round(b[0] * 100), 1970), hash(b[2], 1971), hash(b[2], 1972)], th = { type: 'house', urb: 'P', pv: (b[3] === 's' ? [0, 1, 7][h[0] * 3 | 0] : b[3] === 'h' ? [2, 6][h[0] * 2 | 0] : 3), x, dk, y: gY(u, dk), r1: h[1], r2: h[0], r3: h[2], key: Math.round(b[0] * 1000) + 7 };
            things.push(th); pubNow.push([b, th]);
          }
          for (let j = 0; j < cnt; j += o.lite ? 2 : 1) {
            const r1 = hash(i * 13 + j, k + 1), r2 = hash(i * 17 + j, k + 31), r3 = hash(i * 19 + j, k + 61);
            let type = cls === 'w' ? 'tree' : cls === 'b' ? (ub === 'K' ? 'tree' : 'house') : null;
            if (type === 'house' && nearStop && k <= 1) continue;
             
            const dk = Math.max(dN + (dF - dN) * r2, cls === 'w' ? .024 + .012 * r1 : ub === 'K' ? .03 + .01 * r1 : ub === 'H' || ub === 'F' || ub === 'P' ? .05 + .03 * r1 : ub === 'D' ? .03 : 0), x = px(i - .5 + r1, dk); if (x < -80 || x > W + 80) continue;
            if (!type) { if (r3 < .1) type = 'tree'; else if (cls === 'f' && r3 < .16 && !se.snow && o.month >= 7 && o.month <= 10) type = 'roll'; else if (cls === 'f' && r3 > .93 && !se.snow && o.month >= 5 && o.month <= 10) type = 'cow'; else if (cls === 'f' && r3 > .975) type = 'barn'; }
            if (type) { const th = { type, sp: type === 'tree' && cls === 'w' && MD ? P.mapSpecies(MD, i, side, k, hash(i * 7 + j, 1291)) : '', x, dk, y: gY(r1, dk), r1, r2, r3, key: i * 7 + j }; if (type === 'house' && ub) { th.urb = ub; if (ub === 'H') th.cap = urbCap(i); } things.push(th); }    
          }
        }
        if ((ub === 'H' || ub === 'D') && k >= 1 && k <= 2 && !o.lite && hash(i, k + 1960) < (ub === 'D' ? .7 : .45)) {    
          const r1 = hash(i, k + 1961), r2 = hash(i, k + 1962), dk = dN + (dF - dN) * r2, x = px(i - .5 + r1, dk);
          if (x > -80 && x < W + 80) things.push({ type: 'tree', x, dk, y: gY(r1, dk), r1, r2, r3: hash(i, k + 1963), key: i * 7 + 99 });
        }
         
         
         
        if (!o.lite && k <= 3 && cls !== 'b' && cls !== 'r' && hash(i, k + 911) < (k === 0 ? .012 : .02)) {
          const r1 = hash(i, k + 912), r2 = hash(i, k + 913), dk = Math.max(.035, dN + (dF - dN) * r2), x = px(i - .5 + r1, dk);
           
          const ya = water ? py(Math.min(elevAt(i, dk), cls === 'S' ? 0 : 1e9), dk) : gY(r1, dk);
          if (x > -60 && x < W + 60 && ya < H * .78) things.push({ type: 'animal', x, dk, y: ya, r1, r2, r3: hash(i, k + 914), key: i * 11 + k, land: cls, water });
        }
      }
      for (const fn of late) fn();
      if (gnd && P.cloudShade && flagHere !== 't') {
        c.save(); c.clip(gnd);    
        const cs = k >= 5 ? 22 : 11, qA = Math.floor((i0 - half) / cs), qB = Math.ceil((i0 + half) / cs);
        for (let q = qA; q <= qB; q++) {
          if (hash(q, k + 970) > .6) continue; const ic = (q + .2 + .6 * hash(q, k + 975)) * cs, d0 = Math.sqrt(dN * dF) * (.85 + .35 * hash(q, k + 980)), Dz = Math.min(d0 * .3, (dF - dN) * .32), x = px(ic, d0), rx = f * (.2 + .3 * hash(q, k + 985)) / d0 * (k >= 5 ? 2 : 1);
          if (x + rx < -XL || x - rx > W + XL) continue; const ii = clamp(Math.round(ic), 0, sc.n - 1), y0 = py(elevAt(ii, d0 + Dz), d0 + Dz), y1 = py(elevAt(ii, d0 - Dz), d0 - Dz), ry = Math.abs(y1 - y0) / 2; if (ry < (k >= 4 ? 5 : 2)) continue;    
          P.cloudShade(c, x, (y0 + y1) / 2 + ry * .35, rx, Math.max(3, ry * 1.1), Math.min(1, shadeA), se.snow, hash(q, k + 990) < .5);
        }
        c.restore();
      }
      if (apD && !CL && apD.dA >= dN && apD.dA < dF) urbanAirport(c, apD.ap, { f, lit, air, se, night, sx, SK, step: sc.step, dA: apD.dA, px, gy: (ii, d) => py(elevAt(ii, d), d) });
      if (CL) {    
        c = c0; CL.g.setTransform(1, 0, 0, 1, 0, 0);
        CL.ok = !(P.bakeStats && P.bakeStats().misses !== cbm0); CL.key = farKey; CL.pos = pos; CL.eye = eye; CL.tb = Math.floor(now / 500);
        CL.y0 = Math.max(0, Math.floor(cy0)); CL.y1 = Math.min(CL.cv.height, Math.ceil(cy1));
        if (CL.y1 > CL.y0) c0.drawImage(CL.cv, 0, CL.y0, CL.cv.width, CL.y1 - CL.y0, -LM, CL.y0, CL.cv.width, CL.y1 - CL.y0);
        continue;
      }
       
      if (GM && k <= 3 && flagHere !== 't') {
        GM.c = c; GM.things = []; GM.dN = dN; GM.dF = dF; GM.half = half; GM.k = k;
        for (let q = things.length - 1; q >= 0; q--) { const th = things[q], big = th.type === 'grove' ? 5 : th.type === 'house' || th.type === 'barn' ? 5 : th.type === 'tree' ? 2 : .5; if (P.mapOn(GM, th.x, th.dk, big)) things.splice(q, 1); }
        P.mapGround(GM); for (const th of GM.things) things.push(th);
      }
      for (let q = things.length - 1; q >= 0; q--) { const th = things[q]; if ((th.type === 'cow' || th.type === 'roll' || th.type === 'barn') && th.y > H * .8) things.splice(q, 1); }    
      things.sort((a, b) => b.dk - a.dk);
      for (const th of things) P.thing(c, th, env);
      things.length = 0;
    }

    const cutHere = !o.lite && cutBank();
    if (labels.length && !cutHere) {
      const fs = Math.round(clamp(H * .056, 14, 19)), fk = o.frame != null ? o.frame : (P.opts || {}).frame, gb = P.frameGlass && fk && fk !== 'none' ? P.frameGlass(fk, W, H) : null, gT = gb ? gb.y + fs + 5 : H * .07 + fs; let used = [];    
      for (const q of labels) {
        const x = W / 2 + f * Math.tan(q.rel), y = hz - f * q.tn * veOf(q.z); if (q.row == null || o.still) q.row = Math.max(gT, y - fs * 1.9);    
        q.row += (Math.max(gT, y - fs * 1.9) - q.row) * .02; const tall = q.tower && y - gT < fs; if (!tall && y - gT < 3) { q.full = false; continue; }    
        c.font = `700 ${fs}px "IBM Plex Sans JP","Hiragino Sans","Noto Sans JP",sans-serif`; const w1 = textW(q.n, fs); c.font = `500 ${Math.round(fs * .88)}px "IBM Plex Sans JP","Hiragino Sans","Noto Sans JP",sans-serif`; const m = q.tower ? '' : q.z.toLocaleString('en-US') + 'm', w2 = textW(m, Math.round(fs * .88)), ww = (w1 + (m ? w2 + 5 : 0)) / 2, xl = gb ? gb.x : 0, xr = gb ? gb.x + gb.w : W, lx = clamp(x, Math.min(W / 2, xl + ww + 8), Math.max(W / 2, xr - ww - 8));    
         
        const hit = yy => used.some(u => Math.abs(u[0] - lx) < u[1] + ww + (q.full ? 22 : 8) && Math.abs(u[2] - yy) < fs * 1.25); let lv = q.lv || 0, yT = 0, ok = false;
        for (const v of [lv, 1 - lv]) { yT = tall ? gT + v * fs * 1.4 : Math.max(gT, Math.min(q.row, y - fs)) - v * fs * 1.4; if (v && yT < gT) { yT += v * fs * 1.4 * 2; if (y - yT < 3) continue; } if (!hit(yT)) { ok = true; q.lv = v; break; } }
        if (o.still && !ok) continue; q.full = !ok; if (!ok) { yT = q.yT == null ? yT : q.yT; } else { q.yT = q.yT == null || o.still ? yT : q.yT + (yT - q.yT) * .12; yT = q.yT; used.push([lx, ww, yT]); }
        if (q.a <= .01) continue;
        c.globalAlpha = q.a * q.a * (3 - 2 * q.a); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; if (!tall) { c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x, yT + 5); c.stroke(); }
        c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(18,36,64,.62)'; c.lineWidth = fs * .26; c.fillStyle = 'rgba(255,255,255,.98)';
        if (m) { c.strokeText(m, lx - ww + w1 + 5, yT); c.fillText(m, lx - ww + w1 + 5, yT); } c.textAlign = m ? 'right' : 'center'; const nx = m ? lx - ww + w1 : lx; c.font = `700 ${fs}px "IBM Plex Sans JP","Hiragino Sans","Noto Sans JP",sans-serif`; c.strokeText(q.n, nx, yT); c.fillText(q.n, nx, yT); c.textAlign = 'left'; c.globalAlpha = 1;    
      }
    }
     
    if (night > .6 && se.snow && !o.lite && !farSea) {
      for (let b = 0; b < 4; b++) { c.fillStyle = `rgba(176,196,240,${(.1 + .03 * moonA) * night * (1 - b * .22)})`; c.fillRect(0, hz - 1 + b * H * .018, W, H * .018 + 1); }
      c.fillStyle = `rgba(214,226,255,${.12 * night})`; c.fillRect(0, hz - .5, W, 1.5);
    } else if (night > .6 && !o.lite && moonA < .5) {    
      for (let b = 0; b < 3; b++) { c.fillStyle = `rgba(70,98,160,${.07 * night * (1 - b * .3)})`; c.fillRect(0, hz - 1 - (b + 1) * H * .012, W, H * .012 + 1); }
    }
    {    
      let tg = 0; if (night > .5 && !o.lite) { for (let di = -12; di <= 12; di += 3) for (let kk = 2; kk <= 6; kk++) if (land(i0 + di, kk) === 'b') tg += urbAt && urbAt(i0 + di, kk) === 'H' ? 2 : 1; tg = Math.min(1, tg / 14); }
      if (tg > .08) { const ga = tg * night * (se.snow ? .2 : .13); for (let b = 0; b < 4; b++) { c.fillStyle = `rgba(255,186,112,${ga * (1 - b * .24)})`; c.fillRect(0, hz - 2 - b * H * .012, W, H * .012 + 1); } if (se.snow) { c.fillStyle = `rgba(255,196,140,${ga * .5})`; c.fillRect(0, hz + 1, W, H * .03); } }
    }
     
     
    const RL = P.rail, iNow = Math.round(pos), flNow = sc.flag[ci(iNow)] || '', stepDir = t.dir ? -1 : 1;
     
    let mouth = null;
    { const b = Math.floor(pos), ta = sc.flag[ci(b)] === 't', tb = sc.flag[ci(b + 1)] === 't', x = W / 2 + fwd * (b + .5 - pos) * sc.step * 1000 * W / 24; if (ta !== tb && x > -W * .06 && x < W * 1.06) { let key = tb ? b + 1 : b; while (key > 0 && sc.flag[key - 1] === 't') key--; mouth = { x, right: tb === (fwd > 0), key }; } }    
    let spanI = iNow, exitKm = null, enterKm = null;
    if (flNow === 't' || flNow === 'b') {
      while (spanI > 0 && sc.flag[spanI - 1] === flNow) spanI--;
      if (flNow === 't') {
        for (let j = 1; j <= 40; j++) { if (sc.flag[ci(iNow + j * stepDir)] !== 't') { exitKm = j * sc.step; break; } }
        for (let j = 1; j <= 40; j++) { if (sc.flag[ci(iNow - j * stepDir)] !== 't') { enterKm = j * sc.step; break; } }
      }
    }
    const nearLand = land(i0, 0), R = RL && { noRoad: eraNow() === '76',
      c, W, H, hz, f, fwd, ahead: fwd, d: t.d, v: t.v || 0, eyeZ: eye, py, lit, air, day, night, L, se, now: o.now, lite: !!o.lite, lightKey,
      landNear: nearLand === 'r' || nearLand === 'o' ? land(i0, 1) : nearLand, flag: flNow === 'c' || (mouth && flNow === 't') ? '' : flNow, exitKm, enterKm, spanKey: spanI,
      did: !!(XD && XD.did(i0)), urbNear: urbAt ? urbAt(i0, 0) : '',    
    };
    if (RL) { if (flNow !== 't' || mouth) { if (GM) GM.c = c; const cutV = GM && P.mapCut(GM); RL.verge(R); if (cutV) c.restore(); if (GM) { GM.c = c; P.mapFront(GM); } RL.poles(R); }
       
      const gt = GM && P.mapGate(MD, t.d, GM.flag, sc.step, .22); P.near = { gate: gt && flNow !== 't' ? (gt[0] - t.d) * (t.dir ? -1 : 1) * 1000 : null, ax: fwd * (t.dir ? -1 : 1), bridge: flNow === 'b', pass: 0, t: performance.now() };    
      if (o.passing && o.passing.length && flNow !== 't' && P.passTrain) P.near.pass = P.passTrain({ c, W, H, f, hz, se, lit, air, night, ahead: fwd * (t.dir ? -1 : 1) }, o.passing);
    } else {
     
    const yv = py(eye - 3.1, .007);
    const verge = lit(se.snow ? [232, 236, 242] : [112, 104, 92], se.snow ? 1 : 0);
    const gv = c.createLinearGradient(0, yv - 10, 0, yv + 14); gv.addColorStop(0, rgb(verge, 0)); gv.addColorStop(1, rgb(verge, .9));
    c.fillStyle = gv; c.fillRect(0, yv - 10, W, H - yv + 10);
    if (se.snow) {    
      const bd = .013, yb0 = py(eye - 3.1, bd), sw = .0025, mA = Math.floor(t.d / sw) - Math.ceil(W / 2 / (f * sw / bd)) - 2, mB = mA + Math.ceil(W / (f * sw / bd)) + 5;
      const px2 = m => W / 2 + fwd * f * (m * sw - t.d) / bd;
      if (yb0 < H + 40) {
        c.beginPath(); c.moveTo(px2(mA), yb0 + 3);
        let ex = px2(mA), ey = py(eye - 3.1 + .6, bd); c.lineTo(ex, ey);
        for (let m = mA + 1; m <= mB; m++) { const nx = px2(m), ny = py(eye - 3.1 + .55 + .9 * hash(m, 330), bd); c.quadraticCurveTo(ex, ey, (ex + nx) / 2, (ey + ny) / 2); ex = nx; ey = ny; }
        c.lineTo(px2(mB), yb0 + 3); c.closePath();
        c.fillStyle = rgb(U.sunlit(lit([240, 244, 250], 1), L, .5)); c.fill();
        c.fillStyle = rgb(lit([140, 164, 206], 1), .34); c.fillRect(0, yb0 - f * .35 / (bd * 1000), W, f * .35 / (bd * 1000) + 3);
      }
    }
    const v = t.v || 0, streak = clamp(v / 100, 0, 1.2);
    const gc = se.snow ? [lit([214, 222, 236], 1), lit([160, 178, 206], 1)] : [lit([96, 112, 70]), lit([150, 150, 140]), lit([112, 108, 100])];
    for (let j = 0, nj = o.lite ? 90 : 64; j < nj; j++) {
      const dm = 5 + 60 * hash(j, 90) * hash(j, 94), y = py(eye - 3.1, dm / 1000); if (y > H) continue;
      const span = f * 40 / dm, x = ((hash(j, 91) * span - fwd * t.d * 1000 * f / dm) % span + span) % span - (span - W) / 2, r = hash(j, 92), grn = !se.snow && r < .38;
       
      if (dm > 8 || grn) { const cl0 = land(Math.round((t.d + fwd * (x - W / 2) * (dm / 1000) / f) / sc.step), dm < 87 ? 0 : 1); if (cl0 === 'S' || cl0 === 'l') continue; }
      c.fillStyle = rgb(se.snow ? gc[r < .5 ? 0 : 1] : grn ? gc[0] : r < .7 ? gc[1] : gc[2], .24 + .22 * hash(j, 93));
      const w = 6 + 110 * streak * (9 / dm);
      c.fillRect(x, y, grn ? w * .5 : w, 1 + 5 / dm);
      if (grn && !o.lite) { c.fillRect(x + w * .2, y - 2 - 40 / dm, 1 + 3 / dm, 2 + 40 / dm); c.fillRect(x + w * .36, y - 1 - 28 / dm, 1 + 3 / dm, 1 + 28 / dm); }    
    }
     
    {
      const sk = .0075, spk = .01, base = py(eye - 3.1, sk), sw = Math.max(3, f * .0001 / sk), sh = f * (se.snow ? .35 : .7) / (sk * 1000);
      for (let m = Math.round((t.d - .0055) / spk); m <= Math.round((t.d + .0055) / spk); m++) {
        const x = W / 2 + fwd * f * (m * spk - t.d) / sk; if (x < -20 || x > W + 20 || base > H + 4) continue;
        const cl1 = land(Math.round((t.d + fwd * (x - W / 2) * sk / f) / sc.step), 0); if (cl1 === 'S' || cl1 === 'l') continue;
        c.fillStyle = rgb(lit([236, 236, 228], .8)); c.fillRect(x - sw / 2, base - sh, sw, sh);
        c.fillStyle = rgb(lit([150, 150, 150], .5), .5); c.fillRect(x + sw * .15, base - sh, sw * .35, sh);    
        c.fillStyle = rgb(lit([206, 70, 56], .7), .9); c.fillRect(x - sw / 2, base - sh, sw, sw * .7);    
      }
    }
     
    const pk = .009, m0 = Math.round(t.d / .05), poleX = m => W / 2 + fwd * f * (m * .05 - t.d) / pk;
    const yArm = py(eye + 3.8, pk), wood = rgb(lit(se.snow ? [86, 74, 64] : [98, 80, 62]), .85);
    c.strokeStyle = rgb(lit([52, 50, 50]), .55); c.lineWidth = 1.1;
    for (let m = m0 - 2; m <= m0 + 1; m++) {        
      const xa = poleX(m), xb = poleX(m + 1); if (Math.max(xa, xb) < -10 || Math.min(xa, xb) > W + 10) continue;
      for (const dx of [-12, 12]) { c.beginPath(); c.moveTo(xa + dx, yArm - 2); c.quadraticCurveTo((xa + xb) / 2 + dx, yArm - 2 + Math.abs(xb - xa) * .035, xb + dx, yArm - 2); c.stroke(); }
    }
    c.lineCap = 'butt';
    for (let m = m0 - 1; m <= m0 + 1; m++) {
      const x = poleX(m); if (x < -30 || x > W + 30) continue;
      c.strokeStyle = wood; c.lineWidth = 4; c.beginPath(); c.moveTo(x, py(eye - 3.2, pk)); c.lineTo(x, py(eye + 4.6, pk)); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(x - 17, yArm); c.lineTo(x + 17, yArm); c.stroke();
      c.fillStyle = rgb(lit([226, 224, 216]), .9); for (const dx of [-12, 12]) c.fillRect(x + dx - 2, yArm - 5, 4, 5);
    }
    }
     
    const fl = sc.flag[Math.round(pos)];
    if (fl === 'b' && !(RL && RL.bridge(R))) {
      const bk = .0035, y1 = py(eye - 2.2, bk), y2 = py(eye - 3.1, bk);
      c.fillStyle = rgb(lit([92, 104, 110]), .9); c.fillRect(0, y1, W, 5); c.fillRect(0, y2, W, H - y2);
      c.strokeStyle = rgb(lit([92, 104, 110]), .8); c.lineWidth = 4;
      const sp = f * .006 / bk, off = ((fwd * t.d * 1000 / 6) % 1 + 1) % 1;
      for (let x = -off * sp - sp; x < W + sp; x += sp) { c.beginPath(); c.moveTo(x, y1); c.lineTo(x + sp * .5, y2); c.stroke(); }
    }
     
    if (o.stop) {
      const a = (o.stop.d - t.d) * (t.dir ? -1 : 1) * (o.win === 0 ? 1 : -1), hk = .0042, x = W / 2 + f * a / hk;
      if (Math.abs(a) < .09) {
        const yp = py(eye - 2.0, hk);
        c.fillStyle = rgb(lit(se.snow ? [226, 230, 236] : [176, 172, 164], .6)); c.fillRect(0, yp, W, H - yp);
        c.fillStyle = rgb(lit([238, 226, 120], .6)); c.fillRect(0, yp + 7, W, 4);
        if (x > -200 && x < W + 200) {
           
           
          const st = o.stop, kana = st.kana || '', ratio = kana ? .6 : .36, base = py(eye + .1, hk);
          let bw = Math.min(W * .28, 270), bh = bw * ratio;  
          const frKind = o.frame != null ? o.frame : (P.opts || {}).frame, glassBox = P.frameGlass && frKind && frKind !== 'none' ? P.frameGlass(frKind, W, H) : null;
          const signTop = glassBox ? glassBox.y + 3 : 4;
          if (base - bh < signTop) { bh = Math.max(20, base - signTop); bw = bh / ratio; }    
          const mini = bh < 64; if (mini) bw = Math.min(W * .28, bh / .42);    
          const by = base - bh, L = x - bw / 2;
          const ink = rgb(lit([28, 28, 26], .5)), font = (wt, px) => `${wt} ${Math.max(6, Math.round(px))}px ${FONT()}`;
          c.fillStyle = rgb(lit([70, 70, 72], .4)); c.fillRect(x - bw * .42, by + bh, 5, yp - by - bh); c.fillRect(x + bw * .42 - 5, by + bh, 5, yp - by - bh);
          c.fillStyle = rgb(lit([250, 250, 246], .75)); c.fillRect(L, by, bw, bh);
          c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink;
          if (!kana || mini) {    
            c.font = font(600, bh * .38); c.fillText(st.name, x, by + bh * .36, bw * .9);
            c.fillStyle = rgb(lit(st.ghost ? [91, 143, 192] : [58, 166, 81], .6)); c.fillRect(L, by + bh * .66, bw, bh * .09);
          } else {
            c.font = font(700, bh * .2); c.fillText(kana, x, by + bh * .17, bw * .9);
            c.font = font(700, bh * .1); c.fillText(st.name.split('').join(' '), x, by + bh * .34, bw * .6);
            const y0 = by + bh * .44, y1 = by + bh * .58, ym = (y0 + y1) / 2, ar = bh * .07, lx = L + bw * .05, rx = L + bw * .95;
            const goR = o.win === 0, right = goR ? st.next : st.prev, left = goR ? st.prev : st.next;
            c.fillStyle = rgb(lit(st.ghost ? [91, 143, 192] : [58, 166, 81], .6));
            c.beginPath(); c.moveTo(lx + (left ? ar : 0), y0); c.lineTo(rx - (right ? ar : 0), y0); c.lineTo(rx, right ? ym : y0); c.lineTo(rx - (right ? ar : 0), y1);
            c.lineTo(lx + (left ? ar : 0), y1); c.lineTo(lx, left ? ym : y1); c.closePath(); c.fill();
            c.fillStyle = rgb(lit([255, 255, 255], .7));
            if (left) { c.beginPath(); c.arc(lx + ar * 2.2, ym, bh * .035, 0, 6.3); c.fill(); }
            if (right) { c.beginPath(); c.arc(rx - ar * 2.2, ym, bh * .035, 0, 6.3); c.fill(); }
            c.font = font(700, bh * .08); c.fillText(st.roma || '', x, ym + bh * .005, bw * .6);
            c.fillStyle = ink;
            for (const [n, ax, al] of [[left, L + bw * .06, 'left'], [right, L + bw * .94, 'right']]) {
              if (!n) continue;
              c.textAlign = al; c.font = font(700, bh * .075); c.fillText(n.kana || n.name, ax, by + bh * .72, bw * .44);
              if (n.roma) { c.font = font(500, bh * .05); c.fillText(n.roma, ax, by + bh * .84, bw * .44); }
            }
            c.textAlign = 'center';
          }
        }
      }
    }
     
    const tn = mouth ? .5 : flNow === 't' ? 1 : 0;
    if (tn) {
      c.save(); if (mouth) { c.beginPath(); if (mouth.right) c.rect(mouth.x, 0, W, H); else c.rect(0, 0, mouth.x, H); c.clip(); }
      if (RL) RL.tunnel(mouth ? Object.assign({}, R, { flag: 't', spanKey: mouth.key }) : R, 1); else tunnel(c, W, H, t, 1, o, day);
      c.restore();
      if (mouth && RL && RL.mouth) RL.mouth(R, mouth.x, mouth.right, se.snow);
    }
     
     
     
    if (RL) {
      const OP = P.opts || {}, wOn = o.weather != null ? o.weather : OP.weather, fr = o.frame != null ? o.frame : OP.frame;
      if (P.air && wOn && !o.lite && tn < 1) { if (mouth) { c.save(); c.beginPath(); c.rect(mouth.right ? 0 : mouth.x, 0, mouth.right ? mouth.x : W, H); c.clip(); } P.air(R, wOn); if (mouth) c.restore(); }    
      if (fogA > 0 && tn < .5 && !warm.pic) {    
        const fg = c.createLinearGradient(0, 0, 0, H), w1 = lit([226, 234, 242], .5), w2 = lit([206, 214, 216], .5); fg.addColorStop(0, rgb(mix(SK.air, w1, .55))); fg.addColorStop(.58, rgb(mix(SK.bot, w1, .5))); fg.addColorStop(.66, rgb(mix(lit(se.snow ? [232, 238, 246] : se.grass), w2, .62))); fg.addColorStop(1, rgb(mix(lit(se.snow ? [220, 228, 240] : se.grass), w2, .5)));
        c.globalAlpha = fogA * fogA * (3 - 2 * fogA); c.fillStyle = fg; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      }
      if (P.guideCaption && P.guideHere && W >= 300 && t.r.kind !== 'subway') {    
        const iG = Math.round(pos), look = () => { let nb = false; for (let q = -3; q <= 3; q++) if (sc.flag[ci(iG + q)] === 'b') nb = true; let sea = false; for (let k = 0; k < 6; k++) if (land(iG, k) === 'S') sea = true; const lk = XD && XD.lakes.find(l => l.side === side && t.d >= l.from && t.d <= l.to), g = H0 ? [H0.x / 111.32 / HZD.cos, H0.y / 111.32] : [o.lon, o.lat];
          return g[0] ? P.guideHere({ lon: g[0], lat: g[1], wa, flag: sc.flag[ci(iG)], near: nb, lake: lk ? lk.name : '', sea, blocked: viewBlocked(t, sc, side, XD, null), cur: P.guideNow(), peaks: labels.filter(q => !q.tower && !q.full && q.a > .5).sort((a, b) => b.tn - a.tn).map(q => q.n) }) : null; };
        P.guideCaption(c, W, H, P.frameGlass && fr && fr !== 'none' ? P.frameGlass(fr, W, H) : null, look, t.r.id + side + t.dir, !!o.still, !guideOn || nearStop || !!(o.passing && P.near && P.near.pass > .3));
      }
      if (guideOn && !cutHere && flNow !== 't' && W >= 420 && P.sotoTag) {    
        let n = 0; for (const [b, th] of pubNow.sort((a, q) => a[1].dk - q[1].dk)) {
          const e = clamp(Math.min(th.x, W - th.x) / (W * .1), 0, 1); if (e <= 0 || n >= 2 || openness(sc, b[0], side, XD) < .3) continue; n++;
          c.globalAlpha = e; P.sotoTag(c, b[4], th.x, clamp(th.y - f * 17.5 / (th.dk * 1000), H * .11, hz - 6), W, H); c.globalAlpha = 1;
        }
      }
      if (dataOn && flNow !== 't' && P.sotoLabels && W >= 260) {    
        const gb = P.frameGlass && fr && fr !== 'none' ? P.frameGlass(fr, W, H) : { x: 0, y: 0, w: W, h: H }, old = SO && SO.land;
        P.sotoLabels(c, { W, H, top: gb.y, left: gb.x, right: gb.x + gb.w, era: eraNow(), now: (i, k) => (sc.now || sc).land[i * 14 + side * 7 + k], old: old ? (i, k) => old[i * 14 + side * 7 + k] : null,
          pt: (k, x) => { const km = sc.L[k], i = ci(Math.round(pos + (x - W / 2) * fwd * km / f / sc.step)); return { i, y: py(elevAt(i, km), km) }; } });
      }
      if (eraNow() !== 'now' && SO && P.sotoEra && H >= 110) P.sotoEra(c, W, H, P.frameGlass && fr && fr !== 'none' ? P.frameGlass(fr, W, H) : null, eraNow());
      RL.glass(R);
      if (P.frame && fr && fr !== 'none') P.frame(R, fr);
      if (warm.pic && !o.still) { if (fogA > 0) { c.globalAlpha = fogA * fogA * (3 - 2 * fogA); c.drawImage(warm.pic, 0, 0, W, H); c.globalAlpha = 1; } else warm.pic = null; }
      return;
    }
    const refl = Math.max(night > .3 ? (night - .3) / .7 * .9 : 0, tn * .45);
    if (refl > .02 && !o.lite) {
      c.fillStyle = `rgba(236,244,226,${.035 * refl})`;    
      for (let j = 0; j < 2; j++) { c.beginPath(); c.ellipse(W * (.3 + .4 * j), H * .06, W * .2, H * .035, 0, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(W * (.3 + .4 * j), H * .06, W * .12, H * .018, 0, 0, 6.3); c.fill(); }
    }
     
    const vg = c.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(0,0,0,.14)'); vg.addColorStop(.12, 'rgba(0,0,0,0)'); vg.addColorStop(.9, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.2)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
  }

  

  function tunnel(c, W, H, t, a, o, day = 1) {
    c.fillStyle = `rgba(9,12,17,${a})`; c.fillRect(0, 0, W, H);
    if (a < .5) return;
    const off = t.d / .04, sp = W / 2.2, sg = t.dir ? -1 : 1;
     
    const pm = W / 88;    
    c.fillStyle = `rgba(120,130,142,${.07 * a})`;
    for (let m = Math.floor(t.d / .008) - 7; m <= Math.floor(t.d / .008) + 8; m++) { const x = W / 2 + sg * (m * .008 - t.d) * 1000 * pm; if (x > -3 && x < W + 3) c.fillRect(x, H * .08, 1.5, H * .74); }
    for (let m = Math.floor(t.d / .05) - 1; m <= Math.floor(t.d / .05) + 1; m++) {
      const x = W / 2 + sg * (m * .05 - t.d) * 1000 * pm, w = pm * 4; if (x < -w || x > W + w) continue;
      c.fillStyle = `rgba(2,3,6,${.55 * a})`; c.fillRect(x - w / 2, H * .3, w, H * .52);
      c.fillStyle = `rgba(150,160,172,${.12 * a})`; c.fillRect(x - w / 2 - 1.5, H * .3, 1.5, H * .52); c.fillRect(x + w / 2, H * .3, 1.5, H * .52);
    }
    for (let m = Math.floor(off) - 2; m <= Math.floor(off) + 3; m++) {
      const x = W / 2 + (m - off) * sp * sg;
      const g = c.createRadialGradient(x, H * .2, 0, x, H * .2, H * .9); g.addColorStop(0, `rgba(255,226,170,${.42 * a})`); g.addColorStop(.06, `rgba(255,226,170,${.12 * a})`); g.addColorStop(1, 'rgba(255,226,170,0)');
      c.fillStyle = g; c.fillRect(x - H, 0, H * 2, H);
    }
    c.fillStyle = `rgba(60,66,74,${.5 * a})`; c.fillRect(0, H * .82, W, 2);
    c.fillStyle = `rgba(70,78,88,${.14 * a})`; c.fillRect(0, H * .27, W, 2);    
     
    const sc = t.r && get(t.r);
    if (sc) {
      const i0 = Math.round(t.d / sc.step), tr = t.dir ? -1 : 1;
      const fwdT = (o ? (o.win === 0 ? 1 : -1) : 1) * (t.dir ? -1 : 1);    
      const find = dir => { for (let s = 1; s <= 8; s++) { const i = i0 + dir * s; if (i < 0 || i >= sc.n) return 99; if (sc.flag[i] !== 't') return s; } return 99; };
      for (const [dir, k0] of [[tr, 1], [-tr, .45]]) {
        const s = find(dir); if (s > 8) continue;
        const g = Math.pow(1 - (s - 1) / 8, 1.6) * k0, right = fwdT * dir > 0, w = W * (.18 + .3 * g);
        const x0 = right ? W : 0, x1 = right ? W - w : w, gg = c.createLinearGradient(x0, 0, x1, 0), cc = day > .5 ? '190,214,236' : '96,112,150';
        gg.addColorStop(0, `rgba(${cc},${(.08 + .2 * day) * g * a})`); gg.addColorStop(1, `rgba(${cc},0)`);
        c.fillStyle = gg; c.fillRect(right ? W - w : 0, 0, w, H);
      }
    }
  }

  const WORDS = { w: '森の中', p: '田んぼ', f: '畑や牧草地', b: 'まちの中', r: 'まちの中', l: '川や湖のそば', g: '野はら', o: '野はら', s: '浜べ', S: '海ぞい', G: '野はら' };
   
  function windowAz(h, H0, t, win, heading) {
    const a = H0.a === H0.b ? H0.a - 1 : H0.a, hd = heading != null ? heading * Math.PI / 180 : Math.atan2(h.X[H0.b] - h.X[a], h.Y[H0.b] - h.Y[a]) + (t.dir ? Math.PI : 0);
    return hd + (win === 0 ? -1 : 1) * Math.PI / 2;
  }
   
  function peaksAt(t, sc, side, H0, h, wa, half, eye) {
    const pos = t.d / sc.step, fw = Math.sin(wa - Math.atan2(h.X[H0.b] - h.X[H0.a === H0.b ? H0.a - 1 : H0.a], h.Y[H0.b] - h.Y[H0.a === H0.b ? H0.a - 1 : H0.a])) > 0 ? -1 : 1;
    return P.mapPeaks({ x0: H0.x, y0: H0.y, cos: h.cos, eye, wa, half, sky: (b, az) => skyline(h, H0, b, az),
      near: nearTan(sc, side, eye, pos, fw) }).filter(p => woodTan(sc, side, eye, pos, fw, p.rel) < p.tn * .97);
  }
   
  function woodTan(sc, side, eye, pos, fw, rel) {
    let m = 0; for (let k = 2; k <= 5; k++) { const i = Math.round(pos + fw * sc.L[k] * Math.tan(rel) / sc.step); let n = 0; for (let q = -2; q <= 2; q++) if (sc.land[clamp(i + q, 0, sc.n - 1) * 14 + side * 7 + k] === 'w') n++; if (n < 3) continue; const a = clamp(i, 0, sc.n - 1) * 17 + 1 + side * 8, j = k === 2 ? 0 : k === 3 ? 1 : k === 4 ? 2 : 3; m = Math.max(m, (sc.elev[a + j] + 14 - eye) * Math.cos(rel) / (sc.L[k] * 1000)); }
    return m;
  }
  function nearTan(sc, side, eye, pos, fw) { return (az, rel, far) => { let m = 0; for (let j = 0; j < 5; j++) { if (far && sc.E[j] / Math.cos(rel) > far) break; const i = clamp(Math.round(pos + fw * sc.E[j] * Math.tan(rel) / sc.step), 0, sc.n - 1); m = Math.max(m, (sc.elev[i * 17 + 1 + side * 8 + j] - eye) * Math.cos(rel) / (sc.E[j] * 1000)); } return m; }; }
  

  const FL = { key: '', m: new Map(), t: 0, chk: 0, block: false };
   
  function openness(sc, d, side, XD) {
    const i = clamp(Math.round(d / sc.step), 0, sc.n - 1), at = k => sc.land[i * 14 + side * 7 + k]; if (sc.flag[i] === 't') return 0; if (at(0) === 'S' || at(1) === 'S') return 1; if (cutAt(sc, i) > 2) return 0;
    if (sc.flag[i] !== 'b' && XD && XD.n >= sc.n - 2 && [1, 2, 3].some(k => XD.urb(i, side, k) === 'H')) return .2;    
    const fo = forestAt(sc, i, side); if (fo) return fo === 1 ? .4 : sc.rail[i] - sc.elev[i * 17 + 1 + side * 8] > (sc.flag[i] === 'v' ? 6 : 22) ? .6 : 0;    
    return at(0) === 'b' && townAt(sc, i, side, XD) > .5 ? .2 : 1;
  }
  function viewBlocked(t, sc, side, XD, was) {
    const here = openness(sc, t.d, side, XD); if (sc.flag[clamp(Math.round(t.d / sc.step), 0, sc.n - 1)] === 't') return true; if (was === null) return here < .3;
    const span = Math.max(.12, (t.v || 0) * 6 / 3600), dir = t.dir ? -1 : 1; let op = 0; for (let q = 0; q <= 6; q++) if (openness(sc, t.d + dir * span * q / 6, side, XD) >= .3) op++;
    return was ? !(here >= .3 && op >= 5) : op === 0;
  }
  function farLabels(t, sc, side, H0, h, wa, W, f, eye, XD, still, towers, night) {
    const half = Math.atan(W / 2 / f), find = () => peaksAt(t, sc, side, H0, h, wa, half * .96, eye).filter(p => !night && !(P.guideBehind && P.guideBehind(p, towers))).slice(0, 6).concat(towers.filter(p => Math.abs(p.rel) < half * .96));
    if (still) { const bl = viewBlocked(t, sc, side, XD, null); return find().filter(p => !bl || p.tower).sort((a, b) => (b.tower ? 1 : 0) - (a.tower ? 1 : 0)).map(p => Object.assign({ a: 1 }, p)); }
    const now = performance.now() / 1000, dt = Math.min(.1, now - FL.t), key = t.r.id + eraNow() + '|' + side + '|' + t.dir; FL.t = now;
    if (FL.key !== key) { FL.key = key; FL.m.clear(); FL.chk = 0; FL.block = false; }
    if (now - FL.chk > .4) {
      FL.chk = now; FL.block = viewBlocked(t, sc, side, XD, FL.block);
      for (const p of find()) { const q = FL.m.get(p.n); if (q) { q.last = now; if (p.tower) Object.assign(q, { rel: p.rel, tn: p.tn }); } else FL.m.set(p.n, Object.assign({ a: 0, last: now }, p)); }
    }
    for (const [n, p] of FL.m) {
      const dx = p.lo * 111.32 * h.cos - H0.x, dy = p.la * 111.32 - H0.y, d = Math.hypot(dx, dy), az = Math.atan2(dx, dy) - wa; p.rel = Math.atan2(Math.sin(az), Math.cos(az)); p.d = d; p.tn = ((p.tower ? p.z0 + p.hgt : p.z) - .0683 * d * d - eye) / (d * 1000);
      p.want = !(FL.block && !p.tower) && !p.full && now - p.last < 2.5 && Math.abs(p.rel) < half * .97; p.a = clamp(p.a + (p.want ? dt / .8 : -dt / .8), 0, 1);
      if (p.a <= 0 && now - p.last > 3) FL.m.delete(n);
    }
    return [...FL.m.values()].filter(p => p.a > .01 || p.full).sort((a, b) => (b.tower ? 1 : 0) - (a.tower ? 1 : 0));    
  }
  

  const CW = { key: '', txt: '', t: 0, miss: 0 };
  function calmWords(t, win, rate = 1) {
    const now = performance.now() / 1000, key = t.r.id + eraNow() + '|' + win + '|' + t.dir, head = w => w.split(' ・ 標高')[0], land = w => head(w).replace(/、[^、]*(が見える|級の山|向こうに山)$/, ''), cur = words(t, win); if (!cur) return cur;
    const dir = t.dir ? -1 : 1, cnt = new Map(); for (let q = 0; q < 6; q++) { const d = t.d + dir * .16 * q; if (d < 0 || d > t.r.len) break; const w = head(words({ r: t.r, d, dir: t.dir }, win)), l = land(w), c = cnt.get(l) || { v: 0, w }; c.v += 1 - q * .08; if (w.length > c.w.length) c.w = w; cnt.set(l, c); }    
    let best = head(cur), bv = 0; for (const c of cnt.values()) if (c.v > bv) { bv = c.v; best = c.w; }
    { const c = best.split('、'), pk = c.findIndex(x => /が見える$/.test(x)); if (c.length > 3) best = [c[0], ...c.slice(1).filter((x, q) => q + 1 === pk || /海|湖/.test(x)).concat(c.slice(1).filter((x, q) => q + 1 !== pk && !/海|湖/.test(x))).slice(0, 2)].join('、'); }    
    const tun = head(cur) === 'トンネルの中', wasTun = CW.txt.startsWith('トンネルの中'); if (tun) best = head(cur);
    const hold = Math.max(3, 12 / Math.max(1, rate));
    if (CW.key !== key || tun !== wasTun || (now - CW.t > hold && land(best) !== land(CW.txt) && ++CW.miss >= 3)) { const e = cur.split(' ・ 標高')[1]; CW.key = key; CW.txt = best + (e ? ' ・ 標高' + e : ''); CW.t = now; CW.miss = 0; }
    else if (land(best) === land(CW.txt)) CW.miss = 0;
    return CW.txt;
  }
  function words(t, win, heading) {
    const sc = get(t.r); if (!sc) return sc === false || t.r.kind === 'subway' ? '地下を走っています' : '';
    const side = (win === 0) !== (t.dir === 1) ? 0 : 1, i = clamp(Math.round(t.d / sc.step), 0, sc.n - 1), fl = sc.flag[i];
    if (fl === 't') return 'トンネルの中';
    const at = k => sc.land[i * 14 + side * 7 + k];
    let near = at(1), s = WORDS[near === 'r' || near === 'o' ? at(2) : near] || '野はら';
    if (fl !== 'b') {    
      const XD = xtra(t.r.id);
      if (XD && XD.n >= sc.n - 2) {
        const km = i * sc.step, wnd = near === 'b' || near === 'r' || near === 'o';
        const ap = XD.airports.find(a => a.side === side && a.dist <= 1.5 && Math.abs(a.km - km) <= 1.5), lk = XD.lakes.find(l => l.side === side && km >= l.from && km <= l.to);
        if (lk) s = lk.name + 'のそば';
        else if (ap) s = /空港|飛行場/.test(ap.name) ? ap.name + 'の近く' : ap.name + '空港の近く';
        else if (wnd) {
          const cnt = {}; for (let k = 0; k < 3; k++) { const u = XD.urb(i, side, k); if (u) cnt[u] = (cnt[u] || 0) + 1; }
          const u = cnt.H >= 2 ? 'H' : cnt.F >= 2 ? 'F' : cnt.D >= 2 ? 'D' : cnt.K >= 2 ? 'K' : cnt.H ? 'H' : '';
          if (u === 'H') s = 'ビルの立つ街の中'; else if (u === 'D') s = '家の建てこむ街の中'; else if (u === 'F') s = '工場のそば'; else if (u === 'K') s = '公園のそば';
        }
      }
    }
    if (fl === 'b') s = '橋を渡っています';
    let sea = false, peak = 0;
    for (let k = 0; k < 7; k++) if (at(k) === 'S') sea = true;
    for (let j = 4; j < 8; j++) peak = Math.max(peak, sc.elev[i * 17 + 1 + side * 8 + j]);
     
    const forest = forestAt(sc, i, side), cut = cutAt(sc, i), XT = xtra(t.r.id), town = near === 'b' && at(0) === 'b' && townAt(sc, i, side, XT) > .55;
    let hill = 0; for (let j = 3; j < 8; j++) hill = Math.max(hill, (sc.elev[i * 17 + 1 + side * 8 + j] - sc.rail[i] - 3) / (sc.E[j] * 1000));    
    const place = /のそば$|の近く$/.test(s);    
    if (fl !== 'b' && cut > 3.2) s = '切り通しの中';
    else if (fl !== 'b' && forest === 2 && !place) s = (P.mapForestWord && P.map && P.mapForestWord(P.map(t.r.id), i, side) || '森') + 'が目の前';
    else {
      if (forest === 1 && fl !== 'b' && !place) s = '線路ぎわの林ごしに、' + (WORDS[at(2)] || '野はら');
      let mid = false; if (near !== 'b' && near !== 'r' && !place) for (let k = 2; k < 5; k++) if (at(k) === 'b') mid = true;
      if (mid && fl !== 'b') s += 'の先にまち';
      if (sea && near !== 'S') s += '、向こうに海';
      const rw = P.mapRoadWord && t.r.kind !== 'subway' && eraNow() !== '76' ? P.mapRoadWord(P.map(t.r.id), i, side) : ''; if (rw) s += '、' + rw;
      const HZ = getHorizon(t.r.id), hh = HZ && HZ.n > 1 && P.mapPeaks ? hzHere(HZ, t.d) : null, pk = hh ? peaksAt(t, sc, side, hh, HZ, windowAz(HZ, hh, t, win, heading), .56, sc.rail[i] + 3) : [];
      if (pk.length && !town) s += `、${pk.slice(0, 2).map(p => p.n).join('と')}が見える`;
      else if (peak - sc.rail[i] > 900 && !town) s += `、遠くに ${Math.round(peak / 100) * 100}m 級の山`;
      else if (hill > .05 && !town) s += '、向こうに山';
    }
    const e = Math.round(sc.rail[i] / 10) * 10;
    return s + (e >= 100 ? ` ・ 標高およそ ${e} m` : '');
  }
   
  function bestWindow(t) {
    const sc = base(t.r); if (!sc) return null;
    let a = 0, b = 0;
    for (let i = 0; i < sc.n; i += 5) for (let k = 2; k < 7; k++) { if ('Sl'.includes(sc.land[i * 14 + k])) a++; if ('Sl'.includes(sc.land[i * 14 + 7 + k])) b++; }
    const routeSide = b > a ? 1 : 0;
    return (routeSide === 0) !== (t.dir === 1) ? 0 : 1;
  }
   
   
   
   
  const RIB_TUNNEL = [20, 22, 28], RIB_WATER = [124, 172, 210];
  function ribbonColor(k, se, i) { return k === 'S' || k === 'l' ? RIB_WATER : ground(k, se, i, 2); }
  function ribbon(c, W, H, t, o) {
    const sc = get(t.r); c.clearRect(0, 0, W, H); if (!sc) return;
    const side = (o.win === 0) !== (t.dir === 1) ? 0 : 1, se = season(o.month);
    for (let x = 0; x < W; x++) {
      const u = t.dir ? 1 - x / W : x / W, i = clamp(Math.round(u * (sc.n - 1)), 0, sc.n - 1);
      c.fillStyle = rgb(sc.flag[i] === 't' ? RIB_TUNNEL : ribbonColor(sc.land[i * 14 + side * 7 + 2], se, i));
      c.fillRect(x, 0, 1, H);
    }
  }
  

  function profile(c, W, H, t, o) {
    const sc = get(t.r); c.clearRect(0, 0, W, H); if (!sc) return null;
    const S = summary(t.r), side = (o.win === 0) !== (t.dir === 1) ? 0 : 1, se = season(o.month);
    let gmax = S.zmax; for (let i = 0; i < sc.n; i += 3) gmax = Math.max(gmax, sc.elev[i * 17], sc.rail[i]);
    const top = Math.max(120, gmax * 1.08), base = H - 5, y = z => base - Math.max(0, z) / top * (base - 13);
    const idx = x => clamp(Math.round((t.dir ? 1 - x / (W - 1) : x / (W - 1)) * (sc.n - 1)), 0, sc.n - 1);
    for (let x = 0; x < W; x++) {
      const i = idx(x), k = sc.land[i * 14 + side * 7 + 2], g = Math.max(sc.elev[i * 17], sc.flag[i] === 't' ? sc.rail[i] + 12 : 0);
      c.fillStyle = rgb(ribbonColor(k, se, i)); const yy = Math.min(y(g), base - 3); c.fillRect(x, yy, 1, H - yy);
    }
    const sh = c.createLinearGradient(0, 0, 0, H); sh.addColorStop(.35, rgb(o.paper, 0)); sh.addColorStop(1, rgb(o.paper, .38));
    c.fillStyle = sh; c.fillRect(0, 0, W, H);
     
    c.lineWidth = 1.4; c.lineJoin = 'round';
    for (const tun of [false, true]) {
      c.beginPath(); let on = false;
      for (let x = 0; x < W; x++) { const i = idx(x), is = sc.flag[i] === 't'; if (is === tun) { const yy = Math.min(y(sc.rail[i]), base - 3) - 1; if (on) c.lineTo(x, yy); else { c.moveTo(x, yy); on = true; } } else on = false; }
      c.setLineDash(tun ? [2, 2] : []); c.strokeStyle = rgb(tun ? [250, 250, 246] : o.ink, tun ? .95 : .9); c.stroke();
    }
    c.setLineDash([]);
     
    if (S.zmax >= 150) {    
      const px = (t.dir ? 1 - S.topKm / (sc.step * (sc.n - 1)) : S.topKm / (sc.step * (sc.n - 1))) * (W - 1), label = `およそ ${Math.round(S.zmax / 10) * 10} m`;
      c.font = `600 10.5px ${o.font || 'sans-serif'}`; c.textBaseline = 'alphabetic'; const tw = textW(label, 10.5);
      c.textAlign = 'left'; c.fillStyle = rgb(o.ink, .8); c.fillText(label, clamp(px - tw / 2, 0, W - tw), 9.5);
    }
    if (o.at != null) { c.fillStyle = rgb(o.ink, .5); c.fillRect(Math.round(o.at * (W - 1)), 12, 1, H - 12); }
    return S;
  }
   
  const sums = {};
  function summary(route) {
    const sc = base(route); if (!sc) return null;
    if (sums[route.id]) return sums[route.id];
    let zmax = -1, topI = 0, tn = 0, tk = 0, bn = 0, sea = 0, prev = '';
    const land = {}; let cells = 0;
    for (let i = 0; i < sc.n; i++) {
      const f = sc.flag[i]; if (f !== 't' && sc.rail[i] > zmax) { zmax = sc.rail[i]; topI = i; }    
      if (f === 't') { tk++; if (prev !== 't') tn++; } else if (f === 'b' && prev !== 'b') bn++; prev = f;
      let s = false;
      for (let sd = 0; sd < 2; sd++) for (let k = 0; k < 4; k++) { const ch = sc.land[i * 14 + sd * 7 + k]; if (ch === 'S') { if (k < 3) s = true; } else { land[ch] = (land[ch] || 0) + 1; cells++; } }
      if (s && f !== 't') sea++;
    }
    for (const k in land) land[k] = land[k] / cells;
    return sums[route.id] = { km: sc.step * (sc.n - 1), zmax, topKm: topI * sc.step, tunnels: tn, tunnelKm: tk * sc.step, bridges: bn, seaKm: sea * sc.step, land, points: sc.n };
  }
   
  function around(route, km) {
    const sc = base(route); if (!sc) return null;
    const i0 = clamp(Math.round(km / sc.step), 0, sc.n - 1), h = Math.round(1 / sc.step), land = {}; let cells = 0, sea = false;
    for (let i = Math.max(0, i0 - h); i <= Math.min(sc.n - 1, i0 + h); i++)
      for (let sd = 0; sd < 2; sd++) for (let k = 0; k < 4; k++) { const ch = sc.land[i * 14 + sd * 7 + k]; if (ch === 'S') sea = true; else { land[ch] = (land[ch] || 0) + 1; cells++; } }
    for (const k in land) land[k] /= cells;
    return { z: sc.rail[i0], land, sea };
  }
   
  function ribbonColors(m) { const se = season(m), land = {}; for (const k of 'pfwgbrlsSGo') land[k] = ribbonColor(k, se, 0); return { tunnel: RIB_TUNNEL, land }; }
  

  const AH = {};
  function ahead(t, at) {
    const id = t.r.id + '/' + t.dir; if (AH[id]) return AH[id];
    const sc = base(t.r), D = window.RAIL_GUIDE, h = getHorizon(t.r.id), XD = P.extra ? P.extra(t.r.id) : null; if (!sc || h === null || (P.extra && XD === null)) return null;
    const out = [], n = sc.n, st = sc.step, dir = t.dir ? -1 : 1, winOf = side => (side === 1) !== (t.dir === 1) ? 1 : 0, order = f => { for (let q = 0; q < n; q++) f(dir > 0 ? q : n - 1 - q); };
    const near = (T, i, slack) => { const g = at(i * st); let b = null, m = 1; for (const r of T || []) { const d = Math.hypot((r[2] - g[0]) * 111.32 * Math.cos(g[1] * Math.PI / 180), (r[3] - g[1]) * 111.32) / (r[4] + slack); if (d < m) { m = d; b = r; } } return b; };
     
    const runs = (ok, gap, f) => { let a = -1, z = -1, miss = 0; order(i => { if (ok(i)) { if (a < 0) a = i; z = i; miss = 0; } else if (a >= 0 && ++miss > gap) { f(a, z, (Math.abs(z - a) + 1) * st); a = -1; miss = 0; } }); if (a >= 0) f(a, z, (Math.abs(z - a) + 1) * st); };
    const kmS = v => v < 1 ? `約${Math.round(v * 10) * 100}m` : `約${v < 10 ? v.toFixed(1) : Math.round(v)}km`;
    if (D) {
      runs(i => sc.flag[i] === 't', 0, (a, z, km) => { const m = near(D.tunnels, Math.round((a + z) / 2), 0); if (km >= .4 || m) out.push({ d: a * st, kind: 'トンネル', name: m ? m[0] : 'トンネル', sub: m ? m[1] : `長さ${kmS(km)}`, win: -1 }); });
      runs(i => sc.flag[i] === 'b', 3, (a, z) => { const m = near(D.rivers, Math.round((a + z) / 2), .2); if (m) out.push({ d: a * st, kind: '川', name: m[0], sub: m[1], win: -1 }); });
      const seen = {}; order(i => { if (i % 2) return; const m = near(D.places, i, 0); if (m && !seen[m[0]]) { seen[m[0]] = 1; let w = -1; if (m[5]) { const g = at(i * st), q = at(clamp(i + dir * 3, 0, n - 1) * st), hd = Math.atan2((q[0] - g[0]) * Math.cos(g[1] * Math.PI / 180), q[1] - g[1]), a = Math.atan2((m[2] - g[0]) * Math.cos(g[1] * Math.PI / 180), m[3] - g[1]); w = Math.sin(a - hd) > 0 ? 1 : 0; } out.push({ d: i * st, kind: '名所', name: m[0], sub: m[1], win: w }); } });
    }
    for (const side of [0, 1]) {
      runs(i => { if (openness(sc, i * st, side, XD) < .3) return false; for (let k = 0; k < 5; k++) if (sc.land[i * 14 + side * 7 + k] === 'S') return true; return false; }, 6, (a, z, km) => { if (km < .8) return; const g = at((a + z) / 2 * st), m = P.guideSea && P.guideSea(g[0], g[1]); out.push({ d: a * st, kind: '海', name: m ? m[0] : '海', sub: `${kmS(km)}のあいだ、海ぞい`, win: winOf(side) }); });
      if (XD) for (const l of XD.lakes) if (l.side === side && l.name) out.push({ d: dir > 0 ? l.from : l.to, kind: '湖', name: l.name, sub: D && D.lakes[l.name] || '', win: winOf(side) });
      if (h && P.mapPeaks) {    
        const got = {}; for (let q = 0; q < n; q += Math.max(1, Math.round(1 / st))) {
          const i = dir > 0 ? q : n - 1 - q; if (openness(sc, i * st, side, XD) < .3) continue;
          const H0 = hzHere(h, i * st), w = winOf(side), wa = windowAz(h, H0, t, w), eye = sc.rail[i] + 3, tt = { r: t.r, d: i * st, dir: t.dir };
          for (const p of peaksAt(tt, sc, side, H0, h, wa, .4, eye)) if (!got[p.n] && p.tn > .025 && D && D.peaks[p.n]) { got[p.n] = 1; out.push({ d: i * st, kind: '山', name: p.n, sub: D.peaks[p.n], win: w }); }
          const fw = (w === 0 ? 1 : -1) * (t.dir ? -1 : 1);
          if (P.guideTowers) for (const T of P.guideTowers({ x0: H0.x, y0: H0.y, cos: h.cos, eye, wa, half: .5, near: nearTan(sc, side, eye, i, fw) })) if (!got[T.n]) { got[T.n] = 1; out.push({ d: i * st, kind: '名所', name: T.n, sub: `高さ${T.hgt}m`, win: w }); }
        }
      }
    }
    const pr = d => dir > 0 ? d : -d; out.sort((a, b) => pr(a.d) - pr(b.d));
     
    const kept = []; for (const e of out) if (!kept.some(q => q.name === e.name && (Math.abs(q.d - e.d) < 3 || e.kind === '山' && q.win === e.win))) kept.push(e);
    return AH[id] = kept;
  }
   
  const SD = {};
  function compare(t) {
    const id = t.r.id + '/' + t.dir; if (SD[id]) return SD[id]; const sc = base(t.r); if (!sc) return null;
    const one = side => { const land = {}; let c = 0, sea = 0; for (let i = 0; i < sc.n; i++) { if (sc.flag[i] === 't') continue; let s = false; for (let k = 0; k < 5; k++) { const l = sc.land[i * 14 + side * 7 + k]; if (l === 'S') s = true; else if (k < 3) { land[l] = (land[l] || 0) + 1; c++; } } if (s && openness(sc, i * sc.step, side, null) >= .3) sea++; } for (const k in land) land[k] /= c || 1; return { sea: sea * sc.step, land }; };
    const a = one(0), b = one(1); return SD[id] = t.dir ? [b, a] : [a, b];
  }
   
  function people(t, win) { const sc = base(t.r), S = sc && sotoOf(t.r.id, sc); return S ? S.pop(clamp(Math.round(t.d / sc.step), 0, sc.n - 1), (win === 0) !== (t.dir === 1) ? 0 : 1) : null; }
   
  const PL = {};
  function peopleLine(t) {
    const id = t.r.id; if (PL[id]) return PL[id]; const sc = base(t.r), S = sc && sotoOf(id, sc); if (!S) return null;
    const a = []; for (let i = 0; i < sc.n; i += 5) a.push([i * sc.step, ...S.line(i)]); return PL[id] = a;
  }
  window.RailScenery = { withView, ahead, compare, people, peopleLine, draw, words, calmWords, bestWindow, ribbon, ribbonColors, profile, summary, around, ready: r => !!base(r) };
})();
