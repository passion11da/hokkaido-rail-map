

(() => {
  'use strict';
  try { main(); } catch (e) { try { console.error('[tour]', e); } catch (_) {   } }

  function main() {
    const R = window.rail, bar = document.getElementById('tourBar');
    if (!R || !bar) return;
    const $ = id => document.getElementById(id);
    const safe = fn => function () { try { return fn.apply(this, arguments); } catch (e) { try { console.error('[tour]', e); } catch (_) {   } } };
    const D = () => window.railDiagram || null;    

     
    const SEC = {
      look: 10,           
      preJump: 1.8,       
      rideSmall: 3,       
      rideBig: 28,        
      rideWinAt: 14,      
      wide: 3,            
      holdAfterPlay: 3,   
      afterBack: 4,       
      diagramHold: 4,     
      era2005: 6,         
      ghostRide: 30,      
      hint: 7,            
      nextCaption: 4,     
    };
    const CAP_MAX_MS = 7000;                          
    const MS_PER_YEAR = { scene: 360, tour: 300, diagram: 260 };
    const IDLE_MS = 5 * 60 * 1000;
    const FADE_MS = 900;
    const NIGHT = [30 * 60, 5 * 3600 + 30 * 60];    
    const NIGHT_TIME = '18:40';
    const RIDE_TIMES = ['10:10', '13:30', '16:00', '07:30'];
    const NOW_PICKS = ['muroran-west', 'senmo', 'hanasaki', 'furano', 'soya-north', 'ltd-kushiro', 'hakodate-south', 'nemuro-kushiro'];
    const GHOST_ID = () => 'g-rumoi';
    const DIAGRAM_LINE = 'soya';
    const DIAGRAM_WORDS = '駅を押すと、地図がその駅へ。枝の名前を押すと、その線へ';

    const api = window.railTour = { scale: 1, idleMs: IDLE_MS, log: [] };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

     
    const css = document.createElement('style');
    css.textContent = `
#tourBar { left: 50%; transform: translateX(-50%); bottom: calc(var(--notice-h, 40px) + 14px); display: flex; flex-direction: column; align-items: center; gap: 2px; width: max-content; max-width: calc(100vw - 24px); z-index: 1; }
html.lm-open #stage > #tourBar { display: flex !important; }
#tourBar .tour-cap { pointer-events: none; box-sizing: border-box; max-width: min(760px, calc(100vw - 28px)); padding: 4px 12px 6px; text-align: center; font: 700 16px/1.6 var(--body); color: var(--ink); opacity: 0; transform: translateY(6px); transition: opacity .8s ease, transform 1s ease; }
#tourBar .tour-cap.on { opacity: 1; transform: none; }

#tourBar .tour-cap { background: var(--panel); border-radius: 14px; box-shadow: var(--shadow-card); padding: 8px 18px 9px; margin-bottom: 6px; }
#tourBar .tour-cap:empty { display: none; }
#tourBar .tour-next { display: flex; gap: 8px; margin-bottom: 8px; animation: rise var(--t) ease-out; }
#tourBar .tour-next button { font: 700 14px/1.2 var(--body); padding: 12px 16px; background: var(--sheet); color: var(--ink); box-shadow: var(--shadow-card); white-space: nowrap; }
#tourBar .tour-next button:first-child, #tourBar .tour-next .asa { background: var(--lamp); color: var(--on-lamp, #fff); }
#tourBar .tour-next button[hidden] { display: none; }
#tourBar .tour-next .asa { order: -1; }
@media (max-width: 440px) { #tourBar .tour-next button { font-size: 13px; padding: 12px 11px; } }
#tourBar .tour-cap span { display: inline-block; }
#tourBar .tour-row { display: flex; align-items: center; gap: 0; padding: 4px 6px; flex-wrap: nowrap; }
#tourBar .tour-row button { font: 500 13.5px/1 var(--body); padding: 10px 13px; white-space: nowrap; background: transparent; }
#tourBar .tour-row button[aria-pressed="true"] { background: var(--pressed); color: var(--pressed-ink); font-weight: 700; }
#tourBar .tour-row .dot { display: inline-block; width: 5px; height: 5px; margin: 0 8px 1px 0; border-radius: 50%; vertical-align: middle; background: currentColor; opacity: .45; transition: opacity .8s, filter .8s; }
#tourBar .tour-row button[aria-pressed="true"] .dot { background: currentColor; opacity: 1; animation: tourLamp 3.2s ease-in-out infinite; }
@keyframes tourLamp { 50% { opacity: .5; } }
@media (max-width: 440px) {
  #tourBar .tour-row { padding: 3px 3px; }
  #tourBar .tour-row button { font-size: 12.5px; padding: 10px 9px; }
  #tourBar .tour-row .dot { margin-right: 6px; }
  #tourBar .tour-cap { font-size: 14.5px; }
}
@media (max-width: 350px) { #tourBar .tour-row button { padding: 9px 6px; } #tourBar .tour-row .dot { margin-right: 4px; } }
@media (prefers-reduced-motion: reduce) { #tourBar .tour-cap, #tourBar .tour-row .dot, #tourBar .tour-row button { transition: none; animation: none !important; } #tourBar .tour-cap { transform: none; filter: none; } }
`;
    document.head.appendChild(css);
    bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '見どころ');
    bar.innerHTML = '<div class="tour-cap" aria-live="polite" hidden></div><div class="tour-next" hidden></div><div class="tour-row card"></div>';
    const cap = bar.firstChild, row = bar.lastChild, next = bar.querySelector('.tour-next');
    

    for (const [label, act] of [['なくなった線の列車に乗る', () => scene('c')], ['駅をさがす', () => { offer(false); cancel(); const q = $('q'); if (q) q.focus(); }]]) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', safe(act)); next.appendChild(b);
    }
     
    const asa = document.createElement('button'); asa.type = 'button'; asa.textContent = '朝の列車を見る'; asa.hidden = true; asa.className = 'asa'; next.appendChild(asa);
    asa.addEventListener('click', safe(() => { offer(false); cancel(); R.setTime('07:30'); say('朝7時30分の列車です。光を押すと乗れます', 'hint', SEC.hint); }));
    function offer(on, yoru) { if (on) { asa.hidden = !yoru; next.firstChild.hidden = !!yoru; } if (next.hidden === !on) return; next.hidden = !on; place(); }
    const BTN = [
      ['tour', 'おまかせ', '0', 'おまかせ(手を離しても、ゆっくりめぐる)'],
      ['a', '眺める', '1', '眺める(いまの北海道の全体)'],
      ['b', 'さかのぼる', '2', R.state.hasHistory ? 'さかのぼる(1950年から線路をたどる)' : 'さかのぼる(2005年ごろと、いまを比べる)'],
      ['c', '乗る', '3', '乗る(なくなった線の列車の窓)'],
      ['d', '路線図', '4', '路線図(宗谷本線の駅を、1本の線で)'],
    ];
    const btn = {};
    for (const [k, label, key, title] of BTN) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip quiet'; b.title = title + ' キー ' + key; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = (k === 'tour' ? '<span class="dot" aria-hidden="true"></span>' : '') + label;
      b.addEventListener('click', safe(() => k === 'tour' ? toggleTour() : k === 'd' ? toggleDiagram() : scene(k)));
      if (k === 'd') b.hidden = true;    
      row.appendChild(b); btn[k] = b;
    }
    const hint = $('hint'); if (hint) hint.hidden = true;

     
     
    const rectEl = el => { if (!el || el.hidden || !el.offsetWidth) return null; const r = el.getBoundingClientRect(); return r.height > 1 ? r : null; };
    const rectOf = id => rectEl($(id));
    const hits = (o, l, r, t, b) => o && o.right > l && o.left < r && o.bottom > t && o.top < b;
    const place = safe(() => {
      const vw = innerWidth, vh = innerHeight, notice = $('notice');
      let bottom = (notice ? notice.offsetHeight : 40) + 14, center = vw / 2;
      const w = Math.max(row.offsetWidth, Math.min(380, vw - 32));
      const h = row.offsetHeight + 4 + (vw < 640 ? 58 : 34);    
      const fr = rectOf('follow');
      if (fr && fr.right > center - w / 2 && fr.left < center + w / 2) {
        const zb = rectOf('zoomBar'), edge = zb && zb.height ? zb.left - 8 : vw - 16, free = edge - (fr.right + 12);    
        if (free >= w) center = fr.right + 12 + free / 2;
      }
      const panel = document.documentElement.classList.contains('lm-open') ? rectEl(document.querySelector('#lineMap .lm-panel')) : null;
      const obs = [fr, rectOf('board'), rectOf('controls'), rectOf('searchBox'), panel].filter(Boolean);
      for (let k = 0; k < 4; k++) for (const o of obs) {
        if (hits(o, center - w / 2, center + w / 2, vh - bottom - h, vh - bottom)) bottom = vh - o.top + 8;
      }
      const top = vh - bottom - h;
      const blocked = top < 8 || [rectOf('clock'), rectOf('searchBox')].some(o => hits(o, center - w / 2, center + w / 2, top, vh - bottom));
      bar.style.left = Math.round(center) + 'px';
      bar.style.bottom = Math.round(bottom) + 'px';
      bar.style.visibility = blocked ? 'hidden' : '';
    });
    addEventListener('resize', place);
    if (window.ResizeObserver) { const ro = new ResizeObserver(place); for (const id of ['follow', 'controls', 'searchBox', 'notice']) if ($(id)) ro.observe($(id)); ro.observe(row); }
    if (window.MutationObserver) {
      const mo = new MutationObserver(place); for (const id of ['follow', 'controls', 'searchBox']) if ($(id)) mo.observe($(id), { attributes: true, attributeFilter: ['hidden', 'class'] });
       
      new MutationObserver(safe(() => { paint(); place(); setTimeout(place, 60); })).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
    place();

     
    let capTimer = 0, capLife = 0, capText = '', capKind = '', lastSaid = '';
     
    function render(text) {
      cap.textContent = '';
      for (const s of String(text).replace(/。(?=.)/g, '。\n').split('\n')) { const sp = document.createElement('span'); sp.textContent = s; cap.appendChild(sp); }
    }
    function say(text, kind, holdSec) {
      if (!text) return quiet();
      capKind = kind || '';
      if (text === lastSaid) return;    
      clearTimeout(capTimer); clearTimeout(capLife); capText = lastSaid = text;
      const life = Math.min(CAP_MAX_MS, holdSec ? holdSec * 1000 : CAP_MAX_MS);
      capLife = setTimeout(safe(() => { if (capText === text) fade(); }), life);    
      const show = () => {
        render(text); cap.hidden = false;
        void cap.offsetWidth; cap.classList.add('on');
      };
      if (cap.classList.contains('on') && !reduced.matches) { cap.classList.remove('on'); capTimer = setTimeout(safe(show), FADE_MS); }
      else show();
    }
    function fade() {    
      clearTimeout(capTimer); clearTimeout(capLife); capText = ''; capKind = '';
      cap.classList.remove('on');
      if (reduced.matches) { cap.hidden = true; cap.textContent = ''; return; }
      capTimer = setTimeout(safe(() => { if (!cap.classList.contains('on')) { cap.hidden = true; cap.textContent = ''; } }), FADE_MS + 300);
    }
    function quiet() { lastSaid = ''; fade(); }    

     
    let runNo = 0, tourOn = false, active = '', ownPlay = false, ownDiagram = false;
    const timers = new Set();
    const alive = my => my === runNo;
    function later(ms, fn) { const h = setTimeout(() => { timers.delete(h); safe(fn)(); }, Math.max(0, ms)); timers.add(h); return h; }
    const pause = ms => new Promise(res => later(ms, res));
    const sleep = sec => pause(sec * 1000 * api.scale);
    function frames(n) {    
      return new Promise(res => {
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        const step = k => k ? requestAnimationFrame(() => step(k - 1)) : fin();
        step(n || 2); later(400, fin);
      });
    }
    async function waitUntil(cond, sec, my) {    
      const end = performance.now() + sec * 1000;
      while (alive(my)) {
        if (cond()) return true;
        if (performance.now() >= end) return false;
        await pause(Math.min(150, Math.max(10, end - performance.now())));
      }
      return false;
    }
    function paint() {
      document.documentElement.classList.toggle('touring', tourOn);
      btn.tour.setAttribute('aria-pressed', String(tourOn));
      for (const k of ['a', 'b', 'c']) btn[k].setAttribute('aria-pressed', String(!tourOn && active === k));
      const d = D(); btn.d.setAttribute('aria-pressed', String(!tourOn && !!(d && d.current)));
    }
     
    function cancel(keepPlay, keepCap, keepDiagram) {
      runNo++;
      for (const h of timers) clearTimeout(h);
      timers.clear();
      if (ownPlay && !keepPlay && R.state.playing) R.stopPlay();
      if (ownDiagram && !keepDiagram) { const d = D(); try { if (d && d.current) d.close(); } catch (_) {   } }
      ownPlay = false; ownDiagram = false; tourOn = false; active = ''; paint();
      if (!keepCap) quiet();
    }
    function begin(name, isTour) { offer(false); cancel(false, true); active = name || ''; tourOn = !!isTour; paint(); return runNo; }
    function finish(my, hush) { if (alive(my) && !tourOn) { active = ''; paint(); if (hush) quiet(); } }

     
    const short = name => String(name || '').replace(/\s*普通.*$/, '').replace(/[((][^))]*〜[^))]*[))]\s*$/, '').trim() || 'この線';
    function jpTime(hhmm) {
      const [h, m] = hhmm.split(':').map(Number);
      return (h < 12 ? '午前' : '午後') + (h % 12 === 0 && h >= 12 ? 12 : h % 12) + '時' + (m ? m + '分' : '');
    }
    function windowWords(r) {    
      const n = short(r.name);
      if (r.y1 && r.y1 < 2026) return `${r.y1 + 1}年になくなった${n}の、窓の外です`;
      return r.ghost ? `ありし日の${n}の、窓の外です` : `${n}の、窓の外です`;
    }
     
    function jumpWords(t) {
      const r = routeOf(t.r.id) || { name: t.r.name, ghost: t.r.ghost };
      const n = short(r.name), named = /^(特急|急行|快速)|「/.test(n);
      let head;
      if (r.y1 && r.y1 < 2026) head = `${r.y1 + 1}年になくなった${n}に乗ります`;
      else if (r.ghost) head = `ありし日の${n}に乗ります`;
      else head = named ? `${n}に乗ります` : `${n}の列車に乗ります`;
      let a = r.from, b = r.to; if (t.dir) [a, b] = [b, a];
      if (!a || !b) return head;
      return a === b ? `${head}。${a}から、ぐるりと` : `${head}。${a}から、${b}へ`;
    }
    const routeOf = id => R.routes.find(r => r.id === id) || null;
    const isNight = () => { const s = R.state.sec; return s >= NIGHT[0] && s < NIGHT[1]; };
    const isReal = () => { const s = R.state; return s.speed === 1 && Math.abs(s.ms - Date.now()) < 3000; };

     
    const KMS = (() => {
      if (!R.state.hasHistory || !R.trackKmAt) return null;
      const km = {}; for (let y = 1950; y <= 2026; y++) km[y] = R.trackKmAt(y) || 0;
      let peak = 1950; for (let y = 1950; y <= 2026; y++) if (km[y] > km[peak]) peak = y;
      let drop = 0, dropAt = 0; for (let y = peak; y + 5 <= 2026; y++) { const d = km[y] - km[y + 5]; if (d > drop) { drop = d; dropAt = y; } }
      return { km, peak, dropAt };
    })();
    function yearWords(y) {
      if (!KMS) return '';
      const { peak, dropAt } = KMS;
      if (y >= 2026) return endWords();
      if (dropAt && y >= dropAt && y <= dropAt + 5) return 'このころ、たくさんの線がなくなりました';
      if (dropAt && y > dropAt + 5) return 'そして、いまの線路へ';
      if (y >= peak + 3) return 'ここから、線路が減っていきます';
      return '1950年から、線路をたどります';
    }
    function endWords() {
      const { km, peak } = KMS, r = km[2026] / km[peak];
      const how = r >= .45 && r <= .55 ? '半分ほど' : `${Math.round(r * 10)}割ほど`;
      return `2026年。線路は、${peak}年の${how}です`;
    }

     
    function remaining(t) { const len = t.r.len || 0; return t.dir ? t.d : len - t.d; }
    const rideable = t => !(t.r.K && t.r.K.city);
    function trainOf(pred) {
      const c = R.trains.filter(t => pred(t) && rideable(t));
      if (!c.length) return null;
      const moving = c.filter(t => !t.stopped), pool = moving.length ? moving : c;
      return pool.reduce((a, b) => remaining(b) > remaining(a) ? b : a);
    }
    function randomTrain(pred) {
      const c = R.trains.filter(t => rideable(t) && !t.stopped && (!pred || pred(t)));
      return c.length ? c[Math.floor(Math.random() * c.length)] : null;
    }
     
    async function findTime(pred, my) {
      if (trainOf(pred)) return { time: '', found: true };
      let time = '';
      for (const t of RIDE_TIMES) {
        R.setTime(t); time = t; await frames(2);
        if (!alive(my)) return { time, found: false };
        if (trainOf(pred)) return { time, found: true };
      }
      return { time, found: false };
    }
    const lost = () => !R.state.follow;

     
    function look(my, real) {    
      R.unfollow(); R.wide();
      if (R.state.playing) R.stopPlay();
      R.setMode('overlay');
      if (real) R.now();
      if (isNight()) { R.setTime(NIGHT_TIME); say('夕方6時40分の眺めです', 'scene'); }
      else say(Math.abs(R.state.ms - Date.now()) < 90e3 ? 'いま、北海道を走っている列車です' : 'この時刻に、北海道を走っている列車です', 'scene');
      later(SEC.nextCaption * 1000 * api.scale, () => { if (alive(my)) say('光を押すと、その列車を追いかけます', 'scene', tourOn ? 0 : SEC.hint * api.scale); });
    }
    async function goBack(my, msPerYear) {    
      R.unfollow(); R.wide();
      if (R.state.hasHistory) {
        say(yearWords(1950), 'scene');
        ownPlay = true;
        R.playYears(1950, 2026, Math.max(10, msPerYear * api.scale));
        const total = 77 * msPerYear * api.scale / 1000 + 10;
        await waitUntil(() => { if (R.state.playing) say(yearWords(R.state.year), 'scene'); return !R.state.playing; }, total, my);
        if (!alive(my)) return false;
        ownPlay = false;
        if (R.state.year < 2026) return false;    
        say(endWords(), 'scene');
        await sleep(SEC.holdAfterPlay);
        if (!alive(my)) return false;
        R.setMode('overlay');
        say('点線が、なくなった線路です', 'scene', tourOn ? 0 : SEC.hint * api.scale);
      } else {
        if (R.state.playing) R.stopPlay();
        R.setYear(2005);
        const strong = !!(document.documentElement.dataset.kata && document.documentElement.dataset.kata !== 'ima'), g = R.goneKm;
        say(strong ? '2005年ごろ。青い線は、このあとなくなる線路です' : '2005年ごろの線路です', 'scene');
        await sleep(SEC.era2005);
        if (!alive(my)) return false;
        R.setMode('overlay'); if (R.glowGone) R.glowGone(9000);
        if (strong && g && g.km) say(`2005年ごろの線路のうち、約${g.km.toLocaleString('ja-JP')}km(${Math.round(g.pct)}%)が、いまはありません`, 'scene', tourOn ? 0 : SEC.hint * api.scale);
        else say('点線は、そのあとなくなった線路です', 'scene', tourOn ? 0 : SEC.hint * api.scale);
      }
      return true;
    }
     
     
    async function ride(my, pred, fallback, search) {
      if (R.state.playing) R.stopPlay();
      R.setMode('overlay');
      await frames(2);
      if (!alive(my)) return false;
      let changed = '';
      if (search) { const f = await findTime(pred, my); if (!alive(my)) return false; changed = f.time; }
      const t = trainOf(pred) || randomTrain(fallback) || randomTrain();
      if (!t) return false;
      const words = jumpWords(t);
      say(words, 'jump');
      if (tourOn) api.log.push({ loop: api.loop, step: api.step, jump: words, at: Date.now() });
      api.lastJump = words;
      await sleep(SEC.preJump);
      if (!alive(my)) return false;
      const ok = R.followId(t.id) || R.followId(t.r.id);
      if (!ok || !R.state.follow) return false;
      const f = R.state.follow, r = routeOf(f.route) || { name: f.name, ghost: f.ghost };
      if (changed) say(`${jpTime(changed)}の${short(r.name)}です`, 'scene');
      if (await waitUntil(lost, SEC.rideSmall * api.scale, my) || !alive(my)) return false;
      R.setBig(true);
      say(windowWords(r), 'scene');
      return true;
    }
    const ghostRide = my => { const id = GHOST_ID(); return ride(my, t => t.r.id === id, t => t.r.ghost, true); };

    async function scene(k) {
      const my = begin(k);
      if (k === 'a') { look(my, true); later((SEC.nextCaption + SEC.hint) * 1000 * api.scale, () => finish(my)); }
      else if (k === 'b') { const ok = await goBack(my, MS_PER_YEAR.scene); if (ok && alive(my)) offer(true); finish(my, !ok); }
      else if (k === 'c') {
        const ok = await ghostRide(my);
        if (!ok) return finish(my, true);
        const id = R.state.follow && R.state.follow.id;
        await waitUntil(() => !R.state.follow || R.state.follow.id !== id, 24 * 3600, my);
        finish(my, true);    
      }
    }
     
    function toggleDiagram() {
      const d = D(); if (!d) return;
      const wasOpen = !!d.current;
      cancel(false, true, true);
      if (wasOpen) { d.close(); quiet(); }
      else if (d.open(DIAGRAM_LINE)) say(DIAGRAM_WORDS, 'scene', SEC.hint);
      else quiet();
      paint(); place();
    }

     
    function mark(my, loop, step, extra) { if (alive(my)) { api.step = step; api.loop = loop; api.log.push(Object.assign({ loop, step, at: Date.now() }, extra || {})); } }
    async function diagramScene(my) {    
      const d = D(); if (!d) return false;
      if (R.state.playing) R.stopPlay();
      R.setBig(false); R.unfollow();
      let opened = false;
      try { opened = d.open(DIAGRAM_LINE, { fromTour: true }) !== false; } catch (_) { opened = false; }
      if (!opened || !d.current) return false;
      ownDiagram = true; paint(); place();
      api.log.push({ loop: api.loop, step: api.step, diagram: d.current, at: Date.now() });
      if (!R.state.hasHistory) {    
        R.setMode('overlay');
        say('青い丸が、なくなった駅です', 'scene'); await sleep(SEC.diagramHold);
        if (!alive(my)) return false;
        try { if (d.current) d.close(); } catch (_) {   }
        ownDiagram = false;
        R.setMode('overlay'); quiet(); paint(); place();
        api.log.push({ loop: api.loop, step: api.step, diagramClosed: !d.current, at: Date.now() });
        return true;
      }
      say('宗谷本線の駅を、1950年からたどります', 'scene');
      ownPlay = true;
      const ms = MS_PER_YEAR.diagram * api.scale;
      R.playYears(1950, 2026, Math.max(10, ms));
      await waitUntil(() => {
        const y = R.state.year;    
        if (R.state.playing && y >= 1984 && y < 1996) say('枝の線が、次々になくなっていきます', 'scene');
        else if (R.state.playing && y >= 2016) say('近ごろは、小さな駅がなくなっていきます', 'scene');
        return !R.state.playing || !d.current;
      }, 77 * ms / 1000 + 10, my);
      if (!alive(my)) return false;
      if (R.state.playing) R.stopPlay();
      ownPlay = false;
      R.setMode('overlay');    
      if (d.current) { say('青い丸が、なくなった駅です', 'scene'); await sleep(SEC.diagramHold); }
      if (!alive(my)) return false;
      try { if (d.current) d.close(); } catch (_) {   }
      ownDiagram = false;
      R.setMode('overlay'); quiet(); paint(); place();
      api.log.push({ loop: api.loop, step: api.step, diagramClosed: !d.current, at: Date.now() });
      return true;
    }
    async function tour() {
      const my = begin('', true);
      const real = isReal();
      R.setSpeed(1);
      const used2 = new Set(), used6 = new Set();
      for (let loop = 1; alive(my); loop++) {
         
        mark(my, loop, 1);
        look(my, real);
        await sleep(SEC.look); if (!alive(my)) return;

         
        mark(my, loop, 2);
        const pick = NOW_PICKS.find(id => !used2.has(id) && trainOf(t => t.r.id === id)) || NOW_PICKS.find(id => trainOf(t => t.r.id === id)) || '';
        const ok2 = await ride(my, t => t.r.id === pick, t => !t.r.ghost, false);
        if (!alive(my)) return;
        const f2 = R.state.follow;
        if (ok2 && f2) {
          used2.add(f2.route); api.log.push({ loop, step: 2, route: f2.route, at: Date.now() });
          if (!(await waitUntil(lost, SEC.rideWinAt * api.scale, my)) && alive(my)) {
            R.setWin(1 - R.state.win);
            await waitUntil(lost, (SEC.rideBig - SEC.rideWinAt) * api.scale, my);
          }
        }
        if (!alive(my)) return;

         
        mark(my, loop, 3);
        R.setBig(false); R.unfollow(); R.wide(); quiet();
        await sleep(SEC.wide); if (!alive(my)) return;

         
        mark(my, loop, 4);
        await goBack(my, MS_PER_YEAR.tour); if (!alive(my)) return;
        await sleep(SEC.afterBack); if (!alive(my)) return;

         
        if (D()) {
          mark(my, loop, 5);
          await diagramScene(my); if (!alive(my)) return;
          if (ownDiagram) { try { D().close(); } catch (_) {   } ownDiagram = false; }
        }

         
        mark(my, loop, 6);
        let ok6;
        if (loop === 1) { used6.add(GHOST_ID()); ok6 = await ghostRide(my); }
        else {
          const pred = t => t.r.ghost && !used6.has(t.r.id) && (t.r.len || 0) >= 20;
          ok6 = await ride(my, pred, t => t.r.ghost, true);
        }
        if (!alive(my)) return;
        const f6 = R.state.follow;
        if (ok6 && f6) { used6.add(f6.route); api.log.push({ loop, step: 6, route: f6.route, at: Date.now() }); await waitUntil(lost, SEC.ghostRide * api.scale, my); }
        if (!alive(my)) return;
        R.setBig(false); R.unfollow(); R.wide(); quiet();
      }
    }
    function stopTour() { if (tourOn) cancel(); }
    function stopAll(keepPlay) { if (tourOn || active || ownDiagram) cancel(keepPlay && !tourOn); else quiet(); }
    function toggleTour() { if (tourOn) stopTour(); else tour().catch(e => { try { console.error('[tour]', e); } catch (_) {   } }); }

     
    let lastAct = Date.now(), shizuka = false;
    const touched = () => { lastAct = Date.now(); };
    document.addEventListener('pointerdown', safe(e => {
      touched();
      const t = e.target;
      if (!t || bar.contains(t)) return;
      if (t.id === 'map') { stopAll(true); return; }    
      if (t.closest && t.closest('#menuBtn')) return;    
      const inDiagram = !!(t.closest && t.closest('#lineMap'));
      const ctl = t.closest && t.closest('button, input, select, textarea, label');
      if (ctl) {
        offer(false);
        const keepPlay = !!(t.closest('#yearPlay') || t.closest('#year'));
        if (tourOn || active || ownDiagram) cancel(keepPlay, false, inDiagram); else quiet();
      }
    }), true);
    document.addEventListener('wheel', safe(e => { touched(); if (e.target && e.target.id === 'map') stopAll(true); }), { capture: true, passive: true });
    let lastMove = 0;
    document.addEventListener('pointermove', e => { if (e.timeStamp - lastMove > 500) { lastMove = e.timeStamp; touched(); } }, { capture: true, passive: true });
    addEventListener('keydown', safe(e => {
      touched();
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || /^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
      const el = e.target;
      if (el && bar.contains(el) && (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab')) return;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) { stopAll(false); return; }
      if (e.key === '1') return scene('a');
      if (e.key === '2') return scene('b');
      if (e.key === '3') return scene('c');
      if (e.key === '4') return toggleDiagram();
      if (e.key === '0') return toggleTour();
      stopAll(false);    
    }));
    setInterval(safe(() => {
      if (shizuka || tourOn || document.hidden || (window.railPlayer && railPlayer.mode)) return;    
      if (window.railBoard && window.railBoard.current) return;    
      const about = $('about'); if (about && !about.hidden) return;
      if (Date.now() - lastAct >= api.idleMs) { touched(); toggleTour(); }
    }), 5000);

     
    R.on(safe(what => { if (what === 'follow' && R.state.follow) { offer(false); if (capKind === 'hint') quiet(); } }));

     
    const whenReady = safe(() => { btn.d.hidden = !D(); paint(); place(); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenReady); else setTimeout(whenReady, 0);

     
    function readHash() {
      let h = location.hash.replace(/^#/, '');
      try { h = decodeURIComponent(h); } catch (_) {   }
      if (!h) return null;
      const o = {};
      for (const part of h.split(/[&;]/)) {
        const i = part.indexOf('='), k = (i < 0 ? part : part.slice(0, i)).trim().toLowerCase();
        if (k) o[k] = i < 0 ? true : part.slice(i + 1).trim();
      }
      return o;
    }
    async function applyHash() {
      const o = readHash(); if (!o) return false;
      if (o.shizuka) shizuka = o.shizuka !== '0';
      const keys = ['t', 'mode', 'year', 'follow', 'big', 'speed', 'kisetsu'];
      const sceneKey = ['a', 'b', 'c'].includes(o.scene) ? o.scene : o.a ? 'a' : o.b ? 'b' : o.c ? 'c' : '';
      const wantTour = o.tour === '1' || o.tour === true || !!o.omakase;
      if (!keys.some(k => k in o) && !sceneKey && !wantTour) return false;
      cancel();
      if (typeof o.t === 'string' && /^\d{1,2}:\d{2}$/.test(o.t)) { const [h, m] = o.t.split(':').map(Number); if (h < 24 && m < 60) R.setTime(o.t); }
      if (['1', '60', '600'].includes(o.speed)) R.setSpeed(+o.speed);
      const y = /^\d{4}$/.test(o.year) ? +o.year : 0, yOk = y >= 1950 && y <= 2026;
      if (o.mode === 'year' || o.mode === 'y2005') { if (yOk) R.setYear(y); else R.setMode(o.mode); }
      else if (['overlay', 'now'].includes(o.mode)) R.setMode(o.mode);
      else if (yOk) R.setYear(y);
      if (typeof o.follow === 'string' && /^[\w\-/]+$/.test(o.follow)) {
        await frames(2);
        const id = o.follow, t = trainOf(x => x.r.id === id || x.id === id);
        if (!(t && R.followId(t.id))) R.followId(id);
      }
      if (typeof o.kisetsu === 'string' && R.setSeason) R.setSeason(o.kisetsu);
      if (o.big === '1' || o.big === '0') R.setBig(o.big === '1');
      if (sceneKey) { scene(sceneKey); return true; }
      if (wantTour) { toggleTour(); return true; }
      return !!o.follow;
    }
    addEventListener('hashchange', () => { applyHash().catch(() => {}); });

    api.start = () => { if (!tourOn) toggleTour(); };
    api.stop = stopTour;
    api.scene = k => k === 'd' ? toggleDiagram() : scene(k);
    Object.defineProperty(api, 'running', { get: () => tourOn });
    Object.defineProperty(api, 'caption', { get: () => capText });
    Object.defineProperty(api, 'timers', { get: () => timers.size });
    api.place = place;
    api.sec = SEC;

    applyHash().then(used => {
      if (used) return;
       
      setTimeout(safe(() => { if (!active && !tourOn && !R.state.follow && !capText) {
        if (R.trains.filter(rideable).length < 5) { say('夜中なので、走っている列車がほとんどありません', 'hint', SEC.hint); offer(true, true); }
        else say('動く光が列車です。押すと乗れます(青は、いまはない線)', 'hint', SEC.hint);
      } }), 1200);
    }).catch(() => {});
  }
})();
