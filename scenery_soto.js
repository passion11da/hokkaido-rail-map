

(() => {
  'use strict';
  const P = window.RailSceneryParts, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FONT = '"IBM Plex Sans JP","Hiragino Sans","Noto Sans JP",sans-serif';
  const box = {};
  P.sotoView = { era: 'now', data: false };

   
  const short = s => s.normalize('NFKC').replace(/^(社会医療|特定医療|医療|社会福祉|独立行政|公益財団|一般財団)法人(社団|財団)?(恩賜財団済生会支部)?/, '').replace(/^(.{2,}?)\1/, '$1');
  function unpack(o) {
    const n = o.n | 0, col = o.a.map(s => { let r = ''; const re = /(\D)(\d*)/g; let m; while ((m = re.exec(s))) r += m[1].repeat(m[2] ? +m[2] : 1); return r; });
    const a = new Array(n); for (let i = 0; i < n; i++) { let s = ''; for (let k = 0; k < 14; k++) s += col[k][i] || 'o'; a[i] = s; }
    const m = o.p[0].length, at = (T, side, q) => T[side][clamp(q, 0, m - 1)] || 0;
    const ratio = (i, side) => {    
      const q0 = Math.round(i / 5); let p = 0, q = 0; for (let d = -2; d <= 2; d++) { const w = 3 - Math.abs(d); p += w * at(o.p, side, q0 + d); q += w * at(o.q, side, q0 + d); }
      return p > 0 ? Math.min(1.1, q / p) : 1;
    };
    return { n, land: a.join(''), pop: (i, side) => { const q = Math.round(i / 5); return [at(o.p, side, q), at(o.q, side, q)]; }, ratio, b: (o.b || []).map(x => [x[0], x[1], x[2], x[3], short(x[4])]) };
  }
  window.RAIL_SOTO = (id, o) => { try { box[id] = unpack(o); } catch (e) { box[id] = false; } };
  P.soto = id => {
    if (!id) return null;
    if (box[id] === undefined) {
      box[id] = null; const s = document.createElement('script'); s.src = 'data/soto/' + encodeURIComponent(id) + '.js'; s.onerror = () => { box[id] = false; }; document.head.appendChild(s);
    }
    return box[id] || null;
  };

  const NAMES = { p: '田', f: '畑・牧草地', w: '森', g: '荒れ地・湿地', b: 'まち', r: '道路・鉄道', o: '空き地など', l: '川・湖', s: '浜', S: '海', G: 'ゴルフ場' };
  P.sotoName = k => NAMES[k] || '';
  const KM = ['50m', '150m', '300m', '600m', '1.2km', '2.5km', '5km'];
   
  P.sotoLabels = (c, G) => {
    const { W, H } = G, wide = G.right - G.left, narrow = wide < 560, ks = narrow ? [0, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6], fs = Math.round(clamp(H * .05, 11.5, 16));
    c.save(); c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.textAlign = 'center';
    ks.forEach((k, q) => {
      const x = G.left + wide * (q + .5) / ks.length, p = G.pt(k, x), v = G.era === '76' && G.old ? G.old(p.i, k) : G.now(p.i, k), w = G.now(p.i, k), ch = G.era === '76' && v !== w && !(v + w === 'ro' || v + w === 'or');
      const l1 = KM[k], l2 = NAMES[v] || '', l3 = ch ? 'いまは ' + (NAMES[w] || '') : '', y0 = G.top + fs * 1.15, y1 = y0 + fs * 1.3, y2 = y1 + fs * 1.2, yb = (ch ? y2 : y1) + 7, y = clamp(p.y, yb + 6, H - 4);
      c.strokeStyle = 'rgba(12,24,40,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, yb); c.lineTo(x, y); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, yb); c.lineTo(x, y); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); c.strokeStyle = 'rgba(12,24,40,.7)'; c.lineWidth = 1; c.stroke();
      const put = (s, yy, wt, z, col) => { c.font = `${wt} ${z}px ${FONT}`; const mx = wide / ks.length - 6, m = c.measureText(s).width; if (m > mx) c.font = `${wt} ${Math.max(9, Math.floor(z * mx / m))}px ${FONT}`; c.strokeStyle = 'rgba(12,24,40,.72)'; c.lineWidth = z * .28; c.strokeText(s, x, yy); c.fillStyle = col; c.fillText(s, x, yy); };
      put(l1, y0, 400, Math.round(fs * .84), 'rgba(255,255,255,.92)'); put(l2, y1, 700, fs, '#fff'); if (l3) put(l3, y2, 500, Math.round(fs * .86), '#ffe08a');
    });
    c.restore();
  };
   
  P.sotoEra = (c, W, H, gb, era) => {
    const fs = Math.round(clamp(H * .058, 13, 19)), x = (gb ? gb.x + gb.w : W) - Math.max(12, W * .018), y = (gb ? gb.y + gb.h : H) - fs * .8, s = era === '76' ? '1976年の土地' : '2050年の人口(推計)';
    c.save(); c.font = `600 ${fs}px ${FONT}`; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,24,40,.66)'; c.lineWidth = fs * .26; c.strokeText(s, x, y); c.fillStyle = '#ffe08a'; c.fillText(s, x, y); c.restore();
  };
   
  P.sotoTag = (c, name, x, y, W, H) => {
    const fs = Math.round(clamp(H * .05, 12.5, 16)); c.save(); c.font = `600 ${fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(name).width / 2; x = clamp(x, m + 6, W - m - 6);
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,24,40,.66)'; c.lineWidth = fs * .28; c.strokeText(name, x, y); c.fillStyle = 'rgba(255,255,255,.98)'; c.fillText(name, x, y); c.restore();
  };
})();
