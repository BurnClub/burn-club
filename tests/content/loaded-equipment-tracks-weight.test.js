// If an exercise uses equipment that is loaded by definition, the app has to
// ask what it was loaded WITH.
//
// Chris did a workout on 2026-12-26 whose first block was a Landmine Row and a
// Chin Up, and no weight box appeared for either. Nothing was broken: the
// library simply said `trackWeight: false` on a movement whose only equipment
// is a landmine. The weight for that block is gone and cannot be recovered.
//
// Fixing the one exercise he happened to hit would have left NINETEEN MORE
// waiting - five landmine movements, four Smith Machine, six plate, four
// medicine ball - each one a silent hole in a member's history, found only by
// doing that workout and noticing afterwards.
//
// So the rule is checked rather than the row. A new exercise added with loaded
// equipment and no trackWeight fails here instead of in a gym.
//
// Both libraries are checked. They are meant to be identical and have drifted
// before, and a fix applied to one of them is not a fix.

var FILES = [
  "/Users/vogel/Desktop/Claude Projects/Burn Club App/data.js",
  "/Users/vogel/Desktop/Claude Projects/Burn Club App/admin/data.js",
];

// Equipment you cannot use without choosing a weight. Bands are excluded on
// purpose (a band has a colour, not a number), and so is Stability Ball, which
// is a size.
var LOADED = ["Barbell", "Dumbbell", "Kettlebell", "Landmine", "Cable", "Machine",
              "Plate", "Smith Machine", "EZ Bar", "Trap Bar", "Medicine Ball", "Sandbag"];

var pass = 0, fail = 0;
function check(ok, what) {
  if (ok) { print("  PASS  " + what); pass++; }
  else { print("  FAIL  " + what); fail++; }
}

var libs = [];
FILES.forEach(function (path) {
  var src = read(path);
  var start = src.indexOf("const EXERCISE_LIBRARY");
  if (start < 0) start = src.indexOf("EXERCISE_LIBRARY =");
  var open = src.indexOf("[", start);
  // Walk the brackets rather than regexing: a technique string may contain one.
  var depth = 0, end = -1;
  for (var i = open; i < src.length; i++) {
    if (src[i] === "[") depth++;
    else if (src[i] === "]") { depth--; if (depth === 0) { end = i; break; } }
  }
  var lib = eval("(" + src.slice(open, end + 1) + ")");
  libs.push({ path: path.split("/").slice(-2).join("/"), lib: lib });
});

libs.forEach(function (entry) {
  var offenders = entry.lib.filter(function (e) {
    var eq = e.equipment || [];
    return eq.some(function (x) { return LOADED.indexOf(x) >= 0; }) && !e.trackWeight;
  });
  check(offenders.length === 0,
        entry.path + ": every loaded-equipment exercise tracks weight" +
        (offenders.length ? "  — " + offenders.length + " do not: " +
          offenders.slice(0, 6).map(function (e) {
            return e.name + " " + JSON.stringify(e.equipment);
          }).join(", ") : ""));
});

// The two libraries must agree, exercise for exercise, on this flag. A fix in
// one file only is how the member app and admin end up disagreeing about what
// the member is even asked.
var a = libs[0].lib, b = libs[1].lib;
var byIdB = {};
b.forEach(function (e) { byIdB[e.id] = e; });
var disagree = a.filter(function (e) {
  var other = byIdB[e.id];
  return other && !!other.trackWeight !== !!e.trackWeight;
});
check(disagree.length === 0,
      "both libraries agree on trackWeight" +
      (disagree.length ? "  — " + disagree.length + " differ: " +
        disagree.slice(0, 6).map(function (e) { return e.name; }).join(", ") : ""));

// Named outright: the one Chris lost a block of work to.
var landmine = a.filter(function (e) { return e.id === "landmine-row"; })[0];
check(!!landmine && landmine.trackWeight === true,
      "Landmine Row tracks weight (the one that started this)");

print("  " + pass + " passed, " + fail + " failed");
