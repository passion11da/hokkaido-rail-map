

(() => {
  'use strict';
  const P = window.RailSceneryParts;
  const SIZES = [32, 64, 128, 256, 512], BUDGET_MS = 1, PIXEL_CAP = 14e6;    
  const cache = new Map();    
  const probe = document.createElement('canvas').getContext('2d');    
  let pixels = 0, tick = 0, spent = 0, frameAt = 0, baked = 0, misses = 0, budget = BUDGET_MS;
  const seedOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rndOf = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

   
  function frame(budgetMs) { tick++; spent = 0; baked = 0; frameAt = performance.now(); budget = budgetMs || BUDGET_MS; }

  function bake(name, variant, hpx, aspect, lightKey, paint) {
    let size = SIZES[SIZES.length - 1]; for (const s of SIZES) if (s >= hpx) { size = s; break; }
    const key = name + '|' + variant + '|' + size + '|' + lightKey, hit = cache.get(key);
    if (hit) { hit.at = tick; return hit.cv; }
    if (spent > budget) {    
      misses++;
      for (const s of SIZES) { const alt = cache.get(name + '|' + variant + '|' + s + '|' + lightKey); if (alt && (s >= size / 2 || (s >= size / 4 && !P.warming))) { alt.at = tick; return alt.cv; } }
      return standIn(name, variant, size);
    }
    const t0 = performance.now(), w = Math.max(2, Math.round(size * aspect)), cv = document.createElement('canvas');
    cv.width = w; cv.height = size;
    const g = cv.getContext('2d');
    try { paint(g, w, size, rndOf(seedOf(name + '|' + variant))); } catch (e) { if (window.console) console.error('bake', name, e); }
    probe.drawImage(cv, 0, 0, 1, 1);    
    cache.set(key, { cv, px: w * size, at: tick }); pixels += w * size; baked++;
    let rs = recent.get(name); if (!rs) recent.set(name, rs = []); rs.unshift({ v: variant, size, cv }); if (rs.length > 8) rs.pop();
    spent += performance.now() - t0;
    evict();
    return cv;
  }
   
   
  const recent = new Map();
  function standIn(name, variant, size) {
    const rs = recent.get(name); if (!rs || P.warming) return null; let best = null, bs = -1;
    for (const r of rs) { if (r.size < size / 2) continue; const s = (r.v === variant ? 4 : 0) + (r.size >= size ? 2 : 1); if (s > bs) { bs = s; best = r; } }
    return best && best.cv;
  }
  P.bakeForget = () => recent.clear();
  P.bakeMissed = () => misses;
  function evict() {
    if (pixels > PIXEL_CAP) {    
      const old = [...cache.entries()].sort((a, b) => a[1].at - b[1].at);
      for (const [k, v] of old) { if (pixels <= PIXEL_CAP * .7 || v.at === tick) break; cache.delete(k); pixels -= v.px; }
    }
  }
   
   
  function bakeExact(key, w, h, paint) {
    const hit = cache.get(key);
    if (hit) { hit.at = tick; return hit.cv; }
    if (spent > budget) { misses++; return null; }
    const t0 = performance.now(), cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    try { paint(cv.getContext('2d'), w, h); } catch (e) { if (window.console) console.error('bakeExact', key, e); }
    probe.drawImage(cv, 0, 0, 1, 1);
    cache.set(key, { cv, px: w * h, at: tick }); pixels += w * h; baked++;
    spent += performance.now() - t0;
    evict();
    return cv;
  }
   
   
  function flipped(sp) {
    let fl = sp.__flip;
    if (!fl) {
      fl = document.createElement('canvas'); fl.width = sp.width; fl.height = sp.height;
      const g = fl.getContext('2d'); g.translate(sp.width, 0); g.scale(-1, 1); g.drawImage(sp, 0, 0);
      sp.__flip = fl;
    }
    return fl;
  }
  function put(c, sp, x, y, hpx, flip) {
    const w = hpx * sp.width / sp.height;
    c.drawImage(flip ? flipped(sp) : sp, x - w / 2, y - hpx, w, hpx);
  }
  P.bake = bake; P.bakeExact = bakeExact; P.put = put; P.flipped = flipped; P.bakeFrame = frame;
  P.bakeStats = () => ({ count: cache.size, pixels, bakedThisFrame: baked, misses });
})();
