/* =====================================================================
   IntuSens-kantoortool v2 · gedeelde toestand en rekenregels.
   Bron per waarde (zie BRONNEN.md):
   [TD] trilux.com · IntuSens technische gegevens + productpagina INS C DA2 Bcast LB
   [BA] TRILUX-handleiding IntuSens 10495316, versie 260703 (gecontroleerd 10-12-2026)
   [DK] IntuSens-demokoffer (bediening en aansluiten Broadcast)
   [DA] DALI Alliance · DALI Systems & Components (algemene DALI-richtlijn)
   [M]  projectkeuze Martijn 10-12-2026
   Detectiewaarden staan centraal in gedeeld/intusens-detectie.js (kopie: js/detectie.js).
   ===================================================================== */
window.ASSET = function (p) { return (window.__ASSETS && window.__ASSETS[p]) || p; };
(function () {
  'use strict';
  var DET = window.INTUSENS_DET, SW = !!(window.VAR && window.VAR.sw), IPD = !!(window.VAR && window.VAR.ipd);

  var FACT = {
    lbHeight: DET.hoogte,      // [TD] Low Bay: 2 – 5 m
    hbHeight: [5, 18],         // [TD] High Bay: 5 – 18 m
    lbMaxDet: DET.maxVolgensSite, // [TD] Detectiebereik max. Low Bay Ø 26 m
    officeH: 2.7,              // [M] gewoon kantoor = 2,70 m
    // Input Device-uitgave: de sensoren hangen aan een LiveLink DALI-lijn. Busvoeding per lijn: productpagina's 200 mA,
    // System Manual LiveLink Premium (2023) max. 180 mA per kanaal; welke geldt is open → de tool rekent met de strengste waarde [LL]
    busMA: IPD ? 200 : 60,     // [TD] Broadcast: DALI output current 60 mA (alle 12 productpagina's opbouw/inbouw; Zhaga ZB18 Broadcast: geen waarde vermeld)
    llLineMAPage: 200,         // [LL] productpagina Controller / DALI Gateway
    // v3.1: busvoeding per regelaartype, geen algemene aanname. status: 'bevestigd' = productpagina, 'open' = bronnen verschillen
    LL: {
      ctrl: { naam: 'LiveLink Premium Controller', kort: 'Controller', toc: '6000652400', tk: '10381331', ma: 200, lijnen: 1, img: 'assets/product/livelink-controller.jpg',
        bron: 'productpagina: één geïntegreerde DALI-lijn, busvoeding 200 mA', status: 'bevestigd' },
      gw: { naam: 'LiveLink DALI Gateway 230V AC', kort: 'Gateway', toc: '7778800', tk: '10242928', ma: 180, maPage: 200, lijnen: 2, img: 'assets/product/livelink-dali-gateway.jpg',
        bron: 'productpagina 200 mA per lijn; systeemhandboek (2023) max. 180 mA per kanaal', status: 'open' }
    },
    llPerLine: 64,             // [LL] per lijn max. 64 armaturen + 64 sensoren/drukkers
    pb4MA: 4,                  // [LL] LiveLink DALI-2 PB4: max. 4 mA
    ipdMA: 10,                 // [TD] DALI-2 Input Device: max. 10 mA (hoofdwaarde, conservatief)
    ipdPlanMA: 6,              // [M] planningswaarde Input Device 6 mA (opgave; alleen ter vergelijking)
    driverMA: 2,               // [DK][DA-praktijk] DALI-driver circa 2 mA (rekenwaarde; per driver controleren)
    daliMM2: 1.5,              // [DA] typically standard 2-core cable (1.5 mm²)
    daliMaxM: 300,             // [DA] max. 300 m tussen de verst uit elkaar liggende apparaten
    dimInbouw: 'Ø 123,5 × 38,5 mm', // [TD]
    dimOpbouw: 'Ø 104 × 40 mm',     // [TD]
    sparing: 'Ø 112 mm, inbouwdiepte > 60 mm', // [TD] productpagina inbouw
    // Switch Low Bay [TD]: INS D SWA LB 01 (wit, 6001070700) en LB 05 (zwart, 6001071000), opbouw
    swArt: 'INS D SWA LB 01 (wit) · LB 05 (zwart)',
    swDim: 'Ø 104 × 40 mm, opbouw',
    swMaxW: 1000, swMaxA: 8,    // [TD] productpagina's Switch (alle 12 uitvoeringen): „maximum switching capacity of the switching output: 1000 W (Resistive and capacitive loads, LED-compatible), 8 A”
    swMaxExt: 1                // [BA] 6.7: „ein weiterer schaltbarer Sensor” op het tastercontact (T); een maximum staat er niet
  };

  var RANGE = {                                     // [BA][DK] instelbereiken op de sensor
    thr: ['OFF'].concat(SW ? seq(10, 100, 10) : seq(1, 100, 1)),   // Switch: 10–100 % in stappen van 10 [BA 6.3]
    run: ['OFF', 'TST'].concat(seq(1, 100, 1)),
    basic: ['OFF', 10, 20, 30, 40, 50, 60],
    mode: SW ? ['A', 'S', 'E'] : IPD ? ['A'] : ['A', 'S']        // E (Erweiterungsmodus) alleen bij de Switch [BA 6.7]
  };
  var FACTORY = { thr: 80, run: 10, basic: 'OFF', mode: 'A' };   // [DK] fabrieksinstellingen
  function seq(a, b, s) { var r = []; for (var v = a; v <= b; v += s) r.push(v); return r; }

  // Switch: een kleiner kantoor als vertrekpunt; één Switch + één Extension dekt daar de vloer (ontwerpkeuze tool, aanpasbaar)
  var DEFAULT = SW ? { W: 7, D: 5, H: FACT.officeH, ipd: 1, lums: 7, dpl: 1, pb: false, tang: false }
    : { W: 10, D: 6, H: FACT.officeH, ipd: 2, lums: 13, dpl: 1, pb: false, tang: false, ctl: 'ctrl' };
  var MAXIPD = SW ? FACT.swMaxExt : IPD ? 11 : 29, MAIN = IPD ? 1 : 0;        // Input Device-uitgave: ook de eerste sensor is een Input Device
  function busMax() { return IPD ? FACT.LL[room.ctl || 'ctrl'].ma : FACT.busMA; }
  function pbMA() { return IPD && room.pb ? FACT.pb4MA : 0; }

  var room = clone(DEFAULT), set = clone(FACTORY), sensors = [], subs = [], advCache = {};
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- detectie: radiaal is leidend [M] ---------- */
  function rad() { return DET.radiaal(room.H); }
  function tan() { return DET.tangentieel(room.H); }

  /* ---------- indeling ---------- */
  function bestGrid(n, W, D) {
    var best = null;
    for (var c = 1; c <= n; c++) {
      if (n % c) continue;                       // alleen volle rasters
      var r = n / c, d = Math.hypot(W / c, D / r);
      if (!best || d < best.d - 1e-6) best = { c: c, r: r, d: d };
    }
    return best;
  }
  function gridPts(n, W, D) {
    var g = bestGrid(n, W, D), out = [];
    for (var i = 0; i < n; i++) out.push({ x: (i % g.c + 0.5) * W / g.c, y: (Math.floor(i / g.c) + 0.5) * D / g.r, kind: i === 0 ? 'bc' : 'ipd' });
    return out;
  }
  function layoutSensors() {
    sensors = gridPts(1 + room.ipd, room.W, room.D);
    // de Broadcast (regelaar met lichtmeting) het dichtst bij het midden
    var bi = 0, bd = 1e9;
    sensors.forEach(function (s, i) { var d = Math.hypot(s.x - room.W / 2, s.y - room.D / 2); if (d < bd - 1e-6) { bd = d; bi = i; } });
    var t = sensors[0]; sensors[0] = sensors[bi]; sensors[bi] = t;
    sensors.forEach(function (s, i) { s.kind = i === 0 ? 'bc' : 'ipd'; });
  }
  function lumLayout() {
    var n = room.lums, c = Math.max(1, Math.round(Math.sqrt(n * room.W / room.D))), r = Math.ceil(n / c), out = [];
    for (var i = 0; i < n; i++) {
      var cx = i % c, ry = Math.floor(i / c), inRow = Math.min(c, n - ry * c), off = (c - inRow) / 2;
      out.push({ x: (cx + off + 0.5) * room.W / c, y: (ry + 0.5) * room.D / r });
    }
    return out;
  }

  /* ---------- dekking (werkelijke ruimtelijke dekking, radiaal) ---------- */
  var STEP = 0.25;
  function coverOf(pts, W, D, R) {
    var tot = 0, hit = 0, R2 = R * R;
    for (var x = STEP / 2; x < W; x += STEP) for (var y = STEP / 2; y < D; y += STEP) {
      tot++;
      for (var i = 0; i < pts.length; i++) { var dx = x - pts[i].x, dy = y - pts[i].y; if (dx * dx + dy * dy <= R2) { hit++; break; } }
    }
    return tot ? hit / tot : 0;
  }
  function coverage() { return coverOf(sensors, room.W, room.D, rad() / 2); }
  function uncovered() {                          // rastercellen buiten radiaal bereik (voor de tekening)
    var out = [], R2 = Math.pow(rad() / 2, 2), st = 0.5;
    for (var x = 0; x < room.W - 1e-6; x += st) for (var y = 0; y < room.D - 1e-6; y += st) {
      var cx = x + st / 2, cy = y + st / 2, ok = false;
      for (var i = 0; i < sensors.length; i++) { var dx = cx - sensors[i].x, dy = cy - sensors[i].y; if (dx * dx + dy * dy <= R2) { ok = true; break; } }
      if (!ok) out.push([x, y, Math.min(st, room.W - x), Math.min(st, room.D - y)]);
    }
    return out;
  }
  var FULL = 0.995;
  // Kleinste aantal sensoren (vol raster) waarmee de vloer radiaal gedekt is.
  function advice() {
    var key = room.W + '|' + room.D + '|' + room.H;
    if (advCache[key]) return advCache[key];
    var R = rad() / 2, res = null;
    for (var n = 1; n <= 60 && !res; n++) {
      var c = coverOf(gridPts(n, room.W, room.D), room.W, room.D, R);
      if (c >= FULL) { var g = bestGrid(n, room.W, room.D); res = { n: n, c: g.c, r: g.r, cov: c }; }
    }
    advCache[key] = res; return res;
  }

  /* ---------- DALI-budget [TD][DK][M] ---------- */
  function loadFor(ipd, drivers) { return (ipd + MAIN) * FACT.ipdMA + drivers * FACT.driverMA + pbMA(); }
  function linesFor(nSens, drivers) { return Math.max(1, Math.ceil((FACT.ipdMA * nSens + FACT.driverMA * drivers + pbMA()) / (busMax() + (IPD ? 0 : FACT.ipdMA)))); }
  function budget() {
    var drivers = room.lums * room.dpl, drv = drivers * FACT.driverMA, ipd = (room.ipd + MAIN) * FACT.ipdMA, pb = pbMA();
    var tot = drv + ipd + pb, MAX = busMax();
    return {
      drivers: drivers, drv: drv, ipd: ipd, tot: tot, max: MAX, rest: MAX - tot, over: tot > MAX, ll: IPD ? FACT.LL[room.ctl || 'ctrl'] : null,
      pb: pb, nIpd: room.ipd + MAIN, plan: drv + pb + (room.ipd + MAIN) * FACT.ipdPlanMA,
      maxLums: Math.max(0, Math.floor((MAX - ipd - pb) / (FACT.driverMA * room.dpl))),
      maxIpd: Math.max(0, Math.floor((MAX - drv - pb) / FACT.ipdMA) - MAIN),
      lines: linesFor(1 + room.ipd, drivers)
    };
  }
  // Advies inclusief DALI-budget: past het geadviseerde aantal op één Broadcast-lijn?
  // Switch: één Switch + maximaal één Extension per schakelgroep; anders meer groepen met elk een eigen Switch.
  function plan() {
    var a = advice(), drivers = room.lums * room.dpl;
    if (!a) return null;
    if (SW) { var per = 1 + FACT.swMaxExt, groups = Math.ceil(a.n / per); return { n: a.n, ipd: a.n - 1, fits: a.n <= per, lines: groups, perLine: Math.ceil(a.n / groups), drivers: drivers, load: 0 }; }
    var load = loadFor(a.n - 1, drivers), lines = linesFor(a.n, drivers);
    return { n: a.n, ipd: a.n - 1, load: load, max: busMax(), fits: load <= busMax(), lines: lines, perLine: Math.ceil(a.n / lines), drivers: drivers };
  }
  function checks() {
    var w = [], b = budget(), cov = coverage();
    if (SW) { if (room.pb && room.ipd) w.push({ lvl: 'warn', k: 'pbext', t: 'Drukknop én Extension op klem T: niet beschreven in de handleiding' }); }
    else if (b.over) w.push({ lvl: 'err', k: 'budget', t: 'DALI-budget overschreden' });
    else if (b.rest < 6) w.push({ lvl: 'warn', k: 'reserve', t: 'Weinig DALI-reserve' });
    if (cov < FULL) w.push({ lvl: 'warn', k: 'cover', t: 'Radiale dekking ' + Math.floor(cov * 100) + ' %' });
    if (set.mode === 'E') w.push({ lvl: 'warn', k: 'mode', t: 'Modus E is voor de extra sensor; de hoofdsensor op A of S' });
    if (set.mode === 'S' && !room.pb) w.push({ lvl: 'warn', k: 'pb', t: 'Modus S vraagt een pulsdrukknop' });
    if (set.run === 'OFF') w.push({ lvl: 'warn', k: 'run', t: 'Nalooptijd OFF: bewegingsdetectie uit' });
    return w;
  }

  function emit(src) { subs.forEach(function (f) { f(src); }); }
  function num(v) { return String(Math.round(v * 10) / 10).replace('.', ','); }

  window.IS = {
    SW: SW, IPD: IPD, FACT: FACT, DET: DET, RANGE: RANGE, FACTORY: FACTORY, DEFAULT: DEFAULT, MAXIPD: MAXIPD, FULL: FULL,
    room: function () { return room; },
    settings: function () { return set; },
    sensors: function () { return sensors; }, busMax: busMax,
    rad: rad, tan: tan, interpolated: function () { return !DET.isTabelwaarde(room.H); },
    lums: lumLayout, advice: advice, plan: plan, coverage: coverage, uncovered: uncovered, budget: budget, checks: checks, bestGrid: bestGrid,
    setRoom: function (p, src) {
      var relayout = false;
      for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) {
        if ((k === 'W' || k === 'D' || k === 'ipd') && room[k] !== p[k]) relayout = true;
        room[k] = p[k];
      }
      if (relayout) layoutSensors();
      emit(src || 'room');
    },
    setSettings: function (p, src) { for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) set[k] = p[k]; emit(src || 'settings'); },
    moveSensor: function (i, x, y) {
      var s = sensors[i]; if (!s) return;
      s.x = Math.max(0.3, Math.min(room.W - 0.3, x)); s.y = Math.max(0.3, Math.min(room.D - 0.3, y)); s.moved = true; emit('move');
    },
    applyAdvice: function () { var a = advice(); if (a) { room.ipd = Math.min(MAXIPD, a.n - 1); layoutSensors(); emit('room'); } },
    relayout: function () { layoutSensors(); emit('room'); },
    reset: function () { room = clone(DEFAULT); set = clone(FACTORY); layoutSensors(); emit('reset'); },
    on: function (f) { subs.push(f); },
    num: num,
    fmt: function (k, v) {
      if (k === 'W' || k === 'D') return num(v) + ' m';
      if (k === 'H') return v.toFixed(2).replace('.', ',') + ' m';
      if (k === 'ipd') return v === 0 ? 'geen' : String(v);
      return String(v);
    },
    disp: function (k, v) { return (v === 'OFF' || v === 'TST' || v === 'A' || v === 'S' || v === 'E') ? v : ('00' + v).slice(-3); },
    label: function (k, v) {
      if (k === 'thr') return v === 'OFF' ? 'OFF' : v + ' %';
      if (k === 'run') return v === 'OFF' ? 'OFF' : v === 'TST' ? 'TST' : v + ' min';
      if (k === 'basic') return v === 'OFF' ? 'OFF' : v + ' %';
      if (k === 'mode') return v === 'A' ? 'A · Automatic' : v === 'E' ? 'E · Extension' : 'S · Semi-Automatic';
      return String(v);
    }
  };
  layoutSensors();
})();
