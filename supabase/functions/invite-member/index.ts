// Burn Club — invite-member
//
// The project's first server-side code. It exists because the admin site is
// static and the repo is public, so it cannot hold a key that is allowed to
// create accounts. This function can: Supabase injects the service role key
// as an environment variable, and it never leaves this file's process.
//
// SECURITY, in order of what actually protects anything:
//
//   1. The staff check below. This is the real gate. The function asks the
//      database "is the caller staff?" using the CALLER'S OWN token, so the
//      answer comes from is_staff() - the same definition every RLS policy in
//      this project uses. One source of truth for "staff", not two.
//
//   2. verify_jwt, which Supabase applies by default. It proves the caller
//      holds a valid token for this project. It does NOT prove they are staff:
//      every signed-in member has one. Necessary, nowhere near sufficient.
//
//   3. CORS. This protects NOTHING. It is a browser courtesy; curl ignores it
//      entirely. It is here so the admin page can call the function, not as a
//      security boundary, and it must never be mistaken for one.
//
// redirectTo is deliberately NOT read from the request. If a caller could
// choose where an invite link lands, this would be an open redirect that hands
// a single-use auth token to whatever host was named. It is hardcoded.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const SITE = "https://burnclub.fit";

// burnclub.github.io is still served (GitHub 301s it to the custom domain) and
// localhost is for checking a change before it ships.
function corsOrigin(origin: string | null): string | null {
  if (!origin) return null;
  if (origin === SITE) return origin;
  if (origin === "https://burnclub.github.io") return origin;
  if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return origin;
  if (/^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) return origin;
  return null;
}

function headersFor(origin: string | null): Record<string, string> {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    "Vary": "Origin",
  };
  const allowed = corsOrigin(origin);
  if (allowed) {
    h["Access-Control-Allow-Origin"] = allowed;
    h["Access-Control-Allow-Headers"] = "authorization, content-type";
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
  }
  return h;
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), { status, headers: headersFor(origin) });
}

