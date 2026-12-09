// The exercise demo popup is a CARD, and in dark mode you can see it
// (Chris, 2026-12-05, screenshots of an AMRAP block on v130: "Is it supposed
// to be the full width, or is it supposed to be bound within that card with
// the instructions? Also, the instruction card needs an outline in dark mode
// or it gets lost.")
//
// TWO FAULTS, ONE OF THEM A KNOCK-ON.
//
// 1. The popup reuses .player-video, the same class the work screen uses, and
//    on 12-04 that class went full-bleed - width:100vw, margin-left/right:
//    calc(50% - 50vw), border-radius:0 - so the demo could run edge to edge
//    behind the player. Inside a max-width:300px card those three win.
//    Measured in the browser before the fix:
//
//      375x812   card content box 258px   video 375x375   115px of overflow
//      901x931   card content box 258px   video 530x298   270px of overflow
//
//    Note the SECOND row. The landscape and desktop media queries do not box
//    this popup - they only swap the cap from 100vw to calc(32vh * 16/9),
//    which is 530px on a 931-tall window. It was broken at every width, worst
//    in absolute terms on a laptop. That is why the fix is a two-class
//    selector (0,2,0) and not another media query: specificity beats source
//    order, so it holds whichever cap is underneath.
//
//    After: 258x258 inside the card at 375 wide, 258x145 at 768 and at 901,
//    21px of gap on both sides at all three (20px padding + 1px border).
//
// 2. .exercise-video-card had a background and no border. In dark mode that
//    background is --night #1E2237 and the scrim is a fixed rgba(23,36,63,0.6)
//    which over that same page composites to #1A233C: card against scrim is
//    1.01:1. Not a faint edge - no edge, with the name and the cue floating
//    loose on the scrim, exactly as the screenshot showed. Light mode is
//    4.12:1 and was always fine, which is why it only ever showed up dark.
//
//    .rest-timer-card is the same card with the same problem and was already
//    fixed, so this copies it rather than inventing a second value:
//    --border-strong normally, lifted to 0.38 white in dark. On this scrim
//    0.38 measures 3.45:1, past the 3:1 non-text threshold.
//
// WHAT THIS FILE IS REALLY GUARDING: that nobody "tidies up" by taking the
// full bleed off .player-video itself. The bleed is correct on the work
// screen - it is the 12-04 decision, where height, crop and full bleed are
// one knob - and the last check here pins it still being there.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var CSS = readFile("../../style.css");

function rule(selector) {
  var i = CSS.indexOf(selector + " {");
  if (i === -1) return null;
  return CSS.slice(i, CSS.indexOf("}", i));
}

// ---------------- 1. the video is bound inside the card ----------------

var scoped = rule(".exercise-video-card .player-video");
check(!!scoped, "there is a .exercise-video-card .player-video rule");

check(!!scoped && /width:\s*100%/.test(scoped),
  "the popup's video is 100% of the card, not 100vw");
check(!!scoped && /max-width:\s*100%/.test(scoped),
  "and capped at 100% too - without this the desktop media query's "
  + "max-width: calc(32vh * 16/9) still pushes it to 530px in a 258px box");
check(!!scoped && /margin-left:\s*0/.test(scoped) && /margin-right:\s*0/.test(scoped),
  "the calc(50% - 50vw) bleed margins are cancelled on both sides");
check(!!scoped && /border-radius:\s*var\(--radius-sm\)/.test(scoped),
  "and it gets a radius, because a square-cornered clip inside a 20px-radius "
  + "card stops the card reading as one surface");

// The selector must stay two classes deep. Written as a single class, or
// moved into a media query, it loses to nothing - it IS the same specificity
// as the rules it has to beat, and then source order decides, which is how
// this breaks again silently.
check(/\.exercise-video-card \.player-video \{/.test(CSS),
  "PINNED: the override is scoped by TWO classes. One class, or a media "
  + "query, and the base .player-video caps win back at some widths");

// ---------------- 2. the card has an edge, and a visible one in dark ------

var card = rule(".exercise-video-card");
check(!!card && /border:\s*1px solid var\(--border-strong\)/.test(card),
  "the card carries a border in both themes, like .rest-timer-card");

// Written against this popup's own bespoke pair of rules. On 2026-12-09 Chris
// asked for the edge on EVERY popup ("they all disappear"), so the pair folded
// into a shared selector list and the declaration went from `border-color` to
// `border` - same 0.38, same two dark paths, now stated once. The intent here
// is unchanged, so these match the grouped form rather than the bespoke one.
// `every-popup-has-an-edge.test.js` owns the list itself.
check(/:root:not\(\[data-theme="light"\]\) \.exercise-video-card[^{}]*\{[^}]*rgba\(255, 255, 255, 0\.38\)/.test(CSS),
  "dark by system preference lifts it to 0.38 white (3.45:1 on the scrim)");
check(/:root\[data-theme="dark"\] \.exercise-video-card[^{}]*\{[^}]*rgba\(255, 255, 255, 0\.38\)/.test(CSS),
  "and dark chosen explicitly in settings does the same");

// Both halves matter: the app has a manual theme switch AND honours the OS,
// so a fix written in only one place is invisible to half the members.
var restTimer = rule(".rest-timer-card");
check(!!restTimer && /border:\s*1px solid var\(--border-strong\)/.test(restTimer),
  "PINNED: .rest-timer-card still uses the same value - if that one moves, "
  + "this one should move with it rather than drifting apart");

check(/\*\s*\{\s*box-sizing:\s*border-box/.test(CSS),
  "box-sizing is border-box globally, so adding the border did not make the "
  + "300px card 302px wide");

// ---------------- 3. the work screen keeps its full bleed ----------------
// The whole point. This is a popup fix, not a reversal of 12-04.

var base = rule(".player-video");
check(!!base && /width:\s*100vw/.test(base),
  "the WORK SCREEN demo is still full-bleed 100vw - verified live at 375 "
  + "wide after the fix: #player-video width 375px, margin-left "
  + "calc(50% - 187.5px), radius 0");
check(!!base && /margin-left:\s*calc\(50% - 50vw\)/.test(base),
  "and still pulls itself out to the viewport edge");
check(!!base && /border-radius:\s*0/.test(base),
  "and still has square corners, which is right edge to edge and wrong in a card");
check(!!base && /aspect-ratio:\s*1 \/ 1/.test(base),
  "PINNED: the square crop is untouched. aspect-ratio is deliberately NOT "
  + "re-declared in the popup rule - phone square / wide-window 16:9 is the "
  + "work screen's trade and belongs in one place");

print("");
print(pass + " passed   " + fail + " failed");
