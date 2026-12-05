// Fixing one set emptied every set below it (tester T-94).
//
// The member types 50 into set 1. The app fills sets 2, 3 and 4 with 50 - that
// is the whole point of the carry-down, and four boxes reading 50 is what the
// member is now looking at. They tap set 2 to adjust it and press backspace
// once. Sets 2, 3 AND 4 go blank, with nothing said. If they do not notice,
// "Save and continue" takes them on and the workout is logged with ONE set for
// that exercise instead of four.
//
// This was the cost of how T-92 was fixed: the carry-down became one walk used
// in both directions, so a box holding nothing storable carried emptiness down
// the untouched sets below it. That is exactly right when there is nothing
// above - typing 2500 into set 1 must not leave the 250 of the keystroke
// before standing on three sets - and wrong when there is: sets 3 and 4 were
// mirroring set 1's 50, and set 1 still said 50.
//
// REPRODUCED ON THE LIVE SITE as a real member before any of this was written,
// twice, on two different workouts and exercises, one of them after a full page
// reload; and followed to the server, where the finished workout has one
// `lifts` row for an exercise whose four boxes had read 100 a moment earlier.
//
// The rule now: an untouched set shows the NEAREST WEIGHT THE APP WOULD STORE
// at or above it. Nothing a box says about itself can empty a row that has a
// good number above it; with nothing above it the row still empties, which is
// T-92.
// ---- Retargeted 2026-12-05 ----
// The four-box column is gone; weight is logged on the rest card, one card per
// set. So the tester's exact gesture - backspace set 2 and watch sets 3 and 4
// go blank - cannot happen in that form: sets 3 and 4 have no boxes on screen
// while set 2 is being edited.
//
// What survives, and is what T-94 was actually about, is the RULE: an untouched
// set shows the nearest weight the app would store at or above it. Here that is
// "the card set 3 opens on", via slotPrefill(). Emptying set 2 must leave set 3
// opening on set 1's 50, not on nothing.
//
// The carry still WRITES, which is why the stored checks survive:
// renderRestLog() seeds a pre-filled box into setWeights when the card opens,
// so four sets at one weight are three confirmations rather than one logged
// set. That seeding loop is the real one here - see openCard().
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");
var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces from " + from);
}
function liftFn(name) {
  var at = APP.indexOf("function " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at);
}
function liftMethod(sig) {
  var at = APP.indexOf("\n  " + sig + " {");
  if (at < 0) throw new Error(sig + " is gone from the player");
  var src = braceMatch(APP, at + 1);
  return "function " + src.slice(src.indexOf("("));
}

eval(APP.match(/const MAX_LOGGED_WEIGHT = [0-9.]+;/)[0].replace("const", "var"));
eval(liftFn("normaliseDecimalComma"));
eval(liftFn("parseLoggedWeight"));
eval(liftFn("topWeightsFrom"));
eval(liftFn("markWeightInput"));
eval(liftFn("setWeightBoxValue"));
eval(liftFn("readWeightBox"));

// Lifted, not stubbed: the real gate on whether a slot exists at all.
var EXERCISE_LIBRARY = [
  { name: "DB Chest Fly", trackWeight: true },
  { name: "Alternating Neutral DB Chest Press", trackWeight: true },
  { name: "Goblet Squats", trackWeight: true },
  { name: "DB RDL", trackWeight: true },
  { name: "Back Squat", trackWeight: true },
  { name: "Bent Over Row", trackWeight: true },
];
var LAST_WEIGHTS = {};
eval(liftFn("exerciseTracksWeight"));
eval(liftFn("lastWeightFor"));

// Labels the card's template calls while building HTML that is then thrown
// away. Presentation only - no guarantee below runs through them.
function esc(s) { return String(s); }
function exerciseDisplayName(o) { return o.name; }
function repsLabel(n) { return n + " reps"; }
function holdLabel(n) { return n + "s hold"; }
var toasts = [];
function showToast(m) { toasts.push(m); }

// ---------------- the rest card's list, as a DOM ----------------