Deno.serve(async (req: Request): Promise<Response> => {
  const origin = req.headers.get("Origin");

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: headersFor(origin) });
  }
  if (req.method !== "POST") {
    return json({ error: "Use POST." }, 405, origin);
  }

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) {
    // Says what is wrong without naming which secret is missing.
    console.error("invite-member: environment incomplete");
    return json({ error: "Function is not configured." }, 500, origin);
  }

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.toLowerCase().startsWith("bearer ")) {
    return json({ error: "Sign in first." }, 401, origin);
  }

  // The caller's own token, so is_staff() answers for THEM, not for us.
  // The token, pulled out and passed to getUser() EXPLICITLY.
  //
  // This was getUser() with no argument, trusting the global Authorization
  // header set below. It cost us the first live push: a real staff token came
  // back 401. With no argument gotrue-js takes the _useSession path - it looks
  // for a STORED session, and persistSession is false here, so there is none,
  // and the user request goes out with no jwt. Passing the token is the
  // documented Edge Function pattern and depends on none of that.
  //
  // The deeper mistake was in how this was tested. Every probe we ran expected
  // a 401, so a gate that refuses EVERYONE looked exactly like a gate that
  // works. Negative tests alone cannot tell those apart. A gate needs one
  // test that gets in.
  const token = auth.slice(7).trim();

  const caller = createClient(url, anonKey, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: who, error: whoErr } = await caller.auth.getUser(token);
  if (whoErr || !who?.user) {
    // Logged because the 401 itself says nothing about WHY, and diagnosing the
    // last one meant reading library source to make a guess.
    console.error("invite-member: getUser failed:", whoErr ? whoErr.message : "token carried no user");
    return json({ error: "Sign in first." }, 401, origin);
  }

  const { data: staff, error: staffErr } = await caller.rpc("is_staff");
  if (staffErr) {
    console.error("invite-member: is_staff failed:", staffErr.message);
    return json({ error: "Could not check permissions." }, 500, origin);
  }
  if (staff !== true) {
    // Logged with the user id, so an attempt by a signed-in member is visible
    // rather than silent.
    console.warn("invite-member: refused non-staff caller", who.user.id);
    return json({ error: "Staff only." }, 403, origin);
  }

  let body: {
    email?: unknown;
    first_name?: unknown;
    last_name?: unknown;
    program_id?: unknown;
  };
  try {
    body = await req.json();
  } catch (_e) {
    return json({ error: "Expected JSON." }, 400, origin);
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "That does not look like an email address." }, 400, origin);
  }

  // Capped rather than rejected: a long name is not an attack, and refusing an
  // invite over it would be a worse answer than storing the first 80 characters.
  const firstName = typeof body.first_name === "string" ? body.first_name.trim().slice(0, 80) : "";
  const lastName = typeof body.last_name === "string" ? body.last_name.trim().slice(0, 80) : "";
  const programId = typeof body.program_id === "string" ? body.program_id.trim().slice(0, 120) : "";

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // THE PROGRAMME IS OPTIONAL, AND BLANK IS THE NORMAL CASE (Chris,
  // 2026-12-28). The member picks for themselves on first open - someone who
  // chooses the training they want is likelier to stay than someone dropped
  // onto whatever staff guessed. Staff may still pick, for a marketing push or
  // a client already placed in conversation.
  //
  // It was REQUIRED for two days, and that was the right rule for those two
  // days. On 12-26 a cached admin page sent an address and nothing else, this
  // function accepted it with a 200, and a real person set a password and
  // opened an empty app. Nothing anywhere said it had gone wrong.
  //
  // What stops that now is not the field being mandatory - it is that an empty
  // programme has somewhere to go. So the check moved to the condition that
  // actually matters: is there anything for the chooser to show? If no
  // programme is offered at signup, a blank invite strands someone exactly as
  // before, and refusing is still right. Once the trial weeks are switched on
  // this stops firing on its own, with no redeploy.
  if (!programId) {
    const { data: offered, error: offErr } = await admin
      .from("programs").select("id").eq("offered_at_signup", true).limit(1);
    if (offErr) {
      console.error("invite-member: offered lookup failed:", offErr.message);
      return json({ error: "Could not check which programmes are offered." }, 500, origin);
    }
    if (!offered || !offered.length) {
      console.warn("invite-member: refused blank invite, nothing offered at signup");
      return json({
        error: "No program was chosen, and nothing is offered at signup yet, so this "
             + "member would open an empty app. Either pick a program for them, or "
             + "switch one on for signup first.",
        code: "nothing_offered",
      }, 400, origin);
    }
  }

  // Only when one was actually sent. An unconditional lookup would search for
  // the empty string, find nothing, and refuse every blank invite with "That
  // programme does not exist" - which is now the ordinary case.
  if (programId) {
    const { data: prog, error: progErr } = await admin
      .from("programs").select("id").eq("id", programId).maybeSingle();
    if (progErr) {
      // The message, not a paraphrase. A paraphrase here cost an hour on 12-26:
      // "Could not check the programme" was true and told nobody anything, and
      // the real reason only ever existed in the function log.
      console.error("invite-member: programme lookup failed:", progErr.message);
      return json({
        error: "Could not check the programme: " + progErr.message,
        code: "program_lookup_failed",
      }, 500, origin);
    }
    if (!prog) {
      return json({ error: "That programme does not exist.", code: "unknown_program" }, 400, origin);
    }
  }

  // Only set when staff chose one. An empty program_id in the metadata would be
  // written to members.program_id as an empty string rather than NULL, and the
  // app tests for NULL to decide whether to ask - so a blank invite would skip
  // the chooser and dead-end, which is the whole bug wearing a new hat.
  const meta: Record<string, string> = {};
  if (programId) meta.program_id = programId;
  if (firstName) meta.first_name = firstName;
  if (lastName) meta.last_name = lastName;

  const { data: invited, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: SITE + "/",
    data: meta,
  });

  if (inviteErr) {
    // An address that already has an account is the commonest case and is not
    // a failure worth an alarming message - admin says so plainly instead.
    const msg = String(inviteErr.message || "");
    const exists = /already been registered|already registered|already exists/i.test(msg);
    if (exists) {
      return json({ error: "That address already has an account.", code: "already_exists" }, 409, origin);
    }
    console.error("invite-member: invite failed:", msg);
    return json({ error: msg || "Could not send the invite." }, 400, origin);
  }

  // The programme is logged because an invite that lands with none is the
  // failure that strands a real person, and it is invisible from the response.
  console.log("invite-member: invited", email, "by", who.user.id,
              "programme:", programId || "(none)");
  return json({ ok: true, userId: invited?.user?.id ?? null }, 200, origin);
});
