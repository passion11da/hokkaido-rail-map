

(() => {
  'use strict';
  const R = window.rail, AC = window.AudioContext || window.webkitAudioContext;
  if (!R || !AC) return;
  const ELECTRIC = new Set(['ltd-asahikawa', 'ltd-muroran', 'airport', 'special-airport', 'kukan-airport', 'hakodate-sapporo-area', 'otaru-local', 'teine-local',
    'short-teine', 'ebetsu-local', 'iwamizawa-local', 'chitose-local', 'sapporo-chitose', 'kitahiroshima-local', 'tomakomai-chitose-local', 'sassho', 'ainosato-local',
    'hakodate-north', 'takikawa-local', 'asahikawa-local', 'muroran-east', 'muroran-branch', 'hakodate-liner', 'shinkansen', 'e-airport', 'e-sapporo-local']);
  const isElectric = r => ELECTRIC.has(r.id) || r.kind === 'subway' || r.kind === 'tram' || r.kind === 'shinkansen';
  const JOINT = 25, AXLES = [0, 2.1, 4.8, 6.9], AXLE_GAIN = [.75, 1, .6, .85];    

  let joints = 0, ctx = null, N = null, on = false, timer = 0, last = 0, acc = 0, prevV = 0, wasStopped = true, curId = null;
  try { on = localStorage.getItem('rail-sound') === '1'; } catch (_) {   }

  function noiseBuffer(sec, brown) {
    const b = ctx.createBuffer(1, Math.round(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0);
    let v = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { v = (v + .02 * w) / 1.02; d[i] = v * 3.5; } else d[i] = w; }
    return b;
  }
  function loop(buf) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }
  function gain(v, to) { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }
  function filt(type, f, q, to) { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; if (to) x.connect(to); return x; }

  

  const BANDS = [50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300];
  const SPEC = {    
    dRun:  [-27.3, -19.3, -12.6, -12.6, -4.6, -0.8, -4.7, -5.9, -5.8, -6.4, -3.3, -5.7, -6.4, -9.3, -12.5, -17.3, -22.7, -20.5, -20.2, -29.8, -55.4, -73.0],    
    dExp:  [-12.4, -11.4, -6.0, -0.1, 0.0, -3.5, -2.6, -6.1, -4.9, -11.8, -13.0, -14.6, -12.8, -9.2, -16.7, -17.6, -19.2, -18.4, -20.2, -24.2, -31.2, -32.2],     
    dIdle: [-17.1, -12.2, -9.4, -4.1, -2.7, -2.5, -8.5, -5.5, 0.0, -10.2, -7.3, -12.3, -8.5, -9, -13.6, -13.8, -13.1, -17.1, -19.3, -21.2, -27.3, -31.1],        
    eRun:  [-1.8, -5.6, -5.8, -2.0, 0.0, -0.3, -1.2, -10.0, -9.1, -8.1, -4.7, -6.4, -8.2, -8.6, -10.9, -14.3, -13.8, -19.6, -24.4, -27.7, -27.1, -27.6],        
    eStop: [0.0, -8.3, -9.0, -2.9, -5.0, -7.2, -9.6, -13.3, -14.0, -17.7, -16.9, -15.4, -16.0, -16.7, -21.4, -24.2, -24.8, -25.7, -28.7, -30.3, -31.0, -31.2],    
  };
   
  const CAL = { e: [13.5, 10.5, 15.4, 8.5, 13.6, 5.3, -2.4, -20.0, -6.7, 18.7, 19.0, 19.5, 19.7, 19.4, 18.0, 18.8, 17.1, -6.3, -10.1, -8.3, 16.6, 15.6], d: [-20.0, -9.4, -0.4, -6.4, -0.4, 3.3, -20.0, -15.2, 7.9, 10.5, 9.1, 9.8, 9.2, 7.7, 4.5, -4.5, -20.0, 8.5, 7.4, -20.0, 0.0, 0.0] };
  const bandGain = (db, c) => Math.sqrt(Math.pow(10, db / 10) / c) * 18;    

  const IDLE_CYCLE = 7;    
  function engineCycle() {
    const sr = ctx.sampleRate, n = Math.round(sr / IDLE_CYCLE), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    const fires = [[0, 1], [1 / 3, .72], [2 / 3, .86]], modes = [[110, .9, 34], [172, .7, 26], [262, .45, 18], [520, .18, 9]];    
    for (const [at, amp] of fires) {
      const s0 = Math.round(at * n);
      for (let k = 0; k < n; k++) {
        const t = k / sr; let v = 0;
        for (const [f, a, dk] of modes) v += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-dk * t * 1.6);
        v += (Math.random() * 2 - 1) * .25 * Math.exp(-t * 160);    
        d[(s0 + k) % n] += amp * v;
      }
    }
    let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] /= m;
    return b;
  }

  function build() {
    ctx = new AC();
    const master = gain(0, ctx.destination), tunnel = filt('lowpass', 8000, 0, master);
    const white = noiseBuffer(4, false), src = loop(white), bedG = gain(0, tunnel);
    const bed = BANDS.map(c => { const q = c < 200 ? 1.6 : 4.3, f = filt('bandpass', c, q), f2 = filt('bandpass', c, q), g = gain(0, bedG); src.connect(f); f.connect(f2); f2.connect(g); return g; });    
     
    const humG = gain(0, tunnel), h1 = ctx.createOscillator(), h3 = ctx.createOscillator();
    h1.frequency.value = 100; h3.frequency.value = 300; h1.connect(humG); h3.connect(gain(.35, humG)); h1.start(); h3.start();
     
     
     
    const engG = gain(0, tunnel), eng = ctx.createBufferSource(); eng.buffer = engineCycle(); eng.loop = true;
    eng.connect(filt('lowpass', 1200, .5, engG)); eng.start();
    N = { master, tunnel, bedG, bed, humG, engG, eng, white };
  }

  const ramp = (p, v, t = .25) => p.setTargetAtTime(v, ctx.currentTime, t);
  let shape = '';
  function setShape(key, mixKey, m) {    
    const k = key + (mixKey ? '+' + mixKey + Math.round(m * 10) : ''); if (k === shape) return; shape = k;
    const cal = CAL[key[0]] || CAL.d;
    N.bed.forEach((g, i) => { const d = (mixKey ? SPEC[key][i] * (1 - m) + SPEC[mixKey][i] * m : SPEC[key][i]) + cal[i]; ramp(g.gain, bandGain(d, BANDS[i]), .6); });
  }
  function thump(at, g) {    
    const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(230, at); o.frequency.exponentialRampToValueAtTime(160, at + .05);
    e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(g, at + .003); e.gain.exponentialRampToValueAtTime(.001, at + .09);
    o.connect(e); e.connect(N.tunnel); o.start(at); o.stop(at + .11);
    const s = ctx.createBufferSource(); s.buffer = N.white; const bp = filt('bandpass', 320, .9), e1 = ctx.createGain();
    e1.gain.setValueAtTime(0, at); e1.gain.linearRampToValueAtTime(g * .9, at + .003); e1.gain.exponentialRampToValueAtTime(.001, at + .07);
    s.connect(bp); bp.connect(e1); e1.connect(N.tunnel); s.start(at, Math.random()); s.stop(at + .09);
    const s2 = ctx.createBufferSource(); s2.buffer = N.white; const hp = filt('highpass', 2400, .8), e2 = ctx.createGain();
    e2.gain.setValueAtTime(0, at); e2.gain.linearRampToValueAtTime(g * .07, at + .002); e2.gain.exponentialRampToValueAtTime(.0005, at + .03);
    s2.connect(hp); hp.connect(e2); e2.connect(N.tunnel); s2.start(at, Math.random()); s2.stop(at + .05);
  }
  function hiss(at) {    
    const s = ctx.createBufferSource(); s.buffer = N.white; const hp = filt('highpass', 3200, .5), e = ctx.createGain();
    e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(.07, at + .05); e.gain.exponentialRampToValueAtTime(.001, at + .9);
    s.connect(hp); hp.connect(e); e.connect(N.tunnel); s.start(at); s.stop(at + 1);
  }

  function tick() {
    if (!ctx || !on) return;
    const now = performance.now(), dt = Math.min(.25, (now - (last || now)) / 1000); last = now;
    const st = R.state, f = st.follow, t = f && R.trains.find(x => x.id === f.id);
    if (!t) { ramp(N.master.gain, 0, .4); curId = null; return; }
    if (t.id !== curId) { curId = t.id; acc = 0; prevV = t.v; wasStopped = t.stopped; }
    ramp(N.master.gain, .7, .6);
    const v = t.stopped ? 0 : t.v, ms = v / 3.6, x = Math.min(1, v / 110), accel = Math.max(0, Math.min(1, (v - prevV) / (dt || 1) / 3)); prevV += (v - prevV) * .2;
    const elec = isElectric(t.r), city = t.r.kind === 'subway', express = t.r.kind === 'express';
    let inTunnel = city;
    try { inTunnel = city || (window.RailScenery && RailScenery.words(t, 0) === 'トンネルの中'); } catch (_) {   }
    ramp(N.tunnel.frequency, inTunnel ? 1200 : 9000, .4);
     
    const seg = Math.floor(t.d / .8), hsh = (((seg + 1) * 2654435761) ^ (t.r.id.length * 97 + t.r.id.charCodeAt(0) * 31)) >>> 0;
    const coast = !accel && v > 30 && ((hsh >>> 10) % 10) < 4;    
    if (elec) {
      setShape('eStop', 'eRun', Math.min(1, v / 40));
      ramp(N.bedG.gain, (.10 + .55 * x) * (inTunnel ? 1.6 : 1), .5);
      ramp(N.humG.gain, (t.stopped ? .015 : .03) + .1 * accel, .4);
      ramp(N.engG.gain, 0);
    } else {
      setShape('dIdle', express ? 'dExp' : 'dRun', Math.min(1, v / 30));
      ramp(N.bedG.gain, (.12 + .5 * x) * (inTunnel ? 1.6 : 1), .5);
       
      const cyc = !v || coast ? 7 + (coast ? 1 : 0) : 12 + 2.5 * accel + v * .012;
      ramp(N.eng.playbackRate, cyc / IDLE_CYCLE, 1.1);
      ramp(N.engG.gain, !v ? .1 : coast ? .045 : .055 + .06 * accel, 1);
      ramp(N.humG.gain, 0);
    }
     
     
     
    const jointed = (hsh % 1000) / 1000 < (express ? .1 : elec ? .25 : .3);
    if (ms > .5 && !city && jointed) {
      acc += ms * dt;
      while (acc >= JOINT) {
        acc -= JOINT; const base = ctx.currentTime + .03 + Math.max(0, -acc / ms), g = .08 + .09 * x;
        joints++; for (let i = 0; i < AXLES.length; i++) thump(base + AXLES[i] / ms, g * AXLE_GAIN[i]);
      }
    }
     
    const nr = window.RailSceneryParts && RailSceneryParts.near, fresh = nr && now - nr.t < 400 && R.state.speed <= 5;
    if (fresh && nr.gate != null && Math.abs(nr.gate) < 190 && ctx.currentTime > (N.bellAt || 0) - .05) {
      const s = nr.gate, dop = 1 + (s > 0 ? 1 : -1) * Math.min(.12, ms / 340) * Math.min(1, Math.abs(s) / 12), g = .07 / (1 + (s / 38) * (s / 38)) * (inTunnel ? .2 : 1), at = Math.max(ctx.currentTime + .02, N.bellAt || 0); N.bellAt = at + .42 / dop; N.bellN = (N.bellN || 0) + 1;
      if (g > .002) for (const [h, a] of [[1, 1], [2.02, .28]]) { const o = ctx.createOscillator(), e = gain(0, N.tunnel); o.frequency.value = (N.bellN & 1 ? 735 : 690) * h * dop; o.connect(e); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(g * a, at + .006); e.gain.exponentialRampToValueAtTime(.0004, at + .34); o.start(at); o.stop(at + .36); }
    }
    if (!N.passG) { N.passG = gain(0, N.tunnel); const s = loop(N.white); s.connect(filt('bandpass', 420, .5, N.passG)); }
    ramp(N.passG.gain, fresh ? .55 * nr.pass * x : 0, .09);
    if (t.stopped && !wasStopped) hiss(ctx.currentTime + .05);
    wasStopped = t.stopped;
  }

  function setOn(v) {
    on = !!v;
    try { localStorage.setItem('rail-sound', on ? '1' : '0'); } catch (_) {   }
    if (on) { if (!ctx) build(); ctx.resume(); last = 0; if (!timer) timer = setInterval(() => { try { tick(); } catch (e) {   } }, 50); }
    else if (ctx) { ramp(N.master.gain, 0, .15); setTimeout(() => { if (!on && ctx) ctx.suspend(); }, 600); }
     
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; if (document.hidden) ctx.suspend(); else { last = 0; ctx.resume(); } });
  const b = document.getElementById('soundBtn'); if (b) { b.textContent = on ? '音を消す' : '音を出す'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  const b = document.getElementById('soundBtn');
  if (b) { b.hidden = false; b.textContent = '音を出す'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => setOn(!on); }
   
  if (on) { on = false; const go = () => { removeEventListener('pointerdown', go); removeEventListener('keydown', go); setOn(true); }; addEventListener('pointerdown', go); addEventListener('keydown', go); }
  window.railSound = { set: setOn, get on() { return on; }, get joints() { return joints; }, tap() { if (!ctx) return null; const d = ctx.createMediaStreamDestination(); N.master.connect(d); return d.stream; } };    
})();
