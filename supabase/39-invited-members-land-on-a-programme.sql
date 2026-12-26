-- 39 — an invited member arrives ON a programme
--
-- handle_new_user has never set program_id, so every account it creates starts
-- with no programme. A member with no programme dead-ends: the home feed
-- returns nothing, and the cached-profile path treats such a copy as not worth
-- opening on (app.js, tester T-37). That was survivable while every account was
-- made by hand in the dashboard and given a programme straight after. It stops
-- being survivable the moment admin's invite button is actually used, because
-- the member reads the invite mail, sets a password, signs in, and meets the
-- dead end before anyone can fix it for them.
--
-- So the programme comes in with the invite, as user metadata, and lands in the
-- same insert that creates the member. No window where the row exists without
-- it.
--
-- An id that is not in `programs` resolves to NULL rather than failing. The FK
-- would otherwise raise inside the trigger, which aborts the auth.users insert
-- and makes inviteUserByEmail fail with something unreadable. invite-member
-- validates the id before inviting, so a bad one should never get this far;
-- this is only here so that an invite sent from the Supabase dashboard, with no
-- metadata or a stale id, still creates a usable account.
--
-- Rebuilt from 04-fix-name-fallback.sql, which this supersedes. The name
-- fallback is unchanged.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  fallback text;
  wanted   text;
  resolved text;
begin
  -- "k_yager" -> "K Yager", "chris" -> "Chris". Separators become spaces and
  -- each word is capitalised; initcap alone would leave the underscore in.
  fallback := initcap(regexp_replace(split_part(new.email, '@', 1), '[._-]+', ' ', 'g'));

  wanted := nullif(new.raw_user_meta_data->>'program_id', '');
  if wanted is not null then
    select id into resolved from programs where id = wanted;
  end if;

  insert into members (id, email, first_name, last_name, program_id)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'first_name', ''), fallback),
    nullif(new.raw_user_meta_data->>'last_name', ''),
    resolved
  )
  on conflict (id) do nothing;

  insert into member_private (member_id) values (new.id) on conflict do nothing;
  insert into member_preferences (member_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

-- Who is already stranded. Not fixed automatically: picking a programme for a
-- real person is Chris's call, not a migration's.
select id, email, first_name, program_id
from members
where program_id is null
order by email;
