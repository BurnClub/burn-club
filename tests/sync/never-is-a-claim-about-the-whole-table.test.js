// T-117 and T-118, both in the coach's app.
//
// T-117: the member roster derived "last active" by selecting EVERY completion
// row the gym has ever recorded — `select("member_id,performed_on")`, no order,
// no limit — and keeping the newest per member on the client. Slow is the least
// of it. PostgREST applies its own max-rows cap and returns the truncated page
// with NO error, so once the table passes that cap the column starts reading
// "Never" for members who trained this morning. The same shape as T-110, which
// kept the oldest 1000 messages for the same reason, and the same silence.
//
// "Never" is the word a coach acts on: it means "this person has not started".
// Being wrong about it is the whole harm, so the fix is two things — bound the
// scan newest-first so a cap can only cost us the people quiet longest, and
// stop claiming "Never" when all we know is "nothing in the window we read".
//
// T-118: the activity feed and the community list dropped member-authored text
// straight into innerHTML. Inert today — both arrays are empty seeds — but
// their own comments say completions are the next slice of admin to move onto
// the backend, and the thing at risk is the page holding a STAFF session.
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); }

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}
var ADMIN_RAW = readFile("../../admin/app.js");
var ADMIN = stripComments(ADMIN_RAW);

function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
  throw new Error("unbalanced braces from " + from);
}
function liftAdmin(name) {
  var at = ADMIN_RAW.indexOf("\nfunction " + name + "(");
  if (at < 0) at = ADMIN_RAW.indexOf("\nasync function " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from admin/app.js");
  // Returned as-is: `function f() {}` and `async function f() {}` both eval
  // as declarations, so nothing needs rewriting.
  return braceMatch(ADMIN_RAW, at + 1);
}

// A cap small enough to cross in a test. The lifted function reads these by
// name at call time, so these stand in for the shipped values.
var ACTIVITY_SCAN_ROWS = 5;
var HABIT_SCAN_ROWS = 4;
var ACTIVITY_SCAN_FLOOR = null;

var ADMIN_STAFF = { id: "coach" };
var REAL_MEMBERS = [];
var MEMBERS = [];
var SERVER_PROGRAMS = [];
var WARNINGS = [];
console = { warn: function () { WARNINGS.push([].slice.call(arguments).join(" ")); }, log: print };
function renderMemberTable() {}
function loadCoachNotes() {}
function loadAuthEvents() {}
function programHasVariants() { return false; }
function isActiveMember() { return true; }
function liveMemberGaps() { return []; }

eval(liftAdmin("esc"));
eval(liftAdmin("adminMessagingLive"));
eval(liftAdmin("realMemberName"));
eval(liftAdmin("lastActiveLabel"));
eval(liftAdmin("loadRealMembers"));

function seedMember(id, first) {
  tbl("members").push({ id: id, email: first + "@x.com", first_name: first, last_name: "T",
    program_id: null, start_date: null, access: null, role: "member",
    member_since: "", badge: "", last_seen: null, last_seen_agent: "" });
}
function seedCompletion(memberId, day) {
  tbl("completions").push({ member_id: memberId, performed_on: day });
}

(async function () {
  // ---- a table far bigger than the scan ----
  // Dana trained TODAY. Her row is one of the newest in the table, so a
  // newest-first scan must find it however big the table gets.
  // Mo last trained long ago and falls outside the window entirely.
  seedMember("dana", "Dana");
  seedMember("mo", "Mo");
  seedMember("sam", "Sam");          // never trained at all
  seedCompletion("mo", "2026-01-02");
  seedCompletion("mo", "2026-01-03");
  seedCompletion("dana", "2026-12-15");
  seedCompletion("dana", "2026-12-14");
  seedCompletion("dana", "2026-12-13");
  seedCompletion("dana", "2026-12-12");
  seedCompletion("dana", "2026-12-11");
  seedCompletion("dana", "2026-12-10");
  print("completions in table: " + tbl("completions").length + ", scan cap " + ACTIVITY_SCAN_ROWS);

  await loadRealMembers();
  var byId = {};
  MEMBERS.forEach(function (m) { byId[m.id] = m; });
  print("dana lastActive=" + byId.dana.lastActive
        + "  mo=" + byId.mo.lastActive
        + "  sam=" + byId.sam.lastActive
        + "  floor=" + ACTIVITY_SCAN_FLOOR);

  check(byId.dana.lastActive === "2026-12-15",
        "a member who trained today is found however big the completions table is");
  check(ACTIVITY_SCAN_FLOOR === "2026-12-11",
        "and the scan records how far back it actually reached");

  // This is the harm, stated exactly: Mo trained, and the old code said Never.
  check(byId.mo.lastActive === null, "a member outside the window has no date to show");
  check(/Nothing since/.test(lastActiveLabel(byId.mo.lastActive)),
        "but the column says 'Nothing since' rather than the word a coach acts on");
  check(!/>Never</.test(lastActiveLabel(byId.mo.lastActive)),
        "and never claims Never off a truncated scan");
  check(/Dec 11/.test(lastActiveLabel(byId.mo.lastActive)),
        "and names the day it read back to, so the claim can be checked");

  // ---- a table the scan reads whole ----
  // Now "Never" is the truth and must still be said: a member who has not
  // started is the single thing worth seeing from across the room.
  tbl("completions").length = 0;
  seedCompletion("dana", "2026-12-15");
  ACTIVITY_SCAN_FLOOR = "stale value from the previous run";
  await loadRealMembers();
  byId = {};
  MEMBERS.forEach(function (m) { byId[m.id] = m; });
  print("short scan        floor=" + ACTIVITY_SCAN_FLOOR
        + "  sam=" + lastActiveLabel(byId.sam.lastActive).replace(/<[^>]*>/g, ""));
  check(ACTIVITY_SCAN_FLOOR === null, "a scan that read the whole table records no floor");
  check(/>Never</.test(lastActiveLabel(byId.sam.lastActive)),
        "and a member who has genuinely never trained still reads Never");
  check(byId.dana.lastActive === "2026-12-15", "while a real date is unaffected");

  // ---- the newest per member, not the first row that happens to arrive ----
  tbl("completions").length = 0;
  seedCompletion("dana", "2026-03-01");
  seedCompletion("dana", "2026-09-09");
  seedCompletion("dana", "2026-05-05");
  await loadRealMembers();
  byId = {};
  MEMBERS.forEach(function (m) { byId[m.id] = m; });
  check(byId.dana.lastActive === "2026-09-09", "the date shown is the newest, not whichever row came first");

  // ---- a ceiling WE did not set: T-117 coming back underneath its own fix ----
  // PostgREST applies its own max-rows and returns a short page with no error.
  // The original test for "did the scan come back full?" compared against our
  // own limit, so a server ceiling BELOW that limit made the safety net
  // unreachable: the page is short, so the code concludes it read everything,
  // and goes back to saying "Never" about members who trained this week. The
  // fix it was supposed to be was still in the file the whole time.
  tbl("completions").length = 0;
  seedCompletion("mo", "2026-01-02");
  seedCompletion("dana", "2026-12-15");
  seedCompletion("dana", "2026-12-14");
  seedCompletion("dana", "2026-12-13");
  seedCompletion("dana", "2026-12-12");
  seedCompletion("dana", "2026-12-11");
  seedCompletion("dana", "2026-12-10");
  seedCompletion("dana", "2026-12-09");
  MOCK_MAX_ROWS = 2;                    // the server's ceiling, not ours
  ACTIVITY_SCAN_FLOOR = null;
  await loadRealMembers();
  byId = {};
  MEMBERS.forEach(function (m) { byId[m.id] = m; });
  print("server ceiling 2  rows read=2 of " + tbl("completions").length
        + "  floor=" + ACTIVITY_SCAN_FLOOR
        + "  mo=" + lastActiveLabel(byId.mo.lastActive).replace(/<[^>]*>/g, ""));
  check(ACTIVITY_SCAN_FLOOR !== null,
    "a page cut short by the SERVER's ceiling is still recognised as truncated "
    + "- the old test compared against our own limit and could never fire");
  check(/Nothing since/.test(lastActiveLabel(byId.mo.lastActive)),
    "so a member outside the window still avoids the word Never when the "
    + "ceiling is lower than the limit we asked for");
  MOCK_MAX_ROWS = null;

  // ---- not knowing is not the same as none ----
  tbl("completions").length = 0;
  seedCompletion("dana", "2026-12-15");
  FAIL_TABLE = "completions";
  ACTIVITY_SCAN_FLOOR = null;
  await loadRealMembers();
  byId = {};
  MEMBERS.forEach(function (m) { byId[m.id] = m; });
  print("query failed      sam=" + lastActiveLabel(byId.sam.lastActive).replace(/<[^>]*>/g, ""));
  check(/Unknown/.test(lastActiveLabel(byId.sam.lastActive)),
    "a failed activity query reads Unknown, not Never - a request that never "
    + "answered tells you nothing about whether anybody trained");
  check(!/>Never</.test(lastActiveLabel(byId.sam.lastActive)),
    "and does not put a confident word on top of a failure");
  FAIL_TABLE = null;
  await loadRealMembers();
  check(/>Never</.test(lastActiveLabel(null)),
    "and the next successful load clears it, so one failure does not stick "
    + "to the roster for the rest of the session");

  // ---- the habit scan is bounded and says so when it fills ----
  WARNINGS = [];
  for (var i = 0; i < 6; i++) tbl("member_habits").push({ member_id: "dana", label: "habit " + i });
  await loadRealMembers();
  print("habit cap         warnings=" + JSON.stringify(WARNINGS));
  check(WARNINGS.some(function (w) { return /member_habits hit the scan cap/.test(w); }),
        "a habit scan that fills its page says so instead of quietly dropping habits");

  // ---- the queries themselves ----
  var load = stripComments(liftAdmin("loadRealMembers"));
  var completionsQuery = load.slice(load.indexOf('from("completions")'), load.indexOf('from("member_habits")'));
  check(/\.limit\(ACTIVITY_SCAN_ROWS\)/.test(completionsQuery),
        "the completions scan is bounded in the source, not only in this test");
  check(/ascending: false/.test(completionsQuery),
        "and ordered newest-first, so a cap costs the quietest members and not the busiest");
  check(/from\("member_habits"\)[\s\S]*?\.limit\(HABIT_SCAN_ROWS\)/.test(load),
        "and the habit scan is bounded too");

  // ---------------- T-118: member text in a coach's page ----------------
  // The escaper itself, then every place that was dropping live text in raw.
  check(esc('<script>alert(1)</script>') === "&lt;script&gt;alert(1)&lt;/script&gt;",
        "esc() neutralises a script tag");
  check(esc('" onerror="x') === "&quot; onerror=&quot;x",
        "and the quotes that break out of an attribute");

  // Line-by-line rather than a blanket scan: admin has 400-odd interpolations
  // and almost all of them are literal class names. These four are the ones
  // that carry text a MEMBER wrote into a page holding a STAFF session.
  var feedRows = ADMIN.split("\n").filter(function (l) { return /activity-feed-text/.test(l); });
  check(feedRows.length === 2, "both activity-feed rows are still there to check");
  check(feedRows.every(function (l) { return /\$\{esc\(a\.memberName\)\}/.test(l); }),
        "the activity feed escapes the member's name");
  check(feedRows.every(function (l) { return /\$\{esc\(a\.workoutTitle\)\}/.test(l); }),
        "and the workout title");
  var postRow = ADMIN.split("\n").filter(function (l) { return /post-member/.test(l); });
  check(postRow.length === 1 && /\$\{esc\(p\.member\)\}/.test(postRow[0])
        && /\$\{esc\(p\.content\)\}/.test(postRow[0]),
        "the community list escapes the poster and the post");
  // T-118 run 2: the escapes above were put on the member-AUTHORED fields and
  // the rest of each row was left alone. Two fields per activity template were
  // still raw - the member id inside a quoted attribute, and the time, which
  // is the one that stops being a hardcoded seed string the day the feed goes
  // live. Found by the tester reading the templates I had already "finished".
  var memberIdAttrs = ADMIN.split("\n").filter(function (l) { return /data-member-id="/.test(l); });
  check(memberIdAttrs.length >= 2,
    "found " + memberIdAttrs.length + " data-member-id attributes to check");
  check(memberIdAttrs.every(function (l) { return /data-member-id="\$\{esc\(/.test(l); }),
    "every data-member-id is escaped - it sits inside a quoted attribute, so a "
    + "raw value there escapes the quote, not just the element");
  var timeCells = ADMIN.split("\n").filter(function (l) { return /activity-feed-time/.test(l); });
  check(timeCells.length >= 2, "found " + timeCells.length + " activity-feed-time cells to check");
  check(timeCells.every(function (l) { return /\$\{esc\(/.test(l); }),
    "every activity-feed-time is escaped");
  check(/&quot;/.test(esc('" onerror="x')) && /&#39;/.test(esc("' onerror='x")),
    "and esc() covers BOTH quote characters, which is what an attribute needs");

  // Found by reading outwards from the tester's note rather than from the
  // report itself: the health-profile readout is built as a string and handed
  // straight to innerHTML, and every field in it is typed by the member.
  var health = stripComments(liftAdmin("renderHealthProfileReadout"));
  var rawPushes = health.split("\n").filter(function (l) {
    // Only the fields that come off the profile object. The "Updated <date>"
    // line interpolates a browser-formatted Date and carries nothing a member
    // typed, so requiring esc() on it would be noise, not safety.
    return /lines\.push\(/.test(l) && /\$\{/.test(l) && !/\$\{esc\(/.test(l)
        && /profile\.|healthProfileLabel\(/.test(l);
  });
  if (rawPushes.length) print("        " + rawPushes.join("\n        "));
  check(rawPushes.length === 0,
    "every field in the health-profile readout is escaped - it goes into "
    + "innerHTML and Injuries/Limitations is member-typed free text");

  var circuitRow = ADMIN.split("\n").filter(function (l) { return /top-circuit-row/.test(l); });
  check(circuitRow.length === 1 && /\$\{esc\(c\.title\)\}/.test(circuitRow[0]),
        "and the top-circuits list escapes the workout title");

  // The feeds are empty seeds today, so none of the above can be caught by
  // running the app. That is the reason to check the source: the fix has to
  // already be in place on the day someone wires these to the real tables.
  check(/const ACTIVITY_FEED_SEED = \[\s*\];/.test(stripComments(readFile("../../admin/data.js"))),
        "and the feed is still an empty seed, so this is hardening and not a live fix");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
