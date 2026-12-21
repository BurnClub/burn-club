// A completion the member deleted must not come back from the server
// (tester T-112).
//
// `completions` was upsert-only. sync.js had four `.delete()` calls and every
// one of them was in pushReplace or pushSessionNotes, so there was no way at
// all to remove a completion from the server. A member who ticked off a
// scheduled cardio session and then deleted that session watched the workout
// leave their log - and get handed straight back at the next sign-in, points
// and minutes included, with no card left on the calendar to explain it.
// Deleting it again did exactly the same thing.
//
// The local half was fixed in v142: saveCompletions(removedIds) names the id
// so the merge cannot read it back off the disk. That is why this file asserts
// against THE SERVER, which is the half that was missing - the v142 test
// asserted only against the local disk copy, which is how this survived.
var AUTH_MEMBER = { id: "member-1", first_name: "Jordan", last_name: "P" };
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); }
var SYNC = readFile("../../sync.js");
var APP = readFile("../../app.js");
var CODE = SYNC.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

var COMPLETION_DELETES = [];
var DELETES_DISK = [];
// Faithful to app.js's saveCompletionDeletes, which goes through
// mergeStoredIdList: a UNION of what is on disk and what this page holds,
// MINUS the ids named as settled. Modelling it as a plain filter made the
// stub do the settling itself, so the test could not tell whether sync.js
// settled anything - which it could not, and still passed.
function saveCompletionDeletes(settled) {
  var gone = settled || [];
  var union = DELETES_DISK.concat(COMPLETION_DELETES).filter(function (id, i, a) {
    return a.indexOf(id) === i && gone.indexOf(id) === -1;
  });
  COMPLETION_DELETES = union;
  DELETES_DISK = union.slice();
}

