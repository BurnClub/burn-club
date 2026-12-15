// Two tabs on ONE workout both heartbeat to the same in-progress record, and
// the stale one's beat reverts whatever the other just did. The tester watched
// a third round logged in one tab go back to 2 on the other tab's next beat
// (2026-12-07).
//
// IT CANNOT BE FIXED BY MERGING THE RECORD, and that is the point of this
// file. The obvious rule - keep the larger round count - is wrong, because
// bumpRounds(-1) exists: a member can take a round OFF. A tab that merged by
// maximum would silently undo the minus button, which is a worse bug than the
// one being fixed. Weights can be edited downward for the same reason.
//
// So Chris's call (2026-12-09), of two on the table: REFUSE THE SECOND TAB.
// One tab owns the workout, the other is offered a takeover, and the takeover
// re-reads the record so it carries on from where the first tab actually got
// to rather than from its own older idea of it.
//
// The thing most likely to go wrong is not the refusal, it is the LIVENESS:
// a tab that was closed must never lock a member out of their own workout.
// Ownership is therefore judged on lastSeenAt, which the heartbeat refreshes
// every 15s, with three beats of slack.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");

function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces");
}
function liftFunction(name) {
  var at = APP.indexOf("\nfunction " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at + 1);
}

var IN_PROGRESS_HEARTBEAT_MS = Number((APP.match(/IN_PROGRESS_HEARTBEAT_MS = (\d+)/) || [])[1]);
// Read the multiplier OUT of app.js rather than restating it. Computing it
// here made the "more than two beats" check below assert against itself, so
// shortening the real window to one beat changed nothing and the check passed.
var BEATS = Number((APP.match(/IN_PROGRESS_OWNER_STALE_MS = IN_PROGRESS_HEARTBEAT_MS \* (\d+)/) || [])[1]);
if (!BEATS) throw new Error("IN_PROGRESS_OWNER_STALE_MS is no longer a multiple of the heartbeat");
var IN_PROGRESS_OWNER_STALE_MS = IN_PROGRESS_HEARTBEAT_MS * BEATS;
var TAB_ID = "tab-me";
eval(liftFunction("inProgressHeldByAnotherTab"));

function rec(owner, ageMs) {
  var r = { circuitId: "c1" };
  if (owner !== null) r.ownerTab = owner;
  if (ageMs !== null) r.lastSeenAt = Date.now() - ageMs;
  return r;
}

// ---------------- a live other tab holds it ----------------

check(inProgressHeldByAnotherTab(rec("tab-other", 2000)) === true,
  "another tab that beat 2 seconds ago holds the workout - this is the case "
  + "the whole fix exists for");
check(inProgressHeldByAnotherTab(rec("tab-other", IN_PROGRESS_HEARTBEAT_MS + 500)) === true,
  "and one that missed a single beat still holds it: a phone that slept, or a "
  + "backgrounded tab, has not given the workout up");

// ---------------- A CLOSED TAB MUST NOT LOCK ANYONE OUT ----------------
// If this is ever wrong the member is shut out of their own session with no
// way back, which is far worse than the bug being fixed.

check(inProgressHeldByAnotherTab(rec("tab-gone", 10 * 60 * 1000)) === false,
  "A TAB CLOSED TEN MINUTES AGO DOES NOT HOLD IT - nothing clears ownership "
  + "when a tab closes, so only staleness can, and getting this wrong locks a "
  + "member out of their own workout with no way back");
check(inProgressHeldByAnotherTab(rec("tab-gone", IN_PROGRESS_OWNER_STALE_MS + 1000)) === false,
  "just past three beats and it is considered gone");
check(inProgressHeldByAnotherTab(rec("tab-gone", null)) === false,
  "and a record with NO lastSeenAt is never treated as live - an absent "
  + "timestamp must not read as 'just now'");

check(BEATS > 2,
  "the window is more than two beats - erring long, because the cost of "
  + "waiting is one dialog the member dismisses and the cost of being eager "
  + "is two tabs writing again");

// ---------------- never block the member against themselves ----------------

check(inProgressHeldByAnotherTab(rec(TAB_ID, 0)) === false,
  "my OWN record never blocks me, however fresh - otherwise a tab refuses to "
  + "resume the workout it is itself running");
check(inProgressHeldByAnotherTab(rec(null, 0)) === false,
  "a record written BEFORE this change has no ownerTab, and must resume "
  + "normally rather than being treated as somebody else's");
