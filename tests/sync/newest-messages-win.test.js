// A capped message fetch must keep the NEWEST messages, not the oldest
// (tester T-110).
//
// The bug: one query, `.order("created_at", { ascending: true }).limit(500)`.
// Ordered oldest-first and then cut at 500, so what you get back is the OLDEST
// 500 rows. Under the cap nobody notices. Over it, every new message a member
// receives is invisible - and stays invisible, permanently and silently, since
// the window never moves. A member asks a coach a question and simply never
// sees the answer.
//
// The coach side was worse: admin/app.js ran the same query with NO member
// filter, so the 1000-row cap was spread across every member in the club.
//
// Newest-first alone is not the whole fix either. Newest-first across all of a
// member's threads at once trades the fault for a different one: one busy
// group chat fills the window and a quiet thread comes back EMPTY. So the
// member fetch is per thread.
//
// NOTE: none of this was catchable until 2026-12-11, because the mock accepted
// .order() and .limit() and ignored both. See mock-supabase.js.
var AUTH_MEMBER = { id: "member-1", first_name: "Jordan", last_name: "P" };
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); }

// Comments stripped: these files now EXPLAIN the old query in prose, so a
// search for `ascending: true` hits the note about the bug rather than the bug.
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}
var ADMIN = stripComments(readFile("../../admin/app.js"));
var SYNC_RAW = readFile("../../sync.js");
var SYNC = stripComments(SYNC_RAW);

function seed(conv, n, from) {
  for (var i = 0; i < n; i++) {
    tbl("messages").push({
      id: from + i, conversation_id: conv, kind: "dm", member_id: "member-1",
      program_id: null, sender_id: "member-1", sender_name: "Jordan",
      is_staff: false, body: conv + " #" + (from + i),
      // Zero-padded so string order matches time order, as an ISO stamp does.
      created_at: "2026-01-01T00:00:" + String(from + i).padStart(6, "0") + "Z",
    });
  }
}

