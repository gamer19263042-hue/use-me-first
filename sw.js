const CACHE_NAME = 'use-me-first-v2.2.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles.css?v=2.2',
  './data/foods.js?v=2.2',
  './data/recipes.js?v=2.2',
  './app.js?v=2.2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './assets/fridge_scene.jpg',
  './assets/dish_spinach_eggs.jpg',
  './assets/dish_chicken_salsa.jpg',
  './assets/dish_berry_bowl.jpg',
  './assets/dish_mushroom_toast.jpg',
  './assets/dish_broccoli_bowl.jpg',
  './assets/dish_berry_smoothie.jpg',
  './assets/ing_spinach.jpg',
  './assets/ing_strawberries.jpg',
  './assets/ing_blueberries.jpg',
  './assets/ing_raspberries.jpg',
  './assets/ing_oatmilk.jpg',
  './assets/ing_cilantro.jpg',
  './assets/ing_broccoli.jpg',
  './assets/ing_yogurt.jpg',
  './assets/ing_eggs.jpg',
  './assets/ing_mushrooms.jpg',
  './assets/ing_feta.jpg',
  './assets/ing_avocado.jpg',
  './assets/ing_chicken.jpg',
  './assets/ing_salsa.jpg'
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
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
