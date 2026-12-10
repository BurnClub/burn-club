// Every real member's phone was seeded with a full set of invented history,
// under `chris-v`, and nothing ever took it off again (tester T-106).
//
// The tester found seven `burnclub-*-chris-v` keys on Jordan's device and read
// them as leftovers from somebody running a demo there. They are not. Measured
// here on a CLEARED store: a plain open of the app - no ?demo=1, nobody signed
// in - wrote all seven. Completions, check-ins, benchmark results, daily
// stats, showcased PRs, a fake wearable and the habit defaults. That is what
// the app wrote to everybody.
//
// WHY. Each loader guards its seed with `if (!isDemoSession()) return []`, and
//
//   isDemoSession() => typeof AUTH_MEMBER === "undefined" || !AUTH_MEMBER
//
// means "nobody is signed in" - which is equally true on the sign-in screen,
// during the boot before auth resolves, and after a session expires. So the
// guard let the seed through for every real member on their way in, and
// sign-out's sweep could never reach it: that sweep matches keys ending in the
// signed-in member's own id, and a demo id is not that id.
//
// TWO HALVES, because either alone leaves it half-done: stop writing them
// (persistSeed), and take off the ones already out there (forgetDemoProfileData).
//
// isDemoSession() is deliberately NOT redefined. It also decides whether the
// nutrition card shows demo numbers and whether app settings are fetched from
// the server; giving it a new meaning would move those two as well. What was
// wrong is narrower than what it means - not what a signed-out visitor is
// SHOWN, but what is written to their phone and left there.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");

function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces");
}
function liftFunction(name) {
  var at = APP.indexOf("\nfunction " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at + 1);
}

// A localStorage whose keys are its OWN enumerable properties, because the
// sweep walks it with Object.keys(). The methods must not be enumerable or
// they would look like stored keys.
function makeStorage(init) {
  var s = {};
  Object.keys(init || {}).forEach(function (k) { s[k] = init[k]; });
  // configurable, so the hostile-store case below can swap setItem out
  function def(name, fn) {
    Object.defineProperty(s, name, { value: fn, enumerable: false, configurable: true });
  }
  def("getItem", function (k) {
    return Object.prototype.hasOwnProperty.call(s, k) ? s[k] : null;
  });
  def("setItem", function (k, v) { s[k] = String(v); });
  def("removeItem", function (k) { delete s[k]; });
  return s;
}

var SCHEDULED_ITEMS_STORAGE_PREFIX = "burnclub-scheduled-";
var LIVE_HEALTH_PROFILES_KEY = "burnClubHealthProfiles";
var MEMBER_PROFILES = [{ id: "chris-v" }, { id: "jordan-p" }];
var AUTH_MEMBER = null;
var localStorage, DEMO_ASKED = false;
function demoEntriesRequested() { return DEMO_ASKED; }

eval(liftFunction("persistSeed"));
eval(liftFunction("forgetDemoProfileData"));

// ---------------- persistSeed: the write only happens in a real demo --------

localStorage = makeStorage({});
DEMO_ASKED = false;
persistSeed("burnclub-completions-chris-v", "[1,2,3]");
check(Object.keys(localStorage).length === 0,
  "a plain open writes NOTHING - this is the whole of T-106's cause, and it "
  + "was seven keys on every phone that ever loaded the app");

DEMO_ASKED = true;
persistSeed("burnclub-completions-chris-v", "[1,2,3]");
check(localStorage.getItem("burnclub-completions-chris-v") === "[1,2,3]",
  "while a demo that was actually ASKED for still writes, so it survives a "
  + "profile switch and a reload - which is the only reason the seed is "
  + "written rather than just returned");

// A store that refuses writes must cost the demo its persistence, nothing more.
var hostile = makeStorage({});
Object.defineProperty(hostile, "setItem", {
  value: function () { throw new Error("QuotaExceededError"); },
  enumerable: false, configurable: true });
localStorage = hostile;
var threw = false;
try { persistSeed("k", "v"); } catch (e) { threw = true; }
check(!threw, "a full or blocked store does not throw out of persistSeed");

// ---------------- forgetDemoProfileData: what goes, and what must not -------

var REAL = "209ce209-1111-2222-3333-444455556666";
function deviceWithBoth() {
  var init = {};
  ["completions", "checkins", "benchmark-results", "daily-stats", "my-habits",
   "showcased-prs", "wearable"].forEach(function (base) {
    init["burnclub-" + base + "-chris-v"] = "demo";
    init["burnclub-" + base + "-jordan-p"] = "demo";
    init["burnclub-" + base + "-" + REAL] = "REAL";
  });
  init[SCHEDULED_ITEMS_STORAGE_PREFIX + "chris-v"] = "demo";
  init[SCHEDULED_ITEMS_STORAGE_PREFIX + REAL] = "REAL";
  init["sb-abcdef-auth-token"] = "the session";
  init["burnclub-circuits-live"] = "shared, nobody's own";
  // CONTAINS a demo id but does not end in one. A substring match would eat
  // it; the suffix rule must not.
  init["burnclub-completions-chris-very-real-person"] = "REAL";
  // Both starts sb- and ends in a demo id. Cannot happen with real Supabase
  // key names, which is the point - the guard is defence, and this is the
  // only way to prove it is doing anything.
  init["sb-ref-chris-v"] = "the session";
  var hp = {}; hp["chris-v"] = { demo: true }; hp[REAL] = { real: true };
  init[LIVE_HEALTH_PROFILES_KEY] = JSON.stringify(hp);
  return makeStorage(init);
}

