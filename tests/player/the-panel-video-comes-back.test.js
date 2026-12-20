// The OTHER block kinds. The on-device check for the v157 blank-video fix was
// run on a superset; timed circuits, straight sets, rep ladders and EMOM use
// the persistent panel instead (app.js, comment above setPlayerVideo), which
// reaches showDemoVideo through setPlayerVideo rather than directly. This
// drives that path with the REAL functions pulled out of app.js.
//
// It also proves its own sensitivity: the same scenario is re-run with the
// one-line v157 fix stripped out, and MUST fail there. A test that cannot
// detect the bug's return is not evidence the bug is gone.
var APP = "/Users/vogel/Desktop/Claude Projects/Burn Club App/app.js";
var src = read(APP);

function extract(name) {
  var start = src.indexOf("function " + name + "(");
  if (start < 0) { print("  FAIL  could not find " + name + " in app.js"); quit(1); }
  var i = src.indexOf("{", start), depth = 0;
  for (var j = i; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}") { depth--; if (depth === 0) return src.slice(start, j + 1); }
  }
  print("  FAIL  unbalanced braces reading " + name); quit(1);
}

var showSrc = extract("showDemoVideo");
var setSrc  = extract("setPlayerVideo");
var DEMO_SEEK_SRC = "var DEMO_SEEK_SECONDS = 2;\n" + extract("demoClipSrc");
var SEEK = "#t=2";

// The v157 fix, verbatim. If this line ever moves or changes shape the test
// stops being able to strip it, so assert it is present before relying on it.
var FIX = "delete video.dataset.url;";
if (showSrc.indexOf(FIX) < 0) {
  print("  FAIL  the v157 fix line is not in showDemoVideo — update this test");
  quit(1);
}

var pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { print("  PASS  " + name); pass++; }
  else { print("  FAIL  " + name); fail++; }
}

// --- DOM stub ---------------------------------------------------------
function El(id) {
  this.id = id;
  this.dataset = {};
  this._classes = {};
  var self = this;
  this.classList = {
    add: function (c) { self._classes[c] = true; },
    remove: function (c) { delete self._classes[c]; },
    contains: function (c) { return !!self._classes[c]; }
  };
  this.src = undefined;
  this.paused = true;
  this.textContent = "";
}
El.prototype.load = function () {};
El.prototype.pause = function () { this.paused = true; };
El.prototype.removeAttribute = function (a) { if (a === "src") this.src = undefined; };
El.prototype.querySelector = function () { return null; };

// Runs the full single-exercise-panel sequence and reports what the member
// would see on the second visit to the same exercise.
function runScenario(showFnSrc) {
  var FRAME = new El("player-video");
  var VIDEO = new El("player-video-el");
  var LABEL = new El("player-video-label");
  var document = {
    getElementById: function (id) {
      return id === "player-video" ? FRAME
           : id === "player-video-el" ? VIDEO
           : id === "player-video-label" ? LABEL : null;
    }
  };
  var EXERCISE_LIBRARY = [
    { name: "Goblet Squat", videoUrl: "https://example.com/goblet-squat.mp4" },
    { name: "Dead Bug",     videoUrl: "https://example.com/dead-bug.mp4" }
  ];
  function attachDemoControls() {}
  function tryPlayDemo(v) { v.paused = false; }
  // T-132 (2026-12-19): showDemoVideo builds its src through demoClipSrc now,
  // so the panel loads past the logo crossfade like every other surface. The
  // real helper, not a stand-in, so a change to the seek shows up here.
  eval(DEMO_SEEK_SRC);
  eval(showFnSrc);
  eval(setSrc);

  // Phase render 1: the reset fires first (app.js:9717), then the work phase
  // names its exercise (app.js:9753).
  setPlayerVideo(null);
  setPlayerVideo("Goblet Squat");
  var first = { src: VIDEO.src, hasVideo: FRAME._classes["has-video"] === true };

  // Phase render 2 — a rest, or simply the next tick of the same block.
  setPlayerVideo(null);
  var afterReset = { src: VIDEO.src, hasVideo: FRAME._classes["has-video"] === true };

  // Back to the SAME exercise. This is the sequence that showed a blank panel.
  setPlayerVideo("Goblet Squat");
  var second = { src: VIDEO.src, hasVideo: FRAME._classes["has-video"] === true, paused: VIDEO.paused };

  // A different exercise, then back again — the EMOM/rep-ladder shape.
  setPlayerVideo(null);
  setPlayerVideo("Dead Bug");
  var other = { src: VIDEO.src };
  setPlayerVideo(null);
  setPlayerVideo("Goblet Squat");
  var third = { src: VIDEO.src, hasVideo: FRAME._classes["has-video"] === true };

  return { first: first, afterReset: afterReset, second: second, other: other, third: third, label: LABEL.textContent };
}

// ---- 1. The shipped code -------------------------------------------------
print("  (panel path, shipped code)");
var r = runScenario(showSrc);
check("first visit loads the clip",            r.first.src === "https://example.com/goblet-squat.mp4" + SEEK);
check("first visit marks the frame playable",  r.first.hasVideo === true);
check("the reset strips the src",              r.afterReset.src === undefined);
check("the reset also clears has-video",       r.afterReset.hasVideo === false);
check("SECOND visit reloads the same clip",    r.second.src === "https://example.com/goblet-squat.mp4" + SEEK);
check("second visit is playable, not a shell", r.second.hasVideo === true && r.second.paused === false);
check("a different exercise loads its own",    r.other.src === "https://example.com/dead-bug.mp4" + SEEK);
check("THIRD visit, after another exercise",   r.third.src === "https://example.com/goblet-squat.mp4" + SEEK);
check("the panel names the exercise",          r.label === "Demo Video — Goblet Squat");

// ---- 2. The same scenario with the fix removed ---------------------------
// Must fail, or this file is not evidence of anything.
print("  (same path, v157 fix stripped — these SHOULD break)");
var broken = runScenario(showSrc.replace(FIX, ""));
check("without the fix, set 2 is blank (bug reproduces)", broken.second.src === undefined);
check("without the fix, the blank panel still claims has-video",
      broken.second.hasVideo === true);
check("the test can tell the two apart",
      r.second.src !== broken.second.src);

print("  " + pass + " passed, " + fail + " failed");
quit(fail ? 1 : 0);
