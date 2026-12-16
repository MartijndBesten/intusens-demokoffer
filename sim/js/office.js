/* =====================================================================
   Kantoor (2.5D canvas) met IntuSens DALI-2 Broadcast-gedrag · v2.
   Principeweergave: fictief modern kantoor, geen lichtberekening.
   De hele werkdag wordt vooraf doorgerekend (calc); beeld, statusregels en
   tijdlijn lezen dezelfde uitkomst en lopen daardoor altijd gelijk.
   Gedrag volgens [DK]: aanwezigheid + lichtdrempel → alle armaturen samen
   (één groep); dimniveau volgt het daglicht; na de nalooptijd basislicht of
   uit; modus S: aan met de pulsdrukknop. Input Devices melden alleen.
   Switch-uitgave (window.VAR.sw): schakelt 230 V, aan = 100 %, geen basislicht;
   een Extension (modus E) meldt beweging via klem T aan de hoofdsensor.
   Detectie in de simulatie: radiaal bereik (leidend) [M].
   ===================================================================== */
(function () {
  'use strict';
  var IS = window.IS;
  var cv = document.getElementById('office'), ctx = cv.getContext('2d');
  var tlc = document.getElementById('tl'), tctx = tlc.getContext('2d');
  var CW = cv.width, CH = cv.height;
    var view = 'iso', proj = null;
  // 3D-weergave (Three.js, lokaal gebundeld); zonder WebGL valt de tool terug op de getekende 2,5D-weergave
  var c3 = document.getElementById('office3d'), O3 = window.OFFICE3D, use3 = false, layoutV = 0, orb = null, tick = 0;
  try { use3 = !!(O3 && c3 && O3.init(c3, CW, CH)); } catch (e) { use3 = false; }
  function in3d() { return use3 && O3.ok && view === 'iso'; }
  if (!use3) { view = 'top'; var b3 = document.getElementById('oIso'); b3.disabled = true; b3.title = '3D vraagt WebGL; de plattegrond werkt altijd'; b3.classList.remove('on'); document.getElementById('oTop').classList.add('on'); }

  var T0 = 7 * 60 + 30, T1 = 18 * 60 + 45, DT = 0.05, V = 4;     // V: loopsnelheid in m per simulatieminuut (principe)
  var N = Math.round((T1 - T0) / DT);
  var sim = { t: T0, rate: 30, run: true, day: 70, shown: 0, presses: [] };
  // vaste dagindeling (principe): binnenkomst, lunch buiten het kantoor, terugkomst, vertrek
  var DAY = { arr: 8 * 60, lunch0: 12 * 60, lunch1: 13 * 60, leave: 17 * 60 }, XOUT = -1.9, GEST = 0.55;
  var R = { ctl: new Uint8Array(N + 1), lvl: new Uint8Array(N + 1), det: new Uint32Array(N + 1), occ: new Uint8Array(N + 1), lv0: new Uint8Array(N + 1), ev: [] };
  var fields = true;
  var hover = -1;
  var people = [], seats = [], desks = [], extras = [], meet = null, doorY = 0, dirty = true, drag = null;
  var CTL = ['off', 'on', 'basic'];

  /* ---------- kleuren per thema ---------- */
  function dark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function pal() {
    var p = dark() ? {
      bg: '#171D25', floor: '#333A43', tile: 'rgba(255,255,255,.035)', grid: 'rgba(255,255,255,.16)', wall: '#AEB6BF', glass: '#5E7388', line: '#7C8792',
      desk: '#D5D9DD', mon: '#0F1317', monLit: '#9CC4EA', chair: '#5B6672', div: '#8A949E', cab: '#C3C8CD', plant: '#5E8463', ink: '#E6EAEE', ink2: '#9AA3AD',
      fig: '#C3CAD2', head: '#EEF1F4', visit: '#8CC2EE', bc: '#4097DB', ipd: '#8CC2EE', warn: '#FF5C8A', night: 'rgba(4,8,14,', lumOff: '#4A535D', lumEdge: '#C9CFD6'
    } : {
      bg: '#F6F6F6', floor: '#E3E5E7', tile: 'rgba(0,0,0,.035)', grid: 'rgba(40,50,60,.20)', wall: '#3B4046', glass: '#BFD6E8', line: '#8A9199',
      desk: '#FFFFFF', mon: '#2B3038', monLit: '#4097DB', chair: '#B4BAC0', div: '#8A9199', cab: '#F4F4F2', plant: '#A9C2AC', ink: '#000000', ink2: '#6B6E6B',
      fig: '#5B6672', head: '#2B3038', visit: '#4097DB', bc: '#072D78', ipd: '#4097DB', warn: '#C80A46', night: 'rgba(24,38,66,', lumOff: '#FFFFFF', lumEdge: '#5B6168'
    };
    if (window.VAR && window.VAR.ipd) p.bc = p.ipd;      // alle sensoren zijn gelijkwaardige Input Devices
    return p;
  }
  var IPDV = !!(window.VAR && window.VAR.ipd);
  var C = pal();

  /* ---------- projectie ---------- */
  function setup() {
    var r = IS.room(), W = r.W, D = r.D, k = Math.min((CW - 260) / W, (CH - 236) / D);
    proj = { k: k, ox: (CW - W * k) / 2, oy: 92 + (CH - 220 - D * k) / 2 };
  }
  function P(x, y, z) {
    if (in3d()) return O3.project(x, y, z || 0);
    if (!proj) setup();
    return [proj.ox + x * proj.k, proj.oy + y * proj.k];
  }
  function plane() { ctx.setTransform(proj.k, 0, 0, proj.k, proj.ox, proj.oy); }
  function flat() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
  function unplane(sx, sy, z) {
    if (in3d()) return O3.unproject(sx, sy, z);
    if (!proj) setup();
    return [(sx - proj.ox) / proj.k, (sy - proj.oy) / proj.k];
  }
  /* ---------- inrichting: modern kantoor (fictief) ---------- */
  function furnish() {
    var r = IS.room(), W = r.W, D = r.D;
    seats = []; desks = []; extras = []; meet = null; doorY = D - 1.2;
    var aisle = doorY;
    if (W >= 9 && D >= 5) {
      var yc = Math.max(1.75, Math.min(D - 3.05, (D - 1.9) / 2 + 0.2)), cx = W - 2.0;
      meet = { x0: cx - 1.2, x1: cx + 1.2, y0: yc - 0.55, y1: yc + 0.55, chairs: [] };
      [[cx - 0.6, yc - 1.0, 1], [cx + 0.6, yc - 1.0, 1], [cx - 0.6, yc + 1.0, -1], [cx + 0.6, yc + 1.0, -1]].forEach(function (c) {
        meet.chairs.push({ x: c[0], y: c[1], face: c[2], meet: true, nodes: c[2] < 0 ? [[c[0], aisle], [c[0], c[1]]] : null });
      });
    }
    var wx0 = 1.3, wx1 = meet ? W - 4.0 : W - 0.8, lane = wx0 - 0.5;
    var nd = Math.max(1, Math.min(8, Math.floor((wx1 - wx0) / 1.6))), usable = D - 1.9, rows = Math.floor(usable / 3.4);
    function seat(x, y, face, nodes, desk) { var s = { x: x, y: y, face: face, nodes: nodes, desk: desk }; seats.push(s); return s; }
    if (rows < 1) {                      // smalle ruimte: één rij werkplekken langs het raam
      for (var i = 0; i < nd; i++) {
        var d0 = { x0: wx0 + i * 1.6, x1: wx0 + (i + 1) * 1.6, y0: 0.55, y1: 1.35, face: -1 }; desks.push(d0);
        seat(d0.x0 + 0.8, 1.8, -1, [[d0.x0 + 0.8, aisle], [d0.x0 + 0.8, 1.8]], d0);
      }
    } else {
      var ys0 = 0.5 + (usable - rows * 3.4) / 2;
      for (var rw = 0; rw < rows; rw++) {
        var ys = ys0 + rw * 3.4, y0 = ys + 0.9, ym = y0 + 0.8, y1 = y0 + 1.6, yb = ys + 3.4;
        extras.push({ t: 'div', x0: wx0, x1: wx0 + nd * 1.6, y: ym });
        for (var j = 0; j < nd; j++) {
          var x0 = wx0 + j * 1.6, xm = x0 + 0.8;
          var dt = { x0: x0, x1: x0 + 1.6, y0: y0, y1: ym, face: 1 }, db = { x0: x0, x1: x0 + 1.6, y0: ym, y1: y1, face: -1 };
          desks.push(dt, db);
          seat(xm, ys + 0.45, 1, [[lane, aisle], [lane, ys], [xm, ys], [xm, ys + 0.45]], dt);
          seat(xm, y1 + 0.45, -1, yb >= aisle - 0.4 ? [[xm, aisle], [xm, y1 + 0.45]] : [[lane, aisle], [lane, yb], [xm, yb], [xm, y1 + 0.45]], db);
        }
      }
    }
    if (doorY - 1.5 > 1.2) extras.push({ t: 'cab', h: 1.05, x0: 0.04, x1: 0.48, y0: Math.max(0.5, doorY - 4.4), y1: doorY - 1.4 });
    if (W >= 6) extras.push({ t: 'plant', x: W - 0.5, y: 0.5 });

    // medewerkers: één per werkplek (maximaal 12), met een vaste dagindeling. Niemand komt erbij door een knop.
    var n = Math.max(1, Math.min(12, seats.length)), pick = [];
    for (var q = 0; q < n; q++) pick.push(seats[Math.floor((q + 0.5) * seats.length / n)]);
    var cab = extras.filter(function (e) { return e.t === 'cab'; })[0];
    var cabSpot = cab ? { stand: true, face: 0, nodes: [[lane, aisle], [lane, (cab.y0 + cab.y1) / 2]] } : null;
    people = pick.map(function (s, i) {
      var stays = [{ t: DAY.arr + i * 0.3, spot: s }];
      if (cabSpot && i % 3 === 1) { var t1 = 9 * 60 + 35 + i * 9; stays.push({ t: t1, spot: cabSpot }, { t: t1 + 3.2, spot: s }); }
      stays.push({ t: DAY.lunch0 + i * 0.25, spot: null }, { t: DAY.lunch1 + i * 0.3, spot: s });
      if (cabSpot && i % 3 === 2) { var t2 = 14 * 60 + 40 + i * 6; stays.push({ t: t2, spot: cabSpot }, { t: t2 + 3.2, spot: s }); }
      // kort overleg aan de vergadertafel (twee collega's, een half uur)
      if (meet && n >= 2 && i < 2) { var tm = 10 * 60 + 30 + i * 0.4; stays.splice(i % 3 === 1 && cabSpot ? 3 : 1, 0, { t: tm, spot: meet.chairs[2 + i] }, { t: tm + 30, spot: s }); }
      var p = { id: i, segs: track(stays, DAY.leave + i * 0.25), ins: [], moves: [] };
      // zittend werk: af en toe een kleine, natuurlijke beweging (reiken, draaien, rekken); vaste reeks per persoon
      var seed = 977 + i * 131; function rnd() { seed = (seed * 16807) % 2147483647; return (seed & 0xffff) / 0xffff; }
      p.segs.forEach(function (g) {
        if (g.enter) p.ins.push(g.t0 + 0.45);
        if (!g.sit) return;
        for (var t = g.t0 + 1.5 + rnd() * 3; t < g.t1 - GEST - 0.3; t += 2.5 + rnd() * 4) p.moves.push({ t: t, kind: Math.floor(rnd() * 3) });
      });
      return p;
    });
    dirty = true; layoutV++;
  }
  // stays: [{t, spot|null (= even weg)}]; levert bewegingssegmenten in simulatietijd
  function track(stays, tLeave) {
    var segs = [], t = stays[0].t, pos = [XOUT, doorY], cur = null;
    function rest(t0, t1) { segs.push({ t0: t0, t1: t1, x0: pos[0], y0: pos[1], x1: pos[0], y1: pos[1], sit: cur.stand ? null : cur, stand: cur.stand ? cur : null }); }
    function walk(pts, enter) { pts.forEach(function (pt, i) { var d = Math.hypot(pt[0] - pos[0], pt[1] - pos[1]); if (d > 0.01) { segs.push({ t0: t, t1: t + d / V, x0: pos[0], y0: pos[1], x1: pt[0], y1: pt[1], enter: enter && i === 0 }); t += d / V; pos = pt; } }); }
    function goto(spot) {
      if (cur) walk(cur.nodes.slice().reverse().slice(1));
      if (spot) { if (!cur) walk([[0.5, doorY]], true); walk(spot.nodes); }
      else { walk([[0.5, doorY], [XOUT, doorY]]); pos = [XOUT, doorY]; }
      cur = spot;
    }
    for (var i = 0; i < stays.length; i++) {
      if (stays[i].t > t) { if (cur) rest(t, stays[i].t); t = stays[i].t; }
      goto(stays[i].spot);
    }
    if (tLeave > t && cur) { rest(t, tLeave); t = tLeave; }
    if (cur) goto(null);
    return segs;
  }
  function posAt(p, t) {
    var s = p.segs, n = s.length;
    if (!n || t < s[0].t0 || t >= s[n - 1].t1) return null;
    var i = p._i || 0; if (i >= n || s[i].t0 > t) i = 0;
    while (i < n - 1 && s[i].t1 <= t) i++;
    p._i = i; var g = s[i];
    if (t < g.t0) return null;                       // even weg (lunch)
    var f = g.t1 > g.t0 ? (t - g.t0) / (g.t1 - g.t0) : 0;
    var o = { x: g.x0 + (g.x1 - g.x0) * f, y: g.y0 + (g.y1 - g.y0) * f, sit: g.sit || null, stand: g.stand || null, dx: g.x1 - g.x0, dy: g.y1 - g.y0, gest: 0, kind: 0 };
    o.alpha = Math.max(0, Math.min(1, (o.x - XOUT) / 0.9));          // komt geleidelijk in beeld in de gang, niet plotseling
    if (o.sit) {                                                     // kleine beweging tijdens zittend werk
      var m = p.moves, j = p._m || 0; if (j >= m.length || (j > 0 && m[j - 1].t > t)) j = 0;
      while (j < m.length && m[j].t + GEST <= t) j++;
      p._m = j; if (j < m.length && m[j].t <= t) { o.gest = (t - m[j].t) / GEST; o.kind = m[j].kind; }
    }
    return o;
  }
  // wat een sensor als beweging ziet: lopen of iets pakken, en de kleine bewegingen tijdens zittend werk
  function moving(q) { return !q.sit || q.gest > 0; }

  /* ---------- systeemplafond 60 × 60 en armaturen ---------- */
  function gridOff(L) { var n = Math.floor(L / 0.6 + 1e-6), rem = L - n * 0.6; if (rem < 1e-6) return 0; var o = rem / 2; return o < 0.15 ? o + 0.3 : o; }
  function gridOf(r) { var x0 = gridOff(r.W), y0 = gridOff(r.D); return { x0: x0, y0: y0, nx: Math.floor((r.W - x0) / 0.6 + 1e-6), ny: Math.floor((r.D - y0) / 0.6 + 1e-6) }; }
  // inlegarmaturen 60 × 60 in een regelmatig raster op hele plafondtegels; één downlight boven de kast telt mee als armatuur
  var lumCache = { k: '', v: [] };
  function lumPlan() {
    var r = IS.room(), n = r.lums, g = gridOf(r), S = IS.sensors();
    function cell(v, o, m) { return Math.max(0, Math.min(m - 1, Math.floor((v - o) / 0.6))); }
    var sk = S.map(function (s) { return cell(s.x, g.x0, g.nx) + '.' + cell(s.y, g.y0, g.ny); }).join(','), key = [layoutV, n, r.W, r.D, sk].join('|');
    if (lumCache.k === key) return lumCache.v;
    var out = [], cab = extras.filter(function (e) { return e.t === 'cab'; })[0], used = {};
    sk.split(',').forEach(function (c) { used[c] = 1; });
    var m = n - (cab && n >= 3 ? 1 : 0); m = Math.min(m, g.nx * g.ny - S.length);
    var best = 1, bc = 1e9;
    for (var R = 1; R <= Math.min(m, g.ny); R++) {
      var c = Math.ceil(m / R); if (c > g.nx) continue;
      var cost = Math.abs(Math.log((r.W / c) / (r.D / R))) + (m % R ? 0.45 : 0);
      if (cost < bc - 1e-9) { bc = cost; best = R; }
    }
    var left = m;
    for (var j = 0; j < best; j++) {
      var cnt = Math.ceil(left / (best - j)); left -= cnt;
      var cy = cell(r.D * (j + 0.5) / best, g.y0, g.ny);
      for (var i = 0; i < cnt; i++) {
        var cx = cell(r.W * (i + 0.5) / cnt, g.x0, g.nx), tries = 0;
        while (used[cx + '.' + cy] && tries < g.nx) { cx = (cx + 1) % g.nx; tries++; }
        used[cx + '.' + cy] = 1;
        out.push({ x: g.x0 + (cx + 0.5) * 0.6, y: g.y0 + (cy + 0.5) * 0.6 });
      }
    }
    if (cab && n >= 3) out.push({ x: 0.3, y: (cab.y0 + cab.y1) / 2, spot: true, top: cab.h });
    // Input Device-uitgave: voorbeeld van systeemconfiguratie met twee lichtgroepen (raamzone en gangzone) op dezelfde DALI-lijn
    out.forEach(function (L) { L.g = IPDV && !L.spot && L.y < r.D / 2 ? 0 : 1; });
    if (IPDV && !out.some(function (L) { return L.g === 0; })) out.forEach(function (L) { L.g = 1; });
    lumCache = { k: key, v: out }; return out;
  }

  /* ---------- daglicht ---------- */
  function dayCurve(t) { var a = (t - 420) / (1050 - 420); return (a <= 0 || a >= 1) ? 0 : Math.sin(a * Math.PI); }   // principe: 07:00–17:30
  function measuredAt(t) { var r = IS.room(), bc = IS.sensors()[0]; return dayCurve(t) * sim.day * (1 - 0.55 * Math.min(1, bc.y / r.D)); }
  function hhmm(t) { t = Math.floor(t + 1e-6); return ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + (t % 60)).slice(-2); }

  /* ---------- de hele dag doorrekenen ---------- */
  function calc() {
    dirty = false;
    var r = IS.room(), st = IS.settings(), S = IS.sensors(), R2 = Math.pow(IS.rad() / 2, 2), all = people;
    var ctl = 0, lastDet = -1e9, ev = [], hadDet = false, told = false, tBasic = 0, SW = IS.SW, V = window.VAR;
    var runMin = st.run === 'TST' ? 0.5 : st.run, presses = sim.presses.map(function (t) { return { t: t }; });
    if (st.mode === 'S' && r.pb) all.forEach(function (p) { p.ins.forEach(function (t) { presses.push({ t: t, auto: true }); }); });
    presses.sort(function (a, b) { return a.t - b.t; });
    var pi = 0; all.forEach(function (p) { p._i = 0; p._m = 0; });
    for (var k = 0; k <= N; k++) {
      var t = T0 + k * DT, mask = 0, occ = 0, lv0 = 0;
      for (var a = 0; a < all.length; a++) {
        var q = posAt(all[a], t); if (!q || q.x < 0 || q.x > r.W) continue;
        occ++; if (!moving(q)) continue;
        for (var i = 0; i < S.length && i < 32; i++) { var dx = q.x - S[i].x, dy = q.y - S[i].y; if (dx * dx + dy * dy <= R2) mask |= (1 << i); }
      }
      mask = mask >>> 0;
      var m = measuredAt(t), isDark = st.thr === 'OFF' || m < st.thr, lvl = 0;
      if (st.run !== 'OFF') {
        if (mask) lastDet = t;
        while (pi < presses.length && presses[pi].t <= t) {
          var pr = presses[pi++];
          if (!r.pb) { if (!pr.auto) ev.push({ t: t, s: 'Geen pulsdrukknop aangesloten' }); }
          else if (st.mode !== 'S') { if (!pr.auto) ev.push({ t: t, s: 'Pulsdrukknop werkt in modus S' }); }
          else if (SW && r.ipd) { if (!pr.auto) ev.push({ t: t, s: 'Klem T is bezet door de Extension (drukknop niet gesimuleerd)' }); }
          else if (ctl !== 1) { ctl = 1; lastDet = t; ev.push({ t: t, s: 'Pulsdrukknop → licht aan' }); }
          else lastDet = t;
        }
        if (mask && !hadDet) told = false;
        if (ctl !== 1 && mask) {
          if (st.mode === 'A' && isDark) { ctl = 1; ev.push({ t: t, s: (IPDV ? 'Sensor meldt beweging → LiveLink schakelt het licht in' : (mask & 1 ? V.main : V.ext) + ' ziet beweging → licht aan') }); }
          else if (!told) { told = true; ev.push({ t: t, s: st.mode === 'E' ? 'Modus E: deze sensor meldt alleen aan een andere Switch → licht blijft uit' : st.mode === 'A' ? 'Genoeg daglicht → licht blijft uit' : (r.pb ? 'Modus S → wacht op de pulsdrukknop' : 'Modus S zonder pulsdrukknop → licht blijft uit') }); }
        }
        if (ctl === 1 && !mask && hadDet && !occ) ev.push({ t: t, s: 'Niemand meer aanwezig → nalooptijd ' + (st.run === 'TST' ? 'TST' : st.run + ' min') });
        if (ctl === 1 && t - lastDet > runMin) { ctl = st.basic === 'OFF' ? 0 : 2; tBasic = t; ev.push({ t: t, s: 'Nalooptijd voorbij → ' + (ctl === 2 ? 'basislicht ' + st.basic + ' %' : 'licht uit') }); }
        // basislicht [handleiding 6.6]: duurt even lang als de nalooptijd en is uit zolang er genoeg daglicht is
        else if (ctl === 2 && t - tBasic > runMin) { ctl = 0; ev.push({ t: t, s: 'Basislicht voorbij → licht uit' }); }
        if (ctl === 1) lvl = (SW || st.thr === 'OFF') ? 100 : Math.max(20, Math.min(100, Math.round(100 - m * 0.8)));   // Switch schakelt: aan = 100 %, niet dimmen
        else if (ctl === 2) lvl = isDark ? st.basic : 0;
        lv0 = (IPDV && ctl === 1) ? Math.max(10, Math.min(lvl, Math.round(100 - m * 1.3))) : lvl;   // raamzone dimt verder terug (voorbeeld)
      } else { ctl = 0; if (mask && !hadDet && !told) { told = true; ev.push({ t: t, s: 'Nalooptijd OFF → bewegingsdetectie uit' }); } }
      hadDet = !!mask;
      R.ctl[k] = ctl; R.lvl[k] = lvl; R.det[k] = mask; R.occ[k] = occ; R.lv0[k] = lv0;
    }
    ev.unshift({ t: T0, s: 'Start van de dag · kantoor leeg' });
    R.ev = ev; R.last = lastDetAt;
    drawTimeline.cache = null;
  }
  function lastDetAt(k) { while (k > 0 && !R.det[k]) k--; return T0 + k * DT; }
  function idx(t) { return Math.max(0, Math.min(N, Math.round((t - T0) / DT))); }
  function now() {
    var k = idx(sim.t), mask = R.det[k], det = [];
    for (var i = 0; i < 32; i++) if (mask & (1 << i)) det.push(i);
    var e = null; for (var j = R.ev.length - 1; j >= 0; j--) if (R.ev[j].t <= sim.t + 1e-6) { e = R.ev[j]; break; }
    return { k: k, ctl: CTL[R.ctl[k]], lvl: R.lvl[k], lv0: R.lv0[k], det: det, ev: e, occ: R.occ[k] };
  }

  // weergegeven niveau per lichtgroep (0 = raamzone, 1 = gangzone); buiten de Input Device-uitgave zijn beide gelijk
  function glv() { var k = idx(sim.t), a = R.lvl[k], f = a ? R.lv0[k] / a : 1; return [sim.shown / 100 * f, sim.shown / 100]; }
  function twoGroups() { return IPDV && lumPlan().some(function (L) { return L.g === 0; }); }

  /* ---------- acties ---------- */
  function press() { sim.presses.push(sim.t + DT); dirty = true; }
  function resetSim() { sim.t = T0; sim.presses = []; sim.shown = 0; dirty = true; }

  /* ---------- tekenen: kantoor ---------- */
  function draw() {
    C = pal();
    var r = IS.room(), W = r.W, D = r.D, H = r.H, S = IS.sensors(), st = now();
    if (view === 'iso' && !(use3 && O3.ok)) setView('top');        // zonder WebGL: de plattegrond
    c3.style.display = in3d() ? 'block' : 'none';
    if (in3d()) { draw3(r, S, st); return; }
    setup(); flat();
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, CW, CH);
    var day = dayCurve(sim.t) * sim.day / 100, lv = sim.shown / 100, k = proj.k;
    var rad = IS.rad() / 2, tanR = IS.tan() / 2, lums = lumPlan(), g = gridOf(r), GL = glv();
    function room() { ctx.beginPath(); ctx.rect(0, 0, W, D); }

    // vloer met tapijttegels, daglicht vanaf de raamgevel en lichtvlek per armatuur
    plane(0); ctx.fillStyle = C.floor; ctx.fillRect(0, 0, W, D);
    ctx.save(); room(); ctx.clip();
    ctx.strokeStyle = C.tile; ctx.lineWidth = 1 / k; ctx.beginPath();
    for (var tx0 = 0.5; tx0 < W; tx0 += 0.5) { ctx.moveTo(tx0, 0); ctx.lineTo(tx0, D); }
    for (var ty0 = 0.5; ty0 < D; ty0 += 0.5) { ctx.moveTo(0, ty0); ctx.lineTo(W, ty0); }
    ctx.stroke();
    var amb = Math.max(day, lv * 0.92), nt = (1 - Math.min(1, amb * 1.25)) * (dark() ? 0.45 : 0.20);
    if (nt > 0.01) { ctx.fillStyle = C.night + nt + ')'; ctx.fillRect(0, 0, W, D); }
    if (day > 0.02) { var g2 = ctx.createLinearGradient(0, 0, 0, Math.min(D, 4.5)); g2.addColorStop(0, 'rgba(255,252,240,' + (0.55 * day) + ')'); g2.addColorStop(1, 'rgba(255,252,240,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, D); }
    if (lv > 0.01) lums.forEach(function (L) {
      var rr = L.spot ? 0.8 : 0.9 + H * 0.45, gg = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, rr);
      gg.addColorStop(0, 'rgba(255,238,200,' + (0.42 * GL[L.g]) + ')'); gg.addColorStop(1, 'rgba(255,238,200,0)');
      ctx.fillStyle = gg; ctx.fillRect(L.x - rr, L.y - rr, rr * 2, rr * 2);
    });
    ctx.restore();

    // inrichting als plattegrond: dunne lijnen, rustige vlakken
    ctx.lineWidth = 1.4 / k; ctx.strokeStyle = C.line; ctx.lineJoin = 'round';
    function rect(x0, y0, x1, y1, fill, rr) { rrect(x0, y0, x1 - x0, y1 - y0, rr || 0.02); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); }
    seats.forEach(function (s) { s.occ = false; }); if (meet) meet.chairs.forEach(function (c) { c.occ = false; });
    var present = 0, ppl = [];
    people.forEach(function (p) { var q = posAt(p, sim.t); if (!q) return; if (q.x >= 0) present++; if (q.sit) q.sit.occ = true; ppl.push([p, q]); });
    sim.present = present;
    function chair(c) { var y = c.y + (c.occ ? 0 : (c.face > 0 ? -0.12 : 0.12)); rect(c.x - 0.23, y - 0.22, c.x + 0.23, y + 0.22, C.chair, 0.09); ctx.beginPath(); var by = y + (c.face > 0 ? -0.2 : 0.2); ctx.moveTo(c.x - 0.2, by); ctx.lineTo(c.x + 0.2, by); ctx.lineWidth = 3.5 / k; ctx.stroke(); ctx.lineWidth = 1.4 / k; }
    seats.forEach(chair); if (meet) meet.chairs.forEach(chair);
    desks.forEach(function (d) {
      rect(d.x0 + 0.02, d.y0 + 0.02, d.x1 - 0.02, d.y1 - 0.02, C.desk);
      var mx = (d.x0 + d.x1) / 2, my = d.face > 0 ? d.y1 - 0.2 : d.y0 + 0.2, lit = seats.some(function (s) { return s.desk === d && s.occ; });
      ctx.beginPath(); ctx.moveTo(mx - 0.3, my); ctx.lineTo(mx + 0.3, my); ctx.lineWidth = 4 / k; ctx.strokeStyle = lit ? C.monLit : C.mon; ctx.stroke(); ctx.lineWidth = 1.4 / k; ctx.strokeStyle = C.line;
    });
    if (meet) rect(meet.x0, meet.y0, meet.x1, meet.y1, C.desk, 0.05);
    extras.forEach(function (e) {
      if (e.t === 'div') { ctx.beginPath(); ctx.moveTo(e.x0 + 0.06, e.y); ctx.lineTo(e.x1 - 0.06, e.y); ctx.lineWidth = 3 / k; ctx.strokeStyle = C.div; ctx.stroke(); ctx.lineWidth = 1.4 / k; ctx.strokeStyle = C.line; }
      else if (e.t === 'cab') { rect(e.x0, e.y0, e.x1, e.y1, C.cab); var nd = Math.max(2, Math.round((e.y1 - e.y0) / 0.5)); ctx.beginPath(); for (var i = 1; i < nd; i++) { var yy = e.y0 + i * (e.y1 - e.y0) / nd; ctx.moveTo(e.x1 - 0.08, yy); ctx.lineTo(e.x1, yy); } ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(e.x, e.y, 0.3, 0, 6.2832); ctx.fillStyle = C.plant; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(e.x, e.y, 0.13, 0, 6.2832); ctx.stroke(); }
    });
    // mensen: schouders en hoofd van boven
    ppl.forEach(function (it) {
      var q = it[1], ang = q.sit ? (q.sit.face > 0 ? Math.PI / 2 : -Math.PI / 2) : q.stand ? Math.PI : Math.atan2(q.dy, q.dx);
      ctx.save(); ctx.globalAlpha = q.alpha; ctx.translate(q.x, q.y); ctx.rotate(ang + (q.gest ? Math.sin(q.gest * Math.PI) * 0.5 : 0)); ctx.fillStyle = C.fig;
      if (q.gest && fields) { ctx.beginPath(); ctx.arc(0, 0, 0.36, 0, 6.2832); ctx.strokeStyle = hexA(C.ipd, 0.8 * Math.sin(q.gest * Math.PI)); ctx.lineWidth = 2 / k; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0, 0, 0.12, 0.23, 0, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.arc(0.02, 0, 0.1, 0, 6.2832); ctx.fillStyle = C.head; ctx.fill(); ctx.restore();
    });

    // detectie: buiten radiaal bereik, radiaal (leidend) en optioneel tangentieel
    var unc = IS.uncovered();
    ctx.save(); room(); ctx.clip();
    if (unc.length) {
      ctx.fillStyle = hexA(C.warn, 0.16); unc.forEach(function (u) { ctx.fillRect(u[0], u[1], u[2], u[3]); });
      ctx.strokeStyle = hexA(C.warn, 0.5); ctx.lineWidth = 1.2 / k; ctx.beginPath();
      unc.forEach(function (u) { ctx.moveTo(u[0], u[1] + u[3]); ctx.lineTo(u[0] + u[2], u[1]); }); ctx.stroke();
    }
    if (fields) {
      ctx.beginPath(); S.forEach(function (s) { ctx.moveTo(s.x + rad, s.y); ctx.arc(s.x, s.y, rad, 0, 6.2832); }); ctx.fillStyle = hexA(C.ipd, 0.06); ctx.fill('nonzero');
      S.forEach(function (s, i) { if (st.det.indexOf(i) < 0) return; ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, 6.2832); ctx.fillStyle = hexA(s.kind === 'bc' ? C.bc : C.ipd, 0.09); ctx.fill(); });
    }
    seats.forEach(function (s) { if (!inReach(s)) { ctx.beginPath(); ctx.arc(s.x, s.y, 0.42, 0, 6.2832); ctx.lineWidth = 2.5 / k; ctx.strokeStyle = C.warn; ctx.stroke(); } });
    ctx.restore();
    function rings(inside) {
      ctx.save(); ctx.beginPath(); if (!inside) ctx.rect(-50, -50, W + 100, D + 100); ctx.rect(0, 0, W, D); ctx.clip(inside ? 'nonzero' : 'evenodd');
      S.forEach(function (s, i) {
        var on = st.det.indexOf(i) >= 0, col = s.kind === 'bc' ? C.bc : C.ipd;
        ctx.setLineDash(inside ? [] : [0.12, 0.12]); ctx.beginPath(); ctx.arc(s.x, s.y, rad, 0, 6.2832); ctx.lineWidth = (on && inside ? 3 : 1.6) / k; ctx.strokeStyle = hexA(col, inside ? (on ? 1 : 0.8) : 0.3); ctx.stroke();
        if (r.tang && inside) { ctx.setLineDash([0.04, 0.2]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(s.x, s.y, tanR, 0, 6.2832); ctx.lineWidth = 2.4 / k; ctx.strokeStyle = hexA(col, 0.55); ctx.stroke(); ctx.lineCap = 'butt'; }
      });
      ctx.setLineDash([]); ctx.restore();
    }
    if (fields) { rings(false); rings(true); }

    // plafond: raster 60 × 60 met inlegarmaturen en downlight
    ctx.save(); room(); ctx.clip(); ctx.strokeStyle = C.grid; ctx.lineWidth = 1 / k; ctx.beginPath();
    for (var gx = g.x0; gx < W - 1e-6; gx += 0.6) if (gx > 1e-6) { ctx.moveTo(gx, 0); ctx.lineTo(gx, D); }
    for (var gy = g.y0; gy < D - 1e-6; gy += 0.6) if (gy > 1e-6) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
    ctx.stroke(); ctx.restore();
    function onC(v) { return 'rgba(255,' + Math.round(240 + 10 * v) + ',' + Math.round(200 + 30 * v) + ',' + (0.45 + 0.5 * v) + ')'; }
    lums.forEach(function (L) {
      ctx.fillStyle = lv > 0.01 ? onC(GL[L.g]) : C.lumOff; ctx.strokeStyle = C.lumEdge; ctx.lineWidth = 1.6 / k;
      if (L.spot) { ctx.beginPath(); ctx.arc(L.x, L.y, 0.1, 0, 6.2832); ctx.fill(); ctx.stroke(); return; }
      ctx.beginPath(); ctx.rect(L.x - 0.28, L.y - 0.28, 0.56, 0.56); ctx.fill(); ctx.stroke();
    });
    flat();
    if (lv > 0.01 && k * 0.56 >= 34 && !IS.SW) { ctx.font = '700 ' + Math.round(Math.min(15, k * 0.2)) + 'px Aptos, Segoe UI, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5C4A1E'; lums.forEach(function (L) { if (L.spot) return; var q = P(L.x, L.y); ctx.fillText(Math.round(GL[L.g] * 100) + ' %', q[0], q[1] + 1); }); ctx.textBaseline = 'alphabetic'; }

    wallsTop(W, D, day, r.pb);
    markers(S, st, H);
    dims(W, D, H);
    status(st);
  }
  function tagName(s, i, n) { var V = window.VAR; if (IPDV) return n <= 2 ? V.main : 'Sensor ' + (i + 1); return s.kind === 'bc' ? V.main : (n <= 4 ? V.ext : V.extShort); }
  function markers(S, st, H) {
    S.forEach(function (s, i) {
      var sp = P(s.x, s.y, H), on = st.det.indexOf(i) >= 0, col = s.kind === 'bc' ? C.bc : C.ipd;
      if (on) { ctx.beginPath(); ctx.arc(sp[0], sp[1], 19 + 3 * Math.sin(Date.now() / 220), 0, 6.2832); ctx.fillStyle = hexA(col, 0.2); ctx.fill(); }
      ctx.beginPath(); ctx.arc(sp[0], sp[1], 11, 0, 6.2832); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
      ctx.beginPath(); ctx.arc(sp[0], sp[1], 3.5, 0, 6.2832); ctx.fillStyle = col; ctx.fill();
      if ((drag && drag.i === i) || hover === i) { ctx.beginPath(); ctx.arc(sp[0], sp[1], 18, 0, 6.2832); ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke(); }
      if (S.length <= 9 || i === 0) tag(tagName(s, i, S.length), sp[0], sp[1] - 20, col);
    });
  }
  function labels3(S, st, H) {
    S.forEach(function (s, i) {
      var sp = P(s.x, s.y, H), col = s.kind === 'bc' ? C.bc : C.ipd, show = S.length <= 9 || i === 0, act = drag && drag.i === i;
      if (act || hover === i) { ctx.beginPath(); ctx.arc(sp[0], sp[1], 20, 0, 6.2832); ctx.lineWidth = 2.5; ctx.strokeStyle = col; ctx.stroke(); }
      if (!show) return;
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sp[0], sp[1] - 9); ctx.lineTo(sp[0], sp[1] - 30); ctx.stroke();
      tag(tagName(s, i, S.length), sp[0], sp[1] - 28, col);
    });
  }
  // 3D: de scène komt uit office3d.js; hier alleen de labels en de bediening erbovenop
  function draw3(r, S, st) {
    flat(); ctx.clearRect(0, 0, CW, CH);
    seats.forEach(function (s) { s.occ = false; }); if (meet) meet.chairs.forEach(function (c) { c.occ = false; });
    var present = 0, ppl = [];
    people.forEach(function (p) { var q = posAt(p, sim.t); if (!q) return; if (q.x >= 0) present++; if (q.sit) q.sit.occ = true; ppl.push({ key: 'p' + p.id, id: p.id, x: q.x, y: q.y, sit: q.sit, stand: q.stand, dx: q.dx, dy: q.dy, gest: q.gest, kind: q.kind, alpha: q.alpha }); });
    sim.present = present;
    if (c3._bg !== C.bg) { c3._bg = C.bg; c3.style.background = C.bg; }      // thema wisselt direct mee
    if (++tick % 45 === 1) O3.resize(cv.getBoundingClientRect().width / CW);
    O3.frame({
      W: r.W, D: r.D, H: r.H, pb: r.pb, tang: r.tang, doorY: doorY, layout: layoutV, desks: desks, seats: seats, meet: meet, extras: extras,
      lums: lumPlan(), gx0: gridOf(r).x0, gy0: gridOf(r).y0, fields: fields, sensors: S, det: st.det, rad: IS.rad() / 2, tanR: IS.tan() / 2, uncovered: IS.uncovered(),
      seatsOut: seats.filter(function (s) { return !inReach(s); }).map(function (s) { return [s.x, s.y]; }),
      people: ppl, t: sim.t, clear: sim.day / 100, lv: sim.shown / 100, glv: glv(), dark: dark(), cBc: C.bc, cIpd: C.ipd, cWarn: C.warn
    });
    labels3(S, st, r.H);
    if (r.pb) { var b = P(0, doorY - 0.95, 1.1); ctx.beginPath(); ctx.arc(b[0], b[1], 9, 0, 6.2832); ctx.lineWidth = 3; ctx.strokeStyle = Math.abs(sim.t - lastPress()) < 0.5 ? C.ipd : C.bc; ctx.stroke(); tag('Pulsdrukknop', b[0], b[1] - 16, C.bc); }
    dims(r.W, r.D, r.H);
    status(st);
  }
  function hexA(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  function inReach(s) { var R2 = Math.pow(IS.rad() / 2, 2); return IS.sensors().some(function (q) { return (q.x - s.x) * (q.x - s.x) + (q.y - s.y) * (q.y - s.y) <= R2; }); }
  function tag(txt, x, y, col) {
    ctx.font = '700 15px Aptos, Segoe UI, Arial, sans-serif'; var w = ctx.measureText(txt).width + 18;
    ctx.fillStyle = col; rrect(x - w / 2, y - 22, w, 24, 12); ctx.fill();
    ctx.fillStyle = dark() ? '#0E1218' : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y - 9.5); ctx.textBaseline = 'alphabetic';
  }
  function lastPress() { var b = -1e9; sim.presses.forEach(function (t) { if (t <= sim.t && t > b) b = t; }); return b; }
  // wanden op schaal (12 cm), ramen in de gevel, deur met draairichting
  function wallsTop(W, D, day, pb) {
    var k = proj.k, T = 0.12; plane(0);
    ctx.fillStyle = C.wall; ctx.beginPath(); ctx.rect(-T, -T, W + 2 * T, D + 2 * T); ctx.rect(0, 0, W, D); ctx.fill('evenodd');
    var pier = 0.45, gw = W - pier * 2, nb = Math.max(2, Math.round(gw / 1.8)), bw = gw / nb;
    ctx.fillStyle = C.glass; ctx.fillRect(pier, -T, gw, T);
    ctx.strokeStyle = C.wall; ctx.lineWidth = 1.2 / k; ctx.beginPath(); ctx.moveTo(pier, -T / 2); ctx.lineTo(W - pier, -T / 2); for (var i = 0; i <= nb; i++) { ctx.moveTo(pier + i * bw, -T); ctx.lineTo(pier + i * bw, 0); } ctx.stroke();
    ctx.fillStyle = C.bg; ctx.fillRect(-T - 0.01, doorY - 0.5, T + 0.02, 1);
    ctx.strokeStyle = C.wall; ctx.lineWidth = 1.4 / k; ctx.beginPath(); ctx.moveTo(0, doorY - 0.5); ctx.lineTo(0.94, doorY - 0.5); ctx.stroke();
    ctx.setLineDash([0.08, 0.08]); ctx.beginPath(); ctx.arc(0, doorY - 0.5, 0.94, 0, Math.PI / 2); ctx.stroke(); ctx.setLineDash([]);
    flat();
    if (pb) { var q = P(0, doorY - 0.95), hot = Math.abs(sim.t - lastPress()) < 0.5; ctx.fillStyle = hot ? C.ipd : '#fff'; rrect(q[0] + 3, q[1] - 8, 13, 16, 3); ctx.fill(); ctx.strokeStyle = C.bc; ctx.lineWidth = 2.5; ctx.stroke(); lbl('pulsdrukknop', q[0] - 14, q[1] + 5, 'right', C.ink2, 14); }
  }
  function lbl(txt, x, y, al, col, size) { ctx.font = '600 ' + (size || 16) + 'px Aptos, Segoe UI, Arial, sans-serif'; ctx.textAlign = al || 'center'; ctx.fillStyle = col || C.ink2; ctx.fillText(txt, x, y); }
  function dims(W, D, H) {
    var n = IS.num;
    if (in3d()) {
      var a = P(W / 2, D, 0), b = P(W, D / 2, 0), c = P(0, D, H / 2);
      lbl(n(W) + ' m', a[0] - 26, a[1] + 30); lbl(n(D) + ' m', b[0] + 26, b[1] + 30); lbl(IS.fmt('H', H), c[0] - 12, c[1] + 5, 'right'); return;
    }
    // maatlijnen onder en rechts van de plattegrond
    var p0 = P(0, D), p1 = P(W, D), q0 = P(W, 0), y = p0[1] + 30, x = p1[0] + 30;
    ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(p0[0], y); ctx.lineTo(p1[0], y); ctx.moveTo(p0[0], y - 6); ctx.lineTo(p0[0], y + 6); ctx.moveTo(p1[0], y - 6); ctx.lineTo(p1[0], y + 6);
    ctx.moveTo(x, q0[1]); ctx.lineTo(x, p1[1]); ctx.moveTo(x - 6, q0[1]); ctx.lineTo(x + 6, q0[1]); ctx.moveTo(x - 6, p1[1]); ctx.lineTo(x + 6, p1[1]); ctx.stroke();
    lbl(n(W) + ' m', (p0[0] + p1[0]) / 2, y + 22); lbl(n(D) + ' m', x + 10, (q0[1] + p1[1]) / 2 + 5, 'left');
    lbl('Plafond: raster 60 × 60 · montagehoogte ' + IS.fmt('H', H), p0[0], p0[1] + 52, 'left', C.ink2, 14);
  }

  /* ---------- status, legenda, onderschrift ---------- */
  var lastHtml = {};
  function html(id, h) { if (lastHtml[id] !== h) { lastHtml[id] = h; document.getElementById(id).innerHTML = h; } }
  // één zin: wat ziet de sensor en waarom brandt het licht zo
  function left(st) { var s = IS.settings(); return typeof s.run === 'number' ? ' nog ' + Math.max(1, Math.ceil(s.run - (sim.t - R.last(st.k)))) + ' min' : ''; }
  function why(st) {
    var s = IS.settings(), r = IS.room(), m = Math.round(measuredAt(sim.t)), seen = st.det.length > 0, here = st.occ > 0;
    if (s.run === 'OFF') return 'Bewegingsdetectie uit → licht blijft uit';
    if (s.mode === 'E') return 'Modus E is voor de extra sensor → zet de hoofdsensor op A of S';
    var what = seen ? (IPDV ? 'Sensor meldt aan LiveLink' : 'Beweging gezien') : here ? 'Zittend werk · nalooptijd' + left(st) : 'Niemand aanwezig · nalooptijd' + left(st);
    if (st.ctl === 'on' && IS.SW) return what + ' → licht aan';
    if (st.ctl === 'on') return what + (s.thr === 'OFF' ? ' → licht 100 %' : (!seen && !here) ? ' → kunstlicht ' + st.lvl + ' %' : (twoGroups() && st.lv0 !== st.lvl ? ' → raamzone ' + st.lv0 + ' % · gangzone ' + st.lvl + ' %' : ' · daglicht ' + m + ' % → kunstlicht ' + st.lvl + ' %'));
    if (st.ctl === 'basic') return st.lvl ? 'Niemand gezien → basislicht ' + st.lvl + ' %' : 'Niemand gezien · genoeg daglicht → basislicht uit';
    if (seen || here) return s.mode === 'S' ? (r.pb ? 'Modus S → wacht op de pulsdrukknop' : 'Modus S zonder pulsdrukknop → licht blijft uit') : (seen ? 'Beweging gezien' : 'Aanwezig') + ' · daglicht ' + m + ' % boven de drempel → licht blijft uit';
    return 'Niemand aanwezig → licht uit';
  }
  function status(st) {
    var s = IS.settings(), m = measuredAt(sim.t), k = st.k;
    var two = twoGroups() && st.ctl === 'on' && st.lv0 !== st.lvl;
    var light = two ? st.lv0 + ' % · ' + st.lvl + ' %' : st.ctl === 'on' ? (IS.SW ? 'aan' : st.lvl + ' %') : st.ctl === 'basic' ? 'basis ' + st.lvl + ' %' : 'uit';
    var pres = st.occ ? st.occ + (st.occ === 1 ? ' persoon' : ' personen') : 'niemand';
    var sens = st.det.length ? 'ziet beweging' : (st.ctl === 'on' && typeof s.run === 'number') ? 'nalooptijd ·' + left(st).replace(' nog', '') : 'rust';
    html('oStatus',
      '<div class="chip ' + (st.ctl !== 'off' ? 'on' : '') + '"><small>' + (two ? 'Kunstlicht · raam · gang' : 'Kunstlicht') + '</small><b>' + light + '</b></div>' +
      '<div class="chip"><small>Daglicht</small><b>' + Math.round(m) + ' %</b></div>' +
      '<div class="chip"><small>Aanwezig</small><b>' + pres + '</b></div>' +
      '<div class="chip ' + (st.det.length ? 'on' : '') + '"><small>Sensor</small><b>' + sens + '</b></div>');
    var fresh = st.ev && sim.t - st.ev.t < 0.7 && st.ev.t > T0;      // een gebeurtenis blijft kort staan, daarna de uitleg van dit moment
    html('oCap', fresh ? '<span>' + hhmm(st.ev.t) + '</span>' + st.ev.s : why(st));
    var S = IS.sensors(), cov = IS.coverage() < IS.FULL;
    html('oLegend',
      '<span><i style="background:#fff;box-shadow:inset 0 0 0 4px ' + C.bc + '"></i>' + window.VAR.main + '</span>' +
      (S.length > 1 && !IPDV ? '<span><i style="background:#fff;box-shadow:inset 0 0 0 4px ' + C.ipd + '"></i>' + window.VAR.ext + '</span>' : '') +
      '<span><i style="background:' + hexA(C.bc, 0.12) + ';box-shadow:inset 0 0 0 2px ' + C.bc + '"></i>Radiaal bereik</span>' +
      (IS.room().tang ? '<span><i style="box-shadow:inset 0 0 0 2px ' + hexA(C.bc, 0.5) + ';border-radius:50%;background:none;outline:2px dotted ' + C.bg + ';outline-offset:-2px"></i>Tangentieel</span>' : '') +
      (cov ? '<span><i style="background:' + hexA(C.warn, 0.3) + ';border-radius:3px"></i>Buiten bereik</span>' : '') +
      (twoGroups() ? '<span><i style="background:#FFE9A8;border-radius:3px;box-shadow:inset 0 0 0 2px ' + C.line + '"></i>Voorbeeld: 2 lichtgroepen</span>' : ''));
    // bijschrift en legenda delen de onderrand: wordt het te krap, dan schuift de legenda een regel omhoog
    var capEl = document.getElementById('oCap'), legEl = document.getElementById('oLegend'), up = capEl.offsetWidth && capEl.offsetLeft + capEl.offsetWidth + 16 > legEl.offsetLeft;
    if (legEl._up !== up) { legEl._up = up; legEl.style.bottom = up ? '64px' : ''; }
    document.getElementById('oClock').textContent = hhmm(sim.t);
  }

  /* ---------- tijdlijn: daglicht, kunstlicht, aanwezigheid ---------- */
  var TW = tlc.width, TH = tlc.height, TX0 = 8, TX1 = TW - 8, TY0 = 8, TY1 = 62;
  function tx(t) { return TX0 + (t - T0) / (T1 - T0) * (TX1 - TX0); }
  function drawTimeline() {
    var c = tctx, key = [dark(), sim.day].join();
    c.clearRect(0, 0, TW, TH);
    var hy = TY1 - TY0, acc = dark() ? '#4097DB' : '#072D78', sky = dark() ? 'rgba(64,151,219,.30)' : 'rgba(64,151,219,.24)';
    c.fillStyle = dark() ? '#171D25' : '#F6F6F6'; c.beginPath(); c.roundRect ? c.roundRect(TX0, TY0, TX1 - TX0, hy, 8) : c.rect(TX0, TY0, TX1 - TX0, hy); c.fill();
    c.save(); c.beginPath(); c.rect(TX0, TY0, TX1 - TX0, hy); c.clip();
    c.beginPath(); c.moveTo(TX0, TY1);                                    // daglicht (gemeten bij de Broadcast)
    for (var t = T0; t <= T1; t += 5) c.lineTo(tx(t), TY1 - measuredAt(t) / 100 * (hy - 6));
    c.lineTo(TX1, TY1); c.closePath(); c.fillStyle = sky; c.fill();
    c.beginPath(); c.moveTo(TX0, TY1);                                    // kunstlicht
    var step = Math.max(1, Math.floor(N / (TX1 - TX0) / 2));
    for (var k = 0; k <= N; k += step) { var l = 0; for (var j = k; j < k + step && j <= N; j++) if (R.lvl[j] > l) l = R.lvl[j]; c.lineTo(tx(T0 + k * DT), TY1 - l / 100 * (hy - 6)); }
    c.lineTo(TX1, TY1); c.closePath(); c.fillStyle = hexA(acc, 0.16); c.fill();
    c.beginPath();
    for (var k3 = 0; k3 <= N; k3 += step) { var l3 = 0; for (var j3 = k3; j3 < k3 + step && j3 <= N; j3++) if (R.lvl[j3] > l3) l3 = R.lvl[j3]; var X3 = tx(T0 + k3 * DT), Y3 = TY1 - l3 / 100 * (hy - 6); if (k3) c.lineTo(X3, Y3); else c.moveTo(X3, Y3); }
    c.lineWidth = 3; c.strokeStyle = acc; c.lineJoin = 'round'; c.stroke();
    c.restore();
    // aanwezigheid
    c.fillStyle = dark() ? '#2C3541' : '#DDDDDD'; c.fillRect(TX0, TY1 + 6, TX1 - TX0, 6);
    function bar(arr, col) { c.fillStyle = col; var run = -1; for (var k2 = 0; k2 <= N + 1; k2++) { var on = k2 <= N && arr[k2]; if (on && run < 0) run = k2; if (!on && run >= 0) { var x0 = tx(T0 + run * DT); c.fillRect(x0, TY1 + 6, Math.max(1.5, tx(T0 + k2 * DT) - x0), 6); run = -1; } } }
    bar(R.occ, dark() ? 'rgba(140,194,238,.38)' : 'rgba(64,151,219,.38)'); bar(R.det, dark() ? '#8CC2EE' : '#072D78');
    c.font = '600 14px Aptos, Segoe UI, Arial, sans-serif'; c.fillStyle = dark() ? '#8E959D' : '#7C7E7B'; c.textAlign = 'center';
    for (var h = 8; h <= 18; h += 2) { c.fillText(('0' + h).slice(-2) + ':00', tx(h * 60), TH - 3); c.fillRect(tx(h * 60) - 0.5, TY1 + 13, 1, 4); }
    // afspeelkop
    var x = tx(sim.t); c.fillStyle = dark() ? '#fff' : '#000'; c.fillRect(x - 1.5, TY0 - 4, 3, TY1 - TY0 + 20);
    c.beginPath(); c.arc(x, TY0 - 1, 7, 0, 6.2832); c.fill();
  }
  function scrub(e) { var b = tlc.getBoundingClientRect(), f = ((e.clientX - b.left) / b.width * TW - TX0) / (TX1 - TX0); sim.t = T0 + Math.max(0, Math.min(1, f)) * (T1 - T0 - DT); snap(); }
  function snap() { sim.shown = R.lvl[idx(sim.t)]; }
  var scrubbing = false;
  tlc.addEventListener('pointerdown', function (e) { scrubbing = true; tlc.setPointerCapture(e.pointerId); if (dirty) calc(); scrub(e); });
  tlc.addEventListener('pointermove', function (e) { if (scrubbing) scrub(e); });
  ['pointerup', 'pointercancel'].forEach(function (ev) { tlc.addEventListener(ev, function () { scrubbing = false; }); });

  /* ---------- lus ---------- */
  var last = performance.now();
  function frame(tnow) {
    var dt = Math.min(0.1, (tnow - last) / 1000); last = tnow;
    if (sim.run && !scrubbing) {
      sim.t += dt * sim.rate / 60;
      if (sim.t >= T1) { resetSim(); }
    }
    if (dirty) calc();
    var tg = R.lvl[idx(sim.t)]; sim.shown += (tg - sim.shown) * Math.min(1, dt * 4); if (Math.abs(tg - sim.shown) < 0.4) sim.shown = tg;
    if (document.getElementById('s1').getAttribute('data-tab') === 'ruimte') { draw(); drawTimeline(); }
    requestAnimationFrame(frame);
  }

  /* ---------- invoer ---------- */
  function pos(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * CW / b.width, (e.clientY - b.top) * CH / b.height]; }
  function hit(p, rad) { var H = IS.room().H, best = -1, bd = rad; IS.sensors().forEach(function (s, i) { var q = P(s.x, s.y, H), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = i; } }); return best; }
  cv.addEventListener('pointerdown', function (e) {
    var p = pos(e), i = hit(p, e.pointerType === 'touch' ? 44 : 26);
    if (i >= 0) { drag = { i: i, p: p, moved: false }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; e.preventDefault(); }
    else if (in3d()) { orb = p; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'move'; e.preventDefault(); }   // leeg vlak slepen: kijkhoek draaien
  });
  cv.addEventListener('dblclick', function () { if (in3d()) O3.resetView(); });
  cv.addEventListener('pointermove', function (e) {
    var p = pos(e);
    if (drag) { if (!drag.moved && Math.hypot(p[0] - drag.p[0], p[1] - drag.p[1]) < 7) return; drag.moved = true; var w = unplane(p[0], p[1], IS.room().H); IS.moveSensor(drag.i, w[0], w[1]); return; }
    if (orb) { O3.orbit(p[0] - orb[0], p[1] - orb[1]); orb = p; return; }
    hover = hit(p, 26); cv.style.cursor = hover >= 0 ? 'pointer' : 'default'; cv.title = hover >= 0 ? 'Tik voor uitleg · sleep om te verplaatsen' : '';
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) { cv.addEventListener(ev, function () {
    // tik op een sensor (zonder slepen): korte uitleg van dat onderdeel
    if (ev === 'pointerup' && drag && !drag.moved && window.TOOL && window.TOOL.part) window.TOOL.part(IS.sensors()[drag.i].kind === 'bc' ? 'main' : 'ext');
    drag = null; orb = null; cv.style.cursor = 'default'; }); });

  function setView(v) { if (v === 'iso' && !(use3 && O3.ok)) v = 'top'; view = v; proj = null; document.getElementById('oIso').classList.toggle('on', v === 'iso'); document.getElementById('oTop').classList.toggle('on', v === 'top'); }
  var fBtn = document.getElementById('oFields');
  function setFields(on) { fields = !!on; fBtn.classList.toggle('on', fields); fBtn.setAttribute('aria-pressed', fields ? 'true' : 'false'); }
  fBtn.onclick = function () { setFields(!fields); };
  document.getElementById('oIso').onclick = function () { setView('iso'); };
  document.getElementById('oTop').onclick = function () { setView('top'); };
  var playBtn = document.getElementById('oPlay');
  function setRun(on) { sim.run = on; playBtn.classList.toggle('run', on); }
  playBtn.onclick = function () { setRun(!sim.run); };
  function setRate(r) { sim.rate = r; document.querySelectorAll('#oSpeed .seg').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-r') === r); }); }
  document.querySelectorAll('#oSpeed .seg').forEach(function (b) { b.onclick = function () { setRate(+b.getAttribute('data-r')); }; });
  document.getElementById('oDay').oninput = function () { sim.day = +this.value; dirty = true; };
  document.getElementById('oPush').onclick = function () { press(); };
  var s1 = document.getElementById('s1');
  document.getElementById('oFull').onclick = function () { s1.classList.add('g-full'); };
  document.getElementById('oExit').onclick = function () { s1.classList.remove('g-full'); };

  IS.on(function (src) {
    if (src === 'reset') { furnish(); resetSim(); }
    else if (src === 'room') furnish();
    else dirty = true;
  });

  window.OFFICE = {
    T0: T0, T1: T1,
    groups: function () { return { two: twoGroups(), glv: glv() }; },
    state: function () { if (dirty) calc(); var s = now(); return { lv0: s.lv0, t: sim.t, clock: hhmm(sim.t), ctl: s.ctl, lvl: s.lvl, det: s.det, occ: s.occ, rate: sim.rate, run: sim.run, view: view, people: sim.present || 0, cap: s.ev ? s.ev.s : '' }; },
    at: function (t) { if (dirty) calc(); var k = idx(t); return { ctl: CTL[R.ctl[k]], lvl: R.lvl[k], det: R.det[k] }; },
    events: function () { if (dirty) calc(); return R.ev.slice(); },
    setTime: function (t) { sim.t = t; if (dirty) calc(); snap(); }, setRate: setRate, setRun: setRun, press: press, view: setView, reset: resetSim,
    DAY: DAY, staff: function () { return people.length; }, who: function (t) { var out = []; people.forEach(function (p) { var q = posAt(p, t); if (q) out.push({ id: p.id, x: q.x, y: q.y, sit: !!q.sit, stand: !!q.stand, gest: q.gest, alpha: q.alpha, inside: q.x >= 0 }); }); return out; },
    occ: function (t) { if (dirty) calc(); return R.occ[idx(t)]; }, furniture: function () { return { desks: desks, seats: seats, meet: meet, extras: extras, doorY: doorY }; },
    setDay: function (v) { sim.day = v; document.getElementById('oDay').value = v; dirty = true; },
    workplaces: function () { return { n: seats.length, ok: seats.filter(inReach).length }; },
    lums: lumPlan, fields: setFields, why: function () { if (dirty) calc(); return why(now()); },
    _screen: function (x, y) { setup(); return P(x, y, IS.room().H); }, is3d: in3d, measured: function () { return measuredAt(sim.t); }
  };
  furnish(); resetSim(); setRun(true);
  sim.t = 7 * 60 + 56;   // openen vlak voor de binnenkomst; een nieuwe dag begint om 07:30 met een leeg kantoor
  requestAnimationFrame(frame);
})();
