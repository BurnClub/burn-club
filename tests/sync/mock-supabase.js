// A tiny in-memory Supabase: enough of .from().select/upsert/insert/delete
// Set by a test to stand in for PostgREST's own max-rows ceiling: a cap the
// caller did not ask for, applied silently, with no error and nothing in the
// response to say it happened. null means no ceiling.
var MOCK_MAX_ROWS = null;
// Set by a test to make one table fail, so code can be checked for what it
// says when it does not know, rather than only when it does.
//
// READS AND WRITES BOTH, since 2026-12-20. It used to be reads only — the
// check sat after the insert/delete branches in `then` and nowhere near
// upsert or maybeSingle — so a test could not make a SEND fail, only a poll.
// A table that is unreachable is unreachable in both directions, and the half
// that was missing is exactly the half T-136's push paths needed.
var FAIL_TABLE = null;
function mockFailure(t) {
  if (!FAIL_TABLE || t !== FAIL_TABLE) return null;
  return { data: null, error: { message: "mock failure on " + t } };
}
// to drive the real sync.js. The "server" is shared; each "device" gets its
// own localStorage, which is the thing that differed between phone and PC.
var SERVER = {};
function tbl(n) { return SERVER[n] = SERVER[n] || []; }
function Q(table) { this.t = table; this.eqs = null; }
function matchesEqs(q, row) {
  if (!q.eqs) return true;
  return q.eqs.every(function (p) { return row[p[0]] === p[1]; });
}
// The second argument is NOT ignored. `{ count: "exact" }` is how a caller
// asks the server how many rows exist, which is the only way to tell a page
// the server truncated from a page that is simply short - and a mock that
// drops the option would let that code pass a test it never ran (run 22).
Q.prototype.select = function (cols, opts) {
  this.op = "select";
  if (opts && opts.count) this.wantCount = opts.count;
  return this;
};
// ORDER AND LIMIT ARE REAL HERE (2026-12-11, tester T-110).
//
// Both were `return this` - accepted and ignored - which made an entire class
// of bug structurally uncatchable: `.order("created_at", {ascending: true})
// .limit(500)` keeps the OLDEST 500 rows, so once a table passed the limit
// every new row became invisible. The mock returned everything in insertion
// order and every test passed. A mock that ignores a clause cannot fail a
// query that uses it wrongly.
Q.prototype.order = function (col, opt) {
  (this.ords = this.ords || []).push([col, !opt || opt.ascending !== false]);
  return this;
};
// Filters ACCUMULATE. This used to overwrite, so a query narrowed by two
// columns - .eq("member_id",…).eq("kind","coach") - silently kept only the
// last one and matched far more rows than the real client would. Nothing
// exercised it until pushReplace() started deleting by a composite identity
// (tester T-100); a mock that is wrong in the permissive direction is the
// kind that lets a destructive bug pass.
Q.prototype.eq = function (col, val) { (this.eqs = this.eqs || []).push([col, val]); return this; };
Q.prototype.in = function (col, vals) { this.inf = [col, vals]; return this; };
Q.prototype.limit = function (n) { this.lim = n; return this; };
Q.prototype.maybeSingle = function () {
  var bad = mockFailure(this.t);
  if (bad) return Promise.resolve(bad);
  // After an insert, "the single row" is the one just written — that is what
  // .insert().select().maybeSingle() means, and what pushMessage reads back.
  var r = this.op === "insert" ? (this.inserted[this.inserted.length - 1] || null)
                               : (tbl(this.t)[0] || null);
  return Promise.resolve({ data: r, error: null });
};
Q.prototype.upsert = function (rows, opt) {
  var bad = mockFailure(this.t);
  if (bad) return Promise.resolve({ error: bad.error });
  var keys = (opt && opt.onConflict || "").split(",");
  var arr = tbl(this.t);
  (Array.isArray(rows) ? rows : [rows]).forEach(function (row) {
    var i = arr.findIndex(function (x) { return keys.every(function (k) { return x[k] === row[k]; }); });
    if (i >= 0) arr[i] = Object.assign({}, arr[i], row); else arr.push(Object.assign({}, row));
  });
  return Promise.resolve({ error: null });
};
// Returns the query, not a promise, so .insert().select().maybeSingle()
// chains the way the real client does. Still awaitable on its own: `then`
// below resolves it. Rows get an id because the real table has an identity
// column and the client reads it back.
Q.prototype.insert = function (rows) {
  var a = tbl(this.t);
  this.op = "insert";
  // Nothing reaches a table that is failing. Without this the rows landed and
  // only the REPLY errored, which is a different bug from the one being tested.
  if (mockFailure(this.t)) { this.inserted = []; return this; }
  this.inserted = (Array.isArray(rows) ? rows : [rows]).map(function (r) {
    var row = Object.assign({ id: a.length + 1, created_at: new Date().toISOString() }, r);
    a.push(row);
    return row;
  });
  return this;
};
Q.prototype.delete = function () { this.op = "delete"; return this; };
Q.prototype.then = function (res) {
  var self = this;
  var bad = mockFailure(this.t);
  if (bad) return Promise.resolve(this.op === "insert" || this.op === "delete"
    ? { error: bad.error } : bad).then(res);
  if (this.op === "insert") {
    return Promise.resolve({ data: this.inserted.slice(), error: null }).then(res);
  }
  if (this.op === "delete") {
    // Both filters, not just .eq(). Until 2026-11-26 this ignored .in(), so a
    // delete scoped to a handful of ids removed every row the member had and
    // looked identical to a blanket one - which is precisely the difference
    // the session-note removal turns on (tester T-20).
    SERVER[this.t] = tbl(this.t).filter(function (r) {
      var hit = matchesEqs(self, r)
             && (!self.inf || self.inf[1].indexOf(r[self.inf[0]]) !== -1);
      return !hit;
    });
    return Promise.resolve({ error: null }).then(res);
  }
  if (FAIL_TABLE && this.t === FAIL_TABLE) {
    return Promise.resolve({ data: null, error: { message: "mock failure on " + this.t } }).then(res);
  }
  var rows = tbl(this.t).slice();
  rows = rows.filter(function (r) { return matchesEqs(self, r); });
  if (this.inf) rows = rows.filter(function (r) { return self.inf[1].indexOf(r[self.inf[0]]) !== -1; });
  // Order BEFORE limit, which is the order the real server applies them in and
  // the whole point of the exercise: the two together decide WHICH rows you
  // get, not just how they are arranged.
  if (this.ords) {
    this.ords.slice().reverse().forEach(function (o) {
      var col = o[0], asc = o[1];
      rows.sort(function (a, b) {
        var x = a[col], y = b[col];
        // A row missing the column keeps its place rather than sorting to one
        // end: Array.prototype.sort is stable, so returning 0 leaves it be.
        if (x === y || x === undefined || y === undefined || x === null || y === null) return 0;
        return (x < y ? -1 : 1) * (asc ? 1 : -1);
      });
    });
  }
  // Counted BEFORE the limit, as the server does: the count is about the table,
  // the rows are about the page.
  var total = rows.length;
  // A server-side ceiling the caller never asked for and cannot see in the
  // response, which is the thing that made T-117 come back. Tests set
  // MOCK_MAX_ROWS to stand in for PostgREST's own max-rows setting.
  if (typeof MOCK_MAX_ROWS === "number" && rows.length > MOCK_MAX_ROWS) {
    rows = rows.slice(0, MOCK_MAX_ROWS);
  }
  if (typeof this.lim === "number") rows = rows.slice(0, this.lim);
  var out = { data: rows, error: null };
  if (this.wantCount) out.count = total;
  return Promise.resolve(out).then(res);
};
var SB = { from: function (t) { return new Q(t); } };

