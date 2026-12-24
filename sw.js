// Service worker — makes the app itself open without a connection.
//
// Everything a member's workout needs was already on the phone, but the page
// that reads it came off the network every time. In a gym with no signal the
// app simply did not load, which made all the offline work underneath it
// pointless (phase 4, 2026-10-01).
//
// Strategy is network-first for the app's own files, not cache-first. Fresh
// code matters more than the milliseconds a cache-first fetch would save:
// cache-first would keep serving yesterday's app after a deploy until the next
// load, and a member stuck on an old build is a bug nobody can see. The cache
// is the fallback, which is exactly the case it exists for.
//
// Bump CACHE on any change here. Old caches are deleted on activate.
//
// It is also the VERSION TOKEN for every shell request (see below), so bumping
// it is how a deploy actually reaches a member. Bump it on any deploy that
// changes app.js, sync.js, data.js, style.css or index.html — not just on
// changes to this file.
const CACHE = "burnclub-v180";

// The shell: enough to open the app and run a workout from local data.
// Deliberately not the demo videos — they are ~1MB each and the browser's own
// HTTP cache handles the few a member actually watches.
const SHELL = [
  "./",
  "./index.html",
  "./palette.css",
  "./style.css",
  "./data.js",
  "./app.js",
  "./sync.js",
  "./supabase-client.js",
  // The sign-in library itself. It used to come from a CDN, and the fetch
  // handler below deliberately ignores cross-origin requests, so it was the
  // one file the app could not open without and could not cache (T-55).
  "./vendor/supabase-js-2.116.0.umd.js",
];

