/* =====================================================================
   Aansluitschema IntuSens · v3.1 (dynamische SVG), drie uitgaven uit één bron.
   v3.1: Nederlandse functienamen met productnaam eronder, productfoto's van
   trilux.com, iedere sensor apart getekend (tot en met 3, daarna ingekort),
   vaste 230 V van DALI-armaturen ook in het principe, klemmen DA / DA volgens
   de opdruk in montagehandleiding 10495315, PE alleen waar aanwezig:
   vierkant = doorgaande klem op de sensor (klasse II), rond = apparaatklem.
   Switch [BA]: klemmen L, N, PE, T; geschakelde uitgang L′; Extension op T.
   Twee weergaven: Principe (verkoop) en Bedrading (aders en klemmen).
   Klemmen volgens [DK]: Broadcast L, N, PE, T en DALI; pulsdrukknop
   (maakcontact) tussen L en T. Input Devices alleen op de twee DALI-aders.
   Kabels: algemene DALI-richtlijn [DA]; productspecifieke grenzen staan
   niet in onze bronnen en zijn zo gemarkeerd.
   Aderkleuren: gebruikelijke 5-aderige installatiekabel (bruin, blauw,
   groen/geel, zwart, grijs); DALI-aders zijn niet genormeerd van kleur.
   ===================================================================== */
