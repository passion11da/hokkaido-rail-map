

(() => {
  'use strict';
  const P = window.RailSceneryParts, { mix, rgb, hash, clamp } = P.u;
  const TAU = Math.PI * 2, HQS = [7, 11, 15, 19], SIZES = [32, 64, 128, 256, 512], TIERS = [48, 96, 192, 384];
  const SEA = se => se.snow ? 'W' : se.late ? 'L' : se.autumn ? 'A' : se.spring ? 'S' : 'U';
  const fogOf = (env, km) => { const a = env.air([0, 0, 0], km), b = env.air([255, 255, 255], km); return Math.round(clamp(1 - (b[0] - a[0]) / 255, 0, 1) * 4); };
  const ASP = { c: vi => (.44 + .24 * [.3, .7, .55, .2][vi]) * 1.12, i: () => .74, l: () => .58, b: vi => .86 + .03 * vi };
  const XS = { c: 1, i: 1, l: 1, b: .85 };    
  const COMBO = [[0, 0], [1, 1], [2, 0], [3, 1]];    
  const TA = 3.8;
  const WTAB = { 0: { c: 1 }, 1: { b: .72, i: .1, c: .18 }, 2: { c: .4, b: .3, i: .15, l: .15 }, 3: { i: .62, b: .16, c: .22 }, 4: { l: .72, c: .16, b: .12 }, 5: { b: .75, i: .25 } };

  function typeOf(th, h) {
    if (P.__gt !== undefined) return P.__gt;    
    if (th.sp) { const q = hash(th.key, 3); if (th.thin === false && q < .12) return 2; return 'teasp'.includes(th.sp) ? 0 : th.sp === 'k' ? 4 : 'cd'.includes(th.sp) ? 3 : 1; }    
    if (h < 9 && hash(th.key, 2) < .6) return 5;
    const r = hash(th.key, 1); return r < .26 ? 0 : r < .48 ? 1 : r < .76 ? 2 : r < .86 ? 3 : r < .96 ? 4 : 5;
  }

   
  function plan(o, size) {
    const T = P.treePaint, R = T.mkr(T.hstr('grv' + o.type + '|' + o.vs + (o.flip ? 'f' : '') + '|' + o.hq + (o.thin ? 'T' : '')));
    const H = size, HQ = H / 1.08, mh = HQ / o.hq, trees = [], tufts = [], tab = WTAB[o.type];
    const pickKind = row => { if (o.type === 0 && row === 1 && R() < .1) return 'i'; let tot = 0; for (const k in tab) tot += tab[k]; let r = R() * tot; for (const k in tab) { r -= tab[k]; if (r <= 0) return k; } return 'c'; };
    const rows = o.thin ? [{ n: 3, base: .02, ht: [.86, 1], row: 1 }] : [{ n: 9 + ((R() * 3) | 0), base: .1, ht: [.72, .9], row: 0 }, { n: 6 + ((R() * 2) | 0), base: .025, ht: [.84, 1], row: 1 }];
    for (const rw of rows) {
      let order = []; for (let i = 0; i < rw.n; i++) order.push(i);
      for (let i = order.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
      for (let i = 0; i < rw.n; i++) {
        const kind = pickKind(rw.row), cb = COMBO[(R() * 4) | 0];
        let htf = rw.ht[0] + (rw.ht[1] - rw.ht[0]) * (o.type === 0 ? .5 + (R() - .5) * .3 : R());
        if (o.type === 5) htf *= .62;
        const ht = HQ * htf * (kind === 'b' ? .95 : 1);
        let tier = TIERS[TIERS.length - 1]; for (const t of TIERS) if (t >= ht * .85) { tier = t; break; }
        const wm = ASP[kind](cb[0]) * ht * XS[kind] * (o.type === 5 && kind === 'b' ? 1.5 : 1), W = H * 20 / (o.hq * 1.08) / 1;    
        const wpx = W; const cx0 = (i + .5 + (R() - .5) * .6) / rw.n, half = wm / 2 + 1;
        const x = clamp(cx0 * wpx, half, wpx - half);
        const ex = clamp((x - W / 2) / (W / 2 - 1.7 * mh), -1, 1), base = o.sea === 'W' && rw.row === 0 ? .062 * Math.sqrt(1 - ex * ex) : rw.base;    
        trees.push({ kind, vi: cb[0], fl: cb[1], tier, x, by: H - HQ * base, ht, wd: wm, row: rw.row });
      }
    }
    const nT = o.thin ? 5 : 18, W = H * 20 / (o.hq * 1.08), edge = x => clamp(Math.min(x, W - x) / (3.5 * mh), .45, 1);
    for (let i = 0; i < nT; i++) {
      const back = !o.thin && i < nT * .4, x = W * (.06 + .88 * (i + .5 + (R() - .5) * .8) / nT), sub = (R() * 4) | 0, rr = R();
      const sea = o.sea;
      const kind = sea === 'W' ? 'snow' : sea === 'A' && rr < .3 ? 'susuki' : rr < .5 ? 'sasa' : rr < .62 && (sea === 'U' || sea === 'S') ? 'fuki' : 'grass';
      const wd = (4.5 + 3 * R()) * mh * (back ? .75 : 1) * edge(x), hh = wd / TA;
      let tier = 128; for (const t of [32, 64, 128]) if (t >= hh * .9) { tier = t; break; }
      tufts.push({ kind, sub, tier, x, by: H - (back ? HQ * .035 : 0) + 1, hh, wd, fl: R() < .5, back });
    }
    return { trees, tufts, HQ, mh, W };
  }

   
  const treeKey = (t, o, lk) => 'gt|' + t.kind + '|' + t.vi + '|' + t.fl + '|' + t.tier + '|' + o.sea + '|' + lk;
  const tuftKey = (u, o, lk) => 'gu|' + u.kind + '|' + u.sub + '|' + u.fl + '|' + u.tier + '|' + o.sea + '|' + lk;
  function treeSprite(t, o, env, th, lk) {
    const T = P.treePaint, w = Math.max(4, Math.round(t.tier * ASP[t.kind](t.vi)));
    return P.bakeExact(treeKey(t, o, lk), w, t.tier, (g, w2, h2) => {
      const C = T.mkC(env, th, !!t.fl); if (t.fl) { g.translate(w2, 0); g.scale(-1, 1); }
      const R = T.mkr(T.hstr('g' + t.kind) + t.vi * 7919), s = o.sea;
      if (t.kind === 'c') T.paintConifer(g, w2, h2, C, R, t.vi);
      else if (t.kind === 'i') T.paintBirch(g, w2, h2, C, R, t.vi, s);
      else if (t.kind === 'l') T.paintLarch(g, w2, h2, C, R, t.vi, s);
      else T.paintBroad(g, w2, h2, C, R, t.vi, s);
    });
  }
  function tuftSprite(u, o, env, th, lk) {
    const T = P.treePaint, h = u.tier, w = Math.round(h * TA);
    return P.bakeExact(tuftKey(u, o, lk), w, h, (g, w2, h2) => {
      const C = T.mkC(env, th, u.fl); if (u.fl) { g.translate(w2, 0); g.scale(-1, 1); }
      T.paintTuft(g, w2, h2, C, T.mkr(T.hstr('gtu' + u.kind) + u.sub * 131), u.kind, u.sub, o.sea, true);
    });
  }

  function paint(g, w, H, o, env, th, lk, R) {
    const sea = o.sea, snow = sea === 'W', pl = plan(o, H), HQ = pl.HQ, mh = pl.mh, T = P.treePaint, C = T.mkC(env, th, false);
    const bareBroad = snow && (o.type === 1 || o.type === 3 || o.type === 5);
    const deep = snow ? C.col(bareBroad ? [58, 64, 78] : [24, 50, 40], -.3) : C.col(sea === 'A' || sea === 'L' ? [56, 40, 28] : [20, 48, 36], -.3);
    const mTop = o.type === 5 ? .3 : bareBroad ? .42 : .46;
    if (!o.thin) {
       
      const x0 = 1.8 * mh, x1 = w - 1.8 * mh;
      const blobs = [], bl = (x, y, r, rgbA) => { const gr = g.createRadialGradient(x, y, r * .25, x, y, r); gr.addColorStop(0, rgbA[0]); gr.addColorStop(1, rgbA[1]); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
      if (!snow) { g.fillStyle = deep; g.beginPath(); }
      for (let i = 0; i < 70; i++) {
        const x = x0 + (x1 - x0) * (i + R() * .9) / 70, ed = clamp(Math.min(x - x0, x1 - x) / (2.6 * mh), .25, 1);
        const lv = i % 3 === 0 ? 0 : R(), y = H - HQ * (.1 + (mTop - .1) * lv * (.5 + .5 * ed)), r = mh * (.9 + 1.0 * R()) * (.4 + .6 * ed);
        if (!snow) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } blobs.push(x, y, r);
      }
      if (snow) {    
        const hi = bareBroad ? [122, 112, 114] : [64, 84, 78], lo = bareBroad ? [66, 62, 72] : [26, 48, 42], cs = []; for (let q = 0; q < 5; q++) { const m = mix(hi, lo, q / 4); cs.push([C.col(m, -.3, 0, .62), C.col(m, -.3, 0, 0)]); }
        for (let i = 0; i < blobs.length; i += 3) bl(blobs[i], blobs[i + 1], blobs[i + 2] * 1.9, cs[Math.round(clamp((blobs[i + 1] - (H - HQ * mTop)) / (HQ * (mTop - .1)), 0, 1) * 4)]);
        for (let q = 0; q < 3; q++) { g.fillStyle = C.col(mix(bareBroad ? [140, 128, 126] : [96, 104, 100], [58, 48, 46], q * .42), -.3, 0, .8); g.beginPath(); for (let i = 0; i < 13; i++) { const x = x0 + (x1 - x0) * (i + R()) / 13, tw = mh * (.035 + .03 * q + .03 * R()), yT = H - HQ * (.34 + .26 * R()); g.moveTo(x - tw, H + 1); g.lineTo(x - tw * .3 + (R() - .5) * tw * 3, yT); g.lineTo(x + tw, H + 1); } g.fill(); }
      } else {
        g.fill(); g.fillStyle = C.col([24, 62, 42], -.3, 0, .55); g.beginPath();
        for (let i = 0; i < blobs.length; i += 3) if (R() < .4) { const r = blobs[i + 2] * .6; g.moveTo(blobs[i] + r, blobs[i + 1] - r * .3); g.arc(blobs[i], blobs[i + 1] - r * .3, r, 0, TAU); }
        g.fill();
      }
       
      const cols = [C.col([54, 44, 38], -.6, 0, .85), C.col([92, 78, 66], -.3, 0, .8), C.col(snow ? [150, 148, 150] : [206, 202, 192], 0, .3, .85)];
      for (let k = 0; k < 3; k++) {
        const nn = k === 2 ? (o.type === 3 ? 6 : 2) : k === 1 ? 4 : 6; g.fillStyle = cols[k]; g.beginPath();
        for (let i = 0; i < nn; i++) { const x = x0 + (x1 - x0) * (.04 + .92 * R()), tw = mh * (.09 + .1 * R()) * (k === 1 ? 1.2 : 1), yT = H - HQ * (.18 + .24 * R()); g.moveTo(x - tw * 1.3, H + 1); g.lineTo(x - tw * .6, yT); g.lineTo(x + tw * .6, yT); g.lineTo(x + tw * 1.3, H + 1); }
        g.fill();
      }
    }
    if (!o.thin) {    
      const m = g.createLinearGradient(0, 0, w, 0); if (snow) for (const [p, a] of [[.13, 0], [.22, .22], [.32, .7], [.42, 1]]) { m.addColorStop(p, `rgba(0,0,0,${a})`); m.addColorStop(1 - p, `rgba(0,0,0,${a})`); }    
      else { m.addColorStop(.12, 'rgba(0,0,0,0)'); m.addColorStop(.3, 'rgba(0,0,0,1)'); m.addColorStop(.7, 'rgba(0,0,0,1)'); m.addColorStop(.88, 'rgba(0,0,0,0)'); }
      g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, w, H + 2); g.restore();
    }
    const darken = (a, from) => { const gr = g.createLinearGradient(0, H - HQ * from, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, C.col([4, 12, 12], -1, 0, a)); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(0, H - HQ * from, w, HQ * from + 2); g.restore(); };
    const drawTree = t => {
      const sp = treeSprite(t, o, env, th, lk); if (!sp) return;
      const hh = t.ht, ww = sp.width / sp.height * hh * XS[t.kind];
      g.drawImage(sp, t.x - ww / 2, t.by - hh, ww, hh);
    };
    for (const t of pl.trees) if (t.row === 0) drawTree(t);
    if (!o.thin) darken(.4, .8);
    for (const t of pl.trees) if (t.row === 1) drawTree(t);
     
    {
      const gp = { U: [[40, 82, 44], [96, 134, 66]], S: [[72, 112, 46], [140, 180, 86]], A: [[96, 100, 48], [170, 150, 84]], L: [[100, 84, 54], [170, 148, 96]], W: [[170, 184, 214], [236, 242, 250]] }[sea], ry = HQ * .075, xr = (w / 2) - 1.7 * mh;
      for (let k = 0; k < 2; k++) { g.fillStyle = C.col(mix(gp[0], gp[1], k ? .55 : .15), k ? .5 : -.2, snow ? 1 : 0); g.beginPath(); g.ellipse(w / 2, H + ry * (k ? .15 : .1), xr * (k ? .92 : 1), ry * (k ? .75 : 1), 0, 0, TAU); g.fill(); }
    }
     
    for (const back of [true, false]) for (const u of pl.tufts) {
      if (u.back !== back) continue; const sp = tuftSprite(u, o, env, th, lk); if (!sp) continue;
      g.drawImage(sp, u.x - u.wd / 2, u.by - u.hh, u.wd, u.hh);
    }
     
    darken(.16, .5);
    g.save(); g.globalCompositeOperation = 'source-atop';
    const gl = g.createLinearGradient(0, 0, 0, H * .35); gl.addColorStop(0, C.col([255, 238, 180], 1, 0, .14)); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, H * .35);
    g.restore();
  }

   
  function flat(c, th, env, type, h) {
    const se = env.se, sea = SEA(se), s = env.f / (th.dk * 1000), x = th.x, y = th.y, km = th.dk, key = th.key;
    const conif = type === 0 || (type === 2 && hash(key, 5) < .5) || (type === 4 && hash(key, 5) < .2);
    let d, l;
    if (conif) { d = [10, 34, 30]; l = [118, 164, 82]; }
    else if (type === 4) { d = sea === 'A' ? [168, 96, 24] : sea === 'L' ? [150, 98, 34] : [50, 98, 46]; l = sea === 'A' ? [252, 214, 92] : sea === 'L' ? [226, 178, 72] : [150, 192, 86]; }
    else if (type === 3) { d = sea === 'A' ? [168, 118, 24] : [56, 104, 48]; l = sea === 'A' ? [252, 222, 96] : [172, 206, 104]; }
    else if (sea === 'A') { d = mix(AUT[(hash(key, 6) * 6) | 0], [56, 22, 20], .4); l = mix(AUT[(hash(key, 7) * 6) | 0], [255, 238, 150], .35); }
    else { d = sea === 'L' ? [110, 70, 36] : sea === 'S' ? [70, 116, 52] : [26, 66, 42]; l = sea === 'L' ? [214, 160, 64] : sea === 'S' ? [200, 226, 130] : [150, 190, 92]; }
    const bare = sea === 'W' && !conif;
    if (bare) { d = [70, 62, 70]; l = [150, 138, 140]; }
    if (!conif && !bare) d = mix(d, l, .42);    
    const dark = rgb(env.air(env.lit(mix(d, [6, 16, 14], .08)), km)), light = rgb(env.air(env.lit(l), km), bare ? .6 : .75);
    const hp = h * s, wm = 9.5 * s, n = 14, nz = i => .7 + .3 * hash(key, 20 + i);
    const topAt = (i) => { const u = i / n, ed = Math.min(u, 1 - u) * n / 3.5; return hp * nz(i) * (.62 + .38 * Math.sqrt(clamp(ed, 0, 1))); };
    c.fillStyle = bare ? rgb(env.air(env.lit(d), km), .88) : dark; c.beginPath(); c.moveTo(x - wm, y + 1);
    for (let i = 0; i <= n; i++) {
      const xx = x - wm + 2 * wm * i / n, hh = topAt(i);
      if (conif) { c.lineTo(xx - wm / n * .5, y - hh * .72); c.lineTo(xx, y - hh); } else { c.lineTo(xx - wm / n * .5, y - hh * .9); c.lineTo(xx, y - hh); }
    }
    c.lineTo(x + wm, y + 1); c.closePath(); c.fill();
    c.fillStyle = light; c.beginPath();
    for (let i = 1; i < 6; i++) { const u = i / 6, hh = topAt(Math.round(u * n)) * .85, r = Math.max(1.5, hp * (.09 + .05 * hash(key, 40 + i))); const xx = x - wm * .8 + 1.6 * wm * u; c.moveTo(xx + r, y - hh); c.ellipse(xx, y - hh, r, r * .55, 0, 0, 6.3); }
    c.fill();
    if (sea === 'W' && conif) { c.fillStyle = rgb(env.air(env.lit([244, 247, 250], 1), km), .8); c.beginPath(); for (let i = 0; i <= n; i++) { const xx = x - wm + 2 * wm * i / n, hh = topAt(i); c.moveTo(xx - hp * .05, y - hh * .84); c.lineTo(xx, y - hh); c.lineTo(xx + hp * .05, y - hh * .84); } c.fill(); }
  }
  const AUT = [[176, 52, 36], [204, 78, 36], [226, 130, 40], [236, 186, 58], [214, 160, 48], [188, 96, 36]];

  const pool = new Map(), held = new Map(); let tickNow = 0;
  P.groveTick = forget => { tickNow++; if (forget) { pool.clear(); held.clear(); } if (tickNow % 600 === 0) for (const [k, v] of held) if (tickNow - v.t > 120) held.delete(k); };
  P.grove = (c, th, env) => {
    const h = clamp(th.h || 12, 6, 20), s = env.f / (th.dk * 1000), hpx = h * 1.08 * s, type = typeOf(th, h);
    if (hpx < 24 && P.smallTree) {    
      const kd = i => type === 0 ? 0 : type === 3 ? 1 : type === 2 ? (hash(th.key, 50 + i) < .5 ? 0 : 2) : 2;
      for (const i of [1, 3, 0, 2, 4]) P.smallTree(c, { dk: th.dk, x: th.x + (i - 2 + (hash(th.key, 60 + i) - .5) * .7) * 4 * s, y: th.y + 1, key: th.key * 7 + i, r1: hash(th.key, 70 + i) }, env, hpx * (.72 + .3 * hash(th.key, 80 + i)), kd(i));
      return true;
    }
    if (hpx < 24 || !P.bake || !P.bakeExact || !P.treePaint) { flat(c, th, env, type, h); return true; }
    let b = 0; for (let i = 1; i < HQS.length; i++) if (Math.abs(Math.log(HQS[i] / h)) < Math.abs(Math.log(HQS[b] / h))) b = i;
    const hq = HQS[b], vs = (hash(th.key, 4) * 3) | 0, fl = hash(th.key, 8) < .5, sea = SEA(env.se), thin = !!th.thin;
    const lk = env.lightKey + '.' + sea + '.' + fogOf(env, th.dk), o = { type, hq, vs, sea, flip: fl, thin };
    let size = SIZES[SIZES.length - 1]; for (const S of SIZES) if (S >= hpx) { size = S; break; }
    const name = 'grove' + type + 'h' + hq + (thin ? 't' : ''), vk = vs * 2 + (fl ? 1 : 0), ck = name + '|' + vk + '|' + size + '|' + lk;
    const th2 = { dk: th.dk };
     
    const pl = plan(o, size); let ready = true;
    for (const t of pl.trees) if (!treeSprite(t, o, env, th2, lk)) { ready = false; break; }
    if (ready) for (const u of pl.tufts) if (!tuftSprite(u, o, env, th2, lk)) { ready = false; break; }
    const sp = ready ? P.bake(name, vk, hpx, 20 / (hq * 1.08), lk, (g, w, H, R) => paint(g, w, H, o, env, th2, lk, R)) : null;
    let use = sp, bz = 0; const ek = sea + (thin ? 't' : '');
     
    const keep = held.get(th.key); if (keep && keep.ek === ek && tickNow - keep.t < 60 && !(sp && keep.size < hpx * .6)) { keep.t = tickNow; use = keep.sp; }
    else if (sp) { const L = pool.get(ek) || []; if (!L.some(q => q.sp === sp)) { L.unshift({ sp, type, hq, size }); if (L.length > 14) L.pop(); pool.set(ek, L); } }
    else { const L = pool.get(ek) || []; let b2 = -1; for (const q of L) { if (q.size < hpx * (size >= 512 ? .24 : .45)) continue; const sc = (q.type === type ? 6 : 0) + (q.size >= hpx ? 2 : 0) + hash(th.key, q.hq + q.type * 7) * 3; if (sc > b2) { b2 = sc; use = q.sp; bz = q.size; } } if (!use || P.warming) return true; held.set(th.key, { sp: use, ek, t: tickNow, size: bz }); }
    const wpx = 20 * s;
    c.drawImage(use, Math.round((th.x - wpx / 2) * 2) / 2, th.y - hpx + 1, wpx, hpx);
    return true;
  };
})();