check(inProgressHeldByAnotherTab(null) === false
   && inProgressHeldByAnotherTab(undefined) === false,
  "and no record at all is not a held one");

// ---------------- the wiring ----------------

var CODE = APP.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

check(/ownerTab: TAB_ID,/.test(CODE),
  "persist() stamps the record with this tab's id, or nothing can tell the "
  + "tabs apart");
check(/const TAB_ID = /.test(CODE) && !/localStorage[^\n]*TAB_ID/.test(CODE),
  "TAB_ID is new per page load and never stored - a tab that is gone must not "
  + "still own anything");

var resume = CODE.slice(CODE.indexOf("  resume(circuit, rec, opts) {"));
resume = resume.slice(0, resume.indexOf("this.lostToAnotherTab = false;"));
check(/if \(!\(opts && opts\.takeOver\) && inProgressHeldByAnotherTab\(live\)\)/.test(resume),
  "resume() refuses when another live tab holds it - AND takeOver skips the "
  + "guard rather than re-asking, or answering the dialog raises the dialog "
  + "again, for ever");
check(/loadInProgress\(\) \|\| rec/.test(resume),
  "the takeover re-reads the record, so it carries on from where the other "
  + "tab actually got to rather than from this tab's older copy");

var persist = CODE.slice(CODE.indexOf("  persist() {"));
persist = persist.slice(0, persist.indexOf("localStorage.setItem"));
check(/if \(this\.lostToAnotherTab\) return;/.test(persist),
  "a tab that lost the workout writes nothing - stopping the heartbeat is NOT "
  + "enough on its own, because every tap on the stale screen persists too");

var listener = CODE.slice(CODE.indexOf('window.addEventListener("storage", (e) => {\n  if (e.key !== memberKey(IN_PROGRESS_STORAGE_KEY))'));
listener = listener.slice(0, listener.indexOf("\n});"));
check(/Player\.standDown\(\);/.test(listener),
  "the losing tab finds out through a storage event - which fires only in the "
  + "OTHER tabs, precisely the one that needs telling - and hands off to "
  + "standDown() rather than doing the work itself");

// ---------------- T-109: the flag was not enough ----------------
// This file passed while the bug below was live, because it only ever asked
// whether the stale tab could WRITE. It could not. It could still FINISH:
// clear the record the live tab was using and log a workout nobody did. The
// tester logged `local-1796929172567` onto a real member's account that way.
// A guard on the write path says nothing about the terminal paths.

var standDown = CODE.slice(CODE.indexOf("  standDown() {"));
standDown = standDown.slice(0, standDown.indexOf("\n  stopHeartbeat()"));

check(/showTab\("tab-home"\)/.test(standDown),
  "standing down LEAVES THE PLAYER - v141 left the member looking at a screen "
  + "whose buttons still worked and whose clock still ticked while nothing "
  + "they did was saved. A player that cannot save has no business looking "
  + "like one");
