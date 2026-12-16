// "+ Log Activity" put a mouse click in the date field (tester T-119, run 22,
// confirmed live on a real account).
//
//   on("cardio-log-btn", "click", openCardioLogModal);
//
// addEventListener calls its handler with the Event. openCardioLogModal's
// first parameter is `dateStr`, the day the activity happened on, so the
// member's click arrived as the date. `cardioLogDate = dateStr || null` let it
// through, because every object is truthy. saveCardioLogForm passed it to
// logCardioActivity, `date: date || dateKey(new Date())` let it through for
// the same reason, and a PointerEvent was written into the row's date.
//
// HOW BAD. Worse than a wrong date. The row syncs to completions.performed_on,
// Postgres refuses it, and the push fails - so the member sees a raw database
// error EVERY TIME THEY OPEN THE APP, the activity shows a blank date in the
// Cardio Log, and nothing logged this way can be deleted from the app at all
// (T-121). One tap, and the account is stuck like that for good.
//
// The other two callers always passed a real string, which is why the Calendar
// route never showed it: 10603 and 11848 both read a data attribute.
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
// Matches the parens BEFORE the body brace, so a destructured parameter list
// does not end the slice at its own opening brace.
function liftFunction(name) {
  var at = APP.indexOf("\nfunction " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  var depth = 0, close = -1;
  for (var i = APP.indexOf("(", at); i < APP.length; i++) {
    if (APP[i] === "(") depth++;
    else if (APP[i] === ")") { depth--; if (depth === 0) { close = i; break; } }
  }
  if (close < 0) throw new Error(name + "() has an unbalanced parameter list");
  // Brace-match the BODY, but slice from the function keyword, so what comes
  // back is a declaration and not a loose block.
  var d = 0;
  for (var j = APP.indexOf("{", close); j < APP.length; j++) {
    if (APP[j] === "{") d++;
    else if (APP[j] === "}") { d--; if (d === 0) return APP.slice(at + 1, j + 1); }
  }
  throw new Error("unbalanced braces in " + name + "()");
}

// ---------------- what a click actually is ----------------
// Not a string, and truthy. That is the whole bug in one object.
function fakeClickEvent() {
  return { type: "click", isTrusted: true, clientX: 180, clientY: 410, target: {} };
}
check(!!fakeClickEvent(), "a click event is truthy, which is why `|| null` could not stop it");
check(typeof fakeClickEvent() !== "string", "and it is not a string, which is what a date has to be");

// ---------------- the door: openCardioLogModal ----------------
var cardioLogDate = null;
var cardioSelectedActivity = null;
// Shaped like data.js, NOT like what the code wished for. The first version of
// this stub gave each type a `unit` field, which the real settings have never
// had - so the test was green while every logged activity was titled
// "Walk - 5 undefined". A stub that invents a field cannot fail on its absence.
var CARDIO_ACTIVITY_TYPES = [
  { id: "Walk", unitLabel: "Distance (mi)", step: "0.1" },
  { id: "Run", unitLabel: "Distance (mi)", step: "0.1" },
  { id: "Stair Stepper", unitLabel: "Flights Climbed", step: "1" },
];
var OVERLAY = null;
function renderCardioActivityPicker() {}
function updateCardioActivityPicker() {}
function showOverlay(id) { OVERLAY = id; }
var ELEMENTS = {};
var document = {
  getElementById: function (id) {
    if (!ELEMENTS[id]) ELEMENTS[id] = { value: "", style: {}, classList: { remove: function () {}, add: function () {} } };
    return ELEMENTS[id];
  },
};
eval(liftFunction("openCardioLogModal"));

openCardioLogModal(fakeClickEvent());
check(cardioLogDate === null,
  "a click handed to openCardioLogModal leaves the date unset, so the log "
  + "falls back to today instead of carrying an Event into the row");

openCardioLogModal("2026-12-11");
check(cardioLogDate === "2026-12-11",
  "and a real date string still goes through - the Calendar route passes one "
  + "and must keep working");

openCardioLogModal();
check(cardioLogDate === null, "no argument at all still means today");

openCardioLogModal("");
check(cardioLogDate === null, "and an empty string is not a date either");

// ---------------- the writer: logCardioActivity ----------------
// The last line of defence, and the one that matters most: this is the
// function that puts the value into the row the member is stuck with.
var COMPLETIONS = [];
var COMPLETIONS_TOUCHED = new Set();
var SAVED = 0;
function saveCompletions() { SAVED++; }
function estimateCalories() { return 100; }
function estimateHeartRate() { return 120; }
function dateKey(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0")
    + "-" + String(d.getDate()).padStart(2, "0");
}
var TODAY = dateKey(new Date());
eval(liftFunction("cardioUnit"));
eval(liftFunction("logCardioActivity"));

var fromClick = logCardioActivity({ activityType: "Walk", distanceValue: 2, minutes: 30, source: "manual", date: fakeClickEvent() });
check(fromClick.date === TODAY,
  "logCardioActivity given a click writes TODAY, not the event - a row whose "
  + "performed_on Postgres refuses cannot be deleted from the app, so it "
  + "breaks every future sync for the life of the account");
check(typeof fromClick.date === "string",
  "and what lands in the row is always a string");

// ---------------- the unit the settings never carried ----------------
check(cardioUnit({ unitLabel: "Distance (mi)" }) === "mi",
  "the unit comes out of the parenthetical, which is the convention the admin "
  + "field's own placeholder teaches");
check(cardioUnit({ unitLabel: "Flights Climbed" }) === "",
  "a label with no parenthetical yields no unit rather than a guess");
check(cardioUnit({}) === "" && cardioUnit(undefined) === "",
  "and a type with no label at all does not throw");

var titled = logCardioActivity({ activityType: "Walk", distanceValue: 5, minutes: 30, source: "manual" });
check(titled.title === "Walk — 5 mi",
  "a logged walk is titled with its unit - this is the string the member and "
  + "the coach both read back, on the device and on the server");
check(!/undefined/.test(titled.title), "and never the word undefined");
check(titled.distanceUnit === "mi", "and the row carries the unit too");

var noUnit = logCardioActivity({ activityType: "Stair Stepper", distanceValue: 12, minutes: 15, source: "manual" });
check(noUnit.title === "Stair Stepper — 12",
  "a type measured in something with no short unit reads cleanly instead of "
  + "trailing a guess");
check(noUnit.distanceUnit === null, "and stores null rather than undefined");

var noDistance = logCardioActivity({ activityType: "Walk", minutes: 20, source: "manual" });
check(noDistance.title === "Walk", "and an activity with no distance is just its name");

var fromCalendar = logCardioActivity({ activityType: "Run", distanceValue: 5, minutes: 28, source: "manual", date: "2026-12-11" });
check(fromCalendar.date === "2026-12-11",
  "a scheduled session still lands on the day it was planned for");

var fromWearable = logCardioActivity({ activityType: "Walk", distanceValue: 1.5, minutes: 20, source: "wearable" });
check(fromWearable.date === TODAY, "and the wearable sync, which passes no date, still gets today");

// ---------------- the class, not the instance ----------------
// This is the check that would have caught T-119, and the only one here that
// can catch the NEXT one. addEventListener always passes the Event, so a bare
// named handler that declares a parameter is receiving it whether it wants it
// or not. Every such handler is either a bug or a lie about its own signature.
var regs = [];
var re = /\bon\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*([A-Za-z_$][\w$]*)\s*[,)]/g;
var m;
while ((m = re.exec(APP)) !== null) regs.push({ id: m[1], evt: m[2], fn: m[3] });
check(regs.length > 30,
  "found " + regs.length + " handlers wired to a bare named function (sanity: "
  + "if this collapses the sweep below is checking nothing)");

var takesArgs = [];
regs.forEach(function (r) {
  var at = APP.indexOf("\nfunction " + r.fn + "(");
  if (at < 0) return;
  var params = APP.slice(APP.indexOf("(", at) + 1, APP.indexOf(")", at)).trim();
  if (params) takesArgs.push(r.id + " (" + r.evt + ") -> " + r.fn + "(" + params + ")");
});
if (takesArgs.length) print("        " + takesArgs.join("\n        "));
check(takesArgs.length === 0,
  "no click handler is wired bare to a function that declares a parameter - "
  + "wrap it in an arrow, or the member's Event becomes that argument");

print(pass + " passed   " + fail + " failed");
if (fail) throw new Error(fail + " failed");
