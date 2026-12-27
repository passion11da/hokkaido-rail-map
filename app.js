 
(() => {
  'use strict';
  const D = window.RAIL_DATA;
  const KM = 111.32, COS = Math.cos(43.5 * Math.PI / 180), DAY = 86400;
  const $ = id => document.getElementById(id);
  let fontCache = null, fontAt = 0; const FONT = () => { const now = performance.now(); if (!fontCache || now - fontAt > 3000) { fontCache = getComputedStyle(document.body).fontFamily; fontAt = now; } return fontCache; };
  const cv = $('map'), cx2 = cv.getContext('2d');

   
  function decode(flat) {
    const n = flat.length / 2, X = new Float64Array(n), Y = new Float64Array(n);
    let x = 0, y = 0;
    for (let i = 0; i < n; i++) { x += flat[2 * i]; y += flat[2 * i + 1]; X[i] = x * 1e-5 * COS; Y[i] = y * 1e-5; }
    return { X, Y, n };
  }
  const coast = D.coast.map(decode);
  const tracks = D.tracks.map(t => ({ ...decode(t.p), name: t.n, kind: t.k, gone: !!t.g }));
  const labels = D.labels.map(l => ({ name: l[0], x: l[1] * COS, y: l[2], ghost: !!l[3] }));

  const KIND = {
    local:     { label: '普通列車', color: [255, 196, 107], dayColor: [212, 118, 14], r: 2.6, dwell: 40, pen: 45 },
    rapid:     { label: '快速',     color: [255, 214, 140], dayColor: [226, 150, 20], r: 2.8, dwell: 40, pen: 45 },
    express:   { label: '特急',     color: [255, 240, 205], dayColor: [200, 58, 44], r: 3.4, dwell: 60, pen: 60 },
    shinkansen:{ label: '新幹線',   color: [150, 240, 215], dayColor: [0, 140, 122], r: 3.6, dwell: 60, pen: 90 },
    subway:    { label: '地下鉄',   color: [140, 180, 255], dayColor: [44, 98, 214], r: 1.9, dwell: 25, pen: 20, city: true },
    tram:      { label: '路面電車', color: [205, 170, 255], dayColor: [128, 78, 204], r: 1.7, dwell: 20, pen: 15, city: true },
    ghost:     { label: 'ありし日の列車(2005年ごろ)', color: [191, 227, 255], dayColor: [74, 124, 176], r: 2.8, dwell: 40, pen: 45 },
  };
  const hm = s => { const [h, m] = s.split(':').map(Number); return h * 3600 + m * 60; };
  function rnd(seed) { let t = seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }

   
  const KATA = document.documentElement.dataset.kata || '';
   
   
  

  const COMPANY = KATA && KATA !== 'ima' ? {
    'subway-namboku': [[120, 220, 120], [0, 128, 0]], 'subway-tozai': [[255, 196, 100], [226, 136, 0]], 'subway-toho': [[130, 190, 255], [0, 112, 224]],
    'sapporo-tram': [[110, 228, 190], [0, 150, 112]], 'e-sapporo-tram': [[110, 228, 190], [0, 150, 112]],
    'hakodate-tram': [[255, 140, 160], [214, 24, 58]], 'isaribi': [[140, 190, 240], [36, 109, 172]],
  } : {};
  const JR_LINE = [[150, 208, 92], [64, 138, 34]];    
   
  const TRACK_COMPANY = KATA && KATA !== 'ima' ? { '南北線': 'subway-namboku', '東西線': 'subway-tozai', '東豊線': 'subway-toho', '1条線': 'sapporo-tram', '山鼻線': 'sapporo-tram', '山鼻西線': 'sapporo-tram', '都心線': 'sapporo-tram', '本線': 'hakodate-tram', '大森線': 'hakodate-tram', '宝来・谷地頭線': 'hakodate-tram', '湯の川線': 'hakodate-tram', '道南いさりび鉄道線': 'isaribi' } : {};
  const LANDUSE = KATA === 'c' || /[?&]land=1/.test(location.search);
  const RELIEF = KATA && KATA !== 'ima' && window.RAIL_RELIEF ? (() => {
    const R = window.RAIL_RELIEF, im = new Image(); im.src = R.img;
    let lu = null; if (LANDUSE && R.land) { lu = new Image(); lu.src = R.land; }
    return { ...R, im, lu };
  })() : null;
  const HIST = window.RAIL_HISTORY || null;    
   
  let dayK = '', dayN = null; const DAYS = D.days || { h: [], s: [] };
  function setDay(ms) { const n = Math.floor((ms / 1000 + 9 * 3600) / 86400); if (n === dayN) return; dayN = n; const d = new Date(n * 864e5), k = d.toISOString().slice(0, 10).replace(/-/g, ''), w = d.getUTCDay(); dayK = DAYS.s.includes(k) ? 's' : DAYS.h.includes(k) || w === 0 || w === 6 ? 'h' : ''; }
  const routes = D.routes.concat(HIST ? HIST.routes : []).map((r, ri) => {
    const g = decode(r.p), cum = new Float64Array(g.n);
    for (let i = 1; i < g.n; i++) cum[i] = cum[i - 1] + Math.hypot(g.X[i] - g.X[i - 1], g.Y[i] - g.Y[i - 1]) * KM;
    const len = cum[g.n - 1], sc = len / r.km, K = KIND[r.kind];
    const stops = r.stops.map(s => ({ name: s[0], d: Math.min(len, s[1] * sc) }));
    const dwell = r.dwell || K.dwell;
     
    let spd = r.speed;
    if (r.minutes) { const run = r.minutes * 60 - (stops.length - 2) * dwell - (stops.length - 1) * K.pen; if (run > 60) spd = len / run * 3600; }
    const mk = r => [0, 1].map(dir => {    
      const st = dir ? stops.map(s => ({ name: s.name, d: len - s.d })).reverse() : stops;
      const tl = [{ name: st[0].name, d: st[0].d, arr: 0, dep: 60 }];
      const fits = x => x && x.length === st.length, A = r.at && fits(r.at[dir]) ? r.at[dir] : null;    
      const table = A => { const o = [tl[0]]; for (let i = 1; i < st.length; i++) { const e = i === st.length - 1, w = 60 + A[i]; o.push({ name: st[i].name, d: st[i].d, arr: e ? w : w - dwell, dep: e ? w + 45 : w }); } return o; };
      if (A) tl.push(...table(A).slice(1));
      else for (let i = 1; i < st.length; i++) {
        const arr = tl[i - 1].dep + (st[i].d - st[i - 1].d) / spd * 3600 + K.pen;
        tl.push({ name: st[i].name, d: st[i].d, arr, dep: arr + (i < st.length - 1 ? dwell : 45) });
      }
      const pick = v => Array.isArray(v) ? v[dir] : v;    
      const first = hm(pick(r.first) || '06:00'), last = hm(pick(r.last) || '21:30'), n = pick(r.count), deps = [];
      let gap = n > 1 ? (last - first) / (n - 1) : 0, off = dir ? gap * .45 : 0;
       
      if (off > 2700 && last + off > 84600) { off = Math.min(off, 5400); gap = (last - first - off) / (n - 1); }
      if (r.dep) for (const s of r.dep[dir] || []) deps.push(hm(s) - 60);    
      else for (let i = 0; i < n; i++) {
        const j = (rnd(ri * 1000 + dir * 500 + i) - .5) * Math.min(gap * .5, 600);
        deps.push(first + gap * i + off + j);
      }
       
      const T = r.att && r.att[dir], P = T && T.i.length === deps.length && T.p.every(fits) ? T.p.map(table) : null, tls = P && T.i.map(q => P[q]);
      return { tl, dur: Math.max(...(P || [tl]).map(x => x[x.length - 1].dep)), deps, of: i => tls ? tls[i] : tl };
    });
    const base = mk(r), alt = r.alt ? Object.fromEntries(Object.entries(r.alt).map(([k, v]) => [k, mk({ ...r, ...v })])) : null;
    const o = { ...r, g, cum, len, stops, K, base, ghost: r.kind === 'ghost' };
    return Object.defineProperty(o, 'runs', { enumerable: true, get: () => alt && alt[dayK] || base });
  });

  function at(route, d, out) {
    const c = route.cum; let lo = 0, hi = c.length - 1;
    d = Math.max(0, Math.min(route.len, d));
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= d) lo = m; else hi = m; }
    const f = c[hi] > c[lo] ? (d - c[lo]) / (c[hi] - c[lo]) : 0, g = route.g;
    out.x = g.X[lo] + (g.X[hi] - g.X[lo]) * f; out.y = g.Y[lo] + (g.Y[hi] - g.Y[lo]) * f;
    return out;
  }
   
  function ease(u, T) {
    const a = Math.min(.3, 70 / T), k = 2 * a * (1 - a);
    return u < a ? u * u / k : u > 1 - a ? 1 - (1 - u) * (1 - u) / k : (u - a / 2) / (1 - a);
  }

   
  let simNow = Date.now(), lastReal = performance.now(), speed = 1, offset = 0;    
  const secOfDay = t => ((t / 1000 + 9 * 3600) % DAY + DAY) % DAY;   

   
  const htracks = HIST ? HIST.tracks.map(t => ({ ...decode(t.p), name: t.n, kind: t.k, b: t.b, e: t.e, ghost: false })) : [];
  const CELL = 250, cellKey = (x, y) => Math.floor(x * CELL) * 100000 + Math.floor(y * CELL);
  function index(list, rec) {
    const m = new Map();
    for (const tr of list) for (let i = 1; i < tr.n; i++) {
      const dx = tr.X[i] - tr.X[i - 1], dy = tr.Y[i] - tr.Y[i - 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * KM / .2));
      for (let j = 0; j <= n; j++) { const x = tr.X[i - 1] + dx * j / n, y = tr.Y[i - 1] + dy * j / n, k = cellKey(x, y); let a = m.get(k); if (!a) m.set(k, a = []); a.push(x, y, rec(tr)); }
    }
    return m;
  }
  function near(m, x, y, km, fn) {
    const cx = Math.floor(x * CELL), cy = Math.floor(y * CELL), r2 = (km / KM) ** 2;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = m.get((cx + i) * 100000 + cy + j); if (a) for (let q = 0; q < a.length; q += 3) if ((a[q] - x) ** 2 + (a[q + 1] - y) ** 2 < r2) fn(a[q + 2]); }
  }
  const HIDX = index(htracks, tr => tr), CIDX = index(tracks, () => 1);
  const cls = k => k === 'tram' || k === 'subway' ? k : 'rail';
  function span(x, y, c) { let b = 9999, e = 0; near(HIDX, x, y, .35, tr => { if (cls(tr.kind) === c) { if (tr.b < b) b = tr.b; if (tr.e > e) e = tr.e; } }); return e ? { b, e } : null; }
  const P0 = { x: 0, y: 0 };
  for (const r of routes) {        
    r.born = 1950; r.died = 9999;
    if (!HIST) continue;
    let b = 1950, e = 9999; const c = cls(r.kind);
    for (let d = 0; d <= r.len; d += Math.max(.5, Math.min(2, r.len / 8))) { at(r, d, P0); const s = span(P0.x, P0.y, c); if (s) { if (s.b > b) b = s.b; if (s.e < e) e = s.e; } }
    r.born = b; r.died = e;
  }
  for (const tr of htracks) {      
    if (tr.e >= 2005) continue;
    let hit = 0, n = 0;
    for (let i = 0; i < tr.n; i += Math.max(1, tr.n >> 3)) { n++; let h = 0; near(CIDX, tr.X[i], tr.Y[i], .3, () => { h = 1; }); hit += h; }
    tr.ghost = hit / n < .5;
  }
  const LABEL_SINCE = { '新函館北斗': 2016, '新千歳空港': 1992 };
  for (const l of labels) { const s = HIST ? span(l.x, l.y, 'rail') : null; l.b = Math.max(s ? s.b : 1950, LABEL_SINCE[l.name] || 0); l.e = s ? s.e : 9999; }
  if (HIST) for (const l of HIST.labels) labels.push({ name: l[0], x: l[1] * COS, y: l[2], ghost: true, hist: true, b: l[3], e: l[4] });

  let mode = 'overlay', year = 2005, trains = [], follow = null;
  

  let away = false, last = null;
  const tied = () => follow && !away;
   
  const routeOn = r => {
    if (mode === 'year') {
      if (year < r.born || year > r.died || (r.from && year < r.from)) return false;
      if (r.era === 'now') return !(r.since && year < r.since);
      if (r.show === 'era') return year <= (r.y1 || 2015);
      return year <= (r.y1 || 9999);
    }
    return r.era === 'now' ? true : r.show === 'era' ? false : mode !== 'now';
  };
  function compute(s) {
    setDay(simNow); const out = [];
    for (const r of routes) {
      if (!routeOn(r)) continue;
      for (let dir = 0; dir < 2; dir++) {
        const run = r.runs[dir];
        for (let i = 0; i < run.deps.length; i++) {
          let t = s - run.deps[i];
          if (t < 0) t += DAY;
          if (t > run.dur) continue;
          const tl = run.of(i); if (t > tl[tl.length - 1].dep) continue; let k = 0;
          while (k < tl.length - 1 && t >= tl[k + 1].arr) k++;
          let d, stopped = t < tl[k].dep || k === tl.length - 1, v = 0;    
          if (stopped) d = tl[k].d;
          else {
            const T = tl[k + 1].arr - tl[k].dep, u = (t - tl[k].dep) / T;
            d = tl[k].d + (tl[k + 1].d - tl[k].d) * ease(u, T);
            const u2 = Math.min(1, u + 1 / T);
            v = (tl[k + 1].d - tl[k].d) * (ease(u2, T) - ease(u, T)) * 3600;
          }
          const dd = dir ? r.len - d : d, tr = { id: r.id + '/' + dir + '/' + i + (r.alt ? dayK : ''), r, dir, i, t, k, d: dd, stopped, v, x: 0, y: 0 };
          at(r, dd, tr);
          out.push(tr);
        }
      }
    }
    return out;
  }

   
  const view = { cx: 142.75 * COS, cy: 43.5, z: 100 };
  let W = 0, H = 0, dpr = 1, baseZ = 100;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    document.documentElement.style.setProperty('--notice-h', $('notice').offsetHeight + 'px');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const old = baseZ;
    baseZ = Math.min(W / (6.9 * COS), (H - 40) / 4.5) * .96;
    view.z = view.z === old || !old ? baseZ : view.z * baseZ / old;
  }
   
  const homeCy = () => 43.48 + (W <= 640 && H > W ? 20 / baseZ : 0);
  function wide() { goAway(); target = { cx: 142.75 * COS, cy: homeCy(), z: baseZ }; }
  let target = null;
  

  let bake = null, bakeKey = '', bakeHalf = false;
  function bakeRelief(land, day) {
    const d = Math.round(day * 25) / 25, half = W <= 700 || (bakeHalf = bakeHalf || lite), key = land.map(v => v >> 1).join(',') + '/' + d + '/' + half;
    if (bake && key === bakeKey) return bake;
    const bw = half ? RELIEF.w >> 1 : RELIEF.w, bh = half ? RELIEF.h >> 1 : RELIEF.h;
    if (!bake) bake = document.createElement('canvas');
    if (bake.width !== bw || bake.height !== bh) { bake.width = bw; bake.height = bh; }
    const g = bake.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = rgb(land); g.fillRect(0, 0, bw, bh);
    if (RELIEF.lu && RELIEF.lu.complete && RELIEF.lu.naturalWidth) { g.globalAlpha = .05 + .85 * d * d; g.drawImage(RELIEF.lu, 0, 0, bw, bh); }    
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .7 + .3 * d; g.drawImage(RELIEF.im, 0, 0, bw, bh);
    if (d > .3) { g.globalAlpha = Math.min(1, (d - .3) * 1.6); g.drawImage(RELIEF.im, 0, 0, bw, bh); }    
    bakeKey = key; return bake;
  }
  

  const KISO = RELIEF && window.RAIL_KISO ? (() => {
    const R = window.RAIL_KISO, has = new Set(R.tiles), ims = new Map(), o = { rev: 0, at: 0 }; let tm = 0, tick = 0;
    const get = name => {
      let e = ims.get(name);
      if (!e) {
        const im = new Image(); e = { im, ok: false, used: 0 }; ims.set(name, e); im.src = 'data/kiso/' + name + '.webp';
        im.decode().then(() => { e.ok = true; if (!tm) tm = setTimeout(() => { tm = 0; o.rev++; }, 60); }).catch(() => {});    
        if (ims.size > 90) { const old = [...ims].filter(([n]) => n[0] !== 'z').sort((a, b) => a[1].used - b[1].used).slice(0, 30); for (const [n] of old) ims.delete(n); }    
      }
      e.used = ++tick; return e.ok ? e.im : null;
    };
    const sets = day => [day < 1 && ['yoru', 1], day > 0 && ['hiru', day]].filter(Boolean);
    o.ready = day => { const all = sets(day).map(([d]) => get('zen-' + d)); if (!all.every(Boolean)) return false; if (!o.at) { o.at = performance.now(); setTimeout(() => ['yoru', 'hiru'].forEach(d => get('zen-' + d)), 3000); } return true; };
    o.fade = () => o.at ? Math.min(1, (performance.now() - o.at) / 700) : 0;
     
    o.draw = (c, k, day, M, a) => {
      const px = v => Math.round(v * dpr) / dpr, X = lon => px(sx(lon * COS)), Y = lat => px(sy(lat)), x0 = X(R.lon0), y0 = Y(R.lat1), w = X(R.lon1) - x0, h = Y(R.lat0) - y0, z = view.z * dpr;
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = o.moving ? 'low' : 'high';
      c.globalAlpha = a; c.fillStyle = rgb(k.sea); c.fillRect(x0, y0, w, h);
      const near = Math.max(0, Math.min(1, (z - 460) / 160)), list = []; let miss = near < 1;
      if (near > 0) {
        const lon = x => ((x - W / 2) / view.z + view.cx) / COS, lat = y => view.cy - (y - H / 2) / view.z, ix = v => Math.floor((v - R.lon0) / R.dx), iy = v => Math.floor((R.lat1 - v) / R.dy);
        for (let y = iy(lat(-M)); y <= iy(lat(H + M)); y++) for (let x = ix(lon(-M)); x <= ix(lon(W + M)); x++) {
          const n = x + '-' + y; if (!has.has(n)) continue; const l = X(R.lon0 + x * R.dx), t = Y(R.lat1 - y * R.dy), q = [l, t, X(R.lon0 + (x + 1) * R.dx) - l, Y(R.lat1 - (y + 1) * R.dy) - t];
          for (const [d, al] of sets(day)) { const im = get(d + '-' + n); if (im) list.push([d, al, im, q]); else miss = true; }
        }
      }
      for (const [d, al] of sets(day)) {
        if (miss) { c.globalAlpha = al * a; c.drawImage(get('zen-' + d), x0, y0, w, h); }    
        c.globalAlpha = al * near * a; for (const e of list) if (e[0] === d) c.drawImage(e[2], ...e[3]);
      }
      const tw = 4 * day * (1 - day); if (tw > .02) { c.globalAlpha = a; c.fillStyle = `rgba(84,80,128,${.46 * tw})`; c.fillRect(x0, y0, w, h); }    
      c.globalAlpha = 1;
    };
    return o;
  })() : null;
  const sx = x => (x - view.cx) * view.z + W / 2, sy = y => (view.cy - y) * view.z + H / 2;

   
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function sky(s) {
    const h = s / 3600, up = x => Math.max(0, Math.min(1, x)), sm = x => x * x * (3 - 2 * x);
    const day = sm(up((h - 5.4) / 1.5)) * (1 - sm(up((h - 15.5) / 1.6)));
     
    const tri = (n, tw, d) => day < .5 ? mix(n, tw, day * 2) : mix(tw, d, day * 2 - 2 * .5);
    const light = day < .55;
    return {
      day, light,
      sea: tri([9, 17, 27], [58, 70, 112], [196, 214, 220]),
      land: tri([21, 33, 46], [96, 92, 128], [243, 239, 229]),
      coast: tri([52, 74, 94], [128, 124, 160], [140, 164, 172]),
      track: tri(KISO ? [168, 190, 206] : [96, 122, 145], [176, 172, 200], [98, 110, 118]),
      ink: light ? [232, 236, 243] : [38, 50, 58],
      ghost: light ? KIND.ghost.color : KIND.ghost.dayColor,
    };
  }

   
  const sprites = {}, daySprites = {};
  for (const [k, K] of Object.entries(KIND)) {
    for (const [set, col, stops] of [[sprites, K.color, [.95, .6, .14]], [daySprites, K.dayColor, [.5, .3, .1]]]) {
      const R = 32, c = document.createElement('canvas'); c.width = c.height = R * 2;
      const g = c.getContext('2d'), gr = g.createRadialGradient(R, R, 0, R, R, R);
      gr.addColorStop(0, rgb(col, stops[0])); gr.addColorStop(.12, rgb(col, stops[1])); gr.addColorStop(.4, rgb(col, stops[2])); gr.addColorStop(1, rgb(col, 0));
      g.fillStyle = gr; g.fillRect(0, 0, R * 2, R * 2);
      set[k] = c;
    }
  }

  function strokeLine(g, from = 0, to = g.n - 1, c = cx2) {
    c.moveTo(sx(g.X[from]), sy(g.Y[from]));
    for (let i = from + 1; i <= to; i++) c.lineTo(sx(g.X[i]), sy(g.Y[i]));
  }
  const P = { x: 0, y: 0 };
   
  const NEW_TRACKS = new Set(['北海道新幹線', '都心線']);
  const trackOn = t => t.gone ? mode !== 'now' : !(mode === 'year' && year < 2015 && NEW_TRACKS.has(t.name));
  const kindOf = r => r.ghost && mode === 'year' ? (r.name.includes('急行') ? KIND.express : KIND.local) : r.K;
  let pinName = '';
  const labelOn = l => mode === 'year' ? (l.hist ? year >= l.b && year <= l.e : year >= l.b && year <= l.e) : l.ghost ? mode !== 'now' && (!l.hist || l.e < 2005) : true;
   
  const SEASONS = { haru: ['春', 4, 12], natsu: ['夏', 6, 20], aki: ['秋', 9, 18], fuyu: ['冬', 0, 24] }; let season = '';
  const sceneNow = () => { if (!season) return simNow; const d = new Date(simNow + 9 * 3600e3); return Date.UTC(d.getUTCFullYear(), SEASONS[season][1], SEASONS[season][2]) - 9 * 3600e3 + (simNow + 9 * 3600e3) % 864e5; };
  const sceneMonth = () => new Date(sceneNow() + 9 * 3600e3).getUTCMonth() + 1;
  let isDay = null, lastSky = { day: 0 }, win = 0, winAuto = false;
  const wcv = $('win'), mainWin = wcv, mainCtx = wcv.getContext('2d');

  let scr = null, scrKey = '', scrCx = 0, scrCy = 0, scrZ = 0, scrAt = 0, lastZ = 0;
  function landLayer(c, k, day, M) {
    c.fillStyle = rgb(k.sea); c.fillRect(-M, -M, W + 2 * M, H + 2 * M);
    c.beginPath();
    for (const r of coast) { strokeLine(r, 0, r.n - 1, c); c.closePath(); }
    c.fillStyle = rgb(k.land); c.fill();
    if (RELIEF && RELIEF.im.complete && RELIEF.im.naturalWidth) {
      const on = KISO && KISO.ready(day), a = on ? KISO.fade() : 0;
      c.save(); c.clip();
      if (a < 1) { const bk = bakeRelief(k.land, day);
      const x0 = sx(RELIEF.lon0 * COS), y0 = sy(RELIEF.lat1), rw = sx(RELIEF.lon1 * COS) - x0, rh = sy(RELIEF.lat0) - y0;
      c.drawImage(bk, x0, y0, rw, rh); }
      if (a > 0) KISO.draw(c, k, day, M, a);
      c.restore();
    }
    c.lineWidth = 1; c.strokeStyle = rgb(k.coast, .75); c.stroke();
    if (KISO && day > .3 && !(mode === 'year' && HIST)) {    
      c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (const t of tracks) if (t.kind === 'rail' && !t.gone && trackOn(t)) strokeLine(t, 0, t.n - 1, c);
      c.lineWidth = Math.min(2.2, 1 + view.z / baseZ * .12) + 3; c.strokeStyle = rgb(k.land, .8 * Math.min(1, (day - .3) * 2) * KISO.fade()); c.stroke();
    }
  }
  let glowUntil = 0;
  function draw(s) {
    const c = cx2, k = sky(s), zr = view.z / baseZ, day = k.day, era = mode === 'year';
    lastSky = k;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const root = document.documentElement;
    root.style.setProperty('--sea', rgb(k.sea));
    if (isDay !== !k.light) { isDay = !k.light; root.classList.toggle('day', isDay); }
     
     
    const ckey = cv.width + '|' + cv.height + '|' + k.sea.map(v => v >> 1) + '|' + k.land.map(v => v >> 1) + '|' + k.coast.map(v => v >> 1) + '|' + Math.round(day * 25) + (KISO ? '|' + KISO.rev + '|' + Math.round(KISO.fade() * 12) + mode + year : '');
    const zsame = view.z === lastZ, nowL = performance.now(); lastZ = view.z;
    if (RELIEF) {
       
      const M = 48, f = view.z / (scrZ || view.z), mx = (W / 2 + M) * f - W / 2, my = (H / 2 + M) * f - H / 2; let dx = (scrCx - view.cx) * view.z, dy = (view.cy - scrCy) * view.z;
      if (scrKey !== ckey || Math.abs(dx) > mx || Math.abs(dy) > my || (f !== 1 && (zsame || nowL - scrAt > 250))) {
        if (!scr) scr = document.createElement('canvas');
        const sw = Math.round((W + 2 * M) * dpr), sh = Math.round((H + 2 * M) * dpr);
        if (scr.width !== sw || scr.height !== sh) { scr.width = sw; scr.height = sh; }
        const g = scr.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, M * dpr, M * dpr); if (KISO) KISO.moving = !zsame; landLayer(g, k, day, M);
        scrKey = ckey; scrCx = view.cx; scrCy = view.cy; scrZ = view.z; scrAt = nowL; dx = dy = 0;
      }
      const q = view.z / scrZ;
      if (q === 1) c.drawImage(scr, Math.round((dx - M) * dpr) / dpr, Math.round((dy - M) * dpr) / dpr, scr.width / dpr, scr.height / dpr);    
      else c.drawImage(scr, W / 2 + dx - (W / 2 + M) * q, H / 2 + dy - (H / 2 + M) * q, scr.width / dpr * q, scr.height / dpr * q);
    } else landLayer(c, k, day, 0);
     
    const city = Math.max(0, Math.min(1, (zr - 2.2) / 2.5));
    c.lineJoin = c.lineCap = 'round';
    const railW = Math.min(2.2, 1 + zr * .12);
    if (era && HIST) {    
      c.beginPath(); for (const t of htracks) if (t.kind === 'rail' && year >= t.b && year <= t.e) strokeLine(t);
      c.lineWidth = railW; c.strokeStyle = rgb(k.track, (KISO ? .78 : .62) + .2 * day); c.stroke();    
      if (city > 0) for (const kind of ['subway', 'tram']) {
        c.beginPath(); for (const t of htracks) if (t.kind === kind && year >= t.b && year <= t.e) strokeLine(t);
        c.lineWidth = 1.2; c.strokeStyle = rgb(mix(KIND[kind].color, KIND[kind].dayColor, day), (.4 + .3 * day) * city); c.stroke();
      }
    } else {
      const strong = KATA && KATA !== 'ima';    
      if (mode === 'overlay') {
        c.beginPath(); for (const t of tracks) if (t.gone) strokeLine(t);
        for (const t of htracks) if (t.ghost && (t.kind === 'rail' || city > .5)) strokeLine(t);
        c.setLineDash(strong ? [3, 4] : [2, 5]); c.lineWidth = strong ? 2 : 1.4; c.strokeStyle = rgb(k.ghost, strong ? .8 + .15 * day : .55 + .25 * day); c.stroke(); c.setLineDash([]);
      }
      if (glowUntil > performance.now() && !era) {    
        const left = glowUntil - performance.now(), a = Math.min(1, left / 1200) * (calm ? .8 : .65 + .35 * Math.sin(performance.now() / 420));
        c.beginPath(); for (const t of tracks) if (t.gone && t.kind === 'rail') strokeLine(t);
        c.lineWidth = railW + 10; c.strokeStyle = rgb(k.ghost, .3 * a); c.stroke(); c.lineWidth = railW + 2; c.strokeStyle = rgb(k.ghost, .95 * a); c.stroke();
      }
      if (!strong) {
        c.beginPath(); for (const t of tracks) if (t.kind === 'rail' && trackOn(t) && !(t.gone && !era)) strokeLine(t);
        c.lineWidth = railW; c.strokeStyle = rgb(k.track, .62 + .2 * day); c.stroke();
      } else {
        const on = t => t.kind === 'rail' && trackOn(t) && !t.gone;
        c.beginPath(); for (const t of tracks) if (on(t) && !TRACK_COMPANY[t.name]) strokeLine(t);
        c.lineWidth = railW + .3; c.strokeStyle = rgb(mix(JR_LINE[0], JR_LINE[1], day), .78 + .15 * day); c.stroke();    
        for (const [ck, cc] of Object.entries(COMPANY)) { let any = false; c.beginPath(); for (const t of tracks) if (on(t) && TRACK_COMPANY[t.name] === ck) { strokeLine(t); any = true; } if (any) { c.lineWidth = railW + .4; c.strokeStyle = rgb(mix(cc[0], cc[1], day), .75 + .2 * day); c.stroke(); } }
      }
      if (strong && era && !HIST) {    
        c.beginPath(); for (const t of tracks) if (t.gone && t.kind === 'rail') strokeLine(t);
        c.lineWidth = railW + 7; c.strokeStyle = rgb(k.ghost, .22); c.stroke();
        c.lineWidth = railW + 1.6; c.strokeStyle = rgb(k.ghost, .95); c.stroke();
      }
      if (!era || year >= 2016) {
        c.beginPath(); for (const t of tracks) if (t.kind === 'shinkansen') strokeLine(t);
        c.lineWidth = 1.6; c.strokeStyle = rgb(mix(KIND.shinkansen.color, KIND.shinkansen.dayColor, day), .4 + .3 * day); c.stroke();
      }
      if (city > 0) {
        for (const kind of ['subway', 'tram']) {
          c.beginPath(); for (const t of tracks) if (t.kind === kind && trackOn(t) && !TRACK_COMPANY[t.name]) strokeLine(t);
          c.lineWidth = 1.2; c.strokeStyle = rgb(mix(KIND[kind].color, KIND[kind].dayColor, day), (.4 + .3 * day) * city); c.stroke();
          for (const [ck, cc] of Object.entries(COMPANY)) { let any = false; c.beginPath(); for (const t of tracks) if (t.kind === kind && trackOn(t) && TRACK_COMPANY[t.name] === ck) { strokeLine(t); any = true; } if (any) { c.lineWidth = 1.6; c.strokeStyle = rgb(mix(cc[0], cc[1], day), (.55 + .3 * day) * city); c.stroke(); } }
        }
      }
    }
    const ff = FONT(), shown = new Set(), usedL = [];    
     
    if (follow) {
      const r = follow.r, K = kindOf(r), col = mix(K.color, K.dayColor, day);
      c.beginPath(); strokeLine(r.g); c.lineWidth = 3; c.strokeStyle = rgb(col, .22 + .1 * day); c.stroke();
      const names = zr > 3.2, used = [];
      c.font = '500 11.5px ' + ff; c.textBaseline = 'middle'; c.textAlign = 'left';
      const E = r.stops.length - 1;
      for (const st of [r.stops[0], r.stops[E], ...r.stops.slice(1, E)]) {    
        at(r, st.d, P); const x = sx(P.x), y = sy(P.y);
        if (x < -40 || x > W + 40 || y < -20 || y > H + 20) continue;
        c.beginPath(); c.arc(x, y, 2.6, 0, 6.3); c.fillStyle = rgb(k.land); c.fill();
        c.lineWidth = 1.2; c.strokeStyle = rgb(col, .85); c.stroke();
        if (names && !covered(x + 7, y - 9, 11.5 * st.name.length) && !used.some(u => Math.abs(u[0] - x) < 12 * st.name.length + 10 && Math.abs(u[1] - y) < 15)) {
          used.push([x, y]); usedL.push([x, y]); shown.add(st.name); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = rgb(k.land, .8); c.strokeText(st.name, x + 7, y - 9); c.fillStyle = rgb(k.ink, .85); c.fillText(st.name, x + 7, y - 9);
        }
      }
    }
     
    const eki = zr >= 3 && !follow ? stationList.filter(q => stationOn(q, zr) && sx(q.lon * COS) > -40 && sx(q.lon * COS) < W + 40 && sy(q.lat) > -20 && sy(q.lat) < H + 20) : [];
    for (const q of eki) { c.beginPath(); c.arc(sx(q.lon * COS), sy(q.lat), zr > 8 ? 3.6 : 2.4, 0, 6.3); c.fillStyle = rgb(k.land); c.fill(); c.lineWidth = zr > 8 ? 1.6 : 1.1; c.strokeStyle = rgb(q.ghost && !era ? k.ghost : k.ink, .8); c.stroke(); }
     
    const gs = Math.max(.5, Math.min(1.15, Math.sqrt(view.z / 190)));
    const tailKm = 16 * gs / view.z * KM, night = 1 - day;
    for (const t of trains) {
      const K = kindOf(t.r), a0 = K.city ? Math.max(.12, city) : 1;
      const x = sx(t.x), y = sy(t.y);
      if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
      const sel = follow && follow.id === t.id, gh = t.r.ghost && !era;
      const breathe = gh ? .7 + .3 * Math.sin(performance.now() / 900 + t.i) : 1;
      const a = a0 * breathe * (t.stopped ? .8 : 1), col = mix(K.color, K.dayColor, day);
      const kindKey = gh ? 'ghost' : (t.r.ghost ? 'local' : t.r.kind);
      if (!t.stopped) {   
        const sign = t.dir ? 1 : -1;
        c.beginPath(); c.moveTo(x, y);
        for (let j = 1; j <= 4; j++) { at(t.r, t.d + sign * tailKm * j / 4, P); c.lineTo(sx(P.x), sy(P.y)); }
        c.lineWidth = K.r * 1.1; c.strokeStyle = rgb(col, (.28 + .3 * day) * a); c.stroke();
      }
      if (sel && !t.stopped) {   
        const back = t.dir ? 1 : -1, pxKm = KM / view.z, len = Math.max(60 * pxKm, t.v * 4 / 60);
        for (let j = 0; j < 12; j++) {
          at(t.r, t.d + back * len * j / 12, P); const x0 = sx(P.x), y0 = sy(P.y); at(t.r, t.d + back * len * (j + 1) / 12, P);
          c.beginPath(); c.moveTo(x0, y0); c.lineTo(sx(P.x), sy(P.y)); c.lineWidth = K.r * 1.5; c.lineCap = 'round'; c.strokeStyle = rgb(col, (.75 + .2 * day) * (1 - j / 12)); c.stroke();
        }
        const gap = 13 * pxKm, ph = calm ? .5 : (performance.now() / 700) % 1;
        for (let j = 0; j < 7; j++) {
          const dd = (j + ph) * gap; at(t.r, t.d - back * dd, P);
          c.beginPath(); c.arc(sx(P.x), sy(P.y), 1.5, 0, 6.3); c.fillStyle = rgb(col, (.85 + .1 * day) * (1 - (j + ph) / 7.2)); c.fill();
        }
      }
      const R = gs * K.r * (sel ? 9 : 5.2) * (K.city ? Math.max(.6, city) : 1);
      if (night > .02) {
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * night;
        c.drawImage(sprites[kindKey], x - R, y - R, R * 2, R * 2);
        c.globalCompositeOperation = 'source-over';
      }
      if (day > .02) { c.globalAlpha = a * day; c.drawImage(daySprites[kindKey], x - R * .8, y - R * .8, R * 1.6, R * 1.6); }
      c.globalAlpha = 1;
      const rr = K.r * (K.city ? .7 : .8) * (1 + .45 * day);
      c.beginPath(); c.arc(x, y, rr, 0, 6.3); c.fillStyle = rgb(col, (.9 + .1 * day) * a); c.fill();
      if (day > .3) { c.lineWidth = .8; c.strokeStyle = `rgba(255,255,255,${.8 * day * a})`; c.stroke(); }
    }
     
    c.textBaseline = 'middle'; c.textAlign = 'left';
    for (const l of labels) {
      if (!labelOn(l) || (l.hist && zr < 1.7) || shown.has(l.name)) continue;
      const gh = l.ghost && !era;
      const x = sx(l.x), y = sy(l.y), pin = l.name === pinName, tx = x + (pin ? 27 : 6), ty = y + (pin ? 0 : gh ? 10 : -9);    
      if (x < -60 || x > W + 10 || y < -10 || y > H + 10) continue;
      if (usedL.some(u => Math.abs(u[0] - x) < 13 * l.name.length + 8 && Math.abs(u[1] - y) < 16)) continue;
      if (covered(tx, ty, 12 * l.name.length)) continue;
      usedL.push([x, y]);
      c.beginPath(); c.arc(x, y, 1.8, 0, 6.3);
      c.fillStyle = gh ? rgb(k.ghost, .8) : rgb(k.ink, .75); c.fill();
      c.font = (gh ? '400 11px ' : '500 12px ') + ff;
      c.lineWidth = KISO ? 3.6 : 3; c.lineJoin = 'round'; c.strokeStyle = rgb(k.land, KISO ? .9 : .7 * Math.max(day, .8)); c.strokeText(l.name, tx, ty);    
      c.fillStyle = gh ? rgb(KISO ? mix(k.ghost, k.light ? k.ghost : [40, 88, 140], .6) : k.ghost, KISO ? .95 : .85) : rgb(k.ink, KISO ? .92 : .82);    
      c.fillText(l.name, tx, ty); shown.add(l.name);
    }
     
    if (zr >= 5) for (const q of eki) {
      const x = sx(q.lon * COS), y = sy(q.lat), gh = q.ghost && !era; if (shown.has(q.name) || usedL.some(u => Math.abs(u[0] - x) < 13 * q.name.length + 14 && Math.abs(u[1] - y) < 17) || covered(x + 8, y - 9, 12 * q.name.length)) continue;
      usedL.push([x, y]); shown.add(q.name); c.font = (gh ? '400 11px ' : '500 12px ') + ff; c.lineWidth = 3.6; c.lineJoin = 'round'; c.strokeStyle = rgb(k.land, .9); c.strokeText(q.name, x + 8, y - 9);
      c.fillStyle = rgb(gh ? (KISO ? mix(k.ghost, k.light ? k.ghost : [40, 88, 140], .6) : k.ghost) : k.ink, .9); c.fillText(q.name, x + 8, y - 9);
    }
    if (follow) {
      const x = sx(follow.x), y = sy(follow.y), ph = (performance.now() / 1600) % 1, K = kindOf(follow.r);
      c.beginPath(); c.arc(x, y, 9 + ph * 16, 0, 6.3); c.lineWidth = 1.2; c.strokeStyle = rgb(mix(K.color, K.dayColor, day), (.55 + .3 * day) * (1 - ph)); c.stroke();
    }
  }

   
  const pad = n => String(n).padStart(2, '0');
   
  function cssRgb(v) { const n = (v.match(/-?[\d.]+/g) || [0, 0, 0]).map(Number), k = /^color\(/.test(v) ? 255 : 1; return [n[0] * k, n[1] * k, n[2] * k]; }
   
   
  const LAND_GROUPS = [['森', 'w'], ['畑や牧草地', 'f'], ['田', 'p'], ['まち', 'br'], ['野はら', 'goG'], ['川や湖', 'ls']];
  function sumText(S, r) {
    if (r.kind === 'subway') return '';
    const out = window.rail.landWords(S.land, 4);
    if (S.seaKm >= 1) out.push(`海ぞい ${Math.round(S.seaKm)} km`);
    return out.length ? '沿線 ' + out.join('、') : '';
  }
   
  const cover = { t: -1e9, r: [] };
  function covered(x, y, w) {
    const n = performance.now();
    if (n - cover.t > 250) {
      cover.t = n; cover.r = [];
      for (const id of ['clock', 'dock', 'menuBtn', 'follow', 'board', 'zoomBar', 'tourBar', 'notice']) {
        const e = $(id); if (!e || !e.offsetHeight || getComputedStyle(e).visibility === 'hidden') continue; const q = e.getBoundingClientRect(); if (q.width) cover.r.push([q.left - 3, q.top - 8, q.right + 3, q.bottom + 8]);
      }
    }
    return cover.r.some(q => x + w > q[0] && x < q[2] && y > q[1] && y < q[3]);
  }
   
  const focus = { x: 0, y: 0 };
  function focusNow() {
    const P = $('follow').getBoundingClientRect(), C = $('clock').getBoundingClientRect(), bottom = H - $('notice').offsetHeight;
    const cands = [[P.right + 8, 0, W, bottom], [C.right + 8, 0, W, P.top - 8], [0, C.bottom + 8, W, P.top - 8]];
    let best = null, area = 0;
    for (const q of cands) { const a = Math.max(0, q[2] - q[0]) * Math.max(0, q[3] - q[1]) * (q[2] - q[0] > 120 && q[3] - q[1] > 56 ? 1 : 0); if (a > area) { area = a; best = q; } }
    if (best) { focus.x = (best[0] + best[2]) / 2 - W / 2; focus.y = (best[1] + best[3]) / 2 - H / 2; } else focus.x = focus.y = 0;
  }
  const clock = s => { s = ((s % DAY) + DAY) % DAY; return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60); };
  

  const DOUBLE = new Set('小樽 南小樽 小樽築港 朝里 銭函 ほしみ 星置 稲穂 手稲 稲積公園 発寒 発寒中央 琴似 桑園 札幌 苗穂 白石 厚別 森林公園 大麻 野幌 高砂 江別 豊幌 幌向 上幌向 岩見沢 峰延 光珠内 美唄 茶志内 奈井江 豊沼 砂川 滝川 江部乙 妹背牛 深川 納内 近文 旭川 平和 新札幌 上野幌 北広島 島松 恵み野 恵庭 サッポロビール庭園 長都 千歳 南千歳 美々 植苗 沼ノ端 苫小牧 八軒 新川 新琴似 太平 百合が原 篠路 拓北 あいの里教育大'.split(' '));
  const onDouble = t => { const tl = t.r.runs[t.dir].tl, a = tl[t.k], b = tl[t.k + 1]; return !!(a && b && DOUBLE.has(a.name) && DOUBLE.has(b.name)) && t.r.kind !== 'subway'; };
  function passingTrains(f, heading) {
    if (!onDouble(f)) return null; const h = heading * Math.PI / 180, sn = Math.sin(h), cs = Math.cos(h), out = [];
    for (const q of trains) {
      if (q.id === f.id || q.stopped || q.r.ghost !== f.r.ghost) continue; const dx = (q.x - f.x) * 111.32, dy = (q.y - f.y) * 111.32; if (Math.abs(dx) > .6 || Math.abs(dy) > .6 || !onDouble(q)) continue;
      const A = { x: 0, y: 0 }, B = { x: 0, y: 0 }; at(q.r, Math.max(0, q.d - .25), A); at(q.r, Math.min(q.r.len, q.d + .25), B); const sg = q.dir ? -1 : 1, hx = (B.x - A.x) * sg, hy = (B.y - A.y) * sg, n = Math.hypot(hx, hy) || 1; if ((hx * sn + hy * cs) / n > -.8) continue;
      if (Math.abs(dx * cs - dy * sn) > .12) continue; const cars = q.r.kind === 'express' ? 5 : q.r.kind === 'rapid' ? 6 : 3; out.push({ s: (dx * sn + dy * cs) * 1000, len: cars * 20, kind: q.r.kind, seed: q.id.length * 7 + (q.id.charCodeAt(q.id.length - 1) || 0) });
    }
    return out;
  }
   
  const spd = { id: null, v: 0, t: 0 };
  function calmSpeed(t, now) {
    const v = Math.round(t.v / 10) * 10; if (spd.id !== t.id || now - spd.t > 8000) { if (spd.id !== t.id || Math.abs(v - spd.v) >= 10) { spd.v = v; spd.t = now; } spd.id = t.id; }
    return spd.v >= 30 ? ` ・ およそ時速 ${spd.v} km` : '';
  }
   
  function setCalm(el, txt) {
    if (el._next === txt) return; const first = !el._next || el._next.endsWith('・ '); el._next = txt; clearTimeout(el._tm);
    if (first || document.hidden) { el.textContent = txt; el.style.opacity = 1; return; }
    el.style.opacity = 0; el._tm = setTimeout(() => { el.textContent = el._next; el.style.opacity = 1; }, 450);
  }
  let lastHud = 0;
  function hud(s) {
    const d = new Date(simNow + 9 * 3600e3);
    $('time').textContent = pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
    const nowReal = performance.now();
    if (nowReal - lastHud < 400) return; lastHud = nowReal;
    const era = mode === 'year';
    $('date').textContent = era ? `${year}年ごろの、ある日 日本時間` : `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日(${'日月火水木金土'[d.getUTCDay()]}) 日本時間${season ? `・車窓は${SEASONS[season][0]}` : ''}`;
    const g = era ? 0 : trains.filter(t => t.r.ghost).length, n = trains.length - g;
    if ($('nowMini')) $('nowMini').hidden = era || Math.abs(simNow - Date.now()) < 90e3;
    $('count').innerHTML = n + g === 0 ? '列車はみな眠っています' :
      (era ? `${year}年ごろなら <b>${n}</b> 本が走っています` : `いま <b>${n}</b> 本が走っています`) + (g ? `<span class="g"> + ありし日の列車 ${g} 本</span>` : '');
    const f = $('follow');
    rideBar();
    if (!tied()) { f.hidden = true; focus.x = focus.y = 0; return; }
    const t = follow, r = t.r, tl = r.runs[t.dir].of(t.i), dep = s - t.t;
    const first = f.hidden; f.hidden = false; f.classList.toggle('is-ghost', r.ghost && !era); if (first) setTimeout(fitCards, 0);
    $('fKind').textContent = era ? kindOf(r).label + `(${year}年ごろ)` : r.ghost ? 'ありし日の列車' + (r.y1 ? `(${r.y1}年ごろまで)` : '(2005年ごろ)') : r.K.label;
    $('fName').textContent = r.name;
    $('fDir').textContent = `${tl[0].name} → ${tl[tl.length - 1].name}(${clock(dep + 60)} 発 → ${clock(dep + tl[tl.length - 1].arr)} 着ごろ)`;
    const nx = tl[t.k + 1];
    if (t.stopped) {
      $('fNow').textContent = nx ? `${tl[t.k].name} に停車中` : `終点 ${tl[t.k].name} に着きました`;
      $('fNext').textContent = nx ? `${clock(dep + tl[t.k].dep)} ごろ発車 ・ 次は ${nx.name}` : '';
    } else {
      $('fNow').textContent = `${tl[t.k].name} を出て ${nx.name} へ`;
      $('fNext').textContent = `${nx.name} に ${clock(dep + nx.arr)} ごろ${calmSpeed(t, nowReal)}`;
    }
    const bar = $('bar'); let h = '';
    for (const st of r.stops) h += `<i style="left:${(t.dir ? 1 - st.d / r.len : st.d / r.len) * 100}%"></i>`;
    h += `<b style="left:${(t.dir ? 1 - t.d / r.len : t.d / r.len) * 100}%">${trainMark(r)}</b>`;
    bar.innerHTML = h;
    if (window.RailScenery) {
      setCalm($('fScene'), `進む向きの${win ? '右' : '左'}の窓 ・ ${RailScenery.withView(() => RailScenery.calmWords(t, win, speed))}`);
      const rc = $('rib'), rw = rc.clientWidth, rh = rc.clientHeight;
      if (rw && rh) {
        if (rc.width !== Math.round(rw * dpr) || rc.height !== Math.round(rh * dpr)) { rc.width = Math.round(rw * dpr); rc.height = Math.round(rh * dpr); }
        const g = rc.getContext('2d'), cs = getComputedStyle(f); g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const S = RailScenery.withView(() => RailScenery.profile(g, rw, rh, t, { win, month: sceneMonth(), ink: cssRgb(cs.color), paper: cssRgb(cs.backgroundColor), at: t.dir ? 1 - t.d / r.len : t.d / r.len, font: cs.fontFamily }));
        $('fSum').textContent = S ? sumText(S, r) : '';
      }
    }
    focusNow();
    $('fFrom').textContent = tl[0].name; $('fTo').textContent = tl[tl.length - 1].name;
     
    const eb = $('ekiBtn'), en = t.stopped ? tl[t.k].name : nx && nx.name;
    if (eb) { eb.hidden = !(en && window.railBoard); if (en && eb.dataset.n !== en) { eb.dataset.n = en; eb.dataset.g = r.ghost && !era ? '1' : ''; eb.textContent = `${en}駅を見る`; } }
     
    { const k = f.offsetHeight - wcv.offsetHeight; if (k > 0 && Math.abs(k - (f._kata || 0)) > 1) { f._kata = k; f.style.setProperty('--kata', k + 'px'); } }
  }

  

  const markCache = new Map();
  function trainMark(r) {
    let s = markCache.get(r.id); if (s) return s;
    const k = r.kind, tram = k === 'tram', shin = k === 'shinkansen', W = tram ? 30 : shin ? 54 : 46, elec = tram || shin || k === 'subway' || !!(window.railSound && railSound.electric && railSound.electric(r)), pan = elec && k !== 'subway';
    const body = shin ? `M1 15V7.6Q1 6 2.6 6H36Q46 6.4 52.6 12.6Q53.6 15 51 15Z` : k === 'express' ? `M1 15V7.4Q1 6 2.4 6H37.5Q40 6 41.6 8.4L44.6 13Q45.2 15 43.4 15Z` : `M1 15V7.4Q1 6 2.4 6H${W - 3.4}Q${W - 2} 6 ${W - 1.7} 7.4L${W - 1} 11.4V14.2Q${W - 1} 15 ${W - 1.8} 15Z`;
    const door = tram ? [6, 20] : shin ? [5, 33] : k === 'express' ? [5, 33] : [5, 20.5, 36], win = [], end = shin ? 38 : k === 'express' ? 37 : W - 6;
    for (let x = 3; x + 2.6 <= end; x += 3.7) if (!door.some(d => x + 2.8 > d && x < d + 3)) win.push(x);
    const bogie = tram ? [9, 21] : [8.5, W - (shin ? 15 : 9.5)], wheel = bogie.flatMap(x => tram ? [x - 1.8, x + 1.8] : [x - 2.6, x + 2.6]);
    const cab = shin ? 'M41.5 8.4H44.6Q46.4 9.2 47.6 10.2H41.5Z' : k === 'express' ? 'M38.4 7.8H39.6L41.8 11H38.4Z' : `M${W - 4} 7.8H${W - 2.6}L${W - 2} 11H${W - 4}Z`;
    const roof = pan ? `<path d="M${tram ? 12 : 11} 6L${tram ? 16 : 15.4} 3.6L${tram ? 12.6 : 11.6} 1.2M${tram ? 9.4 : 8.4} 1.1h6.6" fill="none" stroke="currentColor" stroke-width="1"/>` : '';
    s = `<svg viewBox="0 0 ${W} 18" aria-hidden="true"><path class="e" d="${body}"/>${roof}<path d="${body}" fill="currentColor"/><g fill="currentColor">${wheel.map(x => `<circle cx="${x}" cy="15.9" r="1.7"/>`).join('')}</g><g class="w">${win.map(x => `<rect x="${x.toFixed(1)}" y="7.9" width="2.8" height="3.1" rx=".4"/>`).join('')}${door.map(d => `<path d="M${d} 7.9h2.6v6.3h-2.6zM${d + .5} 8.4v5.8h1.6v-5.8z" fill-rule="evenodd"/>`).join('')}<path d="${cab}"/></g></svg>`;
    markCache.set(r.id, s); return s;
  }

   
   
  const signCache = new Map();
  function signStop(e, tl, d, ghost) {
    const k = tl.indexOf(e), key = e.name + '|' + (tl[k - 1] || {}).name + '|' + (tl[k + 1] || {}).name + '|' + ghost;
    let s = signCache.get(key);
    if (!s) {
      const S = window.railSign || (n => ({ kana: '', roma: '' })), me = S(e.name);
      let pn = tl[k - 1] && tl[k - 1].name, nn = tl[k + 1] && tl[k + 1].name;
      if (!pn || !nn) { const nb = window.rail.neighbors(e.name, ghost); if (nb) { const o = [nb.prev, nb.next].filter(x => x && x !== pn && x !== nn); if (!pn) pn = o.shift() || ''; if (!nn) nn = o.shift() || ''; } }    
      s = { name: e.name, kana: me.kana, roma: me.roma, ghost, prev: pn ? { name: pn, ...S(pn) } : null, next: nn ? { name: nn, ...S(nn) } : null };
      if (signCache.size > 400) signCache.clear(); signCache.set(key, s);
    }
    return { ...s, d };
  }

  const dpr0 = () => dpr;
   
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   
  const errors = []; let sceneryOff = false, ema = 16, lite = false, fine = false;    
  const SCENE_Q = [1, .8, .64, .5]; let sceneQ = 1, sceneMs = 6, sceneQAt = 0;    
  function fail(where, e) { errors.push({ where, msg: String(e && e.message || e), at: Date.now() }); if (errors.length > 50) errors.shift(); if (errors.length < 4) console.error('[rail]', where, e); return errors.filter(x => x.where === where).length; }
  const listeners = []; function emit(what) { for (const f of listeners) try { f(what); } catch (e) { fail('listener', e); } }
   
   
   
  let hostWin = window, tickNo = 0;
  function nextFrame() { const n = ++tickNo; hostWin.requestAnimationFrame(() => { if (n === tickNo) frame(); }); }
  function frame() { try { frameBody(); } catch (e) { fail('frame', e); } nextFrame(); }
   
  let stage = null, mapAt = 0, arrived = '';    
  function frameBody() {
    const real = performance.now(), dt = Math.min(200, real - lastReal); lastReal = real;
    ema = fine ? 16 : ema + (dt - ema) * .05; if (ema > 40) lite = true; else if (ema < 24) lite = false;    
    if (speed === 1) simNow = Date.now() + offset; else { simNow += dt * speed; offset = simNow - Date.now(); }
    const s = secOfDay(simNow);
    trains = compute(s);
    if (follow) {
      const f = trains.find(t => t.id === follow.id);
      if (f) { follow = f; if (!away) { const z = Math.max(view.z, baseZ * (f.r.K.city ? 14 : 5)); target = { cx: f.x - focus.x / z, cy: f.y + focus.y / z, z }; } }
      else { const tl = follow.r.runs[follow.dir].of(follow.i); arrived = tl[tl.length - 1].name; follow = null; away = false; emit('follow'); }    
    }
    if (target) {
      const e = calm ? 1 : 1 - Math.pow(.0015, dt / 1000);
      view.cx += (target.cx - view.cx) * e; view.cy += (target.cy - view.cy) * e;
      view.z *= Math.pow(target.z / view.z, e); if (Math.abs(target.z / view.z - 1) < .002) view.z = target.z;    
      if (!tied() && Math.abs(target.z / view.z - 1) < .002 && Math.hypot(target.cx - view.cx, target.cy - view.cy) * view.z < 1) target = null;
    }
     
    if (!(document.hidden || (stage && stage.cover)) || real - mapAt > 1000) try { mapAt = real; draw(s); } catch (e) { fail('draw', e); }
    try { hud(s); } catch (e) { fail('draw', e); }
    if (!sceneryOff) try {
    if (follow && window.RailScenery && (stage || !$('follow').hidden)) {
        const wcv = stage ? stage.canvas : mainWin, wctx = stage ? stage.ctx : mainCtx, dpr = stage ? stage.win.devicePixelRatio || 1 : dpr0(), w = wcv.clientWidth, h = wcv.clientHeight;
         
         
        const wd = (w > 700 ? Math.min(dpr, 1.25) : dpr) * sceneQ;
        if (wcv.width !== Math.round(w * wd) || wcv.height !== Math.round(h * wd)) { wcv.width = Math.round(w * wd); wcv.height = Math.round(h * wd); }
        wctx.setTransform(wd, 0, 0, wd, 0, 0);
        if (winAuto) { const b = RailScenery.bestWindow(follow); if (b != null) { win = b; winAuto = false; lastHud = 0; } }
        const f = follow, r = f.r, tl = r.runs[f.dir].tl, A = { x: 0, y: 0 }, B = { x: 0, y: 0 };
        at(r, f.d - .25, A); at(r, f.d + .25, B);    
        let heading = Math.atan2(B.x - A.x, B.y - A.y) * 180 / Math.PI; if (f.dir) heading += 180;
        const near = f.stopped ? tl[f.k] : (tl[f.k + 1] && Math.abs(tl[f.k + 1].d - (f.dir ? r.len - f.d : f.d)) < .12 ? tl[f.k + 1] : Math.abs(tl[f.k].d - (f.dir ? r.len - f.d : f.d)) < .12 ? tl[f.k] : null);
        const passing = win === 1 && speed <= 5 && !f.stopped ? passingTrains(f, heading) : null, tScene = performance.now();
        RailScenery.withView(() => RailScenery.draw(wctx, w, h, f, {
          names: speed <= 5, passing, lite, frame: stage ? stage.frame : undefined, day: lastSky.day, month: sceneMonth(), win, now: sceneNow(), heading, lat: f.y, lon: f.x / COS,
          stop: near ? signStop(near, tl, f.dir ? r.len - near.d : near.d, r.ghost && mode !== 'year') : null,
        }));
         
        sceneMs += (performance.now() - tScene - sceneMs) * .08;
        if (real - sceneQAt > 1500) {
          const i = SCENE_Q.indexOf(sceneQ);
          if (sceneMs > 11 && i < SCENE_Q.length - 1) { sceneQ = SCENE_Q[i + 1]; sceneQAt = real; sceneMs = 8; }
          else if (sceneMs < 5 && i > 0) { sceneQ = SCENE_Q[i - 1]; sceneQAt = real; sceneMs = 8; }
        }
      }
    } catch (e) { if (fail('scenery', e) > 20) sceneryOff = true; }
  }

   
  const pts = new Map(); let moved = 0, pinch = 0;
  function zoomAt(px, py, f) {
    const z = Math.max(baseZ * .7, Math.min(baseZ * 80, view.z * f));
    const wx = (px - W / 2) / view.z + view.cx, wy = view.cy - (py - H / 2) / view.z;
    view.z = z; view.cx = wx - (px - W / 2) / z; view.cy = wy + (py - H / 2) / z;
    if (target) target.z = z;
  }
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); moved = 0; cv.classList.add('drag'); });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.offsetX - p.x, dy = e.offsetY - p.y;
    if (pts.size === 1) {
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6) { view.cx -= dx / view.z; view.cy += dy / view.z; if (!tied()) target = null; else if (moved > 40) { goAway(); target = null; } }
    }
    p.x = e.offsetX; p.y = e.offsetY;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinch);
      pinch = d; moved = 99;
    }
  });
  const up = e => {
    pts.delete(e.pointerId); pinch = 0; cv.classList.remove('drag');
    if (moved <= 6 && e.type === 'pointerup') pick(e.offsetX, e.offsetY);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('zoomIn').onclick = () => zoomTo(1.8); $('zoomOut').onclick = () => zoomTo(1 / 1.8); $('zoomAll').onclick = wide;
  function zoomTo(f) {    
    const z = Math.max(baseZ * .7, Math.min(baseZ * 80, (target ? target.z : view.z) * f));
    if (tied()) { view.z = z; return; }
    target = { cx: target ? target.cx : view.cx, cy: target ? target.cy : view.cy, z };
  }
   
  setInterval(() => { const n = view.z > baseZ * 1.35 || !!tied(); document.documentElement.classList.toggle('near', n); $('zoomAll').hidden = !n; }, 300);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * .0015)); }, { passive: false });
  function pick(px, py) {
    let best = 24, hit = null;
    const cityOk = view.z / baseZ > 2.2;
    for (const t of trains) {
      if (t.r.K.city && !cityOk) continue;
      const d = Math.hypot(sx(t.x) - px, sy(t.y) - py);
      if (d < best) { best = d; hit = t; }
    }
     
    let bs = null, bd = 16;
    if (view.z / baseZ >= 3 && window.railBoard) for (const q of stationList) { if (!stationOn(q, view.z / baseZ)) continue; const d = Math.hypot(sx(q.lon * COS) - px, sy(q.lat) - py); if (d < bd) { bd = d; bs = q; } }
    if (hit && !(bs && bd + 5 < best)) rideOn(hit);
    else if (bs) window.railBoard.open(bs.name, { ghost: bs.ghost, fly: false });
  }
  function closeMenu() { if ($('controls').classList.contains('open')) { $('controls').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); $('menuBtn').setAttribute('aria-pressed', 'false'); } }
  function startFollow(t) { arrived = ''; closeMenu(); setTimeout(() => emit('follow'), 0); follow = t; away = false; last = { id: t.id, name: t.r.name }; $('hint').style.opacity = 0; lastHud = 0; win = 0; winAuto = !!window.RailScenery; }
   
  let likeBig = true;
  function rideOn(t) { startFollow(t); if (likeBig && innerWidth >= 1000 && innerHeight >= 640) setBig(true); }
  function setSpeed(v) { speed = v; emit('speed'); for (const [id, x] of [['sp1', 1], ['sp60', 60], ['sp600', 600]]) $(id).setAttribute('aria-pressed', String(x === v)); }
  $('sp1').onclick = () => setSpeed(1); $('sp60').onclick = () => setSpeed(60); $('sp600').onclick = () => setSpeed(600);
  if ($('nowMini')) $('nowMini').onclick = () => $('nowBtn').click();
  $('nowBtn').onclick = () => { simNow = Date.now(); offset = 0; setSpeed(1); emit('time'); };
  function setMode(m) {
    if (m === 'y2005') { m = 'year'; year = 2005; }
    mode = m; lastHud = 0;
    for (const x of ['overlay', 'now', 'year']) $('m-' + x).setAttribute('aria-pressed', String(x === m));
    $('yearRow').hidden = m !== 'year' || !HIST; $('year').value = year; $('yearOut').textContent = year + '年ごろ';
    if (follow && !routeOn(follow.r)) { follow = null; away = false; target = null; }
    updateKm(); emit('mode');
  }
  function setYear(y) { year = Math.max(1950, Math.min(2026, y | 0)); setMode('year'); }
  for (const x of ['overlay', 'now', 'year']) $('m-' + x).onclick = () => setMode(x);
   
  if (!HIST) { $('m-year').textContent = '2005年ごろ'; $('m-year').onclick = () => setMode('y2005'); }
  $('year').oninput = e => { stopPlay(); setYear(+e.target.value); };
   
  const trackLen = tr => { let s = 0; for (let i = 1; i < tr.n; i++) s += Math.hypot(tr.X[i] - tr.X[i - 1], tr.Y[i] - tr.Y[i - 1]); return s * KM; };
  for (const tr of htracks) tr.km = trackLen(tr);
  const trackKmAt = y => HIST ? Math.round(htracks.reduce((s, tr) => s + (tr.kind === 'rail' && y >= tr.b && y <= tr.e ? tr.km : 0), 0)) : null;
  function updateKm() { const k = mode === 'year' ? trackKmAt(year) : null; $('yearKm').textContent = k == null ? '' : `線路 ${k.toLocaleString('ja-JP')} km`; }
  let playTimer = null;
  function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; $('yearPlay').textContent = '▶ 再生'; $('yearPlay').setAttribute('aria-pressed', 'false'); emit('play'); } }
  function playYears(from, to, msPerYear) {
    stopPlay(); setYear(from == null ? (year >= 2026 ? 1950 : year) : from); const end = to || 2026;
    $('yearPlay').textContent = '■ 止める'; $('yearPlay').setAttribute('aria-pressed', 'true');
    playTimer = setInterval(() => { if (year >= end) { stopPlay(); return; } setYear(year + 1); }, msPerYear || 420);
    emit('play');
  }
  $('yearPlay').onclick = () => playTimer ? stopPlay() : playYears();
  $('pickBtn').onclick = () => {
    const pick = () => { const c = trains.filter(t => !t.r.K.city && !t.stopped); if (c.length) rideOn(c[Math.floor(Math.random() * c.length)]); return !!c.length; };
    if (pick()) return;
    window.rail.setTime('07:30'); setTimeout(pick, 200);    
  };
  $('sideBtn').onclick = () => { win = 1 - win; winAuto = false; lastHud = 0; };
  $('bigBtn').onclick = () => { likeBig = !$('follow').classList.contains('big'); setBig(likeBig); };
  $('wideBtn').onclick = wide; $('unfollowBtn').onclick = unfollow;
  if ($('ekiBtn')) $('ekiBtn').onclick = () => { const n = $('ekiBtn').dataset.n, g = !!$('ekiBtn').dataset.g; if (!n || !window.railBoard) return; window.railBoard.open(n, { ghost: g, fly: true }); };
   
  function unfollow() { arrived = ''; follow = null; away = false; target = null; emit('follow'); }
  function goAway() { if (!tied()) return; away = true; lastHud = 0; emit('follow'); }    
  function comeBack() { if (follow) { away = false; lastHud = 0; emit('follow'); return true; } const t = last && trains.find(x => x.id === last.id); if (t) rideOn(t); return !!t; }
   
  function rideBar() {
    const el = $('ride'); if (!el) return; const t = follow || (last && trains.find(x => x.id === last.id)), show = !!t && !tied();
    if (!t && !follow && last && trains.length) last = null;
    el.hidden = !show; if (!show) return; const k = (follow ? 'n|' : 'l|') + t.id; if (el.dataset.k === k) return; el.dataset.k = k;
    el.classList.toggle('on', !!follow); $('rideTxt').textContent = follow ? '乗車中' : 'さっきの列車'; $('rideName').textContent = t.r.name;
    $('rideBack').textContent = follow ? '車窓にもどる' : 'また乗る'; $('rideOff').textContent = follow ? '降りる' : 'とじる';
  }
  if ($('ride')) { $('rideBack').onclick = comeBack; $('rideOff').onclick = () => { if (follow) unfollow(); else last = null; lastHud = 0; rideBar(); }; }
  function setBig(b) { setTimeout(() => emit('big'), 0); $('follow').classList.toggle('big', !!b); fitCards(); $('bigBtn').textContent = b ? '車窓を小さく' : '車窓を大きく'; }
   
  $('menuBtn').onclick = e => { if (!tucked()) { unfold(); return; } const o = $('controls').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(o)); e.currentTarget.setAttribute('aria-pressed', String(o)); };
  cv.addEventListener('pointerdown', closeMenu);
   
  let lastTouch = performance.now();
  const wideScreen = () => innerWidth > 640 && innerHeight > 520;    
  const tucked = () => !wideScreen() || document.documentElement.classList.contains('cramped');
  

  const dockAt = { k: '', w: 0, h: 0 };
  function fitCards() {
    const root = document.documentElement, f = $('follow'), wide = wideScreen(), lm = root.classList.contains('lm-open'), C = $('clock').getBoundingClientRect(), shown = !f.hidden;
    if (wide && shown && !lm && !f.classList.contains('big')) {
      const room = f.getBoundingClientRect().bottom - C.bottom - 10, rest = () => f.offsetHeight - $('win').offsetHeight; let lv = 0;
      for (; ; lv++) { f.classList.remove('lowb'); for (let i = 1; i < 4; i++) f.classList.toggle('low' + i, i <= lv); if (lv === 3 || rest() + 112 <= room) break; }
      const pane = [...f.querySelectorAll('.pane')].find(e => !e.hidden); f.style.setProperty('--pane-h', '150px');
      if (lv === 3 && pane) f.style.setProperty('--pane-h', Math.max(84, Math.min(150, Math.floor(150 - (rest() + 72 - room)))) + 'px');
      f.style.setProperty('--win-h', Math.max(72, Math.min(236, Math.floor(room - rest()))) + 'px');
    } else {
      f.classList.remove('low1', 'low2', 'low3', 'lowb'); f.style.removeProperty('--win-h'); f.style.removeProperty('--pane-h');
      const over = () => C.bottom + 10 - f.getBoundingClientRect().top;
      if (wide && shown && !lm && over() > 0) {    
        const w = $('win'), p = [...f.querySelectorAll('.pane')].find(e => !e.hidden), h = f.offsetHeight - over(), pad = f.offsetHeight - f.querySelector('.f-view').offsetHeight;
        f.classList.add('lowb'); f.style.setProperty('--win-h', Math.max(110, Math.floor(h - pad - (w.getBoundingClientRect().top - f.querySelector('.f-view').getBoundingClientRect().top + f.querySelector('.scene').offsetHeight + 7))) + 'px');
        if (p) { f.style.setProperty('--pane-h', p.offsetHeight + 'px'); const o = over(); if (o > 0) f.style.setProperty('--pane-h', Math.max(84, Math.floor(p.offsetHeight - o)) + 'px'); }
      }
    }
    let hit = false;
    if (wide && !lm) {
      const k = [innerWidth, innerHeight, mode].join(); if (dockAt.k !== k) { root.classList.remove('cramped'); dockAt.k = k; } if (!root.classList.contains('cramped')) { dockAt.w = $('dock').offsetWidth; dockAt.h = $('dock').offsetHeight; }
      const c = $('controls').getBoundingClientRect(), left = c.right - dockAt.w - 8, bottom = c.top + dockAt.h + 8, F = f.getBoundingClientRect(), b = $('board'), B = b && !b.hidden ? b.getBoundingClientRect() : null;
      hit = left < C.right || (B && left < B.right && bottom > B.top) || (shown && left < F.right && bottom + (root.classList.contains('cramped') ? 16 : 0) > F.top);
    }
    if (hit !== root.classList.contains('cramped')) { root.classList.toggle('cramped', hit); $('controls').classList.remove('open', 'folded'); $('menuBtn').setAttribute('aria-expanded', 'false'); $('menuBtn').setAttribute('aria-pressed', 'false'); cover.t = -1e9; }
  }
  addEventListener('resize', fitCards); setInterval(fitCards, 300);
  if (window.ResizeObserver) { const o = new ResizeObserver(fitCards); o.observe($('follow')); o.observe($('clock')); }    
  function unfold() { lastTouch = performance.now(); $('controls').classList.remove('folded'); }
  addEventListener('pointermove', unfold, { passive: true });
  addEventListener('pointerdown', unfold, { passive: true });
  addEventListener('keydown', unfold);
  $('controls').addEventListener('focusin', unfold);
  setInterval(() => {
    if (tucked()) { $('controls').classList.remove('folded'); return; }
    const c = $('controls'), busy = c.matches(':hover') || c.contains(document.activeElement) || !$('about').hidden;
    const touring = !!(window.railTour && railTour.running);
     
    if (!busy && (touring ? performance.now() - lastTouch > 1500 : performance.now() - lastTouch > (tied() ? 3000 : 10000))) c.classList.add('folded');
  }, 500);
  $('aboutBtn').onclick = () => { $('controls').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); $('menuBtn').setAttribute('aria-pressed', 'false'); $('about').hidden = false; $('about').querySelector('.sheet').scrollTop = 0; $('aboutClose').focus({ preventScroll: true }); };
  $('aboutClose').onclick = () => { $('about').hidden = true; };
  $('about').addEventListener('click', e => { if (e.target.id === 'about') $('about').hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('about').hidden) $('about').hidden = true; else goAway(); } });    
  setTimeout(() => { $('hint').style.opacity = 0; }, 9000);

   
   
  const unproj = (x, y) => [x / COS, y];
  const stationList = (() => {    
    const m = new Map(), P = { x: 0, y: 0 };
    for (const r of routes) for (const st of r.stops) {
      const key = st.name + '|' + (r.ghost ? 'g' : 'n');
      let e = m.get(key); if (!e) { at(r, st.d, P); const [lon, lat] = unproj(P.x, P.y); m.set(key, e = { name: st.name, lon, lat, ghost: r.ghost, routes: [] }); }
      if (e.routes.length < 12) e.routes.push(r.id);
    }
    return [...m.values()];
  })();
   
  const byId = new Map(routes.map(r => [r.id, r]));
  function stationOn(q, zr) { return q.routes.some(i => { const r = byId.get(i); return routeOn(r) && (!r.K.city || zr > 14); }); }
  window.rail = {
    setTime(hhmm, date) { const d = date ? new Date(date + 'T00:00:00+09:00') : new Date(Date.now() + 9 * 3600e3); const base = date ? d.getTime() : Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - 9 * 3600e3; simNow = base + hm(hhmm) * 1000; offset = simNow - Date.now(); emit('time'); },
    now() { simNow = Date.now(); offset = 0; setSpeed(1); emit('time'); },
    setSeason(k) { season = SEASONS[k] ? k : ''; lastHud = 0; emit('time'); }, get season() { return season; }, get sceneMonth() { return sceneMonth(); },
    setSpeed, setMode, setYear, playYears, stopPlay, unfollow, setBig, wide, goAway, comeBack,
    setWin(n) { win = n ? 1 : 0; winAuto = false; lastHud = 0; },
     
    followId(id) { const pick = hit => trains.find(x => hit(x) && !x.stopped) || trains.find(hit); const t = pick(x => x.id === id) || pick(x => x.r.id === id) || (id.replace(/\/$/, '').includes('/') ? null : pick(x => x.id.startsWith(id.replace(/\/$/, '') + '/'))); if (t) startFollow(t); return !!t; },
    followRandom(filter) { const c = trains.filter(x => !x.r.K.city && !x.stopped && (!filter || filter(x))); if (!c.length) return false; startFollow(c[Math.floor(Math.random() * c.length)]); return true; },
    flyTo(lon, lat, zoom) { away = !!follow; target = { cx: lon * COS, cy: lat, z: baseZ * (zoom || 6) }; emit('follow'); },
    get state() { return { mode, year, speed, big: $('follow').classList.contains('big'), win, follow: follow ? { id: follow.id, route: follow.r.id, name: follow.r.name, ghost: follow.r.ghost, stopped: follow.stopped } : null, away, playing: !!playTimer, sec: secOfDay(simNow), ms: simNow, hasHistory: !!HIST, zoom: view.z / baseZ }; },
    glowGone(ms) { glowUntil = performance.now() + (ms || 0); },
    get trains() { return trains; }, get errors() { return errors.slice(); }, get sceneryOff() { return sceneryOff; }, get lite() { return lite; }, setFine(v) { fine = !!v; }, get sceneQ() { return sceneQ; },
    routes: routes.map(r => ({ id: r.id, name: r.name, kind: r.kind, era: r.era, ghost: r.ghost, km: r.len, from: r.stops[0].name, to: r.stops[r.stops.length - 1].name, born: r.born, died: r.died, y1: r.y1 || null })),
    stations: stationList, trackKmAt,
     
    goneKm: (() => { const L = g => { let s = 0; for (let i = 1; i < g.n; i++) s += Math.hypot(g.X[i] - g.X[i - 1], g.Y[i] - g.Y[i - 1]) * KM; return s; };
      let gone = 0, now = 0; for (const t of tracks) if (t.kind === 'rail') { if (t.gone) gone += L(t); else now += L(t); }
      return { km: Math.round(gone), pct: Math.round(1000 * gone / (gone + now)) / 10 }; })(),
    lonlat(t) { return [t.x / COS, t.y]; },                                   
    routePoint(id, km) { const r = routes.find(r => r.id === id); if (!r) return null; const P = { x: 0, y: 0 }; at(r, km, P); return [P.x / COS, P.y]; },    
     
    timesAt(name, n) {
      const s = secOfDay(simNow), out = [];
      for (const r of routes) {
        if (!routeOn(r)) continue;
        for (let dir = 0; dir < 2; dir++) {
          const run = r.runs[dir], k = run.tl.findIndex(x => x.name === name); if (k < 0) continue;
          const last = k === run.tl.length - 1;
          for (let i = 0; i < run.deps.length; i++) {
            const e = run.of(i)[k], stay = last ? 0 : e.dep - e.arr;
            let w = (run.deps[i] + (last ? e.arr : e.dep) - s) % DAY; if (w < 0) w += DAY;
            out.push({ wait: w, sec: (s + w) % DAY, arrive: last, here: !last && w <= stay, to: run.tl[run.tl.length - 1].name, from: run.tl[0].name, name: r.name, kind: r.kind, ghost: r.ghost, route: r.id, id: r.id + '/' + dir + '/' + i + (r.alt ? dayK : '') });
          }
        }
      }
      return out.sort((a, b) => a.wait - b.wait).slice(0, n || 6);
    },
     
    dayCount(name) { let n = 0; for (const r of routes) { if (!routeOn(r)) continue; for (let dir = 0; dir < 2; dir++) { const run = r.runs[dir]; if (run.tl.some(x => x.name === name)) n += run.deps.length; } } return n; },
     
    landWords(land, n) { return LAND_GROUPS.map(([name, ks]) => [name, [...ks].reduce((a, k) => a + (land[k] || 0), 0)]).filter(x => x[1] >= .05).sort((a, b) => b[1] - a[1]).slice(0, n || 3).map(x => `${x[0]} ${Math.round(x[1] * 100)}%`); },
    

    stationFacts(name, ghost) {
      const st = stationList.find(x => x.name === name && !!x.ghost === !!ghost); if (!st) return null;
      const X = st.lon * COS, Y = st.lat, d2 = t => {    
        let b = 1e9;
        for (let i = 1; i < t.n; i++) {
          const ax = (t.X[i - 1] - X) * KM, ay = (t.Y[i - 1] - Y) * KM, bx = (t.X[i] - X) * KM, by = (t.Y[i] - Y) * KM, ex = bx - ax, ey = by - ay, L = ex * ex + ey * ey;
          const u = L ? Math.max(0, Math.min(1, -(ax * ex + ay * ey) / L)) : 0, px = ax + ex * u, py = ay + ey * u, v = px * px + py * py; if (v < b) b = v;
        }
        return b;
      };
       
      const kinds = new Set(); for (const r of routes) if (!!r.ghost === !!ghost && r.stops.some(x => x.name === name)) kinds.add(r.kind === 'subway' || r.kind === 'tram' ? r.kind : 'rail');
      let line = '', best = 1e9; const gone = new Set(), near = [];
      for (const t of tracks) {
        const v = d2(t);
        if (!!t.gone === !!ghost && t.kind === 'rail' && kinds.has('rail')) { if (v < best) { best = v; line = t.name; } if (v < .09 && !near.includes(t.name)) near.push(t.name); }
        if (!ghost && t.gone && v < .64) gone.add(t.name);    
      }
       
      const CITY = { 'subway-namboku': '南北線', 'subway-tozai': '東西線', 'subway-toho': '東豊線', 'sapporo-tram': '札幌市電', 'e-sapporo-tram': '札幌市電', 'hakodate-tram': '函館市電' };
      for (const r of routes) if (!!r.ghost === !!ghost && (r.kind === 'subway' || r.kind === 'tram') && r.stops.some(x => x.name === name)) { const nm = CITY[r.id] || CITY[r.id.replace(/-(\d+|jieitai|nango7|sapporo)$/, '')]; if (nm && !near.includes(nm)) near.push(nm); }
      const lines = near.length ? near : line ? [line] : [];
      const byKind = {}; let n = 0, first = 1e9, last = -1;
      for (const r of routes) {
        if (!!r.ghost !== !!ghost || (!ghost && r.era !== 'now')) continue;
        for (let dir = 0; dir < 2; dir++) {
          const run = r.runs[dir], e = run.tl.find(x => x.name === name); if (!e) continue;
          const c = run.deps.length; n += c; byKind[r.kind] = (byKind[r.kind] || 0) + c;
          for (const dp of run.deps) { const tt = ((dp + e.dep - 4 * 3600) % DAY + DAY) % DAY; if (tt < first) first = tt; if (tt > last) last = tt; }    
        }
      }
      for (const l of lines) gone.delete(l);
      return { line: lines[0] || '', lines, kinds: [...kinds], n, byKind, first: n ? (first + 4 * 3600) % DAY : null, last: n ? (last + 4 * 3600) % DAY : null, gone: [...gone] };
    },
     
     
    sceneAt(routeId, km, c, w, h, win, stopName, extra) {    
      const r = routes.find(x => x.id === routeId); if (!r || !window.RailScenery) return false;
      const A = { x: 0, y: 0 }, B = { x: 0, y: 0 }; at(r, km - .25, A); at(r, km + .25, B);
      const heading = Math.atan2(B.x - A.x, B.y - A.y) * 180 / Math.PI, P = at(r, km, { x: 0, y: 0 });
      const t = { r, d: km, dir: 0, stopped: !(extra && extra.v), v: extra && extra.v || 0 };
      if (!RailScenery.ready(r)) return false;
      RailScenery.draw(c, w, h, t, Object.assign({ lite: false, still: !(extra && extra.v), frame: extra ? undefined : 'none', day: lastSky.day, month: sceneMonth(), win: win ? 1 : 0, now: sceneNow(), heading, lat: P.y, lon: P.x / COS, stop: stopName ? { name: stopName, d: km } : null }, extra || {}));
      return true;
    },
    bestSide(routeId) { const r = routes.find(x => x.id === routeId); return r && window.RailScenery ? RailScenery.bestWindow({ r, dir: 0 }) : 0; },
     
    neighbors(name, ghost) {
       
       
       
      const pos = n => stationList.find(x => x.name === n && !!x.ghost === !!ghost), bad = n => /[((]/.test(n) && !/線[))]$/.test(n);    
      for (const tier of [['local', 'ghost'], ['rapid'], null]) {
        let best = null, edge = null; const ends = [];
        for (const r of routes) {
          if (!!r.ghost !== !!ghost || (tier ? !tier.includes(r.kind) : ['local', 'ghost', 'rapid'].includes(r.kind))) continue;
          const k = r.stops.findIndex(x => x.name === name); if (k < 0) continue;
          const inner = k > 0 && k < r.stops.length - 1 && !bad(r.stops[k - 1].name) && !bad(r.stops[k + 1].name);
          const w = inner ? r.stops[k + 1].d - r.stops[k - 1].d : 0;    
          if (inner && (!best || (r.kind === 'express' ? w < best.w : r.stops.length > best.r.stops.length))) best = { r, k, w };
          if (!inner && r.stops.length > 1) { const nb = r.stops[k > 0 ? k - 1 : 1].name; if (!bad(nb)) { ends.push({ r, k, nb }); if (!edge || r.stops.length > edge.r.stops.length) edge = { r, k }; } }
        }
        if (best) { const st = best.r.stops, k = best.k; return { prev: st[k - 1].name, next: st[k + 1].name, route: best.r.id, kind: best.r.kind, km: st[k].d }; }
        if (!edge) continue;
        const st = edge.r.stops, k = edge.k, one = (k > 0 ? st[k - 1] : st[1]).name, me = pos(name), p1 = pos(one);
        let other = '', score = -.34;
        if (me && p1) for (const e of ends) {
          if (e.nb === one) continue; const p2 = pos(e.nb); if (!p2) continue;
          const ax = (p1.lon - me.lon) * COS, ay = p1.lat - me.lat, bx = (p2.lon - me.lon) * COS, by = p2.lat - me.lat;
          const c = (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1); if (c < score) { score = c; other = e.nb; }
        }
         
         
        if (!other && !ghost && me && p1 && edge.r.kind !== 'subway' && edge.r.kind !== 'tram') {
          let near = 1e9;
          for (const r of routes) {
            if (r.ghost || r.id.startsWith('e-')) continue; const i = r.stops.findIndex(x => x.name === name); if (i < 0) continue;
            for (const y of [r.stops[i - 1], r.stops[i + 1]]) {
              if (!y || bad(y.name) || y.name === one) continue; const p2 = pos(y.name); if (!p2) continue;
              const ax = (p1.lon - me.lon) * COS, ay = p1.lat - me.lat, bx = (p2.lon - me.lon) * COS, by = p2.lat - me.lat, d = Math.hypot(bx, by);
              if ((ax * bx + ay * by) / (Math.hypot(ax, ay) * d || 1) < -.2 && d < near) { near = d; other = y.name; }
            }
          }
          if (!other) { const e = ends.find(x => x.nb !== one && (p => p && Math.hypot((p.lon - me.lon) * COS, p.lat - me.lat) < .22)(pos(x.nb))); if (e) other = e.nb; }
        }
        const first = k > 0;    
        return { prev: first ? one : other, next: first ? other : one, route: edge.r.id, kind: edge.r.kind, km: st[k].d };
      }
      return null;
    },
     
    setStage(s, w) { stage = s; hostWin = w || window; nextFrame(); },
    get rideInfo() { if (!follow) return null; const t = follow, tl = t.r.runs[t.dir].of(t.i), nx = tl[t.k + 1], d = new Date(simNow + 9 * 3600e3);
      return { id: t.id, away, name: t.r.name, clock: pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()), end: tl[tl.length - 1].name, now: t.stopped ? (nx ? `${tl[t.k].name} に停車中` : `終点 ${tl[t.k].name}`) : `${tl[t.k].name} → ${nx.name}` }; },
    get arrived() { return arrived; },
    flipWin() { $('sideBtn').click(); },
     
    riding() { return tied() ? { t: follow, win, speed, era: mode === 'year' ? year : 0 } : null; },
     
    secTo(d) {
      if (!follow) return null; const r = follow.r, tl = r.runs[follow.dir].of(follow.i), x = follow.dir ? r.len - d : d; let k = 0; while (k < tl.length - 2 && x > tl[k + 1].d) k++;
      const T = tl[k + 1].arr - tl[k].dep, q = (x - tl[k].d) / (tl[k + 1].d - tl[k].d || 1); let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (ease(m, T) < q) a = m; else b = m; }
      return tl[k].dep + a * T - follow.t;
    },
     
    leap(sec, w) { if (!follow || !(sec > 0)) return false; simNow += sec * 1000; offset = simNow - Date.now(); trains = compute(secOfDay(simNow)); if (w === 0 || w === 1) { win = w; winAuto = false; } lastHud = 0; emit('time'); return true; },
    lonLat(id, km) { const r = routes.find(x => x.id === id), p = at(r, km, { x: 0, y: 0 }); return [p.x / COS, p.y]; },
    followTrain(id) { const t = trains.find(x => x.id === id); if (t) startFollow(t); return !!t; },
     
    rideFrom(id, depSec) {
      const now = secOfDay(simNow), ahead = ((depSec - 50 - now) % DAY + DAY) % DAY;    
      if (ahead > DAY - 120 || ahead < 1) { const t = trains.find(x => x.id === id); if (t) rideOn(t); return 'now'; }
      simNow += ahead * 1000; offset = simNow - Date.now(); trains = compute(secOfDay(simNow)); emit('time');
      const t = trains.find(x => x.id === id); if (t) rideOn(t);
      return t ? 'jumped' : 'none';
    }, pinLabel(n) { pinName = n || ''; }, toScreen(lon, lat) { return [sx(lon * COS), sy(lat)]; }, on(f) { listeners.push(f); }, view,
  };

   
  try {
    let km = 0, pts = 0, perDay = 0; for (const r of routes) { km += r.len; pts += Math.floor(r.len / .1) + 1; perDay += r.base[0].deps.length + r.base[1].deps.length; }
    const man = n => n >= 1e4 ? '約' + Math.round(n / 1e4).toLocaleString('ja-JP') + '万' : Math.round(n).toLocaleString('ja-JP');
    $('aboutScale').textContent = `作り込みの量:この画面には、${routes.length} の系統(いまの列車と、ありし日の列車。地下鉄も含む)と、1日あたり ${perDay.toLocaleString('ja-JP')} 本ぶんのダイヤが入っています。車窓と線路の横顔は、全系統の線路に沿って 100m ごと(延べ ${Math.round(km / 100) * 100 >= 1000 ? '約' + (Math.round(km / 100) * 100).toLocaleString('ja-JP') : Math.round(km)} km、約${(pts / 1e4).toFixed(1)}万地点)に、左右の土地利用 14 か所と標高 17 か所を国のメッシュデータから拾って作りました(値にして${man(pts * 31)}個)。人の手で1つずつ描いたものではなく、プログラムと AI(Claude)で組み立てています。`;
  } catch (e) { fail('about', e); }
  addEventListener('resize', resize); resize(); view.z = baseZ; view.cy = homeCy();
  nextFrame();
})();
