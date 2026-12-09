// The service worker handed the member HTTP error pages on top of a cache that
// was perfectly good (tester T-108).
//
// fetch() only REJECTS when the network itself fails. A 404, a 502 or a 503
// RESOLVES, with `ok` false — so the handler's `.catch()`, which is the whole
// offline fallback, never ran for any of them. The error went straight to the
// page.
//
// CONFIRMED ON THE LIVE WORKER, 2026-12-09, against burnclub-v138 as deployed:
// put a good copy of a file in the cache, point the request at a URL the origin
// answers 404 for, and ask for it the way the page would. The page received
// GitHub's 404 HTML. For app.js that is a member whose working, installed app
// breaks because the server had a bad minute.
//
// Not a freak case. Pages serves the shell from a CDN that does not update
// everywhere at once - v136, v137 and v138 each took two to three polls to
// come round - so a file briefly 404ing or 503ing mid-deploy is expected.
//
// The fix falls back to the cache for a failed RESPONSE exactly as it already
// did for a failed FETCH, and only when there is something cached to fall back
// to: a genuine 404 for a file nobody has must still arrive as a 404.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var SW = readFile("../../sw.js");

// ---- a miniature of the bits of the service-worker runtime this uses ----

function Response(body, init) {
  this.body = body;
  init = init || {};
  this.status = init.status === undefined ? 200 : init.status;
  this.ok = this.status >= 200 && this.status < 300;
  this._cloned = 0;
}
Response.prototype.clone = function () { this._cloned++; return new Response(this.body, { status: this.status }); };

function Request(url, init) {
  if (url && url.url) { init = init || {}; this.url = url.url; this.mode = url.mode; this.method = url.method; }
  else this.url = String(url);
  init = init || {};
  this.method = init.method || this.method || "GET";
  this.mode = init.mode || this.mode || "cors";
  this.cache = init.cache;
}

function URLShim(href) {
  var q = href.indexOf("?");
  this._base = q < 0 ? href : href.slice(0, q);
  this._params = {};
  var self_ = this;
  this.searchParams = { set: function (k, v) { self_._params[k] = v; } };
  var scheme = href.indexOf("://");
  var rest = scheme < 0 ? href : href.slice(scheme + 3);
  var slash = rest.indexOf("/");
  this.hostname = slash < 0 ? rest : rest.slice(0, slash);
  this.origin = scheme < 0 ? "" : href.slice(0, scheme + 3) + this.hostname;
}
URLShim.prototype.toString = function () {
  var out = this._base, first = true;
  for (var k in this._params) { out += (first ? "?" : "&") + k + "=" + this._params[k]; first = false; }
  return out;
};

// Promise-returning stand-ins. The real ones are async, and the handler chains
// on them, so these have to be too or the ordering under test is not the
// ordering that ships.
// These FLATTEN a returned thenable, because real promises do and the handler
// leans on it: both fallbacks return caches.match(...) from inside a .then,
// and a shim that wrapped instead of flattened made the offline path - which
// has worked since the worker shipped - look broken here.
function isThenable(v) { return !!v && typeof v.then === "function"; }
function resolved(v) {
  if (isThenable(v)) return v;
  return { then: function (f) { if (!f) return resolved(v); try { return resolved(f(v)); } catch (e) { return rejected(e); } },
           catch: function () { return resolved(v); } };
}
function rejected(e) {
  return { then: function (f, r) { if (!r) return rejected(e); try { return resolved(r(e)); } catch (e2) { return rejected(e2); } },
           catch: function (r) { try { return resolved(r(e)); } catch (e2) { return rejected(e2); } } };
}

function makeWorld(opts) {
  var world = {
    cacheStore: {},        // url -> Response
    put: [],               // what the handler wrote to the cache
    networkCalls: [],
    responded: null,
  };
  (opts.cached || []).forEach(function (c) { world.cacheStore[c.url] = new Response(c.body, { status: 200 }); });

  world.caches = {
    open: function () {
      return resolved({ put: function (req, res) { world.put.push({ url: req.url, body: res.body }); return resolved(); } });
    },
    match: function (req) {
      var url = req && req.url ? req.url : String(req);
      return resolved(world.cacheStore[url]);
    },
  };
  world.fetch = function (req) {
    world.networkCalls.push(req.url);
    var r = opts.network(req);
    if (r === "REJECT") return rejected(new Error("network down"));
    return resolved(r);
  };
  world.event = {
    request: opts.request,
    respondWith: function (p) { p.then(function (v) { world.responded = v; }); },
  };
  return world;
}

