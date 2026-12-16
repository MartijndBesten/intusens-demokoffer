/* TRILUX IntuSens demokoffer — interactieve varianten en 3D-kantoor.
   De simulatie staat in sim/ (zelfde domein, geen externe diensten) en wordt pas geladen als iemand de pagina opent.
   Dit bestand bouwt de pagina eromheen: variantkeuze, onderdelen, koppeling met de koffer. */
(function () {
  'use strict';
  var H = null; // hulpfuncties van app.js: { t, esc, section, link, P, cmp }
  var VARS = [
    { id: 'switch', naam: 'Switch', sim: true, koffer: 'switch' },
    { id: 'broadcast', naam: 'DALI-2 Broadcast', sim: true, koffer: 'broadcast' },
    { id: 'ipd', naam: 'DALI-2 Input Device', sim: true },
    { id: 'nlc', naam: 'Bluetooth NLC', sim: false }
  ];
  function variant(id) { for (var i = 0; i < VARS.length; i++) if (VARS[i].id === id) return VARS[i]; return null; }
  function tabs(v, kantoor) {
    var l = [];
    if (!kantoor && v.koffer) l.push({ id: 'echt', label: 'Echte sensor', icon: 'sensor' });
    l.push({ id: 'ruimte', label: 'Aanwezigheid en daglicht', icon: 'zon', sim: { tab: 'ruimte' } });
    if (!kantoor) l.push({ id: 'wie', label: 'Wie regelt?', icon: 'wie', sim: { tab: 'aansluiten', mode: 'principe' } });
    l.push({ id: 'aansluiten', label: 'Aansluiten', icon: 'plug', sim: { tab: 'aansluiten', mode: 'bedrading' } });
    l.push({ id: 'instellen', label: v.id === 'ipd' ? 'Inbedrijfstellen' : 'Sensor instellen', icon: 'ring', sim: { tab: 'instellen' } });
    if (!kantoor) { l.push({ id: 'kan', label: 'Kan wel / kan niet', icon: 'vink', sim: { tab: 'kan' } }); l.push({ id: 'verschil', label: 'Verschil', icon: 'vs' }); }
    return l;
  }
  var ICON = {
    sensor: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    zon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    wie: '<circle cx="12" cy="7" r="3"/><path d="M5 20v-3a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v3"/>',
    plug: '<path d="M9 3v6M15 3v6M6 9h12v3a6 6 0 0 1-12 0zM12 18v3"/>',
    ring: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2"/>',
    vink: '<path d="M4 12l5 5L20 6"/>',
    vs: '<path d="M4 8h16M4 16h16M8 4l-4 4 4 4M16 12l4 4-4 4"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }

  function langCode() { return window.INTUSENS_LANG.get(); }
  function frameUrl(v, s) { return 'sim/index.html?embed=1&v=' + v + '&tab=' + s.tab + (s.mode ? '&mode=' + s.mode : '') + '&lang=' + langCode(); }

  function pills(cur, kantoor) {
    var t = H.t;
    return '<div class="vpills" role="tablist">' + VARS.filter(function (x) { return !kantoor || x.sim; }).map(function (x) {
      var href = kantoor ? '#/kantoor?v=' + x.id : '#/variant/' + x.id;
      return '<a href="' + href + '" role="tab" class="vpill' + (x.id === cur ? ' on' : '') + (x.sim ? '' : ' soon') + '"' + (x.id === cur ? ' aria-selected="true"' : '') + '>' + H.esc(x.naam) + (x.sim ? '' : '<small>' + H.esc(t('In voorbereiding')) + '</small>') + '</a>';
    }).join('') + '</div>';
  }
  function caption(v, id) {
    var t = H.t;
    if (id === 'ruimte') return t('Zie hoe het licht reageert op mensen en daglicht. Kies een tempo of sleep de tijdlijn.');
    if (id === 'wie') return v.id === 'switch' ? t('De sensor schakelt de 230 V-verlichting zelf.') : v.id === 'broadcast' ? t('De sensor stuurt de DALI-lijn: alle armaturen dimmen als één groep.') : t('De sensor meldt, het systeem (LiveLink) regelt het licht.');
    if (id === 'aansluiten') return t('Tik op een onderdeel om de bedrading te volgen.');
    if (id === 'instellen') return v.id === 'ipd' ? t('Een Input Device stel je niet op de sensor in, maar in het systeem.') : t('Draai aan de ring en druk op de knop, zoals op de echte sensor.');
    if (id === 'kan') return t('Wat deze variant wel en niet kan.');
    return '';
  }

  function nlcPage() {
    var t = H.t, esc = H.esc, P = H.P, n = null;
    P.regelvarianten.forEach(function (x) { if (x.id === 'nlc') n = x; });
    return H.section('tight', '<div class="crumbs">' + H.link('#/varianten', '', t('Vier regelvarianten')) + '</div>' + pills('nlc') +
      '<div class="nlc-box"><div class="card-img dark"><img src="' + esc(n.beeld) + '" alt="Bluetooth NLC"></div><div><h1>Bluetooth NLC <span class="tag grey">' + esc(t('In voorbereiding')) + '</span></h1>' +
      '<p class="lead">' + esc(t('TRILUX noemt de Bluetooth NLC-variant van de IntuSens-familie in voorbereiding. Er zijn nog geen technische gegevens, aansluitschema of instelprocedure bevestigd.')) + '</p>' +
      '<p class="muted">' + esc(t('Daarom is er voor deze variant geen simulatie. Deze pagina wordt aangevuld zodra TRILUX gegevens vrijgeeft.')) + '</p>' +
      '<div class="btn-row">' + H.link('#/varianten', 'btn ghost', t('Terug naar de varianten')) + '<a class="btn ghost" href="' + esc(n.link[1]) + '" target="_blank" rel="noopener">' + esc(t('Technische gegevens op trilux.com')) + '</a></div></div></div>');
  }

  function stage(v, list, first, kantoor) {
    var t = H.t, esc = H.esc;
    var tb = '<div class="vtabs" role="tablist">' + list.map(function (x) {
      return '<button type="button" role="tab" class="vtab' + (x.id === first ? ' on' : '') + '" data-tab="' + x.id + '" aria-selected="' + (x.id === first) + '">' + icon(x.icon) + '<span>' + esc(t(x.label)) + '</span></button>';
    }).join('') + '</div>';
    return tb + '<div class="vstage' + (kantoor ? ' tall' : '') + '" id="vstage"><div class="vframe" id="vframe"><div class="vload" id="vload"><span></span><b>' + esc(t('Simulatie wordt geladen')) + '</b></div></div>' +
      '<div class="vnative" id="vnative" hidden></div></div>' +
      '<div class="vbar"><p class="vcap" id="vcap" aria-live="polite"></p><div class="vact"><span class="vwarn" id="vwarn" hidden>' + esc(t('3D is op dit apparaat niet beschikbaar: u ziet het bovenaanzicht.')) + '</span><button type="button" class="btn ghost sm" id="vfs">' + esc(t('Volledig scherm')) + '</button></div></div>' +
      '<p class="vnote">' + esc(t('Principeweergave met een fictief kantoor. Geen gevalideerde lichtberekening.')) + '</p>';
  }

  function nativeEcht(v) {
    var t = H.t, esc = H.esc, ref = v.id === 'switch' ? 'K01' : 'K02', pr = null;
    H.P.producten.forEach(function (p) { if (p.id === ref) pr = p; });
    var base = '#/bediening/' + v.koffer;
    return '<div class="echt"><div class="echt-img dark"><img src="assets/processed/' + (ref === 'K01' ? 'k01-switch' : 'k02-broadcast') + '.jpg" alt="' + esc(pr ? pr.kort : v.naam) + '"></div><div class="echt-body"><h3>' + esc(t('De echte sensor in de koffer')) + '</h3>' +
      '<div class="echt-go">' + [['', 'Bediening op de sensor'], ['?to=aansluiten', 'Aansluiten op de koffer'], ['?to=instellen', 'Instellen op de sensor']].map(function (x) { return '<a class="btn' + (x[0] ? ' ghost' : '') + '" href="' + base + x[0] + '">' + esc(t(x[1])) + '</a>'; }).join('') + '</div>' +
      '<p class="small muted">' + esc(t('Wissel hierna naar de simulatie om hetzelfde in een kantoor te laten zien.')) + '</p></div></div>';
  }

  function bind(v, list, first, kantoor) {
    var frame = document.getElementById('vframe'), load = document.getElementById('vload'), nat = document.getElementById('vnative'), cap = document.getElementById('vcap');
    var iframe = null, ready = false, queue = null, cur = null;
    function ensureFrame(s) {
      if (iframe) return;
      iframe = document.createElement('iframe');
      iframe.title = v.naam; iframe.setAttribute('loading', 'lazy'); iframe.setAttribute('allow', 'fullscreen'); iframe.setAttribute('allowfullscreen', '');
      iframe.src = frameUrl(v.id, s);
      iframe.addEventListener('load', function () { load.hidden = true; });
      frame.appendChild(iframe);
    }
    function show(id, push) {
      var x = null; list.forEach(function (y) { if (y.id === id) x = y; }); if (!x) return;
      cur = id;
      document.querySelectorAll('.vtab').forEach(function (b) { var on = b.getAttribute('data-tab') === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      cap.textContent = caption(v, id);
      var isSim = !!x.sim;
      frame.hidden = !isSim; nat.hidden = isSim;
      document.getElementById('vfs').hidden = !isSim;
      if (isSim) {
        if (!iframe) ensureFrame(x.sim); else if (ready) iframe.contentWindow.postMessage({ simulatie: x.sim }, location.origin); else queue = x.sim;
      } else if (id === 'echt') nat.innerHTML = nativeEcht(v);
      else nat.innerHTML = '<div class="vdiff">' + H.cmp(v.id) + '</div>';
      if (push !== false) { try { history.replaceState(null, '', '#/' + (kantoor ? 'kantoor?v=' + v.id + '&t=' : 'variant/' + v.id + '?t=') + id); } catch (e) {} }
    }
    function onMsg(e) {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.simulatieGereed) { ready = true; load.hidden = true; if (queue) { iframe.contentWindow.postMessage({ simulatie: queue }, location.origin); queue = null; } document.getElementById('vwarn').hidden = !!e.data.webgl; }
      if (e.data.simulatieHoogte && iframe && window.innerWidth < 900 && iframe.contentWindow === e.source) iframe.style.height = Math.ceil(e.data.simulatieHoogte) + 'px';
    }
    window.addEventListener('message', onMsg);
    var tabsEl = document.querySelector('.vtabs');
    tabsEl.addEventListener('click', function (e) { var b = e.target.closest('.vtab'); if (b) show(b.getAttribute('data-tab')); });
    document.getElementById('vfs').addEventListener('click', function () { if (iframe && iframe.requestFullscreen) iframe.requestFullscreen().catch(function () {}); });
    window.addEventListener('hashchange', function once() { window.removeEventListener('message', onMsg); window.removeEventListener('hashchange', once); }); // alleen bij verlaten van de pagina: replaceState vuurt geen hashchange
    show(first, false);
  }

  function variantPage(id, q) {
    var v = variant(id); if (!v) return H.section('', '<h2>' + H.t('Pagina niet gevonden') + '</h2><p>' + H.link('#/varianten', '', H.t('Vier regelvarianten')) + '</p>');
    if (!v.sim) return nlcPage();
    var t = H.t, esc = H.esc, list = tabs(v), first = list.some(function (x) { return x.id === q.t; }) ? q.t : 'ruimte';
    var kop = ''; H.P.regelvarianten.forEach(function (x) { if (x.id === id) kop = x.kop; });
    setTimeout(function () { bind(v, list, first, false); }, 0);
    return H.section('tight vpage', '<div class="crumbs">' + H.link('#/varianten', '', t('Vier regelvarianten')) + ' › ' + esc(v.naam) + '</div>' + pills(id) +
      '<h1 class="vh1">' + esc(v.naam) + '</h1><p class="lead vlead">' + esc(kop) + '</p>' + stage(v, list, first, false));
  }
  function kantoorPage(q) {
    var v = variant(q.v) && variant(q.v).sim ? variant(q.v) : variant('broadcast'), t = H.t, esc = H.esc, list = tabs(v, true), first = list.some(function (x) { return x.id === q.t; }) ? q.t : 'ruimte';
    setTimeout(function () { bind(v, list, first, true); }, 0);
    return H.section('tight vpage kantoor', '<div class="crumbs">' + esc(t('3D-kantoor')) + '</div>' + pills(v.id, true) + stage(v, list, first, true));
  }
  window.SimUI = { init: function (h) { H = h; }, variantPage: variantPage, kantoorPage: kantoorPage, VARS: VARS };
})();
