const CACHE_NAME = 'use-me-first-v2.8.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css?v=2.8',
  './data/foods.js?v=2.8',
  './data/recipes.js?v=2.8',
  './data/photos.js?v=2.8',
  './photos.html',
  './assets/r/ravioli.webp',
  './assets/r/meatloaf.webp',
  './assets/r/borscht.webp',
  './assets/r/japanese-noodle-soup.webp',
  './assets/r/lamb-biriyani.webp',
  './assets/r/pate-chinois.webp',
  './assets/r/beef-goulash.webp',
  './assets/r/baked-rice.webp',
  './assets/r/creamy-mashed-potatoes.webp',
  './assets/r/tuscan-style-pork-roast.webp',
  './assets/r/cheesy-meatballs.webp',
  './assets/r/asian-style-chicken-sticky-sauce.webp',
  './assets/r/tomato-flavored-hamburger-macaroni.webp',
  './assets/r/pineapple-lentil-curry.webp',
  './assets/r/country-skillet.webp',
  './assets/r/pasta-navy-style.webp',
  './assets/r/roesti.webp',
  './assets/r/fennel-bean-kale-soup.webp',
  './assets/r/couscous.webp',
  './assets/r/wholemeal-pizza.webp',
  './assets/r/butter-chicken-masala.webp',
  './assets/r/tunisian-tajine.webp',
  './assets/r/paella.webp',
  './assets/r/mapo-tofu.webp',
  './assets/r/farci-tomatoes.webp',
  './assets/r/eggs-benedict.webp',
  './assets/r/herbs-pizza.webp',
  './assets/r/pasta-arrabbiata.webp',
  './assets/r/apple-chicken.webp',
  './assets/r/lasagna.webp',
  './assets/r/lenten-chili.webp',
  './assets/r/apple-pie.webp',
  './assets/r/shrimpcreole-mitchmarq42.webp',
  './assets/r/menemen.webp',
  './assets/r/aelplermagronen.webp',
  './assets/r/baked-pasta-with-broccoli.webp',
  './assets/r/fall-vegetable-and-chickpea-curry.webp',
  './assets/r/tajine-maadnous.webp',
  './assets/r/lithuanian-cold-borscht.webp',
  './assets/r/arroz-chaufa.webp',
  './assets/r/pumpkin-flatbread-1.avif',
  './assets/r/paneer-tikka-masala.webp',
  './assets/r/french-toast.webp',
  './assets/r/chicken-pasta-casserole.webp',
  './assets/r/crab-salad.webp',
  './assets/r/spanish-tortilla.webp',
  './assets/r/ardei-umpluti.webp',
  './assets/r/teriyaki-beef.webp',
  './assets/r/quesadilla.webp',
  './assets/r/honey-sriracha-chicken-thighs.webp',

  './app.js?v=2.8',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const req = event.request;
  const url = new URL(req.url);
  const isCodeOrPage =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('/');

  // Network-first for HTML/CSS/JS so updates appear immediately on reload
  if (isCodeOrPage) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for static images and icons
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && (res.status === 200 && res.type === 'basic') || url.hostname === 'upload.wikimedia.org') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
