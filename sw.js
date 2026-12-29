// 圏外でも開けるようにする。全部のファイルを端末に取りこみ、そこから開く。
// 新しい版は裏で取りこみ、開いている画面が全部閉じてから入れかわる (遊んでいる途中では変わらない)。
importScripts('./version.js');
const PREFIX = 'hasu-no-ko-'; // 同じドメインの別のページと混ざらないように
const CACHE = PREFIX + self.HASU_VERSION;
const FILES = [
  './',
  './index.html',
  './review.html',
  './version.js',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './view/style.css',
  './rules/text.js',
  './rules/judge.js',
  './rules/level.js',
  './rules/story.js',
  './rules/recall.js',
  './rules/save.js',
  './data/kit.js',
  './data/ep1.js',
  './data/ep2.js',
  './data/ep3.js',
  './data/ep4.js',
  './view/hasu.js',
  './view/cast.js',
  './view/places.js',
  './view/voice.js',
  './view/sound.js',
  './view/ui.js',
  './view/install.js',
  './view/teach.js',
  './view/scene.js',
  './view/book.js',
  './view/room.js',
  './view/main.js',
  './view/review.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});
