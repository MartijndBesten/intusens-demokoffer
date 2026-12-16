# Simulatie (sim/)

Interactieve principeweergave van de IntuSens-regelvarianten (Switch, DALI-2 Broadcast, DALI-2 Input Device) in een fictief kantoor.
Wordt door de website ingebed (`src/sim.js`), maar werkt ook los: `sim/index.html?v=switch|broadcast|ipd&lang=nl|en|fr|vls`.

- **Geen externe verbindingen:** alles staat lokaal (three.js 0.187.0, MIT-licentie, ingebundeld in `js/office3d.js`).
- **Parameters:** `v` (uitgave), `embed=1` (zonder eigen kop), `tab` (`ruimte`, `aansluiten`, `instellen`, `kan`), `mode` (`principe`, `bedrading`), `view` (`iso`, `top`), `lang`.
- **Talen:** de teksten zijn Nederlands; `js/i18n.js` vertaalt bij het tonen met de tabellen in `js/talen/` (EN, FR, West-Vlaams).
- **Zonder WebGL:** de tool valt terug op het bovenaanzicht (plattegrond).
- **Telefoon en iPad staand:** onder 900 px breed schakelt de tool naar een indeling zonder schaling.
- **Grenzen:** principeweergave met fictieve ruimte, armaturen en medewerkers; geen gevalideerde lichtberekening. Detectiegegevens volgen de TRILUX-handleiding voor IntuSens Low Bay (Ø radiaal/tangentieel per montagehoogte, lineair geïnterpoleerd).
- **Beelden:** `assets/product/` bevat openbare productafbeeldingen van trilux.com (opbouwuitvoering, LiveLink-controller, DALI-gateway, PB4), verkleind; `assets/logo/` het TRILUX-logo. Medewerkers en meubels zijn in code getekend; er zijn geen modelbestanden van derden.
- **Niet opgenomen:** bestelnummers en uitvoeringenoverzicht (niet volledig bevestigd) en de bron- en toelichtingsteksten van de oorspronkelijke tool.
