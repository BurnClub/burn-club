// Burn Club — send-push
//
// Sends a Web Push notification to every device a member has registered.
//
// THE GATE IS DUPLICATED FROM invite-member ON PURPOSE, AND THAT IS A RISK.
// Each function deployed through the dashboard is standalone, so there is no
// shared module to import. The danger is obvious: fix a hole in one gate and
// the other still has it. Both must be changed together. If a third function
// needs this, extract it to a shared import instead of copying it again.
//
// What protects this: a staff check made with the CALLER'S own token, so the
// answer comes from is_staff() - the same definition every RLS policy uses.
// verify_jwt is NOT the gate; the publishable key is in a public repo and gets
// past it (verified against the deployed invite-member). CORS protects
// nothing at all and is here only so the admin page can call this.

import webpush from "npm:web-push@3.6.7";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const SITE = "https://burnclub.fit";
const VAPID_PUBLIC_KEY =
  "BJ-h2bkedW5XSUK8BHYgolHmzzYOXgOryNUH9IfKf3sKPBGrgToFaKKGfv_zc3O3bNESjIPqDEPnPsbcSBdttK8";

function corsOrigin(origin: string | null): string | null {
  if (!origin) return null;
  if (origin === SITE) return origin;
  if (origin === "https://burnclub.github.io") return origin;
  if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return origin;
  if (/^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) return origin;
  return null;
}

function headersFor(origin: string | null): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json", "Vary": "Origin" };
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

// Everything runs inside handle(). This wrapper exists because an uncaught
// throw anywhere inside becomes the PLATFORM's 500, which carries no CORS
// headers - and a browser shown a header-less error reports "blocked by CORS
// policy" and hides the real one. A 500 of ours always says what happened.
Deno.serve(async (req: Request): Promise<Response> => {
  const origin = req.headers.get("Origin");
  try {
    return await handle(req, origin);
  } catch (e) {
    console.error("send-push: unhandled:", String((e as Error).stack || e));
    return json({ error: "Unhandled: " + String((e as Error).message || e).slice(0, 200) }, 500, origin);
  }
});

async function handle(req: Request, origin: string | null): Promise<Response> {

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: headersFor(origin) });
  if (req.method !== "POST") return json({ error: "Use POST." }, 405, origin);

  // The URL and the two Supabase keys are needed to check who is calling, so
  // they are read first. VAPID is NOT: it is only needed once we are sending,
  // and checking it up here told any anonymous caller whether this function
  // was configured - a small leak, and it also hid the staff gate behind an
  // unrelated 500 so the gate could not be probed at all.
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) {
    console.error("send-push: Supabase environment incomplete");
    return json({ error: "Function is not configured." }, 500, origin);
  }

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.toLowerCase().startsWith("bearer ")) return json({ error: "Sign in first." }, 401, origin);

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
    console.error("send-push: getUser failed:", whoErr ? whoErr.message : "token carried no user");
    return json({ error: "Sign in first." }, 401, origin);
  }

  const { data: staff, error: staffErr } = await caller.rpc("is_staff");
  if (staffErr) {
    console.error("send-push: is_staff failed:", staffErr.message);
    return json({ error: "Could not check permissions." }, 500, origin);
  }
  if (staff !== true) {
    console.warn("send-push: refused non-staff caller", who.user.id);
    return json({ error: "Staff only." }, 403, origin);
  }

  // Checked here, past the gate: a caller who got this far is staff, so naming
  // the missing secret is useful rather than a leak.
  // .trim() because this is pasted into a dashboard field by hand, and a
  // trailing newline rides along invisibly. The key is base64url; one stray
  // byte decodes to 33 rather than 32 and web-push rejects the whole thing.
  const vapidPrivate = (Deno.env.get("VAPID_PRIVATE_KEY") ?? "").trim();
  if (!vapidPrivate) {
    console.error("send-push: VAPID_PRIVATE_KEY is not set");
    return json({ error: "VAPID_PRIVATE_KEY is not set on this project." }, 500, origin);
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch (_e) { return json({ error: "Expected JSON." }, 400, origin); }

  const memberId = typeof body.memberId === "string" ? body.memberId.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 100) : "";
  const text = typeof body.body === "string" ? body.body.trim().slice(0, 300) : "";
  const tag = typeof body.tag === "string" ? body.tag.trim().slice(0, 40) : "";
  // The click target is a PATH we append to our own origin, never a URL from
  // the caller. A caller-supplied URL would let a notification from Burn Club
  // open somewhere that is not Burn Club.
  const path = typeof body.path === "string" && /^\/[A-Za-z0-9\-._~/?=&#]*$/.test(body.path)
    ? body.path : "/";

  if (!memberId || !title) return json({ error: "memberId and title are required." }, 400, origin);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: subs, error: subsErr } = await admin
    .from("push_subscriptions")
    .select("id,endpoint,p256dh,auth")
    .eq("member_id", memberId);
  if (subsErr) {
    console.error("send-push: lookup failed:", subsErr.message);
    return json({ error: "Could not read devices." }, 500, origin);
  }
  if (!subs || subs.length === 0) {
    return json({ ok: true, sent: 0, removed: 0, note: "That member has no device registered." }, 200, origin);
  }

  // setVapidDetails VALIDATES and throws on a bad key. It threw here once, and
  // because it sat outside any catch the platform returned its own 500 with no
  // CORS headers - so the browser reported a CORS error and said nothing about
  // the actual problem. Caught, named, and returned properly now.
  // Named explicitly because it is the easy mistake: the two keys are a pair,
  // they look alike, and only one of them is secret. The public key is 87
  // characters and lives in app.js; the private key is 43 and lives only in
  // the dashboard. Pasting the public one gives "should be 32 bytes long when
  // decoded", which does not point at what actually went wrong.
  if (vapidPrivate === VAPID_PUBLIC_KEY) {
    console.error("send-push: VAPID_PRIVATE_KEY holds the PUBLIC key");
    return json({ error: "VAPID_PRIVATE_KEY is set to the PUBLIC key. It needs the 43-character private one." }, 500, origin);
  }

  try {
    webpush.setVapidDetails("mailto:kelly@kellyyager.com", VAPID_PUBLIC_KEY, vapidPrivate);
  } catch (e) {
    const msg = String((e as Error).message || e);
    // The LENGTH of what we were given, never the value. A length says which
    // string was pasted; the value would put a secret in a log.
    console.error("send-push: VAPID keys rejected:", msg, "- key length", vapidPrivate.length);
    return json({
      error: "VAPID keys rejected: " + msg.slice(0, 200),
      privateKeyLength: vapidPrivate.length,
      expectedLength: 43,
    }, 500, origin);
  }

  const payload = JSON.stringify({ title, body: text, tag: tag || undefined, url: "." + path });

  let sent = 0;
  const dead: string[] = [];
  for (const s of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        payload,
      );
      sent++;
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      // 404/410 mean the push service has dropped this subscription for good -
      // the member uninstalled, cleared data, or the browser rotated it. Keeping
      // it would mean failing on every future send forever.
      if (status === 404 || status === 410) {
        dead.push(s.id);
      } else {
        console.warn("send-push: send failed", status, String((e as Error).message || "").slice(0, 200));
        await admin.from("push_subscriptions")
          .update({ last_error: String(status || "error").slice(0, 100) })
          .eq("id", s.id);
      }
    }
  }

  if (dead.length) {
    await admin.from("push_subscriptions").delete().in("id", dead);
  }

  console.log("send-push:", sent, "sent,", dead.length, "pruned, by", who.user.id);
  return json({ ok: true, sent, removed: dead.length }, 200, origin);
}
