/*
 * Keeps the log scrubber working without a network. It only ever answers for
 * the tool's own files, listed by the build, and it takes no messages: the
 * page has nothing to hand it, so nothing pasted can pass through here.
 */
const FILES = /* files */ []
const CACHE = "limpa-log-" + /* version */ "dev"
const LISTED = new Set(FILES)

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("limpa-log-") && name !== CACHE)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  )
})

const stored = (path) =>
  caches.open(CACHE).then((cache) => cache.match(path, { ignoreVary: true }))

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  // Everything else, the portfolio included, goes its usual way.
  if (request.method !== "GET" || url.origin !== self.location.origin) return
  if (!LISTED.has(url.pathname)) return

  // A page comes fresh when there is a network; a hashed file never changes.
  event.respondWith(
    request.mode === "navigate"
      ? fetch(request).then(
          (response) => (response.ok ? response : stored(url.pathname)),
          () => stored(url.pathname)
        )
      : stored(url.pathname).then((hit) => hit ?? fetch(request))
  )
})
