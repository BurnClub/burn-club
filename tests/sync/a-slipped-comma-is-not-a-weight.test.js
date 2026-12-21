// T-135, tester run 24. A slip on the comma key logged ten times the weight,
// silently.
//
// normaliseDecimalComma() ended `: text.replace(/,/g, "")`, so ANY string that
// was not the decimal shape had its commas stripped and was passed on as a
// number. "22,5," — meaning 22.5, with one stray keystroke — became 225. It
// passed "Numbers only" because by then it was digits. It passed the 2000 cap
// because 225 lb is an ordinary weight. It was then pre-filled into every
// remaining set and synced to Kelly as real coaching data, with nothing on
// screen saying a thing.
//
// NOTES.md records T-68 as having fixed "ten times the weight, silently". It
// fixed the comma that IS a decimal point and left every other comma string
// silently reinterpreted. This test is the one that would have caught that.
//
// The rule: a malformed number is REFUSED, never guessed at.
var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = readFile("../../app.js");
function braceMatch(src, from) {
  var depth = 0;
  for (var i = src.indexOf("{", from); i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(from, i + 1); }
  }
}
function liftFn(name) {
  var at = APP.indexOf("function " + name + "(");
  if (at < 0) throw new Error(name + "() is gone from app.js");
  return braceMatch(APP, at);
}

var MAX_LOGGED_WEIGHT = 2000;
eval(liftFn("normaliseDecimalComma"));
eval(liftFn("parseLoggedWeight"));

function state(raw) { return parseLoggedWeight(raw); }

(function () {
  // ---------------- the finding ----------------
  var slip = state("22,5,");
  print('"22,5," (one stray comma, meaning 22.5) -> state=' + slip.state + " value=" + slip.value);
  check(slip.value !== 225,
        'a slipped comma does NOT silently become 225');

  // 22.5 is what the member meant, and dropping one trailing comma is the
  // same tolerance the parser already gives "22." — so this one is READ, not
  // refused. What must never happen is 225.
  check(slip.state === "ok" && slip.value === 22.5,
        'and "22,5," is read as 22.5, the way "22." is read as 22');

  // ---------------- the other shapes it reinterpreted ----------------
  var doubled = state("12,,5");
  print('"12,,5" -> state=' + doubled.state + " value=" + doubled.value);
  check(doubled.value !== 125, '"12,,5" is not silently 125');
  check(doubled.state === "rejected", "it is refused, so the member is told");

  var triple = state("12,5,7");
  print('"12,5,7" -> state=' + triple.state + " value=" + triple.value);
  check(triple.value !== 1257, '"12,5,7" is not silently 1257');
  check(triple.state === "rejected", "and it is refused too");

  var leading = state(",5");
  print('",5" -> state=' + leading.state + " value=" + leading.value);
  check(leading.value !== 5, '",5" is not silently 5 — that was a ten-fold error');

  // ---------------- what must STILL work ----------------
  check(state("22,5").value === 22.5, 'the decimal comma still reads: "22,5" is 22.5');
  check(state("22.5").value === 22.5, 'and the decimal point still reads');
  check(state("1,234").value === 1234, 'thousands separators still read: "1,234" is 1234');
  check(state("1,234.5").value === 1234.5, 'including with a decimal: "1,234.5" is 1234.5');
  check(state("225").value === 225, "a plain 225 is still a perfectly good weight");
  check(state("22,").value === 22, '"22," mid-typing is read as 22, not refused mid-keystroke');
  check(state("").state === "blank", "an empty box is still blank, not an error");

  // ---------------- the cap is no help here, which is the point ----------------
  // 225 is under MAX_LOGGED_WEIGHT, so no bound would have caught this. The
  // only defence is refusing to reinterpret the string.
  check(225 < MAX_LOGGED_WEIGHT,
        "225 is under the 2000 cap — the cap could never have caught this");
  check(state("99999").state === "rejected", "and the cap still catches what it is for");
})();
