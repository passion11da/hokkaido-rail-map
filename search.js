

(function () {
  try {
    const rail = window.rail;
    const slot = document.getElementById('searchSlot'), box = document.getElementById('searchBox');
    const host = slot || box;
    if (!rail || !host || !rail.stations || !rail.routes) return;
    const $ = id => document.getElementById(id);
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const COS = Math.cos(43.5 * Math.PI / 180);
    const frames = n => new Promise(r => { const step = () => (n-- <= 0 ? r() : requestAnimationFrame(step)); step(); });
    const clock = $('clock');

     
    const css = el('style');
    css.textContent = `
#srch { position: relative; width: 220px; max-width: 100%; }
#srch .s-field { display: flex; align-items: center; gap: 8px; padding: 0 6px 0 12px; }
#srch .s-field:not(.field) { border-bottom: 1px solid var(--line); }
#srch .s-field:focus-within { border-bottom-color: var(--lamp); }
#srch .s-field svg { flex: none; width: 14px; height: 14px; stroke: var(--ink-soft); fill: none; stroke-width: 1.6; transition: stroke var(--t, .22s); }
#srch .s-field:focus-within svg { stroke: var(--lamp); }
#srch input { flex: 1; min-width: 0; font: 400 14px/1.4 var(--body); color: var(--ink); background: transparent; border: 0; padding: 8px 0; outline: none; -webkit-appearance: none; appearance: none; }
#srch input::placeholder { color: var(--ink-soft); opacity: .9; }
#srch .s-x { flex: none; width: 26px; height: 26px; padding: 0; font-size: 15px; line-height: 1; }
#srch .s-card { position: absolute; left: 0; top: calc(100% + 8px); width: 300px; display: flex; flex-direction: column; overflow: hidden; z-index: 4;
  background: var(--sheet, #101c29); border-radius: var(--r-card, 18px); }
#srch .s-card:not(.card) { box-shadow: 0 10px 30px rgba(0, 0, 0, .3); }
#srch .s-tip { font-size: 12px; color: var(--ink-soft); padding: 12px 16px 11px; line-height: 1.6; }
#srch ul { list-style: none; margin: 0; padding: 6px 0; overflow-y: auto; min-height: 0; flex: 1 1 auto; overscroll-behavior: contain; }
#srch li { position: relative; padding: 8px 16px 8px 18px; cursor: pointer; transition: background var(--t, .22s); }
#srch li::before { content: ""; position: absolute; left: 0; top: 8px; bottom: 8px; width: 4px; border-radius: 0 2px 2px 0; background: var(--lamp); opacity: 0; transition: opacity var(--t, .22s); }
#srch li.g::before { background: var(--ghost); }
#srch li[aria-selected="true"] { background: var(--wash); }
#srch li[aria-selected="true"]::before { opacity: 1; }
#srch li .h { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
#srch li .n { font: 700 15.5px/1.4 var(--body); color: var(--ink); white-space: nowrap; }
#srch li .y { font-size: 11.5px; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
#srch li .tag { margin-left: auto; flex: none; color: var(--lamp); }
#srch li.g .tag { color: var(--ghost); }
#srch li .d { font-size: 11.5px; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
#srch .s-none { padding: 10px 16px; font-size: 12px; color: var(--ink-soft); cursor: default; }
#srch .s-msg { padding: 13px 16px 14px; font-size: 13px; line-height: 1.7; color: var(--ink); }
#srch .s-msg .s-acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
#srch .s-msg .s-acts button { font-size: 12px; padding: 8px 12px; }
#srch ul:not([hidden]) + .s-msg:not([hidden]) { padding-top: 6px; }
@media (max-width: 640px) {
  #srch { width: 100%; }
}
#clock.s-on { z-index: 7; }
#sRings { position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden; }
#sRings .s-ring { position: absolute; left: 0; top: 0; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px solid var(--lamp); opacity: 0; }
#sRings .s-ring.g { border-color: var(--ghost); }
${slot ? '' : '#searchBox { left: max(16px, env(safe-area-inset-left, 0px)); top: 150px; z-index: 4; }'}
`;
    document.head.appendChild(css);

     
    const root = el('div'); root.id = 'srch';
    const field = el('label', 's-field field');
    field.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.6"/><path d="M10.3 10.3 14 14"/></svg>';
    const input = el('input'); input.id = 'q'; input.type = 'text'; input.enterKeyHint = 'search'; input.autocomplete = 'off'; input.spellcheck = false;
    input.placeholder = '駅・路線をさがす'; input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-controls', 'qList'); input.setAttribute('aria-label', '駅・路線をさがす');
    const clearBtn = el('button', 's-x chip quiet', '×'); clearBtn.type = 'button'; clearBtn.setAttribute('aria-label', '入力を消して閉じる'); clearBtn.hidden = true;
    field.append(input, clearBtn);
    const card = el('div', 's-card card'); card.hidden = true;
    const tip = el('div', 's-tip');
    const list = el('ul'); list.id = 'qList'; list.setAttribute('role', 'listbox'); list.hidden = true;
    const msg = el('div', 's-msg'); msg.hidden = true; msg.setAttribute('role', 'status');
    card.append(tip, list, msg);
    root.append(field, card);
    host.appendChild(root);
    const rings = el('div'); rings.id = 'sRings'; rings.setAttribute('aria-hidden', 'true');
    ($('stage') || document.body).appendChild(rings);

     
    const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/\s+/g, '');

     
    let yomiSrc = null, yomiKey = new Map();
    function yomi() {
      const Y = window.RAIL_YOMI;
      if (!Y || typeof Y !== 'object') { yomiSrc = null; yomiKey = new Map(); return null; }
      if (Y !== yomiSrc) {
        yomiSrc = Y; yomiKey = new Map();
        for (const k of Object.keys(Y)) if (typeof Y[k] === 'string' && Y[k]) yomiKey.set(k, norm(Y[k]));
      }
      return Y;
    }
    const yomiOf = name => { const Y = yomi(); return Y && typeof Y[name] === 'string' && Y[name] ? Y[name] : ''; };
    function setTip() {
      tip.textContent = yomi() ? 'ひらがなでも探せます(例:おといねっぷ、天北線)' : '漢字で入れてください(例:稚内、天北線)';
    }

     
     
    const TYPE = /^(特別快速|区間快速|快速|特急|急行|普通)$/;
    function lineName(name) {
      const parts = String(name).split(/[\s(]/).filter(Boolean);
      if (parts.length > 1 && (TYPE.test(parts[0]) || /(線|支線)$/.test(parts[1]))) return parts[0] + ' ' + parts[1];
      return parts[0] || String(name);
    }
    const byId = new Map(rail.routes.map(r => [r.id, r]));
    const lineOf = new Map();  
    const lines = new Map();
    for (const r of rail.routes) {
      if (r.era === 'y2005' && !r.ghost) continue;
      const base = /-exp$/.test(r.id) && byId.get(r.id.replace(/-exp$/, ''));
      const label = lineName(base ? base.name : r.name);
      const key = label + '|' + (r.ghost ? 'g' : 'n');
      let L = lines.get(key);
      if (!L) lines.set(key, L = { type: 'line', name: label, ghost: !!r.ghost, ids: [], names: [], main: r, died: 0, born: 9999 });
      L.ids.push(r.id); L.names.push(norm(r.name));
      if ((r.km || 0) > (L.main.km || 0)) L.main = r;
      L.died = Math.max(L.died, r.died || 0); L.born = Math.min(L.born, r.born || 0);
      lineOf.set(r.id, L);
    }
    const lineList = [...lines.values()];
    for (const L of lineList) { L.key = norm(L.name); L.km = L.main.km || 0; }
    const stationList = rail.stations.map(s => ({ type: 'station', s, name: s.name, ghost: !!s.ghost, key: norm(s.name) }));

     
    function search(q) {
      const k = norm(q).replace(/(.)駅$/, '$1'), a = find(k);
      return a.length ? a : find(k.replace(/(.)えき$/, '$1'));
    }
    function find(k) {
      if (!k) return [];
      yomi();
      const out = [];
      const rank = (key, extra) => key === k ? 0 : key.startsWith(k) ? 1 : key.includes(k) ? 2 : extra && extra.some(n => n.includes(k)) ? 2 : -1;
      for (const c of stationList) {
        let r = rank(c.key);
        const y = yomiKey.get(c.name);
        if (y) { const ry = y === k ? 0 : y.startsWith(k) ? 1 : y.includes(k) ? 2 : -1; if (ry >= 0 && (r < 0 || ry < r)) r = ry; }
        if (r >= 0) out.push({ c, r, o: c.ghost ? 2 : 0, w: -c.s.routes.length });
      }
      for (const c of lineList) { const r = rank(c.key, c.names); if (r >= 0) out.push({ c, r, o: c.ghost ? 3 : 1, w: -c.km }); }
       
      out.sort((a, b) => Math.min(a.r, 1) - Math.min(b.r, 1) || a.r - b.r || a.o - b.o || a.w - b.w || a.c.name.length - b.c.name.length);
      return out.slice(0, 8).map(x => x.c);
    }
    function detail(c) {
      if (c.type === 'line') {
        const m = c.main, a = `${m.from} → ${m.to}`;
        return c.ghost && c.died && c.died !== 9999 ? `${a}・${c.died}年まで` : a;
      }
      const names = [];  
      for (const id of c.s.routes) { const L = lineOf.get(id); const n = L ? L.name : (byId.get(id) || {}).name; if (n && !names.includes(n)) names.push(n); }
      names.sort((a, b) => (/線/.test(b) ? 1 : 0) - (/線/.test(a) ? 1 : 0));
      return names.slice(0, 2).join('・');
    }

     
    function diagramIds() {
      const D = window.railDiagram; if (!D || typeof D.open !== 'function') return null;
      try { const ls = D.lines; if (Array.isArray(ls)) return new Set(ls.map(l => l.id)); } catch (_) {   }
      return null;
    }
    function diagramLines() {
      const ids = diagramIds(), RL = window.RAIL_LINES;
      if (!ids || !RL || !Array.isArray(RL.lines)) return null;
      return RL.lines.filter(l => ids.has(l.id));
    }
     
    function diagramLineForLine(L) {
      const DL = diagramLines(); if (!DL) return null;
      const hit = DL.find(l => l.name === L.name) || DL.find(l => Array.isArray(l.raw) && l.raw.includes(L.name));
      if (hit) return hit.id;
      const D = window.railDiagram;
      for (const f of ['lineOfRoute', 'lineFor']) {
        if (typeof D[f] !== 'function') continue;
        try { const id = D[f](L.main.id); if (id && DL.some(l => l.id === id)) return id; } catch (_) {   }
      }
      return null;
    }
     
    function diagramLineForStation(name) {
      const DL = diagramLines(); if (!DL) return null;
      let best = null;
      for (const l of DL) if (Array.isArray(l.stations) && l.stations.some(s => s.n === name) && (!best || (l.km || 0) > (best.km || 0))) best = l;
      return best ? best.id : null;
    }
    function openDiagram(id) {
      try { closeCard(); window.railDiagram.open(id); } catch (e) { try { console.warn('search', e); } catch (_) {   } }
    }

     
    function fit() {
      if (card.hidden) return;
       
      if (innerWidth <= 640) { const L = Math.max(8, Math.round(root.getBoundingClientRect().left)); card.style.width = Math.max(200, innerWidth - 2 * L) + 'px'; }
      else card.style.width = '';
      const me = card.getBoundingClientRect();
      let limit = innerHeight - 8;
      for (const id of ['notice', 'tourBar', 'follow', 'lineMap']) {
        const e = $(id); if (!e || e.hidden) continue;
        let rs = [e.getBoundingClientRect()];
        if (id === 'lineMap') rs = [...e.children].filter(c => !c.hidden).map(c => c.getBoundingClientRect());    
        if (id === 'tourBar') rs = [...e.children].filter(c => !c.hidden && getComputedStyle(c).opacity !== '0').map(c => c.getBoundingClientRect());
        for (const r of rs) {
          if (r.width < 1 || r.height < 1 || r.top <= me.top + 4) continue;
          if (r.right <= me.left || r.left >= me.left + me.width) continue;
          limit = Math.min(limit, r.top - 8);
        }
      }
      card.style.maxHeight = Math.max(96, limit - me.top) + 'px';
    }
     
    function placeBox() {
      if (slot || !clock || !box) return;
      const st = ($('stage') || document.body).getBoundingClientRect();
      box.style.top = Math.round(clock.getBoundingClientRect().bottom - st.top + 10) + 'px';
    }
    const relayout = () => { placeBox(); fit(); };
    addEventListener('resize', relayout);

     
    let items = [], sel = -1, msgTimer = 0;
    function showCard() {
      const any = !tip.hidden || !list.hidden || !msg.hidden;
      card.hidden = !any;
      if (clock) clock.classList.toggle('s-on', any);
      clearBtn.hidden = !(input.value || any);
      if (any) fit();
    }
    function closeCard() {
      hideList(); tip.hidden = true; hideMsg(); showCard();
    }
    function hideList() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); items = []; sel = -1; }
    function hideMsg() { msg.hidden = true; clearTimeout(msgTimer); }
    function reset() {    
      input.value = ''; closeCard(); clearBtn.hidden = true;
      if (root.contains(document.activeElement)) input.blur();
    }
    function render() {
      list.textContent = '';
      const q = input.value.trim();
      hideMsg();
      if (!q) { hideList(); setTip(); tip.hidden = document.activeElement !== input; showCard(); return; }
      tip.hidden = true;
      items = search(q); sel = items.length ? 0 : -1;
      if (!items.length) {
        const none = el('li', 's-none', /[a-z]/i.test(q) ? '見つかりませんでした。駅の名前を漢字かかなで入れてください' : '見つかりませんでした');
        none.setAttribute('aria-disabled', 'true'); list.appendChild(none);
      }
      items.forEach((c, i) => {
        const li = el('li', c.ghost ? 'g' : ''); li.id = 'qo' + i; li.setAttribute('role', 'option');
        const h = el('div', 'h'); h.appendChild(el('span', 'n', c.name));
        const y = c.type === 'station' ? yomiOf(c.name) : '';
        if (y) h.appendChild(el('span', 'y', y));
        h.appendChild(el('span', 's-t tag', (c.ghost ? 'ありし日の' : '') + (c.type === 'line' ? '路線' : c.ghost && rail.stations.some(s => s.name === c.name && !s.ghost) ? '線の駅' : '駅')));
        li.append(h, el('div', 'd', detail(c)));
        li.addEventListener('mousedown', e => e.preventDefault());
        li.addEventListener('click', () => choose(c));
        li.addEventListener('mousemove', () => { if (sel !== i) { sel = i; mark(); } });
        list.appendChild(li);
      });
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
      showCard(); mark();
    }
    function mark() {
      [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));
      if (sel >= 0) { input.setAttribute('aria-activedescendant', 'qo' + sel); const li = list.children[sel]; if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    }

    clearBtn.addEventListener('mousedown', e => e.preventDefault());
    clearBtn.addEventListener('click', reset);
    input.addEventListener('input', render);
    input.addEventListener('focus', () => { if (msg.hidden) render(); });
    input.addEventListener('blur', () => { if (!input.value.trim()) { tip.hidden = true; showCard(); } });
    input.addEventListener('keydown', e => {
      e.stopPropagation();  
      if (e.key === 'Escape') { e.preventDefault(); reset(); return; }
      if (e.isComposing || e.keyCode === 229) return;  
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) { render(); return; }
        if (!items.length) return;
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; mark();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!list.hidden && items[sel]) choose(items[sel]);
      }
    });
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) { e.stopPropagation(); reset(); } });
     
    addEventListener('keydown', e => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const a = document.activeElement, tag = a && a.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (a && a.isContentEditable)) return;
      if ($('about') && !$('about').hidden) return;
      e.preventDefault(); input.focus(); input.select();
    });
     
    document.addEventListener('pointerdown', e => {
      if (card.hidden || root.contains(e.target)) return;
      hideList(); tip.hidden = true; showCard();
    }, true);
     
    const follow = $('follow');
    const checkBig = () => { if (follow && follow.classList.contains('big') && !card.hidden) closeCard(); };
    if (follow && window.MutationObserver) new MutationObserver(checkBig).observe(follow, { attributes: true, attributeFilter: ['class'] });
    if (rail.on) rail.on(() => { checkBig(); relayout(); });

     
    function say(text, buttons) {
      msg.textContent = ''; msg.appendChild(el('div', '', text));
      const bs = (buttons || []).filter(Boolean);
      if (bs.length) {
        const row = el('div', 's-acts');
        for (const b of bs) { const x = el('button', 'chip', b.label); x.type = 'button'; if (b.id) x.dataset.act = b.id; x.addEventListener('click', b.act); row.appendChild(x); }
        msg.appendChild(row);
      }
      msg.hidden = false; tip.hidden = true; showCard();
      clearTimeout(msgTimer);
      const wait = () => { msgTimer = setTimeout(() => { if (msg.matches(':hover') || msg.contains(document.activeElement)) wait(); else { hideMsg(); showCard(); } }, bs.length ? 20000 : 12000); };
      wait();
    }
    const diagramBtn = (id, label) => id ? { id: 'diagram', label, act: () => openDiagram(id) } : null;

     
    let ringRun = 0;
    function ripple(lon, lat, ghost) {
      const run = ++ringRun; rings.textContent = '';
      const cv = $('map'); if (!cv) return;
      const reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const list3 = [0, 1, 2].map(() => { const r = el('div', 's-ring' + (ghost ? ' g' : '')); rings.appendChild(r); return r; });
      const t0 = performance.now() + 500, dur = 1700, gap = 650, end = t0 + gap * 2 + dur;
      const tick = now => {
        if (run !== ringRun) return;
        const v = rail.view, b = cv.getBoundingClientRect();
        const x = b.left + (lon * COS - v.cx) * v.z + b.width / 2, y = b.top + (v.cy - lat) * v.z + b.height / 2;
        list3.forEach((r, i) => {
          const p = (now - t0 - i * gap) / dur;
          if (p < 0 || p > 1) { r.style.opacity = 0; return; }
          const s = reduce ? 3 : 1 + p * 7;
          r.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
          r.style.opacity = ((1 - p) * .9).toFixed(3);
          r.style.borderWidth = (2 / s).toFixed(3) + 'px';
        });
        if (now < end) requestAnimationFrame(tick); else rings.textContent = '';
      };
      requestAnimationFrame(tick);
    }

     
    let token = 0;
    function choose(c) {
      const my = ++token;
      hideList(); showCard();
      (c.type === 'line' ? goLine(c, my) : goStation(c, my)).catch(err => { try { console.warn('search', err); } catch (_) {   } });
    }
    async function goStation(c, my) {
      const s = c.s;
      if (s.ghost && rail.state.mode === 'now') { rail.setMode('overlay'); await frames(2); }
      rail.flyTo(s.lon, s.lat, 7);
      ripple(s.lon, s.lat, s.ghost);
      await frames(2); if (my !== token) return;
       
      if (window.railBoard && window.railBoard.open(s.name, { ghost: !!s.ghost, fly: false })) { closeCard(); return; }
      const ids = new Set(s.routes);
      const n = rail.trains.filter(t => ids.has(t.r.id)).length;
      const y = yomiOf(s.name), nm = y ? `${s.name}(${y})` : s.name;
      say(n ? `${nm}。いま ${n} 本の列車が、この駅を通る系統を走っています` : `${nm}。いまの時刻は、この駅を通る列車は走っていません`,
        [diagramBtn(diagramLineForStation(s.name), 'この駅の路線図')]);
    }
    function running(L) {
      const ids = new Set(L.ids), ts = rail.trains.filter(t => ids.has(t.r.id));
      return ts.find(t => !t.stopped && t.r.id === L.main.id) || ts.find(t => !t.stopped) || ts[0] || null;
    }
    function fitMode(L) {
      const st = rail.state;
      if (!L.ghost) return false;
      if (st.mode === 'now' || (st.mode === 'year' && (st.year > L.died || st.year < L.born))) { rail.setMode('overlay'); return true; }
      return false;
    }
    const hmText = hhmm => { const [h, m] = hhmm.split(':').map(Number); return `${h < 12 ? '午前' : '午後'}${h % 12 === 0 && h >= 12 ? 12 : h % 12}時${m ? m + '分' : ''}`; };
    function nowBtnWhere() {
      const b = $('nowBtn'); if (!b) return '';
      const r = b.getBoundingClientRect();
      return (r.top < innerHeight / 2 ? '右上' : '右下') + 'の';
    }
    async function goLine(L, my) {
      if (fitMode(L)) await frames(2);
      if (my !== token) return;
      const dia = diagramBtn(diagramLineForLine(L), '路線図を見る');
      const t = running(L);
      if (t) { rail.followId(t.id); say(`${L.name}を走る列車を追いかけています`, [dia]); return; }
      const m = L.main, st = rail.stations.find(s => s.name === m.from && s.routes.includes(m.id)) || rail.stations.find(s => s.name === m.from && !!s.ghost === L.ghost);
      if (st) rail.flyTo(st.lon, st.lat, 6);
      say('いまの時刻は走っていません', [{ id: 'ride', label: '昼の時刻にして乗る', act: () => ride(L) }, dia]);
    }
    async function ride(L) {
      const my = ++token;
      const dia = diagramBtn(diagramLineForLine(L), '路線図を見る');
      for (const hhmm of ['10:10', '13:30', '16:00', '07:30']) {
        rail.setTime(hhmm); fitMode(L);
        await frames(2); if (my !== token) return;
        const t = running(L);
        if (t) {
          rail.followId(t.id);
          say(`${hmText(hhmm)}の${L.name}です。${nowBtnWhere()}『いまに戻る』で、いまの時刻に戻れます`, [dia]);
          return;
        }
      }
      say(rail.state.mode === 'year' ? `${rail.state.year}年の地図では、${L.name}の列車は見つかりませんでした` : `${L.name}の列車は、どの時刻にも見つかりませんでした`, [dia]);
    }

     
    window.railSearch = { search: q => search(q).map(c => ({ type: c.type, name: c.name, ghost: c.ghost, yomi: c.type === 'station' ? yomiOf(c.name) : '' })), close: reset };

    setTip(); tip.hidden = true;
    relayout(); requestAnimationFrame(relayout);
  } catch (e) {
    try { console.warn('search.js', e); } catch (_) {   }
  }
})();