// A HALF-BUILT SHELL IS NOT A SHELL (tester T-138).
//
// This used to swallow every per-file failure — `cache.add(url).catch(() => {})`
// — on the reasoning in the comment that sat here: addAll fails the whole
// install if any single file 404s, which would leave no cache at all, so a
// missing file should cost only itself.
//
// That reasoning holds on a phone that has nothing yet. On an UPDATE it is the
// opposite, because activate below deletes every cache that is not this one: a
// shell that cached index.html and missed app.js does not cost "only app.js",
// it REPLACES a complete working cache with a broken one. The member opens the
// app in a gym with no signal and gets a blank page, and it heals only on the
// next online load.
//
// And that is the expected case, not a freak one. Pages serves the shell from a
// CDN that does not update everywhere at once — the same fact the fetch
// handler's T-108 fix below exists to survive.
//
// So an update that cannot cache the whole shell FAILS the install. A worker
// that never activates leaves the OLD one in charge of a cache that is complete
// and a version token that matches it: stale, whole and honest. The browser
// tries again on the next load — and since T-137 the page asks on every return
// to the app, so the retry is minutes away, not days.
self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([caches.keys(), caches.open(CACHE)]).then(([keys, cache]) =>
      // Each file reports itself rather than throwing, so one 404 does not
      // cancel the fetches still in flight behind it. The decision is made
      // once, below, when every answer is in.
      Promise.all(SHELL.map((url) => cache.add(url).then(() => null, () => url)))
        .then((results) => {
          const missing = results.filter(Boolean);
          // Nothing to protect. A first install has no complete cache to fall
          // back on, so a partial shell genuinely does beat no shell — this is
          // the case the old swallow was written for, and it keeps it.
          const firstEver = !keys.some((k) => k !== CACHE);
          if (!missing.length || firstEver) return self.skipWaiting();
          // Take the half-built cache with us. caches.match() searches EVERY
          // cache in the origin, so one left behind would quietly start
          // answering for the files it did manage to fetch.
          return caches.delete(CACHE).then(() => {
            throw new Error("incomplete shell, install abandoned: " + missing.join(", "));
          });
        })
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page cannot work out which build it is running on its own, and tried to
// (2026-11-04). It read the version off app.js's resource-timing entry, on the
// assumption that the ?v=<CACHE> stamp below would be visible there. It is not:
// when a service worker answers a request, the page's timing entry keeps the
// URL THE PAGE ASKED FOR, and the rewritten one is only ever seen in here. So
// every logged event said "unversioned" — found on Chris's iPhone within a
// minute of the logging going live, which is the first thing it was useful for.
//
// Asking outright is both correct and better: this reports the CACHE of the
// worker ACTUALLY CONTROLLING the page, which on a device that has not picked
// up a deploy yet is a different answer from the one in the source — and that
// difference is the single most useful fact in a bug report.
self.addEventListener("message", (event) => {
  if (!event.data || event.data.type !== "version") return;
  if (event.ports && event.ports[0]) event.ports[0].postMessage({ version: CACHE });
});

// ---------------------------------------------------------------------------
// Push (2026-12-22)
//
// On iPhone none of this runs unless the member added Burn Club to their Home
// Screen: Safari allows Web Push only for an installed web app, never in a
// tab. Android has no such rule. That asymmetry is the reason the app asks
// rather than assumes, and the reason a member who never installed it must not
// be nagged about notifications that cannot arrive.
//
// The payload is written by send-push and is small on purpose. Anything the
// notification needs is IN the message - this worker does not fetch, because
// a push can wake it when the member has no usable connection and a fetch that
// hangs would show nothing at all.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    // A push that is not our JSON is still a push. Showing something generic
    // beats showing nothing: on some platforms a push event that ends without
    // a notification is reported to the member as a missed one.
    data = {};
  }
  const title = data.title || "Burn Club";
  const options = {
    body: data.body || "",
    icon: "./assets/icon-192.png",
    badge: "./assets/icon-192.png",
    tag: data.tag || "burn-club",
    // Replace rather than stack: three unread coach messages should be one
    // line on the lock screen, not three.
    renotify: !!data.tag,
    data: { url: data.url || "./" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      // Focus the app if it is already open rather than opening a second copy,
      // which on Android leaves the member with two Burn Clubs in the switcher.
      for (const w of wins) {
        if ("focus" in w) return w.focus();
      }
      return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
    })
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Never touch Supabase. Auth, member data and video all have to be live or
  // fail honestly — a cached API response would be a lie about what is saved.
  if (url.hostname.endsWith("supabase.co")) return;

  // Fonts: cache-first. They never change, they are on another origin, and
  // without this the app falls back to a system face the moment it is offline.
  if (url.hostname.includes("fonts.googleapis.com") || url.hostname.includes("fonts.gstatic.com")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => hit))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // The shell is versioned AS A UNIT, and this is why.
  //
  // This used to be `new Request(req, { cache: "no-cache" })` — revalidate
  // rather than let the browser's HTTP cache answer. It was not enough.
  // GitHub Pages serves `cache-control: max-age=600`, and each file revalidated
  // on its own schedule, so files deployed together arrived at different
  // moments. Caught live on 2026-10-12 in a state far worse than "stale": the
  // page was running a NEW app.js against an OLD sync.js, so app.js called a
  // function that did not exist yet. Old code is a bug you can see; mismatched
  // code is one you cannot.
  //
  // So every shell request carries the cache version in its URL. A bumped
  // CACHE makes every one of them a URL this browser has never seen, which no
  // HTTP cache can answer from — the whole shell moves together or not at all.
  // The response is stored under the ORIGINAL request, so a cache lookup in
  // the offline path below still finds it.
  // Built defensively. A Request cannot be constructed with mode "navigate",
  // and a navigation's headers include Sec-Fetch-* which the constructor
  // refuses — so this throws for exactly the request that matters most, and a
  // throw inside a fetch handler is a page that does not load at all. URL and
  // cache mode only, and the plain request if anything goes wrong.
  let fresh;
  try {
    const versioned = new URL(req.url);
    versioned.searchParams.set("v", CACHE);
    fresh = new Request(versioned.toString(), { cache: "no-cache" });
  } catch (e) {
    fresh = new Request(req, { cache: "no-cache" });
  }

  // What we have on the phone for this request, if anything.
  const cached = () =>
    caches.match(req).then((hit) =>
      // A navigation that misses still has to render something, and the
      // member asked for the app, so give them the app.
      hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined)
    );

  event.respondWith(
    fetch(fresh)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        }
        // A FAILED RESPONSE IS NOT A FAILED FETCH (tester T-108).
        //
        // fetch() only REJECTS when the network itself fails, so the .catch()
        // below never saw a 404 or a 502 — those RESOLVE, and the error page
        // was handed straight to the member on top of a cache that was fine.
        // Confirmed on the live worker 2026-12-09: with a good copy of a file
        // in the cache and the origin answering 404, the page got GitHub's
        // 404 HTML. For app.js that is a member whose working app breaks
        // because the server had a bad minute.
        //
        // Pages serves the shell from a CDN that does not update everywhere at
        // once — v136, v137 and v138 each took two to three polls to come
        // round — so a file briefly 404ing mid-deploy is the expected case,
        // not a freak one.
        //
        // Only when we HAVE something. A genuine 404 for a file nobody has
        // cached must still arrive as a 404 rather than be dressed up as
        // something else.
        return cached().then((hit) => hit || res);
      })
      .catch(cached)
  );
});
