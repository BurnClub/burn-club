// The EMOM "Weight used" box sat UNDER the Start button (Chris, 2026-12-05:
// "fix the emom weight field first").
//
// #player-start-btn is .sticky-cta — position:sticky, bottom:0. A sticky
// bottom offset resolves against the scroll container's PADDING box, not its
// border box, so .player-screen's 24px of padding-bottom LIFTED the stuck
// button 24px up into the content above it.
//
// MEASURED IN THE BROWSER at 375x812, on the block-emom demo circuit:
//
//                        field bottom   button top   gap    bottom edge of the
//                                                           field hit-tests to
//   before                740            737         -3px   player-start-btn
//   after                 740            761        +21px   the input
//
// That last column is why this was not only cosmetic. document.elementFromPoint
// at the field's own bottom edge returned the BUTTON, so a member aiming at the
// bottom of the weight box pressed Start instead of landing in the field.
//
// The fix moves that 24px from the scroll container onto .player-foot, which
// sits below the button in the flow. Space below the button is content the
// button can never cover, so the bottom breathing room survives while the lift
// goes away.
//
// Two things that do NOT work, both measured before settling on this:
//   - margin-bottom on the button: a sticky element's own margin does not move
//     its stuck position at all (it still stuck at 812).
//   - margin-bottom on the field, or any space below it: the stuck button and
//     the field both stay put, so the gap is unchanged — it only adds overflow.
// The only two levers are lowering the stuck button (this, now maxed out at
// zero padding) and reclaiming height ABOVE the field.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var CSS = readFile("../../style.css");
var HTML = readFile("../../index.html");
var APP = readFile("../../app.js").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

// ---------------- the premise: the button really is sticky to the bottom ----------------
// If this ever stops being true the whole fix is pointless and should be
// reconsidered rather than carried along.

var sticky = CSS.match(/\.sticky-cta\s*\{[^}]*\}/);
check(!!sticky, "the .sticky-cta rule still exists");
check(!!sticky && /position:\s*sticky/.test(sticky[0]),
  "the CTA is still position:sticky — the lift this works around comes from that");
check(!!sticky && /bottom:\s*0/.test(sticky[0]),
  "and still sticks to bottom:0, which is what resolves against the padding box");

// ---------------- the fix ----------------

// Looked up by SELECTOR rather than by matching the rule's exact text. The
// first version of this test regex-matched `#screen-player[...="emom"] {`
// directly, which broke the moment the superset screen joined the same rule
// as a second selector (2026-12-17) even though nothing about the EMOM
// behaviour had changed. What matters is that the selector carries the
// declaration, not whether it is alone in front of the brace.
var CSSC = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
function declsFor(sel) {
  var idx = 0;
  for (;;) {
    var at = CSSC.indexOf(sel, idx);
    if (at === -1) return null;
    idx = at + sel.length;
    var open = CSSC.indexOf("{", at);
    if (open === -1) return null;
    // `sel` must be a WHOLE selector in the list: what follows it, up to the
    // brace, is either nothing or the start of the next selector.
    var after = CSSC.slice(at + sel.length, open).replace(/\s+/g, "");
    if (after !== "" && after.charAt(0) !== ",") continue;
    // ...and it must start one, rather than being the tail of a longer selector.
    var before = CSSC.slice(0, at).replace(/\s+$/, "");
    var ch = before.charAt(before.length - 1);
    if (before !== "" && ch !== "," && ch !== "}" && ch !== "{") continue;
    return CSSC.slice(open + 1, CSSC.indexOf("}", open));
  }
}

var emomZero = declsFor('#screen-player[data-phase-kind="emom"]');
check(emomZero !== null && /padding-bottom:\s*0/.test(emomZero),
  "the EMOM screen zeroes its own padding-bottom, dropping the stuck button to the floor");

var emomFoot = declsFor('#screen-player[data-phase-kind="emom"] .player-foot');
check(emomFoot !== null && /padding-bottom:\s*24px/.test(emomFoot),
  "and the 24px it gave up is put back on .player-foot, below the button");

// The two halves are a pair: zeroing the screen without re-homing the 24px
// leaves the button flush against the bottom edge on a notched phone.
var zeroed = emomZero !== null && /padding-bottom:\s*0/.test(emomZero);
var rehomed = emomFoot !== null && /padding-bottom:\s*24px/.test(emomFoot);
check(zeroed === rehomed,
  "the two halves travel together — neither is a safe deletion on its own");

