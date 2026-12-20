// T-125, tester run 23. A message that failed to send was marked "Not sent"
// and then DELETED about fifteen seconds later, while the member was still
// looking at the thread.
//
// loadMessagesFromServer() polls every 15s and does MESSAGES.length = 0, then
// refills from the server. The failed bubble lived ONLY in that in-memory
// array - the send path never wrote it anywhere - and the composer was cleared
// the instant the member tapped send. So their words were gone, with no trace,
// and the thread looked as though they had never written anything.
//
// This lifts the REAL poll out of app.js and runs it over a failed message,
// because the poll is what did the deleting. Stubbing the poll and testing
// only the helper would pass while the bug lived on.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");
function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces from " + from);
}
function liftFn(name) {
  var at = APP.indexOf("function " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  var start = APP.lastIndexOf("async ", at) === at - 6 ? at - 6 : at;
  return APP.slice(start, at) + braceMatch(APP, at);
}

// The key is defined in app.js; if it is renamed there this test must not keep
// passing against a key nothing writes to any more.
check(APP.indexOf('UNSENT_MESSAGES_KEY = "burnclub-unsent-messages"') !== -1,
      "app.js still stores unsent messages under the key this test uses");
var UNSENT_MESSAGES_KEY = "burnclub-unsent-messages";

// ---------------- just enough app for the poll to run ----------------
onDevice("phone");
var CURRENT_MEMBER = { id: "m1", name: "Jordan Tester" };
function memberKey(base) { return base + "-" + CURRENT_MEMBER.id; }
var CONVERSATIONS = [{ id: "t1", type: "direct" }, { id: "g1", type: "group" }];
var MESSAGES = [];
var MY_GROUPS = [];
var openThreadId = "t1";
var serverRows = [];
var renders = 0, badges = 0, lists = 0;
function messagingIsLive() { return true; }
function memberConversations() { return CONVERSATIONS; }
function fetchMessages() { return Promise.resolve({ ok: true, messages: serverRows.slice() }); }
function updateUnreadBadges() { badges++; }
function renderThreadMessages() { renders++; }
function renderConversationList() { lists++; }
var pushResult = { ok: false };
var pushes = [];
function pushMessage(p) { pushes.push(p); return Promise.resolve(pushResult); }
function conversationTarget(id) { return { kind: "direct", memberId: "staff1", programId: null, groupId: null }; }

eval(liftFn("messageIsMine"));
eval(liftFn("loadUnsentMessages"));
eval(liftFn("saveUnsentMessages"));
eval(liftFn("rememberUnsentMessage"));
eval(liftFn("forgetUnsentMessage"));
eval(liftFn("restoreUnsentMessages"));
eval(liftFn("loadMessagesFromServer"));
eval(liftFn("retryUnsentMessage"));

function stored() { return JSON.parse(localStorage.getItem(memberKey(UNSENT_MESSAGES_KEY)) || "[]"); }
function failedOnScreen() { return MESSAGES.filter(function (m) { return m.failed; }); }

(async function () {
  // ---------------- 1. the member's words survive the poll ----------------
  // Exactly what the failure path leaves behind.
  var theirWords = {
    id: "pending-1766100000000", conversationId: "t1", senderId: "m1",
    senderName: "Jordan Tester", isStaff: false,
    text: "Shoulder felt off on the last set, should I drop the weight?",
    time: "Not sent — tap to retry", read: true, pending: false, failed: true,
  };
  MESSAGES.push(theirWords);
  rememberUnsentMessage(theirWords);
  serverRows = [{ id: "s1", conversationId: "t1", senderId: "staff1", isStaff: true, text: "Morning!", time: "9:00" }];

  print("before the poll: on screen=" + MESSAGES.length + "  failed=" + failedOnScreen().length);
  await loadMessagesFromServer();
  print("after the poll:  on screen=" + MESSAGES.length + "  failed=" + failedOnScreen().length);

  check(failedOnScreen().length === 1,
        "the failed message SURVIVES the 15-second poll that used to delete it");
  check(failedOnScreen()[0].text === theirWords.text, "and it still says what they wrote");
  check(MESSAGES.some(function (m) { return m.id === "s1"; }),
        "and the server's own messages still arrive");

  // ---------------- 2. and a reload ----------------
  // A reload empties MESSAGES entirely; the store is the only thing left.
  MESSAGES.length = 0;
  await loadMessagesFromServer();
  print("after a reload:  on screen=" + MESSAGES.length + "  failed=" + failedOnScreen().length);
  check(failedOnScreen().length === 1,
        "it survives a RELOAD too - the words are on disk, not just in memory");

  // ---------------- 3. no duplicate if it actually landed ----------------
  // The push reached the server and only the reply was lost. Keeping the local
  // copy would show the member their own message twice.
  serverRows.push({ id: "s2", conversationId: "t1", senderId: "m1", isStaff: false,
                    text: theirWords.text, time: "9:05" });
  await loadMessagesFromServer();
  var sameText = MESSAGES.filter(function (m) { return m.text === theirWords.text; });
  print("once the server has it: copies on screen=" + sameText.length + "  still stored=" + stored().length);
  check(sameText.length === 1, "if it DID land, the member does not see it twice");
  check(stored().length === 0, "and it stops being remembered as unsent");

  // ---------------- 4. retry: success clears it ----------------
  serverRows = [];
  MESSAGES.length = 0;
  var second = { id: "pending-1766100000001", conversationId: "t1", senderId: "m1",
                 senderName: "Jordan Tester", isStaff: false, text: "Can we move Thursday?",
                 time: "Not sent — tap to retry", read: true, failed: true };
  MESSAGES.push(second);
  rememberUnsentMessage(second);

  pushResult = { ok: true, message: { id: "s9", conversationId: "t1", senderId: "m1",
                                      isStaff: false, text: "Can we move Thursday?", time: "9:10" } };
  await retryUnsentMessage(second.id);
  print("after a successful retry: sent=" + pushes.length + "  stored=" + stored().length +
        "  failed on screen=" + failedOnScreen().length);
  check(pushes.length === 1 && pushes[0].body === "Can we move Thursday?",
        "tapping a failed message sends THOSE words again");
  check(failedOnScreen().length === 0, "and it stops being marked failed");
  check(stored().length === 0, "and it is forgotten, so it cannot come back later");

  // ---------------- 5. retry: failure keeps it ----------------
  MESSAGES.length = 0;
  var third = { id: "pending-1766100000002", conversationId: "t1", senderId: "m1",
                senderName: "Jordan Tester", isStaff: false, text: "Still no signal in here",
                time: "Not sent — tap to retry", read: true, failed: true };
  MESSAGES.push(third);
  rememberUnsentMessage(third);
  pushResult = { ok: false };
  await retryUnsentMessage(third.id);
  print("after a FAILED retry: stored=" + stored().length + "  failed on screen=" + failedOnScreen().length);
  check(failedOnScreen().length === 1, "a retry that also fails leaves the words on screen");
  check(stored().length === 1, "and still on disk, so the next attempt can have them");

  // ---------------- 6. one member's unsent words are not another's ----------------
  var before = stored().length;
  CURRENT_MEMBER = { id: "m2", name: "Someone Else" };
  print("as a different member: stored=" + stored().length + " (was " + before + ")");
  check(stored().length === 0, "the store is per member - nobody inherits someone else's draft");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
