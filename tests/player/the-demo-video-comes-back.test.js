// Extracts the REAL showDemoVideo out of app.js and runs it against a DOM stub,
// so this tests the shipped source rather than a copy of it.
var fs = null;
var src = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/app.js");

var start = src.indexOf("function showDemoVideo(");
if (start < 0) { print("  FAIL  could not find showDemoVideo in app.js"); quit(1); }
// Walk braces to find the end of the function.
var i = src.indexOf("{", start), depth = 0, end = -1;
for (var j = i; j < src.length; j++) {
  if (src[j] === "{") depth++;
  else if (src[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
}
var fnSrc = src.slice(start, end);

// --- DOM stub ---------------------------------------------------------
function El(id) {
  this.id = id;
  this.dataset = {};
  this._classes = {};
  this.classList = {
    add: (c) => { this._classes[c] = true; },
    remove: (c) => { delete this._classes[c]; },
    contains: (c) => !!this._classes[c],
  };
  this.src = undefined;
  this.loads = 0;
  this.paused = true;
}
El.prototype.load = function () { this.loads++; };
El.prototype.pause = function () { this.paused = true; };
El.prototype.removeAttribute = function (a) { if (a === "src") this.src = undefined; };
El.prototype.querySelector = function () { return null; };

var FRAME = new El("player-video");
var VIDEO = new El("player-video-el");
var document = { getElementById: (id) => (id === "player-video" ? FRAME : id === "player-video-el" ? VIDEO : null) };
function attachDemoControls() {}
function tryPlayDemo(v) { v.paused = false; }

// T-132 (2026-12-19): showDemoVideo builds its src through demoClipSrc now, so
// the panel loads past the logo crossfade like every other demo surface. The
// real helper, lifted from app.js, so a change to the seek point shows up here
// rather than being quietly absorbed by a stand-in.
var dcsAt = src.indexOf("function demoClipSrc(");
if (dcsAt < 0) { print("  FAIL  demoClipSrc() is gone from app.js — update this test"); quit(1); }
// Brace-walk, not indexOf("}"): the body is a template literal, so the first
// closing brace belongs to ${url}, not to the function.
var dcsI = src.indexOf("{", dcsAt), dcsDepth = 0, dcsEnd = -1;
for (var k = dcsI; k < src.length; k++) {
  if (src[k] === "{") dcsDepth++;
  else if (src[k] === "}") { dcsDepth--; if (dcsDepth === 0) { dcsEnd = k + 1; break; } }
}
eval("var DEMO_SEEK_SECONDS = 2;\n" + src.slice(dcsAt, dcsEnd));
var SEEK = "#t=2";

eval(fnSrc);

var EX = { name: "Band Pull Aparts", videoUrl: "https://example.com/band-pull-aparts.mp4" };

var pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { print("  PASS  " + name); pass++; }
  else { print("  FAIL  " + name); fail++; }
}

// Set 1: first render of the exercise.
showDemoVideo("player-video", "player-video-el", EX);
check("set 1 loads the video", VIDEO.src === EX.videoUrl + SEEK);

// The reset that runs on EVERY phase render (app.js:9701 -> setPlayerVideo(null)).
showDemoVideo("player-video", "player-video-el", null);
check("the reset strips the src", VIDEO.src === undefined);

// Set 2: the SAME exercise comes back.
showDemoVideo("player-video", "player-video-el", EX);
check("set 2 restores the video (THE BUG)", VIDEO.src === EX.videoUrl + SEEK);
check("set 2 marks the frame playable", FRAME.classList.contains("has-video"));

// And it must keep working for the rest of the block.
showDemoVideo("player-video", "player-video-el", null);
showDemoVideo("player-video", "player-video-el", EX);
check("set 3 still has the video", VIDEO.src === EX.videoUrl + SEEK);

// Switching to a different exercise must still work (it always did).
var OTHER = { name: "Scap Push Up", videoUrl: "https://example.com/scap.mp4" };
showDemoVideo("player-video", "player-video-el", OTHER);
check("a different exercise loads", VIDEO.src === OTHER.videoUrl + SEEK);

// An exercise with no video must NOT be left claiming to have one.
showDemoVideo("player-video", "player-video-el", { name: "Nothing", videoUrl: "" });
check("no-video exercise clears has-video", !FRAME.classList.contains("has-video"));

print("");
print(pass + " passed, " + fail + " failed");
if (fail) quit(1);
