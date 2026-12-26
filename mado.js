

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
    50: '国の推計で人が減るところほど、家を少なく描いています。どの家がなくなるかは想像です。土地は、いまのデータのままです。',
  };
  function era(e) { V.era = e; for (const b of D.querySelectorAll('[data-era]')) b.setAttribute('aria-pressed', b.dataset.era === e); note(); }
  function note() { $('dataNote').textContent = (snowOff && rail.season === 'natsu' ? '雪で土地が見えないので、夏の窓にしました。' : '') + NOTE[V.era]; kisetsu(); }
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
    const p = S.people(R.t, R.win), el = $('dataPop'), s = p ? !p[0] && !p[1] ? `${WIN[R.win]}の窓の線路ぎわ、500m四方には、2020年も人が住んでいません` : `${WIN[R.win]}の窓の線路ぎわ、500m四方に住む人:2020年 ${p[0].toLocaleString('en-US')}人 → 2050年 ${p[1].toLocaleString('en-US')}人(推計)` : ''; if (el.textContent !== s) el.textContent = s;
  }
  function tick() { const R = rail.riding(); if (!open || !R) return; if (R.t.r.kind === 'subway') { show(open); return; } if (open === 'ahead') ahead(R); else data(R); }
  setInterval(() => {
    const R = rail.riding(), sub = !R || R.t.r.kind === 'subway'; $('aheadBtn').hidden = $('dataBtn').hidden = sub; if (sub && R && open) show(open);
    if (!R && open) show(open); tick();
  }, 500);
  era('now');
})();
