// A HALF-BUILT SHELL IS NOT A SHELL (tester T-138).
//
// install cached the shell file by file and swallowed each failure:
//
//     Promise.all(SHELL.map((url) => cache.add(url).catch(() => {})))
//
// The reasoning in the comment beside it was that addAll fails the whole
// install if any single file 404s, "which would leave no cache at all", so a
// missing file should cost only itself. That is true on a phone that has
// nothing yet. On an UPDATE it is the opposite, because activate deletes every
// cache that is not the current one: a shell that cached index.html and missed
// app.js does not cost "only app.js", it REPLACES a complete working cache
// with a broken one. The member opens the app in a gym with no signal and gets
// a blank page, and it heals only on the next online load.
//
// And a file 404ing mid-deploy is the expected case, not a freak one. Pages
// serves the shell from a CDN that does not update everywhere at once — the
// same fact the fetch handler's T-108 fix exists to survive.
//
// So an update that cannot cache the whole shell must FAIL the install. A
// failed install never activates, which leaves the old worker in charge of a
// cache that is complete and a version token that matches it: stale, whole and
// honest. The browser tries again on the next load.
//
// This drives the REAL install listener out of sw.js against a miniature of
// the cache API, so it tests what ships rather than a description of it.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var SW = readFile("../../sw.js");

// ---- the real constants, so the test tracks the shipped shell ----

var CACHE = (SW.match(/const CACHE = "([^"]+)"/) || [])[1];
if (!CACHE) throw new Error("CACHE is gone from sw.js");
var sAt = SW.indexOf("const SHELL = [");
if (sAt < 0) throw new Error("SHELL is gone from sw.js");
var SHELL = new Function("return " + SW.slice(sAt + "const SHELL = ".length, SW.indexOf("];", sAt) + 1))();

// ---- lift a listener body by name ----

function listenerBody(name) {
  var marker = 'self.addEventListener("' + name + '", (event) => {';
  var at = SW.indexOf(marker);
  if (at < 0) throw new Error("the " + name + " listener is gone from sw.js");
  // Brace-walk rather than indexOf("}"): the body is full of arrow functions.
  var open = at + marker.length - 1, depth = 0, i = open;
  for (; i < SW.length; i++) {
    if (SW[i] === "{") depth++;
    else if (SW[i] === "}") { depth--; if (!depth) break; }
  }
  if (depth) throw new Error("unbalanced braces walking the " + name + " listener");
  return SW.slice(open + 1, i);
}

var INSTALL = listenerBody("install");
var ACTIVATE = listenerBody("activate");

// ---- a miniature of the bits of the cache API install uses ----
//
// Real promises, not the thenable shims the fetch test uses: install chains
// Promise.all over them, and the ORDER is the thing under test. jsc runs the
// microtask queue when asked, so every run() ends with drainMicrotasks().

function makeWorld(opts) {
  opts = opts || {};
  var w = {
    store: {},            // cache name -> { url -> bytes }
    added: [],            // what install tried to cache
    deleted: [],          // what it deleted
    skipWaiting: 0,
    claimed: 0,
    settled: null,        // "resolved" | "rejected"
    error: null,
  };
  (opts.existing || []).forEach(function (n) { w.store[n] = { "./app.js": "old bytes" }; });

  var caches = {
    keys: function () { return Promise.resolve(Object.keys(w.store)); },
    open: function (name) {
      if (!w.store[name]) w.store[name] = {};
      var bucket = w.store[name];
      return Promise.resolve({
        add: function (url) {
          w.added.push(url);
          if ((opts.fails || []).indexOf(url) > -1) return Promise.reject(new Error("404 " + url));
          bucket[url] = "fresh bytes";
          return Promise.resolve();
        },
        put: function () { return Promise.resolve(); },
      });
    },
    delete: function (name) {
      w.deleted.push(name);
      delete w.store[name];
      return Promise.resolve(true);
    },
  };

  var selfObj = {
    skipWaiting: function () { w.skipWaiting++; return Promise.resolve(); },
    clients: { claim: function () { w.claimed++; return Promise.resolve(); } },
  };

  var event = {
    waitUntil: function (p) {
      Promise.resolve(p).then(
        function () { w.settled = "resolved"; },
        function (e) { w.settled = "rejected"; w.error = e; }
      );
    },
  };

  w.run = function (body) {
    new Function("event", "caches", "self", "CACHE", "SHELL", body)(
      event, caches, selfObj, CACHE, SHELL);
    // install resolves over several promise generations; drain until quiet.
    for (var i = 0; i < 40; i++) drainMicrotasks();
    return w;
  };
  return w;
}