(function () {
  'use strict';
  var IS = window.IS, svg = document.getElementById('wire'), NS = 'http://www.w3.org/2000/svg';
  var mode = 'principe', sel = null, hov = null, cur = null;
  var RY = { pe: 150, n: 182, l: 214, da: 258, db: 290 }, KEYS5 = ['pe', 'n', 'l', 'da', 'db'], KL = { pe: 'PE', n: 'N', l: 'L', da: 'DA', db: 'DA', ls: 'L′' };
  var SW = !!(window.VAR && window.VAR.sw), IPD = !!(window.VAR && window.VAR.ipd), RYS = { pe: 150, n: 182, l: 214, ls: 246 };
  var LINK = { ipd: ['bc'], pb: ['bc'], lum: [], sup: [], bc: [], app: ['bc'] };

  function el(n, a, p, txt) { var e = document.createElementNS(NS, n); for (var k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; (p || cur || svg).appendChild(e); return e; }
  function g(c) { var e = el('g', { 'data-c': c }, svg); return e; }
  function text(x, y, t, cls, anchor, p) { return el('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'middle' }, p, t); }
  function wire(d, cls, nets, p) { return el('path', { d: d, 'class': 'w ' + cls, 'data-n': nets }, p || svg); }
  function wirePE(d, nets) { wire(d, 'w-pe', nets); el('path', { d: d, 'class': 'w-pe2', 'data-n': nets }, svg); }
  function coreWire(k, d, nets) { if (k === 'pe') wirePE(d, nets); else wire(d, 'w-' + k, nets); }
  function hitbox(grp, x, y, w, h) { el('rect', { x: x, y: y, width: w, height: h, rx: 14, 'class': 'hit' }, grp); }
  var V = window.VAR, clipN = 0;
  // productfoto (trilux.com) in een afgeronde tegel
  function photo(p, x, y, w, src) {
    var id = 'wc' + (++clipN), cp = el('clipPath', { id: id }, p); el('rect', { x: x, y: y, width: w, height: w, rx: 12 }, cp);
    el('rect', { x: x, y: y, width: w, height: w, rx: 12, 'class': 'ph' }, p);
    var im = el('image', { x: x, y: y, width: w, height: w, 'clip-path': 'url(#' + id + ')', preserveAspectRatio: 'xMidYMid slice' }, p);
    im.setAttribute('href', window.ASSET(src)); return im;
  }
  function pill(p, cx, y, t, solid) { var w = t.length * 8.4 + 26; el('rect', { x: cx - w / 2, y: y - 14, width: w, height: 28, rx: 14, 'class': solid ? 'pill on' : 'pill' }, p); text(cx, y + 5, t, solid ? 'pill-t on' : 'pill-t', 'middle', p); }
  var IMG = { sens: 'assets/product/intusens-opbouw.jpg', pb4: 'assets/product/livelink-pb4.jpg' };
  function card(c, x, top, w, h, title, prod, sub) {
    var gg = g(c); el('rect', { x: x, y: top, width: w, height: h, rx: 20, 'class': 'box' }, gg);
    var yy = top + h - (prod ? 62 : 44);
    text(x + w / 2, yy, title, w < 190 ? 't-h' : 't-big', 'middle', gg);
    if (prod) text(x + w / 2, yy + 24, prod, 't-p', 'middle', gg);
    if (sub) text(x + w / 2, top + h - 16, sub, 't-s', 'middle', gg).setAttribute('style', w < 190 ? 'font-size:14px' : '');
    hitbox(gg, x, top, w, h); return { g: gg, x: x, w: w, top: top, h: h, cx: x + w / 2 };
  }
  // extra sensoren onderaan: tot en met `max` stuks elk apart, daarboven de eerste drie en een teller
  function sensorRow(n, x0, wC, max, title, sub, nets, busY, jx) {
    var show = n <= max ? n : 3, xs = [], gap = 10;
    for (var i = 0; i < show; i++) {
      var x = x0 + i * (wC + gap), c = card('ipd', x, 420, wC, 170, title + (n > 1 ? ' ' + (i + 1) : ''), null, sub);
      photo(c.g, c.cx - 38, 432, 76, IMG.sens); c.g.appendChild(c.g.querySelector('.hit')); xs.push(c.cx);
    }
    if (n > show) { var rx = x0 + show * (wC + gap) + 50; rep(rx, 505, '+ ' + (n - show), 'ipd'); xs.push(rx); }
    if (busY != null) {
      wire('M' + jx + ' 235 V' + busY + ' M' + Math.min(xs[0], jx) + ' ' + busY + ' H' + Math.max(xs[xs.length - 1], jx), 'w-dali', nets); el('circle', { cx: jx, cy: 235, r: 9, 'class': 'ico-f jn', 'data-n': nets }, svg);
      xs.forEach(function (x, i) { if (n > show && i === xs.length - 1) wire('M' + x + ' ' + busY + ' V485', 'w-dali', nets); else wire('M' + x + ' ' + busY + ' V420', 'w-dali', nets); });
    }
    return xs;
  }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }

  /* ---------- pictogrammen ---------- */
  function icoSensor(p, cx, cy, r, ipd) {
    el('circle', { cx: cx, cy: cy, r: r, 'class': 'lum' }, p);
    el('circle', { cx: cx, cy: cy, r: r * 0.72, 'class': 'ico', 'stroke-dasharray': ipd ? null : '2 5' }, p);
    el('circle', { cx: cx, cy: cy, r: r * 0.3, 'class': 'ico-f' }, p);
  }
  function icoLum(p, cx, cy, w) {
    el('path', { d: 'M' + (cx - w / 2 + 6) + ' ' + (cy + 10) + ' L' + (cx - w / 2 - 12) + ' ' + (cy + 44) + ' H' + (cx + w / 2 + 12) + ' L' + (cx + w / 2 - 6) + ' ' + (cy + 10) + ' Z', 'class': 'glow' }, p);
    el('rect', { x: cx - w / 2, y: cy - 9, width: w, height: 18, rx: 5, 'class': 'lum' }, p);
  }
  function icoPB(p, cx, cy) {
    el('circle', { cx: cx - 20, cy: cy, r: 5, 'class': 'term' }, p); el('circle', { cx: cx + 20, cy: cy, r: 5, 'class': 'term' }, p);
    el('path', { d: 'M' + (cx - 20) + ' ' + (cy - 16) + ' H' + (cx + 20) + ' M' + cx + ' ' + (cy - 16) + ' V' + (cy - 34) + ' M' + (cx - 10) + ' ' + (cy - 34) + ' H' + (cx + 10), 'class': 'ico' }, p);
  }
  function icoSup(p, cx, cy, r) {
    el('circle', { cx: cx, cy: cy, r: r, 'class': 'lum' }, p);
    el('path', { d: 'M' + (cx - r * 0.55) + ' ' + cy + ' q' + (r * 0.275) + ' ' + (-r * 0.7) + ' ' + (r * 0.55) + ' 0 t' + (r * 0.55) + ' 0', 'class': 'ico' }, p);
  }
  function rep(x, y, t, nets) {
    var gg = el('g', { 'data-n': nets }, svg), w = t.length * 11.5 + 30;
    el('rect', { x: x - w / 2, y: y - 20, width: w, height: 40, rx: 20, 'class': 'rep' }, gg); text(x, y + 7, t, 'rep-t', 'middle', gg);
  }

  /* ---------- principe: DALI-2 Broadcast ---------- */
  function principe() {
    var r = IS.room(), b = IS.budget(), y = 235;
    wire('M250 ' + y + ' H390', 'w-230', 'sup bc');
    wire('M670 ' + y + ' H1010', 'w-dali', 'bc lum ipd');
    wire('M150 140 V62 H1180 V120', 'w-230 thin', 'sup lum');
    text(320, y - 20, '230 V', 't-c'); text(840, y - 22, 'DALI-lijn · stuursignaal', 't-c'); text(665, 48, '230 V · vaste voeding van de armaturen (niet geschakeld)', 't-c');
    var s = card('sup', 50, 140, 200, 190, '230 V', null, 'vaste voeding'); icoSup(s.g, s.cx, s.top + 68, 40);
    var c = card('bc', 390, 105, 280, 260, V.main, V.mainProd, 'voedt en stuurt de DALI-lijn · ' + IS.FACT.busMA + ' mA'); photo(c.g, c.cx - 62, c.top + 30, 124, IMG.sens); pill(c.g, c.cx, c.top, 'regelt het licht', true); c.g.appendChild(c.g.querySelector('.hit'));
    var l = card('lum', 1010, 120, 340, 230, plural(r.lums, 'armatuur', 'armaturen'), null, 'één groep · dimmen samen · ' + b.drv + ' mA');
    for (var i = 0; i < 3; i++) icoLum(l.g, l.cx - 100 + i * 100, l.top + 62, 72);
    if (r.ipd > 0) sensorRow(r.ipd, 640, 176, 4, V.ext, 'Input Device · ' + IS.FACT.ipdMA + ' mA', 'ipd bc', 392, 840).length && pillRow('ipd', 640, 'detecteert alleen');
    if (r.pb) {
      wire('M490 365 V420', 'w-t', 'pb bc');
      var p = card('pb', 380, 420, 220, 170, 'Pulsdrukknop', null, 'inschakelen (modus S)'); icoPB(p.g, p.cx, 420 + 70);
    }
    if (b.over) text(1370, 30, 'DALI-budget overschreden: ' + b.tot + ' van ' + b.max + ' mA', 'over-t', 'end');
  }
  function pillRow(c, x, t) { var gg = svg.querySelector('g[data-c="' + c + '"]'); if (gg) pill(gg, x + 88, 603, t, false); }

  /* ---------- principe: Input Device met LiveLink ---------- */
  function principeIpd() {
    var r = IS.room(), b = IS.budget(), y = 235, LL = b.ll, F = IS.FACT;
    wire('M250 ' + y + ' H390', 'w-230', 'sup bc');
    wire('M670 ' + y + ' H1010', 'w-dali', 'bc lum ipd pb');
    wire('M150 140 V62 H1180 V120', 'w-230 thin', 'sup lum');
    text(320, y - 20, '230 V', 't-c'); text(840, y - 22, 'DALI-lijn · stuursignaal', 't-c'); text(665, 48, '230 V · vaste voeding van de armaturen (niet geschakeld)', 't-c');
    var s = card('sup', 50, 140, 200, 190, '230 V', null, 'vaste voeding'); icoSup(s.g, s.cx, s.top + 68, 40);
    var c = card('bc', 390, 105, 280, 260, V.ctl, LL.naam, (room2() ? 'extra DALI-lijn van de controller' : 'geïntegreerde DALI-lijn') + ' · ' + LL.ma + ' mA'); photo(c.g, c.cx - 62, c.top + 30, 124, LL.img); pill(c.g, c.cx, c.top, 'regelt het licht', true); c.g.appendChild(c.g.querySelector('.hit'));
    var l = card('lum', 1010, 120, 340, 230, plural(r.lums, 'armatuur', 'armaturen'), null, 'voorbeeld: 2 groepen op één lijn · ' + b.drv + ' mA');
    [0, 1, 2, 3].forEach(function (i) { var x = l.cx - 120 + i * 80 + (i > 1 ? 0 : 0); icoLum(l.g, x, l.top + 52, 56); if (i < 2) l.g.lastChild.previousSibling.setAttribute('opacity', '.3'); });
    text(l.cx - 80, l.top + 122, 'groep 1 · raamzone', 't-s', 'middle', l.g).setAttribute('style', 'font-size:14px'); text(l.cx + 80, l.top + 122, 'groep 2 · gangzone', 't-s', 'middle', l.g).setAttribute('style', 'font-size:14px');
    l.g.appendChild(l.g.querySelector('.hit'));
    // LiveLink ONE: de app waarmee je instelt; geen regelaar en geen onderdeel van de bedrading
    wire('M150 420 V378 H330 V300 H390', 'w-t', 'app bc');
    var a = card('app', 50, 420, 200, 170, 'LiveLink ONE', null, 'app · alleen instellen'); el('rect', { x: a.cx - 22, y: 436, width: 44, height: 70, rx: 8, 'class': 'lum' }, a.g); el('circle', { cx: a.cx, cy: 496, r: 3.5, 'class': 'ico-f' }, a.g); el('path', { d: 'M' + (a.cx - 12) + ' 452 h24 M' + (a.cx - 12) + ' 464 h24 M' + (a.cx - 12) + ' 476 h14', 'class': 'ico' }, a.g); a.g.appendChild(a.g.querySelector('.hit'));
    text(262, 368, 'WLAN', 't-s', 'middle').setAttribute('data-n', 'app');
    var x0 = r.pb ? 650 : 470, wC = r.pb ? 150 : 176, max = r.pb ? 4 : 4, xs;
    if (r.pb) {
      var k = card('pb', 290, 420, 150, 170, 'Drukknop', null, 'gewone toets'); icoPB(k.g, k.cx, 490); k.g.appendChild(k.g.querySelector('.hit'));
      wire('M440 505 H470', 'w-t', 'pb');
      var q = card('pb', 470, 420, 160, 170, 'PB4', null, 'koppelaar · ' + F.pb4MA + ' mA'); photo(q.g, q.cx - 38, 432, 76, IMG.pb4); q.g.appendChild(q.g.querySelector('.hit'));
      wire('M550 420 V392 H' + (x0 + wC / 2), 'w-dali', 'pb bc');
    }
    xs = sensorRow(b.nIpd, x0, wC, max, V.extShort, 'meldt · ' + F.ipdMA + ' mA', 'ipd bc', 392, 840);
    var gi = svg.querySelector('g[data-c="ipd"]'); if (gi) pill(gi, x0 + wC / 2, 603, 'detecteert alleen', false);
    if (b.over) text(1370, 30, 'DALI-budget overschreden: ' + b.tot + ' van ' + b.max + ' mA', 'over-t', 'end');
  }
  function room2() { return IS.room().ctl === 'gw'; }

  /* ---------- bedrading: Broadcast en Input Device ---------- */
  function bedrading() {
    var r = IS.room(), b = IS.budget(), strips = [], F = IS.FACT;
    function strip(grp, x, keys, thru) {
      var y0 = RY[keys[0]] - 18, y1 = RY[keys[keys.length - 1]] + 18;
      el('rect', { x: x - 34, y: y0, width: 68, height: y1 - y0, rx: 10, 'class': 'strip' }, grp);
      keys.forEach(function (k) {
        if (thru && thru.indexOf(k) >= 0) el('rect', { x: x - 25, y: RY[k] - 7, width: 14, height: 14, rx: 2, 'class': 'term' }, grp); else el('circle', { cx: x - 18, cy: RY[k], r: 7, 'class': 'term' }, grp);
        text(x + 10, RY[k] + 5, KL[k], 't-k', 'middle', grp);
      });
      el('rect', { x: x - 10, y: y1, width: 20, height: 356 - y1, 'class': 'strip' }, grp);
      strips.push({ x: x, keys: keys, c: grp.getAttribute('data-c') });
    }
    var X = { sup: 96, pb: 236, bc: IPD ? 262 : 392 }, xs = IPD ? 430 : 560;
    var gs = g('sup'); el('rect', { x: 30, y: 356, width: 132, height: 150, rx: 16, 'class': 'box' }, gs); icoSup(gs, 96, 408, 30);
    text(96, 468, 'Voeding', 't-h', 'middle', gs); text(96, 490, '230 V', 't-s', 'middle', gs); strip(gs, X.sup, ['pe', 'n', 'l']); hitbox(gs, 30, 130, 132, 376);

    var gb = g('bc'), bx = X.bc; el('rect', { x: bx - 92, y: 356, width: 184, height: 208, rx: 16, 'class': 'box' }, gb);
    photo(gb, bx - 44, 366, 88, IPD ? b.ll.img : IMG.sens);
    text(bx, 482, IPD ? V.ctl : V.main, 't-h', 'middle', gb); text(bx, 505, IPD ? 'LiveLink ' + b.ll.kort : V.mainProd, 't-p', 'middle', gb);
    text(bx, 528, IPD ? 'regelt de armaturen' : 'regelt · voedt de DALI-lijn', 't-s', 'middle', gb).setAttribute('style', 'font-size:14px'); text(bx, 548, (IPD ? 'DALI-lijn ' : 'DALI-uitgang ') + b.max + ' mA', 't-s', 'middle', gb).setAttribute('style', 'font-size:14px');
    // Broadcast: klasse II, PE-klemmen op de opdruk → doorgaande klem. Controller: beschermingsklasse I → PE aangesloten. Gateway: PE onbekend → niet getekend.
    strip(gb, bx, IPD ? (r.ctl === 'gw' ? ['n', 'l', 'da', 'db'] : KEYS5) : KEYS5, IPD ? null : ['pe']); hitbox(gb, bx - 92, 130, 184, 434);

    var lumX = [], repL = null, nl = r.lums, x = xs;
    if (nl <= 3) for (var i = 0; i < nl; i++) { lumX.push({ x: x + 65, n: i + 1 }); x += 130; }
    else { lumX.push({ x: x + 65, n: 1 }); x += 130; repL = { x: x + 55, t: '+ ' + (nl - 2) }; x += 110; lumX.push({ x: x + 65, n: nl }); x += 130; }
    var LP = window.OFFICE && IPD ? window.OFFICE.lums() : null;
    lumX.forEach(function (L) {
      var gl = g('lum'); el('rect', { x: L.x - 58, y: 356, width: 116, height: 138, rx: 16, 'class': 'box' }, gl); icoLum(gl, L.x, 386, 64);
      text(L.x, 458, 'Armatuur ' + L.n, 't-c', 'middle', gl); text(L.x, 480, plural(r.dpl, 'driver', 'drivers') + ' · ' + r.dpl * F.driverMA + ' mA', 't-s', 'middle', gl).setAttribute('style', 'font-size:14px');
      strip(gl, L.x, KEYS5); hitbox(gl, L.x - 58, 130, 116, 364);
    });
    var ipdX = [], repI = null, ni = b.nIpd; x += 24;
    if (ni <= 3) for (var j = 0; j < ni; j++) { ipdX.push({ x: x + 60, n: j + 1 }); x += 120; }
    else { ipdX.push({ x: x + 60, n: 1 }); x += 120; repI = { x: x + 50, t: '+ ' + (ni - 2) }; x += 100; ipdX.push({ x: x + 60, n: ni }); x += 120; }
    ipdX.forEach(function (I) {
      var gi = g('ipd'); el('rect', { x: I.x - 56, y: 356, width: 112, height: 152, rx: 16, 'class': 'box' }, gi); photo(gi, I.x - 30, 364, 60, IMG.sens);
      text(I.x, 448, V.extShort === 'Sensor' ? 'Sensor ' + I.n : 'Extra sensor ' + I.n, 't-c', 'middle', gi).setAttribute('style', 'font-size:15px'); text(I.x, 468, 'Input Device', 't-p', 'middle', gi).setAttribute('style', 'font-size:13.5px'); text(I.x, 488, 'max. ' + F.ipdMA + ' mA', 't-s', 'middle', gi).setAttribute('style', 'font-size:14px');
      strip(gi, I.x, ['da', 'db']); hitbox(gi, I.x - 56, 240, 112, 268);
    });

    KEYS5.forEach(function (k) {
      var on = strips.filter(function (s) { return s.keys.indexOf(k) >= 0; });
      for (var i = 0; i < on.length - 1; i++) {
        var a = on[i], c = on[i + 1], x0 = a.x + 34, x1 = c.x - 34, nets = 'rail-' + k + ' ' + a.c + ' ' + c.c + (k === 'da' || k === 'db' ? ' bc ipd' : '');
        var brk = (repL && a.c === 'lum' && c.c === 'lum') ? repL : (repI && a.c === 'ipd' && c.c === 'ipd') ? repI : null;
        if (brk) { coreWire(k, 'M' + x0 + ' ' + RY[k] + ' H' + (brk.x - 30), nets); coreWire(k, 'M' + (brk.x + 30) + ' ' + RY[k] + ' H' + x1, nets); }
        else coreWire(k, 'M' + x0 + ' ' + RY[k] + ' H' + x1, nets);
      }
    });
    if (repL) { el('path', { d: 'M' + (repL.x - 30) + ' 132 l10 176 M' + (repL.x + 20) + ' 132 l10 176', 'class': 'brk', 'data-n': 'lum' }, svg); rep(repL.x, 425, repL.t, 'lum'); }
    if (repI) { el('path', { d: 'M' + (repI.x - 30) + ' 240 l8 68 M' + (repI.x + 22) + ' 240 l8 68', 'class': 'brk', 'data-n': 'ipd' }, svg); rep(repI.x, 425, repI.t, 'ipd'); }

    // Input Device-uitgave: koppelaar PB4 op de DALI-lijn en de drukknop als losse onderdelen
    if (IPD && r.pb) {
      var px = x + 70, gq = g('pb'); el('rect', { x: px - 60, y: 356, width: 120, height: 122, rx: 16, 'class': 'box' }, gq); photo(gq, px - 28, 362, 56, IMG.pb4);
      text(px, 440, 'PB4', 't-c', 'middle', gq); text(px, 462, 'koppelaar · ' + F.pb4MA + ' mA', 't-s', 'middle', gq).setAttribute('style', 'font-size:13.5px');
      strip(gq, px, ['da', 'db']); hitbox(gq, px - 60, 240, 120, 238);
      var lastS = strips[strips.length - 2]; ['da', 'db'].forEach(function (k) { coreWire(k, 'M' + (lastS.x + 34) + ' ' + RY[k] + ' H' + (px - 34), 'rail-' + k + ' pb bc'); });
      wire('M' + px + ' 478 V500', 'w-t', 'pb');
      var gk = g('pb'); el('rect', { x: px - 60, y: 500, width: 120, height: 92, rx: 16, 'class': 'box' }, gk); icoPB(gk, px, 548); text(px, 580, 'Drukknop', 't-c', 'middle', gk).setAttribute('style', 'font-size:15px'); hitbox(gk, px - 60, 500, 120, 92);
      text(px + 10, 494, 'max. 25 m', 't-s', 'start').setAttribute('style', 'font-size:13px');
    }
    // pulsdrukknop: maakcontact tussen L en klem T
    var gt = g('bc'); if (!IPD) { el('circle', { cx: 300, cy: 452, r: 7, 'class': 'term' }, gt); text(318, 457, 'T', 't-k', 'middle', gt); }
    if (r.pb && !IPD) {
      el('circle', { cx: X.pb - 40, cy: RY.l, r: 6.5, 'class': 'jn', fill: '#8B5A2B', 'data-n': 'pb' }, svg);
      wire('M' + (X.pb - 40) + ' ' + RY.l + ' V452 H' + (X.pb - 20), 'w-l', 'pb');
      wire('M' + (X.pb + 20) + ' 452 H293', 'w-t', 'pb bc');
      var gp = g('pb'); icoPB(gp, X.pb, 452); text(X.pb, 496, 'Pulsdrukknop', 't-c', 'middle', gp); text(X.pb, 517, 'L – T', 't-s', 'middle', gp); hitbox(gp, X.pb - 70, 400, 140, 130);
    }

    function span(x0, x1, t, nets) {
      el('path', { d: 'M' + x0 + ' 112 v-8 H' + x1 + ' v8', 'class': 'brk', 'data-n': nets }, svg);
      text((x0 + x1) / 2, 92, t, 't-c', 'middle').setAttribute('data-n', nets);
    }
    var lastL = lumX[lumX.length - 1].x;
    span(X.sup + 34, X.bc - 34, IPD && r.ctl === 'gw' ? '230 V' : '3-aderig · 230 V', 'sup bc'); span(X.bc + 34, lastL + 34, '5-aderig · 230 V (vast) + DALI', 'bc lum');
    if (ipdX.length) span(lastL + 40, ipdX[ipdX.length - 1].x + 34, '2-aderig · alleen DALI', 'ipd bc');
    legend([['w-l', 'L'], ['w-n', 'N'], ['pe', 'PE'], ['w-da', 'DA'], ['w-db', 'DA']], 'polariteit van DALI is vrij', !IPD);
    if (b.over) text(1370, 50, 'DALI-budget overschreden: ' + b.tot + ' van ' + b.max + ' mA', 'over-t', 'end');
  }
  function legend(items, note, sq) {
    var lx = 30, ly = 618;
    items.forEach(function (c) {
      if (c[0] === 'pe') { el('path', { d: 'M' + lx + ' ' + ly + ' h34', 'class': 'w w-pe' }, svg); el('path', { d: 'M' + lx + ' ' + ly + ' h34', 'class': 'w-pe2' }, svg); }
      else el('path', { d: 'M' + lx + ' ' + ly + ' h34', 'class': 'w ' + c[0] }, svg);
      text(lx + 44, ly + 6, c[1], 't-s', 'start'); lx += c[1].length * 9.5 + 72;
    });
    if (note) { text(lx + 4, ly + 6, note, 't-s', 'start'); lx += note.length * 8 + 30; }
    el('circle', { cx: lx + 8, cy: ly, r: 7, 'class': 'term' }, svg); text(lx + 22, ly + 6, 'apparaatklem', 't-s', 'start'); lx += 150;
    if (sq) { el('rect', { x: lx + 1, y: ly - 7, width: 14, height: 14, rx: 2, 'class': 'term' }, svg); text(lx + 22, ly + 6, 'PE op de sensor: doorgaande klem (klasse II)', 't-s', 'start'); }
  }

  /* ---------- Switch: principe ---------- */
  function principeSw() {
    var r = IS.room(), y = 235;
    wire('M250 ' + y + ' H390', 'w-230', 'sup bc');
    wire('M670 ' + y + ' H1010', 'w-230', 'bc lum');
    text(320, y - 20, '230 V', 't-c'); text(840, y - 22, 'geschakelde 230 V (L′)', 't-c');
    var s = card('sup', 50, 140, 200, 190, '230 V', null, 'vaste voeding'); icoSup(s.g, s.cx, s.top + 68, 40);
    var c = card('bc', 390, 105, 280, 260, V.main, V.mainProd, 'schakelt de 230 V · aan of uit'); photo(c.g, c.cx - 62, c.top + 30, 124, IMG.sens); pill(c.g, c.cx, c.top, 'schakelt het licht', true); c.g.appendChild(c.g.querySelector('.hit'));
    var l = card('lum', 1010, 120, 340, 230, plural(r.lums, 'armatuur', 'armaturen'), null, 'één groep · aan of uit · niet dimmen');
    for (var i = 0; i < 3; i++) icoLum(l.g, l.cx - 100 + i * 100, l.top + 62, 72);
    if (r.ipd > 0) {
      wire('M600 365 V505 H720', 'w-t', 'ipd bc');
      var d = card('ipd', 720, 420, 300, 170, V.ext, V.extProd, 'tweede Switch in modus E · klem T'); photo(d.g, d.cx - 36, 430, 72, IMG.sens); pill(d.g, d.cx, 420, 'detecteert alleen', false); d.g.appendChild(d.g.querySelector('.hit'));
    }
    if (r.pb) {
      wire('M470 365 V420', 'w-t', 'pb bc');
      var p = card('pb', 360, 420, 220, 170, 'Pulsdrukknop', null, 'inschakelen · L – T'); icoPB(p.g, p.cx, 420 + 70);
    }
    if (r.pb && r.ipd) text(700, 626, 'Drukknop én extra sensor op klem T: niet beschreven in de handleiding · navragen', 'over-t', 'middle');
  }

  /* ---------- Switch: bedrading ---------- */
  function bedradingSw() {
    var r = IS.room(), strips = [], keys = ['pe', 'n', 'l', 'ls'];
    function strip(grp, x, ks, thru) {
      var y0 = RYS[ks[0]] - 18, y1 = RYS[ks[ks.length - 1]] + 18;
      el('rect', { x: x - 34, y: y0, width: 68, height: y1 - y0, rx: 10, 'class': 'strip' }, grp);
      ks.forEach(function (k) {
        if (thru && thru.indexOf(k) >= 0) el('rect', { x: x - 25, y: RYS[k] - 7, width: 14, height: 14, rx: 2, 'class': 'term' }, grp); else el('circle', { cx: x - 18, cy: RYS[k], r: 7, 'class': 'term' }, grp);
        text(x + 10, RYS[k] + 5, KL[k], 't-k', 'middle', grp);
      });
      el('rect', { x: x - 10, y: y1, width: 20, height: 356 - y1, 'class': 'strip' }, grp);
      strips.push({ x: x, keys: ks, c: grp.getAttribute('data-c') });
    }
    var X = { sup: 96, pb: r.ipd ? 212 : 236, bc: 392 }, xs = 560;
    var gs = g('sup'); el('rect', { x: 30, y: 356, width: 132, height: 150, rx: 16, 'class': 'box' }, gs); icoSup(gs, 96, 408, 30);
    text(96, 468, 'Voeding', 't-h', 'middle', gs); text(96, 490, '230 V', 't-s', 'middle', gs); strip(gs, X.sup, ['pe', 'n', 'l']); hitbox(gs, 30, 130, 132, 376);
    var gb = g('bc'); el('rect', { x: 300, y: 356, width: 184, height: 208, rx: 16, 'class': 'box' }, gb); photo(gb, 348, 366, 88, IMG.sens);
    text(392, 482, V.main, 't-h', 'middle', gb); text(392, 505, V.mainProd, 't-p', 'middle', gb); text(392, 528, 'schakelt de fase', 't-s', 'middle', gb).setAttribute('style', 'font-size:14px'); text(392, 548, 'naar L′', 't-s', 'middle', gb).setAttribute('style', 'font-size:14px');
    strip(gb, X.bc, keys, ['pe']); hitbox(gb, 300, 130, 184, 434);
    var lumX = [], repL = null, nl = r.lums, x = xs;
    if (nl <= 3) for (var i = 0; i < nl; i++) { lumX.push({ x: x + 65, n: i + 1 }); x += 130; }
    else { lumX.push({ x: x + 65, n: 1 }); x += 130; repL = { x: x + 55, t: '+ ' + (nl - 2) }; x += 110; lumX.push({ x: x + 65, n: nl }); x += 130; }
    lumX.forEach(function (L) {
      var gl = g('lum'); el('rect', { x: L.x - 58, y: 356, width: 116, height: 138, rx: 16, 'class': 'box' }, gl); icoLum(gl, L.x, 386, 64);
      text(L.x, 458, 'Armatuur ' + L.n, 't-c', 'middle', gl); text(L.x, 480, 'L′ · N · PE', 't-s', 'middle', gl).setAttribute('style', 'font-size:14px');
      strip(gl, L.x, ['pe', 'n', 'ls']); hitbox(gl, L.x - 58, 130, 116, 364);
    });
    keys.forEach(function (k) {
      var on = strips.filter(function (s) { return s.keys.indexOf(k) >= 0; });
      for (var i = 0; i < on.length - 1; i++) {
        var a = on[i], c = on[i + 1], x0 = a.x + 34, x1 = c.x - 34, nets = 'rail-' + k + ' ' + a.c + ' ' + c.c, cls = k === 'ls' ? 'l' : k;
        var brk = (repL && a.c === 'lum' && c.c === 'lum') ? repL : null;
        if (brk) { coreWire(cls, 'M' + x0 + ' ' + RYS[k] + ' H' + (brk.x - 30), nets); coreWire(cls, 'M' + (brk.x + 30) + ' ' + RYS[k] + ' H' + x1, nets); }
        else coreWire(cls, 'M' + x0 + ' ' + RYS[k] + ' H' + x1, nets);
      }
    });
    if (repL) { el('path', { d: 'M' + (repL.x - 30) + ' 132 l10 140 M' + (repL.x + 20) + ' 132 l10 140', 'class': 'brk', 'data-n': 'lum' }, svg); rep(repL.x, 425, repL.t, 'lum'); }
    var gt = g('bc'); el('circle', { cx: 300, cy: 452, r: 7, 'class': 'term' }, gt); text(318, 457, 'T', 't-k', 'middle', gt);
    if (r.pb) {
      el('circle', { cx: X.pb - 40, cy: RYS.l, r: 6.5, 'class': 'jn', fill: '#8B5A2B', 'data-n': 'pb' }, svg);
      wire('M' + (X.pb - 40) + ' ' + RYS.l + ' V452 H' + (X.pb - 20), 'w-l', 'pb');
      wire('M' + (X.pb + 20) + ' 452 H293', 'w-t', 'pb bc');
      var gp = g('pb'), lx = r.ipd ? 172 : X.pb, an = r.ipd ? 'start' : 'middle'; icoPB(gp, X.pb, 452); text(lx, 496, 'Pulsdrukknop', 't-c', an, gp); text(lx, 517, 'L – T', 't-s', an, gp); hitbox(gp, X.pb - 70, 400, 140, 130);   // met extra sensor: label rechts van de voedingskaart, links van de T-leiding
    }
    var ex = Math.max(x + 150, 1200);
    if (r.ipd) {
      var ge = g('ipd'); el('rect', { x: ex - 120, y: 292, width: 240, height: 216, rx: 16, 'class': 'box' }, ge); photo(ge, ex - 38, 302, 76, IMG.sens);
      text(ex, 406, V.ext, 't-h', 'middle', ge); text(ex, 429, V.extProd, 't-p', 'middle', ge); text(ex, 452, 'tweede Switch · modus E', 't-s', 'middle', ge).setAttribute('style', 'font-size:14px'); text(ex, 472, 'eigen 230 V (niet getekend)', 't-s', 'middle', ge).setAttribute('style', 'font-size:14px');
      el('circle', { cx: ex - 120, cy: 490, r: 7, 'class': 'term' }, ge); text(ex - 102, 495, 'T', 't-k', 'middle', ge); hitbox(ge, ex - 120, 292, 240, 216);
      wire('M' + (ex - 127) + ' 490 H' + (ex - 156) + ' V586 H291 V452 H293', 'w-t', 'ipd bc');
      text((ex + 300) / 2, 576, 'verbinding op klem T (aansluitvoorbeeld 4 in de handleiding)', 't-s', 'middle').setAttribute('data-n', 'ipd');
    }
    function span(x0, x1, t, nets) { el('path', { d: 'M' + x0 + ' 112 v-8 H' + x1 + ' v8', 'class': 'brk', 'data-n': nets }, svg); text((x0 + x1) / 2, 92, t, 't-c', 'middle').setAttribute('data-n', nets); }
    var lastL = lumX[lumX.length - 1].x;
    span(X.sup + 34, X.bc - 34, '3-aderig · 230 V', 'sup bc');
    span(X.bc + 34, lastL + 34, '3-aderig · geschakeld: L′ N PE', 'bc lum');
    legend([['w-l', 'L en L′'], ['w-n', 'N'], ['pe', 'PE'], ['w-t', 'naar klem T']], null, true);
    if (r.pb && r.ipd) text(1370, 50, 'Drukknop én extra sensor op klem T: niet beschreven · navragen', 'over-t', 'end');
  }

  /* ---------- toelichting onder het schema ---------- */
  function info(c) {
    var r = IS.room(), b = IS.budget(), F = IS.FACT;
    if (SW) return {
      sup: ['Voeding 230 V', 'Vaste voeding voor de hoofdsensor. De sensor schakelt de fase door naar de armaturen.', ['L · N · PE', 'niet geschakeld']],
      bc: [V.main + ' · ' + V.mainProd, 'Schakelt de verlichting zelf: aanwezigheid en lichtdrempel bepalen aan of uit. Niet dimmen.', ['230 V', 'klemmen L · N · PE · T', 'uitgang L′ naar de armaturen', 'PE: doorgaande klem']],
      lum: [plural(r.lums, 'armatuur', 'armaturen'), 'Alle armaturen op L′ gaan samen aan en uit: één groep. Ze krijgen alleen spanning als de sensor inschakelt.', ['L′ · N · PE', 'samen max. ' + F.swMaxW + ' W · ' + F.swMaxA + ' A', 'bij ' + plural(r.lums, 'armatuur', 'armaturen') + ': gemiddeld max. ' + Math.floor(F.swMaxW / r.lums) + ' W per stuk', 'inschakelstroom: navragen']],
      ipd: [V.ext + ' · ' + V.extProd, 'Een tweede IntuSens Switch in modus E. Hij detecteert alleen en meldt via klem T aan de hoofdsensor.', ['eigen 230 V', 'verbinding op klem T', 'handleiding: één extra Switch']],
      pb: ['Pulsdrukknop', 'Maakcontact tussen L en klem T. Schakelt in (modus S); uit gaat na de nalooptijd.', ['230 V-leiding', 'geen dimfunctie']]
    }[c];
    if (IPD) return {
      app: ['LiveLink ONE · app', 'De app waarmee je het systeem instelt: groepen, lichtniveaus en gedrag. Geen regelaar: na het instellen werkt het systeem zonder de app.', ['iOS · Android · Windows', 'verbinding via WLAN', 'geen onderdeel van de bedrading']],
      sup: ['Voeding 230 V', 'Vaste voeding voor de lichtregelaar en voor alle armaturen. Schakelen en dimmen gaat via DALI.', ['L · N · PE', 'niet geschakeld']],
      bc: [V.ctl + ' · ' + b.ll.naam, r.ctl === 'gw' ? 'De gateway geeft de LiveLink-controller twee extra DALI-lijnen. De controller regelt; de gateway voedt en stuurt deze lijn.' : 'Regelt de armaturen op basis van wat de sensoren melden. Voedt en stuurt de geïntegreerde DALI-lijn.',
        [b.ll.bron, 'per lijn max. ' + F.llPerLine + ' armaturen + ' + F.llPerLine + ' sensoren/drukkers', 'de tool rekent met ' + b.ll.ma + ' mA']],
      lum: [plural(r.lums, 'armatuur', 'armaturen'), 'Iedere DALI-driver krijgt een adres. Groepen maak je in het systeem, niet met de bedrading. Voorbeeld hier: raamzone en gangzone op dezelfde lijn.', [plural(b.drivers, 'DALI-driver', 'DALI-drivers') + ' · ' + b.drv + ' mA', 'vaste 230 V + DALI', 'groepen: systeemconfiguratie']],
      ipd: [V.main + ' · ' + V.mainProd, 'Detecteert en meet het licht, en meldt dat aan de lichtregelaar. Stuurt zelf geen armaturen.', ['geen 230 V: voeding uit de DALI-lijn', 'max. ' + F.ipdMA + ' mA per stuk', 'klemmen DA · DA · polariteit vrij']],
      pb: ['Drukknop via PB4', 'De koppelaar LiveLink DALI-2 PB4 zet gewone installatietoetsen op de DALI-lijn. De functie kies je bij de inbedrijfstelling.', ['max. 4 toetsen', 'max. ' + F.pb4MA + ' mA', 'toets–koppelaar max. 25 m']]
    }[c];
    return {
      sup: ['Voeding 230 V', 'Vaste voeding voor de hoofdsensor én voor alle armaturen. Schakelen en dimmen gaat via DALI.', ['L · N · PE', 'niet geschakeld']],
      bc: [V.main + ' · ' + V.mainProd, 'Regelt het licht zelf: voedt en stuurt de DALI-lijn. Eén regelaar per lijn, alle armaturen samen.', ['230 V', 'DALI-uitgang ' + F.busMA + ' mA', 'klem T: pulsdrukknop', 'PE: doorgaande klem']],
      lum: [plural(r.lums, 'armatuur', 'armaturen'), 'Alle armaturen reageren samen: één groep, zonder adressering. Ze hebben altijd vaste 230 V; het dimmen gaat via DALI.', [plural(b.drivers, 'DALI-driver', 'DALI-drivers') + ' · ' + b.drv + ' mA', 'vaste 230 V + DALI']],
      ipd: [V.ext + ' · ' + V.extProd, 'Detecteert alleen en meldt aan de hoofdsensor. Alleen twee DALI-aders: de voeding komt uit de lijn.', ['geen 230 V', 'max. ' + F.ipdMA + ' mA per stuk', 'klemmen DA · DA · polariteit vrij']],
      pb: ['Pulsdrukknop', 'Maakcontact tussen L en klem T. Schakelt in (modus S). Dimmen kan niet.', ['230 V-leiding', 'geen dimfunctie']]
    }[c];
  }
  function detail() {
    var c = sel || hov, box = document.getElementById('wDetail'), F = IS.FACT, h, b = IS.budget();
    function cards(a) { return a.map(function (k) { return '<div class="w-card"><small>' + k[0] + '</small><b>' + k[1] + '</b><span>' + k[2] + '</span><i class="tag ' + k[4] + '">' + k[3] + '</i></div>'; }).join(''); }
    if (c && info(c)) { var i = info(c); h = '<div class="w-card sel"><b>' + i[0] + '</b><span>' + i[1] + '</span><ul>' + i[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }
    else if (SW) h = cards([
      ['Naar de hoofdsensor', '3-aderig · 230 V', 'L, N en PE; klemmen dubbel uitgevoerd om door te lussen', 'Montagehandleiding', ''],
      ['Naar de armaturen', 'geschakeld · L′ N PE', 'geschikt voor LED en capacitieve of ohmse lasten', 'Montagehandleiding', ''],
      ['Extra sensor', 'eigen 230 V + klem T', 'tweede Switch in modus E; handleiding toont één extra sensor', 'Handleiding', ''],
      ['Schakelvermogen', 'max. ' + F.swMaxW + ' W · ' + F.swMaxA + ' A', 'ohmse en capacitieve last, geschikt voor LED; inschakelstroom staat niet in de bronnen', 'Productpagina', '']
    ]);
    else if (IPD) h = cards([
      ['DALI-lijn', '2-aderig · ' + String(F.daliMM2).replace('.', ',') + ' mm²', 'max. ' + F.daliMaxM + ' m per lijn · vrije topologie', 'LiveLink', ''],
      ['Naar de armaturen', 'vaste 230 V + DALI', 'bijvoorbeeld 5-aderig: L, N, PE en twee DALI-aders', 'Gebruikelijk bij DALI', ''],
      ['Naar de sensoren', '2-aderig · alleen DALI', 'klemmen DA · DA · max. ' + F.ipdMA + ' mA · polariteit vrij', 'Productgegeven', ''],
      ['Busvoeding · ' + b.ll.kort, b.ll.ma + ' mA' + (b.ll.maPage ? ' (of ' + b.ll.maPage + ')' : ''), b.ll.bron, b.ll.status === 'open' ? 'Navragen' : 'Productpagina', b.ll.status === 'open' ? 'q' : '']
    ]);
    else h = cards([
      ['Naar de hoofdsensor', '3-aderig · 230 V', 'L, N en PE; klemmen dubbel uitgevoerd om door te lussen', 'Montagehandleiding', ''],
      ['Naar de armaturen', '5-aderig · 230 V + DALI', 'vaste L, N, PE en twee DALI-aders; DALI-leiding netspanningsvast', 'Montagehandleiding', ''],
      ['Naar extra sensoren', '2-aderig · alleen DALI', 'klemmen DA · DA · voeding uit de lijn · polariteit vrij', 'Productgegeven', ''],
      ['DALI-lijn', String(F.daliMM2).replace('.', ',') + ' mm² · max. ' + F.daliMaxM + ' m', 'algemene DALI-richtlijn; productgrenzen staan niet in de handleiding', 'DALI-richtlijn', '']
    ]);
    if (box.innerHTML !== h) box.innerHTML = h;
    document.getElementById('wLead').innerHTML = mode === 'principe'
      ? (SW ? '<b>De hoofdsensor schakelt zelf.</b> Hij onderbreekt de 230 V naar de armaturen: aan of uit.'
        : IPD ? '<b>De sensoren melden, LiveLink regelt.</b> De lichtregelaar stuurt de armaturen, in vrij te kiezen groepen.'
          : '<b>De hoofdsensor regelt zelf.</b> Hij stuurt de DALI-lijn: alle armaturen dimmen als één groep.')
      : '<b>Aders en klemmen.</b> Tik op een onderdeel om de bedrading te volgen.';
  }
  function light() {
    var c = sel || hov; svg.classList.toggle('hl', !!c);
    svg.querySelectorAll('[data-c],[data-n]').forEach(function (e) {
      var on = false;
      if (c) { var dc = e.getAttribute('data-c'), dn = e.getAttribute('data-n'); on = dc === c || (dc && LINK[c].indexOf(dc) >= 0) || (dn && (' ' + dn + ' ').indexOf(' ' + c + ' ') >= 0); }
      e.classList.toggle('lit', on);
    });
    detail();
  }
  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var r = IS.room(); clipN = 0; if (sel === 'pb' && !r.pb) sel = null; if (sel === 'app' && mode !== 'principe') sel = null; if (sel === 'ipd' && !r.ipd && !IPD) sel = null;
    cur = null; if (IPD && mode === 'principe') principeIpd();
    else if (SW) { if (mode === 'principe') principeSw(); else bedradingSw(); }
    else if (mode === 'principe') principe(); else bedrading();
    svg.setAttribute('data-mode', mode);
    light();
  }
  function comp(e) { var t = e.target.closest ? e.target.closest('g[data-c]') : null; return t ? t.getAttribute('data-c') : null; }
  svg.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var c = comp(e); if (c !== hov) { hov = c; light(); } });
  svg.addEventListener('pointerleave', function () { if (hov) { hov = null; light(); } });
  svg.addEventListener('click', function (e) { var c = comp(e); sel = (c && c !== sel) ? c : null; hov = null; light(); });
  function setMode(m) { mode = m; document.querySelectorAll('#wMode .seg').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); sel = null; draw(); }
  document.querySelectorAll('#wMode .seg').forEach(function (b) { b.onclick = function () { setMode(b.getAttribute('data-m')); }; });

  IS.on(draw);
  window.WIRING = { draw: draw, mode: setMode, select: function (c) { sel = c; light(); }, state: function () { return { mode: mode, sel: sel }; } };
  draw();
})();
