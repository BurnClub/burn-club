// A DEPLOY HAS TO REACH THE PHONE (tester T-137).
//
// register("sw.js") runs once, inside the page's load handler. A PWA on iOS is
// not reloaded for days, so nothing ever asks again — and on 2026-12-20 a real
// iPhone was found running burnclub-v171 THIRTY-SIX MINUTES after v172 went
// live, with nothing telling the member or anyone else. One reload fixed it.
// For a beta group that is testers filing bugs that were fixed yesterday.
//
// The fix asks again every time the member comes back to the app, and reloads
// once a newer worker has actually taken over. Both halves are guarded on a
// workout not being in progress: a reload on top of a live session loses the
// timer, the set rows and any weight typed but not yet saved, which is much
// worse than running yesterday's build for another twenty minutes.
//
// This runs the REAL inline script out of index.html, so it tests what ships.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var HTML = readFile("../../index.html");

// The registration block, lifted whole.
var scripts = HTML.split("<script>");
var SRC = null;
for (var i = 0; i < scripts.length; i++) {
  if (scripts[i].indexOf("serviceWorker") > -1) SRC = scripts[i].split("</script>")[0];
}
if (!SRC) throw new Error("the service-worker registration block is gone from index.html");

// ---- a miniature of the page the block runs in ----

function makeWorld(opts) {
  opts = opts || {};
  var w = {
    registered: [],
    updates: 0,
    reloads: 0,
    listeners: {},        // event name -> [fn]
    visibility: "visible",
    heartbeat: opts.heartbeat || null,
  };

  var reg = { update: function () { w.updates++; return Promise.resolve(); } };

  var on = function (name, fn) { (w.listeners[name] = w.listeners[name] || []).push(fn); };
  w.fire = function (name) {
    (w.listeners[name] || []).forEach(function (fn) { fn({ type: name }); });
    for (var i = 0; i < 40; i++) drainMicrotasks();
  };

  var serviceWorker = {
    controller: opts.hadController ? {} : null,
    register: function (url) {
      w.registered.push(url);
      return opts.registerFails ? Promise.reject(new Error("blocked")) : Promise.resolve(reg);
    },
    addEventListener: on,
  };

  // Player is a top-level `const` in app.js, so it is a global BINDING and not
  // a property of window — a bare reference, guarded with typeof because the
  // whole point of the worker is that the app can open with pieces missing.
  var PlayerStub = { heartbeatId: w.heartbeat };
  w.endWorkout = function () { PlayerStub.heartbeatId = null; };
  w.startWorkout = function () { PlayerStub.heartbeatId = 7; };

  w.run = function () {
    new Function("navigator", "window", "document", "location", "Player", SRC)(
      { serviceWorker: serviceWorker },
      { addEventListener: on },
      { addEventListener: on, get visibilityState() { return w.visibility; } },
      { reload: function () { w.reloads++; } },
      PlayerStub
    );
    for (var j = 0; j < 40; j++) drainMicrotasks();
    return w;
  };
  return w;
}

function loaded(opts) {
  var w = makeWorld(opts).run();
  w.fire("load");
  return w;
}

// ---------------- registration itself, which must not change ----------------

var base = loaded({ hadController: true });
check(base.registered.length === 1 && base.registered[0] === "sw.js",
  "the worker is still registered on load, and still only once");
check(base.reloads === 0,
  "and a plain load reloads nothing");

var blocked = loaded({ hadController: true, registerFails: true });
check(blocked.reloads === 0 && blocked.updates === 0,
  "a registration that is refused — an old browser, a private window — is "
  + "still swallowed: the app carries on exactly as before, just online-only");

// ---------------- the bug: nothing ever asks again ----------------

var back = loaded({ hadController: true });
back.fire("visibilitychange");
check(back.updates === 1,
  "coming back to the app asks the browser for a newer worker — the whole "
  + "point: this is the moment a phone that has sat on an old build for days "
  + "finds out there is a new one");

var again = loaded({ hadController: true });
again.visibility = "hidden";
again.fire("visibilitychange");
check(again.updates === 0,
  "LEAVING the app asks for nothing — there is no one there to reload");

var twice = loaded({ hadController: true });
twice.fire("visibilitychange");
twice.fire("visibilitychange");
check(twice.updates === 1,
  "and a member flicking between apps does not fire a request each time: the "
  + "check is throttled, because the useful case is minutes apart");

// ---------------- a newer worker has taken over ----------------

var took = loaded({ hadController: true });
took.fire("controllerchange");
check(took.reloads === 1,
  "a newer worker taking control reloads the page — until it does, the files "
  + "on the phone are a newer build than the code running in memory");

var firstVisit = loaded({ hadController: false });
firstVisit.fire("controllerchange");
check(firstVisit.reloads === 0,
  "but NOT on a member's first ever visit. clients.claim() fires exactly the "
  + "same event there, and reloading on it would reload the app for everyone "
  + "who has just arrived");

var repeat = loaded({ hadController: true });
repeat.fire("controllerchange");
repeat.fire("controllerchange");
check(repeat.reloads === 1,
  "and the reload happens once, not once per event");

// ---------------- never on top of a live workout ----------------

var mid = loaded({ hadController: true, heartbeat: 7 });
mid.fire("controllerchange");
check(mid.reloads === 0,
  "a worker that takes over MID-WORKOUT does not reload: the timer, the set "
  + "rows and any weight typed but not saved all go with it, which is far "
  + "worse than one more workout on yesterday's build");

mid.fire("visibilitychange");
check(mid.reloads === 0 && mid.updates === 0,
  "and coming back between sets neither reloads nor goes looking for another "
  + "worker — a claim mid-session would answer the page's fetches out of a "
  + "newer shell than the code in memory, the mismatch the version token "
  + "exists to prevent");

mid.endWorkout();
mid.fire("visibilitychange");
check(mid.reloads === 1,
  "once the workout is over, the next time they come back to the app it picks "
  + "the deploy up");

var quiet = loaded({ hadController: true });
quiet.startWorkout();
quiet.fire("visibilitychange");
check(quiet.updates === 0,
  "and a member who STARTS a workout stops the checks, rather than only "
  + "stopping the reload");

print("");
print(pass + " passed   " + fail + " failed");
