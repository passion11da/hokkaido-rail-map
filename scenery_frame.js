

(() => {
  'use strict';
  const P = window.RailSceneryParts;
  if (!P || !P.u) return;
  const { mix, rgb, clamp } = P.u;
  const cache = new Map();    
  const MAXC = 10;
  let tick = 0;
  const rndOf = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  function rr(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  const WALL = { kiha: [222, 212, 178], seat: [196, 208, 176] };    
  const ALU = { hi: [232, 236, 240], mid: [188, 194, 200], lo: [118, 124, 132] };
  const WOOD = [176, 134, 88], WOOD_D = [112, 78, 48], CURT = [190, 168, 120], MOQ = [44, 72, 128];

   
  function layout(kind, W, H, small, snow) {
    const sh = small ? 3 : Math.max(6, Math.round(H * .03));    
    if (kind === 'sash') {
      const t = small ? 2 : Math.round(clamp(H * .02, 3, 8)), rw = small ? 1 : Math.max(1, Math.round(t * .34));
      return { kind, sh, rw, fr: t - rw, gx: t, gy: t, gw: W - 2 * t, gh: H - 2 * t, r: small ? 2 : Math.round(t * 1.8), t, bar: null };
    }
    const seatK = kind === 'seat';
    const wl = Math.round(W * (small ? .016 : .018)), ct = Math.round(H * (small ? .03 : .032));
    const fr = small ? 1 : Math.max(2, Math.round(H * .008)), rw = small ? 1 : 2;
    const rail = snow ? Math.max(2, Math.round(H * (small ? .016 : .016))) : 0;
    const st = Math.round(H * (small ? .026 : .02)), sf = small ? 0 : Math.round(H * .01);
    const tt = seatK ? Math.round(H * (small ? .024 : .028)) : 0, te = seatK && !small ? Math.round(H * .01) : 0;
    const sb = rail + st + sf + tt + te;
    const gx = wl + fr + rw, gy = ct + fr + rw, gw = W - 2 * gx, gh = H - sb - gy - fr - rw;
     
    const bt = clamp(Math.round(H * .017), 6, 8), bar = small ? null : { y: Math.round(H * .23), t: bt };
    const x0 = Math.round(W * (small ? .86 : .84));    
    return { kind, sh, wl, ct, fr, rw, rail, st, sf, tt, te, sb, gx, gy, gw, gh, r: small ? 2 : Math.round(H * .024), bar, x0, seatK };
  }
   
  P.frameGlass = (kind, W, H) => {
    if (kind !== 'sash' && kind !== 'kiha' && kind !== 'seat') return null;
    W = Math.round(W); H = Math.round(H);
    const small = W < 400, L = layout(kind, W, H, small, true);
    const top = L.bar ? L.bar.y + L.bar.t + 6 : L.gy + L.sh, bot = L.gy + L.gh - L.sh, x = L.gx + L.sh;
    let right = L.gx + L.gw - L.sh;
    if (L.seatK) right = Math.min(right, L.x0 - 4);
    return { x, y: top, w: Math.max(1, right - x), h: Math.max(1, bot - top) };
  };

  function build(R, kind, W, H, small, n, snow) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const tn = R.flag === 't', lampB = tn ? .9 : .78;
     
    const col = (c, k, a) => rgb(mix(R.lit(c, k == null ? .4 : k), [c[0] * .64 * lampB * 1.1, c[1] * .64 * lampB * .93, c[2] * .64 * lampB * .72], n), a == null ? 1 : a);
    const lg = (x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) q.addColorStop(o, c); return q; };
    const aluV = (y0, y1) => lg(0, y0, 0, y1, [[0, col(ALU.hi, .5)], [.4, col(ALU.mid, .4)], [1, col(ALU.lo, .3)]]);
    const det = !small, rects = [];
    const L = layout(kind, W, H, small, snow), { sh, gx, gy, gw, gh, r, rw, fr } = L;
    let bar = L.bar ? { y: L.bar.y, t: L.bar.t } : null, seat = null;

    if (kind === 'sash') {
      g.beginPath(); g.rect(0, 0, W, H); rr(g, gx - rw, gy - rw, gw + 2 * rw, gh + 2 * rw, r + rw);
      g.fillStyle = aluV(0, H); g.fill('evenodd');
      g.fillStyle = col([250, 252, 255], .6, .55); g.fillRect(0, 0, W, 1); g.fillStyle = col([40, 44, 52], .2, .35); g.fillRect(0, H - 1, W, 1);
      if (det) { g.strokeStyle = col([60, 64, 72], .2, .35); g.lineWidth = 1; g.beginPath(); rr(g, gx - rw - .5, gy - rw - .5, gw + 2 * rw + 1, gh + 2 * rw + 1, r + rw + .5); g.stroke(); }
    } else {
      const { seatK, wl, ct, rail, st, sf, tt, te, sb } = L;
      const yR = gy + gh + rw + fr, o = rw + fr;
      const wall = WALL[kind];
       
      g.save(); g.beginPath(); g.rect(0, 0, W, H); rr(g, gx - o, gy - o, gw + 2 * o, gh + 2 * o, r + o); g.clip('evenodd');
      g.fillStyle = col(wall, .3); g.fillRect(0, 0, W, H);
      g.fillStyle = lg(0, 0, gx, 0, [[0, col([255, 252, 236], .3, .0)], [.55, col(wall, .3, 0)], [1, col([70, 62, 44], .2, .35)]]); g.fillRect(0, 0, gx, H);
      g.fillStyle = lg(W, 0, W - gx, 0, [[0, col([255, 252, 236], .3, .0)], [.55, col(wall, .3, 0)], [1, col([70, 62, 44], .2, .35)]]); g.fillRect(W - gx, 0, gx, H);
      if (det) {    
        const rn = rndOf(11);
        for (const sx of [wl * .42, W - wl * .42]) { g.fillStyle = col([90, 80, 56], .2, .3); g.fillRect(Math.round(sx), 0, 1, H); g.fillStyle = col([255, 252, 236], .4, .35); g.fillRect(Math.round(sx) + 1, 0, 1, H); }
        for (let i = 0; i < 26; i++) { const x = rn() < .5 ? rn() * wl * .9 : W - rn() * wl * .9; g.fillStyle = col([120, 106, 72], .2, .06 + rn() * .06); g.fillRect(x, 0, 1, H); }
      }
       
      const rl = Math.max(1, Math.round(ct * .3));
      g.fillStyle = col(WOOD_D, .2); g.fillRect(0, 0, W, rl);
      g.fillStyle = lg(0, rl, 0, ct, [[0, col([226, 206, 154], .5)], [.35, col(CURT, .4)], [.8, col([140, 118, 78], .3)], [1, col([96, 78, 50], .2)]]); g.fillRect(0, rl, W, ct - rl);
      if (det) {
        for (let x = 0; x < W; x += Math.max(14, Math.round(W / 46))) { g.fillStyle = col([110, 90, 58], .3, .12); g.fillRect(x, rl, 1, ct - rl); g.fillStyle = col([240, 224, 176], .5, .12); g.fillRect(x + 1, rl, 1, ct - rl); }
        g.fillStyle = col([232, 214, 160], .5, .6); g.fillRect(0, rl + 1, W, 1);
        const cx = Math.round(W * .62), cw = Math.max(8, Math.round(H * .03)); g.fillStyle = col([84, 66, 42], .2); g.beginPath(); rr(g, cx, ct - Math.round(ct * .1), cw, Math.round(ct * .55), 2); g.fill();    
        g.fillStyle = col([220, 200, 150], .4, .7); g.fillRect(cx + 1, ct - Math.round(ct * .1) + 1, cw - 2, 1);
      }
       
      let y = yR;
      if (rail) {
        g.fillStyle = aluV(y, y + rail); g.fillRect(wl * .5, y, W - wl, rail);
        g.fillStyle = col([24, 26, 30], 0, .85); g.fillRect(wl * .5, y, W - wl, 1);
        if (det) { g.fillStyle = col([250, 252, 255], .5, .5); g.fillRect(wl * .5, y + 1, W - wl, 1); }
        y += rail;
      }
      g.fillStyle = lg(0, y, 0, y + st, [[0, col([212, 176, 124], .5)], [1, col(WOOD, .4)]]); g.fillRect(0, y, W, st);
      if (det) {
        const rn = rndOf(23);
        for (let i = 0; i < Math.round(W / 5); i++) { const yy = y + 1 + rn() * (st - 2), x = rn() * W, l = 20 + rn() * 90; g.fillStyle = col(rn() < .5 ? WOOD_D : [226, 192, 140], .4, .08 + rn() * .08); g.fillRect(x, yy, l, 1); }
        g.fillStyle = lg(0, 0, W, 0, [[0, 'rgba(255,255,255,0)'], [.5, col([255, 246, 220], .5, .14)], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, y, W, st);
        g.fillStyle = col([255, 244, 214], .6, .55); g.fillRect(0, y + st - 1, W, 1);
      }
      y += st;
      if (sf) { g.fillStyle = lg(0, y, 0, y + sf, [[0, col(WOOD, .3)], [1, col(WOOD_D, .2)]]); g.fillRect(0, y, W, sf); g.fillStyle = col([40, 28, 18], .2, .4); g.fillRect(0, y + sf - 1, W, 1); }
      else { g.fillStyle = col(WOOD_D, .2, .8); g.fillRect(0, y, W, H - y); }
      g.restore();
       
      g.beginPath(); rr(g, gx - o, gy - o, gw + 2 * o, gh + 2 * o, r + o); rr(g, gx - rw, gy - rw, gw + 2 * rw, gh + 2 * rw, r + rw);
      g.fillStyle = aluV(gy - o, gy + gh + o); g.fill('evenodd');
      if (det) { g.strokeStyle = col([30, 30, 34], .2, .4); g.lineWidth = 1; g.beginPath(); rr(g, gx - o - .5, gy - o - .5, gw + 2 * o + 1, gh + 2 * o + 1, r + o + .5); g.stroke(); }
      if (seatK) seat = { tt, te, sb };
    }
     
    g.beginPath(); rr(g, gx - rw, gy - rw, gw + 2 * rw, gh + 2 * rw, r + rw); rr(g, gx, gy, gw, gh, r);
    g.fillStyle = col([22, 22, 24], 0); g.fill('evenodd');
     
    g.save(); g.beginPath(); rr(g, gx, gy, gw, gh, r); g.clip();
    for (let i = 0; i < sh; i++) { const a = .2 * Math.pow(1 - i / sh, 2); g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = 1; g.beginPath(); rr(g, gx + i + .5, gy + i + .5, gw - 2 * i - 1, gh - 2 * i - 1, Math.max(0, r - i)); g.stroke(); }
    if (kind !== 'sash') {
      const cs = Math.round(H * (small ? .035 : .06)); g.fillStyle = lg(0, gy, 0, gy + cs, [[0, 'rgba(30,22,10,.28)'], [1, 'rgba(30,22,10,0)']]); g.fillRect(gx, gy, gw, cs);    
    }
    g.restore();
     
    if (bar) {
      const by = bar.y, bt = bar.t;
      g.fillStyle = lg(0, by + bt, 0, by + bt + 5, [[0, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(gx, by + bt, gw, small ? 3 : 5);
      g.fillStyle = col([22, 22, 24], 0); g.fillRect(gx - rw, by - 1, gw + 2 * rw, bt + 2);
      g.fillStyle = aluV(by, by + bt); g.fillRect(gx - rw, by, gw + 2 * rw, bt);
      if (det) { g.fillStyle = col([252, 253, 255], .6, .6); g.fillRect(gx, by + 1, gw, 1); }
      bar.t = bt;
    }
     
    let shoulder = null, reflRects = null;
    if (seat) {
      const { tt, te } = seat, yT = H - tt - te, tw = Math.round(W * .78);
       
      g.fillStyle = col([10, 12, 20], 0, .9); g.fillRect(tw - 2, yT, W - tw + 2, H - yT);
       
      g.save(); g.beginPath(); rr(g, -20, yT, tw + 20, tt + te + 20, det ? 5 : 2); g.clip();
      g.fillStyle = lg(0, yT, 0, yT + tt, [[0, col([196, 150, 98], .5)], [1, col([128, 88, 54], .3)]]); g.fillRect(0, yT, tw, tt);
      if (det) {
        const rn = rndOf(37);
        for (let i = 0; i < Math.round(tw / 6); i++) { const yy = yT + 1 + rn() * (tt - 2), x = rn() * tw, l = 24 + rn() * 120; g.fillStyle = col(rn() < .5 ? [92, 60, 34] : [214, 170, 118], .4, .09 + rn() * .08); g.fillRect(x, yy, l, 1); }
        g.fillStyle = col([240, 206, 150], .6, .6); g.fillRect(0, yT, tw, 1);
         
        g.fillStyle = aluV(yT + tt, H); g.fillRect(0, yT + tt, tw, te);
        g.fillStyle = col([250, 252, 255], .5, .55); g.fillRect(0, yT + tt, tw, 1);
         
        const ox = Math.round(W * .2), ow = Math.max(22, Math.round(H * .07)), oh = Math.max(5, Math.round(tt * .62)), oy = yT + Math.round(tt * .22);
        g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); rr(g, ox + 1, oy + 2, ow, oh, oh * .45); g.fill();
        g.fillStyle = lg(0, oy, 0, oy + oh, [[0, col([240, 244, 248], .5)], [1, col([150, 156, 164], .3)]]); g.beginPath(); rr(g, ox, oy, ow, oh, oh * .45); g.fill();
        g.fillStyle = col([40, 44, 50], .2, .85); g.beginPath(); g.ellipse(ox + ow * .34, oy + oh * .5, oh * .26, oh * .26, 0, 0, 6.3); g.fill();
        g.beginPath(); rr(g, ox + ow * .5, oy + oh * .3, ow * .34, oh * .4, 1); g.fill();
      } else { g.fillStyle = col([120, 84, 52], .3); g.fillRect(0, yT + tt, tw, te + 4); }
      g.restore();
       
      const x0 = L.x0, sw = W - x0, hs = Math.round(H * (small ? .22 : .27));
      g.save(); g.beginPath(); g.moveTo(x0, H); g.lineTo(x0, H - hs * .5); g.quadraticCurveTo(x0, H - hs, x0 + sw * .42, H - hs); g.lineTo(W, H - hs * .92); g.lineTo(W, H); g.closePath(); g.clip();
      g.fillStyle = col(MOQ, .3); g.fillRect(x0, H - hs, sw, hs);
      if (det) {
        const pc = document.createElement('canvas'); pc.width = pc.height = 6; const pg = pc.getContext('2d');
        pg.fillStyle = col([32, 54, 100], .3); pg.fillRect(0, 0, 6, 6); pg.fillStyle = col([68, 102, 160], .4, .8); pg.fillRect(0, 0, 3, 3); pg.fillRect(3, 3, 3, 3);
        g.fillStyle = g.createPattern(pc, 'repeat'); g.fillRect(x0, H - hs, sw, hs);
        g.fillStyle = lg(x0, 0, x0 + sw, 0, [[0, 'rgba(6,10,24,.5)'], [.3, 'rgba(6,10,24,0)'], [1, 'rgba(6,10,24,.12)']]); g.fillRect(x0, H - hs, sw, hs);
        g.fillStyle = lg(0, H - hs, 0, H - hs + hs * .3, [[0, col([150, 182, 236], .6, .4)], [1, 'rgba(0,0,0,0)']]); g.fillRect(x0, H - hs, sw, hs * .3);
      }
      g.restore();
      shoulder = { x: x0 - 1, y: H - hs - 1 };
       
      const rn_ = clamp((n - .3) / .7, 0, 1);
      if (det && rn_ > .02) {
        g.save(); g.beginPath(); rr(g, gx, gy, gw, gh, r); g.clip();
        const uy0 = gy + sh, uy1 = bar.y - 2;
        for (const fx of [.26, .7]) {
          const cxl = W * fx, lw = W * .16, ly = gy + (bar.y - gy) * .42;
          g.save(); g.translate(cxl, ly); g.scale(1, .14);
          const rg = g.createRadialGradient(0, 0, 0, 0, 0, lw * .62); rg.addColorStop(0, `rgba(226,240,214,${.26 * rn_})`); rg.addColorStop(1, 'rgba(226,240,214,0)');
          g.fillStyle = rg; g.fillRect(-lw, -lw, lw * 2, lw * 2); g.restore();
          g.fillStyle = lg(cxl - lw * .42, 0, cxl + lw * .42, 0, [[0, 'rgba(244,250,236,0)'], [.2, `rgba(244,250,236,${.3 * rn_})`], [.8, `rgba(244,250,236,${.3 * rn_})`], [1, 'rgba(244,250,236,0)']]); g.fillRect(cxl - lw * .42, ly - 1.5, lw * .84, 3);
        }
        const sy1 = gy + gh - sh, sy0 = gy + gh - Math.round(gh * .34);
        g.shadowColor = `rgba(8,12,24,${.5 * rn_})`; g.shadowBlur = Math.round(H * .04);
        g.fillStyle = `rgba(8,12,24,${.17 * rn_})`;
        for (const fx of [.16, .5]) { const sx = W * fx, sw2 = W * .15; g.beginPath(); rr(g, sx, sy0 + gh * .08, sw2, sy1 - sy0, sw2 * .4); g.fill(); g.beginPath(); rr(g, sx + sw2 * .22, sy0 - gh * .03, sw2 * .56, gh * .16, gh * .08); g.fill(); }
        g.restore();
        reflRects = [[gx + sh, uy0, gw - 2 * sh, Math.max(1, uy1 - uy0)], [gx + sh, sy0 - 4, gw - 2 * sh, sy1 - sy0 + 4]];
      }
    }
     
    const T = gy + sh, B = gy + gh - sh, lx = gx + sh, rx = W - gx + sh;
    rects.push([0, 0, W, T], [0, B, W, H - B], [0, T, lx, B - T], [W - rx, T, rx, B - T]);
    if (bar) rects.push([lx, bar.y - 1, W - lx - rx + 0, bar.t + 7]);
    if (shoulder && shoulder.y < B) rects.push([shoulder.x, shoulder.y, Math.max(1, W - rx - shoulder.x), B - shoulder.y]);
    if (reflRects) for (const q of reflRects) rects.push(q);
    return { cv, rects: rects.map(q => q.map(Math.round)) };
  }

  P.frame = (R, kind) => {
    const c = R.c, W = Math.round(R.W), H = Math.round(R.H);
    if (!W || !H || (kind !== 'sash' && kind !== 'kiha' && kind !== 'seat')) return;
    const tn = R.flag === 't', night = R.night != null ? R.night : 1 - R.day;
    const n = Math.round((tn ? 1 : clamp((night - .25) / .5, 0, 1)) * 6) / 6, snow = !!(R.se && R.se.snow), small = W < 400 || !!R.lite;
    const key = kind + '|' + W + 'x' + H + '|' + R.lightKey + '|' + n + '|' + (snow ? 1 : 0) + (small ? 's' : 'l') + (tn ? 't' : '');
    let s = cache.get(key);
    if (!s) {
      s = build(R, kind, W, H, small, n, snow); cache.set(key, s);
      if (cache.size > MAXC) { let oa = null, ok = null; for (const [k, v] of cache) if (oa === null || v.at < oa) { oa = v.at; ok = k; } cache.delete(ok); }
    }
    s.at = ++tick;
    const cv = s.cv, rs = s.rects;
    for (let i = 0; i < rs.length; i++) { const q = rs[i]; if (q[2] > 0 && q[3] > 0) c.drawImage(cv, q[0], q[1], q[2], q[3], q[0], q[1], q[2], q[3]); }
  };
   
  const FRAME_KEY = 'rail-frame';
  let frameOn = true; try { if (localStorage.getItem(FRAME_KEY) === '0') frameOn = false; } catch (_) {   }
  const applyFrame = () => {
    P.opts = P.opts || {}; P.opts.frame = frameOn ? 'kiha' : 'none';
    const b = document.getElementById('frameBtn'); if (b) { b.textContent = frameOn ? '窓枠を外す' : '窓枠を付ける'; b.setAttribute('aria-pressed', frameOn ? 'true' : 'false'); }
  };
  const wireFrame = () => {
    const b = document.getElementById('frameBtn');
    if (b) b.addEventListener('click', () => { frameOn = !frameOn; try { localStorage.setItem(FRAME_KEY, frameOn ? '1' : '0'); } catch (_) {   } applyFrame(); });
    applyFrame();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireFrame); else wireFrame();
})();