function Box(key, exName, exCue, value) {
  this.className = "weight-log-input";
  this.dataset = { key: key, exName: exName, exCue: exCue || "" };
  this.value = value == null ? "" : String(value);
  this._classes = {};
  this._row = { kids: [] };
  var row = this._row;
  this.classList = {
    add: function (c) { row.owner._classes[c] = true; },
    remove: function (c) { delete row.owner._classes[c]; },
    contains: function (c) { return !!row.owner._classes[c]; },
  };
  row.owner = this;
  row.querySelector = function (sel) {
    return row.kids.filter(function (k) { return "." + k.className === sel; })[0] || null;
  };
  row.appendChild = function (el) { el._row = row; row.kids.push(el); };
}
Box.prototype.closest = function () { return this._row; };
Box.prototype.isBad = function () { return !!this._classes["is-bad"]; };
Box.prototype.warning = function () {
  var w = this._row.kids.filter(function (k) { return k.className === "weight-log-warn" && !k.removed; })[0];
  return w ? w.textContent : null;
};

var LIST = {
  boxes: [],
  innerHTML: "",
  querySelectorAll: function (sel) {
    if (sel === ".weight-log-input") return LIST.boxes;
    if (sel === ".weight-log-input.is-bad") {
      return LIST.boxes.filter(function (b) { return b.isBad(); });
    }
    return [];
  },
};
var SCREEN = {
  "rest-overlay-log": { style: {} },
  "rest-overlay-log-head": { textContent: "" },
  "rest-overlay-log-list": LIST,
};
var document = {
  getElementById: function (id) { return SCREEN[id] || null; },
  createElement: function () {
    return { className: "", textContent: "", removed: false,
             remove: function () { this.removed = true; this._row.kids = this._row.kids.filter(function (k) { return k !== this; }, this); } };
  },
};

// ---------------- the player ----------------

var PHASE = null;
function setsPhase(name) {
  return { kind: "sets", blockIndex: 1, exerciseName: name, exerciseCue: "",
           sets: [{ num: 1, reps: 10 }, { num: 2, reps: 10 },
                  { num: 3, reps: 10 }, { num: 4, reps: 10 }] };
}
function makePlayer(phase) {
  PHASE = phase || setsPhase("DB Chest Fly");
  LIST.boxes = [];
  toasts.length = 0;
  var P = {
    sessionWeights: {}, setWeights: {}, roundWeights: {}, index: 2,
    persisted: 0, redraws: 0,
    persist: function () { this.persisted++; },
    renderSetRows: function () { this.redraws++; },
    currentPhase: function () { return PHASE; },
  };
  eval("P.weightSlotFor = " + liftMethod("weightSlotFor(name)"));
  eval("P.noteWeight = " + liftMethod("noteWeight(name, raw)"));
  eval("P.setLogSlot = " + liftMethod("setLogSlot(phase, setIndex)"));
  eval("P.allSlotsForExercise = " + liftMethod("allSlotsForExercise(phase, name, cue)"));
  eval("P.restLogSlotsFor = " + liftMethod("restLogSlotsFor(phase, ref)"));
  eval("P.slotPrefill = " + liftMethod("slotPrefill(phase, slot)"));
  eval("P.syncLoggedExerciseWeight = " + liftMethod("syncLoggedExerciseWeight(name, cue)"));
  eval("P.recordRestWeight = " + liftMethod("recordRestWeight(input)"));
  eval("P.renderRestLog = " + liftMethod("renderRestLog(phase, ref, setNum)"));
  eval("P.warnRefusedWeights = " + liftMethod("warnRefusedWeights()"));
  return P;
}

