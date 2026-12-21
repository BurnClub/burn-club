// THE OVERVIEW OPENED SCROLLED PAST THE BLOCK YOU ARE ON (tester T-139).
//
// Tap "Block 2 of 4" mid-workout and the sheet opens at the top of the list,
// which is where the blocks you have already FINISHED are. The one you are
// actually on is below the fold:
//
//   320x568   the current block starts 65px below the card's bottom edge
//   375x812   17px below it — clipped, not absent, which is worse: it looks
//             like the whole list, so there is no reason to scroll
//
// It is not a T-129 regression. The timer-screen pill opens the same sheet
// through the same function, and did before the transition pill was wired up.
//
// The sheet exists to show "the shape of what is left" — its own comment says
// so. Opening it on what is already done is the opposite. So the block the
// member is on is brought to the top of the list, with a sliver of the one
// before it still showing so the sheet reads as scrollable (the T-89 lesson:
// content clipped with nothing on screen saying it is there reads as broken).
//
// Nothing moves when the current block is already fully on screen — block 1
// always is, and scrolling then would hide the title for no gain.
//
// Lifts the REAL openWorkoutOverview out of app.js and runs it against a small
// layout model, so the arithmetic is checked rather than described. The model
// reproduces the two things that make this bug subtle:
//   - a hidden card IGNORES a scrollTop write and is reset to 0 when shown,
//     so a fix written before showOverlay() does nothing (T-89, measured live)
//   - getBoundingClientRect answers relative to the CARD, after scrolling
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var src = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/app.js");
function lift(name) {
  var at = src.indexOf("function " + name + "(");
  if (at < 0) { print("  FAIL  " + name + " is gone from app.js"); quit(1); }
  var i = src.indexOf("{", at), depth = 0;
  for (var j = i; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}") { depth--; if (!depth) return src.slice(at, j + 1); }
  }
  print("  FAIL  unbalanced braces in " + name); quit(1);
}

// --- the layout model -------------------------------------------------
var PAD = 16, HEAD = 60, GAP = 16;   // card padding, the title row, list gap
var WORLD = null;

function Block(h, state) {
  this.h = h;
  this.state = state;
  this.className = "overview-block " + state;
}
Block.prototype.getBoundingClientRect = function () {
  var top = WORLD.topOf(this) - WORLD.card.scrollTop;
  return { top: top, bottom: top + this.h, height: this.h };
};

function makeWorld(opts) {
  var w = {
    cardH: opts.cardH,
    blocks: opts.heights.map(function (h, i) {
      return new Block(h, i < opts.current ? "is-done" : i === opts.current ? "is-current" : "");
    }),
    shown: false,
    order: [],              // what happened, in order
    writesWhileHidden: 0,
  };
  w.topOf = function (b) {
    var y = PAD + HEAD;
    for (var i = 0; i < w.blocks.length; i++) {
      if (w.blocks[i] === b) return y;
      y += w.blocks[i].h + GAP;
    }
    return y;
  };
  w.contentH = PAD + HEAD + w.blocks.reduce(function (a, b) { return a + b.h + GAP; }, 0) + PAD;
  w.maxScroll = Math.max(0, w.contentH - w.cardH);

  var scroll = 0;
  w.card = {
    _className: "overview-card",
    getBoundingClientRect: function () { return { top: 0, bottom: w.cardH, height: w.cardH }; },
    querySelector: function (sel) {
      if (sel.indexOf("is-current") === -1) return null;
      return w.blocks.filter(function (b) { return b.state === "is-current"; })[0] || null;
    },
    querySelectorAll: function () { return []; },
  };
  Object.defineProperty(w.card, "scrollTop", {
    get: function () { return w.shown ? scroll : 0; },
    set: function (v) {
      // A card that is display:none has no scroll box. The write is dropped and
      // the browser puts its own remembered offset back when it is shown — the
      // trap that made T-89's one-line fix a no-op for months.
      if (!w.shown) { w.writesWhileHidden++; return; }
      scroll = Math.max(0, Math.min(w.maxScroll, v));
      w.order.push("scroll:" + Math.round(scroll));
    },
  });
  return w;
}

// --- the stubs openWorkoutOverview reaches for ------------------------
var LIST = { innerHTML: "", scrollTop: 0, querySelectorAll: function () { return []; } };
var TITLE = { textContent: "" };
var document = {
  getElementById: function (id) {
    if (id === "overview-title") return TITLE;
    if (id === "overview-list") return LIST;
    if (id === "overview-overlay") return OVERLAY;
    return null;
  },
  querySelector: function (sel) {
    // The real selector is "#overview-overlay .overview-card".
    return sel.indexOf("overview-card") > -1 ? WORLD.card : null;
  },
};
var OVERLAY = {
  classList: { add: function () { WORLD.shown = true; WORLD.order.push("shown"); },
               remove: function () { WORLD.shown = false; } },
  querySelectorAll: function () { return [WORLD.card]; },
  scrollTop: 0,
};
function esc(s) { return String(s); }
function blockExerciseNames() { return ["A", "B"]; }
function blockHeading() { return { type: "Straight Sets" }; }
function blockSummaryLine() { return "3 x 10"; }
function showOverlay(id) {
  // The real one, in order: make it visible, THEN reset the scroll.
  var el = document.getElementById(id);
  el.classList.add("visible");
  WORLD.order.push("reset");
  WORLD.card.scrollTop = 0;
  return el;
}
var Player = { circuit: null, currentPhase: function () { return { blockIndex: 0 }; } };

