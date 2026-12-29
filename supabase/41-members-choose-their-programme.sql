-- 41 — an invited member picks their own programme, once
--
-- Chris, 2026-12-28: the programme should be the INVITEE's choice, not the
-- admin's. Someone who picks the training they actually want is more likely to
-- stay and buy; someone dropped onto whatever staff guessed is not. Staff can
-- still pre-assign (a marketing push for one programme), but a plain invite
-- leaves it blank and the member chooses on first open.
--
-- This replaces a dead end rather than adding a screen. A member with no
-- programme already lands on showUnassignedScreen("no-program") - the "stale,
-- no program assigned" page Chris hit on 12-26 - which told them to wait for a
-- coach who was never coming. Same moment, same trigger; it now asks a question
-- instead of apologising.
--
-- TWO CHANGES, AND THE SECOND IS THE DELICATE ONE.

-- ======================================================== 1. WHAT IS OFFERED
-- Which programmes the chooser shows. A flag rather than a hardcoded list in
-- app.js, so the three trial weeks can be written and switched on without
-- touching the member app at all - the code ships before the content exists.
--
-- Defaults to false: no programme becomes choosable by accident, and in
-- particular nobody can put themselves on a full paid programme for free.
alter table programs
  add column if not exists offered_at_signup boolean not null default false;

-- ================================================= 2. THE ONE-TIME UNLOCK
-- protect_member_columns refuses every member-made change to program_id, which
-- is right: a member must not be able to move themselves between programmes,
-- and their history and schedule assume they cannot.
--
-- But "cannot CHANGE it" and "cannot SET it" are different rules, and only the
-- first one was ever wanted. Filling a NULL is not switching programmes - there
-- is nothing to switch away from, and it is the one moment the member knows
-- better than we do.
--
-- So: a member may fill an empty program_id with a programme that is offered at
-- signup. Once. After that old.program_id is no longer null and every later
-- attempt raises exactly as before. A SECURITY DEFINER function would NOT have
-- worked around this - auth.uid() still reports the caller inside one - which
-- is why the rule lives here, in the single place that decides it, rather than
-- in an RPC fighting its own trigger.
--
-- Every other column is guarded exactly as it was. Rewritten in full rather
-- than patched because this is `create or replace` on a security definer
-- function, and a half-remembered body here silently drops a guard.
create or replace function public.protect_member_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not is_staff() then
    -- The one permitted self-change, checked before the blanket refusal below.
    if new.program_id is distinct from old.program_id
       and not (old.program_id is null
                and new.program_id is not null
                and exists (select 1 from programs p
                            where p.id = new.program_id
                              and p.offered_at_signup)) then
      raise exception 'Only your coach can change that.' using errcode = '42501';
    end if;
    -- start_date rides along with that one choice, and only with it. A
    -- structured programme with no start date blocks the member on its OWN
    -- screen (app.js:12554) - it is what decides which week they begin on - so
    -- setting the programme without it would move them from one dead end to the
    -- next. Permitted only while filling an empty programme, never later, and
    -- never on its own.
    if new.start_date is distinct from old.start_date
       and not (old.start_date is null
                and old.program_id is null
                and new.program_id is not null) then
      raise exception 'Only your coach can change that.' using errcode = '42501';
    end if;
    if new.role         is distinct from old.role
    or new.access       is distinct from old.access
    or new.email        is distinct from old.email
    or new.member_since is distinct from old.member_since
    or new.badge        is distinct from old.badge
    or new.data_epoch   is distinct from old.data_epoch
    or new.id           is distinct from old.id then
      raise exception 'Only your coach can change that.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- ==================================================== WHAT THIS LOOKS LIKE NOW
-- Expect every programme to read false until the trial weeks are written and
-- switched on. An empty chooser is handled in the app - it falls back to the
-- old "your coach hasn't put you on a program yet" message rather than showing
-- a question with no answers.
select id, name, offered_at_signup from programs order by id;