// Per-device storage, swapped between "phone" and "pc".
function Store() {}
Store.prototype.getItem = function (k) { return Object.prototype.hasOwnProperty.call(this, k) ? this[k] : null; };
Store.prototype.setItem = function (k, v) { this[k] = String(v); };
Store.prototype.removeItem = function (k) { delete this[k]; };
var DEVICES = { phone: new Store(), pc: new Store() };
var localStorage = DEVICES.phone;
function onDevice(name) { localStorage = DEVICES[name]; }

// Listeners are kept so a test can fire "online"/"offline" the way a phone
// does; navigator.onLine is what sync.js reads to tell a dead connection apart
// from a server that is refusing us.
var LISTENERS = {};
var window = {
  addEventListener: function (name, fn) { (LISTENERS[name] = LISTENERS[name] || []).push(fn); },
};
function fireEvent(name) { (LISTENERS[name] || []).forEach(function (fn) { fn(); }); }
var navigator = { onLine: true };
function setTimeout() {}  function clearTimeout() {}
var console = { warn: function () {}, log: print };
var AUTH_MEMBER = { id: "chris" };
// supabase-client.js:379 declares this and index.html loads that file before
// sync.js, so it is a real global there. The content read path reads it to tell
// a rolling program from a structured one.
var AUTH_PROGRAM = null;
var CURRENT_MEMBER = { id: "chris" };
function memberKey(b) { return b + "-" + CURRENT_MEMBER.id; }
var COMPLETIONS_STORAGE_KEY="c", CHECKIN_STORAGE_KEY="ck", DAILY_STATS_STORAGE_KEY="ds",
    MY_HABITS_STORAGE_KEY="h", SHOWCASED_PRS_KEY="prs", BENCHMARK_RESULTS_STORAGE_KEY="b",
    HABIT_CHECKS_STORAGE_KEY="hc", NOTEBOOK_NOTES_KEY="nb", SESSION_NOTES_KEY="sn",
    THEME_KEY="theme", TOUR_SEEN_KEY="tour", CHECKIN_ENABLED_KEY="cke", CHECKIN_DISMISS_KEY="ckd",
    NOTIF_PREFS_KEY="np", WEARABLE_STORAGE_KEY="w", LIVE_HEALTH_PROFILES_KEY="hp",
    SCHEDULED_ITEMS_STORAGE_PREFIX="sched-",
    // Every key sync.js names has to exist here too. SAVED_WORKOUTS_KEY was
    // added to sync.js on 2026-11-04 and not to this file, and seven of the
    // ten tests crashed on hydrate's first line for two weeks without anyone
    // noticing (tester finding T-8, 2026-11-11).
    SAVED_WORKOUTS_KEY="sw", MY_EQUIPMENT_KEY="eq";
var HABIT_CHECKS = {}, NOTEBOOK_NOTES = { coach: [], other: [] }, SESSION_NOTES = {};
// Session notes the member removed, waiting to be removed on the server too
// (tester T-20). Declared here because sync.js names them, same rule as every
// key above: a name sync.js uses and this file does not have is the T-8 hole.
// session-note-removal.test.js replaces these with the real ones from app.js.
var SESSION_NOTE_DELETES_KEY = "snd";
var SESSION_NOTE_DELETES = [];
function saveSessionNoteDeletes() {
  localStorage.setItem(memberKey(SESSION_NOTE_DELETES_KEY), JSON.stringify(SESSION_NOTE_DELETES));
}
function loadHealthProfiles() { return {}; }
var TOASTS = [];
function showToast(msg) { TOASTS.push(msg); }
