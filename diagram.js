

(() => {
  'use strict';
  try { main(); } catch (e) { try { console.error('[diagram]', e); } catch (_) {   } }

  function main() {
    const R = window.rail, DATA = window.RAIL_LINES, host = document.getElementById('lineMap');
    if (!R || !host || !DATA || !Array.isArray(DATA.lines) || !DATA.lines.length || !R.routes || !R.on) return;
    const $ = id => document.getElementById(id);
    const root = document.documentElement;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const NOW = 9999, KMDEG = 111.32, COS = Math.cos(43.5 * Math.PI / 180), Y0 = 1950, Y1 = 2026;
     
    const APPROX = !!DATA.approx, upTo = e => (APPROX ? 'いまはない' : '〜' + e);

     
    const PXKM = 10;           
    const GAP_MIN = 30;        
    const GAP_MIN_KANA = 34;   
    const GAP_MAX = 150;       
    const SUB = { min: 36, max: 120 };    
    const FIT_MAX = 4;         
    const FADE_MS = 400;       

     
    const css = el('style');
    css.textContent = `
#lineMap { inset: 0; z-index: 1; }
:where(#lineMap .lm-panel, #lineMap .lm-pick) { background: var(--sheet, #0f1b28); border-radius: var(--r-card, 18px); }
:where(#lineMap .lm-pick li button) { background: transparent; }
#lineMap .lm-panel { position: absolute; left: max(16px, env(safe-area-inset-left, 0px)); right: max(16px, env(safe-area-inset-right, 0px)); bottom: calc(var(--notice-h, 44px) + 8px); height: max(236px, 36vh); display: flex; flex-direction: column; overflow: hidden; padding: 0; }
#lineMap .lm-head { display: flex; flex-wrap: wrap; align-items: center; column-gap: 14px; row-gap: 2px; padding: 10px 10px 0 18px; }
#lineMap .lm-title { order: 0; flex: 1 1 280px; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 12px; row-gap: 0; }
#lineMap h2 { font: 600 22px/1.3 var(--display); letter-spacing: .08em; margin: 0; white-space: nowrap; }
#lineMap .lm-meta { font-size: 12px; color: var(--ink-soft); font-variant-numeric: tabular-nums; letter-spacing: .02em; min-width: 0; }
#lineMap .lm-tools { order: 1; flex: 0 1 auto; min-width: 0; display: flex; align-items: center; gap: 4px; white-space: nowrap; }
#lineMap .lm-close { order: 2; flex: none; }
#lineMap .lm-head button { white-space: nowrap; }
#lineMap .lm-yr { display: inline-flex; align-items: baseline; gap: 8px; padding: 0 4px; font-variant-numeric: tabular-nums; }
#lineMap .lm-yr b { font: 600 21px/1 var(--display); letter-spacing: .04em; color: var(--ink); min-width: 3.4em; }
#lineMap .lm-yr span { font-size: 12px; color: var(--ink-soft); min-width: 3.6em; }
#lineMap .lm-range { width: 168px; height: 18px; margin: 0 6px; accent-color: var(--lamp); cursor: pointer; }
#lineMap .lm-head button[aria-pressed="true"] { background: var(--pressed); color: var(--pressed-ink, var(--lamp)); }
#lineMap .lm-play[aria-pressed="true"] { background: var(--pressed); color: var(--pressed-ink, var(--lamp)); }
#lineMap .lm-sep { width: 1px; height: 16px; margin: 0 4px; background: var(--line); flex: none; }
#lineMap .lm-say { padding: 2px 18px 2px; font-size: 12.5px; min-height: 1.6em; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color var(--t, .22s); }
#lineMap .lm-say.on { color: var(--ink); }
#lineMap canvas.lm-cv { position: relative; inset: auto; display: block; flex: 1 1 auto; min-height: 0; width: 100%; height: auto; touch-action: none; cursor: grab; }
#lineMap canvas.lm-cv.drag { cursor: grabbing; }
#lineMap .lm-pick { position: absolute; width: 320px; display: flex; flex-direction: column; overflow: hidden; z-index: 3; padding: 0; }
#lineMap .lm-pick input { margin: 10px 14px 0; font: 500 14px/1.4 var(--body); color: var(--ink); }
#lineMap .lm-pick input:not(.field) { background: transparent; border: 0; border-bottom: 1px solid var(--line); padding: 6px 2px; outline: none; }
#lineMap .lm-pick input::placeholder { color: var(--ink-soft); opacity: .8; }
#lineMap .lm-pick ul { list-style: none; margin: 8px 0 0; padding: 0 0 8px; overflow-y: auto; min-height: 0; flex: 1 1 auto; }
#lineMap .lm-pick li.g { padding: 10px 18px 3px; font-size: 10.5px; letter-spacing: .16em; color: var(--lamp); }
#lineMap .lm-pick li.g.gh { color: var(--ghost); }
#lineMap .lm-pick li button { position: relative; display: flex; width: 100%; align-items: baseline; justify-content: space-between; gap: 10px; text-align: left; padding: 7px 18px; }
#lineMap .lm-pick li button::before { content: ""; position: absolute; left: 8px; top: 50%; width: 3px; height: 0; margin-top: 0; background: var(--lamp); transition: height var(--t, .22s), margin-top var(--t, .22s); }
#lineMap .lm-pick li button:hover::before, #lineMap .lm-pick li button:focus-visible::before { height: 14px; margin-top: -7px; }
#lineMap .lm-pick li button:hover, #lineMap .lm-pick li button:focus-visible { background: var(--wash); outline: none; }
#lineMap .lm-pick li .n { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#lineMap .lm-pick li .m { flex: none; font-size: 10.5px; color: var(--ink-soft); font-variant-numeric: tabular-nums; }
#lineMap .lm-pick li.gone .n { color: var(--ghost); }
#lineMap .lm-pick .none { padding: 8px 18px; font-size: 12px; color: var(--ink-soft); }
html.lm-open #hint { display: none !important; }
html.lm-open #follow { bottom: calc(var(--notice-h, 44px) + var(--lm-h, 300px) + 16px); }

html.lm-open #follow #rib, html.lm-open #follow #bar, html.lm-open #follow .ends, html.lm-open #follow .sum, html.lm-open #follow #fScene, html.lm-open #follow .dir, html.lm-open #follow .next, html.lm-open #follow .row, html.lm-open #follow .kind { display: none !important; }
html.lm-open #follow h2 { margin: 0; font-size: 16px; } html.lm-open #follow .now { margin-top: 2px; font-size: 13.5px; }
html.lm-open #follow #win { height: clamp(72px, calc(100svh - var(--notice-h, 44px) - var(--lm-h, 300px) - 250px), 230px) !important; }

#lineMap .lm-eki { position: absolute; z-index: 4; width: 236px; padding: 10px; box-sizing: border-box; background: var(--sheet, #fff); }
#lineMap .lm-eki[hidden] { display: none; }
#lineMap .lm-eki .b-sign { padding: 8px 8px 6px; } #lineMap .lm-eki .b-kana { font-size: 22px; } #lineMap .lm-eki .b-name { font-size: 14px; margin: 1px 0 5px; } #lineMap .lm-eki .b-sign.no-kana .b-name { font-size: 20px; } #lineMap .lm-eki .b-band { height: 21px; font-size: 13px; } #lineMap .lm-eki .b-nb { margin-top: 4px; }
#lineMap .lm-eki .lm-er { display: flex; gap: 6px; margin-top: 8px; } #lineMap .lm-eki .lm-er button { flex: 1 1 auto; padding: 9px 8px; font-size: 12.5px; }
html.lm-open.lm-tight #follow .now { display: none !important; }
@media (max-width: 560px) {
  #lineMap .lm-panel { left: max(10px, env(safe-area-inset-left, 0px)); right: max(10px, env(safe-area-inset-right, 0px)); height: min(46vh, max(236px, 40vh)); }
  #lineMap .lm-head { padding: 8px 6px 0 14px; column-gap: 8px; }
  #lineMap .lm-title { flex: 1 1 0; flex-wrap: nowrap; overflow: hidden; }
  #lineMap .lm-meta { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1 1 0; }
  #lineMap .lm-close { order: 1; }
  #lineMap .lm-tools { order: 2; flex: 1 0 100%; margin: 0 -6px 0 -10px; padding: 0 6px 0 4px; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
  #lineMap .lm-tools::-webkit-scrollbar { display: none; }
  #lineMap .lm-range { width: 112px; flex: none; }
  #lineMap .lm-yr b { font-size: 19px; }
  #lineMap .lm-say { padding: 0 14px 2px; font-size: 12px; }
  #lineMap .lm-pick { width: calc(100vw - 32px); }
  #lineMap h2 { font-size: 19px; }
}
`;
    document.head.appendChild(css);

     
    const chip = (text, extra) => { const b = el('button', 'chip quiet' + (extra ? ' ' + extra : ''), text); b.type = 'button'; return b; };
    const panel = el('div', 'lm-panel card'); panel.hidden = true; panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', '路線図');
    const head = el('div', 'lm-head'), title = el('div', 'lm-title'), h2 = el('h2'), meta = el('span', 'lm-meta');
    title.append(h2, meta);
    const tools = el('div', 'lm-tools');
    const playBtn = chip('▶ さかのぼる', 'lm-play'); playBtn.setAttribute('aria-pressed', 'false');
    const yrBox = el('span', 'lm-yr'), yrOut = el('b'), yrCnt = el('span'); yrBox.append(yrOut, yrCnt); yrBox.setAttribute('aria-live', 'off');
    const range = el('input', 'lm-range'); range.type = 'range'; range.min = String(Y0); range.max = String(Y1); range.step = '1'; range.value = String(Y1); range.setAttribute('aria-label', '路線図で見る年');
    const backBtn = chip('いまに戻す');
    const yomiBtn = chip('よみがな'); yomiBtn.setAttribute('aria-pressed', 'true');
    const otherBtn = chip('ほかの線'); otherBtn.setAttribute('aria-expanded', 'false');
    tools.append(playBtn, yrBox, range, backBtn, el('span', 'lm-sep'), otherBtn, yomiBtn);
     
    const HAS_H = !!(R.state && R.state.hasHistory);
    if (!HAS_H) { playBtn.style.display = 'none'; range.style.display = 'none'; }
    const closeBtn = chip('閉じる', 'lm-close');
    head.append(title, tools, closeBtn);
    const say = el('div', 'lm-say'); say.setAttribute('role', 'status');
    const cv = el('canvas', 'lm-cv'); cv.setAttribute('aria-label', '路線図(横にずらして見る。駅を押すと駅名標が出る)');
    panel.append(head, say, cv);
    const pick = el('div', 'lm-pick card'); pick.hidden = true;
    const q = el('input', 'field'); q.id = 'lineq'; q.type = 'text'; q.autocomplete = 'off'; q.spellcheck = false; q.placeholder = '線の名前でしぼる'; q.setAttribute('aria-label', '線の名前でしぼる');
    const ul = el('ul'); ul.setAttribute('aria-label', '線の一覧');
    pick.append(q, ul);
    const eki = el('div', 'lm-eki card b-in'); eki.hidden = true; eki.setAttribute('role', 'group'); eki.setAttribute('aria-label', '押した駅');
    host.append(panel, pick, eki);
     
    let ekiRec = null;
    function closeEki() { eki.hidden = true; ekiRec = null; }
    function openEki(rec) {
      const B = window.railBoard; if (!B || !B.sign) return; const n = rec.s.n, has = g => R.stations.some(s => s.name === n && !!s.ghost === g), ghost = !has(false) && has(true);
       
      const row0 = [lay.St, ...lay.Br.map(b => b.recs)].find(a => a.includes(rec)) || [], gone = recLook(rec) === 'gone', vis = row0.filter(r => r === rec || (shown(recLook(r)) && (gone || recLook(r) !== 'gone'))), k = vis.indexOf(rec);
      const sg = B.sign(n, ghost, { prev: k > 0 ? vis[k - 1].s.n : '', next: k >= 0 && k < vis.length - 1 ? vis[k + 1].s.n : '' }); if (!sg) return; ekiRec = rec; eki.textContent = ''; eki.classList.toggle('is-ghost', recLook(rec) === 'gone'); eki.append(sg);
      const row = el('div', 'lm-er'), go = el('button', '', '駅の画面を見る'), x = el('button', '', 'とじる'); go.type = x.type = 'button';
      go.onclick = () => { closeEki(); close(); B.open(n, { ghost, fly: true }); }; x.onclick = closeEki; if (has(false) || has(true)) row.append(go); row.append(x); eki.append(row);
      eki.hidden = false; placeEki();
    }
    function placeEki() {
      if (eki.hidden || !ekiRec) return; const r = cv.getBoundingClientRect(), h = host.getBoundingClientRect(), x = ekiRec.x + offX() - scrollX, w = eki.offsetWidth, hh = eki.offsetHeight;
      const top = panel.getBoundingClientRect().top - h.top - hh - 8;
      eki.style.left = Math.round(Math.max(10, Math.min(h.width - w - 10, r.left - h.left + x - w / 2))) + 'px'; eki.style.top = Math.round(Math.max(8, top)) + 'px';
    }

    const openBtn = el('button', 'chip', '路線図'); openBtn.type = 'button'; openBtn.id = 'lineMapBtn'; openBtn.setAttribute('aria-expanded', 'false');
    const pickRow = $('pickBtn') && $('pickBtn').parentNode;
    if (pickRow) pickRow.insertBefore(openBtn, pickRow.firstChild); else if ($('controls')) $('controls').append(openBtn);
    const lineBtn = el('button', 'chip', '路線図を見る'); lineBtn.type = 'button'; lineBtn.id = 'followLineBtn';
    const fRow = document.querySelector('#follow .row.sub');
    if (fRow) fRow.insertBefore(lineBtn, $('guideBtn'));

     
     
    function decode(p) {
      const n = (p && p.length / 2) | 0, X = new Float64Array(n), Y = new Float64Array(n), LON = new Float64Array(n), LAT = new Float64Array(n);
      let x = 0, y = 0;
      for (let i = 0; i < n; i++) { x += p[2 * i]; y += p[2 * i + 1]; LON[i] = x * 1e-5; LAT[i] = y * 1e-5; X[i] = LON[i] * COS * KMDEG; Y[i] = LAT[i] * KMDEG; }
      return { X, Y, LON, LAT, n };
    }
    const CELL = 2;    
    const ckey = (gx, gy) => gx * 100000 + gy;
    function track(p, km) {
      const g = decode(p), cum = new Float64Array(g.n);
      for (let i = 1; i < g.n; i++) cum[i] = cum[i - 1] + Math.hypot(g.X[i] - g.X[i - 1], g.Y[i] - g.Y[i - 1]);
      const len = g.n ? cum[g.n - 1] : 0, sc = km > 0 && len > 0 ? km / len : 1;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const grid = new Map();
      for (let i = 0; i < g.n; i++) { x0 = Math.min(x0, g.X[i]); x1 = Math.max(x1, g.X[i]); y0 = Math.min(y0, g.Y[i]); y1 = Math.max(y1, g.Y[i]); }
      for (let i = 1; i < g.n; i++) {
        const a = Math.floor((Math.min(g.X[i], g.X[i - 1]) - .5) / CELL), b = Math.floor((Math.max(g.X[i], g.X[i - 1]) + .5) / CELL);
        const c = Math.floor((Math.min(g.Y[i], g.Y[i - 1]) - .5) / CELL), d = Math.floor((Math.max(g.Y[i], g.Y[i - 1]) + .5) / CELL);
        for (let gx = a; gx <= b; gx++) for (let gy = c; gy <= d; gy++) { const k = ckey(gx, gy); let s = grid.get(k); if (!s) grid.set(k, s = []); s.push(i); }
      }
      return { ...g, cum, sc, bb: [x0 - 1, y0 - 1, x1 + 1, y1 + 1], grid };
    }
     
    function project(T, x, y) {
      const s = T.grid.get(ckey(Math.floor(x / CELL), Math.floor(y / CELL)));
      if (!s) return null;
      let best = Infinity, km = 0;
      for (const i of s) {
        const ax = T.X[i - 1], ay = T.Y[i - 1], dx = T.X[i] - ax, dy = T.Y[i] - ay, L2 = dx * dx + dy * dy;
        const u = L2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)) : 0;
        const d2 = (ax + dx * u - x) ** 2 + (ay + dy * u - y) ** 2;
        if (d2 < best) { best = d2; km = T.cum[i - 1] + (T.cum[i] - T.cum[i - 1]) * u; }
      }
      return { km: km * T.sc, dist: Math.sqrt(best) };
    }
    const toXY = (lon, lat) => [lon * COS * KMDEG, lat * KMDEG];
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    function stationsOf(list) {
      const out = [];
      for (const s of Array.isArray(list) ? list : []) {
        if (!s || s.n == null) continue;
        out.push({ n: String(s.n), d: num(s.d, 0), b: num(s.b, Y0), e: num(s.e, NOW), lon: num(s.lon, null), lat: num(s.lat, null), old: Array.isArray(s.old) ? s.old.map(String) : null, x: Array.isArray(s.x) ? s.x.filter(v => v && v.name).map(v => ({ ...v, id: v.id == null ? v.id : String(v.id) })) : [] });
      }
      return out.sort((a, b) => a.d - b.d);
    }
    const all = DATA.lines.filter(L => L && L.id && L.name && Array.isArray(L.stations)).map(L => ({
      id: String(L.id), name: String(L.name), kind: L.kind || 'rail', op: String(L.op || ''), b: num(L.b, Y0), e: num(L.e, NOW), km: num(L.km, 0), raw: L,
      part: L.part ? String(L.part) : null, loop: !!L.loop,
      st: stationsOf(L.stations),
      br: (Array.isArray(L.branches) ? L.branches : []).filter(B => B && Array.isArray(B.stations)).map(B => ({ name: String(B.name || ''), from: String(B.from || ''), to: String(B.to || ''), km: num(B.km, 0), b: num(B.b, Y0), e: num(B.e, NOW), raw: B, st: stationsOf(B.stations) })),
    }));
    if (!all.length) return;
    const byId = new Map(all.map(L => [L.id, L]));
     
    for (const L of all) if (L.part && !byId.has(L.part)) L.part = null;
    const main_ = id => { const L = byId.get(id); return L && L.part ? L.part : id; };
    const lines = all.filter(L => !L.part);
     
    for (const L of all) {
      const pre = L.kind === 'subway' ? (/札幌/.test(L.op) && !/札幌/.test(L.name) ? '札幌の地下鉄 ' : '')
        : L.kind === 'tram' ? (/函館/.test(L.op) ? '函館市電 ' : /札幌/.test(L.op) ? '札幌市電 ' : '') : '';
      L.name = L.name.startsWith(pre.trim()) ? L.name : pre + L.name;
    }
    for (const L of all) for (const st of L.st.concat(...L.br.map(B => B.st))) {
      const seen = new Set();
      st.x = st.x.filter(x => {
        if (x.id && byId.has(x.id)) { const id = main_(x.id); if (id !== x.id) { x.e = Math.max(num(x.e, NOW), byId.get(id).e); x.b = byId.get(id).b; } x.id = id; }
        if (x.id === L.id || x.id === main_(L.id)) return false;
        const k = x.id || x.name; if (seen.has(k)) return false; seen.add(k);
        const T = byId.get(x.id); if (T && T.kind !== 'rail') x.name = T.name;
        return true;
      });
    }
    for (const L of all) {
      const u = new Map();
      for (const s of L.st.concat(...L.br.map(B => B.st))) { const o = u.get(s.n); if (!o || s.e > o.e) u.set(s.n, s); }
      L.uniq = [...u.values()]; L.nAll = u.size; L.nCur = L.uniq.filter(s => s.e >= NOW).length;
    }
    function trunkOf(L) { if (!L.T) { L.T = track(L.raw.p || [], L.km); for (const B of L.br) B.T = track(B.raw.p || [], B.km); } return L.T; }

     
    const YOMI = () => { const y = window.RAIL_YOMI; return y && typeof y === 'object' ? y : null; };
    const hasYomi = () => { const y = YOMI(); if (!y) return false; for (const k in y) return true; return false; };
    let yomiOn = true;
    try { if (localStorage.getItem('rail.lm.yomi') === '0') yomiOn = false; } catch (_) {   }
    const kanaOf = n => { const y = yomiOn && YOMI(); const v = y && y[n]; return typeof v === 'string' && v ? v : null; };

     
    const STEP = .5;
    let samples = null;
    function routeSamples() {
      if (samples) return samples;
      samples = new Map();
      for (const r of R.routes) {
        const n = Math.max(2, Math.floor(r.km / STEP) + 1), XY = new Float64Array(n * 2);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, ok = true;
        for (let i = 0; i < n; i++) {
          const p = R.routePoint(r.id, Math.min(r.km, i * STEP)); if (!p) { ok = false; break; }
          const [x, y] = toXY(p[0], p[1]); XY[2 * i] = x; XY[2 * i + 1] = y;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
        if (ok) samples.set(r.id, { XY, n, bb: [x0, y0, x1, y1], r });
      }
      return samples;
    }
    const meets = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
    const NEAR = .4;    
     
    function lightMaps(L) {
      trunkOf(L);
      const tracks = [L.T].concat(L.br.map(B => B.T)), out = new Map();
      for (const [id, S] of routeSamples()) {
        let maps = null;
        tracks.forEach((T, ti) => {
          if (!T.n || !meets(S.bb, T.bb)) return;
          const m = new Float32Array(S.n).fill(NaN); let hit = 0;
          for (let i = 0; i < S.n; i++) { const p = project(T, S.XY[2 * i], S.XY[2 * i + 1]); if (p && p.dist <= NEAR) { m[i] = p.km; hit++; } }
          if (hit >= 2) (maps || (maps = [])).push({ ti, m });
        });
        if (maps) out.set(id, maps);
      }
      return out;
    }
     
    const routeLine = new Map();
    function lineForRoute(id) {
      if (routeLine.has(id)) return routeLine.get(id);
      const S = routeSamples().get(id); if (!S) return null;
      let best = null, bestN = 0;
      for (const L of lines) {
        const T = trunkOf(L); if (!T.n || !meets(S.bb, T.bb)) continue;
        let n = 0; for (let i = 0; i < S.n; i++) { const p = project(T, S.XY[2 * i], S.XY[2 * i + 1]); if (p && p.dist <= NEAR) n++; }
        if (n > bestN || (n === bestN && n && L.e > best.e)) { bestN = n; best = L; }
      }
      const out = bestN >= 2 ? best : null; routeLine.set(id, out); return out;
    }
     
    function lineForStation(name) {
      const n = String(name || '').trim(); if (!n) return null;
      let best = null;
      for (const L of lines) if (L.st.some(s => s.n === n) && (!best || L.km > best.km)) best = L;
      return best;
    }

     
    const st8 = () => R.state;
    function on(b, e) { const s = st8(); return s.mode === 'year' ? b <= s.year && s.year <= e : s.mode === 'now' ? e >= NOW : true; }
    const lineAbsent = (b, e) => { const s = st8(); return s.mode === 'year' ? !(b <= s.year && s.year <= e) : e < NOW; };
     
    function look(s, absent) {
      const m = st8().mode;
      if (m === 'year') return on(s.b, s.e) && !absent ? 'cur' : 'faint';
      if (s.e >= NOW) return absent ? 'faint' : 'cur';
      if (m === 'now') return absent ? 'faint' : 'hide';
      return 'gone';
    }
    function xLook(x) {
      const m = st8().mode, T = byId.get(x.id), e = num(x.e, T ? T.e : NOW), b = num(x.b, T ? T.b : Y0);
      if (m === 'year') return on(b, e) ? 'cur' : 'hide';
      if (e >= NOW) return 'cur';
      return m === 'now' ? 'hide' : 'gone';
    }
    const shown = lk => lk === 'cur' || lk === 'gone';
     
    function recLook(r) {
      const absent = lineAbsent(cur.b, cur.e);
      if (!r.sub) return look(r.s, absent);
      if (st8().mode === 'now' && r.B.e < NOW && !absent) return 'hide';
      return look(r.s, absent || lineAbsent(r.B.b, r.B.e));
    }
    function xTarget(X) { return shown(recLook(X.rec)) ? xLook(X.x) : 'hide'; }

     
    let C = {}, cKey = '', cAt = 0, cVer = 0;
    function colors(force) {
      const t = performance.now(); if (!force && t - cAt < 1000) return; cAt = t;
      const cs = getComputedStyle(root), g = k => cs.getPropertyValue(k).trim();
      const n = { ink: g('--ink'), soft: g('--ink-soft'), lamp: g('--lamp'), ghost: g('--ghost'), sheet: g('--sheet') || '#0f1b28', line: g('--line'), body: g('--body') || 'sans-serif', day: root.classList.contains('day') };
      const k = JSON.stringify(n); if (k !== cKey) { cKey = k; C = n; cVer++; }
    }
    function rgbOf(col) {
      col = String(col || '').trim();
      let m = col.match(/^#([0-9a-f]{3,8})$/i);
      if (m) { let h = m[1]; if (h.length <= 4) h = [...h].map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
      m = col.match(/^rgba?\(([^)]+)\)$/i);
      if (m) { const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); if (p.length >= 3 && p.slice(0, 3).every(v => v === v)) return p.slice(0, 3); }
      return null;
    }
    function rgba(col, a) { const c = rgbOf(col); return c ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : String(col || ''); }
     
    function mix(a, b, t, alpha = 1) {
      const x = rgbOf(a), y = rgbOf(b); if (!x || !y) return t < .5 ? a : b;
      const v = i => Math.round(x[i] + (y[i] - x[i]) * t);
      return `rgba(${v(0)},${v(1)},${v(2)},${alpha})`;
    }
    const font = (w, px) => `${w} ${px}px ${C.body}`;

     
    const ROT = new Set([...'ー－-‐―—〜～~…‥()（）「」『』[]［］<>〈〉《》=＝|｜:：']);
    const SMALL = new Set([...'ぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵヶ']);
    function cells(name) {
      const s = [...String(name).replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))], out = [];
      for (let i = 0; i < s.length; i++) {
        if (/[0-9]/.test(s[i])) { let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++; const run = s.slice(i, j).join(''); if (run.length <= 2) out.push({ t: run }); else for (const c of run) out.push({ t: c }); i = j - 1; continue; }
        out.push({ t: s[i], rot: ROT.has(s[i]), sm: SMALL.has(s[i]) });
      }
      return out;
    }
    const STEPV = 1.08, KANA = 9, KSTEP = 1.02;
    function drawVert(c, list, x, top, px, stepK = STEPV) {
      const step = px * stepK;
      for (let i = 0; i < list.length; i++) {
        const k = list[i], cy = top + (i + .5) * step;
        if (k.rot) { c.save(); c.translate(x, cy); c.rotate(Math.PI / 2); c.fillText(k.t, 0, 0); c.restore(); }
        else if (k.t.length > 1) { const w = c.measureText(k.t).width; c.save(); c.translate(x, cy); if (w > px) c.scale(px / w, 1); c.fillText(k.t, 0, 0); c.restore(); }
        else if (k.sm) c.fillText(k.t, x + px * .14, cy - px * .14);
        else c.fillText(k.t, x, cy);
      }
    }

     
    const mc = document.createElement('canvas').getContext('2d');
    const F = { name: 13, gone: 12, sub: 11.5, year: 10, x: 11, long: 10, loop: 10.5 };
    const LOOPTXT = '↻ ぐるっと1周';
    function scaleOf(list, opt, fit) {
      const xs = [0], long = [];
      for (let i = 1; i < list.length; i++) {
        const g = Math.max(0, list[i].d - list[i - 1].d), raw = g * PXKM;
        xs.push(xs[i - 1] + Math.max(opt.min, Math.min(opt.max, raw))); long.push(raw > opt.max ? g : 0);
      }
      let f = 1;
      if (fit && xs.length > 1) { const tot = xs[xs.length - 1]; if (tot > 0 && tot < fit) { f = Math.min(FIT_MAX, fit / tot); for (let i = 0; i < xs.length; i++) xs[i] *= f; } }
      return { xs, long, f };
    }
    function kmToX(K, km) {
      const d = K.d, x = K.x, n = d.length; if (!n) return 0;
      if (n === 1 || km <= d[0]) return x[0] + (km - d[0]) * PXKM * K.f;
      if (km >= d[n - 1]) return x[n - 1] + (km - d[n - 1]) * PXKM * K.f;
      let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (d[m] <= km) lo = m; else hi = m; }
      const span = d[hi] - d[lo]; return x[lo] + (x[hi] - x[lo]) * (span > 0 ? (km - d[lo]) / span : 0);
    }
    const hits = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
     
    const kanaH = k => k ? k.length * KANA * KSTEP : 0;
    function layout(L, cw) {
      colors(true);
      const PADT = 14, avail = Math.max(200, cw - 120);
      const kanaShown = yomiOn && hasYomi();
      const sc = scaleOf(L.st, { min: kanaShown ? GAP_MIN_KANA : GAP_MIN, max: GAP_MAX }, avail);
      const f = sc.f;
      const step = F.name * STEPV, hw = F.name * .6;
      const kanas = L.st.map(s => { const k = kanaOf(s.n); return k ? cells(k) : null; });
      let maxH = 0; L.st.forEach((s, i) => { maxH = Math.max(maxH, cells(s.n).length * step, kanaH(kanas[i])); });
      const y0 = Math.round(PADT + maxH + 10);
      const St = [], Xl = [], placed = [];
      L.st.forEach((s, i) => {
        const x = sc.xs[i], cl = cells(s.n), hgt = cl.length * step, r = s.x.length ? 7 : 5, bot = y0 - r - 3;
        const rec = { s, x, y: y0, r, cl, kana: kanas[i], track: 0, box: [x - hw, bot - 1 - hgt, x + hw, bot] };
        if (rec.kana) rec.kbox = [x + hw + 1.5, bot - kanaH(rec.kana), x + hw + 1.5 + KANA, bot];
        if (s.e < NOW) {
          mc.font = font(400, F.year); const w = mc.measureText(upTo(s.e)).width + 4;
          for (let k = 0; k < 3; k++) { rec.ybox = [x - w / 2, y0 + 8 + k * 12, x + w / 2, y0 + 8 + k * 12 + F.year + 2]; if (!placed.some(b => hits(b, rec.ybox))) break; }
          placed.push(rec.ybox);
        }
        St.push(rec);
      });
       
       
      mc.font = font(500, F.x);
      const DIAG = 26, ROWH = 16;
      for (let i = St.length - 1; i >= 0; i--) {
        const rec = St[i]; let row = 0, deepest = 0;
        const mine = [];
        for (const x of rec.s.x) {
          const label = x.name + (num(x.e, NOW) < NOW ? (APPROX ? '(いまはない)' : ' 〜' + x.e) : ''), w = mc.measureText(label).width;
          let box, ly;
          for (;; row++) { ly = rec.y + DIAG + row * ROWH; box = [rec.x + DIAG + 4, ly - 8, rec.x + DIAG + 6 + w, ly + 8]; if (row > 10 || !placed.some(b => hits(b, box))) break; }
          mine.push(box); deepest = Math.max(deepest, ly); Xl.push({ rec, x, ly, box, label, name: x.name, v: 1 }); row++;
        }
        placed.push(...mine);
        if (mine.length) placed.push([rec.x, rec.y + 4, rec.x + DIAG + 2, deepest]);    
      }
       
      const Lg = [];
      sc.long.forEach((g, i) => { if (g) Lg.push({ x: (sc.xs[i] + sc.xs[i + 1]) / 2, y: y0, g }); });
      let depth = 22; for (const b of placed) depth = Math.max(depth, b[3] - y0);
       
      const Br = [], rows = [];
      const sstep = F.sub * STEPV, shw = F.sub * .6;
      for (const B of L.br) {
        const fromRec = St.find(r => r.s.n === B.from) || St.reduce((a, r) => (!a || (B.st[0] && Math.abs(r.s.lon - B.st[0].lon) + Math.abs(r.s.lat - B.st[0].lat) < Math.abs(a.s.lon - B.st[0].lon) + Math.abs(a.s.lat - B.st[0].lat)) ? r : a), null);
        if (!fromRec || !B.st.length) continue;
         
        const lead = B.st[0].d > .05 ? 1 : 0, bs0 = scaleOf(lead ? [{ d: 0 }].concat(B.st) : B.st, SUB, 0);
        const bs = { xs: bs0.xs.slice(lead), long: bs0.long.slice(lead) }, fx = fromRec.x;
        mc.font = font(500, F.x); const nameW = mc.measureText(B.name).width;
        let nH = 0; for (const s of B.st) nH = Math.max(nH, cells(s.n).length * sstep, kanaH(kanaOf(s.n) && cells(kanaOf(s.n))));
        const x0 = fx - nameW - 14, x1 = fx + bs.xs[bs.xs.length - 1] + 20;
        let row = 0; while (rows[row] && rows[row].some(([a, b]) => a < x1 && x0 < b)) row++;
        (rows[row] || (rows[row] = [])).push([x0, x1]);
        Br.push({ B, fx, bs, nameW, nH, row, fromRec });
      }
      let rowY = y0 + Math.max(60, depth + 22), maxNH = 0;
      for (const b of Br) maxNH = Math.max(maxNH, b.nH);
      const rowH = maxNH + 34;
      for (const b of Br) {
        b.y = rowY + b.row * rowH;
        b.recs = b.B.st.map((s, i) => {
          const x = b.fx + b.bs.xs[i], cl = cells(s.n), hgt = cl.length * sstep, k = kanaOf(s.n), kana = k ? cells(k) : null;
          const rec = { s, x, y: b.y, r: 4, cl, kana, B: b.B, track: 1 + L.br.indexOf(b.B), sub: true, first: i === 0 && (s.n === b.B.from || s.d < .05), box: [x - shw, b.y + 9, x + shw, b.y + 9 + hgt] };
          if (kana) rec.kbox = [x + shw + 1.5, b.y + 9, x + shw + 1.5 + KANA, b.y + 9 + kanaH(kana)];
          return rec;
        });
        b.K = { d: [0].concat(b.B.st.map(s => s.d)), x: [b.fx].concat(b.recs.map(r => r.x)), f: 1 };
        b.long = b.bs.long.map((g, i) => g ? { x: b.fx + (b.bs.xs[i] + b.bs.xs[i + 1]) / 2, g } : null).filter(Boolean);
      }
       
      let loopW = 0;
      if (L.loop && St.length > 1) { mc.font = font(500, F.loop); loopW = mc.measureText(LOOPTXT).width + 22; }
       
      let minX = Infinity, maxX = -Infinity, maxY = y0 + depth;
      for (const r of St) { minX = Math.min(minX, r.box[0]); maxX = Math.max(maxX, (r.kbox || r.box)[2]); }
      if (loopW && St.length) { minX = Math.min(minX, St[0].x - loopW); maxX = Math.max(maxX, St[St.length - 1].x + loopW); }
      for (const x of Xl) maxX = Math.max(maxX, x.box[2]);
      for (const b of Br) { minX = Math.min(minX, b.fx - b.nameW - 14); for (const r of b.recs) { maxX = Math.max(maxX, (r.kbox || r.box)[2]); maxY = Math.max(maxY, r.box[3], r.kbox ? r.kbox[3] : 0); } }
      const shift = 28 - minX;
      const mv = b => { if (b) { b[0] += shift; b[2] += shift; } };
      for (const r of St) { r.x += shift; mv(r.box); mv(r.kbox); mv(r.ybox); }
      for (const x of Xl) mv(x.box);
      for (const g of Lg) g.x += shift;
      for (const b of Br) { b.fx += shift; for (const r of b.recs) { r.x += shift; mv(r.box); mv(r.kbox); } b.K.x = [b.fx].concat(b.recs.map(r => r.x)); for (const g of b.long) g.x += shift; }
      const K = { d: L.st.map(s => s.d), x: St.map(r => r.x), f };
       
      const rules = [PADT - 7, PADT - 3, y0 + depth + 8, y0 + depth + 12];
      return { L, St, Xl, Lg, Br, K, y0, rules, loopW, kanaShown, width: Math.ceil(maxX + shift + 40), height: Math.ceil(maxY + 16), cw };
    }

     
    let cur = null, lay = null, maps = null, scrollX = 0, scrollY = 0, cw = 0, ch = 0, dpr = 1, raf = 0, errN = 0;
    let last = null, userAt = -1e9, sel = null, sayText = '', lights = [], statKey = '', lastFit = 0, lastTs = 0, fading = false;
    let fromTour = false, sawTour = false;
    const ctx = cv.getContext('2d'), stat = document.createElement('canvas'), sctx = stat.getContext('2d');
    const isOpen = () => !panel.hidden;
    const offX = () => (lay && lay.width < cw ? (cw - lay.width) / 2 : 0);
    function clampScroll() {
      if (!lay) return;
      scrollX = Math.max(0, Math.min(Math.max(0, lay.width - cw), scrollX));
      scrollY = Math.max(0, Math.min(Math.max(0, lay.height - ch), scrollY));
    }
    const recsOf = Lo => Lo.St.concat(...Lo.Br.map(b => b.recs));

     
    function fadeTo(o, lk, dt) {
      const tv = shown(lk) ? 1 : 0;
      if (shown(lk)) o.slk = lk; else o.ilk = lk;
      if (o.v == null || dt == null || reduced.matches) { o.v = tv; return false; }
      if (o.v === tv) return false;
      const k = dt / FADE_MS; o.v = tv > o.v ? Math.min(1, o.v + k) : Math.max(0, o.v - k);
      return true;
    }
    function stepFade(dt) {
      if (!lay) return false;
      let any = false;
      for (const r of recsOf(lay)) if (fadeTo(r, recLook(r), dt)) any = true;
      for (const X of lay.Xl) if (fadeTo(X, xTarget(X), dt)) any = true;
      return any;
    }
    const ease = v => v * v * (3 - 2 * v);

     
    const kmTxt = v => (Math.round(v * 10) / 10).toLocaleString('ja-JP', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const presentAt = (L, y) => (y < L.b || y > L.e) ? [] : L.uniq.filter(v => v.b <= y && y <= v.e);
    function header() {
      if (!cur) return;
      const L = cur, s = st8(), st = L.st, parts = [];
      if (st.length) parts.push(L.loop && st[0].n === st[st.length - 1].n ? `${st[0].n}から ぐるっと1周` : `${st[0].n} → ${st[st.length - 1].n}`);
      if (L.km) parts.push(`${kmTxt(L.km)} km`);
      const year = s.mode === 'year';
      if (!year) { const c = L.nCur; if (c && L.e >= NOW) parts.push(`いまの駅 ${c}`); if (s.mode === 'overlay' && L.nAll - c && L.e >= NOW) parts.push(`なくなった駅 ${L.nAll - c}`); if (L.e < NOW) parts.push(`駅 ${L.nAll} ・ ${upTo(L.e)}`); }
      h2.textContent = L.name; meta.textContent = '';
      parts.forEach((t, i) => { const sp = el('span', null, (i ? ' ・ ' : '') + t); sp.style.whiteSpace = 'nowrap'; meta.append(sp); });
       
      yrBox.hidden = !year; backBtn.hidden = !year;
      if (year) { yrOut.textContent = s.year + '年'; yrCnt.textContent = `駅 ${presentAt(L, s.year).length}`; }
      if (document.activeElement !== range) range.value = String(year ? s.year : Y1);
      range.setAttribute('aria-valuetext', year ? s.year + '年' : 'いま');
      const playing = !!s.playing;
      playBtn.textContent = playing ? '■ 止める' : '▶ さかのぼる'; playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.title = playing ? '年の再生を止める' : `${playFrom(L)}年から${Y1}年まで、1年ずつ進める`;
      yomiBtn.hidden = !hasYomi(); yomiBtn.setAttribute('aria-pressed', String(yomiOn));
      if (!sel) setSay(yearSay && year && !lineAbsent(L.b, L.e) ? yearSay : defaultSay(), !!(yearSay && year));
    }
    function defaultSay() {
      const L = cur, s = st8();
      if (s.mode === 'year' && s.year < L.b) return `${s.year}年には、この線はまだありません(${L.b}年から)`;
      if (APPROX && s.mode !== 'year' && lineAbsent(L.b, L.e)) return 'この線は、いまはありません(2005年ごろにはありました)';
      if (lineAbsent(L.b, L.e)) return `この線は、${s.mode === 'year' ? s.year + '年には、もう' : 'いまは'}ありません(〜${L.e})`;
      if (s.mode === 'year') return `${s.year}年の${L.name}` + (HAS_H ? ' ・ 「▶ さかのぼる」で、駅が増えたり減ったりするのを見る' : '');
      return '駅を押すと、駅名標が出ます。分かれる線の名前を押すと、その線の路線図へ。' + (HAS_H ? '「▶ さかのぼる」で、昔からいままでを1年ずつ' : '');
    }
    function setSay(t, strong) { if (t === sayText && say.classList.contains('on') === !!strong) return; sayText = t; say.textContent = t; say.classList.toggle('on', !!strong); }
    const withKana = n => { const k = kanaOf(n); return k && k !== n ? `${n}(${k})` : n; };
    function stationWords(s) {
      const parts = [withKana(s.n)];
      const from = s.b <= Y0 ? `${Y0}年より前から` : s.b + '年から';
      if (APPROX) { if (s.e < NOW) parts.push('2005年ごろにはあった駅です(いまはありません)'); else if (s.b > 2005) parts.push('2005年ごろより後にできた駅です'); }
      else if (s.e < NOW) parts.push(`${from}${s.e}年まで(このデータで)`); else if (s.b > Y0) parts.push(from);
      const gone = s.x.filter(x => num(x.e, NOW) < NOW), now = s.x.filter(x => num(x.e, NOW) >= NOW);
      if (now.length) parts.push(now.map(x => x.name).join('・') + 'が分かれる');
      for (const x of gone) parts.push(`${x.name}が分かれていた(${upTo(x.e)})`);
      if (s.old && s.old.length) parts.push('もとは ' + s.old.join('、'));
      return parts.join(' ・ ');
    }
     
    let yearSay = '', prevYear = null;
    const names3 = list => list.slice(0, 3).map(v => v.n).join('、') + (list.length > 3 ? ` ほか${list.length - 3}` : '');
    function yearEvent() {
      const s = st8(), L = cur;
      if (s.mode !== 'year') { prevYear = null; yearSay = ''; return; }
      const y = s.year, p = prevYear; prevYear = y;
      if (p == null || y === p) return;
      if (y < p) { yearSay = ''; return; }    
      const was = presentAt(L, p), now = presentAt(L, y);
      if (!was.length && now.length) { yearSay = `${y}年 ・ この線ができた(駅 ${now.length})`; return; }
      if (was.length && !now.length) { yearSay = `${y}年 ・ この線がなくなった(駅 ${was.length})`; return; }
      const a = new Set(was.map(v => v.n)), b = new Set(now.map(v => v.n));
      const add = now.filter(v => !a.has(v.n)), del = was.filter(v => !b.has(v.n)), out = [];
      if (add.length) out.push('新しい駅:' + names3(add));
      if (del.length) out.push('なくなった駅:' + names3(del));
      if (out.length) yearSay = `${y}年 ・ ` + out.join(' ・ ');
    }

     
    function drawStatic(c) {
      const W = cw, H = ch, ox = offX() - scrollX, oy = -scrollY, Lo = lay, L = Lo.L;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
       
      c.fillStyle = rgba(C.sheet, C.day ? .72 : .66); c.fillRect(0, 0, W, H);
       
      c.strokeStyle = C.line || 'rgba(190,215,235,.16)'; c.lineWidth = 1;
      for (const ry of Lo.rules) { const yy = Math.round(ry + oy) + .5; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
      c.translate(ox, oy);
      const vis = x => x + ox > -160 && x + ox < W + 160;
      const absent = lineAbsent(L.b, L.e);
      const trunkCol = absent ? rgba(C.ghost, .75) : rgba(C.ink, .72);
      const first = Lo.St[0], last = Lo.St[Lo.St.length - 1];
       
      c.lineCap = 'round';
      c.strokeStyle = trunkCol; c.lineWidth = absent ? 2.2 : 3; c.setLineDash(absent ? [6, 6] : []);
      c.beginPath(); c.moveTo(first ? first.x - 14 : 0, Lo.y0); c.lineTo(last ? last.x + 14 : 0, Lo.y0); c.stroke(); c.setLineDash([]);
       
      if (Lo.loopW && first && last) {
        c.font = font(500, F.loop); c.fillStyle = rgba(C.soft, .95); c.textBaseline = 'middle';
        c.textAlign = 'right'; c.fillText(LOOPTXT, first.x - 20, Lo.y0);
        c.textAlign = 'left'; c.fillText(LOOPTXT, last.x + 20, Lo.y0);
      }
       
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      for (const g of Lo.Lg) {
        if (!vis(g.x)) continue;
        c.strokeStyle = C.sheet; c.lineWidth = 6; c.beginPath(); c.moveTo(g.x - 4, Lo.y0 + 7); c.lineTo(g.x + 2, Lo.y0 - 7); c.stroke();
        c.strokeStyle = trunkCol; c.lineWidth = 1.4;
        for (const dx of [-5, 3]) { c.beginPath(); c.moveTo(g.x + dx - 3, Lo.y0 + 7); c.lineTo(g.x + dx + 3, Lo.y0 - 7); c.stroke(); }
        c.font = font(400, F.long); c.fillStyle = rgba(C.soft, .9); c.fillText(`〜 ${kmTxt(g.g)} km 〜`, g.x, Lo.y0 - 12);
      }
       
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = font(500, F.x);
      for (const X of Lo.Xl) {
        if (!(X.v > 0) || !vis(X.rec.x)) continue;
        const xl = X.slk || xLook(X.x), g = xl === 'gone', col = g ? C.ghost : C.soft, x0 = X.rec.x, y = Lo.y0;
        c.globalAlpha = ease(X.v);
        c.strokeStyle = col; c.lineWidth = g ? 1.4 : 1.8; c.setLineDash(g ? [3, 3] : []);
        c.beginPath(); c.moveTo(x0 + X.rec.r * .7, y + X.rec.r * .7); c.lineTo(x0 + 26, y + 26); c.lineTo(x0 + 26, X.ly); c.stroke(); c.setLineDash([]);
        c.fillStyle = col; c.fillText(g ? X.label : X.name, X.box[0], (X.box[1] + X.box[3]) / 2);
      }
      c.globalAlpha = 1;
       
      for (const r of Lo.St) if (vis(r.x)) drawStation(c, r);
       
      for (const b of Lo.Br) {
        const bAbs = absent || lineAbsent(b.B.b, b.B.e);
        if (st8().mode === 'now' && b.B.e < NOW && !absent) { for (const r of b.recs) if (!r.first && r.v > 0 && vis(r.x)) drawStation(c, r); continue; }
        const col = bAbs ? rgba(C.ghost, .7) : rgba(C.ink, .5), lastR = b.recs[b.recs.length - 1];
        if (!vis(b.fx) && !vis(lastR.x) && !(b.fx + ox < 0 && lastR.x + ox > W)) continue;
        c.strokeStyle = col; c.lineWidth = bAbs ? 1.8 : 2.4; c.setLineDash(bAbs ? [5, 5] : []);
        c.beginPath(); c.moveTo(b.fx, Lo.y0 + 8); c.lineTo(b.fx, b.y); c.lineTo(lastR.x + 10, b.y); c.stroke(); c.setLineDash([]);
        c.textAlign = 'right'; c.textBaseline = 'middle'; c.font = font(500, F.x); c.fillStyle = bAbs ? C.ghost : C.soft;
        c.fillText(b.B.name, b.fx - 10, b.y);
        c.textAlign = 'center'; c.font = font(400, F.long); c.fillStyle = rgba(C.soft, .9);
        for (const g of b.long) if (vis(g.x)) c.fillText(`〜 ${kmTxt(g.g)} km 〜`, g.x, b.y - 9);
        for (const r of b.recs) if (!r.first && vis(r.x)) drawStation(c, r);
      }
    }
     
    function drawStation(c, r) {
      const v = r.v == null ? 1 : r.v, e = ease(v), appear = shown(recLook(r));
      const x = r.x, y = r.y;
       
       
      if ((r.ilk === 'faint') && e < 1) { c.globalAlpha = 1 - e; c.fillStyle = C.sheet; c.strokeStyle = rgba(C.soft, .75); c.lineWidth = 1; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
      if (e <= 0.001) return;
      const lk = r.slk || 'cur', gone = lk === 'gone', px = r.sub ? F.sub : gone ? F.gone : F.name;
      const toBlue = appear ? 0 : 1 - e;            
      const dy = appear ? -(1 - e) * 10 : 0;         
      const rr = (gone ? Math.min(r.r, 4.5) : r.r) * (appear ? .4 + .6 * e : 1);
      c.globalAlpha = e;
      c.lineWidth = gone ? 1.6 : 2.2;
      const ring = gone ? C.ghost : C.day ? rgba(C.ink, .95) : 'rgba(6,12,19,.9)';
      const fill = gone ? C.sheet : C.day ? '#fffdf8' : '#f3f0e6';
      c.beginPath(); c.arc(x, y, rr, 0, 7);
      c.fillStyle = toBlue ? mix(fill, C.sheet, toBlue) : fill; c.fill();
      c.strokeStyle = toBlue ? mix(ring, C.ghost, toBlue) : ring; c.stroke();
       
      if (!gone && r.s.x.length && !r.sub) { c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, rr * .5, 0, 7); c.stroke(); }
      if (sel && sel.rec === r) { c.strokeStyle = C.lamp; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, r.r + 5, 0, 7); c.stroke(); }
      c.font = font(gone ? 400 : 500, px); c.textAlign = 'center'; c.textBaseline = 'middle';
      const ink = gone ? C.ghost : C.ink;
      c.fillStyle = toBlue ? mix(ink, C.ghost, toBlue) : ink;
      const nh = r.cl.length * px * STEPV, top = (r.sub ? r.box[1] : r.box[3] - nh) + dy;
      drawVert(c, r.cl, x, top, px);
       
      if (r.kana && r.kbox) {
        c.font = font(500, KANA); c.fillStyle = gone ? rgba(C.ghost, .7) : toBlue ? mix(C.soft, C.ghost, toBlue) : C.soft;
        const kx = (r.kbox[0] + r.kbox[2]) / 2;
        drawVert(c, r.kana, kx, r.kbox[1] + dy, KANA, KSTEP);
      }
      const tag = !(APPROX && lineAbsent(cur.b, cur.e));    
      if (gone && r.ybox && tag) { c.font = font(400, F.year); c.textBaseline = 'alphabetic'; c.fillStyle = rgba(C.ghost, .9); c.fillText(upTo(r.s.e), x, r.ybox[3] - 1); }
      if (gone && r.sub && tag) { c.font = font(400, F.year); c.textBaseline = 'alphabetic'; c.fillStyle = rgba(C.ghost, .9); c.fillText(upTo(r.s.e), x, y - 8); }
      c.globalAlpha = 1;
    }

     
    const LAMP = {    
      express: [[255, 240, 205], [200, 58, 44], 4.6], shinkansen: [[150, 240, 215], [0, 140, 122], 4.6],
      subway: [[140, 180, 255], [44, 98, 214], 3.4], tram: [[205, 170, 255], [128, 78, 204], 3.2],
    };
    function lightPos(t) {
      const mm = maps && maps.get(t.r.id); if (!mm) return null;
      const f = t.d / STEP, i0 = Math.floor(f), i1 = i0 + 1, u = f - i0;
      for (const { ti, m } of mm) {
        const a = m[i0], b = m[Math.min(i1, m.length - 1)];
        let km = null;
        if (a === a && b === b) km = a + (b - a) * u; else if (a === a && u < .5) km = a; else if (b === b && u >= .5) km = b;
        if (km == null) continue;
        if (ti === 0) return { x: kmToX(lay.K, km), y: lay.y0 };
        const b2 = lay.Br.find(v => v.recs[0].track === ti); if (b2) return { x: kmToX(b2.K, km), y: b2.y };
      }
      return null;
    }
    function drawLights(c, ts) {
      const ox = offX() - scrollX, oy = -scrollY, fol = st8().follow;
      lights = [];
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      let follow = null;
      for (const t of R.trains) {
        const p = lightPos(t); if (!p) continue;
        lights.push({ id: t.id, x: p.x, y: p.y, t });
        if (fol && fol.id === t.id) follow = p;
      }
      const glow = !C.day, pulse = .62 + .38 * Math.sin(ts / 900);
      for (const L of lights) {
        const sx = L.x + ox, sy = L.y + oy; if (sx < -20 || sx > cw + 20) continue;
        const k = L.t.r.kind, g = L.t.r.ghost, spec = LAMP[k];
        let col, r = 3.6;
        if (g) col = C.ghost; else if (spec) { const v = glow ? spec[0] : spec[1]; col = `rgb(${v[0]},${v[1]},${v[2]})`; r = spec[2]; } else col = C.lamp;
        c.globalAlpha = g ? pulse : 1;
        if (glow) { c.shadowColor = col; c.shadowBlur = 12; }
        c.fillStyle = col; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
        c.shadowBlur = 0;
        if (!glow) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.stroke(); }
        c.globalAlpha = 1;
        if (fol && fol.id === L.id) { c.strokeStyle = g ? C.ghost : C.lamp; c.lineWidth = 1.6; c.beginPath(); c.arc(sx, sy, r + 6, 0, 7); c.stroke(); }
      }
      return follow;
    }

     
    function relayout() {
      if (!cur || !(cw > 0)) return;
      const anchor = lay ? scrollX + cw / 2 - offX() : 0, oldW = lay ? lay.width : 1, old = lay;
      lay = layout(cur, cw);
      if (old) { const v = new Map(recsOf(old).map(r => [(r.sub ? r.track + ':' : '') + r.s.n + '|' + r.s.d, r])); for (const r of recsOf(lay)) { const o = v.get((r.sub ? r.track + ':' : '') + r.s.n + '|' + r.s.d); if (o) { r.v = o.v; r.slk = o.slk; r.ilk = o.ilk; } if (sel && o && sel.rec === o) sel.rec = r; } }
      stepFade(null); for (const X of lay.Xl) X.v = shown(xTarget(X)) ? 1 : 0;
      scrollX = anchor * lay.width / oldW - cw / 2; clampScroll(); statKey = '';
    }
    function sizeCanvas() {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
      if (w === cw && h === ch && d === dpr) return false;
      const wChanged = w !== cw;
      cw = w; ch = h; dpr = d;
      cv.width = stat.width = Math.max(1, Math.round(w * d)); cv.height = stat.height = Math.max(1, Math.round(h * d));
      if (wChanged) relayout(); else { clampScroll(); statKey = ''; }
      return true;
    }
    function tick(ts) {
      colors();
      sizeCanvas();
      if (!lay || cw < 2 || ch < 2) return;
      const dt = lastTs ? Math.min(100, Math.max(0, ts - lastTs)) : 16; lastTs = ts;
      const s = st8();
      const moving = stepFade(dt);
       
      const key = [scrollX.toFixed(1), scrollY.toFixed(1), cw, ch, dpr, s.mode, s.year, cVer, cur.id, sel ? sel.rec.x : '', lay.kanaShown].join('|');
      if (key !== statKey || moving || fading) { statKey = key; drawStatic(sctx); }
      fading = moving;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(stat, 0, 0);
      const f = drawLights(ctx, ts);
      if (settling && !pts.size) {    
        const lo = 0, hi = Math.max(0, lay.width - cw), want = Math.max(lo, Math.min(hi, scrollX));
        if (Math.abs(want - scrollX) < .5 || reduced.matches) { scrollX = want; settling = false; } else if (performance.now() - settleAt > 900) scrollX += (want - scrollX) * .06;
      }
      if (f && performance.now() - userAt > 5000) {
        const sx = f.x + offX() - scrollX, want = f.x + offX() - cw / 2;
        if (sx < cw * .2 || sx > cw * .8 || chasing) {
          chasing = true;
          if (reduced.matches) scrollX = want; else scrollX += (want - scrollX) * .045;
          clampScroll();
          if (Math.abs(f.x + offX() - scrollX - cw / 2) < 2 || scrollX <= 0 || scrollX >= lay.width - cw) chasing = false;
        }
      } else chasing = false;
      if (ts - lastFit > 500) { lastFit = ts; fitFollow(); }
    }
    let chasing = false, settling = false, settleAt = 0;
    function frame(ts) {
      raf = 0; if (!isOpen()) return;
      try { tick(ts); errN = 0; } catch (e) { errN++; try { console.error('[diagram]', e); } catch (_) {   } if (errN > 5) { close(); return; } }
      placeEki();
      raf = requestAnimationFrame(frame);
    }

     
    function open(id, keep) {
      let L = byId.get(String(id)); if (!L) return false;
      if (L.part) L = byId.get(L.part) || L;
      if ($('follow') && $('follow').classList.contains('big') && R.setBig) R.setBig(false);
      closePick();
      const was = isOpen(), same = was && cur === L; if (!same) closeEki();
      panel.hidden = false; root.classList.add('lm-open'); openBtn.setAttribute('aria-pressed', 'true');
      root.style.setProperty('--lm-h', panel.offsetHeight + 'px');
      if (!same) { yearSay = ''; prevYear = st8().mode === 'year' ? st8().year : null; }
      cw = ch = 0; cur = L; last = L.id; sel = null; statKey = ''; chasing = false; lay = null; lastTs = 0;
      sizeCanvas();
      if (!lay) lay = layout(L, cw || 800);
      stepFade(null); for (const X of lay.Xl) X.v = shown(xTarget(X)) ? 1 : 0;
      maps = lightMaps(L);
      scrollX = 0; scrollY = 0;
      if (keep) { scrollX = keep.x + offX() - keep.screenX; settling = true; settleAt = performance.now(); }
      else {    
        const f = st8().follow, t = f && R.trains.find(v => v.id === f.id), p = t && lightPos(t);
        if (p) scrollX = p.x - cw / 2;
      }
      if (!keep) clampScroll();
      header(); fitFollow();
      if (!raf) raf = requestAnimationFrame(frame);
      if (!was) { try { history.replaceState(null, '', location.pathname + location.search + '#rosenzu-' + L.id); } catch (_) {   } }
      return true;
    }
    function close() {
      if (!isOpen()) return;
      panel.hidden = true; closePick(); closeEki(); root.classList.remove('lm-open', 'lm-follow', 'lm-tight', 'lm-tour'); root.style.removeProperty('--lm-win');
      openBtn.setAttribute('aria-pressed', 'false'); fromTour = sawTour = false; clearTimeout(endTimer);
      if (raf) cancelAnimationFrame(raf); raf = 0; lights = [];
      if (/^#rosenzu/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (_) {   } }
    }
     
     
    function fitFollow() {
      const f = $('follow');
      const showing = isOpen() && f && !f.hidden;
      root.classList.toggle('lm-follow', !!showing);
      if (!isOpen()) return;
      root.style.setProperty('--lm-h', panel.offsetHeight + 'px');
      if (!showing) { root.classList.remove('lm-tight'); return; }
      if (f.classList.contains('big')) { close(); return; }
      const fr = f.getBoundingClientRect(), k = $('clock'), kr = k && k.getBoundingClientRect();
      const tight = root.classList.contains('lm-tight');
      if (kr && kr.height > 0 && kr.left < fr.right && kr.right > fr.left) {
        if (!tight && fr.top < kr.bottom + 6) root.classList.add('lm-tight');
        else if (tight && fr.top - 60 > kr.bottom + 6) root.classList.remove('lm-tight');
      } else if (tight) root.classList.remove('lm-tight');
    }

     
    const playFrom = L => Math.max(Y0, Math.min(Y1 - 1, L.b));
    let ourPlay = false, endTimer = 0, startCount = 0;
    playBtn.onclick = () => {
      if (st8().playing) { R.stopPlay(); ourPlay = false; return; }
      sel = null; yearSay = ''; prevYear = null; ourPlay = true; userAt = -1e9;
      const from = playFrom(cur); startCount = presentAt(cur, from).length;
      R.playYears(from, Y1, 300);
    };
    range.addEventListener('input', () => { if (st8().playing) { R.stopPlay(); ourPlay = false; } R.setYear(+range.value); });
    backBtn.onclick = () => { if (st8().playing) R.stopPlay(); ourPlay = false; R.setMode('overlay'); };
    yomiBtn.onclick = () => {
      yomiOn = !yomiOn; try { localStorage.setItem('rail.lm.yomi', yomiOn ? '1' : '0'); } catch (_) {   }
      relayout(); header();
      if (sel) setSay(stationWords(sel.rec.s), true);
    };
    function onPlay() {
      const s = st8();
      if (!s.playing && ourPlay) {
        ourPlay = false;
        if (s.mode === 'year' && s.year >= Y1 && cur) {
          const L = cur, n = presentAt(L, Y1).length, from = playFrom(L);
          clearTimeout(endTimer);
          endTimer = setTimeout(() => {    
            if (!isOpen() || cur !== L || st8().mode !== 'year' || st8().playing) return;
            yearSay = `${from}年から${Y1}年まで ・ 駅 ${startCount} → ${n}${L.e < NOW ? '' : ' ・ 「いまに戻す」で、なくなった駅も重ねて'}`;
            sel = null; header();
          }, 3000);
        }
      }
      header();
    }

     
    const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/\s+/g, '');
    const isJR = L => /北海道旅客鉄道|JR|ＪＲ|国鉄|日本国有鉄道/.test(L.op);
    const city = L => L.kind === 'subway' || L.kind === 'tram';
    const groups = [
      ['いまの線', L => !city(L) && L.e >= NOW, (a, b) => (isJR(b) && /本線$/.test(b.name)) - (isJR(a) && /本線$/.test(a.name)) || b.km - a.km],
      ['なくなった線', L => !city(L) && L.e < NOW, (a, b) => b.km - a.km],
      ['地下鉄・市電', city, (a, b) => (b.e >= NOW) - (a.e >= NOW) || (a.kind === 'subway') - (b.kind === 'subway') || b.km - a.km],
    ];
     
    function matches(L, w) {
      if (!w) return true;
      if (norm(L.name).includes(w) || (Array.isArray(L.raw.raw) && L.raw.raw.some(v => norm(v).includes(w)))) return true;
      return false;
    }
    function fillList() {
      const w = norm(q.value); ul.textContent = '';
      let n = 0;
      for (const [label, test, sort] of groups) {
        const ls = lines.filter(L => test(L) && matches(L, w)).sort(sort);
        if (!ls.length) continue;
        const g = el('li', 'g' + (label === 'なくなった線' ? ' gh' : ''), label); ul.append(g);
        for (const L of ls) {
          const li = el('li', L.e < NOW ? 'gone' : ''), b = el('button', 'chip quiet'); b.type = 'button';
          const gone = L.nAll - L.nCur;
          b.append(el('span', 'n', L.name), el('span', 'm', L.e < NOW ? `${L.nAll}駅 ・ ${upTo(L.e)}` : `${L.nCur}駅${gone ? ' ・ なくなった駅 ' + gone : ''}`));
          b.onclick = () => { open(L.id); };
          if (cur && isOpen() && L.id === cur.id) b.setAttribute('aria-current', 'true');
          li.append(b); ul.append(li); n++;
        }
      }
      if (!n) ul.append(el('li', 'none', '見つかりません'));
    }
    let pickFrom = null;
    function openPick(anchor) {
      pickFrom = anchor; q.value = ''; fillList(); pick.hidden = false; anchor.setAttribute('aria-expanded', 'true');
      placePick(); try { q.focus({ preventScroll: true }); } catch (_) {   }
    }
    function closePick() { if (pick.hidden) return; pick.hidden = true; for (const b of [openBtn, otherBtn]) b.setAttribute('aria-expanded', 'false'); }
    function placePick() {
      if (pick.hidden || !pickFrom) return;
      const st = host.getBoundingClientRect();
      let a = pickFrom.getBoundingClientRect();
      if (!(a.width > 0)) a = { left: innerWidth - 80, right: innerWidth - 16, top: 12, bottom: 48 };    
      const noticeTop = $('notice') ? $('notice').getBoundingClientRect().top : innerHeight;
      const right = Math.max(16, st.right - a.right);
      pick.style.right = right + 'px'; pick.style.left = 'auto';
      const below = noticeTop - 8 - (a.bottom + 6), above = a.top - 6 - 12;
      if (below >= 240 || below >= above) { pick.style.top = (a.bottom + 6 - st.top) + 'px'; pick.style.bottom = 'auto'; pick.style.maxHeight = Math.max(120, Math.min(440, below)) + 'px'; }
      else { pick.style.top = 'auto'; pick.style.bottom = (st.bottom - a.top + 6) + 'px'; pick.style.maxHeight = Math.max(120, Math.min(440, above)) + 'px'; }
    }
    q.addEventListener('input', fillList);
    q.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const b = ul.querySelector('button'); if (b) b.click(); e.preventDefault(); }
      else if (e.key === 'ArrowDown') { const b = ul.querySelector('button'); if (b) { b.focus(); e.preventDefault(); } }
      else if (e.key === 'Escape') { e.stopPropagation(); closePick(); }
    });
    ul.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const bs = [...ul.querySelectorAll('button')], i = bs.indexOf(document.activeElement);
      const j = e.key === 'ArrowDown' ? Math.min(bs.length - 1, i + 1) : i - 1;
      (j < 0 ? q : bs[j]).focus(); e.preventDefault();
    });
    openBtn.onclick = () => { if (!pick.hidden && pickFrom === openBtn) closePick(); else openPick(openBtn); };
    otherBtn.onclick = () => { if (!pick.hidden && pickFrom === otherBtn) closePick(); else openPick(otherBtn); };
    closeBtn.onclick = close;
    lineBtn.onclick = () => {
      const f = st8().follow; if (!f) return;
      const L = lineForRoute(f.route);
      if (L) open(L.id); else { openPick(openBtn); }
    };
    document.addEventListener('pointerdown', e => { if (!pick.hidden && !pick.contains(e.target) && e.target !== openBtn && e.target !== otherBtn) closePick(); }, true);

     
    const pts = new Map(); let sx0 = 0, sy0 = 0, px0 = 0, py0 = 0, moved = 0;
    cv.addEventListener('pointerdown', e => {
      pts.set(e.pointerId, 1); if (pts.size > 1) return;
      try { cv.setPointerCapture(e.pointerId); } catch (_) {   }
      sx0 = scrollX; sy0 = scrollY; px0 = e.clientX; py0 = e.clientY; moved = 0;
    });
    cv.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const dx = e.clientX - px0, dy = e.clientY - py0; moved = Math.max(moved, Math.hypot(dx, dy));
      if (moved > 5) { settling = false; cv.classList.add('drag'); scrollX = sx0 - dx; scrollY = sy0 - dy; clampScroll(); userAt = performance.now(); chasing = false; }
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); cv.classList.remove('drag');
      if (moved <= 5 && e.type === 'pointerup') { const r = cv.getBoundingClientRect(); tap(e.clientX - r.left, e.clientY - r.top); }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? cw : 1, d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) scrollY += e.deltaY * k; else scrollX += d * k;
      settling = false; clampScroll(); userAt = performance.now(); chasing = false;
    }, { passive: false });
    function tap(px, py) {
      if (!lay) return;
      const x = px - offX() + scrollX, y = py + scrollY;
       
      let best = 14, hit = null;
      for (const L of lights) { const d = Math.hypot(L.x - x, L.y - y); if (d < best) { best = d; hit = L; } }
      if (hit) { R.followTrain(hit.id); return; }
       
      for (const X of lay.Xl) {
        const b = X.box;
        if (!shown(xTarget(X))) continue;
        const onLabel = x >= b[0] - 4 && x <= b[2] + 4 && y >= b[1] - 4 && y <= b[3] + 4;
        const onLeg = Math.abs(x - (X.rec.x + 26)) <= 6 && y >= lay.y0 + 20 && y <= X.ly + 4;
        if ((onLabel || onLeg) && byId.has(X.x.id) && X.x.id !== cur.id) { switchTo(X.x.id, X.rec); return; }
      }
       
      let bestS = null, bd = Infinity;
      const recs = lay.St.concat(...lay.Br.map(b => b.recs.filter(r => !r.first)));
      for (const r of recs) {
        if (!shown(recLook(r))) continue;
        const inY = r.sub ? y >= r.y - 12 && y <= Math.max(r.box[3], r.kbox ? r.kbox[3] : 0) + 4 : y >= Math.min(r.box[1], r.kbox ? r.kbox[1] : 1e9) - 4 && y <= r.y + 22;
        const d = Math.abs(r.x - x); if (inY && d < 17 && d < bd) { bd = d; bestS = r; }
      }
      if (bestS) {
        sel = { rec: bestS }; statKey = '';
        setSay(stationWords(bestS.s), true);
        openEki(bestS);
        if (!(st8().follow && !st8().away) && bestS.s.lon != null && bestS.s.lat != null) R.flyTo(bestS.s.lon, bestS.s.lat, 7);    
        return;
      }
      closeEki(); if (sel) { sel = null; statKey = ''; header(); }
    }
    function switchTo(id, rec) {
      const screenX = rec.x + offX() - scrollX, name = rec.s.n;
      let L = byId.get(id); if (!L) return; if (L.part) L = byId.get(L.part) || L;
      const tmp = layout(L, cw);
      const r = tmp.St.find(v => v.s.n === name) || tmp.Br.flatMap(b => b.recs).find(v => v.s.n === name);
      open(L.id, r ? { x: r.x, screenX } : null);
      if (r) { sel = { rec: lay.St.find(v => v.s.n === name) || lay.Br.flatMap(b => b.recs).find(v => v.s.n === name) }; if (sel.rec) setSay(stationWords(sel.rec.s), true); else sel = null; statKey = ''; }
    }

     
    R.on(what => {
      if (!isOpen()) return;
      if (what === 'mode') {
        statKey = '';
        const was = prevYear; yearEvent();
        if (sel && !shown(recLook(sel.rec))) sel = null;
        if (st8().mode === 'year' && was != null && st8().year !== was) sel = null;    
        header();
      }
      if (what === 'play') onPlay();
      if (what === 'follow') { userAt = -1e9; fitFollow(); }
      if (what === 'mode') closeEki();
    });
    if ($('follow') && window.MutationObserver) new MutationObserver(() => { if (isOpen()) fitFollow(); }).observe($('follow'), { attributes: true, attributeFilter: ['class', 'hidden'] });
    addEventListener('resize', () => { if (isOpen()) { placePick(); fitFollow(); } else placePick(); });
     
     
    setInterval(() => {
      if (!isOpen()) return;
      const running = !!(window.railTour && window.railTour.running);
      if (fromTour) { if (running) sawTour = true; else if (sawTour) { fromTour = sawTour = false; root.classList.remove('lm-tour'); } return; }
      if (running) close();
    }, 1000);
     
    addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!pick.hidden) { closePick(); return; }
        if (isOpen() && !st8().follow && !(($('about') || {}).hidden === false)) close();
        return;
      }
      if ((e.key !== 'r' && e.key !== 'R') || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const a = document.activeElement, tag = a && a.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (a && a.isContentEditable)) return;
      if ($('about') && !$('about').hidden) return;
      e.preventDefault();
      if (isOpen()) { close(); return; }
      const f = st8().follow, L = (f && lineForRoute(f.route)) || (last && byId.get(last)) || byId.get('soya') || lines[0];
      open(L.id);
    }, true);

     
    function fromHash() {
      let h = location.hash; try { h = decodeURIComponent(h); } catch (_) {   }
      const m = h.match(/^#rosenzu(?:-([\w-]+))?$/); if (!m) return;
      const id = m[1] && byId.has(m[1]) ? main_(m[1]) : byId.has('soya') ? 'soya' : lines[0].id;
      if (!isOpen() || !cur || cur.id !== id) setTimeout(() => open(id), 0);
    }
    addEventListener('hashchange', fromHash);
    setTimeout(fromHash, 50);

     
    const safe = (f, d) => (...a) => { try { return f(...a); } catch (e) { try { console.error('[diagram]', e); } catch (_) {   } return d; } };
    window.railDiagram = {
       
      open: safe((id, opts) => {
        const ok = open(id == null ? (byId.has('soya') ? 'soya' : lines[0].id) : id);
        if (ok && opts && opts.station && lay) { const r = lay.St.concat(...lay.Br.map(b => b.recs)).find(v => v.s.n === opts.station); if (r) { sel = { rec: r }; statKey = ''; setSay(stationWords(r.s), true); scrollX = r.x - cw / 2; clampScroll(); userAt = performance.now(); chasing = false; requestAnimationFrame(() => openEki(r)); } }
        if (ok) { fromTour = !!(opts && opts.fromTour); sawTour = fromTour && !!(window.railTour && window.railTour.running); root.classList.toggle('lm-tour', fromTour); }
        return ok;
      }, false),
      close,
      get current() { return isOpen() && cur ? cur.id : null; },
      get lines() { return lines.map(L => ({ id: L.id, name: L.name, kind: L.kind, b: L.b, e: L.e, km: L.km, stations: L.nAll, now: L.nCur, loop: L.loop })); },
      lineFor: safe(id => { const L = lineForRoute(id); return L ? L.id : null; }, null),
      lineOfRoute: safe(id => { const L = lineForRoute(String(id)); return L ? L.id : null; }, null),
      lineOfStation: safe(name => { const L = lineForStation(name); return L ? L.id : null; }, null),
      scrollTo(x) { scrollX = x; clampScroll(); userAt = performance.now(); },
      debug() {
        if (!isOpen() || !lay) return null;
        const out = [], boxes = [];
        const push = (r, track) => {
          const lk = recLook(r); if (!shown(lk) || r.first) return;
          const px = r.sub ? F.sub : lk === 'gone' ? F.gone : F.name, top = r.sub ? r.box[1] : r.box[3] - r.cl.length * px * STEPV;
          const box = [r.box[0], top, r.box[2], r.sub ? r.box[1] + r.cl.length * px * STEPV : r.box[3]];
          out.push({ n: r.s.n, x: Math.round(r.x), gone: lk === 'gone', track, box: box.map(v => Math.round(v * 10) / 10), year: lk === 'gone' ? r.s.e : null, kana: r.kana && r.kbox ? r.kana.map(k => k.t).join('') : null, v: Math.round((r.v == null ? 1 : r.v) * 100) / 100 });
          boxes.push({ n: r.s.n, box });
          if (r.kana && r.kbox) boxes.push({ n: 'よみ:' + r.s.n, box: r.kbox });
        };
        for (const r of lay.St) push(r, 0);
        for (const b of lay.Br) for (const r of b.recs) push(r, b.recs[0].track);
        for (const X of lay.Xl) if (shown(xTarget(X))) boxes.push({ n: '枝:' + X.name, box: X.box });
        const overlaps = [];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (hits(boxes[i].box, boxes[j].box)) overlaps.push(boxes[i].n + '×' + boxes[j].n);
        const xs = lay.Xl.filter(X => shown(xTarget(X))).map(X => ({ at: X.rec.s.n, id: X.x.id, name: X.name, gone: xTarget(X) === 'gone', box: X.box.map(v => Math.round(v)) }));
         
        const fade = recsOf(lay).filter(r => r.v > 0 && r.v < 1).map(r => ({ n: r.s.n, v: Math.round(r.v * 100) / 100, to: shown(recLook(r)) ? 1 : 0 }));
        return { line: cur.id, mode: st8().mode, year: st8().year, playing: !!st8().playing, stations: out, branches: xs, fade, yomi: lay.kanaShown, loop: !!cur.loop, ends: lay.St.length ? [lay.St[0].s.n, lay.St[lay.St.length - 1].s.n] : [], lights: lights.map(L => ({ id: L.id, x: Math.round(L.x * 10) / 10 })), width: lay.width, height: lay.height, scroll: Math.round(scrollX), scrollY: Math.round(scrollY), offset: offX(), view: { w: cw, h: ch }, overlaps, say: sayText, meta: meta.textContent, yearText: yrBox.hidden ? '' : yrBox.textContent };
      },
    };
  }
})();