(async function () {
  onDevice("phone");

  // --- the cap, exceeded in one thread -------------------------------
  var CAP = Number(/MESSAGES_PER_THREAD = (\d+)/.exec(SYNC)[1]);
  check(CAP > 0, "the per-thread cap is a number (" + CAP + ")");

  SERVER.messages = [];
  seed("dm-member-1", CAP + 40, 1);          // 40 past the cap

  var res = await fetchMessages(["dm-member-1"]);
  check(res.ok, "a fetch over the cap still succeeds");
  check(res.messages.length === CAP, "and comes back capped at " + CAP);

  var texts = res.messages.map(function (m) { return m.text; });
  var newest = "dm-member-1 #" + (CAP + 40);
  var oldest = "dm-member-1 #1";
  check(texts.indexOf(newest) !== -1,
    "THE NEWEST MESSAGE IS IN IT - the whole bug was that it was not, so a "
    + "member never saw a reply sent after the cap was reached");
  check(texts.indexOf(oldest) === -1,
    "and the oldest has rolled out, which is the right end to lose");

  // Still oldest-first within what came back, or the thread renders upside
  // down - the fetch reverses after the newest-first query for exactly this.
  var ordered = texts.every(function (t, i) {
    if (!i) return true;
    return Number(t.split("#")[1]) > Number(texts[i - 1].split("#")[1]);
  });
  check(ordered, "and it still reads oldest to newest, so a thread renders "
    + "top to bottom with no sort in the render");

  // --- a quiet thread is not crowded out by a busy one ---------------
  SERVER.messages = [];
  seed("group-loud", CAP + 200, 1000);      // a busy group chat
  seed("dm-quiet", 3, 1);                   // three old messages, long ago

  var both = await fetchMessages(["group-loud", "dm-quiet"]);
  var quiet = both.messages.filter(function (m) {
    return m.conversationId === "dm-quiet";
  });
  var loud = both.messages.filter(function (m) {
    return m.conversationId === "group-loud";
  });
  check(quiet.length === 3,
    "A QUIET THREAD STILL COMES BACK IN FULL even beside a group chat way "
    + "over the cap - one query newest-first across all threads would have "
    + "returned this one EMPTY, which is the fault that a naive fix trades "
    + "the original one for");
  check(loud.length === CAP, "and the busy thread is capped, not unbounded");

  // --- the source, for the parts a mock cannot reach -----------------
  var fetchFn = SYNC.slice(SYNC.indexOf("async function fetchMessages("));
  fetchFn = fetchFn.slice(0, fetchFn.indexOf("\n}"));
  check(fetchFn.indexOf("ascending: false") !== -1
     && fetchFn.indexOf("ascending: true") === -1,
    "the member fetch orders newest-first and nothing in it still asks for "
    + "oldest-first");
  check(/\.eq\("conversation_id"/.test(fetchFn),
    "and it is scoped to one conversation per query, which is what keeps a "
    + "quiet thread whole");

  var any = await fetchMessages("dm-quiet");
  check(!any.ok && /array/.test(any.reason || ""),
    "a non-array is refused rather than fetching every message unscoped - "
    + "that branch existed, nothing called it, and it ordered its rows its "
    + "own way, which is how the next T-110 would have started");

  var bulk = ADMIN.slice(ADMIN.indexOf("async function loadServerMessages("));
  bulk = bulk.slice(0, bulk.indexOf("\n}"));
  check(bulk.indexOf("ascending: false") !== -1
     && bulk.indexOf("ascending: true") === -1,
    "THE COACH SIDE ORDERS NEWEST-FIRST TOO - it had the same query with no "
    + "member filter at all, so the cap was shared across every member in "
    + "the club and Kelly and Chris would have had no idea");
  check(/SERVER_MESSAGES = \(data \|\| \[\]\)\.slice\(\)\.reverse\(\)/.test(bulk),
    "and reverses back to oldest-first before the render");

  var thread = ADMIN.slice(ADMIN.indexOf("async function loadThreadMessages("));
  thread = thread.slice(0, thread.indexOf("\n}"));
  check(/\.eq\("conversation_id", conversationId\)/.test(thread),
    "a coach opening a thread fetches THAT THREAD - the bulk load is capped "
    + "across the whole club, so a member who has not written recently can "
    + "be missing from it entirely");
  check(/!m\.serverId/.test(thread),
    "and it replaces only that thread's server rows, leaving local ones");

  var open = ADMIN.slice(ADMIN.indexOf("function openAdminThread("));
  open = open.slice(0, open.indexOf("\n}"));
  check(open.indexOf("loadThreadMessages(conversationId)") !== -1,
    "and opening a thread is what triggers it");

  // --- the mock itself, which is what made this testable -------------
  var MOCK = readFile("mock-supabase.js");
  check(/Q\.prototype\.order = function \(col, opt\)/.test(MOCK)
     && /Q\.prototype\.limit = function \(n\)/.test(MOCK),
    "the mock takes order and limit as ARGUMENTS rather than ignoring them - "
    + "it accepted and dropped both until today, which is why a query that "
    + "kept the wrong end of the table passed every test for months");

  SERVER.messages = [];
  tbl("messages").push({ id: 2, conversation_id: "c", created_at: "b" });
  tbl("messages").push({ id: 1, conversation_id: "c", created_at: "a" });
  var one = await SB.from("messages").select("*")
    .order("created_at", { ascending: false }).limit(1);
  check(one.data.length === 1 && one.data[0].created_at === "b",
    "and proves it: newest-first with limit 1 returns the NEWER row, where "
    + "before it returned whichever was inserted first");
})().catch(function (e) {
  // A throw inside the async body used to END THE FILE IN SILENCE: jsc exits 0,
  // the checks after it never print, and run.sh counted what did print as a
  // clean pass. Four real checks sat dead this way (2026-12-11, found while
  // fixing T-110). Loud now.
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
