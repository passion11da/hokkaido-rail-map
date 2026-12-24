

(() => {
  'use strict';
  const P = window.RailSceneryParts;
  const CH = '.HFLDPVK';                  
  const NUM = {}; for (let i = 0; i < CH.length; i++) NUM[CH[i]] = i;
  const OUT = ['', 'H', 'F', 'L', 'D', 'P', 'V', 'K'];
  const box = {};                         

  function unpack(o) {
    const n = o.n | 0, urb = new Uint8Array(n * 14), did = new Uint8Array(n);
    (o.urb || []).forEach((s, c) => {
      if (c >= 14) return;
      let i = 0;
      const re = /(\D)(\d*)/g;
      let m;
      while ((m = re.exec(s)) && i < n) {
        const v = NUM[m[1]] || 0, k = m[2] ? +m[2] : 1;
        for (let j = 0; j < k && i < n; j++, i++) urb[i * 14 + c] = v;
      }
    });
    for (const [a, b] of o.did || []) for (let i = Math.max(0, a); i < Math.min(n, b); i++) did[i] = 1;
    return {
      n,
      urb: (i, side, k) => { i = i | 0; return i >= 0 && i < n && side >= 0 && side < 2 && k >= 0 && k < 7 ? OUT[urb[i * 14 + side * 7 + k]] : ''; },
      did: i => { i = i | 0; return i >= 0 && i < n && did[i] === 1; },
      lakes: (o.lakes || []).slice(),
      airports: (o.airports || []).slice(),
    };
  }

  window.RAIL_SCENERY_X = (id, o) => {
    try { box[id] = unpack(o); } catch (e) { box[id] = false; }
  };

  P.extra = routeId => {
    if (!routeId) return null;
    const v = box[routeId];
    if (v === undefined) {
      box[routeId] = null;
      const s = document.createElement('script');
      s.src = 'data/scenery_x/' + encodeURIComponent(routeId) + '.js';
      s.onerror = () => { box[routeId] = false; };
      document.head.appendChild(s);
      return null;
    }
    return v || null;
  };
})();
