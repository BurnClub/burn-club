// A programme or folder built in admin must arrive at the server in the shape
// the database actually has.
//
// Until 2026-12-30 admin never wrote either one. It had a single DELETE and two
// reads against `programs`, and not one call touching `folders`, so anything
// staff built existed in that browser and nowhere else.
//
// That is a wall, not untidiness. workouts.program_id and workouts.folder_id
// are both foreign keys, so publishing a workout into a programme the server
// has never seen fails outright:
//
//   insert or update on table "workouts" violates foreign key constraint
//   "workouts_program_id_fkey"
//
// Chris hit that building the trial weeks and the only way through was INSERT
// statements run by hand.
//
// THE HAZARD THIS TEST EXISTS FOR is that admin's objects and the database
// columns use different names for the same things - scheduleType vs
// schedule_type, a folder's `program` vs program_id, its `live` vs is_live.
// Every one of those is a silent failure: the row still inserts, just with a
// null where the value should have been. Nothing throws, and the damage only
// shows up later as a workout that will not publish or a folder that is not
// live.
//
// So the column lists are not written out here by hand. They are READ FROM THE
// SEED, which is what actually built the live database - if a live publish and
// a reseed ever disagree about a column, this fails.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var ROOT = "/Users/vogel/Desktop/Claude Projects/Burn Club App/";
var SRC = read(ROOT + "admin/data.js");
function lift(name) {
  var start = SRC.indexOf("function " + name + "(");
  if (start < 0) { print("  FAIL  could not find " + name); quit(1); }
  var depth = 0, end = -1;
  for (var i = SRC.indexOf("{", start); i < SRC.length; i++) {
    if (SRC[i] === "{") depth++;
    else if (SRC[i] === "}") { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  return SRC.slice(start, end);
}
eval(lift("programToRow"));
eval(lift("folderToRow"));

// ---- the columns the seed actually writes -----------------------------------
var SEED = read(ROOT + "supabase/03-seed-content.sql");
function seedColumns(table) {
  var m = SEED.match(new RegExp("insert into " + table + " \\(([a-z_, ]*)\\)"));
  if (!m) { print("  FAIL  no insert into " + table + " in the seed"); quit(1); }
  return m[1].split(",").map(function (c) { return c.trim(); }).sort();
}
function keysOf(o) { return Object.keys(o).sort(); }
function same(a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }

var rolling = { id: "p1", name: "Burn Club", color: "blue", status: "active",
                scheduleType: "rolling", memberCount: 12, circuitsPerWeek: 3,
                description: "Three a week" };
// circuitsPerWeek is deliberately set on this STRUCTURED programme, because
// admin really does that: app.js:5643 copies workoutsPerWeek into it when a
// structured programme is imported. Without it here the schedule-type guard
// below is never actually exercised - the fixture would pass whether the guard
// existed or not, which is a test that proves nothing.
var structured = { id: "p2", name: "30 Minute Burn", color: "yellow", status: "active",
                   scheduleType: "structured", memberCount: 4, durationWeeks: 8,
                   workoutsPerWeek: 5, circuitsPerWeek: 5, description: "Eight weeks" };

check(same(keysOf(programToRow(rolling)), seedColumns("programs")),
      "a programme row has exactly the columns the seed writes");
check(same(keysOf(folderToRow({ id: "f1", name: "Week 1", program: "p2" })), seedColumns("folders")),
      "a folder row has exactly the columns the seed writes");

// ---- the renames, each one a silent failure if wrong -------------------------
var r = programToRow(rolling);
check(r.schedule_type === "rolling", "scheduleType becomes schedule_type");
check(r.circuits_per_week === 3, "circuitsPerWeek becomes circuits_per_week");
check(r.duration_weeks === null, "and a rolling programme leaves duration_weeks null");
check(r.color === "blue", "colour survives");
check(!("memberCount" in r) && !("member_count" in r),
      "memberCount is NOT sent - it is counted from members, not stored");

var st = programToRow(structured);
check(st.duration_weeks === 8, "durationWeeks becomes duration_weeks");
check(st.workouts_per_week === 5, "workoutsPerWeek becomes workouts_per_week");
check(st.circuits_per_week === null, "and a structured programme leaves circuits_per_week null");

var live = folderToRow({ id: "f2", name: "This Week's Workouts", program: "p1", live: true });
check(live.program_id === "p1", "a folder's `program` becomes program_id - the FK a workout needs");
check(live.is_live === true, "its `live` becomes is_live");
var quiet = folderToRow({ id: "f3", name: "Week 1", program: "p2" });
check(quiet.is_live === false, "a folder with no live flag is is_live false, not undefined");
check(quiet.program_id === "p2", "and still carries its programme");

// A folder with no programme is legal in the schema (program_id is nullable)
// and must send null rather than the string "undefined".
var orphan = folderToRow({ id: "f4", name: "Loose" });
check(orphan.program_id === null, "a folder with no programme sends null, not undefined");

print("");
print(pass + " passed, " + fail + " failed");
if (fail) quit(1);
