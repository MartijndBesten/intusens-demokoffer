/* Losse kantoortool v2: tabbladen, thema, paneel, resultaten, toelichting en toetsen. */
(function () {
  'use strict';
  var IS = window.IS, s1 = document.getElementById('s1'), F = IS.FACT, root = document.documentElement;

  function fit() { var dh = root.classList.contains('embed') ? 960 : 1080; root.style.setProperty('--s', Math.min(window.innerWidth / 1920, window.innerHeight / dh)); }
  window.addEventListener('resize', fit); fit();

  /* ---------- thema: licht is standaard ---------- */
  function theme(t) { root.setAttribute('data-theme', t); try { localStorage.setItem('intusens-thema', t); } catch (e) {} if (window.WIRING) window.WIRING.draw(); }
  try { if (localStorage.getItem('intusens-thema') === 'dark') root.setAttribute('data-theme', 'dark'); } catch (e) {}
  document.getElementById('bTheme').onclick = function () { theme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); };

  /* ---------- tabbladen ---------- */
  var tabs = document.querySelectorAll('.tab'), curTab = 'ruimte';
  function tab(name) {
    curTab = name;
    tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === name; t.classList.toggle('on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
    document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('on', v.getAttribute('data-view') === name); });
    s1.setAttribute('data-tab', name);
    if (name !== 'ruimte') s1.classList.remove('g-full');
    sync();
  }
  tabs.forEach(function (t) { t.onclick = function () { tab(t.getAttribute('data-tab')); }; });

  /* ---------- website-koppeling: tabblad en weergave via adres of bericht van de omringende pagina ---------- */
  function wmode(m) { var b = document.querySelector('#wMode .seg[data-m="' + m + '"]'); if (b) b.click(); }
  function ext(p) {
    if (!p) return;
    if (p.tab && /^(ruimte|aansluiten|instellen|kan)$/.test(p.tab)) tab(p.tab);
    if (p.mode && /^(principe|bedrading)$/.test(p.mode)) wmode(p.mode);
    if (p.view === 'iso' || p.view === 'top') { var vb = document.getElementById(p.view === 'iso' ? 'oIso' : 'oTop'); if (vb && !vb.disabled) vb.click(); }
  }
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.simulatie) ext(e.data.simulatie); });

  /* ---------- paneel ---------- */
  var nums = document.querySelectorAll('[data-num]'), pb = document.getElementById('iPB'), tg = document.getElementById('iTang');
  nums.forEach(function (el) { el.addEventListener('input', function () { var p = {}; p[el.getAttribute('data-num')] = +el.value; IS.setRoom(p, 'room'); }); });
  pb.onclick = function () { IS.setRoom({ pb: !IS.room().pb }, 'room'); };
  tg.onclick = function () { IS.setRoom({ tang: !IS.room().tang }, 'view'); };
  document.querySelectorAll('#iDpl .seg').forEach(function (b) { b.onclick = function () { IS.setRoom({ dpl: +b.getAttribute('data-v') }, 'budget'); }; });
  // Input Device-uitgave: van welk LiveLink-onderdeel komt de DALI-lijn (bepaalt de busvoeding)
  if (IS.IPD) { document.getElementById('rowCtl').hidden = false; document.querySelectorAll('#iCtl .seg').forEach(function (b) { b.onclick = function () { IS.setRoom({ ctl: b.getAttribute('data-v') }, 'budget'); }; }); }

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function sync() {
    var r = IS.room(), n = IS.num;
    // extra sensoren: de schuif biedt alleen wat op deze lijn past (maximale belasting); wat er al staat blijft instelbaar naar beneden
    var ipdEl = document.getElementById('iN'), ipdMax = IS.SW ? IS.MAXIPD : Math.max(Math.min(IS.MAXIPD, IS.budget().maxIpd), r.ipd, 1); if (+ipdEl.max !== ipdMax) ipdEl.max = ipdMax;
    nums.forEach(function (el) { var k = el.getAttribute('data-num'); if (+el.value !== r[k]) el.value = r[k]; });
    document.querySelectorAll('[data-out]').forEach(function (o) { var k = o.getAttribute('data-out'); o.textContent = IS.fmt(k, r[k]); });
    pb.classList.toggle('on', r.pb); pb.setAttribute('aria-pressed', r.pb ? 'true' : 'false');
    tg.classList.toggle('on', r.tang); tg.setAttribute('aria-pressed', r.tang ? 'true' : 'false');
    document.querySelectorAll('#iDpl .seg').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === r.dpl); });
    document.querySelectorAll('#iCtl .seg').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === r.ctl); });
    document.getElementById('det').innerHTML =
      '<div class="lead"><small>Radiaal · leidend</small><b>Ø ' + n(IS.rad()) + ' m</b></div>' +
      '<div class="sub"><small>Tangentieel</small><b>Ø ' + n(IS.tan()) + ' m</b></div>' +
      '<p>' + (IS.interpolated() ? 'Geïnterpoleerd tussen de tabelwaarden.' : 'Tabelwaarde uit de handleiding.') + '</p>';
    var b = IS.budget(), pln = IS.plan(), cov = IS.coverage(), h = '';
    var barA = Math.min(100, b.drv / b.max * 100), barB = Math.min(100 - barA, b.ipd / b.max * 100);
    var bar = '<div class="r-bar"><i class="a" style="width:' + barA + '%"></i><i class="b" style="width:' + barB + '%"></i></div>';
    var warnT = IS.SW && r.pb && r.ipd ? '<div class="r-card bad"><div class="r-sub"><b>Klem T dubbel gebruikt</b><br>Drukknop én extra sensor op klem T staat niet in de handleiding. Navragen bij TRILUX.</div></div>' : '';
    var modeE = IS.SW && IS.settings().mode === 'E' ? '<div class="r-card bad"><div class="r-sub"><b>Hoofdsensor op modus E</b><br>E is voor de extra sensor. Zet de hoofdsensor op A of S (tabblad 3).</div></div>' : '';
    if (IS.SW && curTab === 'aansluiten') {
      h = '<div class="r-card"><div class="r-top"><span>Schakelgroep</span><b>' + pl(r.lums, 'armatuur', 'armaturen') + '</b></div>' +
        '<div class="r-sub">Alle armaturen op de geschakelde uitgang L′ gaan samen aan en uit. ' + (r.ipd ? '1 hoofdsensor + 1 extra sensor.' : '1 hoofdsensor.') + '</div></div>' +
        '<div class="r-card"><div class="r-sub"><b>Schakelvermogen</b><br>Maximaal ' + IS.FACT.swMaxW + ' W · ' + IS.FACT.swMaxA + ' A, ohmse en capacitieve last, geschikt voor LED (productpagina). Bij ' + r.lums + ' armaturen gemiddeld maximaal ' + Math.floor(IS.FACT.swMaxW / r.lums) + ' W per stuk. De inschakelstroom staat niet in de bronnen: vraag die na bij TRILUX.</div></div>' + warnT;
    } else if (curTab === 'aansluiten') {
      h = '<div class="r-card' + (b.over ? ' bad' : '') + '"><div class="r-top"><span>DALI-budget · maximale belasting</span></div>' +
        '<div class="r-big">' + b.tot + ' <small>van ' + b.max + ' mA</small></div>' + bar +
        '<ul class="r-list"><li><span><i style="background:var(--accent)"></i>' + pl(b.drivers, 'driver', 'drivers') + ' × ' + F.driverMA + ' mA</span><b>' + b.drv + ' mA</b></li>' +
        (b.nIpd ? '<li><span><i style="background:var(--accent2)"></i>' + pl(b.nIpd, 'sensor (Input Device)', 'sensoren (Input Device)') + ' × ' + F.ipdMA + ' mA</span><b>' + b.ipd + ' mA</b></li>' : '') +
        (b.pb ? '<li><span><i style="background:var(--ink3)"></i>PB4-koppelaar</span><b>' + b.pb + ' mA</b></li>' : '') +
        '<li><span>' + (b.over ? 'Tekort' : 'Vrij') + '</span><b>' + Math.abs(b.rest) + ' mA</b></li></ul>' +
        '<div class="r-sub">' + r.lums + ' armaturen = ' + pl(b.drivers, 'DALI-driver', 'DALI-drivers') + (b.nIpd ? '. Met rekenwaarde ' + F.ipdPlanMA + ' mA per Input Device: ' + b.plan + ' mA.' : '.') + (IS.IPD ? ' Busvoeding ' + b.ll.kort + ': ' + b.ll.bron + '.' : ' Rekenwaarden: driver circa ' + F.driverMA + ' mA is een planningswaarde; controleer de driver.') + '</div></div>';
      if (b.over) {
        var fix = b.maxLums >= 2 ? 'Maximaal ' + pl(b.maxLums, 'armatuur', 'armaturen') + ' bij ' + pl(b.nIpd, 'sensor', 'sensoren')
          : b.drv <= b.max ? 'Maximaal ' + pl(b.maxIpd, 'extra sensor', 'extra sensoren') + ' bij ' + pl(b.drivers, 'driver', 'drivers')
          : 'Maximaal ' + Math.floor(b.max / F.driverMA) + ' drivers op één lijn';
        h += '<div class="r-card"><div class="r-sub"><b>Oplossing</b><br>' + fix + (IS.IPD ? ', of verdeel over <b>' + b.lines + ' DALI-lijnen</b>. Een LiveLink-gateway heeft 2 lijnen.' : ', of verdeel over <b>' + b.lines + ' lijnen</b> met elk een eigen hoofdsensor (Broadcast).<br>Let op: elke lijn is een eigen groep; de lijnen regelen niet samen.') + '</div></div>';
      }
    } else {
      var wp = window.OFFICE ? window.OFFICE.workplaces() : { n: 0, ok: 0 }, full = cov >= IS.FULL, cur = 1 + r.ipd;
      var wpAll = wp.ok === wp.n;
      h = '<div class="r-card' + (full && wpAll ? '' : ' bad') + '"><div class="r-two">' +
        '<div><small>Ruimtedekking</small><b>' + Math.floor(cov * 100 + 0.5 - (full ? 0 : 0.5)) + ' %</b><span>van de vloer</span></div>' +
        '<div' + (wpAll ? '' : ' class="bad"') + '><small>Werkplekdekking</small><b>' + wp.ok + ' van ' + wp.n + '</b><span>binnen radiaal bereik</span></div></div>' +
        '<div class="r-sub r-note">Meetkundig; geen garantie voor zittend werk.</div></div>';
      if (pln && IS.SW) {
        h += '<div class="r-card' + (pln.fits ? '' : ' bad') + '"><div class="r-top"><span>Sensoradvies</span><b>' + pl(pln.n, 'sensor', 'sensoren') + '</b></div>' +
          '<div class="r-sub">' + (pln.fits ? '1 hoofdsensor' + (pln.ipd ? ' + 1 extra sensor' : '')
            : 'Meer dan 1 hoofdsensor + 1 extra sensor nodig. <b>Alternatief:</b> ' + pln.lines + ' groepen, elk met een eigen hoofdsensor: ze schakelen los van elkaar.') + '</div>' +
          (pln.fits && pln.n !== cur ? '<button class="btn ghost r-btn" id="rAdv" type="button">Advies tonen in de ruimte</button>' : '') + '</div>';
        h += modeE + warnT;
      } else if (pln) {
        h += '<div class="r-card' + (pln.fits ? '' : ' bad') + '"><div class="r-top"><span>Sensoradvies</span><b>' + pl(pln.n, 'sensor', 'sensoren') + '</b></div>' +
          '<div class="r-sub">' + (pln.fits ? (IS.IPD ? pl(pln.n, 'sensor', 'sensoren') + ' op de LiveLink-lijn' : '1 hoofdsensor' + (pln.ipd ? ' + ' + pl(pln.ipd, 'extra sensor', 'extra sensoren') : '')) + ' · ' + pln.load + ' van ' + pln.max + ' mA'
            : 'Past niet op één lijn (' + pln.load + ' van ' + pln.max + ' mA). <b>Alternatief:</b> ' + pln.lines + (IS.IPD ? ' DALI-lijnen.' : ' lijnen, elk met een eigen hoofdsensor: zelfstandige groepen.')) + '</div>' +
          (pln.n !== cur ? '<button class="btn ghost r-btn" id="rAdv" type="button">Advies tonen in de ruimte</button>' : '') + '</div>';
      }
      if (!IS.SW) h += '<div class="r-card' + (b.over ? ' bad' : '') + '"><div class="r-top"><span>DALI-budget</span><b>' + b.tot + ' / ' + b.max + ' mA</b></div>' + bar + '</div>';
    }
    document.getElementById('res').innerHTML = h;
    var ra = document.getElementById('rAdv'); if (ra) ra.onclick = function () { IS.applyAdvice(); };
  }
  IS.on(sync);

  /* ---------- wat kan wel / niet ---------- */
  var KAN = [
    ['Eén lichtgroep regelen', 'Alle DALI-armaturen op de lijn schakelen en dimmen samen.'],
    ['Daglichtregeling', 'De Broadcast meet het licht en dimt mee met het daglicht.'],
    ['Basislicht', 'Na de nalooptijd 10–60 % in plaats van uit.'],
    ['Extra sensoren', 'IntuSens DALI-2 Input Devices op dezelfde bus, gevoed uit de bus.'],
    ['Pulsdrukknop', 'Inschakelen met een korte puls tussen L en T (modus S).'],
    ['Instellen op de sensor', 'Met draairing, drukknop en display. Zonder app.']
  ];
  var KANNIET = [
    ['Onafhankelijke lichtgroepen', 'Broadcast: alle armaturen krijgen hetzelfde commando.'],
    ['Dimmen via de pulsdrukknop', 'De pulsdrukknop schakelt alleen in.'],
    ['Meerdere regelaars op dezelfde bus', 'Eén Broadcast per DALI-lijn.'],
    ['DALI-budget overschrijden', 'Maximaal ' + F.busMA + ' mA: driver circa ' + F.driverMA + ' mA, Input Device max. ' + F.ipdMA + ' mA.'],
    ['Low Bay boven 5 meter', 'Daarboven de High Bay-uitvoering (5–18 m).'],
    ['Configureren via een app', 'Daarvoor: Input Device met een LiveLink-systeem.']
  ];
  var CMP = [
    ['', 'Switch', 'DALI-2 Broadcast', 'Input Device + LiveLink'],
    ['Kies bij', 'alleen aan en uit, bestaande 230 V-armaturen', 'dimmen met daglicht, één groep per ruimte', 'meer groepen, scènes of bediening per zone'],
    ['Wie regelt', 'de sensor schakelt 230 V', 'de sensor stuurt de DALI-lijn', 'de LiveLink-controller; de sensor meldt'],
    ['Uitbreiden', 'tweede Switch (modus E)', 'Input Devices op de lijn', 'meer sensoren, PB4-drukknoppen'],
    ['Instellen', 'op de sensor', 'op de sensor', 'met de app LiveLink ONE']
  ];
  if (IS.SW) {
    KAN = [
      ['Eén lichtgroep schakelen', 'Alle armaturen op de geschakelde uitgang L′ gaan samen aan en uit.'],
      ['Lichtdrempel', 'Bij genoeg daglicht blijft het licht uit; drempel 10–100 % in stappen van 10.'],
      ['Extra sensor', 'Een tweede Switch in modus E (Extension) op klem T vergroot het detectiebereik.'],
      ['Pulsdrukknop', 'Inschakelen met een korte puls tussen L en T (modus S).'],
      ['Testmodus', 'TST: het licht schakelt bij beweging afwisselend aan en uit.'],
      ['Instellen op de sensor', 'Met draairing, drukknop en display. Zonder app.']
    ];
    KANNIET = [
      ['Dimmen of daglichtregeling', 'De Switch schakelt alleen aan en uit. Dimmen met daglicht: DALI-2 Broadcast.'],
      ['Basislicht', 'Alleen bij de DALI-2 Broadcast.'],
      ['Meer dan één Extension', 'Niet beschreven: de handleiding noemt één extra Switch op klem T.'],
      ['DALI of LiveLink', 'Geen DALI-uitgang. Voor een LiveLink-systeem: DALI-2 Input Device.'],
      ['Low Bay boven 5 meter', 'Daarboven de High Bay-uitvoering (5–18 m).'],
      ['Configureren via een app', 'Instellen gebeurt op de sensor zelf.']
    ];
  }
  if (IS.IPD) {
    KAN = [
      ['Melden aan een systeem', 'Geeft aanwezigheid en lichtwaarde door aan een DALI-2-sturing, bijvoorbeeld LiveLink.'],
      ['Gevoed uit de DALI-lijn', 'Alleen twee DALI-aders (DA · DA): geen 230 V naar de sensor. Maximaal ' + F.ipdMA + ' mA.'],
      ['Meer sensoren op één lijn', 'LiveLink: per lijn maximaal ' + F.llPerLine + ' sensoren of drukkers naast ' + F.llPerLine + ' armaturen, binnen de busvoeding.'],
      ['Groepen in het systeem', 'Welke armaturen bij welke sensor horen bepaal je in het systeem, niet met de bedrading.'],
      ['Bediening via PB4', 'Gewone installatietoetsen via de koppelaar LiveLink DALI-2 PB4 op dezelfde lijn.'],
      ['Uitbreiding van een Broadcast', 'Ook te gebruiken als extra sensor aan een IntuSens DALI-2 Broadcast.']
    ];
    KANNIET = [
      ['Zelfstandig schakelen of dimmen', 'Het Input Device stuurt zelf geen armaturen aan: er is altijd een sturing nodig.'],
      ['Werken zonder DALI-voeding', 'De voeding komt uit de DALI-lijn van de controller, de gateway of een Broadcast.'],
      ['Pulsdrukknop op de sensor', 'Alleen de klemmen DA en DA. Een drukknop loopt via de PB4-koppelaar.'],
      ['Busvoeding overschrijden', 'Tel drivers (circa ' + F.driverMA + ' mA), Input Devices (max. ' + F.ipdMA + ' mA) en PB4 (' + F.pb4MA + ' mA) per lijn op.'],
      ['Low Bay boven 5 meter', 'Daarboven de High Bay-uitvoering (5–18 m).'],
      ['Inbedrijfstellen zonder systeem', 'De inbedrijfstelling gebeurt in de bovenliggende sturing, bij LiveLink met de app LiveLink ONE.']
    ];
  }
  var OK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', NO = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function li(x) { return '<li><button type="button">' + esc(x[0]) + '</button><p>' + esc(x[1]) + '</p></li>'; }
  var kan = document.getElementById('kan');
  kan.innerHTML =
    '<div class="kan-col ok"><h2><i>' + OK + '</i>Kan wel</h2><ul>' + KAN.map(li).join('') + '</ul></div>' +
    '<div class="kan-col no"><h2><i>' + NO + '</i>Kan niet</h2><ul>' + KANNIET.map(li).join('') + '</ul></div>' +
    '<div class="kan-cmp"><table>' + CMP.map(function (r, i) { return '<tr>' + r.map(function (c, j) { var t = i === 0 || j === 0 ? 'th' : 'td'; return '<' + t + (j === (IS.SW ? 1 : IS.IPD ? 3 : 2) ? ' class="hl"' : '') + '>' + esc(c) + '</' + t + '>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  kan.addEventListener('click', function (e) {   // één toelichting per kolom tegelijk: alles blijft in beeld
    var b = e.target.closest('li'); if (!b) return; var was = b.classList.contains('open');
    b.parentNode.querySelectorAll('li.open').forEach(function (x) { x.classList.remove('open'); }); if (!was) b.classList.add('open');
  });

  /* ---------- uitvoeringen en artikelnummers ---------- */
  (function () {
    var A = window.INTUSENS_ART, key = IS.SW ? 'sw' : IS.IPD ? 'ipd' : 'bc', L = A[key];
    function cell(toc, tk) { return toc ? '<td class="n"><b>' + toc + '</b><small>' + (tk ? 'TK ' + tk : 'TK –') + '</small></td>' : '<td class="n na">–</td>'; }
    var one = L.rijen.some(function (r) { return r[5] === null; });
    document.getElementById('typ').innerHTML =
      '<div class="typ-head"><h2>IntuSens ' + esc(L.naam) + ' · uitvoeringen</h2><p>Typeaanduiding: Sensor INS … ' + esc(L.code) + ' … · <i class="dot"></i>gebruikt in deze tool (kantoor, Low Bay)</p></div>' +
      '<div class="typ-box"><table><tr><th>Montage</th><th>Optiek</th><th>Montagehoogte</th><th class="n">TOC · ' + A.kleur.wit + '</th><th class="n">TOC · ' + A.kleur.zwart + '</th></tr>' +
      L.rijen.map(function (r) { return '<tr' + (r[7] ? ' class="use"' : '') + '><td>' + (r[7] ? '<i class="dot"></i>' : '') + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td>' + cell(r[3], r[4]) + (r[5] === null ? '<td class="n na">één uitvoering</td>' : cell(r[5], r[6])) + '</tr>'; }).join('') + '</table></div>' +
      '<p class="typ-note"><b>TOC</b> = bestelnummer op trilux.com (gelezen 11-12-2026). <b>TK</b> = TRILUX-artikelnummer: staat niet op trilux.com en is alleen ingevuld waar het in de projectbronnen staat. ' +
      (L.extra ? esc(L.extra) + ' ' : '') + (one ? 'Zhaga Book 18: IP66, één uitvoering. ' : '') + 'Controleer vóór bestellen het actuele artikeloverzicht.</p>';
  })();

  /* ---------- toelichting (i) ---------- */
  var modal = document.getElementById('modal');
  function info(title, html) { document.getElementById('mTitle').textContent = title; document.getElementById('mBody').innerHTML = html; modal.hidden = false; }
  function closeInfo() { modal.hidden = true; }
  document.getElementById('mX').onclick = closeInfo;
  modal.addEventListener('click', function (e) { if (e.target === modal) closeInfo(); });
  function num(v) { return String(v).replace('.', ','); }
  var INFO = {
    ruimte: function () {
      var r = IS.room(), D = IS.DET;
      return ['Detectie: zo rekent de tool',
        '<table><tr><th>Montagehoogte</th><th class="n">Radiaal</th><th class="n">Tangentieel</th></tr>' +
        D.tabel.map(function (t) { return '<tr><td>' + t[0] + ' m</td><td class="n">Ø ' + num(t[1].toFixed(1)) + ' m</td><td class="n">Ø ' + num(t[2].toFixed(1)) + ' m</td></tr>'; }).join('') +
        '<tr><td><b>' + IS.fmt('H', r.H) + ' (nu)</b></td><td class="n"><b>Ø ' + IS.num(IS.rad()) + ' m</b></td><td class="n"><b>Ø ' + IS.num(IS.tan()) + ' m</b></td></tr></table>' +
        '<p>Tussen de tabelwaarden rekent de tool lineair: dat zijn <b>geïnterpoleerde waarden</b>, geen fabrieksopgave.</p>' +
        '<h3>Radiaal is leidend</h3><p><b>Radiaal</b> = iemand loopt recht naar de sensor toe (kleinste bereik). <b>Tangentieel</b> = iemand loopt dwars door het veld (grootste bereik). Dekking en sensoradvies gebruiken altijd het radiale bereik. De tangentiële cirkel is alleen een extra weergave.</p>' +
        '<h3>Beweging en zittend werk</h3><p>De tabel geldt voor <b>loopbeweging</b>. Volgens de handleiding herkent de sensor ook kleinere bewegingen bij zittend werk, maar daarvoor staat er geen bereik in. <b>Ruimtedekking</b> is het deel van de vloer binnen het radiale bereik; <b>werkplekdekking</b> telt de werkplekken daarbinnen. Beide zijn meetkundig en geen garantie voor aanwezigheidsdetectie bij stilzitten. Een roze ring markeert werkplekken buiten het radiale bereik. Plaats werkplekken ruim binnen het bereik.</p>' +
        '<h3>3D-weergave</h3><p>Je kijkt van boven door het systeemplafond (raster 60 × 60) de ruimte in. De sensoren en de inlegarmaturen zitten in het plafond op montagehoogte; de stippellijn wijst naar het midden van het veld op de vloer. Zonder WebGL toont de tool het bovenaanzicht. Met <b>Velden</b> (toets D) zet je alle detectievelden uit of aan. Sleep een sensor om hem te verplaatsen. Sleep op een leeg vlak om de kijkhoek te draaien; dubbelklik zet hem terug.</p>' +
        '<h3>Bron</h3><p>Tabel: TRILUX-handleiding IntuSens 10495316 (versie 260703), pagina 4, Low Bay 2–5 m; op 10-12-2026 gecontroleerd. De handleiding noemt als maximum Ø 24 m, trilux.com Ø 26 m. De armaturen zijn een principeweergave van vierkante inlegarmaturen 60 × 60 in een systeemplafond, met één downlight boven de kast; geen specifiek type en geen lichtberekening. Het kantoor en het dagverloop zijn een principeweergave, geen lichtberekening.</p>'];
    },
    aansluiten: function () {
      return ['Kabels en DALI-budget',
        '<h3>Algemene DALI-richtlijn (DALI Alliance)</h3>' +
        '<table><tr><td>Kabel</td><td>standaard 2-aderig, gebruikelijk ' + num(F.daliMM2) + ' mm²</td></tr><tr><td>Lengte</td><td>maximaal ' + F.daliMaxM + ' m tussen de verst uit elkaar liggende apparaten</td></tr>' +
        '<tr><td>Topologie</td><td>vrij: lijn, ster of boom</td></tr><tr><td>Polariteit</td><td>hoeft niet te worden aangehouden</td></tr><tr><td>Voeding en data</td><td>over hetzelfde aderpaar</td></tr></table>' +
        '<h3>Dit product</h3>' +
        '<table><tr><td>Broadcast</td><td>230 V; klemmen L · N · PE · DA · DA en L · T (pulsdrukknop); DALI-uitgang ' + F.busMA + ' mA</td></tr><tr><td>Input Device</td><td>klemmen DA · DA; voeding via DALI, maximaal ' + F.ipdMA + ' mA per stuk (rekenwaarde ' + F.ipdPlanMA + ' mA)</td></tr>' +
        '<tr><td>DALI-driver</td><td>circa ' + F.driverMA + ' mA per driver; controleer het gegevensblad van het armatuur</td></tr><tr><td>Pulsdrukknop</td><td>maakcontact tussen L en klem T; 230 V-installatiekabel</td></tr></table>' +
        '<p class="q">Klemmen volgens de handleiding 10495316 (versie 260703, aansluitvoorbeeld) en de montagehandleiding 10495315. Niet in die handleidingen: stroomwaarden in mA, maximaal aantal deelnemers, maximale buslengte, aderdoorsneden en de lengte van de drukknopleiding. De mA-waarden komen van trilux.com; vraag de overige grenzen na bij TRILUX.</p>' +
        '<h3>Praktijk</h3><p>230 V en DALI lopen meestal samen in één 5-aderige installatiekabel (bijvoorbeeld 5 × 1,5 mm²). De aderkleuren in het schema zijn de gebruikelijke; DALI-aders hebben geen vaste kleur. De tool rekent met de <b>maximale belasting</b>. Blijf binnen ' + F.busMA + ' mA.</p>' +
        '<p>Meer nodig dan één lijn aankan? Verdeel over meer lijnen met elk een eigen Broadcast. Die lijnen zijn zelfstandige groepen: ze regelen niet samen.</p>' +
        '<p>Aansluiten gebeurt door een elektrotechnisch vakkundig persoon.</p>'];
    },
    kan: function () {
      return ['IntuSens DALI-2 Broadcast in het kort',
        '<p>Een plafondsensor die de DALI-bus zelf voedt en stuurt: één lichtgroep, zonder adressering en zonder app.</p>' +
        '<table><tr><td>Montagehoogte</td><td>Low Bay 2–5 m · High Bay 5–18 m</td></tr><tr><td>Inbouw</td><td>' + F.dimInbouw + ' · sparing ' + F.sparing + '</td></tr><tr><td>Opbouw</td><td>' + F.dimOpbouw + '</td></tr><tr><td>DALI-uitgang</td><td>' + F.busMA + ' mA</td></tr></table>' +
        '<p>Bronnen: trilux.com (technische gegevens en productpagina), TRILUX-handleidingen 10495316 (bediening) en 10495315 (montage), DALI Alliance.</p>'];
    }
  };
  if (IS.SW) {
    var ru = INFO.ruimte;
    INFO.ruimte = function () {
      var x = ru();
      x[1] += '<h3>Switch</h3><p>De tool gebruikt voor de Switch Low Bay dezelfde Low Bay-tabel; de handleiding noemt er geen variant bij. De Switch schakelt: aanwezig en donkerder dan de drempel = licht aan (100 %), anders uit. Of de Switch bij genoeg daglicht uitschakelt terwijl er iemand is, staat niet in de handleiding; de simulatie houdt het licht dan aan tot de nalooptijd voorbij is.</p>';
      return x;
    };
    INFO.aansluiten = function () {
      return ['Aansluiten: IntuSens Switch',
        '<table><tr><td>Voeding</td><td>230 V: klemmen L · N · PE</td></tr><tr><td>Uitgang</td><td>geschakelde fase L′ naar de armaturen (met N en PE)</td></tr>' +
        '<tr><td>Schakelvermogen</td><td>maximaal ' + IS.FACT.swMaxW + ' W · ' + IS.FACT.swMaxA + ' A, ohmse en capacitieve last, geschikt voor LED (productpagina)</td></tr><tr><td>Klem T</td><td>pulsdrukknop (maakcontact tussen L en T) of de Extension</td></tr><tr><td>Extension</td><td>tweede Switch in modus E, eigen 230 V, verbonden via klem T</td></tr></table>' +
        '<p class="q">Niet in de handleiding 10495316 of op trilux.com: inschakelstroom, relaistype, lengte van de leiding op T, meer dan één Extension en drukknop én Extension tegelijk op T. Vraag die na bij TRILUX.</p>' +
        '<p>Bron: handleiding 10495316 (versie 260703), aansluitvoorbeelden 2 en 4 en hoofdstuk 6.7; trilux.com (Switch Low Bay: 230 V, IP20, beschermingsklasse II, Ø 104 × 40 mm). Aansluiten gebeurt door een elektrotechnisch vakkundig persoon.</p>'];
    };
    INFO.kan = function () {
      return ['IntuSens Switch in het kort',
        '<p>Een plafondsensor die de verlichting zelf schakelt: aanwezigheid en daglicht bepalen aan of uit. Zonder DALI, zonder app.</p>' +
        '<table><tr><td>Artikelen</td><td>' + F.swArt + '</td></tr><tr><td>Montagehoogte</td><td>Low Bay 2–5 m</td></tr><tr><td>Afmeting</td><td>' + F.swDim + '</td></tr><tr><td>Voeding</td><td>230 V · IP20 · klasse II</td></tr></table>' +
        '<p>Bronnen: trilux.com (productpagina’s INS D SWA LB 01 en 05, technische gegevens), TRILUX-handleiding 10495316.</p>'];
    };
  }
  if (IS.IPD) {
    var ru2 = INFO.ruimte;
    INFO.ruimte = function () {
      var x = ru2();
      x[1] += '<h3>Input Device met LiveLink</h3><p>De sensoren melden aanwezigheid en licht aan het systeem; het systeem regelt de armaturen. Het dagverloop in deze tool is een <b>voorbeeld</b> van aanwezigheids- en daglichtafhankelijke regeling (lichtdrempel 80 %, nalooptijd 10 minuten, twee lichtgroepen op dezelfde DALI-lijn: de raamzone dimt verder terug dan de gangzone). Het werkelijke gedrag en de groepen stel je in het LiveLink-systeem in.</p>';
      return x;
    };
    INFO.aansluiten = function () {
      return ['Aansluiten: Input Device op een LiveLink DALI-lijn',
        '<table><tr><td>Input Device</td><td>klemmen DA · DA; voeding uit de DALI-lijn, maximaal ' + F.ipdMA + ' mA per stuk (rekenwaarde ' + F.ipdPlanMA + ' mA)</td></tr>' +
        '<tr><td>DALI-lijn</td><td>van de LiveLink Controller (1 lijn) of een DALI-gateway (2 lijnen)</td></tr>' +
        '<tr><td>Per lijn</td><td>maximaal ' + F.llPerLine + ' armaturen en ' + F.llPerLine + ' sensoren of drukkers</td></tr>' +
        '<tr><td>Busvoeding</td><td>Premium Controller, geïntegreerde lijn: ' + F.LL.ctrl.ma + ' mA (productpagina). DALI Gateway: ' + F.LL.gw.maPage + ' mA per lijn (productpagina), systeemhandboek (2023) maximaal ' + F.LL.gw.ma + ' mA per kanaal. Andere LiveLink-regelaars (niet in deze tool): LAN DR 180 mA, WiFi 128 mA (productpagina\'s)</td></tr>' +
        '<tr><td>Leiding</td><td>maximaal ' + F.daliMaxM + ' m per lijn bij ' + num(F.daliMM2) + ' mm²</td></tr>' +
        '<tr><td>Drukknop</td><td>via LiveLink DALI-2 PB4: maximaal 4 toetsen, ' + F.pb4MA + ' mA, toets–koppelaar maximaal 25 m</td></tr>' +
        '<tr><td>DALI-driver</td><td>circa ' + F.driverMA + ' mA per driver; controleer het gegevensblad van het armatuur</td></tr></table>' +
        '<p class="q">Voor de gateway spreken de twee bronnen elkaar tegen (' + F.LL.gw.maPage + ' of ' + F.LL.gw.ma + ' mA); de tool rekent daar met ' + F.LL.gw.ma + ' mA en voor de controller met ' + F.LL.ctrl.ma + ' mA. Of de ' + F.LL.gw.ma + ' mA ook voor de geïntegreerde lijn van de controller geldt, is niet bevestigd: vraag het na bij TRILUX. De voeding van controller en gateway en het netwerk zijn niet getekend.</p>' +
        '<p>Bronnen: trilux.com (IntuSens DALI-2 Input Device, LiveLink Premium Controller, DALI Gateway, DALI-2 PB4), System Manual LiveLink Premium (2023), handleidingen 10495316 en 10495315. Aansluiten gebeurt door een elektrotechnisch vakkundig persoon.</p>'];
    };
    INFO.instellen = function () {
      return ['Inbedrijfstellen',
        '<p>Volgens de handleiding 10495316 gebeurt de inbedrijfstelling van het DALI-2 Input Device via de bovenliggende DALI-2-sturing, bijvoorbeeld LiveLink. Een LiveLink-systeem stel je in bedrijf en bedien je met de app LiveLink ONE.</p>' +
        '<p class="q">Niet in de bronnen van deze tool: de stappen in de app en of er op het Input Device zelf iets in te stellen is. Gebruik daarvoor de LiveLink-documentatie.</p>'];
    };
    INFO.kan = function () {
      return ['IntuSens DALI-2 Input Device in het kort',
        '<p>Een plafondsensor die meldt aan een DALI-2-sturing zoals LiveLink. De sturing regelt het licht; groepen en gedrag stel je daar in.</p>' +
        '<table><tr><td>Montagehoogte</td><td>Low Bay tot 5 m · High Bay tot 18 m</td></tr><tr><td>Voeding</td><td>uit de DALI-lijn · maximaal ' + F.ipdMA + ' mA</td></tr><tr><td>Opbouw</td><td>' + F.dimOpbouw + ' · IP20 · klasse II</td></tr><tr><td>Klemmen</td><td>DA · DA</td></tr></table>' +
        '<p>Bronnen: trilux.com (IntuSens DALI-2 Input Device, LiveLink), TRILUX-handleidingen 10495316 en 10495315, System Manual LiveLink Premium.</p>'];
    };
  }
  INFO.typen = function () {
    return ['Uitvoeringen en artikelnummers',
      '<p>De lijst komt van de categoriepagina’s IntuSens op trilux.com, gelezen op 11-12-2026. <b>TOC</b> is het bestelnummer dat daar staat.</p>' +
      '<p><b>TK</b> is het TRILUX-artikelnummer. Dat staat niet op trilux.com; het is alleen ingevuld waar het in de projectbronnen staat. De overige TK-nummers volgen uit het actuele artikeloverzicht.</p>' +
      '<p>Kleur: 01 = wit (RAL 9016), 05 = zwart. Inbouw en opbouw volgen uit de categorie op trilux.com. Controleer vóór bestellen altijd het actuele artikeloverzicht.</p>'];
  };
  /* ---------- tik op een sensor in het kantoor: korte uitleg van dat onderdeel ---------- */
  function part(kind) {
    var V = window.VAR, main = kind === 'main', img = '<img class="m-ph" src="' + window.ASSET('assets/product/intusens-opbouw.jpg') + '" alt="">';
    function tb(rows) { return '<div class="m-part"><table>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' + img + '</div><p class="m-note">Productfoto: trilux.com (opbouwuitvoering). Tik op tabblad 2 voor het aansluitschema.</p>'; }
    if (IS.IPD) return info(V.main + ' · ' + V.mainProd, tb([
      ['Functie', 'detecteert aanwezigheid en meet het licht'], ['Voeding', 'uit de DALI-lijn (geen 230 V) · maximaal ' + F.ipdMA + ' mA'],
      ['Aansluiting', 'twee DALI-aders op de klemmen DA · DA; polariteit vrij'], ['Rol', 'meldt aan de lichtregelaar (LiveLink-controller). Die regelt de armaturen; de sensor stuurt zelf niets aan.']]));
    if (IS.SW) return info(main ? V.main + ' · ' + V.mainProd : V.ext + ' · ' + V.extProd, tb(main ? [
      ['Functie', 'detecteert aanwezigheid, meet het licht en schakelt de verlichting'], ['Voeding', '230 V (L · N)'],
      ['Aansluiting', 'L · N · PE, geschakelde uitgang L′ naar de armaturen, klem T voor pulsdrukknop of extra sensor'], ['Rol', 'schakelt het licht: aan of uit, niet dimmen']] : [
      ['Functie', 'detecteert aanwezigheid; vergroot het detectiebereik'], ['Voeding', 'eigen 230 V (L · N)'],
      ['Aansluiting', 'verbonden met klem T van de hoofdsensor (aansluitvoorbeeld 4)'], ['Rol', 'een tweede IntuSens Switch in modus E: meldt alleen, de hoofdsensor schakelt']]));
    return info(main ? V.main + ' · ' + V.mainProd : V.ext + ' · ' + V.extProd, tb(main ? [
      ['Functie', 'detecteert aanwezigheid, meet het licht en regelt de verlichting'], ['Voeding', '230 V (L · N)'],
      ['Aansluiting', 'L · N · PE, DALI-uitgang DA · DA (' + F.busMA + ' mA), klem T voor de pulsdrukknop'], ['Rol', 'regelt het licht: voedt en stuurt de DALI-lijn, alle armaturen als één groep']] : [
      ['Functie', 'detecteert aanwezigheid; vergroot het detectiebereik'], ['Voeding', 'uit de DALI-lijn (geen 230 V) · maximaal ' + F.ipdMA + ' mA'],
      ['Aansluiting', 'twee DALI-aders op de klemmen DA · DA; polariteit vrij'], ['Rol', 'meldt alleen aan de hoofdsensor; regelt zelf niets']]));
  }
  document.getElementById('bInfo').onclick = function () {
    if (curTab === 'instellen' && !IS.IPD) { document.getElementById('sInfo').click(); return; }
    var i = INFO[curTab](); info(i[0], i[1]);
  };

  /* ---------- toetsen ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    var k = e.key.toLowerCase();
    if (k === 'escape') { closeInfo(); s1.classList.remove('g-full'); }
    else if (k === 'f') { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen(); }
    else if (k === 'r') IS.reset();
    else if (k === 't') document.getElementById('bTheme').click();
    else if (k >= '1' && k <= '5') tab(['ruimte', 'aansluiten', 'instellen', 'kan', 'typen'][+k - 1]);
    else if (k === 'g') { tab('ruimte'); s1.classList.toggle('g-full'); }
    else if (k === 'd' && curTab === 'ruimte') document.getElementById('oFields').click();
    else if (k === ' ' && curTab === 'ruimte') { e.preventDefault(); document.getElementById('oPlay').click(); }
  });
  window.TOOL = { tab: tab, info: info, theme: theme, part: part };
  sync();
  (function () { var q = new URLSearchParams(location.search); ext({ tab: q.get('tab'), mode: q.get('mode'), view: q.get('view') }); })();
  try {
    if (window.parent !== window) {
      window.parent.postMessage({ simulatieGereed: true, webgl: !!(window.OFFICE3D && window.OFFICE3D.ok) }, location.origin);
      var lastH = 0, postH = function () { if (!root.classList.contains('compact')) return; var h = Math.max(root.scrollHeight, document.body.scrollHeight); if (Math.abs(h - lastH) > 2) { lastH = h; window.parent.postMessage({ simulatieHoogte: h }, location.origin); } };
      if (window.ResizeObserver) new ResizeObserver(postH).observe(document.body); window.addEventListener('resize', postH); setTimeout(postH, 300);
    }
  } catch (e) {}
})();
