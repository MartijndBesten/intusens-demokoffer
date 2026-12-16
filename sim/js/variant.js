/* =====================================================================
   Productvariant van de kantoortool: DALI-2 Broadcast (standaard) of Switch.
   De bouwstap zet <html data-variant="switch"> voor de Switch-uitgave; alle
   modules lezen window.VAR. Productfeiten Switch [BA][TD][DK]:
   230 V schakelend (klemmen L, N, PE, T; geschakelde uitgang L′), niet dimmen,
   geen basislicht, lichtdrempel 10–100 % in stappen van 10, modi A / S / E;
   E = extra Switch op klem T om het detectiebereik te vergroten.
   ===================================================================== */
(function () {
  'use strict';
  var root = document.documentElement, v = root.getAttribute('data-variant'), sw = v === 'switch', ipd = v === 'ipd';
  window.VAR = {
    sw: sw, ipd: ipd,
    name: sw ? 'Switch' : ipd ? 'DALI-2 Input Device' : 'DALI-2 Broadcast',
    // v3.1: Nederlandse functienaam in beeld, officiële productnaam als tweede regel [besluit Martijn 11-12-2026]
    main: ipd ? 'Aanwezigheidssensor' : 'Hoofdsensor',
    ext: ipd ? 'Aanwezigheidssensor' : 'Extra sensor',
    exts: ipd ? 'Aanwezigheidssensoren' : 'Extra sensoren',
    extShort: ipd ? 'Sensor' : 'Extra',
    mainProd: sw ? 'IntuSens Switch' : ipd ? 'IntuSens DALI-2 Input Device' : 'IntuSens Broadcast',
    extProd: sw ? 'IntuSens Switch Extension' : 'IntuSens DALI-2 Input Device',
    ctl: ipd ? 'Lichtregelaar' : 'Hoofdsensor', ctlProd: ipd ? 'LiveLink-controller' : (sw ? 'IntuSens Switch' : 'IntuSens Broadcast')
  };
  if (!sw && !ipd) return;
  function txt(sel, t) { var e = document.querySelector(sel); if (e) e.textContent = t; }
  function htm(sel, h) { var e = document.querySelector(sel); if (e) e.innerHTML = h; }
  function attr(sel, a, v) { var e = document.querySelector(sel); if (e) e.setAttribute(a, v); }
  if (ipd) {
    // DALI-2 Input Device [BA][TD][LL]: meldt aan een bovenliggende DALI-2-sturing (hier: LiveLink); gevoed uit de DALI-lijn,
    // alleen DA+ / DA−; groepen en gedrag worden in het systeem ingesteld (app LiveLink ONE).
    document.title = 'IntuSens DALI-2 Input Device · kantoor';
    txt('h1 span', 'DALI-2 Input Device');
    attr('#s1', 'data-title', 'IntuSens DALI-2 Input Device · kantoor');
    txt('.ft', 'IntuSens DALI-2 Input Device met LiveLink · principeweergave, fictief kantoor');
    attr('#wire', 'aria-label', 'Aansluitschema IntuSens DALI-2 Input Device op een LiveLink DALI-lijn');
    htm('label[for="iN"]', 'Extra sensoren <small>Input Device</small>');
    var pbl = document.querySelector('#iPB'); if (pbl) { pbl.setAttribute('aria-label', 'Drukknop via PB4'); pbl.previousElementSibling.textContent = 'Drukknop via PB4'; }
    var push = document.getElementById('oPush'); if (push) push.style.display = 'none';
    var t3 = document.querySelector('.tab[data-tab="instellen"]'); if (t3) t3.innerHTML = '<i>3</i>Inbedrijfstellen';
    return;
  }
  document.title = 'IntuSens Switch · kantoor';
  txt('h1 span', 'Switch');
  attr('#s1', 'data-title', 'IntuSens Switch · kantoor');
  txt('.ft', 'IntuSens Switch · principeweergave, fictief kantoor');
  attr('#wire', 'aria-label', 'Aansluitschema IntuSens Switch');
  attr('#sensor', 'aria-label', 'IntuSens Switch: draairing, display en drukknop');
  var heads = document.querySelectorAll('#panel .p-h');
  heads.forEach(function (h) { if (/DALI-lijn/.test(h.textContent)) h.textContent = 'Schakelgroep'; });
  htm('label[for="iN"]', 'Extra sensor <small>Switch Extension</small>');
  var dpl = document.getElementById('iDpl'); if (dpl) dpl.closest('.ctl-row').style.display = 'none';
})();
