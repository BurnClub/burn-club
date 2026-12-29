// What admin actually sends when it invites someone.
//
// The defect this guards: every member invited before today arrived with no
// programme, and a member with no programme opens the app to nothing. The
// programme now travels with the invite as user metadata, which only works if
// admin puts it in the request body - so that is what is checked here, against
// the REAL inviteMemberByEmail pulled out of admin/app.js.
//
// Also guards the outcome that must never be mistaken for success: a network
// failure, where we genuinely do not know whether the mail went out.

var pass = 0, fail = 0;
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); ok ? pass++ : fail++; }

var SRC = read("/Users/vogel/Desktop/Claude Projects/Burn Club App/admin/app.js");
function grabFn(sig) {
  var start = SRC.indexOf(sig);
  if (start < 0) { print("  FAIL  could not find " + sig); quit(1); }
  var i = SRC.indexOf("{", start), depth = 0, end = -1;
  for (var j = i; j < SRC.length; j++) {
    if (SRC[j] === "{") depth++;
    else if (SRC[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  return SRC.slice(start, end);
}
// The URL const, taken from the file rather than retyped, so a changed endpoint
// is a changed test rather than a test that passes against the wrong thing.
var urlLine = SRC.split("\n").filter(function (l) {
  return l.indexOf("https://") >= 0 && l.indexOf("/functions/v1/invite-member") >= 0;
})[0];
var INVITE_FN_URL = urlLine.replace(/^[^"]*"/, "").replace(/".*$/, "");

var SB = { auth: { getSession: function () { return Promise.resolve({ data: SESSION }); } } };
var SESSION = { session: { access_token: "staff-token-123" } };
var SENT = null, NEXT = null, THROW = false;
function fetch(url, opts) {
  if (THROW) return Promise.reject(new Error("network down"));
  SENT = { url: url, opts: opts };
  return Promise.resolve({
    ok: NEXT.status >= 200 && NEXT.status < 300,
    status: NEXT.status,
    json: function () { return Promise.resolve(NEXT.body); },
  });
}
eval(grabFn("async function inviteMemberByEmail("));

(async function () {
  // ---- the programme reaches the server ----------------------------------
  NEXT = { status: 200, body: { ok: true, userId: "u-1" } };
  var r = await inviteMemberByEmail("jordan@example.com", "Jordan", "Pearce", "burn-club");
  check(r.ok === true, "a good invite reports success");
  check(SENT.url === INVITE_FN_URL, "it posts to the invite function");

  var body = JSON.parse(SENT.opts.body);
  check(body.email === "jordan@example.com", "the email is sent");
  check(body.program_id === "burn-club",
        "THE PROGRAMME IS SENT - without this the member opens the app to nothing");
  check(body.first_name === "Jordan", "the first name is sent, so the account is not named off the address");
  check(body.last_name === "Pearce", "the last name is sent");
  check(SENT.opts.headers.Authorization === "Bearer staff-token-123",
        "it carries the signed-in staff member's own token, so is_staff() answers for them");

  // Omitted fields must be sent as empty strings, not as undefined: JSON.stringify
  // drops an undefined value entirely, and the function would then read nothing.
  NEXT = { status: 200, body: { ok: true } };
  await inviteMemberByEmail("a@b.co", "", "", "burn-club");
  body = JSON.parse(SENT.opts.body);
  check(body.first_name === "" && body.last_name === "",
        "a blank name is sent as an empty string rather than vanishing from the body");
  check(body.program_id === "burn-club", "and the programme still goes with it");

  // ---- failures are never mistaken for success ---------------------------
  NEXT = { status: 409, body: { error: "That address already has an account.", code: "already_exists" } };
  r = await inviteMemberByEmail("taken@example.com", "", "", "burn-club");
  check(r.ok === false && r.code === "already_exists", "an existing account comes back as already_exists");

  NEXT = { status: 400, body: { error: "That programme does not exist.", code: "unknown_program" } };
  r = await inviteMemberByEmail("x@y.co", "", "", "nope");
  check(r.ok === false && r.code === "unknown_program", "an unknown programme is reported, not swallowed");

  // The server refuses an invite with no programme rather than stranding
  // someone. This is what a stale admin page now gets instead of a silent 200
  // and a real person opening the app to nothing.
  // A BLANK PROGRAMME IS NOW THE NORMAL CASE (Chris, 2026-12-28). The member
  // picks for themselves on first open, so admin sending nothing is correct and
  // must reach the server rather than being blocked on the page.
  SENT = null;
  NEXT = { status: 200, body: { ok: true, userId: "u-2" } };
  r = await inviteMemberByEmail("choose@y.co", "Sam", "Reed", "");
  check(r.ok === true, "an invite with NO programme is allowed through");
  check(SENT !== null, "and it actually reaches the server rather than being blocked here");
  var blank = JSON.parse(SENT.opts.body);
  check(blank.program_id === "", "the blank is sent as an empty programme");
  check(blank.first_name === "Sam", "and the name still travels with it");

  // The server still refuses the one case that strands someone: no programme
  // chosen AND nothing offered at signup, so the chooser would have nothing to
  // show. That is a condition about the DATA, not about the form, which is why
  // the page cannot decide it.
  NEXT = { status: 400, body: { error: "No program was chosen, and nothing is offered at "
           + "signup yet, so this member would open an empty app. Either pick a program for "
           + "them, or switch one on for signup first.",
           code: "nothing_offered" } };
  r = await inviteMemberByEmail("x@y.co", "", "", "");
  check(r.ok === false && r.code === "nothing_offered",
        "a blank invite is refused when the chooser would have nothing to show");
  check(/switch one on for signup/.test(r.error), "and the message says what to actually do");

  SENT = null; THROW = true;
  r = await inviteMemberByEmail("x@y.co", "", "", "burn-club");
  check(r.ok === false, "a network failure is NOT success - we do not know if the mail went out");
  check(/Could not reach/.test(r.error), "and says so in words a person can act on");
  THROW = false;

  // ---- signed out never reaches the network ------------------------------
  SESSION = { session: null };
  SENT = null;
  r = await inviteMemberByEmail("x@y.co", "", "", "burn-club");
  check(r.ok === false, "signed out cannot invite");
  check(SENT === null, "and nothing is sent at all");

  print("  " + pass + " passed, " + fail + " failed");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
