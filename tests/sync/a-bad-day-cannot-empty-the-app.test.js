// Workouts now come from the database. The one thing that must never happen is
// a member opening the app to nothing because the network had a bad moment.
//
// Every failure mode here - a dead table, an empty answer, a program with no
// publishable workouts, a corrupt cache - has to leave the member exactly where
// they were, holding the workouts they already had. The bundled data.js is the
// floor underneath all of it; these checks are about never digging through it.
//
// This is the class of bug that demo data hides completely: a demo profile
// never pulls from the server, so none of these paths run on one.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

AUTH_MEMBER = { id: "chris", program_id: "burn-club" };
AUTH_PROGRAM = { id: "burn-club", schedule_type: "rolling" };

function seed() {
  SERVER.workouts = [
    { id: "w1", program_id: "burn-club", is_always: true, available_from: null,
      category: "circuit", tag: "Core", title: "Ab Burn", description: "d",
      meta: "10 min \u00b7 Abs", is_benchmark: false, benchmark_id: null },
    { id: "w2", program_id: "burn-club", is_always: false, available_from: "2026-12-21",
      category: "circuit", tag: null, title: "Leg Day", description: null,
      meta: "35 min \u00b7 Quads", is_benchmark: false, benchmark_id: null },
    { id: "draft", program_id: "burn-club", is_always: false, available_from: null,
      category: "circuit", tag: null, title: "Not Published", description: null,
      meta: null, is_benchmark: false, benchmark_id: null },
  ];
  SERVER.workout_blocks = [
    { id: 1, workout_id: "w1", position: 1, type: "amrap", label: "AMRAP",
      duration_sec: 720, hold: null, timed: null, scheme: null },
    { id: 2, workout_id: "w2", position: 1, type: "straight", label: "Squats",
      rounds: null, rest_sec: 60, hold: 20, timed: null, scheme: null },
  ];
  SERVER.block_exercises = [
    { id: 10, block_id: 1, position: 1, exercise_id: "sit-ups", sets: null, reps: 15,
      cue: null, hold: null, drop_set: null, scheme: null },
    { id: 11, block_id: 2, position: 1, exercise_id: "squats", sets: 4, reps: 10,
      cue: "Left", hold: null, drop_set: null, scheme: null },
  ];
  SERVER.exercises = [{ id: "sit-ups", name: "Sit-Ups" }, { id: "squats", name: "Squats" }];
  FAIL_TABLE = null;
  localStorage.removeItem("burnClubPublishedCircuits");
}

