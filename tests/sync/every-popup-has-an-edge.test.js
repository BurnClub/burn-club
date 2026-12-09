// Chris, 2026-12-09: "i think all pop ups in dark mode should get an outline
// by default. they all disappear."
//
// A popup is `background: var(--bg)` sitting on a scrim. In light that is
// 4.12:1 against the scrim and was always fine. In dark the card face and the
// scrim are near enough the same value that the edge measures 1.01:1 - not a
// faint edge, NO edge - and the popup's contents float loose on the page.
//
// It had been fixed TWICE before, one popup at a time: .rest-timer-card
// (2026-11) and .exercise-video-card (2026-12-05) each grew their own pair of
// rules. Every other popup was left disappearing. The point of this test is
// that the THIRD time is a list, not a third bespoke pair - so a popup added
// later inherits the edge instead of waiting to be noticed by eye.
//
// Measured in the browser after the change, every card against the scrim:
// 3.44:1, past the 3:1 non-text threshold. --border-strong alone would not do
// it - at 0.18 in dark it measures 1.78:1.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var CSS = readFile("../../style.css");
var HTML = readFile("../../index.html");

// The shared base, plus the ones with their own card class.
var POPUPS = ["cardio-log-card", "overview-card", "rest-timer-card", "exercise-video-card", "tour-card"];

// The section, and only it, carries the edge.
var at = CSS.indexOf("DARK: EVERY POPUP EDGED");
check(at > -1, "the shared popup-edge section is still in style.css");
var sectionEnd = CSS.indexOf("/* ---------- ", at + 40);
var section = CSS.slice(at, sectionEnd > -1 ? sectionEnd : CSS.length);
// the exclusions are NAMED in the prose above the rules, so the rule text has
// to be read without it or every "is NOT here" note reads as a selector
// `at` lands INSIDE the opening comment, so this slice has a trailing */ and
// no /* to match on - strip to the end of that first comment by hand, then
// take out any later ones normally.
var rules = section.slice(section.indexOf("*/") + 2).replace(/\/\*[\s\S]*?\*\//g, "");

POPUPS.forEach(function (cls) {
  check(new RegExp(':root\\[data-theme="dark"\\] \\.' + cls + '(?![\\w-])').test(section),
    "." + cls + " takes the dark edge when the member has CHOSEN dark");
  check(new RegExp(':root:not\\(\\[data-theme="light"\\]\\) \\.' + cls + '(?![\\w-])').test(section),
    "... and when their PHONE is dark and they have chosen nothing - both "
    + "paths, or the edge is there for only half the members in dark");
});

// 0.38, not --border-strong. This is the measurement, and it is the whole
// reason the two earlier fixes did not simply use the token.
var edges = section.match(/rgba\(255, 255, 255, 0\.38\)/g) || [];
check(edges.length >= 6,
  "the edge is 0.38 white, not --border-strong - 0.18 measured 1.78:1 on the "
  + "scrim and did not clear 3:1");
check(!/--border-strong/.test(rules),
  "and --border-strong is not used in this section, so nobody 'tidies' the "
  + "literal back into the token and quietly halves the contrast");

// The bottom sheet is three-sided: it is flush to the screen edge with only
// its top corners rounded.
var sheetAt = rules.indexOf(':root[data-theme="dark"] .overview-card');
var sheet = rules.slice(sheetAt, rules.indexOf('}', sheetAt));
check(/border-top: 1px solid rgba\(255, 255, 255, 0\.38\)/.test(sheet)
   && /border-left/.test(sheet) && /border-right/.test(sheet)
   && !/border-bottom/.test(sheet),
  ".overview-card takes three sides, not four - it is the one bottom sheet, "
  + "flush to the screen edge with only its top corners rounded");

// LIGHT IS UNTOUCHED. The 11-30 card sweep made the same promise and this one
// has to keep it: Chris asked about dark.
check(!/@media \(prefers-color-scheme: light\)/.test(rules),
  "nothing in this section targets light");
var crAt = CSS.indexOf("\n.cardio-log-card {");
var cardioRule = CSS.slice(crAt, CSS.indexOf("}", crAt));
check(!/border(?!-radius)/.test(cardioRule),
  ".cardio-log-card's own rule still has NO border, so light mode looks "
  + "exactly as it did before - Chris asked about dark");

// The two bespoke pairs are gone, or the list is not the single source.
var beforeSection = CSS.slice(0, at);
check(!/:root\[data-theme="dark"\] \.rest-timer-card \{ border-color/.test(beforeSection),
  "the old bespoke .rest-timer-card dark rule is folded into the list");
check(!/:root\[data-theme="dark"\] \.exercise-video-card \{ border-color/.test(beforeSection),
  "and so is .exercise-video-card's - two copies of a rule drift apart, which "
  + "is how the other popups came to be missed");

// Deliberate exclusions, recorded so they are decisions rather than oversights.
check(!/\.toast\b/.test(rules),
  ".toast is excluded - it is an inverted --chip pill, not a --bg card, so it "
  + "never disappeared");
check(!/\.tour-spotlight\b/.test(rules),
  ".tour-spotlight is excluded - it is a cut-out ring whose whole job is to "
  + "have no fill");

// Every popup in the markup is covered by the list. This is the check that
// catches a NEW popup rather than a changed one.
var found = {};
var re = /class="([^"]*(?:-card|-sheet)[^"]*)"/g, m;
while ((m = re.exec(HTML))) {
  m[1].split(/\s+/).forEach(function (c) { if (/-card$/.test(c)) found[c] = true; });
}
var popupish = Object.keys(found).filter(function (c) {
  // a popup card is one that sits inside an overlay in the markup
  var i = HTML.indexOf(c);
  var before = HTML.slice(Math.max(0, i - 600), i);
  return /overlay/.test(before);
});
var uncovered = popupish.filter(function (c) {
  if (POPUPS.indexOf(c) > -1) return false;
  // modifiers riding on a covered base are covered too
  var i = HTML.indexOf('class="');
  return !new RegExp('class="[^"]*\\b(' + POPUPS.join("|") + ')\\b[^"]*\\b' + c + '\\b').test(HTML)
      && !new RegExp('class="[^"]*\\b' + c + '\\b[^"]*\\b(' + POPUPS.join("|") + ')\\b').test(HTML);
});
check(uncovered.length === 0,
  "every popup card in index.html is covered by the list or rides on a base "
  + "that is" + (uncovered.length ? " - NOT COVERED: " + uncovered.join(", ") : ""));

print("");
print(pass + " passed   " + fail + " failed");
