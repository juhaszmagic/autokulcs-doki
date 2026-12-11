/**
 * ============================================================================
 *  SERVICE WORKER
 * ============================================================================
 *
 *  Ettől indul el az alkalmazás akkor is, ha nincs térerő és ettől
 *  nyílik meg azonnal a főképernyőről.
 *
 *  Fontos: az alkalmazás saját fájljait tároljuk el, az ADATOKAT nem.
 *  Az árak mindig frissen jönnek az online adatbázisból, különben a
 *  két telefon eltérő árat mutathatna.
 *
 *  ⚠️ Ha módosul az alkalmazás, a lenti VERZIO számot eggyel növelni
 *     kell, különben a telefon a régit tartaná meg.
 * ============================================================================
 */

const VERZIO = "autokulcs-arak-v10";

const FAJLOK = [
  "./",
  "./index.html",
  "./telepites.html",
  "./sql.html",
  "./app.css",
  "./manifest.webmanifest",
  "./js/main.js",
  "./js/adatok.js",
  "./js/beallitas.js",
  "./js/supabase.js",
  "./adatok/autok.js",
  "./ikonok/logo.png",
  "./ikonok/icon-192.png",
  "./ikonok/icon-512.png",
  "./ikonok/apple-touch-icon.png",
  "./ikonok/favicon-32.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERZIO).then((c) => c.addAll(FAJLOK)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((nevek) =>
        Promise.all(nevek.filter((n) => n !== VERZIO).map((n) => caches.delete(n))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);

  // Az adatbázis és minden külső kérés mindig a hálózatról jöjjön.
  if (url.origin !== self.location.origin) return;
  if (e.request.method !== "GET") return;

  // Az alkalmazás saját fájljai: előbb a hálózat, ha nincs, a tárolt
  // változat. Így a frissítés azonnal látszik, offline pedig működik.
  e.respondWith(
    fetch(e.request)
      .then((valasz) => {
        const masolat = valasz.clone();
        caches.open(VERZIO).then((c) => c.put(e.request, masolat));
        return valasz;
      })
      .catch(() => caches.match(e.request).then((v) => v ?? caches.match("./index.html"))),
  );
});
