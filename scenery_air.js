

(() => {
  'use strict';
  const P = window.RailSceneryParts;
  P.opts = P.opts || { weather: true, frame: 'none' };
  const U = P.u, hash = U.hash, clamp = U.clamp, sm = U.sm, mix = U.mix, rgb = U.rgb;
  const HOUR = 3600e3, DAY = 24 * HOUR, BLK = 4 * HOUR, FADE = 10 * 60e3, JST = 9 * HOUR;

   
   
   
   
  function blockAmt(k, m, e) {
    const winter = m === 12 || m <= 3, rare = m === 11 || m === 4;
    if (!winter && !rare) return 0;
    const day = Math.floor(k / 6), snowy = hash(day, 7770) < (winter ? .45 : .12);
    const p = winter ? (snowy ? .7 : .25) : (snowy ? .5 : .0);
    if (!p) return 0;
    const on = sm((p * (1 - .72 * (e || 0)) - hash(k, 7771)) / .05 + .5); if (on <= 0) return 0;    
    const r = hash(k, 7772), a = on * (r < .35 ? .28 : r < .75 ? .62 : 1);
    return rare ? Math.min(a, .5) : a;
  }
  function snowAmount(tj, m, e) {
    const x = tj / BLK, kk = Math.round(x), s = sm((tj - kk * BLK) / FADE + .5);
    const a0 = blockAmt(kk - 1, m, e), a1 = blockAmt(kk, m, e);
    return a0 + (a1 - a0) * s;
  }

   
   
  const LAY = [
    { n: 110, Z: 130, fall: 16, sway: 4, k: 1.2 },
    { n: 80, Z: 45, fall: 42, sway: 8, k: 1 },
    { n: 44, Z: 11, fall: 100, sway: 14, k: 1.3 },
  ];
  for (let l = 0; l < 3; l++) {
    const n = LAY[l].n; LAY[l].hx = new Float32Array(n); LAY[l].hy = new Float32Array(n); LAY[l].hk = new Float32Array(n); LAY[l].hp = new Float32Array(n); LAY[l].hf = new Float32Array(n); LAY[l].hs = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      LAY[l].hx[i] = hash(i, 8100 + l); LAY[l].hy[i] = hash(i, 8200 + l); LAY[l].hk[i] = .72 + .56 * hash(i, 8300 + l);
      LAY[l].hp[i] = 6.283 * hash(i, 8400 + l); LAY[l].hf[i] = .5 + 1.3 * hash(i, 8500 + l); LAY[l].hs[i] = hash(i, 8600 + l);
    }
  }
  const NLEAF = 6, NFLUFF = 7, NDUST = 64;
  const LEAFC = [[236, 192, 64], [228, 136, 44], [190, 58, 38], [156, 104, 56], [214, 164, 52], [200, 96, 40]];

   
  const nearCache = new Map(), bandCache = new Map();
  let fluffSp = null, dustSp = null;
  const cv = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e; };
  const q = v => Math.round(v / 12) * 12;
  const colKey = col => q(col[0]) + ',' + q(col[1]) + ',' + q(col[2]);
  function nearSprites(col) {    
    const key = colKey(col); let s = nearCache.get(key); if (s) return s;
    if (nearCache.size > 20) nearCache.clear();
    s = [16, 24, 34].map(d => {
      const e = cv(d, d), g = e.getContext('2d'), r = d / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, rgb(col, .95)); gr.addColorStop(.4, rgb(col, .62)); gr.addColorStop(.75, rgb(col, .2)); gr.addColorStop(1, rgb(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, d, d); return e;
    });
    nearCache.set(key, s); return s;
  }
  function bandSprite(col, W, bh) {    
    const key = colKey(col) + '|' + W + 'x' + bh; let s = bandCache.get(key); if (s) return s;
    if (bandCache.size > 10) bandCache.clear();
    s = cv(W, bh); const g = s.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, bh);
    gr.addColorStop(0, rgb(col, 0)); gr.addColorStop(.45, rgb(col, .55)); gr.addColorStop(.7, rgb(col, 1)); gr.addColorStop(1, rgb(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, bh); bandCache.set(key, s); return s;
  }
  const veilCache = new Map();
  function veilSprite(col, W, h) {    
    const key = colKey(col) + '|' + W + 'x' + h; let s = veilCache.get(key); if (s) return s;
    if (veilCache.size > 10) veilCache.clear();
    s = cv(W, h); const g = s.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, rgb(col, 1)); gr.addColorStop(.55, rgb(col, .62)); gr.addColorStop(1, rgb(col, .22));
    g.fillStyle = gr; g.fillRect(0, 0, W, h); veilCache.set(key, s); return s;
  }
  function fluffSprite() {    
    if (fluffSp) return fluffSp;
    const e = cv(24, 24), g = e.getContext('2d'), gr = g.createRadialGradient(12, 12, 0, 12, 12, 11);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 24, 24);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = .9; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .2 * hash(i, 8801), L = 7.5 + 3 * hash(i, 8802); g.moveTo(12 + Math.cos(a) * 1.5, 12 + Math.sin(a) * 1.5); g.lineTo(12 + Math.cos(a) * L, 12 + Math.sin(a) * L); }
    g.stroke(); g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.arc(12, 12, 1.8, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(176,160,120,.7)'; g.beginPath(); g.arc(12 + 1, 12 + 1, .9, 0, 6.283); g.fill();
    return fluffSp = e;
  }
  function dustSprite() {    
    if (dustSp) return dustSp;
    const e = cv(15, 15), g = e.getContext('2d'), gr = g.createRadialGradient(7.5, 7.5, 0, 7.5, 7.5, 7);
    gr.addColorStop(0, 'rgba(255,252,236,1)'); gr.addColorStop(.25, 'rgba(255,246,214,.7)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 15, 15);
    g.fillStyle = 'rgba(255,255,244,.9)'; g.fillRect(7, 1, 1, 13); g.fillRect(1, 7, 13, 1);
    return dustSp = e;
  }

   
  const states = new WeakMap();
  function stateOf(c) {
    let s = states.get(c);
    if (!s) { s = { t: null, T: 0, vs: 0, sgn: 1, dPrev: null, ox: [0, 0, 0], oy: [0, 0, 0], gate: 1, leaf: 0, fluff: 0, bf: 0, dust: 0, lox: 0, loy: 0, fox: 0, foy: 0, dox: 0 }; states.set(c, s); }
    return s;
  }

   
  const WHITE = [240, 245, 253], PINK = [255, 200, 210], BLUE = [176, 194, 244];
  function flakeColor(R) {
    const alt = R.L && R.L.sun ? R.L.sun.alt : .6;
    let base = WHITE;
    const k = sm(1 - Math.abs(alt - .02) / .2);
    if (k > 0) base = mix(WHITE, mix(PINK, BLUE, clamp(-alt / .12, 0, 1)), k * .75);
    return base;
  }

  P.airInfo = (nowMs, month, e) => ({ snow: snowAmount(nowMs + JST, month, e), dustDay: hash(Math.floor((nowMs + JST) / DAY), 7790) < .2 });    

   
  P.air = (R, mode) => {
    const c = R.c, W = R.W, H = R.H, st = stateOf(c), pn = performance.now();
    let dt = st.t == null ? 0 : (pn - st.t) / 1000; st.t = pn; dt = clamp(dt, 0, .05);
     
    st.gate += ((R.flag === 't' ? 0 : 1) - st.gate) * Math.min(1, dt * (R.flag === 't' ? 9 : 1.6));
    const m = R.se ? R.se.m : 1, tj = (R.now != null ? R.now : Date.now()) + JST, forced = typeof mode === 'string' ? mode : null;
     
    let snow = 0, leaves = 0, fluff = 0, bf = 0, dust = 0;
    const dayIdx = Math.floor(tj / DAY), hr = (tj % DAY) / HOUR, ln = R.landNear, dom = new Date(tj).getUTCDate();
    const auto = !forced;
    if (auto || forced.startsWith('snow')) {
      snow = auto ? snowAmount(tj, m, R.L && R.L.wx ? R.L.wx.E : 0) : forced === 'snow1' ? .28 : forced === 'snow2' ? .62 : forced === 'snow3' ? 1 : Math.max(snowAmount(tj, m, R.L && R.L.wx ? R.L.wx.E : 0), .62);
    }
    if (auto || forced === 'leaves') {
      const aut = m === 10 || (m === 11 && dom <= 10), blk = Math.floor(tj / (3 * HOUR)), on = aut && hash(blk, 7810) < (m === 10 ? .5 : .3);
      leaves = forced ? 1 : on && ln === 'w' ? 1 : 0;
    }
    if (auto || forced === 'fluff') {
      const blk = Math.floor(tj / (3 * HOUR)), on = m === 5 && hash(blk, 7820) < .35 && R.day > .5;
      fluff = forced ? 1 : on && 'gofGlp'.includes(ln) ? 1 : 0;
    }
    if (auto || forced === 'butterfly') {
      bf = forced ? 1 : (m >= 6 && m <= 8 && R.day > .6 && 'gofG'.includes(ln)) ? 1 : 0;
    }
    if (auto || forced === 'dust') {
      if (forced) dust = 1;
      else if ((m === 12 || m <= 2) && hr < 11 && hash(dayIdx, 7790) < .2) {
        const alt = R.L && R.L.sun ? R.L.sun.alt : -1;
        dust = sm(alt / .04) * sm((.27 - alt) / .05) * (1 - clamp(snowAmount(tj, m, R.L && R.L.wx ? R.L.wx.E : 0) * 12, 0, 1));
      }
    }
     
    const a = Math.min(1, dt * .8), b = Math.min(1, dt * .6);
    st.leaf += (leaves - st.leaf) * a; st.fluff += (fluff - st.fluff) * a; st.bf += (bf - st.bf) * b; st.dust += (dust - st.dust) * b;
    const g = st.gate, active = snow * g > .01 || st.leaf * g > .02 || st.fluff * g > .02 || st.bf * g > .02 || st.dust * g > .02;
    if (!active) { st.dPrev = R.d; return; }

     
    const vk = R.v || 0;
    st.vs += (vk - st.vs) * Math.min(1, dt * 4);
    if (st.dPrev != null && Math.abs(R.d - st.dPrev) > 1e-7) st.sgn = R.d > st.dPrev ? 1 : -1;
    st.dPrev = R.d;
    const flow = -R.fwd * st.sgn, u = st.vs / 3.6, f = R.f, sc = Math.max(.6, W / 960);
    st.T += dt;
    const T = st.T, wind = 1.1 * Math.sin(T * .17 + 1) + .4 * Math.sin(T * .43);    
    const col0 = flakeColor(R), night = R.night != null ? R.night : 1 - R.day;

    c.save();
    if (snow * g > .01) drawSnow(R, st, snow * g, dt, flow, u, wind, sc, T, col0, night);
    if (st.dust * g > .02) drawDust(R, st, st.dust * g, dt, flow, u, sc, T, night);
    if (st.fluff * g > .02) drawFluff(R, st, st.fluff * g, dt, flow, u, wind, sc, T);
    if (st.leaf * g > .02) drawLeaves(R, st, st.leaf * g, dt, flow, u, wind, sc, T);
    if (st.bf * g > .02) drawButterflies(R, st.bf * g, sc, T, !!forced);
    c.restore();
  };

  const mod = (x, p) => ((x % p) + p) % p;

  function drawSnow(R, st, amt, dt, flow, u, wind, sc, T, col0, night) {
    const c = R.c, W = R.W, H = R.H, f = R.f, hz = R.hz, ex = .022;
     
    const day = R.day != null ? R.day : 1;
     
    if (hz > 8) {
      const sv = amt < .28 ? amt / .28 * .25 : amt < .62 ? .25 + (amt - .28) / .34 * .35 : .6 + (amt - .62) / .38 * .2;
      const alt = R.L && R.L.sun ? R.L.sun.alt : .6, dk = sm(1 - Math.abs(alt - .02) / .2);
      const vc = R.lit(dk > 0 ? mix([204,212,224], [220,196,202], dk * .8) : [204,212,224], 1);
      c.globalAlpha = sv; c.drawImage(veilSprite(vc, W, Math.min(H, Math.round(hz))), 0, 0); c.globalAlpha = 1;
    }
    const fogCol = R.lit([232, 238, 247], 1);
    if (amt > .04) {
      const bh = Math.round(H * .4), y0 = Math.round(hz - bh * .66);
      c.globalAlpha = Math.min(.48, .05 + .45 * amt) * (.6 + .4 * day);
      c.drawImage(bandSprite(fogCol, W, bh), 0, y0);
      c.globalAlpha = 1;
    }
    const lit = R.lit(col0, 1);
     
    const nearCol = night > .3 ? mix(lit, [255, 238, 204], clamp((night - .3) / .5, 0, 1) * .85) : lit;
    const vis = [clamp(1 - night * 1.05, .04, 1), clamp(1 - night * .9, .08, 1), 1];
    const cnt = [LAY[0].n * clamp(amt * 1.35, 0, 1), LAY[1].n * amt, LAY[2].n * Math.pow(amt, 1.4)];
    for (let l = 0; l < 3; l++) {
      const La = LAY[l], n = Math.ceil(cnt[l] - 1e-6); if (n <= 0 || vis[l] < .03) continue;
       
      const vx = flow * f * u / La.Z + f * wind / La.Z * .7, vy = La.fall * sc;
      st.ox[l] += vx * dt; st.oy[l] += vy * dt;
      const ox = st.ox[l], oy = st.oy[l], PX = W + 48, PY = H + 48, swayA = La.sway * sc;
      const sx = vx * ex, sy = vy * ex, len = Math.hypot(sx, sy);
      const col = l === 2 ? nearCol : lit;
      if (l === 0) {    
        const still = Math.abs(sx) < 1.8;
        for (let pass = 0; pass < 2; pass++) {    
          c.fillStyle = pass ? rgb(col, .92 * vis[0]) : rgb(mix(col, [104, 130, 184], .75), .3 * vis[0]); c.beginPath();
          for (let i = 0; i < n; i++) {
            const x = mod(La.hx[i] * PX - ox + swayA * Math.sin(T * La.hf[i] + La.hp[i]), PX) - 24, y = mod(La.hy[i] * PY + oy * La.hk[i], PY) - 24, hs = La.hs[i];
            if (!pass && hs < .5) continue;
            if (still) { const r = (1 + 1.2 * hs) * sc, o = pass ? 0 : .9; c.moveTo(x + o + r, y + o); c.arc(x + o, y + o, r, 0, 6.283); }
            else { const s2 = Math.max(2, Math.round((1.6 + 1.4 * hs) * sc)), w = Math.max(s2, Math.min(8, Math.abs(sx))), o = pass ? 0 : 1; c.rect(Math.round(sx < 0 ? x : x - w) + o, Math.round(y) + o, w, s2); }
          }
          c.fill();
        }
      } else if (l === 1) {    
        if (len < 3) {    
          c.fillStyle = rgb(col, .88 * vis[1]); c.beginPath(); const r = 2.1 * sc;
          for (let i = 0; i < n; i++) {
            const x = mod(La.hx[i] * PX - ox + swayA * Math.sin(T * La.hf[i] + La.hp[i]), PX) - 24, y = mod(La.hy[i] * PY + oy * La.hk[i], PY) - 24;
            c.moveTo(x + r, y); c.arc(x, y, r * (.8 + .5 * La.hs[i]), 0, 6.283);
          }
          c.fill();
        } else {
        c.lineCap = 'round';
        for (let pass = 0; pass < 1; pass++) {
          c.strokeStyle = rgb(col, .88 * vis[1]); c.lineWidth = 3.2 * sc; c.beginPath();
          for (let i = pass, nn = Math.ceil(n * .75); i < nn; i++) {    
            const x = mod(La.hx[i] * PX - ox + swayA * Math.sin(T * La.hf[i] + La.hp[i]), PX) - 24, y = mod(La.hy[i] * PY + oy * La.hk[i], PY) - 24;
            c.moveTo(x, y); c.lineTo(x - sx * La.hk[i] * .8, y - sy * .8);
          }
          c.stroke();
        }
        }
      } else {    
        if (len < 7) {
          const sp = nearSprites(col); c.globalAlpha = .8;
          for (let i = 0; i < n; i++) {
            const x = mod(La.hx[i] * PX - ox + swayA * Math.sin(T * La.hf[i] + La.hp[i]), PX) - 24, y = mod(La.hy[i] * PY + oy * La.hk[i], PY) - 24;
            const si = La.hs[i] < .45 ? 0 : La.hs[i] < .8 ? 1 : 2, d = sp[si].width * (sc > 1.4 ? 1.4 : 1);
            c.drawImage(sp[si], Math.round(x - d / 2), Math.round(y - d / 2), d, d);
          }
          c.globalAlpha = 1;
        } else {
          c.lineCap = 'round';
          for (let pass = 0; pass < 2; pass++) {
            c.strokeStyle = rgb(col, (pass ? .22 : .52)); c.lineWidth = (pass ? 5.5 : 2.6) * sc * (pass ? 1 : .9); c.beginPath();
            const k = Math.min(1, 46 * sc / len) * .9;
            for (let i = pass; i < n; i += 2) {
              const x = mod(La.hx[i] * PX - ox + swayA * Math.sin(T * La.hf[i] + La.hp[i]), PX) - 24, y = mod(La.hy[i] * PY + oy * La.hk[i], PY) - 24;
              const kk = k * (.55 + .45 * La.hs[i]);
              c.moveTo(x, y); c.lineTo(x - sx * kk, y - sy * kk);
            }
            c.stroke();
          }
        }
      }
    }
  }

   
  function drawDust(R, st, k, dt, flow, u, sc, T, night) {
    const c = R.c, W = R.W, H = R.H, f = R.f, sp = dustSprite();
    st.dox += flow * f * u / 70 * dt;
    const sx = R.L && R.L.sun ? .5 + .42 * U.sunX(R.L) : .5, PX = W + 40, PY = H + 40;
    for (let i = 0; i < NDUST; i++) {
      const x = mod(hash(i, 8900) * PX - st.dox + 6 * sc * Math.sin(T * .35 + i * 1.7), PX) - 20, y = mod(hash(i, 8901) * PY + 3 * sc * T * (.4 + hash(i, 8902)) + 5 * sc * Math.sin(T * .5 + i), PY) - 20;
      const tw = Math.pow(Math.max(0, Math.sin(T * (1.1 + 1.5 * hash(i, 8903)) + 6.28 * hash(i, 8904))), 2);
      const near = .4 + .6 * clamp(1 - Math.abs(x / W - sx) * 1.3, 0, 1), al = k * tw * near * .95; if (al < .03) continue;
      const d = (9 + 10 * hash(i, 8905)) * sc;
      c.globalAlpha = al; c.drawImage(sp, Math.round(x - d / 2), Math.round(y - d / 2), d, d);
    }
    c.globalAlpha = 1;
  }

   
  function drawFluff(R, st, k, dt, flow, u, wind, sc, T) {
    const c = R.c, W = R.W, H = R.H, f = R.f, sp = fluffSprite(), Z = 9;
    st.fox += (flow * f * u / Z + f * wind / Z * .6) * dt;
    const PX = W + 60, day = clamp((R.day - .4) / .4, 0, 1);
    for (let i = 0; i < NFLUFF; i++) {
      const x = mod(hash(i, 8950) * PX - st.fox * (.8 + .4 * hash(i, 8951)), PX) - 30;
      const y = R.hz + H * (.08 + .4 * hash(i, 8952)) + 12 * sc * Math.sin(T * (.9 + .6 * hash(i, 8953)) + i * 2.1) + 6 * sc * Math.sin(T * 2.3 + i);
      const d = (20 + 14 * hash(i, 8954)) * sc * (i < 2 ? 1.2 : 1);
      c.globalAlpha = k * day; c.drawImage(sp, Math.round(x - d / 2), Math.round(y - d / 2), d, d);
    }
    c.globalAlpha = 1;
  }

   
  function drawLeaves(R, st, k, dt, flow, u, wind, sc, T) {
    const c = R.c, W = R.W, H = R.H, f = R.f, Z = 10;
    st.lox += (flow * f * u / Z + f * wind / Z * .5) * dt; st.loy += 34 * sc * dt;
    const PX = W + 80, PY = H + 80, n = Math.max(1, Math.round(NLEAF * .5 + NLEAF * .5 * hash(Math.floor((R.now || 0) / (3 * HOUR)), 7830)));
    for (let i = 0; i < n; i++) {
      const sw = Math.sin(T * (1.2 + .8 * hash(i, 9000)) + 6.28 * hash(i, 9001));
      const x = mod(hash(i, 9002) * PX - st.lox * (.75 + .5 * hash(i, 9003)) + 26 * sc * sw, PX) - 40;
      const y = mod(hash(i, 9004) * PY + st.loy * (.7 + .6 * hash(i, 9005)), PY) - 40;
      const rot = T * (.8 + hash(i, 9006)) + 6.28 * hash(i, 9007) + .9 * sw, sq = .6 + .4 * Math.abs(Math.cos(T * (1.1 + hash(i, 9008)) + i * 1.3));
      const L = (8.5 + 5 * hash(i, 9009)) * sc, col = R.lit(LEAFC[(hash(i, 9010) * LEAFC.length) | 0], 1);
      c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(rot); c.globalAlpha = k * .95;
      c.fillStyle = rgb(col, 1); c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(-L * .1, -L * .95 * sq, L, 0); c.quadraticCurveTo(-L * .1, L * .95 * sq, -L, 0); c.fill();
      c.strokeStyle = rgb(mix(col, [90, 50, 30], .5), .55); c.lineWidth = .8; c.beginPath(); c.moveTo(-L * 1.2, 0); c.lineTo(L * .8, 0); c.stroke();
      c.restore();
    }
    c.globalAlpha = 1;
  }

   
  function drawButterflies(R, k, sc, T, forced) {
    const c = R.c, W = R.W, H = R.H, f = R.f, dm = 38, cs = forced ? .035 : .5, span = W / f * dm / 1000 * .75;
    const c0 = Math.floor((R.d - span) / cs), c1 = Math.floor((R.d + span) / cs);
    for (let cell = c0; cell <= c1; cell++) {
      if (hash(cell, 9100) >= (forced ? .7 : .125)) continue;
      const nb = hash(cell, 9101) < .4 ? 2 : 1;
      for (let j = 0; j < nb; j++) {
        const ph = 6.28 * hash(cell, 9110 + j), wx = (cell + hash(cell, 9120 + j)) * cs;
         
        const wd = wx + .03 * Math.sin(T * .31 + ph);
        const x = W / 2 + R.fwd * f * (wd - R.d) * 1000 / dm + 16 * sc * Math.sin(T * 1.4 + ph);
        if (x < -20 || x > W + 20) continue;
        const y = R.hz + H * (.07 + .12 * hash(cell, 9130 + j)) - 10 * sc * (.5 + .5 * Math.sin(T * 1.1 + ph)) + 5 * sc * Math.sin(T * 3.1 + ph * 2);
        const sz = 12 * sc, w = sz * (.25 + .75 * Math.abs(Math.cos(T * 10 + ph)));
        const wing = R.lit([248, 248, 240], 1), sh = R.lit([170, 172, 160], 1), dir = Math.cos(T * .8 + ph) > 0 ? 1 : -1;
        c.globalAlpha = k * .95; c.fillStyle = rgb(sh, 1);
        c.beginPath(); c.ellipse(x - w * .5 * dir, y + 1, w * .5, sz * .42, -.5 * dir, 0, 6.283); c.ellipse(x + w * .5 * dir, y + 1, w * .5, sz * .42, .5 * dir, 0, 6.283); c.fill();
        c.fillStyle = rgb(wing, 1);
        c.beginPath(); c.ellipse(x - w * .5 * dir, y, w * .46, sz * .38, -.5 * dir, 0, 6.283); c.ellipse(x + w * .5 * dir, y, w * .46, sz * .38, .5 * dir, 0, 6.283); c.fill();
        c.fillStyle = rgb(R.lit([60, 56, 50], 1), 1); c.fillRect(Math.round(x), Math.round(y - sz * .22), 1, Math.round(sz * .5));
      }
    }
    c.globalAlpha = 1;
  }
})();
