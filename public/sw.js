// Service worker: guarda la app para usarla sin internet.
// El build reemplaza la versión de CACHE por una nueva en cada publicación (vite.config.ts),
// así el teléfono detecta el cambio, instala este archivo y la app se recarga sola.
// Estrategia: red primero para la página (para recibir versiones nuevas), caché primero para el resto.
const CACHE = "ganita-v4";
// las voces (5 MB cada una) se guardan aparte, desde src/ui/vozpropia.ts, y sobreviven a las publicaciones
const VOICE_CACHE = "ganita-voz";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon.svg"])));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== VOICE_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const path = new URL(req.url).pathname;
  if (path.endsWith(".bin")) return; // las voces se guardan solas en su propia caché
  if (path.endsWith("/version.json")) return; // siempre de la red: dice si hay una versión más nueva
  // solo la app guarda su página como index.html; otras páginas (la hoja para imprimir) van por su cuenta
  const isPage = req.mode === "navigate" && (path.endsWith("/") || path.endsWith("/index.html"));
  if (isPage) {
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("./index.html", copy)); return res; })
        .catch(() => caches.match("./index.html")),
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })),
  );
});
