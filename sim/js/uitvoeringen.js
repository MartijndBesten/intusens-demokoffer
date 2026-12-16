/* =====================================================================
   Uitvoeringen per aansturing: IntuSens-sensoren met artikelnummers.
   TOC = bestelnummer op trilux.com (categoriepagina's IntuSens, gelezen 11-12-2026).
   TK  = TRILUX-artikelnummer; staat niet op trilux.com. Alleen ingevuld waar het
         in de projectbronnen staat (artikeloverzicht via de systeembrief, zie BRONNEN.md).
   Rij: [montage, optiek, hoogte, TOC wit (01), TK wit, TOC zwart (05), TK zwart, in deze tool]
   ===================================================================== */
window.INTUSENS_ART = {
  kleur: { wit: 'wit · 01', zwart: 'zwart · 05' },
  sw: { naam: 'Switch', code: 'SWA', rijen: [
    ['Inbouw plafond', 'Low Bay', 'tot 5 m', '6001071300', '', '6001071600', '', 1],
    ['Opbouw plafond', 'Low Bay', 'tot 5 m', '6001070700', '', '6001071000', '', 1],
    ['Inbouw plafond', 'High Bay', 'tot 18 m', '6001071400', '', '6001071700', '', 0],
    ['Opbouw plafond', 'High Bay', 'tot 18 m', '6001070800', '', '6001071100', '', 0],
    ['Inbouw plafond', 'High Bay Corridor', 'tot 18 m', '6001071500', '', '6001071800', '', 0],
    ['Opbouw plafond', 'High Bay Corridor', 'tot 18 m', '6001070900', '', '6001071200', '', 0]
  ] },
  bc: { naam: 'DALI-2 Broadcast', code: 'DA2 Bcast', rijen: [
    ['Inbouw plafond', 'Low Bay', 'tot 5 m', '6001070100', '', '6001070400', '', 1],
    ['Opbouw plafond', 'Low Bay', 'tot 5 m', '6001069500', '', '6001069800', '', 1],
    ['Inbouw plafond', 'High Bay', 'tot 18 m', '6001070200', '', '6001070500', '', 0],
    ['Opbouw plafond', 'High Bay', 'tot 18 m', '6001069600', '', '6001069900', '', 0],
    ['Inbouw plafond', 'High Bay Corridor', 'tot 18 m', '6001070300', '', '6001070600', '', 0],
    ['Opbouw plafond', 'High Bay Corridor', 'tot 18 m', '6001069700', '', '6001070000', '', 0],
    ['Zhaga Book 18', 'High Bay', 'tot 18 m', '6001071900', '', null, '', 0],
    ['Zhaga Book 18', 'High Bay Corridor', 'tot 18 m', '6001072000', '', null, '', 0]
  ] },
  ipd: { naam: 'DALI-2 Input Device', code: 'DA2 IPD', rijen: [
    ['Inbouw plafond', 'Low Bay', 'tot 5 m', '6001068900', '', '6001069200', '', 1],
    ['Opbouw plafond', 'Low Bay', 'tot 5 m', '6001068300', '10443770', '6001068600', '10443780', 1],
    ['Inbouw plafond', 'High Bay', 'tot 18 m', '6001069000', '', '6001069300', '', 0],
    ['Opbouw plafond', 'High Bay', 'tot 18 m', '6001068400', '10443772', '6001068700', '', 0],
    ['Inbouw plafond', 'High Bay Corridor', 'tot 18 m', '6001069100', '', '6001069400', '', 0],
    ['Opbouw plafond', 'High Bay Corridor', 'tot 18 m', '6001068500', '10443774', '6001068800', '', 0],
    ['Spanningsrail (3PID-ST)', 'Low Bay', 'tot 5 m', '6001073100', '', '6001073200', '', 0],
    ['In armatuur (MiniR LI)', 'High Bay', 'tot 18 m', '6001072500', '', '6001072700', '', 0],
    ['Zhaga Book 18', 'High Bay', 'tot 18 m', '6001072100', '', null, '', 0],
    ['Zhaga Book 18', 'High Bay Corridor', 'tot 18 m', '6001072200', '', null, '', 0]
  ], extra: 'MiniR LI zwart bestaat ook als „05 NO L” (TOC 6001072600). Rail: TK 10443776 en 10443786 (welke kleur bij welk nummer: navragen).' }
};
