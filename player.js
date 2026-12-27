

(() => {
  'use strict';
  const R = window.rail, $ = id => document.getElementById(id);
  if (!R || !R.setStage || !$('winBtns') || !$('win')) return;
  const IDLE = 3000, KEY = 'rail-mini', MINW = 220, MINH = 130;
  let mode = '', box = null, el = null, hostW = window, pip = null, idleT = 0, poll = 0, lost = 0, lock = null, opening = false, seenId = '';
   
  const tight = () => innerWidth <= 640 || innerHeight <= 520;

  const CSS = `
.pl { position: fixed; inset: 0; z-index: 9000; overflow: hidden; background: #14110e; color: #fff; font-family: var(--pl-font, sans-serif); user-select: none; -webkit-user-select: none; touch-action: none; }
.pl canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.pl .tag { position: absolute; left: max(10px, env(safe-area-inset-left, 0px)); top: max(10px, env(safe-area-inset-top, 0px)); margin: 0; padding: 3px 9px; border-radius: 999px; background: rgba(28, 23, 18, .72); color: #fff; font-size: 12px; line-height: 1.5; pointer-events: none; }
.pl .bar { position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 14px; padding: 9px max(12px, env(safe-area-inset-right, 0px)) max(10px, env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px)); background: rgba(28, 23, 18, .82); transition: opacity .25s; }
.pl .txt { min-width: 0; flex: 1 1 150px; line-height: 1.4; }
.pl .txt b, .pl .txt span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pl .txt b { font-size: 16px; } .pl .txt span { font-size: 13px; }
.pl .btns { display: flex; flex-wrap: wrap; gap: 6px; }
.pl button { font: inherit; font-size: 14px; line-height: 1.3; min-height: 40px; padding: 6px 14px; border: 0; border-radius: 12px; background: #fff6e6; color: #2b2118; cursor: pointer; }
.pl button[aria-pressed="true"] { background: #ffb54a; }
.pl button:hover { background: #ffe3b0; } .pl button:focus-visible { outline: 3px solid #ffb54a; outline-offset: 2px; }
.pl.idle .bar { opacity: 0; pointer-events: none; } .pl.idle.full { cursor: none; }
.pl .end { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: max-content; max-width: calc(100% - 24px); box-sizing: border-box; padding: 14px 18px; border-radius: 16px; background: rgba(28, 23, 18, .88); text-align: center; font-size: 16px; line-height: 1.5; }
.pl .end p { margin: 0 0 10px; color: #fff; } .pl.over .bar { display: none; } .pl [hidden] { display: none !important; }
.pl.mini { inset: auto; container-type: size; border-radius: 14px; box-shadow: 0 10px 30px rgba(0, 0, 0, .45); cursor: move; }
.pl .grip { display: none; } .pl.mini .grip { display: block; position: absolute; width: 30px; height: 30px; touch-action: none; }
.pl .grip.nw { left: 0; top: 0; cursor: nwse-resize; } .pl .grip.ne { right: 0; top: 0; cursor: nesw-resize; } .pl .grip.sw { left: 0; bottom: 0; cursor: nesw-resize; } .pl .grip.se { right: 0; bottom: 0; cursor: nwse-resize; }
.pl .grip.ne::after { content: ""; position: absolute; right: 8px; top: 8px; width: 10px; height: 10px; border: solid #fff; border-width: 3px 3px 0 0; filter: drop-shadow(0 0 2px #000); }
@media (max-width: 460px), (max-height: 300px) { .pl.small-ok .bar { padding: 6px 8px; } .pl.small-ok .txt b { font-size: 13px; } .pl.small-ok .txt span { font-size: 12px; } .pl.small-ok button { min-height: 32px; font-size: 12px; padding: 4px 10px; } .pl.small-ok .end { font-size: 13px; padding: 10px 12px; } }
.pl.mini .bar { padding: 6px 8px; } .pl.mini .txt b { font-size: 13px; } .pl.mini .txt span { font-size: 12px; } .pl.mini button { min-height: 34px; font-size: 12px; padding: 4px 10px; } .pl.mini .end { font-size: 13px; padding: 10px 12px; }
@container (max-width: 380px) { .pl .txt { display: none; } .pl .bar { padding: 5px 6px; } .pl .btns { gap: 4px; margin: 0 auto; } .pl.mini button { padding: 4px 8px; } }
@media (prefers-reduced-motion: reduce) { .pl .bar { transition: none; } }`;
  const addCss = d => { const s = d.createElement('style'); s.textContent = CSS; d.head.appendChild(s); };
  addCss(document);

  const canPip = () => 'documentPictureInPicture' in window && window.top === window;
  const canFull = () => !!(document.fullscreenEnabled && Element.prototype.requestFullscreen);

   
  function make(d, kind) {
    const mk = (t, c, x) => { const e = d.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    const b = mk('div', 'pl ' + kind);
    b.style.setProperty('--pl-font', getComputedStyle(document.body).fontFamily);
    b.setAttribute('role', 'region'); b.setAttribute('aria-label', '車窓');
    const cv = mk('canvas'); cv.setAttribute('aria-label', 'この列車の窓から見えるはずの風景');
    const tag = mk('p', 'tag', '推定表示'), bar = mk('div', 'bar'), txt = mk('div', 'txt'), name = mk('b'), now = mk('span'), btns = mk('div', 'btns');
    txt.append(name, now); bar.append(txt, btns);
    const btn = (x, f) => { const e = mk('button', '', x); e.type = 'button'; e.addEventListener('click', ev => { ev.stopPropagation(); f(); }); btns.append(e); return e; };
    btn('反対の窓', () => R.flipWin());
    let snd = null; if (window.railSound) snd = btn('音', () => { railSound.set(!railSound.on); paint(); });
    if (kind === 'full') btn('小窓にする', mini);
    if (kind === 'mini') btn('全画面', full);
    if (kind !== 'pip small-ok') btn(kind === 'full' ? '全画面をやめる' : '閉じる', close);
    const end = mk('div', 'end'), endT = mk('p'), again = mk('button', '', '別の列車に乗る'); again.type = 'button'; end.hidden = true;
    again.addEventListener('click', ev => { ev.stopPropagation(); $('pickBtn').click(); }); const quit = mk('button', '', '閉じる'); quit.type = 'button'; quit.addEventListener('click', ev => { ev.stopPropagation(); close(); }); const two = mk('div', 'btns'); two.style.justifyContent = 'center'; two.append(again, quit); end.append(endT, two);
    b.append(cv, tag, bar, end);
    if (kind === 'mini') for (const c of ['nw', 'ne', 'sw', 'se']) { const g = mk('i', 'grip ' + c); g.dataset.c = c; b.append(g); }
    el = { cv, name, now, snd, end, endT, tag };
    for (const t of ['pointermove', 'pointerdown', 'focusin']) b.addEventListener(t, () => wake());
    if (kind !== 'full') b.addEventListener('pointerleave', () => { clearTimeout(idleT); idleT = setTimeout(() => b.classList.add('idle'), 500); });
    return b;
  }
  function wake() {
    if (!box) return; box.classList.remove('idle'); clearTimeout(idleT);
    const b = box; idleT = setTimeout(() => b.classList.add('idle'), IDLE);
  }
  function paint() {
    if (!mode || !el) return;
    const i = R.rideInfo;
    if (i) {
      lost = 0; el.end.hidden = true; box.classList.remove('over'); if (mode === 'mini' && tight() && i.id !== seenId) R.goAway(); seenId = i.id;
      const n = i.name, w = `${i.clock}  ${i.now}`; if (el.name.textContent !== n) el.name.textContent = n; if (el.now.textContent !== w) el.now.textContent = w;
    } else if (R.arrived) { el.endT.textContent = `終点の${R.arrived}に着きました`; el.end.hidden = false; box.classList.add('over'); }
    else if (++lost > 4) return close();    
    if (el.snd) el.snd.setAttribute('aria-pressed', railSound.on ? 'true' : 'false');
    cover();
  }
   
  function cover() {
    const a = $('winAway'), on = mode === 'mini' || mode === 'pip'; a.hidden = !on; $('winBtns').firstElementChild.hidden = on;
    if (on) { const w = $('win'), p = $('winBtns'); a.style.top = (w.offsetTop - p.offsetTop) + 'px'; a.style.height = w.offsetHeight + 'px'; }
  }
  function begin(kind, d, w) {
    mode = kind; hostW = w; lost = 0; seenId = '';
    R.setStage({ canvas: el.cv, ctx: el.cv.getContext('2d'), win: w, cover: kind === 'full', frame: kind === 'full' ? undefined : 'none' }, w);
    clearInterval(poll); poll = setInterval(paint, 400); paint(); wake();
  }
  function drop() {    
    const m = mode, b = box, p = pip; mode = ''; box = el = pip = null; clearInterval(poll); clearTimeout(idleT);
    if (!m) return;
    R.setStage(null, window);
    if (b) b.remove();
    if (p) try { p.close(); } catch (_) {   }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (lock) { lock.release().catch(() => {}); lock = null; }
    document.documentElement.style.overflow = '';
    cover();
  }
  function close() { const m = mode, i = R.rideInfo; drop(); if (m === 'mini' && tight() && i && i.away) R.comeBack(); if (m && !$('follow').hidden) (m === 'full' ? $('fullBtn') : $('miniBtn')).focus({ preventScroll: true }); }

  async function stay() { try { if (navigator.wakeLock && mode === 'full' && !document.hidden) lock = await navigator.wakeLock.request('screen'); } catch (_) {   } }
  function full() {
    if (mode === 'full' || !R.rideInfo) return;
    drop(); box = make(document, 'full'); document.body.append(box); document.documentElement.style.overflow = 'hidden';
    begin('full', document, window); stay();
    if (canFull()) box.requestFullscreen({ navigationUI: 'hide' }).then(() => { if (matchMedia('(pointer: coarse)').matches && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => {});    
  }
  async function mini() {
    if (mode === 'pip' || mode === 'mini' || opening || !R.rideInfo) return;
    if (canPip()) {
      opening = true;
      try {
        const w = await documentPictureInPicture.requestWindow({ width: 480, height: 270 });
        drop(); pip = w; addCss(w.document); w.document.title = '車窓'; w.document.documentElement.lang = 'ja';
        box = make(w.document, 'pip small-ok'); w.document.body.style.margin = '0'; w.document.body.append(box);
        w.addEventListener('pagehide', () => { if (pip === w) drop(); });
        w.addEventListener('keydown', e => { if (e.key === 'Escape') drop(); });
        begin('pip', w.document, w); return;
      } catch (_) {   } finally { opening = false; }
    }
    drop(); box = make(document, 'mini'); document.body.append(box); place(load()); drag(box); begin('mini', document, window);
  }

   
  let at = null;
  function load() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (_) {   }
    if (o && [o.x, o.y, o.w, o.h].every(Number.isFinite)) return o;
    const w = Math.min(420, innerWidth * .68, innerHeight * .88), h = w * 9 / 16; return { x: innerWidth - w - 16, y: innerWidth <= 640 ? innerHeight - h - 200 : 64, w, h };    
  }
  function place(o) {
    const w = Math.max(MINW, Math.min(innerWidth - 8, o.w)), h = Math.max(MINH, Math.min(innerHeight - 8, o.h));
    at = { w, h, x: Math.max(4, Math.min(innerWidth - w - 4, o.x)), y: Math.max(4, Math.min(innerHeight - h - 4, o.y)) };
    Object.assign(box.style, { left: at.x + 'px', top: at.y + 'px', width: at.w + 'px', height: at.h + 'px' });
  }
  function drag(b) {
    let s = null;
    b.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button')) return;
      s = { id: e.pointerId, px: e.clientX, py: e.clientY, o: at, c: e.target.dataset.c || '' }; b.setPointerCapture(e.pointerId); e.preventDefault();
    });
    b.addEventListener('pointermove', e => {
      if (!s || e.pointerId !== s.id) return;
      const dx = e.clientX - s.px, dy = e.clientY - s.py, o = s.o, c = s.c;
      if (!c) return place({ ...o, x: o.x + dx, y: o.y + dy });
      const L = c[1] === 'w', T = c[0] === 'n', w = Math.max(MINW, Math.min(L ? o.x + o.w - 4 : innerWidth - o.x - 4, o.w + (L ? -dx : dx))), h = Math.max(MINH, Math.min(T ? o.y + o.h - 4 : innerHeight - o.y - 4, o.h + (T ? -dy : dy)));
      place({ w, h, x: L ? o.x + o.w - w : o.x, y: T ? o.y + o.h - h : o.y });
    });
    const up = e => { if (!s || e.pointerId !== s.id) return; s = null; try { localStorage.setItem(KEY, JSON.stringify(at)); } catch (_) {   } };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('dblclick', e => { if (!e.target.closest('button')) full(); });
  }
  addEventListener('resize', () => { if (mode === 'mini') place(at); if (mode) cover(); });

  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && mode === 'full' && !opening) close(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) stay(); });
   
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const f = e.key === 'f' || e.key === 'F';
    if (e.key === 'Escape' && (mode === 'full' || mode === 'mini')) close(); else if (f && mode === 'full') close(); else if (f && R.rideInfo) full(); else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  $('fullBtn').onclick = full; $('miniBtn').onclick = mini; $('miniBack').onclick = close; $('winBtns').hidden = false;
  window.railPlayer = { full, mini, close, get mode() { return mode; }, get outside() { return mode === 'pip'; } };
})();
