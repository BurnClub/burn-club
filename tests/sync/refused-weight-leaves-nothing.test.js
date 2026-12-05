// A weight the app says it did not save was saved anyway, on every other set
// of that exercise (tester T-92).
//
// Type 2500 into set 1 one key at a time. The app sees 2, then 25, then 250,
// then 2500. The third of those is a perfectly good weight, so it was carried
// down sets 2, 3 and 4 the way the pre-fill is meant to be. The fourth is over
// the cap, so the box went red and said "Over 2000 - not saved" - and cleaned
// up after itself and nothing else. Three sets were left holding 250, in
// ordinary black, and they were saved: to the phone, to the server as real
// lift rows, and into the exercise's weight, where 250 lb became a personal
// best against a previous 80.
//
// The member is looking at a screen that says "not saved". Three rows of it
// were.
//
// REPRODUCED ON THE LIVE SITE FIRST, signed in as a real member, on app.js
// proved byte-identical to the deployed build, typing one character per
// keystroke with a real pointer and a real keyboard:
//   boxes      2500 (red)  250  250  250
//   setWeights sets 2, 3 and 4 at 250, nothing for set 1
//   recorded   250, and newPersonalBests() offered it as a PR over 80
// And a second way in, found while reproducing it: with set 1 holding a good
// 100, typing 2500 into set 2 left 250 as the exercise's weight even though
// the carry-down had been cleaned up, because a good number on another set
// held the door open. Same PR, same lie on the screen.
// ---- Retargeted 2026-12-05 ----
// The end-of-block log screen this was written against is gone. Weight is
// logged on the REST CARD now: one box per exercise, shown after each set,
// instead of a four-box column on one screen. recordSetWeight/carryWeightDown/
// syncExerciseWeight became recordRestWeight/slotPrefill/syncLoggedExerciseWeight.
//
// Every guarantee below is the same one, asked of the new shape:
//   "sets 2-4 are left holding 250" is now "the box set 2 OPENS holding is
//   250", i.e. what slotPrefill() hands the next card. The carry is still a
//   carry; it just happens when the next card is built rather than by writing
//   into sibling boxes that are on screen at the same time.
// Two checks had no meaning left and are marked where they were dropped: the
// sibling boxes they inspected do not co-exist any more.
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
// A method on the Player object literal, turned into a plain function so it
// can be driven here.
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
// The one place a weight box's value is written and marked (T-90).
eval(liftFn("setWeightBoxValue"));
eval(liftFn("readWeightBox"));

// Globals the two lifted helpers read. Lifted rather than stubbed so the real
// gate runs: an exercise that does not track weight has no slot at all.
var EXERCISE_LIBRARY = [{ name: "Goblet Squats", trackWeight: true }];
var LAST_WEIGHTS = {};
eval(liftFn("exerciseTracksWeight"));
eval(liftFn("lastWeightFor"));

// ---------------- one real weight box ----------------
// Enough DOM for the shipped markWeightInput to run: it looks for the row the
// box sits in and hangs the warning off it.

var document = {
  createElement: function () {
    return { className: "", textContent: "", removed: false,
             remove: function () { this.removed = true; this._row.kids = this._row.kids.filter(function (k) { return k !== this; }, this); } };
  },
};