// Opening the rest card after set `ref`. The boxes are built the way the
// card's own template builds them - one per slot, opening on the real
// slotPrefill() - and then the REAL renderRestLog() runs over them, which is
// what seeds an untouched pre-fill into setWeights.
function openCard(P, ref) {
  var slots = P.restLogSlotsFor(PHASE, ref);
  LIST.boxes = slots.map(function (s) {
    return new Box(s.key, s.name, s.cue, P.slotPrefill(PHASE, s));
  });
  P.renderRestLog(PHASE, ref, ref + 1);
  return LIST.boxes;
}
function values() { return LIST.boxes.map(function (b) { return b.value; }); }
function typeChar(P, box, ch) { box.value = box.value + ch; P.recordRestWeight(box); }
function typeInto(P, box, text) {
  for (var i = 0; i < text.length; i++) typeChar(P, box, text[i]);
}
// Tapping a box selects what is in it (T-60), so the first key REPLACES it.
function tapType(P, box, text) { box.value = ""; typeInto(P, box, text); }
// Backspace with the tap's selection still live: one key clears the box. This
// is the tester's gesture.
function clearBox(P, box) { box.value = ""; P.recordRestWeight(box); }
function backspace(P, box) { box.value = box.value.slice(0, -1); P.recordRestWeight(box); }
function recorded(P) { return topWeightsFrom(P.sessionWeights, P.setWeights, P.roundWeights); }
function key(name, n) { return "1|" + name + "|Set " + n; }

// ---------------- the finding, the tester's own gesture ----------------

var P = makePlayer();
typeInto(P, openCard(P, 0)[0], "50");
check(P.setWeights[key("DB Chest Fly", 1)] === 50, "typing 50 into set 1 stores it");
check(openCard(P, 1)[0].value === "50", "set 2's card opens holding 50 - the carry");
check(P.setWeights[key("DB Chest Fly", 2)] === 50,
  "and an untouched pre-fill counts as logged, not as a set the member skipped");

clearBox(P, LIST.boxes[0]);
check(LIST.boxes[0].value === "", "tapping set 2 and pressing backspace once empties set 2");
check(P.setWeights[key("DB Chest Fly", 2)] === undefined, "set 2 stores nothing");
check(P.setWeights[key("DB Chest Fly", 1)] === 50, "and set 1 is untouched above it");
check(openCard(P, 2)[0].value === "50",
  "set 3 still opens on set 1's 50 - it does not go blank, which is the finding (got "
  + LIST.boxes[0].value + ")");
check(P.setWeights[key("DB Chest Fly", 3)] === 50, "and is stored again by opening");
check(recorded(P)["DB Chest Fly"] === 50, "and the exercise still carries the 50 on the screen");

// Mid-edit, 5 is still a weight, so the set below mirrors it - the carry doing
// its job. They only fall back when the box stops holding a weight at all.
P = makePlayer();
typeInto(P, openCard(P, 0)[0], "50");
var b2 = openCard(P, 1)[0];
backspace(P, b2);
check(b2.value === "5" && P.setWeights[key("DB Chest Fly", 2)] === 5,
  "backspacing to 5 leaves 5, which is a weight");
check(openCard(P, 2)[0].value === "5", "so set 3 mirrors the 5 (got " + LIST.boxes[0].value + ")");

// ---------------- the refused half of the same finding ----------------

P = makePlayer(setsPhase("Alternating Neutral DB Chest Press"));
typeInto(P, openCard(P, 0)[0], "100");
var bad = openCard(P, 1)[0];
tapType(P, bad, "2500");
check(bad.isBad() && String(bad.warning()).indexOf("not saved") !== -1,
  "set 2 is refused and says so");
check(P.setWeights[key("Alternating Neutral DB Chest Press", 2)] === undefined,
  "set 2 stores nothing");
check(openCard(P, 2)[0].value === "100",
  "set 3 falls back to the row above it, not to empty (got " + LIST.boxes[0].value + ")");
check(values().indexOf("250") === -1,
  "and never to the 250 of the keystroke before");
check(recorded(P)["Alternating Neutral DB Chest Press"] === 100,
  "the exercise carries the 100 the member can see");

// ---------------- T-92 still fixed: nothing above means nothing below ----------------

P = makePlayer(setsPhase("Goblet Squats"));
typeInto(P, openCard(P, 0)[0], "2500");
check(Object.keys(P.setWeights).length === 0, "nothing is stored for the exercise at all");
check(openCard(P, 1)[0].value === "", "and set 2 opens empty, not on the half-typed 250");
check(recorded(P)["Goblet Squats"] === undefined, "so there is no 250 lb personal best");

