// The programme chooser replaces a dead end, and must never become a worse one.
//
// A member with no programme lands on showUnassignedScreen("no-program"). That
// screen used to say "your coach hasn't put you on a program yet" - which, for
// an invited stranger, was a lie: no coach was coming. It now asks them to pick.
//
// The danger is the chooser arriving EMPTY. It loads its options after the
// screen is already on the phone, so a failed query, an offline phone, or a
// database where nothing has been flagged offered_at_signup yet - which is
// every database today, until the trial weeks are written - would leave a
// member staring at a question with no answers and no way forward. That is
// strictly worse than the message it replaced.
//
// So the rule under test is: the apology renders FIRST and is replaced only
// when there is genuinely something to choose. Checked against the real
// function lifted out of app.js.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var APP = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/app.js");

function lift(name) {
  var sig = "async function " + name + "(";
  var start = APP.indexOf(sig);
  if (start < 0) { print("  FAIL  could not find " + name); quit(1); }
  var depth = 0, end = -1;
  for (var i = APP.indexOf("{", start); i < APP.length; i++) {
    if (APP[i] === "{") depth++;
    else if (APP[i] === "}") { depth--; if (depth === 0) { end = i + 1; break; } }
  }
  return APP.slice(start, end);
}

// ---- the smallest DOM the function actually touches -------------------------
function makeBox() {
  return {
    innerHTML: "ORIGINAL APOLOGY",
    hidden: false,
    querySelectorAll: function () { return []; },
  };
}
var AUTH_MEMBER = { id: "m-1", first_name: "Sam" };
var CONSOLE_WARNINGS = [];
var console = { warn: function () { CONSOLE_WARNINGS.push(Array.prototype.join.call(arguments, " ")); } };
function esc(s) { return String(s); }
function on() {}
function signOut() {}
var document = { getElementById: function () { return null; } };
var window = { location: { reload: function () { RELOADED = true; } } };
var RELOADED = false;

// A Supabase stub that answers one programmes query however the test says.
function makeSB(answer) {
  var chain = {
    select: function () { return chain; },
    eq: function () { return chain; },
    order: function () { return chain; },
    limit: function () { return Promise.resolve(answer); },
  };
  return { from: function () { return chain; } };
}

var SB = null;
eval(lift("offerProgrammeChoice"));

// ---- 1. nothing offered yet (every database today) --------------------------
var box = makeBox();
SB = makeSB({ data: [], error: null });
offerProgrammeChoice(box, "Sam").then(function () {
  check(box.innerHTML === "ORIGINAL APOLOGY",
        "no programme offered: the honest message is left alone, not replaced by an empty chooser");

  // ---- 2. the query fails (offline, RLS, anything) --------------------------
  var box2 = makeBox();
  SB = makeSB({ data: null, error: { message: "permission denied for table programs" } });
  return offerProgrammeChoice(box2, "Sam").then(function () {
    check(box2.innerHTML === "ORIGINAL APOLOGY",
          "the query failing leaves the message alone rather than showing a broken question");
    check(CONSOLE_WARNINGS.join(" ").indexOf("permission denied") >= 0,
          "and the real reason is logged, not swallowed");

    // ---- 3. programmes exist: the question replaces the apology -------------
    var box3 = makeBox();
    SB = makeSB({ data: [
      { id: "trial-burn-club", name: "Burn Club", description: "Five days a week.", schedule_type: "rolling" },
      { id: "trial-ff", name: "Fit & Functional", description: null, schedule_type: "structured" },
    ], error: null });
    return offerProgrammeChoice(box3, "Sam").then(function () {
      check(box3.innerHTML !== "ORIGINAL APOLOGY", "programmes offered: the chooser replaces the apology");
      check(box3.innerHTML.indexOf("trial-burn-club") >= 0, "the programme id rides on the button");
      check(box3.innerHTML.indexOf("Burn Club") >= 0, "and its name is shown");
      check(box3.innerHTML.indexOf("Five days a week.") >= 0, "a description is shown when there is one");
      check(box3.innerHTML.indexOf("null") < 0, "a missing description prints nothing, not the word null");
      check(box3.innerHTML.indexOf("Sign out") >= 0,
            "sign out survives the replacement - it is the only way off this screen");
      // The schedule type rides on the button because a structured choice has
      // to set a start date in the same update, or the member is blocked again
      // on a different screen.
      check(box3.innerHTML.indexOf('data-schedule="structured"') >= 0,
            "a structured programme carries its schedule type to the tap handler");
      check(box3.innerHTML.indexOf('data-schedule="rolling"') >= 0,
            "and so does a rolling one");

      // ---- 4. a member who is not signed in -------------------------------
      var box4 = makeBox();
      var saved = AUTH_MEMBER;
      AUTH_MEMBER = null;
      return offerProgrammeChoice(box4, "Sam").then(function () {
        AUTH_MEMBER = saved;
        check(box4.innerHTML === "ORIGINAL APOLOGY",
              "no signed-in member: nothing is asked, because there is nobody to save it against");
        print("  " + pass + " passed, " + fail + " failed");
      });
    });
  });
});
