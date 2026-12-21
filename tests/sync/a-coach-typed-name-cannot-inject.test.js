// T-134. renderCardioLog() dropped e.activityType and e.distanceUnit into the
// page raw. Both are strings Chris types in Admin -> Settings -> Cardio
// Activities, and they arrive from the backend. The activity PICKER twelve
// lines below has always esc()'d the same value, so this was an oversight.
//
// Not exploitable by a member against anyone else — Chris is the only one who
// can type these — but "the only person who can break it is the owner" is not
// a security boundary, it is a coincidence of who has the admin login today.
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

var WEARABLE = { provider: null };
function formatShortDate() { return "20 Dec"; }

// What a hostile (or just careless) activity name looks like. The apostrophe
// case matters as much as the script one: "Rower's Choice" is a name someone
// might really type, and raw interpolation mangles ordinary punctuation too.
var NASTY = '<img src=x onerror="alert(1)">';
var COMPLETIONS = [
  { id: "c1", category: "cardio-activity", date: "2026-12-20", minutes: 30,
    activityType: NASTY, distanceValue: 2.5, distanceUnit: '"><script>bad()</script>' },
  { id: "c2", category: "cardio-activity", date: "2026-12-19", minutes: 20,
    activityType: "Rower's Choice & Co", distanceValue: 0, distanceUnit: null },
];

var written = "";
var document = {
  getElementById: function (id) {
    if (id === "cardio-log-list") {
      return { set innerHTML(v) { written = v; }, get innerHTML() { return written; } };
    }
    return null;  // the sync button is optional; renderCardioLog guards it
  }
};

eval(liftFn("esc"));
eval(liftFn("renderCardioLog"));

(function () {
  renderCardioLog();

  print("rendered activity cell: " + written.split("\n").filter(function (l) {
    return l.indexOf("cardio-log-activity") >= 0;
  }).join("").trim().slice(0, 150));

  check(written.indexOf(NASTY) < 0,
        "the raw <img onerror> never reaches the page");
  check(written.indexOf("<script>") < 0,
        "and neither does a <script> smuggled in through the UNIT");
  check(/&lt;img src=x/.test(written),
        "the activity name is escaped, so it shows as text");
  check(/&lt;\/script&gt;|&lt;script&gt;/.test(written),
        "and so is the distance unit");
  check(/Rower&#39;s Choice &amp; Co|Rower&apos;s Choice &amp; Co/.test(written),
        "an ordinary name with an apostrophe and an ampersand survives intact");

  // The row still has to be a working row, not just a safe one.
  check(/2\.5/.test(written), "the distance number still renders");
  check(/30 min/.test(written), "and so do the minutes");
  check(/20 min/.test(written), "both rows rendered");
})();