var OLD = "burnclub-vOLD";
function update(opts) {
  opts = opts || {};
  opts.existing = opts.existing || [OLD];
  return makeWorld(opts).run(INSTALL);
}

// ---------------- an ordinary deploy, which must not change ----------------

var clean = update({});
check(clean.settled === "resolved",
  "a deploy where every shell file caches installs normally");
check(clean.skipWaiting === 1,
  "and skipWaiting() is called, so the new worker takes over without waiting "
  + "for every tab to close");
check(SHELL.every(function (u) { return clean.added.indexOf(u) > -1; }) && clean.added.length === SHELL.length,
  "every one of the " + SHELL.length + " shell files is cached, and nothing else");
check(clean.deleted.length === 0 && clean.store[OLD],
  "install deletes nothing — clearing out old caches is activate's job, and "
  + "doing it here would throw away the fallback before the new one is built");

// ---------------- the bug: one file 404s mid-deploy ----------------

var broken = update({ fails: ["./app.js"] });
check(broken.settled === "rejected",
  "an UPDATE that could not cache app.js FAILS the install — a worker that "
  + "never activates leaves the old one in charge of a cache that is whole");
check(broken.skipWaiting === 0,
  "and never calls skipWaiting(), so the half-built shell is never handed a "
  + "single page");
check(broken.deleted.indexOf(CACHE) > -1 && !broken.store[CACHE],
  "the half-built cache is deleted rather than left behind — caches.match() "
  + "searches EVERY cache, so a leftover would start answering for the files "
  + "it did manage to fetch");
check(broken.deleted.indexOf(OLD) === -1 && broken.store[OLD] && broken.store[OLD]["./app.js"] === "old bytes",
  "while the previous cache is untouched: the phone still has a complete, "
  + "self-consistent shell to open the app from offline");

// Any single file, not just app.js. Each one of these alone is the blank page.
SHELL.forEach(function (url) {
  var w = update({ fails: [url] });
  check(w.settled === "rejected" && w.skipWaiting === 0,
    "a 404 on " + url + " alone fails the update install");
});

// ---------------- the case the old swallow was right about ----------------

var firstEver = makeWorld({ existing: [], fails: ["./app.js"] }).run(INSTALL);
check(firstEver.settled === "resolved" && firstEver.skipWaiting === 1,
  "a member's FIRST install keeps whatever it got, even short a file: there "
  + "is no complete cache to protect here, so a partial shell beats none");
check(!!firstEver.store[CACHE] && firstEver.store[CACHE]["./index.html"],
  "and what it did fetch is still there to open the app with");

// ---------------- activate, which this leans on ----------------

var act = makeWorld({ existing: [OLD, "burnclub-vOLDER"] }).run(ACTIVATE);
check(act.deleted.indexOf(OLD) > -1 && act.deleted.indexOf("burnclub-vOLDER") > -1,
  "activate still deletes every cache that is not the current one — which is "
  + "exactly why a half-built install must not be allowed to reach it");
check(act.deleted.indexOf(CACHE) === -1,
  "and never the current one");
check(act.claimed === 1,
  "and still claims the open pages");

print("");
print(pass + " passed   " + fail + " failed");