localStorage = deviceWithBoth();
AUTH_MEMBER = { id: REAL };
var removed = forgetDemoProfileData();
var left = Object.keys(localStorage);

check(removed.length === 15,
  "every demo key goes - seven stores for each of the two demo profiles, plus "
  + "the scheduled-items key, which the suffix rule already covers because the "
  + "prefix ends in a dash");
check(removed.indexOf(SCHEDULED_ITEMS_STORAGE_PREFIX + "chris-v") > -1,
  "including that scheduled-items key, by the suffix rule alone");
check(Object.keys(localStorage).indexOf("burnclub-completions-chris-very-real-person") > -1,
  "a key that CONTAINS a demo id but does not end in one survives - the match "
  + "is on the suffix, because that is what 'belongs to this member' means");
check(Object.keys(localStorage).indexOf("sb-ref-chris-v") > -1,
  "and a key that both starts sb- and ends in a demo id survives: the session "
  + "wins. Defence rather than a real case, but it is the guard that stops a "
  + "sweep signing somebody out mid-sign-in");
check(left.filter(function (k) {
    return /-(chris-v|jordan-p)$/.test(k) && k.indexOf("sb-") !== 0;
  }).length === 0,
  "and none is left behind - bar the sb- one above, which is held back on "
  + "purpose");

var realLeft = left.filter(function (k) { return k.indexOf(REAL) > -1; });
check(realLeft.length === 8,
  "THE REAL MEMBER'S OWN DATA IS UNTOUCHED - all eight keys, their seven "
  + "stores and their scheduled items. Getting this wrong deletes somebody's "
  + "training history, which is the only way this fix could do harm");
check(left.indexOf("sb-abcdef-auth-token") > -1,
  "the sign-in token survives - sweeping it would sign the member out in the "
  + "middle of signing them in");
check(left.indexOf("burnclub-circuits-live") > -1,
  "and so does a shared key that belongs to nobody in particular");

var hp = JSON.parse(localStorage.getItem(LIVE_HEALTH_PROFILES_KEY));
check(!hp["chris-v"] && !!hp[REAL],
  "the health profile is a shared map keyed BY member id rather than a "
  + "suffixed key, so the demo entry is deleted out of it and the real one "
  + "left - the same exception discardLocalMemberData() has to make");

// Nothing to do, and nothing done.
var cleanDevice = {};
cleanDevice["burnclub-completions-" + REAL] = "REAL";
localStorage = makeStorage(cleanDevice);
AUTH_MEMBER = { id: REAL };
check(forgetDemoProfileData().length === 0 && Object.keys(localStorage).length === 1,
  "a device that never ran a demo is left exactly as it was");

// The paranoid case: a real id that somehow matches a demo id must survive.
localStorage = makeStorage({ "burnclub-completions-chris-v": "REAL, somehow" });
AUTH_MEMBER = { id: "chris-v" };
check(forgetDemoProfileData().length === 0,
  "the signed-in member's own id is never swept, even if it collides with a "
  + "demo id - real ids are UUIDs so it cannot happen, and the cost of being "
  + "wrong is somebody's history");

// ---------------- the wiring ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

check(!/localStorage\.setItem\(memberKey\([A-Z_]+\), JSON\.stringify\((seeded|SHOWCASED_PRS_SEED|WEARABLE_DEFAULT|MY_HABITS_DEFAULT)\)\)/.test(CODE),
  "no loader writes its seed straight to localStorage any more");
check((CODE.match(/persistSeed\(memberKey\(/g) || []).length === 7,
  "all SEVEN go through persistSeed - completions, benchmark results, "
  + "showcased PRs, check-ins, the wearable, daily stats and the habit "
  + "defaults. The habits one had no demo guard at all before this.");

var enter = CODE.slice(CODE.indexOf("async function enterAsAuthedMember"));
enter = enter.slice(0, enter.indexOf("hydrateForEntry"));
check(/if \(!demoEntriesRequested\(\)\) \{\s*try \{ forgetDemoProfileData\(\); \}/.test(enter),
  "the sweep runs when a REAL member enters - the moment the device stops "
  + "being a demo phone");
check(enter.indexOf("applyAuthMemberToProfile()") < enter.indexOf("forgetDemoProfileData"),
  "after applyAuthMemberToProfile(), so it is past the two guards that turn a "
  + "member with no program away - those return before any of this");
check(/demoEntriesRequested\(\)/.test(enter),
  "and is skipped when a demo WAS asked for: then the device is a demo phone, "
  + "and wiping what somebody is about to show would be the rude reading");

print("");
print(pass + " passed   " + fail + " failed");