(async function () {
  onDevice("phone");

  // The member's history as the server holds it: two workouts, one of them a
  // ticked-off cardio session, with weights and a note hanging off the other.
  SERVER.completions = [
    { id: 1, member_id: "member-1", client_id: "local-keep", title: "BACK/BICEPS", performed_on: "2026-12-10" },
    { id: 2, member_id: "member-1", client_id: "local-doomed", title: "Spin class", performed_on: "2026-12-11" },
  ];
  SERVER.lifts = [
    { id: 1, member_id: "member-1", completion_client_id: "local-keep", exercise_id: "row", set_number: 1, weight: 40 },
    { id: 2, member_id: "member-1", completion_client_id: "local-doomed", exercise_id: "row", set_number: 1, weight: 20 },
  ];
  SERVER.session_notes = [
    { member_id: "member-1", completion_client_id: "local-keep", body: "felt strong" },
    { member_id: "member-1", completion_client_id: "local-doomed", body: "easy spin" },
  ];

  // The member deletes the scheduled session. Locally the completion goes and
  // is named to the merge; the tombstone is what the push acts on.
  localStorage.setItem(memberKey(COMPLETIONS_STORAGE_KEY), JSON.stringify([
    { id: "local-keep", title: "BACK/BICEPS", date: "2026-12-10", minutes: 45 },
  ]));
  COMPLETION_DELETES = ["local-doomed"];
  DELETES_DISK = ["local-doomed"];        // as a real page would have it

  var ok = await pushStore("completions");
  check(ok === true, "the push succeeds");

  var left = tbl("completions").map(function (r) { return r.client_id; });
  check(left.indexOf("local-doomed") === -1,
    "THE DELETED WORKOUT IS GONE FROM THE SERVER - this is the whole finding: "
    + "the row survived every push, so the next pull handed it back with its "
    + "points and the member deleted it again, for ever");
  check(left.indexOf("local-keep") !== -1,
    "and the workout they kept is untouched");

  // The cascade that looks like it covers the weights does not fire: sync.js
  // never writes completion_id, so lifts are linked by completion_client_id
  // and completion_id is always null.
  var lifts = tbl("lifts").map(function (r) { return r.completion_client_id; });
  check(lifts.indexOf("local-doomed") === -1,
    "ITS WEIGHTS GO WITH IT - `lifts.completion_id on delete cascade` never "
    + "fires, because sync.js only ever writes completion_client_id, so the "
    + "weights would have outlived the workout as orphans");
  check(lifts.indexOf("local-keep") !== -1, "and the other workout keeps its weights");

  var notes = tbl("session_notes").map(function (r) { return r.completion_client_id; });
  check(notes.indexOf("local-doomed") === -1,
    "and its session note goes too - session_notes has no foreign key to "
    + "completions at all, so nothing else would ever have removed it");
  check(notes.indexOf("local-keep") !== -1, "while the other note stays");

  check(COMPLETION_DELETES.indexOf("local-doomed") === -1
     && DELETES_DISK.indexOf("local-doomed") === -1,
    "THE TOMBSTONE IS SETTLED BY NAME once the server has taken it - the save "
    + "unions with what is on disk, so a bare call would read the id straight "
    + "back off it and re-send the delete on every push for ever. That exact "
    + "trap cost a day on T-20's fix");

  // --- a second push must not be a second deletion ---------------------
  var again = await pushStore("completions");
  check(again === true && tbl("completions").length === 1,
    "pushing again with an empty tombstone list changes nothing - an `.in()` "
    + "on an empty array is a query whose meaning depends on the client, and "
    + "this is the one place that must never be open to interpretation");

  // --- a failure leaves the tombstone alone ----------------------------
  SERVER.completions.push({ id: 3, member_id: "member-1", client_id: "local-fails", title: "Swim", performed_on: "2026-12-12" });
  COMPLETION_DELETES = ["local-fails"];
  DELETES_DISK = ["local-fails"];
  var realFrom = SB.from;
  SB.from = function (t) {
    var q = realFrom(t);
    if (t === "completions") {
      var realThen = q.then.bind(q);
      q.then = function (res) {
        if (q.op === "delete") return Promise.resolve({ error: { message: "network died" } }).then(res);
        return realThen(res);
      };
    }
    return q;
  };
  var failed = await pushStore("completions");
  SB.from = realFrom;
  check(failed === false, "a failed delete fails the push rather than reporting success");
  check(COMPLETION_DELETES.indexOf("local-fails") !== -1,
    "AND THE TOMBSTONE SURVIVES, so the deletion is retried - settling it on "
    + "a failure would lose the member's deletion silently and for good");

  // --- the order, which a mock cannot check ----------------------------
  var fn = CODE.slice(CODE.indexOf("async function clearDeletedCompletions("));
  fn = fn.slice(0, fn.indexOf("\n}"));
  var liftsAt = fn.indexOf('scoped("lifts"');
  var notesAt = fn.indexOf('scoped("session_notes"');
  var doneAt = fn.indexOf('scoped("completions"');
  check(liftsAt > -1 && notesAt > -1 && doneAt > -1 && liftsAt < doneAt && notesAt < doneAt,
    "CHILDREN FIRST - a half-done delete should leave the workout standing, "
    + "not leave weights and a note pointing at nothing");
  check(/\.eq\("member_id", AUTH_MEMBER\.id\)/.test(fn),
    "every one of those deletes is scoped to the signed-in member, belt and "
    + "braces over the RLS policy");
  check(/if \(!gone\.length\) return true;/.test(fn),
    "and none of them is issued with an empty id list");

  // pushStoreOnce, not pushStore: T-136's fix split the entry point off as a
  // four-line wrapper (it clears the store's sync error on a clean push, which
  // has to happen under the STORE name, not the table name). This pin wants the
  // BODY, and slicing from "async function pushStore(" now stops at the end of
  // the wrapper — which is a pin that passes by looking at the wrong function.
  var push = CODE.slice(CODE.indexOf("async function pushStoreOnce("));
  push = push.slice(0, push.indexOf("\n}"));
  check(/name === "completions" && !\(await clearDeletedCompletions\(\)\)/.test(push),
    "the deletions run BEFORE the upsert, and the generic path below still "
    + "does the pushing - a second copy of the completions-and-lifts wiring "
    + "would be one more thing to keep in step");

  // The queueSync does double duty, and the second job is the one that is
  // easy to delete by accident. keepsLocalEdit() is
  //   stillDirty.has(name) && (hadPulled(name) || !REPLACE_STORES.has(name))
  // and `completions` is not a replace store, so a DIRTY completions store
  // makes the pull skip it and keep this device's copy. Without the queueSync
  // the store is clean, the next pull runs before the push, and the deleted
  // workout reappears in the member's log until the push finally lands.
  var remove = APP.slice(APP.indexOf("function removeScheduledItem("));
  remove = remove.slice(0, remove.indexOf("\n}"));
  check(/queueSync\("completions"\)/.test(remove),
    "removeScheduledItem queues the completions sync - which both sends the "
    + "deletion AND marks the store dirty, and a dirty non-replacing store is "
    + "one the pull leaves alone, so the row cannot come back in the window "
    + "between the delete and the push");

  check(/COMPLETION_DELETES\.indexOf\(item\.completedId\) === -1/.test(APP)
     && /saveCompletionDeletes\(\);/.test(APP),
    "removeScheduledItem records the tombstone rather than trying to delete "
    + "then and there - a member on gym wifi may be offline, and a deletion "
    + "that only works online is not a deletion");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
