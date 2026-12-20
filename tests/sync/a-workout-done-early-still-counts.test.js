// T-127, tester run 23. The Calendar offers a "look ahead" week whose workouts
// start with one tap. A member who knows they are busy on Tuesday does
// Tuesday's session on Saturday instead.
//
// It saved, it synced, it showed in Progress and the notebook - and it matched
// NO scheduled day, ever. Not the week-5 slot (no week-5 day asks for that
// workout) and not the week-6 slot (the session sits outside week 6's window,
// and pass two only looks inside it). When Tuesday came, the Calendar still
// showed the session as outstanding. The work was kept; the credit was lost
// permanently.
//
// Pass three fills it from the week before. The asymmetry with a LATE session,
// which still does not count, is deliberate and the reason is in app.js: a
// number the member has already read must not change underneath them.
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

// ---------------- the smallest world the matcher needs ----------------
// Day 1 is Monday 2026-11-09, so week 5 starts day 29 (2026-12-07) and week 6
// starts day 36 (2026-12-14). Day 37 is Tuesday 2026-12-15.
var START = "2026-11-09";
function parseDateKey(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
function dateKey(d) {
  var m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}
var COMPLETIONS = [];
var MOVES = [];
function moveForProgramDay(day) { return MOVES.find(function (m) { return m.day === day; }) || null; }
function workoutsForSlot(slotId) { return [{ id: slotId }]; }

eval(liftFn("scheduleCompletionMap"));

// Six sessions a week. The same workout id appears in week 2 AND week 6, which
// is what makes an unbounded backward search dangerous.
var TEMPLATE = [
  { type: "workout", day: 9,  workoutId: "hamstrings-glutes" },   // week 2
  { type: "workout", day: 30, workoutId: "upper-push" },          // week 5
  { type: "workout", day: 37, workoutId: "hamstrings-glutes" },   // week 6, Tue
];

function dayFor(programDay) {
  var d = parseDateKey(START); d.setDate(d.getDate() + (programDay - 1)); return dateKey(d);
}

(function () {
  print("week 6 Tuesday is programme day 37 = " + dayFor(37));

  // ---------------- 1. the finding itself ----------------
  // Done on Saturday 2026-12-19... which is week 6 already. Use the real case:
  // the tester did it on Sat 19 Dec for a slot on Tue 15 Dec - that is LATE.
  // The finding's own scenario is working AHEAD, so: done in week 5.
  COMPLETIONS = [{ id: "c1", workoutId: "hamstrings-glutes", date: dayFor(33) }]; // week 5, Friday
  var map = scheduleCompletionMap(TEMPLATE, START);
  print("done on " + dayFor(33) + " (week 5) for the day-37 slot: matched=" + map.has(37));
  check(map.has(37), "a session done the week BEFORE now fills its scheduled day");
  check(!!map.get(37) && map.get(37).id === "c1", "and it is that member's actual session that fills it");

  // ---------------- 2. it must not steal from its own week ----------------
  // The same session could satisfy the week-2 slot. Pass two runs first, so a
  // slot in the session's OWN week wins.
  COMPLETIONS = [{ id: "c2", workoutId: "hamstrings-glutes", date: dayFor(11) }]; // week 2
  map = scheduleCompletionMap(TEMPLATE, START);
  print("done in week 2: day 9 matched=" + map.has(9) + "  day 37 matched=" + map.has(37));
  check(map.has(9), "a session in its own week still fills its own week's slot first");
  check(!map.has(37), "and does NOT reach forward to a slot four weeks away");

  // ---------------- 3. one session cannot tick two days ----------------
  COMPLETIONS = [{ id: "c3", workoutId: "hamstrings-glutes", date: dayFor(33) }];
  map = scheduleCompletionMap(TEMPLATE, START);
  var ticked = [];
  map.forEach(function (v, k) { if (v.id === "c3") ticked.push(k); });
  print("one session ticked days: " + JSON.stringify(ticked));
  check(ticked.length === 1, "one session still ticks exactly one day");

  // ---------------- 4. late still does not count ----------------
  // Deliberate: it would rewrite a number the member has already read.
  COMPLETIONS = [{ id: "c4", workoutId: "upper-push", date: dayFor(40) }]; // week 6, slot was week 5
  map = scheduleCompletionMap(TEMPLATE, START);
  print("done a week LATE: matched=" + map.has(30));
  check(!map.has(30), "a session done the week AFTER still does not count - unchanged");

  // ---------------- 5. on the day is untouched ----------------
  COMPLETIONS = [{ id: "c5", workoutId: "hamstrings-glutes", date: dayFor(37) }];
  map = scheduleCompletionMap(TEMPLATE, START);
  check(!!map.get(37) && map.get(37).id === "c5", "training ON the day works exactly as before");

  // ---------------- 6. a moved session is untouched ----------------
  MOVES = [{ day: 37, date: dayFor(40) }];
  COMPLETIONS = [{ id: "c6", workoutId: "hamstrings-glutes", date: dayFor(40) }];
  map = scheduleCompletionMap(TEMPLATE, START);
  print("moved to " + dayFor(40) + " and done there: matched=" + map.has(37));
  check(!!map.get(37) && map.get(37).id === "c6", "a session moved with the app's own handle still counts");
  MOVES = [];

  // ---------------- 7. nothing reaches back before week one ----------------
  COMPLETIONS = [{ id: "c7", workoutId: "hamstrings-glutes", date: "2026-11-02" }]; // before START
  map = scheduleCompletionMap(TEMPLATE, START);
  print("done before the programme began: day 9 matched=" + map.has(9));
  check(!map.has(9), "a session from before the programme started fills nothing");
})();
