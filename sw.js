/* =========================================================================
   サービスワーカー（joseki-mochibe と同じ作り）
   電波がなくても起動できるように、アプリを端末に置いておく係。
   直したら VERSION の数字を1つ上げてください。古い置き場を捨てて入れ直します。
   ========================================================================= */
const VERSION = "v4";
const PREFIX = "kaneda-tore-";
const STORE = `${PREFIX}${VERSION}`;
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(STORE)
      .then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== STORE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* まずネットを見に行き、取れたら置き場を新しくする。取れなければ置き場のぶんを返す。 */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(STORE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
