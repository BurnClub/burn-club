// A workout whose every block carries its own clock knows EXACTLY how long it
// is, and must say so.
//
// estimateCircuitMinutes rounded everything to the nearest 5 minutes. That is
// right for a workout built from sets, where 45s-per-set is an average and the
// figure is a genuine guess - rounding tells the member not to read too much
// into it. It is wrong for an AMRAP, EMOM, cardio or rest block, because those
// ARE a duration: the number is not estimated at all.
//
// The Gauntlet is a 12-minute AMRAP. 720 seconds, exact, authored as "12 min".
// Rounding turned it into "10 min". Nobody noticed while workouts came from the
// bundled data.js carrying an authored meta string - but the database drives
// that subtitle now, so the derived number is what a member reads.
//
// Extracts the REAL functions out of admin/data.js by name, so this cannot go
// green against a version that has since changed.

var SRC = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/admin/data.js");

function grab(sig) {
  var start = SRC.indexOf(sig);
  if (start < 0) { print("  FAIL  could not find " + sig + " in admin/data.js"); quit(1); }
  var i = SRC.indexOf("{", start), depth = 0, end = -1;
  for (var j = i; j < SRC.length; j++) {
    if (SRC[j] === "{") depth++;
    else if (SRC[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  return SRC.slice(start, end);
}

// Every top-level const the extracted functions lean on. Named explicitly: if
// one is added to admin/data.js and not listed here the test THROWS rather than
// quietly passing, which is how CLOCKED_BLOCK_TYPES announced itself.
function grabConst(name) {
  var re = new RegExp("^const " + name + " = .*?;$", "m");
  var m = SRC.match(re);
  if (!m) { print("  FAIL  could not find " + name + " in admin/data.js"); quit(1); }
  // const in an eval stays in the eval's own scope, so the extracted functions
  // would not see it - as var it lands on the global the way the real file's
  // top-level const does.
  return m[0].replace("const", "var");
}
eval(grabConst("SECONDS_PER_SET"));
eval(grabConst("CLOCKED_BLOCK_TYPES"));
eval(grab("function estimateBlockSeconds("));
eval(grab("function estimateCircuitMinutes("));

var checks = 0, bad = 0;
function is(label, got, want) {
  checks++;
  if (got === want) print("  PASS  " + label + " -> " + got);
  else { bad++; print("  FAIL  " + label + " -> got " + got + ", wanted " + want); }
}

// --- the bug ---------------------------------------------------------------
// One 12-minute AMRAP. 720s exactly, nothing estimated.
is("a 12-minute AMRAP reports 12 min",
   estimateCircuitMinutes([{ type: "amrap", duration: 720 }]), 12);

// An 8-minute EMOM is 8, not 10.
is("an 8-minute EMOM reports 8 min",
   estimateCircuitMinutes([{ type: "emom", duration: 480 }]), 8);

// Two clocked blocks still add up exactly: 720 + 300 = 17 min.
is("AMRAP + cardio choice adds up exactly",
   estimateCircuitMinutes([{ type: "amrap", duration: 720 },
                           { type: "cardio-choice", duration: 300 }]), 17);

// --- what must NOT change --------------------------------------------------
// A set-based workout is a genuine estimate and keeps rounding to 5, so the
// number still reads as approximate. 4 sets x 45s + 3 x 60s rest = 360s = 6min,
// which rounds to 5.
is("a set-based workout still rounds to the nearest 5",
   estimateCircuitMinutes([{ type: "straight", sets: 4, rest: 60 }]), 5);

// Mixed: one estimated block anywhere makes the whole figure an estimate.
is("one set-based block makes the whole workout an estimate",
   estimateCircuitMinutes([{ type: "amrap", duration: 720 },
                           { type: "straight", sets: 4, rest: 60 }]), 20);

// The 5-minute floor still holds for a very short clocked workout.
is("a 2-minute workout still floors at 5",
   estimateCircuitMinutes([{ type: "rest", duration: 120 }]), 5);

// An interval block is computed from real work/rest numbers, so it is exact
// too: 3 rounds x 2 exercises x (40 + 20) = 360s = 6 min.
is("an interval block is exact, not rounded",
   estimateCircuitMinutes([{ type: "interval", rounds: 3, work: 40, rest: 20,
                             exercises: [{}, {}] }]), 6);

print("  " + (checks - bad) + " passed, " + bad + " failed");
