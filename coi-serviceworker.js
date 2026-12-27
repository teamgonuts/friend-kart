/* Gives the page the two headers its threads need (COOP and COEP), on a host that can't send them: a service worker adds them to every
 * answer, and the page comes back once to get them. After https://github.com/gzuidhof/coi-serviceworker (MIT license). */
if (typeof window === "undefined") {
  self.addEventListener("install", () => self.skipWaiting());
  self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
  self.addEventListener("fetch", e => {
    if (e.request.cache === "only-if-cached" && e.request.mode !== "same-origin") return;
    // "?air": the way back to the page by a door. Firefox keeps a page with a game in its memory when it is loaded again, about 1 GB each time (26 Dec). This one has
    // none of the two headers, so it opens in a process of its own, the old one ends, and everything in it goes with it.
    if (e.request.mode === "navigate" && new URL(e.request.url).search.startsWith("?air")) {
      const ms = +new URL(e.request.url).search.slice(4) || 0;
      return e.respondWith(new Response('<!DOCTYPE html><meta charset="utf-8"><title>SLOP KART</title><body style="background:#0b0714"><script>setTimeout(() => location.replace(location.pathname), ' + ms + ')</script>', { headers: { "Content-Type": "text/html; charset=utf-8" } }));
    }
    e.respondWith(fetch(e.request).then(r => {
      if (r.status === 0) return r;
      const headers = new Headers(r.headers);
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      headers.set("Cross-Origin-Embedder-Policy", "require-corp");
      return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
    }));
  });
} else if (!self.crossOriginIsolated && navigator.serviceWorker) {
  // Twice at most, or a browser that never gives us the headers would come back for ever.
  const back = () => { const n = +sessionStorage.getItem("back") || 0; if (n < 2) { sessionStorage.setItem("back", n + 1); location.reload(); } };
  navigator.serviceWorker.addEventListener("controllerchange", back);
  navigator.serviceWorker.register(document.currentScript.src).then(reg => {
    if (navigator.serviceWorker.controller || reg.active) back();            // it was there already: Ctrl+F5 goes round it, a plain reload doesn't
  }).catch(e => console.error("service worker:", e));
} else {
  sessionStorage.removeItem("back");
}
