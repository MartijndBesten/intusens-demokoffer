/* Service worker TRILUX IntuSens Demokoffer.
   Doel: na het eerste bezoek werkt de site ook zonder internet (bij de klant), inclusief de simulatie in sim/.
   Strategie: alle bestanden vooraf in de cache; cache-first; bij een nieuwe versie wordt de oude cache opgeruimd.
   De lijst en de versie worden bij publicatie gegenereerd (zie README). */
const CACHE = "intusens-demokoffer-nf2";
const FILES = [
 "./",
 "assets/brand/denckh-logo.png",
 "assets/brand/trilux-logo-kleur-zwart.png",
 "assets/brand/trilux-logo-wit-crop.png",
 "assets/brand/trilux-logo-wit.png",
 "assets/brand/trilux-logo-zwart-crop.png",
 "assets/icons/apple-touch-icon.png",
 "assets/icons/favicon-32.png",
 "assets/icons/favicon.svg",
 "assets/icons/icon-192.png",
 "assets/icons/icon-512.png",
 "assets/processed/a03-stekker-links.jpg",
 "assets/processed/a03-stekker-rechts.jpg",
 "assets/processed/bediening-broadcast-01.jpg",
 "assets/processed/bediening-broadcast-02.jpg",
 "assets/processed/bediening-broadcast-03.jpg",
 "assets/processed/bediening-broadcast-04.jpg",
 "assets/processed/bediening-broadcast-05.jpg",
 "assets/processed/bediening-broadcast-06.jpg",
 "assets/processed/is-broadcast.jpg",
 "assets/processed/is-hb.jpg",
 "assets/processed/is-hbc.jpg",
 "assets/processed/is-inbouw-wit.jpg",
 "assets/processed/is-ipd.jpg",
 "assets/processed/is-lb.jpg",
 "assets/processed/is-minir-wit.jpg",
 "assets/processed/is-minir-zwart.jpg",
 "assets/processed/is-minir.jpg",
 "assets/processed/is-minis.jpg",
 "assets/processed/is-nlc.jpg",
 "assets/processed/is-opbouw-zwart-demo.jpg",
 "assets/processed/is-opbouw-zwart.jpg",
 "assets/processed/is-rail.jpg",
 "assets/processed/is-switch.jpg",
 "assets/processed/k01-switch.jpg",
 "assets/processed/k02-broadcast.jpg",
 "assets/processed/k03-rail-wit.jpg",
 "assets/processed/k04-rail-zwart.jpg",
 "assets/processed/k05-minis-wit.jpg",
 "assets/processed/k06-minis-grijs.jpg",
 "assets/processed/k07-minis-zwart.jpg",
 "assets/processed/k08-minir-wit.jpg",
 "assets/processed/k09-minir-zwart-a.jpg",
 "assets/processed/k10-minir-zwart-b.jpg",
 "assets/processed/k11-zhaga-a.jpg",
 "assets/processed/k12-zhaga-b.jpg",
 "assets/processed/koffer-achterzijde.jpg",
 "assets/processed/koffer-deksel-recht.jpg",
 "assets/processed/koffer-dicht.jpg",
 "assets/processed/koffer-hero.jpg",
 "assets/processed/koffer-hoesje-netkabel.jpg",
 "assets/processed/koffer-netaansluiting.jpg",
 "assets/processed/koffer-onderzijde.jpg",
 "assets/processed/koffer-open-schuin.jpg",
 "assets/processed/label-k05-minis-lb-01.jpg",
 "assets/processed/label-k06-minis-lb-03.jpg",
 "assets/processed/label-k08-minir-hb-01.jpg",
 "assets/processed/label-k09-minir-hb-05-no-l.jpg",
 "assets/processed/label-k10-minir-hb-05.jpg",
 "assets/processed/label-k11-zb18-hb.jpg",
 "assets/processed/label-k12-zb18-hb-corr.jpg",
 "assets/processed/losse-onderdelen.jpg",
 "assets/qr/intusens-demokoffer-koffer-80mm.png",
 "assets/qr/intusens-demokoffer-sticker-50mm.png",
 "assets/qr/intusens-demokoffer.png",
 "assets/qr/intusens-demokoffer.svg",
 "index.html",
 "manifest.webmanifest",
 "print/intusens-demokoffer-handleiding.html",
 "sim/assets/logo/trilux-logo-wit.svg",
 "sim/assets/logo/trilux-logo.svg",
 "sim/assets/product/intusens-inbouw.jpg",
 "sim/assets/product/intusens-opbouw.jpg",
 "sim/assets/product/livelink-controller.jpg",
 "sim/assets/product/livelink-dali-gateway.jpg",
 "sim/assets/product/livelink-pb4.jpg",
 "sim/css/intusens.css",
 "sim/index.html",
 "sim/js/boot.js",
 "sim/js/detectie.js",
 "sim/js/i18n.js",
 "sim/js/model.js",
 "sim/js/office.js",
 "sim/js/office3d.js",
 "sim/js/sensor.js",
 "sim/js/talen/en.js",
 "sim/js/talen/fr.js",
 "sim/js/talen/vls.js",
 "sim/js/tool.js",
 "sim/js/uitvoeringen.js",
 "sim/js/variant.js",
 "sim/js/wiring.js",
 "src/app.js",
 "src/data.js",
 "src/i18n.js",
 "src/koffer-illu.js",
 "src/sim.js",
 "src/styles.css",
 "src/translations.js"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    // netwerk eerst (nieuwe publicatie meteen zichtbaar), cache als terugval (offline)
    fetch(req).then((res) => {
      if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)).catch(() => {}); }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        // alleen de hoofdpagina valt terug op index.html; de simulatie (iframe) niet
        if (req.mode === "navigate" && !url.pathname.includes("/sim/")) return caches.match("./index.html");
        return Response.error();
      })
    )
  );
});
