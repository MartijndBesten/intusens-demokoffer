/* =====================================================================
   IntuSens · centrale detectiegegevens (gedeeld door alle IntuSens-tools).
   Eén bron: gedeeld/intusens-detectie.js. Tools nemen dit bestand ongewijzigd
   over (de bouwstap kopieert het); niet per tool aanpassen.

   Detectiediameter Low Bay per montagehoogte:
   bron = TRILUX-handleiding "Bedienung und Vernetzung" IntuSens, 10495316,
   versie 260703, pagina 4. Status: op 10-12-2026 waarde voor waarde tegen
   de handleiding gecontroleerd (zie gedeeld/INTUSENS_DETECTIE.md).
   Maximum: handleiding "bis zu 24 m"; trilux.com Low Bay Ø 26 m.

   Projectkeuze (Martijn, 10-12-2026): RADIALE detectie is altijd leidend voor
   berekening en sensoradvies. Tangentiële detectie is alleen een optionele
   visualisatie en telt nooit mee in dekking of advies.
   ===================================================================== */
(function (root) {
  'use strict';
  var DET = {
    bron: 'TRILUX-handleiding IntuSens 10495316, versie 260703, p. 4 (gecontroleerd 10-12-2026)',
    variant: 'Low Bay',
    hoogte: [2, 5],                      // montagehoogte Low Bay in m (trilux.com)
    // [montagehoogte m, Ø radiaal m, Ø tangentieel m]
    tabel: [[2, 5.6, 12.5], [3, 8.0, 17.0], [4, 8.2, 20.0], [5, 11.5, 25.0]],
    maxVolgensSite: 26,                  // trilux.com: Detectiebereik max. Low Bay Ø 26 m
    maxVolgensHandleiding: 24,           // handleiding: "bis zu 24 m im Durchmesser"
    leidend: 'radiaal'
  };
  // Lineair interpoleren tussen de tabelwaarden; buiten de tabel de dichtstbijzijnde rij.
  function at(h, col) {
    var t = DET.tabel;
    if (h <= t[0][0]) return t[0][col];
    for (var i = 1; i < t.length; i++) {
      if (h <= t[i][0]) { var a = t[i - 1], b = t[i]; return a[col] + (b[col] - a[col]) * (h - a[0]) / (b[0] - a[0]); }
    }
    return t[t.length - 1][col];
  }
  DET.radiaal = function (h) { return Math.round(at(h, 1) * 10) / 10; };
  DET.tangentieel = function (h) { return Math.round(at(h, 2) * 10) / 10; };
  DET.isTabelwaarde = function (h) { return DET.tabel.some(function (r) { return Math.abs(r[0] - h) < 1e-6; }); };
  root.INTUSENS_DET = DET;
  if (typeof module !== 'undefined' && module.exports) module.exports = DET;
})(typeof window !== 'undefined' ? window : globalThis);
