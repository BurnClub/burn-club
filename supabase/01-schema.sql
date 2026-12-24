-- Burn Club — schema (2026-09-18)
-- Run once, in the Supabase SQL editor, before 02-policies.sql.
--
-- Phase 1: what the member app needs. Messaging, groups and challenge teams
-- are phase 2 and deliberately absent — testers can break the training app
-- without them, and they are the one area where a wrong policy leaks a
-- conversation rather than a preference.
--
-- Two conventions worth knowing before reading:
--   * Content ids are the text slugs the apps already use ('goblet-squat',
--     'tmb-w3-d2-home'), not uuids. They are authored, stable, and in the
--     exercises' case the id IS the video filename.
--   * Anything a member owns carries member_id and is covered by RLS in
--     02-policies.sql. Nothing here is readable without a policy.

-- ============================================================ content
-- Authored in admin, read by every signed-in member.

create table programs (
  id                text primary key,
  name              text not null,
  schedule_type     text not null check (schedule_type in ('rolling','structured')),
  status            text not null default 'active',
  duration_weeks    int,                    -- structured only
  workouts_per_week int,                    -- structured only
  circuits_per_week int,                    -- rolling only
  description       text,
  color             text
);

create table folders (
  id         text primary key,
  name       text not null,
  program_id text references programs(id) on delete cascade,
  is_live    boolean not null default false
);

create table exercises (
  id           text primary key,
  name         text not null,
  body_parts   text[] not null default '{}',
  equipment    text[] not null default '{}',
  modality     text not null default 'Strength',
  technique    text not null default '',
  track_weight boolean not null default false,
  -- The file is <id>.mp4 by convention, so this is generated rather than
  -- stored: one less thing to keep in sync, and it cannot drift from the id.
  video_path   text generated always as (id || '.mp4') stored
);

