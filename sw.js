// 圏外でも開けるようにする。全部のファイルを端末に取りこみ、そこから開く。
// 新しい版は裏で取りこみ、次に読みこんだときに入れかわる。部屋にいれば、view/update.js がすぐ読みこみ直す (話の途中では変わらない)。
// 入れかわりをブラウザ任せにすると、いつ起きるか決まらず、1つの画面に新旧のファイルが混ざることがある。
// そこで、取りこみ終えた版を書き置きし、画面を開くたびにそれを読んで、その画面で使う版を1つに決める。
importScripts('./version.js');
const PREFIX = 'hasu-no-ko-'; // 同じドメインの別のページと混ざらないように
const CACHE = PREFIX + self.HASU_VERSION;
const NOTE = PREFIX + 'now'; // 書き置き: いま使う版の名前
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
  './rules/yomi.js',
  './rules/keiko.js',
  './rules/save.js',
  './data/kit.js',
  './data/ep1.js',
  './data/ep2.js',
  './data/ep3.js',
  './data/ep4.js',
  './data/bun-n5.js',
  './data/bun-n4.js',
  './data/bun-n3a.js',
  './data/bun-n3b.js',
  './data/bun-n2a.js',
  './data/bun-n2b.js',
  './data/bun-n1.js',
  './data/kotoba-n5.js',
  './data/kotoba-n4.js',
  './data/kotoba-n3a.js',
  './data/kotoba-n3b.js',
  './data/kotoba-n2a.js',
  './data/kotoba-n2b.js',
  './data/kotoba-n1.js',
  './view/hasu.js',
  './view/cast.js',
  './view/places.js',
  './view/voice.js',
  './view/sound.js',
  './view/ui.js',
  './view/report.js',
  './view/install.js',
  './view/drag.js',
  './view/update.js',
  './view/teach.js',
  './view/quiz.js',
  './view/pond.js',
  './view/scene.js',
  './view/keiko.js',
  './view/book.js',
  './view/room.js',
  './view/main.js',
  './view/review.js',
];

const newest = async () => { const r = await (await caches.open(NOTE)).match('now'); return r ? r.text() : CACHE; };

// サーバーが付ける「しばらく使い回してよい」という印を外してしまう。
// 残すと、画面が前のファイルを覚えていて sw.js に聞きに来ず、新旧が混ざる。
async function take(cache, file) {
  const r = await fetch(file, { cache: 'reload' });
  if (!r.ok) throw new Error(`${file} (${r.status})`);
  const headers = new Headers(r.headers);
  headers.set('Cache-Control', 'no-cache');
  headers.delete('Content-Encoding'); headers.delete('Content-Length'); // 中身は、もう圧縮がとけている
  await cache.put(file, new Response(await r.blob(), { headers }));
}

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(FILES.map((f) => take(cache, f)));
  await (await caches.open(NOTE)).put('now', new Response(CACHE)); // 全部そろってから書く
})()));

// 前の版の画面が全部閉じた後に来る。もう使わない版を捨てる
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const keep = [NOTE, await newest()];
  await Promise.all((await caches.keys()).filter((k) => k.startsWith(PREFIX) && !keep.includes(k)).map((k) => caches.delete(k)));
  await self.clients.claim();
})()));

const using = new Map(); // 開いている画面ごとの、使う版
async function answer(e) {
  const opening = e.request.mode === 'navigate', name = (!opening && using.get(e.clientId)) || await newest();
  if (opening) using.set(e.resultingClientId, name);
  return (await (await caches.open(name)).match(e.request, { ignoreSearch: true })) || fetch(e.request);
}
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET' && e.request.url.startsWith(self.registration.scope)) e.respondWith(answer(e));
});
