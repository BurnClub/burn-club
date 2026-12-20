// The block preview rows: white cards with a clip thumbnail (Chris,
// 2026-12-05: "i want the preview pages to look like the mock up ... white
// card for exercises and the video preview as well").
//
// This file exists because the thumbnail has been in and out of this screen
// once already. It was built on 2026-12-04, removed the same day on two
// measurements, and rebuilt on 2026-12-05 after both were re-taken — one of
// them was a misreading. Everything below pins a number that was measured, so
// the next person to touch it argues with the measurement rather than
// rediscovering it.
//
// WHY t=2 AND NOT THE FIRST FRAME. Every clip opens on the Burn Club "K"
// title card, so frame 0 is a logo. The logo is a crossfade and its length
// VARIES per clip — frames grabbed off the real files:
//     bulgarian-split-squats  t=0 logo   t=0.3 dissolving   t=1.0 clean
//     lat-pulldown            t=0 logo                      t=1.0 clean
//     barbell-bench-press     t=0 logo   t=1.0 STILL LOGO   t=2.0 clean
// t=1 was tried first and shipped a logo on bench press. t=2 is clean on all.
//
// WHY LAZY. Reading video.buffered on the 2.8 MB / 26.8s worst case:
//     preload="metadata", no fragment    0.69s buffered    3%   ~85 KB
//     preload="metadata" + a seek        9.74s buffered   36%  ~1.0 MB
// The seek is what costs, so rows load only when scrolled to. Verified in the
// browser on a 9-row list: 7 filled at the top, 9 after scrolling down.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var CSS = readFile("../../style.css");
var APP = readFile("../../app.js").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

// ---------------- the white card ----------------

var row = CSS.match(/^\.transition-move \{[^}]*\}/m);
check(!!row, "the .transition-move rule still exists");
check(!!row && /background:\s*var\(--card-white\)/.test(row[0]),
  "the row is a white card, not the --field-bg tint it used to be");
check(!!row && /box-shadow:\s*var\(--shadow-card\)/.test(row[0]),
  "and it carries --shadow-card — light --bg is #F8F8F8 against a #FFFFFF card, "
  + "which without a shadow reads as no card at all");

// The contrast token that had to move with the background. --accent-on-tint
// was there because the row was a tint; on white, --accent-text measures
// 4.83:1 and is the brighter blue the mockup shows.
var presc = CSS.match(/^\.transition-move-presc \{[^}]*\}/m);
check(!!presc && /color:\s*var\(--accent-text\)/.test(presc[0]),
  "the figure is --accent-text again now that the row is white");

// ---------------- the thumbnail ----------------

check(/\.transition-move-thumb \{[^}]*width:\s*62px/.test(CSS)
   && /\.transition-move-thumb \{[^}]*height:\s*35px/.test(CSS),
  "the thumbnail is the mockup's 62x35, which is 16:9 like the clips (1280x720)");

check(/function wireTransitionThumbs/.test(APP),
  "wireTransitionThumbs() exists");

// t=2, and nothing else. A bare src, or #t=0, ships a logo.
//
// The seek stopped being a literal on 2026-12-19 (T-132): it was written out
// by hand here and in the superset rows, and the big video panel was missed
// between them, so the panel loaded at frame 0 — the logo — for two weeks.
// It is one named constant now, and these check the constant and that this
// path goes through the helper, rather than searching app.js for "#t=2".
check(/const DEMO_SEEK_SECONDS = 2;/.test(APP),
  "the seek point is 2s — past the longest logo crossfade measured");
check(/function demoClipSrc\(url\)[\s\S]{0,120}#t=\$\{DEMO_SEEK_SECONDS\}/.test(APP),
  "and demoClipSrc() is what turns it into a media fragment");
check(/wireTransitionThumbs[\s\S]*?v\.src = demoClipSrc\(url\)/.test(APP),
  "the thumbnail gets its src through demoClipSrc, not a hand-written fragment");
check(!/#t=1`/.test(APP),
  "and NOT t=1, which was tried and left the logo showing on barbell-bench-press");

// The whole point of the lazy path.
check(/IntersectionObserver/.test(APP),
  "rows are filled through an IntersectionObserver, not all at once");
check(/data-thumb/.test(APP) && /renderTransitionMoves[\s\S]{0,1200}data-thumb/.test(APP),
  "the row renders a data-thumb placeholder, so nothing is fetched until it is seen");
// A <video> written straight into the row's HTML would fetch on parse and
// defeat the observer entirely — the exact shape the first attempt had.
var moves = APP.match(/function renderTransitionMoves\([\s\S]*?\n\}/);
check(!!moves && moves[0].indexOf("<video") === -1,
  "renderTransitionMoves() writes no <video> tag — that would fetch on parse "
  + "and make the observer pointless");

// Observers are per-block and must not accumulate across a workout.
check(/_thumbObserver/.test(APP) && /disconnect\(\)/.test(APP),
  "the previous block's observer is disconnected before a new one is wired");

// ---------------- the figure must not come apart ----------------
// Line breaking is allowed after a hyphen, so a capped "10-10-10-10" would
// wrap as "10-10-" / "10-10" and read as two different numbers.

check(/function transitionPrescHtml/.test(APP),
  "transitionPrescHtml() exists to pin the figures");
check(/\.presc-fig \{[^}]*white-space:\s*nowrap/.test(CSS),
  "a figure is nowrap, so it can never break at one of its own hyphens");

// And the cap has to clear the widest run that cannot break, or a nowrap
// span spills out of the card instead of folding. Measured at --text-md
// bold: "10-10-10-10" is 98px. This caught a real bug — the cap was 92px.
var cap = CSS.match(/\.transition-move-presc \{[^}]*max-width:\s*(\d+)px/);
check(!!cap, "the prescription column is capped");
check(!!cap && parseInt(cap[1], 10) >= 98,
  "and the cap (" + (cap ? cap[1] : "?") + "px) clears the 98px of unbreakable "
  + "\"10-10-10-10\" — a narrower cap does not fold a nowrap run, it spills it");

print("");
print(pass + " passed   " + fail + " failed");
