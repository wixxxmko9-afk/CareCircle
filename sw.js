/* Network-first: you always get the newest version when online; the last
   copy is only used when there's no connection. Bump CACHE to force-clear. */
/* Phone notifications: Firebase Cloud Messaging shows them even when the app is closed.
   If the Firebase scripts can't load (offline), the app still works; only push is unavailable. */
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({ apiKey: "AIzaSyB-•••••••••••••••••••••••••••••••", authDomain: "carecircle-5a03f.firebaseapp.com", projectId: "carecircle-5a03f", storageBucket: "carecircle-5a03f.firebasestorage.app", messagingSenderId: "188414030926", appId: "1:188414030926:web:01d861ef6377d59586ff1f" });
  firebase.messaging();
} catch (e) { /* push unavailable */ }

const CACHE = 'carecircle-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Only handle this site's own files; API calls to Google go straight through.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('index.html')))
  );
});
