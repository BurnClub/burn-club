// T-128, tester run 23. The bundled FEED is demo dressing: six hardcoded rows
// of people who do not exist, with times that never move ("12m ago"). Three
// are tagged `burn-club` — Chris's OWN programme id — so his account, and
// every pre-tester put on that programme, saw strangers presented as their
// community. Members on any other programme saw an empty card with a heading
// and nothing under it, which reads as broken.
//
// This is the demo-data trap the project keeps hitting: full in demo, wrong
// signed in. Chris said on 2026-10-13 "now is the time when we start getting
// rid of the invented, demo information"; it was done in admin and the member
// app went on shipping it.
//
// A real member sees real activity or nothing. Never strangers.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");
function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
}
function liftFn(name) {
  var at = APP.indexOf("function " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at);
}

// The real seed's shape, including the burn-club rows that caused this.
var FEED = [
  { programId: "burn-club", name: "Jamie R.", action: "completed Core Crusher", time: "12m ago" },
  { programId: "burn-club", name: "Priya K.", action: "hit a 10-day streak", time: "1h ago" },
  { programId: "burn-club", name: "Marcus T.", action: "completed Full Body Burn", time: "3h ago" },
  { programId: "fit-functional", name: "Dana W.", action: "completed Week 2 Chest and Tris", time: "24m ago" },
];
var AUTH_MEMBER = null;
var CURRENT_MEMBER = { id: "m1", programId: "burn-club" };

eval(liftFn("isDemoSession"));
eval(liftFn("feedForCurrentMember"));

(function () {
  // ---------------- 1. the finding: Chris's own programme ----------------
  AUTH_MEMBER = { id: "auth-1" };                 // signed in = a real member
  CURRENT_MEMBER = { id: "m1", programId: "burn-club" };
  var shown = feedForCurrentMember();
  print("signed in on burn-club: rows shown = " + shown.length +
        (shown.length ? " -> " + shown.map(function (f) { return f.name; }).join(", ") : ""));
  check(shown.length === 0,
        "a signed-in member on burn-club is shown NOBODY INVENTED");

  // ---------------- 2. any other programme ----------------
  CURRENT_MEMBER = { id: "m1", programId: "fit-functional-test-week-1792947605130" };
  check(feedForCurrentMember().length === 0,
        "and neither is a member on a generated programme id");

  // ---------------- 3. the fallback that made it worse ----------------
  // "No programId, so show everything" existed so the card was never
  // mysteriously empty. For a real member it could only ever show the
  // invented rows, which is worse than empty.
  CURRENT_MEMBER = { id: "m1", programId: null };
  var noProgramme = feedForCurrentMember();
  print("signed in with NO programme: rows shown = " + noProgramme.length);
  check(noProgramme.length === 0,
        "a signed-in member with no programme gets nothing, not the whole seed");

  // ---------------- 4. demo is untouched ----------------
  // The seeded feed is what makes the demo look like a working app; removing
  // it there would be a different kind of wrong.
  AUTH_MEMBER = null;                             // not signed in = demo
  CURRENT_MEMBER = { id: "chris-v", programId: "burn-club" };
  var demo = feedForCurrentMember();
  print("demo session on burn-club: rows shown = " + demo.length);
  check(demo.length === 3, "the DEMO still shows its seeded rows");
  check(demo.every(function (f) { return f.programId === "burn-club"; }),
        "and still scopes them to the demo profile's own programme");

  // ---------------- 5. the empty state is wired, not bare ----------------
  // Chris's call 2026-12-19: keep the panel empty for now. Empty is fine;
  // a heading over a blank coloured box reading as a loading failure is not.
  check(/buzz-empty/.test(APP),
        "an empty feed renders a quiet line rather than nothing at all");
  check(/feed\.length[\s\S]{0,160}buzz-empty/.test(APP),
        "and it is chosen by the feed being empty, not shown always");
})();