// Emptying set 1 by hand does the same, and should: the carry came from it.
P = makePlayer(setsPhase("Goblet Squats"));
var b1 = openCard(P, 0)[0];
typeInto(P, b1, "50");
clearBox(P, b1);
check(Object.keys(P.setWeights).length === 0, "clearing set 1 leaves nothing stored");
check(openCard(P, 1)[0].value === "", "and the set below it opens empty");

// ---------------- a row above the one being typed in is read, never written ----------------

LAST_WEIGHTS = { "DB RDL": { weight: 60 } };
P = makePlayer(setsPhase("DB RDL"));
check(openCard(P, 0)[0].value === "60", "set 1 opens on what the member lifted last time");
var s2 = openCard(P, 1)[0];
tapType(P, s2, "50");
check(P.setWeights[key("DB RDL", 1)] === 60, "set 1's pre-filled 60 is still stored");
check(openCard(P, 2)[0].value === "50",
  "and the set below set 2 takes the 50, the nearest weight above it");
LAST_WEIGHTS = {};

// ---------------- a set already stored is the member's, not a mirror ----------------

P = makePlayer(setsPhase("Back Squat"));
P.setWeights[key("Back Squat", 1)] = 42;
P.setWeights[key("Back Squat", 2)] = 50;
P.setWeights[key("Back Squat", 3)] = 60;
check(openCard(P, 1)[0].value === "50", "set 2 opens on its own stored 50, not on set 1's 42");
check(openCard(P, 2)[0].value === "60", "and set 3 on its own 60");
check(P.setWeights[key("Back Squat", 2)] === 50 && P.setWeights[key("Back Squat", 3)] === 60,
  "and opening them changes neither");
check(openCard(P, 3)[0].value === "60", "set 4, which has none of its own, takes set 3's 60");

// ---------------- the exercise next to it is not collateral ----------------

var SUPER = {
  kind: "superset", blockIndex: 1, rounds: 3,
  exercises: [{ name: "Goblet Squats", reps: 10 }, { name: "Bent Over Row", reps: 10 }],
};
P = makePlayer(SUPER);
var pair = openCard(P, 1);
check(pair.length === 2, "both exercises of the superset get a box");
tapType(P, pair[0], "95");
check(P.setWeights["1|Goblet Squats|Set 1"] === 95, "typing into the first stores it");
check(P.setWeights["1|Bent Over Row|Set 1"] === undefined,
  "and leaves the exercise beside it alone (got "
  + P.setWeights["1|Bent Over Row|Set 1"] + ")");
tapType(P, pair[1], "60");
check(recorded(P)["Goblet Squats"] === 95 && recorded(P)["Bent Over Row"] === 60,
  "each exercise carries its own number");

// ---------------- said on the way out, never in the way of it ----------------

P = makePlayer();
typeInto(P, openCard(P, 0)[0], "50");
P.warnRefusedWeights();
check(toasts.length === 0, "a card with nothing refused says nothing on the way out");

P = makePlayer();
tapType(P, openCard(P, 1)[0], "2500");
P.warnRefusedWeights();
check(toasts.length === 1, "a refused box is named when the member leaves the card");
check(String(toasts[0]).indexOf("Set 2") !== -1,
  "by the set it was (got " + toasts[0] + ")");

// Driven directly above, so the ordering that makes it a warning rather than a
// wall is asserted on the real source: said BEFORE the card is dismissed and
// before the workout moves on.
var fin = braceMatch(CODE, CODE.indexOf("\n  finishRest() {") + 1);
check(fin.indexOf("this.warnRefusedWeights()") !== -1,
  "finishRest warns on the way out");
check(fin.indexOf("this.warnRefusedWeights()") < fin.indexOf("this.dismissRestOverlay()"),
  "before the card is dismissed");

print("");
print(pass + " passed, " + fail + " failed");
