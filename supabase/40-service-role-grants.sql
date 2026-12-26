-- 40 — the service role can read what the Edge Functions ask it to read
--
-- Every grant in this project is to `authenticated` (02b-grants.sql and the
-- per-table grants after it). There is not one grant to `service_role`, which
-- was fine while nothing ran server-side, and has now cost us the same hour
-- twice:
--
--   * send-push, 2026-12-23: "Could not read devices" - no grant on
--     push_subscriptions. Fixed by hand at the time and never written down,
--     which is why it was not obvious the second time.
--   * invite-member, 2026-12-26: "Could not check the programme". NOT CONFIRMED
--     as the cause - the privilege listing afterwards showed service_role with
--     grants on tables nobody had granted it, so the live database evidently
--     has Supabase's defaults and this may have changed nothing. The function
--     log for that attempt names the real error and was never read.
--
-- So this file is belt-and-braces, not a diagnosis. It is still worth having:
-- a rebuilt database should not depend on defaults nobody wrote down.
--
-- service_role bypasses RLS, which is what makes people assume it bypasses
-- GRANTs too. It does not: they are separate checks, and a policy that would
-- allow the row is never reached if the role cannot touch the table at all.
--
-- Granted narrowly - read on the two tables the functions actually read, not
-- "all tables in schema public". A key that can already bypass every policy
-- should not also be handed every table by default.

grant usage on schema public to service_role;

-- invite-member validates program_id before inviting.
grant select on table programs to service_role;

-- send-push reads a member's devices. Granted by hand on 2026-12-23; repeated
-- here so a rebuilt database does not lose it. Harmless to re-run.
grant select on table push_subscriptions to service_role;

-- What the service role can now reach. Expect exactly these two tables.
select table_name, privilege_type
from information_schema.role_table_grants
where grantee = 'service_role' and table_schema = 'public'
order by table_name, privilege_type;
