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

Deno.serve(async (req: Request): Promise<Response> => {
  const origin = req.headers.get("Origin");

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

  const caller = createClient(url, anonKey, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: who, error: whoErr } = await caller.auth.getUser();
  if (whoErr || !who?.user) return json({ error: "Sign in first." }, 401, origin);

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
  const vapidPrivate = Deno.env.get("VAPID_PRIVATE_KEY");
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

  webpush.setVapidDetails("mailto:kelly@kellyyager.com", VAPID_PUBLIC_KEY, vapidPrivate);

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
});
