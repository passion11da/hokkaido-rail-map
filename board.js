

(() => {
  'use strict';
  const R = window.rail, stage = document.getElementById('stage');
  if (!R || !R.timesAt || !stage) return;
  const $ = id => document.getElementById(id);
  const safe = f => (...a) => { try { return f(...a); } catch (e) { try { console.warn('board', e); } catch (_) {   } } };

  const css = document.createElement('style');
  css.textContent = `
#board { left: var(--gutter-l); width: min(330px, calc(100% - 32px)); z-index: 3; }
#board { display: flex; flex-direction: column; }
#board .b-card { position: relative; padding: 12px 12px 10px; overflow: hidden; display: flex; flex-direction: column; min-height: 0; background: var(--sheet); }
:is(#board, .b-in) .b-sign, #board .b-foot { flex: none; }
#board .b-scroll { overflow-y: auto; min-height: 0; overscroll-behavior: contain; scrollbar-width: thin; padding: 2px 2px 10px; outline: none; -webkit-mask-image: linear-gradient(#000 calc(100% - 22px), transparent); mask-image: linear-gradient(#000 calc(100% - 22px), transparent); }
@media (max-height: 520px) { :is(#board, .b-in) .b-sign { padding: 6px 10px 4px; } :is(#board, .b-in) .b-kana { font-size: 20px; } :is(#board, .b-in) .b-name { font-size: 13px; margin: 0 0 3px; } :is(#board, .b-in) .b-band { height: 18px; font-size: 12px; } :is(#board, .b-in) .b-nb { margin-top: 3px; } }
#board .b-x { position: absolute; top: 18px; right: 18px; padding: 7px 10px; font-size: 12px; background: rgba(0, 0, 0, .06); color: #3a3732; }

:is(#board, .b-in) .b-sign { background: #fbfaf5; color: #1d1d1b; border-radius: 6px; padding: 12px 12px 9px; text-align: center; border: 1px solid rgba(0, 0, 0, .12); }
:is(#board, .b-in) .b-kana { font: 700 30px/1.15 var(--body); letter-spacing: .12em; overflow-wrap: anywhere; }
:is(#board, .b-in) .b-name { font: 700 17px/1.3 var(--body); letter-spacing: .3em; margin: 3px 0 7px; overflow-wrap: anywhere; }
:is(#board, .b-in) .b-sign.no-kana .b-kana { display: none; }
:is(#board, .b-in) .b-sign.no-kana .b-name { font-size: 27px; letter-spacing: .06em; }
:is(#board, .b-in) .b-band { position: relative; display: flex; align-items: center; justify-content: center; height: 26px; background: #3aa651; color: #fff; font: 700 15px/1 var(--body); letter-spacing: .03em;
  clip-path: polygon(14px 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 14px 100%, 0 50%); }
:is(#board, .b-in) .b-band.no-l { clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%); }
:is(#board, .b-in) .b-band.no-r { clip-path: polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%); }
:is(#board, .b-in) .b-band.no-l.no-r { clip-path: none; }
:is(#board, .b-in) .b-band i { position: absolute; top: 50%; width: 12px; height: 12px; margin-top: -6px; border-radius: 50%; background: #fff; }
:is(#board, .b-in) .b-band i.l { left: 20px; } :is(#board, .b-in) .b-band i.r { right: 20px; }
:is(#board, .b-in) .b-band.no-l i.l, :is(#board, .b-in) .b-band.no-r i.r { display: none; }
:is(#board, .b-in).is-ghost .b-band { background: #5b8fc0; }
:is(#board, .b-in) .b-nb { display: flex; justify-content: space-between; gap: 10px; margin-top: 6px; }
:is(#board, .b-in) .b-nb > div { min-width: 0; text-align: center; }
:is(#board, .b-in) .b-nb .b-next { margin-left: auto; }
:is(#board, .b-in) .b-nb b { display: block; font: 700 13.5px/1.3 var(--body); }
:is(#board, .b-in) .b-nb small { display: block; font: 500 10.5px/1.3 var(--body); color: #4a4640; }
:is(#board, .b-in) .b-nb div:empty { visibility: hidden; }
#board .b-info { margin: 9px 2px 0; font-size: 12.5px; line-height: 1.65; color: var(--ink); font-variant-numeric: tabular-nums; }
#board .b-yurai { margin-top: 5px; padding-top: 5px; border-top: 1px dashed var(--line); font-size: 12px; }
#board .b-yurai a { color: var(--ink-soft); }
#board .b-view { position: relative; margin-top: 8px; }
#board .b-view canvas { position: static; display: block; width: 100%; height: 88px; border-radius: 6px; cursor: default; touch-action: auto; }
#board .b-view button { position: absolute; right: 6px; bottom: 6px; padding: 6px 10px; font-size: 11.5px; background: rgba(10, 16, 24, .62); color: #fff; }
#board .b-view small { position: absolute; left: 8px; top: 6px; font-size: 11px; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.6); }
#board .b-view[hidden] { display: none; }
#board .b-info:empty { display: none; }
#board .b-jin { margin: 10px 2px 0; padding-top: 8px; border-top: 1px dashed var(--line); font-size: 12.5px; color: var(--ink); } #board .b-jin[hidden] { display: none; } #board .b-jin b { font-weight: 700; } #board .b-jin svg { display: block; width: 100%; height: auto; margin-top: 4px; overflow: visible; } #board .b-jin text { font: 500 11.5px var(--body); fill: var(--ink); font-variant-numeric: tabular-nums; } #board .b-jin small { display: block; font-size: 11.5px; line-height: 1.5; color: var(--ink-soft); }
#board .b-info small { display: block; font-size: 11.5px; color: var(--ink-soft); }
#board .b-era { margin: 9px 2px 4px; font-size: 12px; line-height: 1.5; color: var(--ink-soft); }
#board ol { list-style: none; margin: 0; padding: 0; }
#board li { display: flex; align-items: center; gap: 8px; padding: 8px 6px; border-top: 1.5px solid var(--line); font-variant-numeric: tabular-nums; }
#board li.can { cursor: pointer; border-radius: 8px; }
#board li.can:hover { background: var(--wash); }
#board .b-t { font: 700 17px/1 var(--body); width: 3em; flex: none; }
#board .b-k { flex: none; font: 700 11px/1 var(--body); padding: 4px 7px; border-radius: 999px; background: var(--lamp); color: var(--pressed-ink); }
#board li.g .b-k { background: var(--ghost); color: var(--ghost-ink); }
#board .b-to { flex: 1; min-width: 0; font: 500 14.5px/1.3 var(--body); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#board .b-w { flex: none; font: 500 12.5px/1 var(--body); color: var(--ink-soft); }
#board li.here .b-w, #board li.soon .b-w { color: var(--lamp); font-weight: 700; }
#board .b-none { padding: 12px 6px; font-size: 13px; line-height: 1.7; color: var(--ink-soft); border-top: 1.5px solid var(--line); }
#board .b-noon { display: block; width: 100%; margin: 4px 0 8px; padding: 10px; font-size: 13px; font-weight: 700; color: var(--lamp); }
#board .b-foot { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
#board .b-foot button { padding: 8px 11px; font-size: 12.5px; }
#board .b-foot button.b-ride { background: var(--lamp); color: var(--on-lamp, var(--pressed-ink)); font-weight: 700; flex: 1; }
@media (max-width: 640px) { #board { width: calc(100% - 32px); } #board .b-foot button { min-height: 42px; } #board .b-x { min-height: 36px; padding: 9px 12px; } :is(#board, .b-in) .b-sign { padding: 9px 10px 7px; } :is(#board, .b-in) .b-name { margin: 1px 0 5px; } }
.b-pin { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; border: 3px solid var(--lamp); pointer-events: none; animation: bPin 2.4s ease-in-out infinite; }
.b-pin.g { border-color: var(--ghost); }
@keyframes bPin { 50% { transform: scale(1.25); opacity: .45; } }
@media (prefers-reduced-motion: reduce) { .b-pin { animation: none; } }

.lm-open #board, .lm-open .b-pin { display: none; }
@media (max-width: 640px) { :is(#board, .b-in) .b-kana { font-size: 25px; } :is(#board, .b-in) .b-sign.no-kana .b-name { font-size: 23px; } #board li { padding: 7px 4px; } }
`;
  document.head.appendChild(css);

  const el = document.createElement('div');
  el.className = 'hud'; el.id = 'board'; el.hidden = true;
   
  el.innerHTML = '<div class="card b-card" role="region" aria-label="駅の画面"><div class="b-sign"><div class="b-kana"></div><div class="b-name"></div><div class="b-band"><i class="l"></i><span class="b-roma"></span><i class="r"></i></div><div class="b-nb"><div class="b-prev"></div><div class="b-next"></div></div></div><button class="b-x" aria-label="駅の画面をとじる">とじる</button><div class="b-scroll" tabindex="0"><ol></ol><div class="b-era"></div><div class="b-view" hidden><canvas></canvas><small>ホームからの景色(データからの絵)</small><button>反対側</button></div><div class="b-info"></div><div class="b-jin" hidden></div></div><div class="b-foot"></div></div>';
  stage.appendChild(el);
  const pin = document.createElement('div'); pin.className = 'b-pin'; pin.hidden = true; stage.appendChild(pin);
  const q = s => el.querySelector(s);
  const KIND = { local: '普通', rapid: '快速', express: '特急', shinkansen: '新幹線', subway: '地下鉄', tram: '市電' };
  const KIND_ORDER = ['shinkansen', 'express', 'rapid', 'local', 'ghost', 'subway', 'tram'];
   
  const LINE_JA = { 函館線: '函館本線', 宗谷線: '宗谷本線', 室蘭線: '室蘭本線', 根室線: '根室本線', 留萌線: '留萌本線', 日高線: '日高本線', 南北線: '札幌市営地下鉄 南北線', 東西線: '札幌市営地下鉄 東西線', 東豊線: '札幌市営地下鉄 東豊線', '1条線': '札幌市電', 山鼻線: '札幌市電', 山鼻西線: '札幌市電', 都心線: '札幌市電', 本線: '函館市電', 大森線: '函館市電', '宝来・谷地頭線': '函館市電', 湯の川線: '函館市電', 海峡線: '海峡線', ふるさと銀河線: 'ふるさと銀河線' };
  const lineJa = n => LINE_JA[n] || n || '';
  const kindOf = t => KIND[t.kind] || (/特急/.test(t.name) ? '特急' : /急行/.test(t.name) ? '急行' : /快速/.test(t.name) ? '快速' : /市電|軌道/.test(t.name) ? '市電' : '普通');
  const hhmm = s => { const m = Math.floor(s / 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const waitText = t => t.here ? '停車中' : t.wait < 60 ? 'まもなく' : (m => m < 60 ? `あと ${m}分` : `あと ${Math.floor(m / 60)}時間${m % 60 ? m % 60 + '分' : ''}`)(Math.round(t.wait / 60));    
  const yomi = n => { const Y = window.RAIL_YOMI; const v = Y && (Y[n] || (Y.names && Y.names[n])); return typeof v === 'string' ? v : ''; };

  

  const KANA = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho', ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo', ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n', が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo', ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゔ: 'vu' };
  const YOON = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
  function romaPart(h) {
    h = h.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/ー/g, '');
    const syl = [];
    for (let i = 0; i < h.length; i++) {
      const c = h[i], n = h[i + 1];
      if (c === 'っ') { syl.push('*'); continue; }
      let r = KANA[c]; if (r == null) continue;
      if (n && YOON[n]) { r = (r === 'shi' ? 'sh' : r === 'chi' ? 'ch' : r === 'ji' ? 'j' : r.slice(0, -1) + 'y') + YOON[n]; i++; }
      syl.push(r);
    }
    let out = '';
    for (let i = 0; i < syl.length; i++) {
      let r = syl[i];
      if (r === '*') { const nx = syl[i + 1] || ''; out += nx.startsWith('ch') ? 't' : nx[0] || ''; continue; }
      if (out.endsWith('n') && syl[i - 1] === 'n' && /^[bmp]/.test(r)) out = out.slice(0, -1) + 'm';    
      const last = out[out.length - 1];
      if ((r === 'u' && (last === 'o' || last === 'u')) || (r === 'o' && last === 'o')) continue;    
      out += r;
    }
    return out;
  }
  const cap = w => w ? w[0].toUpperCase() + w.slice(1) : w;
  const ROMA_FIX = { 新函館北斗: 'Shin-Hakodate-Hokuto', 新千歳空港: 'New Chitose Airport' };    
  function roma(kana, name) {
    if (ROMA_FIX[name]) return ROMA_FIX[name];
    const m = /^(新|東|西|南|北)(.{2,})$/.exec(name || ''), pre = { 新: 'しん', 東: 'ひがし', 西: 'にし', 南: 'みなみ', 北: 'きた' };
    if (m && kana.startsWith(pre[m[1]]) && kana.length > pre[m[1]].length + 1) return cap(romaPart(pre[m[1]])) + '-' + cap(romaPart(kana.slice(pre[m[1]].length)));
    return cap(romaPart(kana));
  }

  let cur = null, hiddenByFollow = false;

  function place() {
    const c = $('clock'), low = innerHeight < 520 || (!!c && innerWidth > 740 && innerHeight - c.getBoundingClientRect().bottom - (($('notice') || {}).offsetHeight || 40) < 284), top = low ? 10 : c ? c.getBoundingClientRect().bottom + 10 : 14;    
    el.style.left = low && c ? Math.round(c.getBoundingClientRect().right + 12) + 'px' : '';
    el.style.top = top + 'px';
    const room = innerHeight - top - (($('notice') || {}).offsetHeight || 40) - 14;    
    el.style.maxHeight = Math.max(low ? 200 : 260, room) + 'px';
    el.dataset.rows = String(room > 560 ? 5 : 3);
  }

   
  const hako = () => jitsu() === '函館市企業局';    
  const jitsu = () => { const l = cur.facts && cur.facts.lines || []; return !l.length ? '' : l.every(x => x === '函館市電') ? '函館市企業局' : l.every(x => /^(南北線|東西線|東豊線)$/.test(x)) ? '札幌市交通局' : ''; };
  function render() {
    if (!cur) return;
    const st = R.state, following = !!st.follow && !st.away;    
    if (following !== hiddenByFollow) { hiddenByFollow = following; el.hidden = following; pin.hidden = following; if (!following) place(); }
    if (following) return;
    const maxRows = Number(el.dataset.rows) || 5; let rows = R.timesAt(cur.name, maxRows);
    

    if (rows.length && rows.every(t => /^(市電|地下鉄)$/.test(kindOf(t)))) {
      const G = new Map(); for (const t of R.timesAt(cur.name, 200)) { if (t.arrive) continue; const k = t.kind + '|' + t.to; let g = G.get(k); if (!g) G.set(k, g = { t, w: [] }); if (t.wait <= 5400) g.w.push(t.wait); }
      rows = [...G.values()].slice(0, maxRows).map(g => Object.assign({}, g.t, { city: g.w.length > 1 ? `およそ ${Math.max(1, Math.round((g.w[g.w.length - 1] - g.w[0]) / (g.w.length - 1) / 60))}分おき` : 'いまは少ない時間です' }));
    }
    const ol = q('ol'), rk = rows.map(t => t.city ? t.to + t.city : t.id + waitText(t)).join('|') || 'none';
    const same = ol.dataset.k === rk; ol.dataset.k = rk; if (!same) ol.textContent = '';
    if (!same) for (const t of rows) {
      const li = document.createElement('li');
      if (t.ghost) li.classList.add('g'); if (t.here) li.classList.add('here'); else if (t.wait < 60 && !t.city) li.classList.add('soon');
      const add = (c, s) => { const e = document.createElement('span'); e.className = c; e.textContent = s; li.appendChild(e); };
      if (!t.city) add('b-t', hhmm(t.sec)); add('b-k', kindOf(t));
      add('b-to', t.arrive ? `${t.from} から着` : `${t.to} 行き`);
      add('b-w', t.city || waitText(t));
       
      if (!t.arrive) { li.classList.add('can'); li.title = 'この列車に乗って、車窓を見る'; li.onclick = safe(() => ride(t)); }
      ol.appendChild(li);
    }
    if (!same && !rows.length) { const d = document.createElement('div'); d.className = 'b-none'; d.textContent = 'この表示では、この駅に来る列車はありません'; ol.appendChild(d); }
     
     
    if (!cur.facts && R.stationFacts) cur.facts = R.stationFacts(cur.name, cur.ghost);
    const F = cur.facts, info = q('.b-info'), S = window.RailScenery;
    const A = S && S.around && cur.nb && cur.nb.route && cur.nb.kind !== 'subway' ? S.around({ id: cur.nb.route, kind: cur.nb.kind }, cur.nb.km) : null;
    const lw = A && R.landWords ? R.landWords(A.land, 3) : [];
    const txt = [];
    if (F) {
       
      const names = [...new Set((F.lines || [F.line]).map(lineJa).filter(Boolean))];
      const SUB = '札幌市営地下鉄 ', subs = names.filter(x => x.startsWith(SUB)), others = names.filter(x => !x.startsWith(SUB));
      const ln = others.concat(subs.length ? [SUB + subs.map(x => x.slice(SUB.length)).join('・')] : []).join('・');
      const stop = F.kinds && F.kinds.length === 1 && F.kinds[0] === 'tram' ? '停留場' : '駅';
       
      const TW = window.RAIL_TOWNS, town = TW && TW.stations[cur.name + (cur.ghost ? '|g' : '|n')], lost = town && TW.lost.some(x => x.town === town);
      const still = cur.ghost && R.stations && R.stations.some(x => x.name === cur.name && !x.ghost);    
      txt.push(cur.ghost && still ? `いまもある駅です。2005年ごろは、ここから${ln || 'ほかの線'}も出ていました。` : cur.ghost ? `2005年ごろにあって、いまはない駅です${ln ? `(${ln})` : ''}。` : ln ? `${town ? town + 'にある、' : ''}${ln}の${stop}です。` : '');
      if (cur.ghost && town && !still) txt.push(lost ? `${town}には、いま鉄道の駅が1つもありません。` : `${town}には、いまも別の駅があります。`);
      if (F.n) {
        const parts = KIND_ORDER.filter(k => F.byKind[k]).map(k => `${KIND[k] || '普通'} ${F.byKind[k]}`);
        txt.push(cur.ghost ? `${still ? 'なくなった区間の列車は' : 'ありし日は'}、1日におよそ ${F.n} 本${still ? 'でした' : 'の列車が止まりました'}(推定)。`
          : jitsu() ? `${hako() ? '' : '平日の'}公開されている時刻をもとに走らせていて、1日におよそ ${F.n} 本が止まります。`
          : `推定のダイヤで、1日におよそ ${F.n} 本が止まります${parts.length > 1 ? `(${parts.join('・')})` : ''}。`);    
      }
      const r0 = window.RAIL_EKI_2011 && RAIL_EKI_2011[cur.name], r1 = window.RAIL_EKI_RIDERS && RAIL_EKI_RIDERS[cur.name], num = n => n.toLocaleString('en-US');
      if (r1 && !cur.ghost) txt.push(`1日に乗り降りする人は、${r0 ? `2011年度がおよそ${num(r0)}人、` : ''}2024年度がおよそ${num(r1)}人です。`);
      jinko(town);
      if (F.gone.length) txt.push(`2005年ごろは、ここから${F.gone.map(lineJa).join('・')}も出ていました。いまはありません。`);
    }
    if (lw.length) txt.push(`線路ぞいのまわりは、${lw.join('、')}${A.sea ? '。海のそばです' : ''}。`);
    const Y = window.RAIL_YURAI && window.RAIL_YURAI[cur.name];
    const key = txt.join('') + (Y ? '|' + Y.text : '');
    if (info.dataset.k !== key) {
      info.dataset.k = key; info.textContent = txt.join('');
      if (Y) {    
        const d = document.createElement('div'); d.className = 'b-yurai';
        const b = document.createElement('b'); b.textContent = '駅名の由来 '; const a = document.createElement('a');
        a.href = Y.src; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '出典';
        d.append(b, Y.text + ' ', a); info.appendChild(d);
      }
    }
     
    const V = q('.b-view'), cv = V.querySelector('canvas');
    if (R.sceneAt && cur.nb && cur.nb.route && cur.nb.kind !== 'subway') {
      if (cur.side == null) cur.side = R.bestSide ? R.bestSide(cur.nb.route) : 0;
      const w = cv.clientWidth || 300, h = cv.clientHeight || 96, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      V.hidden = !R.sceneAt(cur.nb.route, cur.nb.km, g, w, h, cur.side, null);
    } else V.hidden = true;
    noon(rows);
    const allGhost = rows.length ? rows.every(t => t.ghost) : cur.ghost;
    q('.b-era').textContent = allGhost ? 'ありし日のダイヤ(推定)。いまは列車は来ません。行き先は、なくなった区間の端までです'
      : jitsu() ? `${jitsu()}が公開している${hako() ? '' : '平日の'}時刻で走らせています。時刻の案内ではないので、間隔だけを出します` : '推定のダイヤです。実際の時刻とは違います';
  }

   
  function jinko(town) {
    const box = q('.b-jin'), J = window.RAIL_JINKO, v = J && town && J.t[town]; if (box.dataset.k === (town || '')) return; box.dataset.k = town || ''; box.hidden = !v; if (!v) return;
    const W = 300, X = y => 12 + (y - 1975) / 50 * (W - 24), m = Math.max(...v), Y = n => 74 - n / m * 52, P = J.y.map((y, i) => [X(y), Y(v[i])]), num = n => n.toLocaleString('en-US'), at = i => `${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)}`, last = v.length - 1, i05 = J.y.indexOf(2005);
    const lab = i => { const e = i === 0 ? 'start' : i === last ? 'end' : 'middle'; return `<text x="${i === 0 ? 0 : i === last ? W : P[i][0]}" y="${P[i][1] - 7}" text-anchor="${e}">${num(v[i])}</text>`; };
    box.innerHTML = `<b></b><svg viewBox="0 0 ${W} 92" role="img"><path d="M${P.map((_, i) => at(i)).join('L')}L${P[last][0]} 74L${P[0][0]} 74Z" fill="currentColor" opacity=".12"/><path d="M${at(0)}L${at(1)}" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/><path d="M${P.slice(1).map((_, i) => at(i + 1)).join('L')}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"/>${P.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="currentColor"/>`).join('')}${[0, i05, last].map(lab).join('')}<path d="M0 74H${W}" stroke="currentColor" opacity=".35"/>${[0, i05, last].map(i => `<text x="${i === 0 ? 0 : i === last ? W : P[i][0]}" y="88" text-anchor="${i === 0 ? 'start' : i === last ? 'end' : 'middle'}">${J.y[i]}年</text>`).join('')}</svg><small>国勢調査の1975年と、1995年からの5年ごと。いまの${/市$/.test(town) ? '市' : /町$/.test(town) ? '町' : '村'}の範囲で数えています</small>`;
    box.firstChild.textContent = `${town}に住む人の数`; box.querySelector('svg').setAttribute('aria-label', `${town}の人口。` + J.y.map((y, i) => `${y}年 ${num(v[i])}人`).join('、'));
  }

  const nextRide = () => R.timesAt(cur.name, 12).find(x => !x.arrive);
   
  function noon(rows) {
    const old = q('.b-noon'), far = !(rows.length && rows[0].city) && (!rows.length || rows[0].wait > 5400), t = far && R.timesAt(cur.name, 60).filter(x => !x.arrive && x.sec > 9.5 * 3600 && x.sec < 16 * 3600).sort((a, b) => Math.abs(a.sec - 13 * 3600) - Math.abs(b.sec - 13 * 3600))[0];
    if (!t) { if (old) old.remove(); }
    else { const b = old || document.createElement('button'), at = hhmm(t.sec - 540); b.className = 'b-noon'; b.textContent = `時計を${at}にして、日中の列車を見る`; b.onclick = safe(() => R.setTime(at)); if (!old) q('ol').after(b); }
    const rb = q('.b-ride'), n = nextRide(), city = rows.length && rows[0].city; if (rb) { const s = n && !city ? `${hhmm(n.sec)}の列車に乗る` : 'この駅から列車に乗る'; if (rb.textContent !== s) rb.textContent = s; }
  }

  function movePin() {
    if (R.pinLabel) R.pinLabel(cur && !pin.hidden ? cur.name : '');
    if (cur && !pin.hidden) { const p = R.toScreen(cur.lon, cur.lat); pin.style.left = p[0] + 'px'; pin.style.top = p[1] + 'px'; }
    if (cur) requestAnimationFrame(movePin);
  }

  q('.b-x').onclick = safe(close);
  q('.b-view button').onclick = safe(() => { if (cur) { cur.side = cur.side ? 0 : 1; render(); } });
   
  const SIGN = '<div class="b-kana"></div><div class="b-name"></div><div class="b-band"><i class="l"></i><span class="b-roma"></span><i class="r"></i></div><div class="b-nb"><div class="b-prev"></div><div class="b-next"></div></div>';
  function fillSign(box, name, ghost, given) {
    const z = c => box.querySelector(c), kana = yomi(name), nb = given || R.neighbors(name, ghost) || { prev: '', next: '' };
    box.classList.toggle('no-kana', !kana);
    z('.b-kana').textContent = kana; z('.b-name').textContent = name; z('.b-roma').textContent = kana ? roma(kana, name) : '';
    const side = (cls, n) => { const d = z(cls); d.textContent = ''; if (!n) return; const k = yomi(n), b = document.createElement('b'), sm = document.createElement('small'); b.textContent = k || n; sm.textContent = k ? roma(k, n) : ''; d.append(b, sm); d.title = n; };
    side('.b-prev', nb.prev); side('.b-next', nb.next);
    z('.b-band').classList.toggle('no-l', !nb.prev); z('.b-band').classList.toggle('no-r', !nb.next);
    return nb;
  }
   
  function fitSign() {
    const x = q('.b-x').getBoundingClientRect(), S = q('.b-sign').getBoundingClientRect(); if (!x.width) return;
    for (const c of ['.b-kana', '.b-name']) {
      const d = q(c); d.style.fontSize = d.style.letterSpacing = d.style.paddingInline = d.style.whiteSpace = ''; const b = d.getBoundingClientRect(); if (!b.height || b.top > x.bottom || !d.textContent) continue;
      const room = S.width - 2 * (S.right - x.left + 8), g = document.createRange(); g.selectNodeContents(d); d.style.whiteSpace = 'nowrap';
      let w = g.getBoundingClientRect().width; if (w > room) { d.style.letterSpacing = '.02em'; w = g.getBoundingClientRect().width; }
      if (w > room) { const f = Math.floor(parseFloat(getComputedStyle(d).fontSize) * room / w * 10) / 10; d.style.fontSize = Math.max(15, f) + 'px'; if (f < 15) { d.style.whiteSpace = ''; d.style.paddingInline = (S.width - room) / 2 + 'px'; } }    
    }
  }
  function open(name, opt) {
    opt = opt || {};
    const all = R.stations.filter(s => s.name === name); if (!all.length) return false;
    const s = (opt.ghost == null ? null : all.find(x => !!x.ghost === !!opt.ghost)) || all.find(x => !x.ghost) || all[0];
    if (s.ghost && R.state.mode === 'now') R.setMode('overlay');    
    const was = cur; cur = { name: s.name, lon: s.lon, lat: s.lat, ghost: !!s.ghost, facts: null, side: null };
    el.classList.toggle('is-ghost', cur.ghost); pin.classList.toggle('g', cur.ghost);
    cur.nb = fillSign(q('.b-sign'), s.name, cur.ghost);
    const foot = q('.b-foot'); foot.textContent = '';
    const btn = (label, act, cls) => { const b = document.createElement('button'); b.textContent = label; if (cls) b.className = cls; b.onclick = safe(act); foot.appendChild(b); };
    const D = window.railDiagram, lid = D && D.lineOfStation ? D.lineOfStation(s.name) : null;
    btn('この駅から列車に乗る', () => { const n = nextRide(); if (n) ride(n); }, 'b-ride');
    if (lid) btn('この駅の路線図', () => D.open(lid, { station: s.name }));
    if (opt.fly !== false || !was) R.flyTo(s.lon, s.lat, 7);
    hiddenByFollow = false; el.hidden = false; pin.hidden = false; q('.b-scroll').scrollTop = 0; fitSign(); place(); render(); requestAnimationFrame(safe(() => { if (cur) place(); }));
    if (!was) requestAnimationFrame(movePin);
    try { history.replaceState(null, '', location.pathname + location.search + '#eki=' + encodeURIComponent(s.name)); } catch (_) {   }
    return true;
  }
  function close() {
    cur = null; el.hidden = true; pin.hidden = true; if (R.pinLabel) R.pinLabel('');
    try { if (/^#eki=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); } catch (_) {   }
  }

  setInterval(safe(render), 1000);
  R.on(safe(what => { if (cur && (what === 'time' || what === 'follow')) render(); }));
  addEventListener('resize', safe(() => { if (cur) { place(); render(); } }));
  if (window.ResizeObserver && $('clock')) new ResizeObserver(safe(() => { if (cur) place(); })).observe($('clock'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur && !(R.state.follow && !R.state.away)) close(); });

  function ride(t) {
    if (R.rideFrom) R.rideFrom(t.id, t.sec); else R.followTrain(t.id);
  }
  window.railBoard = { sign: safe((name, ghost, nb) => { const d = document.createElement('div'); d.className = 'b-sign'; d.innerHTML = SIGN; fillSign(d, name, !!ghost, nb); return d; }), open: safe(open), close: safe(close), get current() { return cur ? cur.name : null; } };
   
  window.railSign = name => { const k = yomi(name); return { kana: k, roma: k ? roma(k, name) : '' }; };

   
  const fromHash = safe(() => {
    let h = location.hash.replace(/^#/, ''); try { h = decodeURIComponent(h); } catch (_) {   }
    const m = /(?:^|&)eki=([^&]+)/.exec(h); if (m) open(m[1]);
  });
  setTimeout(fromHash, 400);
  addEventListener('hashchange', fromHash);
})();