create table workouts (
  id            text primary key,
  -- Nullable on purpose: a draft sitting in the shared Working Folder belongs
  -- to no program yet, and foundations-intro is exactly that today. Requiring
  -- a program here would make an ordinary authoring state unrepresentable.
  program_id    text references programs(id) on delete cascade,
  folder_id     text references folders(id) on delete set null,
  -- Structured: slot_id is the session both variants share.
  slot_id       text,
  variant       text check (variant in ('home','gym')),
  -- Rolling: availability is a date instead.
  available_from date,
  is_always     boolean not null default false,
  category      text not null,
  tag           text,
  title         text not null,
  focus         text,
  difficulty    text,
  description   text,
  is_benchmark  boolean not null default false,
  benchmark_id  text,
  -- The derived subtitle a member reads under the title ("25 min - Glutes &
  -- Quads"). Derived by admin/data.js, stored here because the member app has
  -- no copy of that logic and should not grow one. 37-workout-meta.sql adds
  -- this to an existing database.
  meta          text,
  -- One Home and one Gym per session, enforced here rather than hoped for.
  unique (slot_id, variant)
);
create index on workouts (program_id);
create index on workouts (folder_id);

create table workout_blocks (
  id           bigint generated always as identity primary key,
  workout_id   text not null references workouts(id) on delete cascade,
  position     int not null,
  -- cardio-choice and rest were added to the apps later and the constraint was
  -- not, which made 03-seed-content.sql un-runnable without anyone noticing -
  -- nothing reads these tables yet. Widened here so a NEW database is correct
  -- from the start; 36-block-types.sql does the same to an existing one.
  type         text not null check (type in ('straight','superset','interval','amrap','emom','ladder',
                                             'cardio-choice','rest')),
  label        text,
  rounds       int,
  work_sec     int,
  rest_sec     int,
  duration_sec int,
  interval_sec int,
  scheme       int[],
  -- A static hold in seconds after the reps, and whether an interval block is
  -- timed or rep-based. The player runs on both (app.js:6203, :6098).
  -- 38-block-detail.sql adds these to an existing database.
  hold         int,
  timed        boolean,
  -- Also the key block_exercises is seeded through: a block is identified by
  -- its workout and its position, which lets the seed batch-insert instead of
  -- issuing one statement per row to discover each generated id.
  unique (workout_id, position)
);

create table block_exercises (
  id          bigint generated always as identity primary key,
  block_id    bigint not null references workout_blocks(id) on delete cascade,
  position    int not null,
  -- A real foreign key. Today a workout names its exercise as a string, which
  -- is exactly how an exercise silently loses its technique text and video.
  -- The database can simply refuse a name that isn't in the library.
  exercise_id text not null references exercises(id),
  sets        int,
  reps        int,
  -- Per-exercise detail the app authors: a coaching cue, a hold (which also
  -- excludes the exercise from weight tracking, app.js:7946), a drop set, and
  -- a rep scheme distinct from the block's ladder scheme. drop_set because
  -- DROP is reserved. 38-block-detail.sql adds these to an existing database.
  cue         text,
  hold        int,
  drop_set    boolean,
  scheme      int[],
  unique (block_id, position)
);

create table schedule_slots (
  program_id      text not null references programs(id) on delete cascade,
  day             int not null,               -- absolute: 1 .. weeks * 7
  type            text not null check (type in ('workout','rest')),
  workout_slot_id text,                       -- null on rest days
  primary key (program_id, day)
);

create table benchmarks (
  id         text primary key,
  program_id text not null references programs(id) on delete cascade,
  name       text not null,
  subtitle   text,
  score_type text not null check (score_type in ('rounds','time','reps','weight'))
);

create table app_settings   ( key text primary key, value jsonb not null );
create table block_format_notes ( block_type text primary key, body text not null );

-- ============================================================ people

create table members (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null unique,
  first_name   text not null,
  last_name    text,
  program_id   text references programs(id),
  access       text check (access in ('home','gym','both')),
  start_date   date,                          -- structured only
  member_since date,
  badge        text,
  -- Default is the least privileged value on purpose: a row created by any
  -- path that forgets to set this is a member, never staff.
  role         text not null default 'member' check (role in ('member','staff','admin')),
  -- Bumped by a reset. Each device remembers the last value it saw, and a
  -- higher one here tells it to discard its local copy rather than upload it.
  data_epoch   int not null default 0,
  created_at   timestamptz not null default now()
);

-- Coach-only fields live here rather than on members, because Postgres RLS is
-- ROW-level: a policy letting a member read their own row returns every column
-- of it. No member policy touches this table at all.
create table member_private (
  member_id        uuid primary key references members(id) on delete cascade,
  coach_notes      text not null default '',
  status           text not null default 'active',
  point_adjustment int not null default 0
);

-- ============================================================ member-owned
-- Thirteen tables, holding what were fifteen browser-local stores
-- (member_preferences absorbs four of them). Every one carries member_id and
-- gets the same policy pair. This is the surface a security review reviews.

create table completions (
  id             bigint generated always as identity primary key,
  member_id      uuid not null references members(id) on delete cascade,
  workout_id     text references workouts(id) on delete set null,
  slot_id        text,
  -- Copied at the time, deliberately. Editing a workout next month must not
  -- rewrite what somebody did last month.
  title          text not null,
  category       text,
  performed_on   date not null,
  minutes        int,
  calories       int,
  avg_heart_rate int,
  rpe            int check (rpe between 1 and 10),
  -- The app mints its own id before a completion reaches the server. Carrying
  -- it lets a retried sync recognise a row it already wrote rather than insert
  -- it twice, which is what a flaky gym connection produces.
  client_id      text,
  created_at     timestamptz not null default now()
);
-- A real unique constraint, not a partial index: ON CONFLICT can only infer a
-- partial index when the statement carries a matching WHERE clause, which the
-- client never sends. Nulls stay distinct, so rows without a client_id are fine.
alter table completions add constraint completions_member_client unique (member_id, client_id);
create index on completions (member_id, performed_on desc);
create index on completions (workout_id) where rpe is not null;  -- the RPE median

create table lifts (
  id                   bigint generated always as identity primary key,
  member_id            uuid not null references members(id) on delete cascade,
  -- The client's completion id, not the server's: weights are written the
  -- moment a workout ends, before any server id exists.
  completion_client_id text,
  completion_id        bigint references completions(id) on delete cascade,
  -- The name, for the same reason showcased_prs uses one — the app works in
  -- exercise names, and resolving to an id would fail silently.
  exercise_name        text,
  exercise_id          text references exercises(id),
  weight               numeric(6,2) not null,
  reps                 int,
  -- Per set, not per exercise (2026-10-02): a descending scheme usually means
  -- a different weight each set, and the member logs each one. set_label is
  -- what they saw on screen — "Round 2", "Set 3" — so history reads back in
  -- their words. See supabase/12-per-set-lifts.sql for the migration.
  set_number           int not null default 1,
  set_label            text,
  performed_on         date not null,
  unique (member_id, completion_client_id, exercise_name, set_number)
);
-- Personal bests and the progress chart are queries over this, not a second
-- stored copy that can disagree with it.
create index on lifts (member_id, exercise_id, performed_on desc);

create table checkins (
  member_id     uuid not null references members(id) on delete cascade,
  performed_on  date not null,
  -- The app asks exactly two scales, "Mentally" and "Physically". Admin can
  -- retitle them but cannot add a third, so fixed columns are right.
  mental        int check (mental between 1 and 10),
  physical      int check (physical between 1 and 10),
  sleep_hours   numeric(3,1) check (sleep_hours between 0 and 10),
  -- Lowercase: that is what the app stores. Capitalised values here would
  -- reject every insert.
  sleep_quality text check (sleep_quality in ('bad','ok','good','great')),
  note          text,
  -- A check-in the member chose to share with their coach.
  shared_at     timestamptz,
  primary key (member_id, performed_on)       -- one per member per day
);

create table member_habits (
  member_id uuid not null references members(id) on delete cascade,
  habit_id  text not null,
  label     text not null,
  -- `auto` ties a habit to a wearable metric so it ticks itself, and `target`
  -- is the threshold that counts as done. Without them an imported habit
  -- quietly stops being automatic.
  auto      text,
  target    int,
  position  int not null default 0,
  primary key (member_id, habit_id)
);

create table habit_checks (
  member_id  uuid not null references members(id) on delete cascade,
  -- Keyed on habit_id, not label: a renamed habit would otherwise orphan
  -- every check already recorded against it.
  habit_id   text not null,
  checked_on date not null,
  -- False is meaningful, not just an absent row. An auto habit ticks itself
  -- from the wearable's step count; unticking it is an override that has to
  -- beat the watch, and the app reads presence-in-the-log as the signal.
  checked    boolean not null default true,
  primary key (member_id, habit_id, checked_on)
);

create table benchmark_results (
  id           bigint generated always as identity primary key,
  member_id    uuid not null references members(id) on delete cascade,
  benchmark_id text not null references benchmarks(id) on delete cascade,
  performed_on date not null,
  -- A number for both score types: rounds completed, or a time in seconds.
  score        numeric not null,
  client_id    text
);
alter table benchmark_results add constraint benchmark_results_member_client unique (member_id, client_id);
create index on benchmark_results (member_id, benchmark_id, performed_on desc);

create table notebook_notes (
  member_id uuid not null references members(id) on delete cascade,
  -- Two ordered lists of plain strings, "coach" and "other" — the app puts no
  -- dates on notes at all, and position is the only ordering there is.
  kind      text not null check (kind in ('coach','other')),
  position  int not null,
  body      text not null,
  primary key (member_id, kind, position)
);

create table session_notes (
  member_id            uuid not null references members(id) on delete cascade,
  -- The app's own completion id, not the server's. A session note is written
  -- the moment a workout finishes, before any server id exists and often
  -- before the completion has synced — so this has to key on what the client
  -- already has.
  completion_client_id text not null,
  body                 text not null default '',
  primary key (member_id, completion_client_id)
);

create table showcased_prs (
  member_id     uuid not null references members(id) on delete cascade,
  -- The name, not a reference to exercises(id). That is what a workout block
  -- names and what a personal best is computed against; mapping to an id on
  -- the way in would fail silently for anything that did not resolve, and the
  -- failure mode is a member's pinned PR quietly disappearing.
  exercise_name text not null,
  primary key (member_id, exercise_name)
);

create table daily_stats (
  member_id  uuid not null references members(id) on delete cascade,
  stat_date  date not null,
  steps      int,
  calories   int,
  resting_hr int,
  primary key (member_id, stat_date)
);

create table in_progress_workout (
  member_id  uuid primary key references members(id) on delete cascade,
  workout_id text references workouts(id) on delete cascade,
  state      jsonb not null,
  updated_at timestamptz not null default now()
);

-- Four browser-local keys in one row: theme, tour flag, check-in switch and
-- notification toggles were all per-browser, so a reinstall replayed the tour
-- for someone who had finished it and re-asked about check-ins after they had
-- turned them off.
create table member_preferences (
  member_id            uuid primary key references members(id) on delete cascade,
  theme                text not null default 'system' check (theme in ('system','light','dark')),
  tour_seen            boolean not null default false,
  checkin_enabled      boolean not null default true,
  checkin_dismissed_on date,
  notification_prefs   jsonb not null default '{}'::jsonb,
  wearable             jsonb not null default '{}'::jsonb
);

create table health_profile (
  member_id  uuid primary key references members(id) on delete cascade,
  profile    jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