// Lift the real listener body out of sw.js and run it against the miniature.
var at = SW.indexOf('self.addEventListener("fetch", (event) => {');
if (at < 0) throw new Error("the fetch listener is gone from sw.js");
var body = SW.slice(SW.indexOf("{", at + 40) + 1, SW.lastIndexOf("});"));
var CACHE = (SW.match(/const CACHE = "([^"]+)"/) || [])[1];

function run(opts) {
  var world = makeWorld(opts);
  var fn = new Function(
    "event", "caches", "fetch", "Request", "URL", "CACHE", "self",
    body
  );
  fn(world.event, world.caches, world.fetch, Request, URLShim, CACHE,
     { location: { origin: "https://burnclub.github.io" } });
  return world;
}

var SHELL = "https://burnclub.github.io/burn-club/app.js";
var req = function (extra) {
  var r = new Request(SHELL);
  for (var k in (extra || {})) r[k] = extra[k];
  return r;
};

// ---------------- the bug ----------------

[404, 500, 502, 503].forEach(function (status) {
  var w = run({
    request: req(),
    cached: [{ url: SHELL, body: "GOOD-CACHED-APP" }],
    network: function () { return new Response("<html>error page</html>", { status: status }); },
  });
  check(w.responded && w.responded.body === "GOOD-CACHED-APP",
    "a " + status + " from the origin serves the CACHED copy, not the error page "
    + "— fetch() resolves for these, so the offline catch never saw them");
});

// ---------------- what must not change ----------------

var okRun = run({
  request: req(),
  cached: [{ url: SHELL, body: "STALE" }],
  network: function () { return new Response("FRESH-FROM-NETWORK", { status: 200 }); },
});
check(okRun.responded && okRun.responded.body === "FRESH-FROM-NETWORK",
  "a 200 still wins over the cache — the strategy is network-first and that is "
  + "deliberate, because a member stuck on an old build is a bug nobody sees");
check(okRun.put.length === 1 && okRun.put[0].body === "FRESH-FROM-NETWORK",
  "and the fresh copy is written to the cache");

var errNoCache = run({
  request: req(),
  cached: [],
  network: function () { return new Response("<html>404</html>", { status: 404 }); },
});
check(errNoCache.responded && errNoCache.responded.status === 404,
  "a genuine 404 for a file NOBODY has cached still arrives as a 404 — the "
  + "fallback only fires when there is something real to fall back to");
check(errNoCache.put.length === 0,
  "and a failed response is never written to the cache");

var offline = run({
  request: req(),
  cached: [{ url: SHELL, body: "GOOD-CACHED-APP" }],
  network: function () { return "REJECT"; },
});
check(offline.responded && offline.responded.body === "GOOD-CACHED-APP",
  "a dead network still serves the cache, which is what the worker was built "
  + "for in the first place");

var nav = run({
  request: req({ mode: "navigate" }),
  cached: [{ url: "./index.html", body: "THE-APP-SHELL" }],
  network: function () { return new Response("<html>502</html>", { status: 502 }); },
});
check(nav.responded && nav.responded.body === "THE-APP-SHELL",
  "a NAVIGATION that errors falls back to index.html, the same as it always "
  + "did when the network was down — the member asked for the app, so give "
  + "them the app");

var navOffline = run({
  request: req({ mode: "navigate" }),
  cached: [{ url: "./index.html", body: "THE-APP-SHELL" }],
  network: function () { return "REJECT"; },
});
check(navOffline.responded && navOffline.responded.body === "THE-APP-SHELL",
  "and the offline navigation fallback is untouched");

// ---------------- the versioning this sits on top of ----------------

var versioned = run({
  request: req(),
  cached: [],
  network: function () { return new Response("x", { status: 200 }); },
});
check(versioned.networkCalls.length === 1 && versioned.networkCalls[0].indexOf("v=" + CACHE) > -1,
  "the network request still carries the cache version in its URL — this is "
  + "what makes the shell move as a unit, and the T-108 fix must not disturb it");
check(versioned.put.length === 1 && versioned.put[0].url === SHELL,
  "while the cache entry is still written under the ORIGINAL url, or the "
  + "offline lookup above would never find it");

// ---------------- source pins ----------------

var CODE = SW.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
check(/\.catch\(cached\)/.test(CODE),
  "the offline path and the error path share one fallback, so they cannot "
  + "drift apart");
check(/return cached\(\)\.then\(\(hit\) => hit \|\| res\);/.test(CODE),
  "and the error path ends in `hit || res` — dropping the `|| res` would turn "
  + "every uncached 404 into a broken promise and a dead page");

print("");
print(pass + " passed   " + fail + " failed");