eval(lift("openWorkoutOverview"));
// Present from the fix onward; absent before it, which is what makes the
// checks below fail on the old code rather than quietly pass.
var hasHelper = src.indexOf("function scrollOverviewToCurrent(") > -1;
if (hasHelper) {
  // The REAL peek, lifted rather than copied. A stand-in here would absorb a
  // change to it silently, which is how transition-thumbnails.test.js came to
  // be checking a comment instead of the code (T-132).
  var peek = /const OVERVIEW_PEEK = (\d+);/.exec(src);
  if (!peek) { print("  FAIL  OVERVIEW_PEEK is gone from app.js — update this test"); quit(1); }
  eval("var OVERVIEW_PEEK = " + peek[1] + ";");
  eval(lift("scrollOverviewToCurrent"));
}

function open(opts) {
  WORLD = makeWorld(opts);
  Player.circuit = { title: "Test Workout", blocks: opts.heights.map(function () { return {}; }) };
  Player.currentPhase = function () { return { blockIndex: opts.current }; };
  openWorkoutOverview();
  return WORLD;
}
function currentBox(w) { return w.blocks[w.blocks.indexOf(w.card.querySelector(".is-current"))].getBoundingClientRect(); }
function fullyVisible(w) {
  var b = currentBox(w);
  return b.top >= 0 && b.bottom <= w.cardH;
}

// ---------------- the bug, at both sizes the tester measured ----------

// The heights here are CHOSEN to reproduce the clip run 24 measured, not
// claimed to be the live layout — the point is the arithmetic, and a fixture
// that does not clip would check nothing. (It did not, first time round: four
// 150px blocks fit inside a 466 card, so the very first check passed on the
// unfixed code.)
//
// 320x568: card is 82vh = 466, head+padding 76. Blocks are TALLER at 320
// because the exercise names wrap, which is why the clip shrinks faster than
// the card grows between the two sizes. Four 220s puts block 2 at 312 and its
// bottom at 532 — 66px past the card's edge, against the 65 measured.
var small = open({ cardH: 466, heights: [220, 220, 220, 220], current: 1 });
check(fullyVisible(small),
  "at 320x568 the block the member is on is fully on screen when the sheet "
  + "opens — it used to start 65px below the card's bottom edge");
check(small.card.scrollTop > 0,
  "and the sheet opened scrolled, rather than at the top of a list of work "
  + "that is already finished");

// 375x812: card is 666, names wrap less so the blocks are shorter. Block 3
// ends at 684 — 18px past, against the 17 measured.
var big = open({ cardH: 666, heights: [192, 192, 192, 192], current: 2 });
check(fullyVisible(big),
  "and at 375x812 too, where it was clipped by 17px — the worse case, because "
  + "a sheet that looks whole gives nobody a reason to scroll");

// ---------------- where it lands ----------------

var seen = open({ cardH: 466, heights: [220, 220, 220, 220], current: 2 });
var box = currentBox(seen);
var prev = seen.blocks[1].getBoundingClientRect();
check(box.top > 0 && box.top < 40,
  "the current block sits at the TOP of the list, so everything still to come "
  + "is below it — the sheet is for the shape of what is LEFT");
// Pinned as a BAND, because "a sliver shows" on its own is true of the
// unfixed code too — there the whole of block 2 is showing, since nothing
// scrolled. A band fails both ways that matter: too far down (the old
// behaviour, 548) and flush against the edge (a top-align written with no
// peek, 0), which is the obvious first version of this fix.
check(box.top >= 16 && box.top < 40 && prev.bottom > 0 && prev.bottom <= box.top,
  "with a sliver of the block before it still showing above, so the sheet "
  + "reads as scrollable instead of looking like it starts here (the T-89 "
  + "lesson: content clipped with nothing saying so reads as broken)");

// ---------------- what must not move ----------------

var first = open({ cardH: 466, heights: [220, 220, 220, 220], current: 0 });
check(first.card.scrollTop === 0,
  "BLOCK 1 DOES NOT SCROLL. It is already on screen, and scrolling would push "
  + "the workout's title off the top for nothing");

var roomy = open({ cardH: 900, heights: [100, 100, 100], current: 1 });
check(roomy.card.scrollTop === 0,
  "and neither does a short workout that fits on a big screen — the whole "
  + "list is visible, so there is nothing to bring into view");

var last = open({ cardH: 466, heights: [220, 220, 220, 220], current: 3 });
check(last.card.scrollTop === last.maxScroll,
  "the last block scrolls as far as the sheet goes and no further");
check(currentBox(last).bottom <= last.cardH + 1,
  "and is on screen when it gets there");

// A block with more moves than the card is tall cannot be shown whole. Its
// START is the useful end: the first exercise, not the last.
var tall = open({ cardH: 400, heights: [150, 700, 150], current: 1 });
var tallBox = currentBox(tall);
check(tallBox.top > 0 && tallBox.top < 40,
  "a block taller than the sheet shows its TOP — the first moves of it — "
  + "rather than scrolling past them to reach its end");

// ---------------- the trap this bug shares with T-89 ----------------

var order = small.order.join(",");
check(order.indexOf("shown") < order.indexOf("reset"),
  "the sheet is still made visible BEFORE anything touches its scroll");
check(/shown.*reset.*scroll:[1-9]/.test(order),
  "and the scroll happens AFTER both — a write to a display:none card is "
  + "dropped on the floor, which is how the same one-line fix sat in "
  + "openNotebook() for months doing nothing");
check(small.writesWhileHidden === 0,
  "nothing is written while the card is hidden at all");

print("");
print(pass + " passed   " + fail + " failed");
