// Three rough edges from tester run 23, all of them facts about the shipped
// markup rather than about logic — so they are asserted against the real
// index.html, app.js and style.css.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP  = readFile("../../app.js");
var HTML = readFile("../../index.html");
var CSS  = readFile("../../style.css");

// ---------------- T-129: the pill that pressed and did nothing ----------------
// Every block of every workout opens on an intro screen with a pill reading
// "BLOCK 2 OF 5 ▾". It had .player-block-btn — pointer cursor, the ▾, the
// :active press — but it was a <span> with no handler anywhere. The identical
// control on the NEXT screen opens the whole-workout overview, so a member
// learned the control and then met a dead copy of it. The intro screen was
// also the one place the overview could not be reached at all.
var pill = HTML.match(/<[a-z]+[^>]*id="transition-pill"[^>]*>/);
print("transition-pill ships as: " + (pill ? pill[0] : "NOT FOUND"));
check(!!pill && /^<button/.test(pill[0]),
      "the block intro pill is a <button>, not a <span> that merely looks like one");
check(!!pill && /type="button"/.test(pill[0]),
      "and is type=button, so it cannot submit anything it sits inside");
check(/on\("transition-pill", "click", openWorkoutOverview\)/.test(APP),
      "it opens the whole-workout overview");
check(/on\("player-block-label", "click", openWorkoutOverview\)/.test(APP),
      "and the one on the timer screen still does too — same control, same job");

// ---------------- T-131: the weight error that hid the lift ----------------
// Typing a bad weight put "Numbers only — not saved" inside .rest-log-field,
// a flex row that does not wrap. The warning carries flex-basis: 100%, so it
// forced the field to full width and collapsed .rest-log-main (min-width: 0).
// The exercise name vanished behind the box; on a six-move superset there was
// no way to tell which lift had been rejected.
var closest = APP.match(/input\.closest\("([^"]+)"\)/);
print("markWeightInput looks in: " + (closest ? closest[1] : "NOT FOUND"));
check(!!closest && /\.rest-log-row/.test(closest[1]),
      "the rest card's row is named, so the warning lands on the ROW");
check(/\.rest-log-row \{[^}]*flex-wrap:\s*wrap/.test(CSS),
      "and that row wraps, so the warning drops onto its own line");
check(/\.weight-log-warn \{[\s\S]*?flex-basis:\s*100%/.test(CSS),
      "the warning still claims a full line, which is what makes the drop work");
check(/\.rest-log-main \{[^}]*flex:\s*1/.test(CSS)
   && /\.rest-log-field \{[^}]*flex-shrink:\s*0/.test(CSS),
      "the name still takes the slack and the box still cannot be squeezed");

// ---------------- T-133: the destructive button led ----------------
// The v164 dialog names a real consequence — unsynced work is gone. But
// "Log Out" was the solid blue primary and "Stay Signed In" the quiet one, so
// the choice that destroys work looked like the default.
var actions = HTML.match(/<div class="skip-confirm-actions">[\s\S]*?<\/div>/g) || [];
var logout = actions.filter(function (a) { return /logout-confirm-yes-btn/.test(a); })[0];
check(!!logout, "the logout dialog's buttons were found");
check(!!logout && /class="btn-primary" id="logout-confirm-cancel-btn"/.test(logout),
      "STAY SIGNED IN is the solid button — a mis-aimed tap keeps the member in");
check(!!logout && /class="btn-ghost-lg" id="logout-confirm-yes-btn"/.test(logout),
      "and LOG OUT is the quiet one");
check(!!logout && logout.indexOf("logout-confirm-cancel-btn") < logout.indexOf("logout-confirm-yes-btn"),
      "both keep their positions, so nothing moved under a thumb that knows this screen");
// The weight swap is for THIS dialog only; the ordinary ones are untouched.
// NB: the logout dialog reuses the .skip-confirm-actions class, so these are
// picked apart by BUTTON ID, not by class name.
check(/#logout-confirm-overlay \.skip-confirm-actions > button \{[^}]*white-space:\s*nowrap/.test(CSS),
      "and its labels fit on one line — \"Stay Signed In\" was wrapping inside its pill");

var skip = actions.filter(function (a) { return /skip-confirm-yes-btn/.test(a); })[0];
check(!!skip && /class="btn-primary" id="skip-confirm-yes-btn"/.test(skip),
      "the Skip dialog still leads with its confirm — this was not a global change");