// ---------------- the superset screen, same lift (2026-12-17) ----------------
// The comment this test was written from said the same lift applied to the
// superset's #player-complete-set-btn "but nothing is clipped there". That
// held for a TWO-move superset and stopped holding at three: measured at
// 375x812, list 506-765 with the button stuck at 735, clipping the third row
// by 21px. Same cause, same fix, so both phases now share the rule.
var ssZero = declsFor('#screen-player[data-phase-kind="superset"]');
check(ssZero !== null && /padding-bottom:\s*0/.test(ssZero),
  "the superset screen zeroes its padding-bottom too — a 3-move list was clipped by 21px");

var ssFoot = declsFor('#screen-player[data-phase-kind="superset"] .player-foot');
check(ssFoot !== null && /padding-bottom:\s*24px/.test(ssFoot),
  "and the superset re-homes its 24px on .player-foot as well");

check((ssZero !== null && /padding-bottom:\s*0/.test(ssZero))
      === (ssFoot !== null && /padding-bottom:\s*24px/.test(ssFoot)),
  "the superset's two halves travel together too");

// ---------------- the structural premise the fix rests on ----------------
// Space on .player-foot can only be harmless if the foot is BELOW both sticky
// buttons in the document. Move it above either one and it starts pushing the
// button up instead of padding the floor, which is the bug again by another route.

var footAt = HTML.indexOf('class="player-foot"');
var startAt = HTML.indexOf('id="player-start-btn"');
var completeAt = HTML.indexOf('id="player-complete-set-btn"');
check(footAt !== -1 && startAt !== -1 && completeAt !== -1,
  "the foot and both sticky CTAs are all present in index.html");
check(footAt > startAt && footAt > completeAt,
  "the foot comes AFTER both sticky CTAs — padding there pads the floor, it cannot lift the button");

// ---------------- the scoping is correct ----------------
// The fix is deliberately scoped to EMOM, because EMOM is the only phase that
// shows this field. If the field ever goes up on another kind, the scoping has
// to widen with it or that screen gets the clipped box instead.

var showSites = APP.match(/this\.syncEmomWeightField\(/g) || [];
check(showSites.length === 2,
  "syncEmomWeightField() still has exactly 2 call sites (found " + showSites.length + ")");

// Both sites must sit inside an `phase.kind === "emom"` branch. Checked by
// looking back from each call for the nearest kind comparison.
var guarded = 0;
var at = 0;
for (var i = 0; i < showSites.length; i++) {
  var hit = APP.indexOf("this.syncEmomWeightField(", at);
  if (hit === -1) break;
  at = hit + 1;
  var before = APP.slice(Math.max(0, hit - 1200), hit);
  var kinds = before.match(/phase\.kind\s*===\s*"([a-z-]+)"/g) || [];
  if (kinds.length && kinds[kinds.length - 1] === 'phase.kind === "emom"') guarded++;
}
check(guarded === 2,
  "both call sites are still guarded by phase.kind === \"emom\" (" + guarded + "/2) — "
  + "if this fails, the weight field now shows on another kind and the CSS scoping must widen");

// ---------------- the other screens were left alone ----------------
// Chris is reviewing every block screen; the ones that are not broken should
// not have moved.

check(/\.player-screen\s*\{\s*padding-bottom:\s*24px;\s*\}/.test(CSS),
  "the base .player-screen padding-bottom is still 24px, so no other block screen shifted");

// ---------------- known residual, deliberately not fixed ----------------
// An exercise name long enough to wrap to two lines costs 23px and puts the
// field back under the button. Measured with "Single-Arm Half-Kneeling
// Landmine Press": gap back to -3. No EMOM exercise in data.js wraps today,
// but Swap can put any library name into an EMOM slot. The cure is height
// back from ABOVE the field — realistically the 375px square demo video —
// which is a design call for Chris, not a spacing tweak.
check(true,
  "NOTE: a two-line exercise name still re-creates the overlap (-3px); the fix "
  + "buys 21px and a wrapped name costs 23px. Open design item, not a regression.");

// Same shape on the superset, measured 2026-12-17: the 24px covers 3 moves
// (0px overlap, was 21px) but NOT 6, and data.js has eight 6-move supersets
// — those still overlap by 32px on first render. The screen scrolls, so
// nothing is permanently hidden, which is what the original report said.
// Closing that needs ~32px back from ABOVE the list: the same 375px demo
// video, the same design call. Not a regression, and not a spacing tweak.
check(true,
  "NOTE: a 6-move superset still overlaps by 32px on first render and scrolls "
  + "clear. Eight exist in data.js. Open design item, same cause as the EMOM one.");

print("");
print(pass + " passed   " + fail + " failed");