(async function () {
  // ---- a good day, so the rest means something ---------------------------
  seed();
  var r = await pullPublishedWorkouts();
  check(r.ok === true, "a good pull succeeds");
  check(r.circuits.length === 2, "only the two PUBLISHABLE workouts come back (the draft is left out), got " + (r.circuits && r.circuits.length));
  var w1 = r.circuits.filter(function (c) { return c.id === "w1"; })[0];
  check(!!w1 && w1.always === true, "an always workout keeps its flag");
  check(!!w1 && w1.meta === "10 min \u00b7 Abs", "the stored subtitle comes through");
  check(!!w1 && w1.blocks[0].exercises[0].name === "Sit-Ups", "exercise ids resolve to names");
  var w2 = r.circuits.filter(function (c) { return c.id === "w2"; })[0];
  check(!!w2 && w2.blocks[0].hold === 20, "a block hold survives the pull");
  // w2's block is a STRAIGHT set, so it must come back with a singular
  // `exercise`, the way it was authored. app.js:6080 reads block.exercise.name
  // with no guard: a one-item `exercises` list here threw, and the member
  // pressed Start and nothing happened. Checked on the PULL, not just on the
  // round trip, because this is the path the player actually feeds from.
  check(!!w2 && typeof w2.blocks[0].exercise === "object" && w2.blocks[0].exercise !== null,
        "a straight block arrives with a SINGULAR exercise, as the player reads it");
  check(!!w2 && w2.blocks[0].exercises === undefined,
        "and not as a one-item list, which is what stopped the player starting");
  check(!!w2 && w2.blocks[0].exercise.cue === "Left", "an exercise cue survives the pull");
  // w1 is an amrap, which IS authored plural - the shape is per block type.
  check(!!w1 && Array.isArray(w1.blocks[0].exercises), "a plural block is still plural");
  check(!!localStorage.getItem("burnClubPublishedCircuits"), "a good pull writes the cache");

  var good = localStorage.getItem("burnClubPublishedCircuits");

  // ---- THE RULE: a failure must not touch what the member already had ----
  FAIL_TABLE = "workouts";
  r = await pullPublishedWorkouts();
  check(r.ok === false, "a failed workouts query reports failure");
  check(localStorage.getItem("burnClubPublishedCircuits") === good,
        "a FAILED pull leaves the cached workouts exactly as they were");

  FAIL_TABLE = "workout_blocks";
  r = await pullPublishedWorkouts();
  check(r.ok === false, "a failed blocks query reports failure");
  check(localStorage.getItem("burnClubPublishedCircuits") === good,
        "a failure part way through leaves the cache intact");

  FAIL_TABLE = "exercises";
  r = await pullPublishedWorkouts();
  check(r.ok === false, "a failed exercise-library query reports failure");
  check(localStorage.getItem("burnClubPublishedCircuits") === good,
        "no exercise library means no write, not a half-named workout");

  // ---- empty is an answer, but it is NOT authoritative -------------------
  FAIL_TABLE = null;
  SERVER.workouts = [];
  r = await pullPublishedWorkouts();
  check(r.ok === false, "an empty server is treated as a failure, not as 'the member has no workouts'");
  check(localStorage.getItem("burnClubPublishedCircuits") === good,
        "an EMPTY answer does not wipe the cached workouts");

  // ---- a program with only drafts is the same situation ------------------
  seed();
  localStorage.setItem("burnClubPublishedCircuits", good);
  SERVER.workouts = [{ id: "draft", program_id: "burn-club", is_always: false,
                       available_from: null, category: "circuit", title: "Draft" }];
  r = await pullPublishedWorkouts();
  check(r.ok === false, "a program with nothing publishable fails rather than publishing nothing");
  check(localStorage.getItem("burnClubPublishedCircuits") === good, "and leaves the cache alone");

  // ---- a broken workout is skipped, not shipped --------------------------
  seed();
  SERVER.workout_blocks = SERVER.workout_blocks.filter(function (b) { return b.workout_id !== "w2"; });
  r = await pullPublishedWorkouts();
  check(r.ok === true && r.circuits.length === 1, "a workout with no blocks is skipped");
  check(r.skipped.join(",").indexOf("w2") >= 0, "and says which one, so it is not a silent loss");
  // The cached payload has to carry the skipped id, not just the return value:
  // data.js reads the cache, and without this a skipped workout looks exactly
  // like a deleted one and the member loses their bundled copy.
  var cached = JSON.parse(localStorage.getItem("burnClubPublishedCircuits"));
  check(cached.skippedIds.indexOf("w2") >= 0,
        "the CACHE carries the skipped id, so the merge knows not to delete it");

  seed();
  SERVER.exercises = [{ id: "sit-ups", name: "Sit-Ups" }];   // squats missing
  r = await pullPublishedWorkouts();
  check(r.ok === true && r.circuits.length === 1, "a workout naming an unknown exercise is skipped, not served nameless");

  // ---- a structured program is not published this way --------------------
  seed();
  AUTH_PROGRAM = { id: "ff", schedule_type: "structured" };
  r = await pullPublishedWorkouts();
  check(r.ok === false, "a structured program is refused rather than half-handled");
  AUTH_PROGRAM = { id: "burn-club", schedule_type: "rolling" };

  // ---- a corrupt cache behaves like no cache -----------------------------
  localStorage.setItem("burnClubPublishedCircuits", "{not json");
  check(loadPublishedCircuits() === null, "a corrupt cache reads as nothing, so the bundle is used");
  localStorage.setItem("burnClubPublishedCircuits", JSON.stringify({ circuits: [] }));
  check(loadPublishedCircuits() === null, "an empty cached list reads as nothing too");
  localStorage.removeItem("burnClubPublishedCircuits");
  check(loadPublishedCircuits() === null, "no cache reads as nothing");

  // ---- chunking: more ids than one request should carry ------------------
  seed();
  var many = [], blocks = [], exrows = [];
  for (var i = 0; i < 250; i++) {
    many.push({ id: "m" + i, program_id: "burn-club", is_always: true, available_from: null,
                category: "circuit", title: "W" + i, meta: "5 min \u00b7 Abs" });
    blocks.push({ id: 1000 + i, workout_id: "m" + i, position: 1, type: "amrap", duration_sec: 300 });
    exrows.push({ id: 5000 + i, block_id: 1000 + i, position: 1, exercise_id: "sit-ups", reps: 10 });
  }
  SERVER.workouts = many; SERVER.workout_blocks = blocks; SERVER.block_exercises = exrows;
  r = await pullPublishedWorkouts();
  check(r.ok === true && r.circuits.length === 250,
        "250 workouts come back whole, so the id chunking does not drop any (got " + (r.circuits && r.circuits.length) + ")");

  print("  " + pass + " passed, " + fail + " failed");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