function Box(key, exName, exCue, value) {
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

// ---------------- the player, with only what these methods touch ----------------

// Four sets of one exercise - the same shape the old four-box column stood
// for, now spread over four rest cards.
var PHASE = {
  kind: "sets", blockIndex: 1,
  exerciseName: "Goblet Squats", exerciseCue: "",
  sets: [{ num: 1, reps: 10 }, { num: 2, reps: 10 },
         { num: 3, reps: 10 }, { num: 4, reps: 10 }],
};

function makePlayer() {
  var P = {
    sessionWeights: {}, setWeights: {}, roundWeights: {}, index: 2,
    persisted: 0, redraws: 0,
    persist: function () { this.persisted++; },
    // recordRestWeight redraws the rows behind the card so a ticked row shows
    // the number. No list element here; the count is enough to prove it ran.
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
  return P;
}

// The rest card for set i (0-based), built the way renderRestLog builds it:
// one box per slot, opening on slotPrefill().
function cardFor(P, i) {
  var slot = P.restLogSlotsFor(PHASE, i)[0];
  return new Box(slot.key, slot.name, slot.cue, P.slotPrefill(PHASE, slot));
}
// What set i's box WOULD open holding - the new shape of "what the boxes
// below are showing".
function opensWith(P, i) {
  return String(P.slotPrefill(PHASE, P.restLogSlotsFor(PHASE, i)[0]));
}
function opensWithAll(P, idxs) {
  return idxs.map(function (i) { return opensWith(P, i); }).join(",");
}

// The one line the shipped input listener runs - see the source check at the
// bottom, which is what holds this to the real handler.
function typeChar(P, box, ch) { box.value = box.value + ch; P.recordRestWeight(box); }
function typeInto(P, box, text) {
  for (var i = 0; i < text.length; i++) typeChar(P, box, text[i]);
}
// A thumb landing on a box and typing: tapping selects what is in it, so the
// first key REPLACES the pre-fill rather than being spliced onto it (T-60,
// T-74, T-80, T-85, and why these are text inputs).
function tapType(P, box, text) { box.value = ""; typeInto(P, box, text); }
function recorded(P) { return topWeightsFrom(P.sessionWeights, P.setWeights, P.roundWeights); }

// ---------------- the finding ----------------

var P = makePlayer();
var box1 = cardFor(P, 0);
typeInto(P, box1, "2500");

check(box1.isBad() && String(box1.warning()).indexOf("not saved") !== -1,
  "set 1 is refused and says so");
check(opensWithAll(P, [1, 2, 3]) === ",,",
  "and the cards for sets 2, 3 and 4 open empty, not holding 250 (got "
  + JSON.stringify(opensWithAll(P, [1, 2, 3])) + ")");
check(Object.keys(P.setWeights).length === 0,
  "nothing is stored for any set of that exercise (got " + JSON.stringify(P.setWeights) + ")");
check(P.sessionWeights["Goblet Squats"] === undefined,
  "and the exercise carries no weight at all (got " + P.sessionWeights["Goblet Squats"] + ")");
check(recorded(P)["Goblet Squats"] === undefined,
  "so there is nothing to record, and no 250 lb personal best");
// DROPPED with the column: "the rows below carry no warning of their own" and
// "they are not left marked red". Those boxes were siblings on one screen and
// could inherit a mark from the refusal above them. Sets 2-4 are now separate
// cards built fresh from slotPrefill(), so there is no sibling to mark - the
// empty pre-fill checked above IS the whole of what is left of that risk.

// ---------------- the keystroke before it was still good ----------------
// The carry-forward is not being thrown away: what it does for a number the
// app accepts has to keep working, or the fix is just a deletion.

P = makePlayer();
box1 = cardFor(P, 0);
typeInto(P, box1, "250");
check(opensWithAll(P, [1, 2, 3]) === "250,250,250",
  "typing 250 carries to the rest of the column, which is what the carry is for");
check(P.setWeights["1|Goblet Squats|Set 1"] === 250, "and set 1 is stored");
check(P.sessionWeights["Goblet Squats"] === 250, "and the exercise is at 250");
// Now the one more key that made the tester's number. The carry has to go
// back, not stay where the good keystroke left it.
typeChar(P, box1, "0");
check(opensWithAll(P, [1, 2, 3]) === ",,",
  "one more key takes the carry back out again (got "
  + JSON.stringify(opensWithAll(P, [1, 2, 3])) + ")");
check(P.sessionWeights["Goblet Squats"] === undefined,
  "and takes the exercise's weight with it");

// ---------------- the second way in, found while reproducing ----------------
// A good number on set 1 used to hold the door open: the old code only cleared
// the exercise when EVERY set had gone empty.

P = makePlayer();
typeInto(P, cardFor(P, 0), "100");
typeInto(P, cardFor(P, 1), "2500");
check(P.setWeights["1|Goblet Squats|Set 1"] === 100, "set 1 keeps the 100 the member did type");
check(P.setWeights["1|Goblet Squats|Set 2"] === undefined, "set 2 stores nothing");
// Updated for tester T-94: the sets below do not empty, they fall back to the
// nearest weight standing above them, which is set 1's 100. What T-92 was
// about is that they must not keep 250 - the half-typed number from the
// keystroke before - and they do not.
check(opensWith(P, 2) === "100" && opensWith(P, 3) === "100",
  "the cards below open on set 1's 100 (got " + opensWithAll(P, [2, 3]) + ")");
check(opensWithAll(P, [1, 2, 3]).indexOf("250") === -1,
  "and the 250 of the keystroke before is nowhere, which is the finding");
check(P.sessionWeights["Goblet Squats"] === 100,
  "the exercise is at 100, the number on the screen (got " + P.sessionWeights["Goblet Squats"] + ")");
check(recorded(P)["Goblet Squats"] === 100,
  "so 100 is what gets recorded, not 250 (got " + recorded(P)["Goblet Squats"] + ")");
check(recorded(P)["Goblet Squats"] !== 250,
  "the half-typed number is nowhere in the record");

// ---------------- a set the member set themselves is theirs ----------------

P = makePlayer();
tapType(P, cardFor(P, 0), "100");
tapType(P, cardFor(P, 2), "200");
check(P.setWeights["1|Goblet Squats|Set 3"] === 200, "set 3 typed by hand is stored");
check(opensWith(P, 3) === "200",
  "and set 4 opens on it, not on set 1's 100 (got " + opensWith(P, 3) + ")");
check(P.setWeights["1|Goblet Squats|Set 1"] === 100,
  "while set 1, which is above it, is untouched");

// ---------------- held to the real handler ----------------
// Everything above drives recordRestWeight directly, so it is only worth
// something if that is what the screen actually calls on a keystroke.

var listener = CODE.slice(CODE.indexOf('on("rest-overlay-log-list", "input"'));
listener = listener.slice(0, listener.indexOf("\n  on("));
check(listener.indexOf("Player.recordRestWeight(") !== -1,
  "a keystroke in a rest-card weight box runs recordRestWeight, which is what is driven above");

var writer = braceMatch(CODE, CODE.indexOf("\n  recordRestWeight(input) {") + 1);
check(writer.indexOf("this.syncLoggedExerciseWeight(") !== -1,
  "and that updates the exercise's weight from the column, not from the keystroke");

print("");
print(pass + " passed, " + fail + " failed");
