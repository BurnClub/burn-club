// A superset's rest card is the member's POSITION, so a reload must not drop
// it (tester T-115).
//
// The card is an overlay rather than a phase, and dismissing it is what
// advances. showSupersetRest() says so itself: "the rest is no longer a phase,
// so the card standing open IS the member's position in the block." But
// persist() recorded nothing about it, so a reload during the rest - which on
// a phone is most reloads, and the rest is exactly when a member puts the
// phone down - came back to the round they had just finished and asked them to
// do it again. In a superset, which is every block of Jordan's BACK/BICEPS,
// finishing a round is recorded by NOTHING ELSE: there is no tick to restore,
// the index advancing is the whole record.
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); }
var APP = readFile("../../app.js");
var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

// --- it is written down at all ------------------------------------------
var persist = CODE.slice(CODE.indexOf("  persist() {"));
persist = persist.slice(0, persist.indexOf("\n  },"));
check(/restCard: this\.restCardKind \?/.test(persist),
  "persist() WRITES THE OPEN CARD DOWN - it already recorded the phase index, "
  + "the clock, the ticks and the weights, and not the one thing that was "
  + "actually holding the member's place");
check(/deadlineAt: this\.restIntervalId \? this\.restDeadlineAt : null/.test(persist),
  "with a deadline while the clock is running, so time away is time rested - "
  + "the same rule the phase clock follows");
check(/kind: this\.restCardKind/.test(persist) && /then: this\.restThen/.test(persist),
  "and with which card it was and what dismissing it does");

// --- every opener says which card it is ---------------------------------
["showSetPopup", "showSupersetRest", "showStationRest"].forEach(function (fn) {
  var body = CODE.slice(CODE.indexOf("  " + fn + "("));
  body = body.slice(0, body.indexOf("\n  },"));
  check(/cardKind: "(set|superset|station)"/.test(body),
    fn + "() tags the card it opens, or a resume cannot tell which to re-open");
});
check(/this\.restCardKind = opts\.cardKind \|\| null;/.test(CODE),
  "openRestCard records the tag");
var dismiss = CODE.slice(CODE.indexOf("  dismissRestOverlay() {"));
dismiss = dismiss.slice(0, dismiss.indexOf("\n  },"));
check(/this\.restCardKind = null;/.test(dismiss),
  "AND DISMISSING CLEARS IT - a tag left behind would have persist() keep "
  + "writing a card that is not on the screen, and the next reload re-open it");

// --- the restore ---------------------------------------------------------
var restore = CODE.slice(CODE.indexOf("  restoreRestCard(saved) {"));
restore = restore.slice(0, restore.indexOf("\n  },"));
check(/saved\.kind !== "superset" && saved\.kind !== "set"/.test(restore),
  "only the two cards that can HOLD something are restored - a station rest "
  + "has already advanced and its next station is rendered awaiting Start, so "
  + "a reload there loses the countdown and nothing else");
check(/if \(left <= 0\)/.test(restore) && /saved\.then === "advance"/.test(restore),
  "a rest that ran out while the member was away ADVANCES - the clock would "
  + "have done it for them, and re-opening a dead card would make them dismiss "
  + "a rest they already took");
check(restore.indexOf("this.startRestTick()") > -1,
  "and one still running is re-opened with its clock going");
var leftAt = restore.indexOf("left = saved.deadlineAt");
check(leftAt > -1 && /Math\.round\(\(saved\.deadlineAt - Date\.now\(\)\)/.test(restore),
  "the time left is derived from the deadline, not from the stored remaining "
  + "- a stored remaining would hand back the whole rest however long they "
  + "were gone");
check(/!saved\.isLast && \(saved\.deadlineAt \|\| saved\.remaining\)/.test(restore),
  "a card with NO clock is re-opened rather than advanced past: the last unit "
  + "of work in a block has no rest behind it, and that card is where the "
  + "weight is logged and the only way out");

var resumeFn = CODE.slice(CODE.indexOf("\n  resume(circuit, rec"));
resumeFn = resumeFn.slice(0, resumeFn.indexOf("\n  },"));
var ticksAt = resumeFn.indexOf("restoreSetTicks(");
var cardAt = resumeFn.indexOf("restoreRestCard(");
check(cardAt > -1, "resume() restores the card");
check(ticksAt > -1 && ticksAt < cardAt,
  "after the ticks, not before: re-opening the card renders the log rows off "
  + "the restored ticks");

print("");