check(/showResumeOverlay\(/.test(standDown) && !/showToast\("This workout was taken/.test(CODE),
  "and says so in something that does not fade - a toast was the only notice "
  + "the member got, and it disappeared");
check(!/clearInProgress\(\)/.test(standDown) && !/logCompletion\(/.test(standDown),
  "while writing and clearing NOTHING: this tab owns none of it and the tab "
  + "that does is mid-workout");

var finish = CODE.slice(CODE.indexOf("  finish() {"));
finish = finish.slice(0, finish.indexOf("\n  },"));
var finishGuard = finish.indexOf("if (this.lostToAnotherTab)");
check(finishGuard > -1,
  "FINISH STANDS DOWN - the whole of T-109. Without this the abandoned tab "
  + "logs a completion the member never performed");
check(finishGuard > -1
   && finishGuard < finish.indexOf("clearInProgress()")
   && finishGuard < finish.indexOf("logCompletion("),
  "and the guard comes BEFORE the clear and the log, or it guards nothing - "
  + "those two are the damage, in that order");

var exitBody = CODE.slice(CODE.indexOf("  exit() {"));
exitBody = exitBody.slice(0, exitBody.indexOf("\n  },"));
var exitGuard = exitBody.indexOf("if (this.lostToAnotherTab)");
check(exitGuard > -1 && exitGuard < exitBody.indexOf("clearInProgress()"),
  "and LEAVING a taken-over tab clears nothing either - exit() bins the "
  + "session whenever it looks unstarted, so the X on a stale tab would throw "
  + "away the workout the other tab is in the middle of");
check(/return;/.test(exitBody.slice(exitGuard, exitGuard + 420)),
  "that guard returns rather than falling through to the normal path");
check(/if \(!rec \|\| !rec\.ownerTab \|\| rec\.ownerTab === TAB_ID\) return;/.test(listener),
  "a CLEARED record is not a takeover - the other tab finishing or discarding "
  + "must not make this tab stand down, because its own finish() still has "
  + "work to do");
check(/rec\.circuitId !== Player\.circuit\.id/.test(listener),
  "and a record for a DIFFERENT workout is not a takeover of this one");

check(/this\.lostToAnotherTab = false;/.test(CODE.slice(CODE.indexOf("beginFresh(circuit) {"))),
  "beginFresh() takes the workout outright - a new session is not somebody "
  + "else's");

// The merge that must never be written. If a later reader reaches for the
// obvious fix, this is the line that should stop them.
check(!/Math\.max\([^)]*amrapRounds/.test(CODE),
  "NOTHING merges round counts by maximum - bumpRounds(-1) means a member can "
  + "take a round off, and a max merge would silently undo the minus button");

// ---- T-114: a reload of the ONLY tab must not be mistaken for a second one --
//
// TAB_ID is new on every page load by design, so after a reload the record
// carries a stranger's id and a beat from seconds ago - indistinguishable, to
// the heartbeat alone, from a live second tab. The member was told their
// workout was open in a tab that did not exist, and had to agree to stop it to
// get back in. On a phone this is MOST reloads: iOS reclaims a backgrounded
// tab and reloads it when the member comes back, mid-rest, constantly.

var probe = CODE.slice(CODE.indexOf("function probeOwnerAlive("));
probe = probe.slice(0, probe.indexOf("\n}"));

check(/localStorage\.setItem\(memberKey\(OWNER_PING_KEY\)/.test(probe),
  "the probe WRITES A PING rather than reasoning about the heartbeat - the "
  + "heartbeat cannot tell a reloaded tab from a live one, because the only "
  + "difference is whether anyone is still there to answer");
check(/pong\.nonce === nonce/.test(probe),
  "and only accepts an answer carrying ITS OWN nonce, so a pong left behind "
  + "by an earlier probe does not count as this one being answered");
check(/resolve\(true\)/.test(probe),
  "and if the ping cannot be written at all it reports ALIVE - falling back "
  + "on the heartbeat rather than taking a workout over on no evidence");

var resumeFn = CODE.slice(CODE.indexOf("\n  resume(circuit, rec"));
resumeFn = resumeFn.slice(0, resumeFn.indexOf("\n  },"));
var probeAt = resumeFn.indexOf("probeOwnerAlive(");
var dialogAt = resumeFn.indexOf('title: "Open in another tab"');
check(probeAt > -1 && dialogAt > -1 && probeAt < dialogAt,
  "RESUME ASKS BEFORE IT ACCUSES - the dialog is raised inside the probe's "
  + "answer, not ahead of it");
check(/if \(!alive\)[\s\S]{0,160}takeOver: true/.test(resumeFn),
  "and when nobody answers it just resumes the workout, which is what a "
  + "member reloading their own only tab was asking for");

var answer = CODE.slice(CODE.indexOf("if (e.key !== memberKey(OWNER_PING_KEY)"));
answer = answer.slice(0, answer.indexOf("\n});"));
check(/!Player\.heartbeatId/.test(answer) && /!Player\.circuit/.test(answer)
   && /Player\.lostToAnotherTab/.test(answer),
  "only a page actually running a workout answers a ping - a heartbeat, a "
  + "circuit, and not already stood down. If every page answered, the probe "
  + "would always say alive and this would be the old bug with extra steps");
check(/ping\.circuitId !== Player\.circuit\.id/.test(answer),
  "and only about the workout being asked after");
check(answer.indexOf("OWNER_PONG_KEY") > -1 && answer.indexOf("nonce: ping.nonce") > -1,
  "answering echoes the nonce back");

var probeMs = Number(/OWNER_PROBE_MS = (\d+)/.exec(CODE)[1]);
check(probeMs > 0 && probeMs <= 500,
  "the wait is short enough not to stall a member who tapped Resume (got "
  + probeMs + "ms), and is only ever paid in the case that used to show the "
  + "wrong dialog");


print("");
print(pass + " passed   " + fail + " failed");
