

(() => {
  'use strict';
  const $ = id => document.getElementById(id), P = window.RailSceneryParts, S = window.RailScenery; if (!$('aheadBtn') || !P || !S || !P.sotoView) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), A = $('aheadPane'), D = $('dataPane'), V = P.sotoView;
  let open = '', key = '', list = null, shown = '', labels = true, snowOff = false;

  const show = w => {
    open = open === w ? '' : w; A.hidden = open !== 'ahead'; D.hidden = open !== 'data'; key = ''; shown = '';
    $('aheadBtn').setAttribute('aria-pressed', open === 'ahead'); $('dataBtn').setAttribute('aria-pressed', open === 'data'); $('follow').classList.toggle('pane', !!open);
    V.data = open === 'data' && labels; if (open !== 'data') era('now'); tick();
  };
  $('aheadBtn').onclick = () => show('ahead'); $('dataBtn').onclick = () => show('data');
  const NOTE = {
    now: '国のデータで、この窓の先、線路から50m〜5kmにある土地です。',
    76: '1976年度の土地利用データで、同じ窓を描き直しています。道は、当時のデータがないので描いていません。線路と地形、木の種類は、いまのデータです。',
    50: '窓の景色は、いまのままです。国の推計で、この先の沿線に住む人の数を見られます。いまの傾向が続いた場合の数で、町の将来を決めるものではありません。',
  };
  function era(e) { V.era = e; for (const b of D.querySelectorAll('[data-era]')) b.setAttribute('aria-pressed', b.dataset.era === e); note(); }
  function note() { $('popBox').hidden = V.era !== '50'; $('kisetsuSeg').hidden = V.era === '50'; gk = ''; $('dataNote').textContent = (snowOff && rail.season === 'natsu' ? '雪で土地が見えないので、夏の窓にしました。' : '') + NOTE[V.era]; kisetsu(); }
  for (const b of D.querySelectorAll('[data-era]')) b.onclick = () => { if (b.dataset.era !== 'now' && !rail.season && (rail.sceneMonth === 12 || rail.sceneMonth <= 3)) { snowOff = true; rail.setSeason('natsu'); } era(b.dataset.era); };
   
  const kisetsu = () => { for (const b of D.querySelectorAll('[data-kisetsu]')) b.setAttribute('aria-pressed', b.dataset.kisetsu === (rail.season || '')); };
  for (const b of D.querySelectorAll('[data-kisetsu]')) b.onclick = () => { rail.setSeason(b.dataset.kisetsu); note(); };
  $('labelBtn').onclick = () => { labels = !labels; V.data = labels; $('labelBtn').setAttribute('aria-pressed', labels); };

  const pct = v => Math.round(v * 100), WIN = ['左', '右'];
  function side(o) {    
    const n = { w: '森', f: '畑', p: '田', b: 'まち', g: '草地' }, l = Object.keys(n).map(k => [n[k], o.land[k] || 0]).filter(x => x[1] >= .08).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => `${x[0]}${pct(x[1])}%`);
    return (o.sea >= 1 ? [`海が見える ${Math.round(o.sea)}km`] : []).concat(l).join('・');
  }
  function ahead(R) {
    const t = R.t, k = t.id; if (key !== k) { key = k; list = null; }
    if (!list) { list = S.ahead(t, km => rail.lonLat(t.r.id, km)); if (!list) { A.innerHTML = '<p>読みこんでいます</p>'; return; } }
    const it = list.map(e => [e, rail.secTo(e.d)]).filter(x => x[1] > 20).slice(0, 12), C = S.compare(t), tl = t.r.runs[t.dir].tl, nx = tl[t.k + 1], rd = nx && window.RAIL_EKI_RIDERS && window.RAIL_EKI_RIDERS[nx.name];
    const h = (C ? `<p class="cmp"><i>全線のくらべ(線路から300mまで)</i><span>左の窓 <b>${side(C[0])}</b></span><span>右の窓 <b>${side(C[1])}</b></span></p>` : '')
      + (rd && !t.r.ghost ? `<p>次の${esc(nx.name)}駅は、1日におよそ${rd.toLocaleString('en-US')}人が乗り降りします(2024年度)</p>` : '')
      + (it.length ? '<ol>' + it.map(([e, s]) => `<li><button data-d="${e.d}" data-w="${e.win}"><span class="m">${s < 60 ? 'まもなく' : `約${Math.round(s / 60)}分後`}</span><span class="n"><b>${esc(e.name)}</b>${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</span><span class="w">${e.win < 0 ? '' : WIN[e.win] + 'の窓'}</span></button></li>`).join('') + '</ol>' : '<p>この先、終点までに知らせる見どころはありません</p>');
    if (h !== shown) { shown = h; const y = A.scrollTop, f = document.activeElement && A.contains(document.activeElement) ? document.activeElement.dataset.d : null; A.innerHTML = h; A.scrollTop = y; if (f) { const b = A.querySelector(`[data-d="${f}"]`); if (b) b.focus({ preventScroll: true }); } }
  }
  A.addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (!b) return; const s = rail.secTo(+b.dataset.d); rail.leap(Math.max(.1, s - 12), +b.dataset.w); A.scrollTop = 0; tick(); });
  function data(R) {
    let s = '';
    if (V.era === '50') {    
      const w = near(R); if (w) { const av = j => w.v.reduce((n, q) => n + q[j], 0) / w.v.length, f = n => n < 1 ? '1人未満' : `${Math.round(n).toLocaleString('en-US')}\u2060人`; s = `この前後${Math.round(w.half)}kmの線路ぎわに住む人(500m四方の平均):2020年 ${f(av(1))}、2050年の推計 ${f(av(2))}`; }
    } else { const p = S.people(R.t, R.win); if (p) s = p[0] ? `${WIN[R.win]}の窓の線路ぎわ、500m四方に住む人:${p[0].toLocaleString('en-US')}人(2020年)` : `${WIN[R.win]}の窓の線路ぎわ、500m四方には、人が住んでいません(2020年)`; }
    const el = $('dataPop'); if (el.textContent !== s) el.textContent = s;
  }
   
  let gk = '';
  function near(R) {
    const a = S.peopleLine(R.t); if (!a) return null;
    const L = R.t.r.len, total = a[a.length - 1][0] || L, d = R.t.d * total / L, half = Math.min(20, total / 2), c0 = Math.max(half, Math.min(total - half, d)), lo = c0 - half, hi = c0 + half;
    return { L, total, d, half, lo, hi, v: a.filter(q => q[0] >= lo - .5 && q[0] <= hi + .5) };
  }
  function graph(R) {
    const N = near(R); if (!N) return;
    const t = R.t, cv = $('popLine'), w = cv.clientWidth, h = cv.clientHeight, { L, total, d, lo, hi, v } = N, k = `${t.id}|${d.toFixed(1)}|${w}|${getComputedStyle(cv).color}`;
    if (!w || k === gk) return; gk = k;
    const dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, h);
    const st = getComputedStyle(cv), ink = st.color, T = 16, B = h - 18, back = t.dir === 1, X = km => { const u = (km - lo) / (hi - lo); return (back ? 1 - u : u) * w; }, m = Math.max(20, ...v.map(q => Math.max(q[1], q[2]))), Y = n => B - n / m * (B - T);
    const path = j => { g.beginPath(); v.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[j]))); };
    path(1); g.lineTo(X(v[v.length - 1][0]), B); g.lineTo(X(v[0][0]), B); g.closePath(); g.fillStyle = ink; g.globalAlpha = .26; g.fill(); g.globalAlpha = 1;
    path(2); g.strokeStyle = '#e8963a'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
    g.font = '11px ' + st.fontFamily; g.fillStyle = ink; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(`${Math.round(m).toLocaleString('en-US')}人`, 0, 7);
    g.globalAlpha = .4; g.fillRect(0, B, w, 1); g.globalAlpha = 1; g.fillStyle = ink; { const x = X(d); g.fillRect(x - .5, T - 2, 1, B - T + 2); g.beginPath(); g.moveTo(x - 5, T - 8); g.lineTo(x + 5, T - 8); g.lineTo(x, T - 1); g.fill(); }
    const names = t.r.stops.map(q => [X(q.d * total / L), q.name]).filter(q => q[0] >= 0 && q[0] <= w).sort((p, q) => p[0] - q[0]); let end = -9;    
    for (const [x, n] of names) { const z = g.measureText(n).width, x0 = Math.max(0, Math.min(w - z, x - z / 2)); if (x0 < end + 10) continue; g.fillText(n, x0, h - 7); g.fillRect(x, B - 3, 1, 5); end = x0 + z; }
  }
  function tick() { const R = rail.riding(); if (!open || !R) return; if (R.t.r.kind === 'subway') { show(open); return; } if (open === 'ahead') ahead(R); else { data(R); if (V.era === '50') graph(R); } }
  setInterval(() => {
    const R = rail.riding(), sub = !R || R.t.r.kind === 'subway'; $('aheadBtn').hidden = $('dataBtn').hidden = sub; if (sub && R && open) show(open);
    if (!R && open) show(open); tick();
  }, 500);
  era('now');
})();
