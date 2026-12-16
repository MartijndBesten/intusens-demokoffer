/* Instellen op de sensor · v2: draairing, display en drukknop van de IntuSens DALI-2 Broadcast of Switch.
   Switch [BA]: drempel 10–100 % (stap 10), nalooptijd, modus A/S/E; geen basislicht.
   Volgorde, codes en bereiken volgens [DK] (bediening Broadcast):
   3 s vasthouden → 3,2,1,ULC · direct: lichtdrempel · 1× kort: nalooptijd ·
   2× kort: basislicht · 3× kort: bedrijfsmodus · 10 s niets → (CAL) → LOC ·
   ontgrendeld circa 10 s vasthouden → 3,2,1,dEF → LOC (fabrieksinstellingen).
   Tekening: schematisch naar het product (wit huis, geribbelde draairing, lens in het midden). */
(function () {
  'use strict';
  var IS = window.IS, svg = document.getElementById('sensor'), NS = 'http://www.w3.org/2000/svg';
  // DALI-2 Input Device: geen bediening op de sensor in de bronnen; inbedrijfstelling via de bovenliggende sturing [BA][LL]
  if (IS.IPD) {
    var F0 = IS.FACT;
    document.querySelector('#vInstellen .set-grid').outerHTML = '<div class="ib">' +
      '<div class="ib-lead"><b>De sensor meldt, het systeem regelt.</b> Een Input Device stel je niet op de sensor in, maar in de sturing waar hij aan hangt.</div>' +
      '<ol class="ib-steps">' +
      '<li><i>1</i><div><b>Aansluiten op de DALI-lijn</b><span>Twee aders op de klemmen DA en DA. De sensor wordt gevoed uit de lijn (maximaal ' + F0.ipdMA + ' mA). Polariteit is vrij.</span></div></li>' +
      '<li><i>2</i><div><b>Inbedrijfstellen in het systeem</b><span>Via de bovenliggende DALI-2-sturing, bijvoorbeeld LiveLink. Bij LiveLink gebeurt dat met de app LiveLink ONE.</span></div></li>' +
      '<li><i>3</i><div><b>Groepen en gedrag kiezen</b><span>In het systeem bepaal je welke armaturen bij welke sensor horen en hoe het licht reageert op aanwezigheid en daglicht.</span></div></li>' +
      '</ol>' +
      '<div class="ib-note"><b>Niet in de bronnen van deze tool</b><span>De stappen in LiveLink ONE en of er op het Input Device zelf iets in te stellen is. Gebruik daarvoor de LiveLink-documentatie. Het dagverloop in tabblad 1 is een voorbeeld: lichtdrempel 80 %, nalooptijd 10 minuten en twee lichtgroepen (raamzone en gangzone) op dezelfde DALI-lijn.</span></div></div>';
    window.SENSOR = { state: function () { return { mode: 'IPD', fn: 0, disp: '' }; } };
    return;
  }
  var CX = 380, CY = 356;
  var FN = [
    { k: 'thr', kop: 'Lichtdrempel', kort: 'Onder deze drempel gaat het licht aan bij aanwezigheid.', leds: [1, 0], bereik: '1–100 % in stappen van 1; onder het minimum OFF (lichtsensor uit: bij beweging altijd aan). Een instelling in procenten, geen luxwaarde. Na een nieuwe drempel kalibreert de sensor 2 minuten (CAL).' },
    { k: 'run', kop: 'Nalooptijd', kort: 'Zo lang blijft het licht aan na de laatste beweging.', leds: [0, 1], bereik: '1–100 minuten; TST = testmodus; OFF = bewegingsdetectie uit.' },
    { k: 'basic', kop: 'Basislicht', kort: 'Niveau na de nalooptijd. OFF = uit.', leds: [1, 1], bereik: 'OFF of 10–60 % in stappen van 10.' },
    { k: 'mode', kop: 'Bedrijfsmodus', kort: 'A = vanzelf aan. S = aan met de pulsdrukknop.', leds: [2, 2], bereik: 'A = Automatic: aan bij aanwezigheid en te weinig daglicht. S = Semi-Automatic: aan met een korte puls op de pulsdrukknop; uit gaat automatisch na de nalooptijd.' }
  ];
  if (IS.SW) FN = [      // Switch [BA 6.3, 6.4, 6.7]: geen basislicht; modus na 2× kort
    { k: 'thr', kop: 'Lichtdrempel', kort: 'Onder deze drempel gaat het licht aan bij aanwezigheid.', leds: [1, 0], bereik: '10–100 % in stappen van 10; onder 10 OFF (lichtsensor uit: bij beweging altijd aan). Een instelling in procenten, geen luxwaarde. Na een nieuwe drempel kalibreert de sensor 2 minuten (CAL).' },
    FN[1],
    { k: 'mode', kop: 'Bedrijfsmodus', kort: 'A = vanzelf aan. S = aan met de pulsdrukknop. E = extra sensor.', leds: [2, 2], bereik: 'A = Automatic: aan bij aanwezigheid en te weinig daglicht. S = Semi-Automatic: aan met een korte puls op de pulsdrukknop (L – T); uit na de nalooptijd. E = Extension: deze Switch is de extra sensor van een andere Switch, aangesloten op diens klem T.' }
  ];
  var st = { mode: 'LOC', fn: 0, work: null, disp: 'LOC', idle: 0, hold: -1, cal: 0, thrChanged: false, angle: 0, fb: '', fbT: 0 };
  var IDLE = 10, CAL_DEMO = 5;   // CAL duurt in werkelijkheid 2 minuten; hier ingekort

  function el(n, a, p, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; (p || svg).appendChild(e); return e; }
  // verlopen
  var defs = el('defs', {});
  function grad(id, type, stops, a) { var g = el(type, Object.assign({ id: id }, a || {}), defs); stops.forEach(function (s) { el('stop', { offset: s[0], 'stop-color': s[1] }, g); }); }
  grad('gRim', 'linearGradient', [[0, '#FFFFFF'], [1, '#DADDE0']], { x1: 0, y1: 0, x2: 0, y2: 1 });
  grad('gFace', 'radialGradient', [[0, '#FFFFFF'], [0.75, '#F7F8F9'], [1, '#E6E8EA']], { cx: '42%', cy: '36%', r: '75%' });
  grad('gLens', 'radialGradient', [[0, '#FFFFFF'], [1, '#E3E6E9']], { cx: '40%', cy: '35%', r: '70%' });
  el('ellipse', { cx: CX, cy: CY + 318, rx: 250, ry: 16, fill: 'rgba(0,0,0,.10)' });
  // draairing (geribbeld)
  var ringG = el('g', {});
  el('circle', { cx: CX, cy: CY, r: 306, 'class': 's-rim', id: 'sRim' }, ringG);
  for (var i = 0; i < 120; i++) { var a = i / 120 * Math.PI * 2; el('line', { x1: CX + Math.cos(a) * 276, y1: CY + Math.sin(a) * 276, x2: CX + Math.cos(a) * 302, y2: CY + Math.sin(a) * 302, 'class': 's-tick' }, ringG); }
  el('circle', { cx: CX, cy: CY - 289, r: 7, 'class': 's-mark' }, ringG);
  // huis
  el('circle', { cx: CX, cy: CY, r: 268, 'class': 's-face' });
  el('circle', { cx: CX, cy: CY, r: 74, 'class': 's-lens' });
  for (var j = 1; j <= 4; j++) el('circle', { cx: CX, cy: CY, r: j * 15, 'class': 's-facet' });
  el('circle', { cx: CX, cy: CY, r: 5, fill: '#C3C7CB' });
  // display (schijnt door het huis)
  el('rect', { x: CX - 104, y: CY - 208, width: 208, height: 92, rx: 14, 'class': 's-disp' });
  var dTxt = el('text', { x: CX + 3, y: CY - 139, 'class': 's-dtxt', 'text-anchor': 'middle' }, null, 'LOC');
  // leds met pictogram: licht (zon) en tijd (klok)
  var ledSun = el('circle', { cx: CX - 150, cy: CY + 96, r: 10, 'class': 's-led' }), ledClk = el('circle', { cx: CX + 150, cy: CY + 96, r: 10, 'class': 's-led' });
  (function () { var x = CX - 150, y = CY + 134, d = ''; for (var k = 0; k < 8; k++) { var b = k / 8 * 6.2832; d += 'M' + (x + Math.cos(b) * 12) + ' ' + (y + Math.sin(b) * 12) + 'L' + (x + Math.cos(b) * 17) + ' ' + (y + Math.sin(b) * 17); } el('path', { d: d, 'class': 's-ic' }); el('circle', { cx: x, cy: y, r: 7, 'class': 's-ic' }); })();
  el('circle', { cx: CX + 150, cy: CY + 134, r: 14, 'class': 's-ic' }); el('path', { d: 'M' + (CX + 150) + ' ' + (CY + 125) + ' V' + (CY + 134) + ' h7', 'class': 's-ic' });
  // drukknop met voortgangsring
  var BX = CX, BY = CY + 178;
  var prog = el('circle', { cx: BX, cy: BY, r: 46, 'class': 's-prog', transform: 'rotate(-90 ' + BX + ' ' + BY + ')', 'stroke-dasharray': '0 999' });
  var btn = el('circle', { cx: BX, cy: BY, r: 36, 'class': 's-btn' });
  // draaipijlen (verschijnen als draaien zin heeft)
  var arrows = el('g', { 'class': 's-arrow' });
  el('path', { d: arc(330, -62, -28) + arrowHead(330, -28, 1), 'class': 's-arrow show' }, arrows);
  el('path', { d: arc(330, -118, -152) + arrowHead(330, -152, -1), 'class': 's-arrow show' }, arrows);
  function pt(r, deg) { var a = deg * Math.PI / 180; return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; }
  function arc(r, d0, d1) { var p = pt(r, d0), q = pt(r, d1); return 'M' + p[0] + ' ' + p[1] + ' A' + r + ' ' + r + ' 0 0 ' + (d1 > d0 ? 1 : 0) + ' ' + q[0] + ' ' + q[1]; }
  function arrowHead(r, d, dir) { var q = pt(r, d), a = pt(r - 14, d - dir * 5), b = pt(r + 14, d - dir * 5); return ' M' + a[0] + ' ' + a[1] + ' L' + q[0] + ' ' + q[1] + ' L' + b[0] + ' ' + b[1]; }

  function show(txt) { st.disp = txt; dTxt.textContent = txt; }
  function fb(t) { st.fb = t; st.fbT = 1.6; document.getElementById('sFb').textContent = t; }
  function cur() { return st.work[FN[st.fn].k]; }
  function showVal() { show(IS.disp(FN[st.fn].k, cur())); }
  function leds() {
    var L = st.mode === 'EDIT' ? FN[st.fn].leds : [0, 0], blink = Math.floor(Date.now() / 350) % 2;
    [ledSun, ledClk].forEach(function (e, i) { var on = L[i] === 1 || (L[i] === 2 && blink); e.setAttribute('class', 's-led' + (on ? ' on' : '')); });
  }
  function unlock() { st.mode = 'EDIT'; st.fn = 0; st.work = JSON.parse(JSON.stringify(IS.settings())); st.idle = 0; st.thrChanged = false; show('ULC'); fb('Ontgrendeld'); setTimeout(function () { if (st.mode === 'EDIT' && st.disp === 'ULC') showVal(); render(); }, 900); }
  function lock(saved) {
    if (saved !== false && st.work) IS.setSettings(st.work, 'sensor');
    st.mode = 'LOC'; st.work = null; show('LOC'); fb('Opgeslagen · vergrendeld'); render();
  }
  function shortPress() {
    if (st.mode === 'LOC') { show('LOC'); fb('Vergrendeld: 3 s vasthouden'); render(); return; }
    if (st.mode !== 'EDIT') return;
    if (st.fn < FN.length - 1) { st.fn++; fb('Kort gedrukt → ' + FN[st.fn].kop.toLowerCase()); } else fb('Laatste instelling · wacht 10 s');
    st.idle = 0; showVal(); render();
  }
  function turn(d) {
    st.angle += d * 9; ringG.setAttribute('transform', 'rotate(' + st.angle + ' ' + CX + ' ' + CY + ')');
    if (st.mode !== 'EDIT') { show(st.mode === 'CAL' ? 'CAL' : 'LOC'); if (st.mode === 'LOC') fb('Vergrendeld: 3 s vasthouden'); render(); return; }
    var f = FN[st.fn], arr = IS.RANGE[f.k], i = arr.indexOf(cur()); if (i < 0) i = 0;
    i = Math.max(0, Math.min(arr.length - 1, i + d));
    st.work[f.k] = arr[i]; if (f.k === 'thr') st.thrChanged = true;
    st.idle = 0; showVal(); fb(f.kop + ': ' + IS.label(f.k, arr[i])); render();
  }

  // vasthouden / drukken (muis en aanraking)
  var downAt = 0, holdTimer = null;
  function down() {
    downAt = performance.now(); st.hold = 0; btn.setAttribute('class', 's-btn down');
    clearInterval(holdTimer);
    holdTimer = setInterval(function () {
      var s = (performance.now() - downAt) / 1000; st.hold = s;
      if (st.mode === 'LOC' || st.mode === 'COUNT') {
        if (s >= 0.6) { st.mode = 'COUNT'; show(s < 1.6 ? '3' : s < 2.4 ? '2' : '1'); }
        if (s >= 3) { clearInterval(holdTimer); unlock(); st.holdDone = true; }
      } else if (st.mode === 'EDIT' && s >= 1) {
        st.idle = 0;
        if (s >= 7) show(s < 8 ? '3' : s < 9 ? '2' : '1');
        if (s >= 10) { clearInterval(holdTimer); show('dEF'); st.work = JSON.parse(JSON.stringify(IS.FACTORY)); st.holdDone = true; st.mode = 'DEF'; fb('Fabrieksinstellingen'); setTimeout(function () { lock(true); }, 1200); }
      }
      render();
    }, 50);
  }
  function up() {
    clearInterval(holdTimer); btn.setAttribute('class', 's-btn');
    var s = (performance.now() - downAt) / 1000; st.hold = -1;
    if (st.holdDone) { st.holdDone = false; render(); return; }
    if (st.mode === 'COUNT') { st.mode = 'LOC'; show('LOC'); fb('Te kort: 3 s vasthouden'); render(); return; }
    if (s < 0.6) shortPress();
    else if (st.mode === 'EDIT') showVal();
    render();
  }
  [btn, document.getElementById('sBtn')].forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} down(); });
    b.addEventListener('pointerup', function () { if (st.hold >= 0) up(); });
    b.addEventListener('pointercancel', function () { if (st.hold >= 0) up(); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  document.getElementById('sUp').onclick = function () { turn(1); };
  document.getElementById('sDown').onclick = function () { turn(-1); };
  svg.addEventListener('wheel', function (e) { e.preventDefault(); turn(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  // de ring zelf vastpakken en draaien
  var rim = document.getElementById('sRim'), grab = null;
  function ang(e) { var b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 760 - CX, y = (e.clientY - b.top) / b.height * 760 - CY; return Math.atan2(y, x) * 180 / Math.PI; }
  rim.addEventListener('pointerdown', function (e) { e.preventDefault(); grab = { a: ang(e), acc: 0 }; rim.setPointerCapture(e.pointerId); rim.style.cursor = 'grabbing'; });
  rim.addEventListener('pointermove', function (e) {
    if (!grab) return; var a = ang(e), d = a - grab.a; if (d > 180) d -= 360; if (d < -180) d += 360; grab.a = a; grab.acc += d;
    while (grab.acc >= 9) { grab.acc -= 9; turn(1); } while (grab.acc <= -9) { grab.acc += 9; turn(-1); }
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) { rim.addEventListener(ev, function () { grab = null; rim.style.cursor = 'grab'; }); });

  // 10 s niets doen → (CAL) → LOC
  setInterval(function () {
    if (st.mode === 'EDIT' && !(st.hold >= 0.6) && !grab) {
      st.idle += 0.1;
      if (st.idle >= IDLE) {
        if (st.thrChanged) { IS.setSettings(st.work, 'sensor'); st.mode = 'CAL'; st.cal = 0; show('CAL'); fb('Opgeslagen · kalibreren'); }
        else lock(true);
      }
    } else if (st.mode === 'CAL') { st.cal += 0.1; if (st.cal >= CAL_DEMO) lock(false); }
    if (st.fbT > 0) { st.fbT -= 0.1; if (st.fbT <= 0) document.getElementById('sFb').textContent = ''; }
    render();
  }, 100);

  // tekstdeel: alleen de instructie die nu telt
  var stepEl = document.getElementById('sStep'), flowEl = document.getElementById('sFlow'), valsEl = document.getElementById('sVals');
  var FLOW = ['Ontgrendelen'].concat(FN.map(function (f) { return f.k === 'mode' ? 'Modus' : f.kop; }), ['Opslaan']);
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  var lastStep = '';
  function render() {
    leds();
    var need = st.mode === 'LOC' || st.mode === 'COUNT' ? 3 : 0, h = st.hold >= 0 ? st.hold : 0;
    var frac = st.mode === 'COUNT' || (st.mode === 'LOC' && h > 0) ? Math.min(1, h / 3) : (st.mode === 'EDIT' && h >= 1 ? Math.min(1, h / 10) : 0);
    prog.setAttribute('stroke-dasharray', (frac * 289) + ' 999');
    arrows.setAttribute('class', 's-arrow' + (st.mode === 'EDIT' ? ' show' : ''));
    var active = st.mode === 'EDIT' ? st.fn + 1 : (st.mode === 'COUNT' || st.mode === 'LOC') ? 0 : st.mode === 'CAL' ? FLOW.length - 1 : -1, k, t, p, extra = '';
    if (st.mode === 'LOC') { k = 'Vergrendeld · LOC'; t = 'Houd de knop <em>3 seconden</em> vast'; p = 'Het display telt af: 3 – 2 – 1 – ULC.'; }
    else if (st.mode === 'COUNT') { k = 'Ontgrendelen'; t = 'Blijf vasthouden … <em>' + esc(st.disp) + '</em>'; p = 'Loslaten bij ULC.'; }
    else if (st.mode === 'CAL') { k = 'CAL · kalibratie'; t = 'De sensor <em>kalibreert</em>'; p = 'Na een nieuwe lichtdrempel: 2 minuten (hier ingekort). Daarna vergrendeld.'; }
    else if (st.mode === 'DEF') { k = 'dEF'; t = '<em>Fabrieksinstellingen</em> terug'; p = 'Alle waarden terug, daarna vergrendeld.'; }
    else {
      var f = FN[st.fn], nxt = st.fn < FN.length - 1 ? 'Kort drukken → ' + FN[st.fn + 1].kop.toLowerCase() + '.' : 'Klaar? Wacht 10 s: opslaan.';
      k = f.kop + ' · fabriek ' + IS.label(f.k, IS.FACTORY[f.k]).replace(' · Automatic', ''); t = 'Draai de ring: <em>' + esc(IS.label(f.k, cur())) + '</em>'; p = f.kort + ' <b>' + nxt + '</b>';
      extra = '<div class="idle"><i style="width:' + Math.min(100, st.idle / IDLE * 100) + '%"></i></div><div class="idle-t">' + (st.hold >= 1 ? 'Blijf 10 s vasthouden voor fabrieksinstellingen' : 'Opslaan over ' + Math.max(0, Math.ceil(IDLE - st.idle)) + ' s zonder bediening') + '</div>';
    }
    var hs = '<button class="ic-btn" id="sInfo" type="button" aria-label="Meer uitleg">i</button><small>' + k + '</small><h3>' + t + '</h3><p>' + p + '</p>' + extra;
    if (hs !== lastStep) { lastStep = hs; stepEl.innerHTML = hs; document.getElementById('sInfo').onclick = moreInfo; }
    var fl = FLOW.map(function (x, i) { return '<li class="' + (i === active ? 'on' : (active > i ? 'done' : '')) + '"><i>' + (i + 1) + '</i><b>' + x + '</b></li>'; }).join('');
    if (flowEl.innerHTML !== fl) flowEl.innerHTML = fl;
    var s = st.work || IS.settings(), F = IS.FACTORY;
    var v = FN.map(function (f) { return f.k; }).map(function (key, i) { return '<div class="' + (st.mode === 'EDIT' && st.fn === i ? 'on' : '') + '"><small>' + FN[i].kop + '</small><b>' + esc(IS.label(key, s[key]).replace(' · Automatic', '').replace(' · Semi-Automatic', '').replace(' · Extension', '')) + '</b><span>fabriek ' + esc(IS.label(key, F[key]).replace(' · Automatic', '')) + '</span></div>'; }).join('');
    if (valsEl.innerHTML !== v) valsEl.innerHTML = v;
  }
  function moreInfo() {
    window.TOOL.info('Instellen op de sensor',
      '<table><tr><th>Bediening</th><th>Instelling</th><th>Bereik</th></tr>' +
      '<tr><td>3 s vasthouden</td><td><b>Ontgrendelen</b></td><td>display 3 – 2 – 1 – ULC</td></tr>' +
      FN.map(function (f, i) { return '<tr><td>' + (i === 0 ? 'direct · draaien' : i + '× kort · draaien') + '</td><td><b>' + f.kop + '</b></td><td>' + f.bereik + '</td></tr>'; }).join('') +
      '<tr><td>10 s niets doen</td><td><b>Opslaan</b></td><td>CAL na een nieuwe lichtdrempel (2 min), daarna LOC</td></tr>' +
      '<tr><td>vergrendeld vasthouden tot ULC, daarna nog ±10 s</td><td><b>Fabrieksinstellingen</b></td><td>3 – 2 – 1 – dEF: 80 % · 10 min · ' + (IS.SW ? '' : 'OFF · ') + 'A</td></tr></table>' +
      (IS.SW ? '<p>De Switch heeft <b>geen basislicht</b> en dimt niet: het licht is aan of uit.</p>'
        : '<p><b>dAF</b> op het display: DALI-kortsluiting of DALI-storing; verdwijnt zodra die is verholpen.</p>') +
      '<p><b>TST</b>: het licht schakelt bij iedere beweging afwisselend aan en uit, tot de instelling wordt gewijzigd.' + (IS.SW ? '' : ' <b>Basislicht</b> duurt even lang als de nalooptijd en blijft uit zolang er genoeg daglicht is.') + '</p>' +
      '<p>Bron: TRILUX-handleiding „Bedienung und Vernetzung” IntuSens, 10495316 (versie 260703), gecontroleerd 10-12-2026. In deze demo duurt CAL 5 seconden.</p>');
  }
  IS.on(function (src) { if (src === 'reset') { st.mode = 'LOC'; st.work = null; show('LOC'); } render(); });
  window.SENSOR = {
    state: function () { return { mode: st.mode, fn: st.fn, disp: st.disp }; },
    press: shortPress, turn: turn,
    holdFor: function (sec) { down(); downAt = performance.now() - sec * 1000; },
    release: up, idle: function (s) { st.idle = s; }
  };
  render();
})();
