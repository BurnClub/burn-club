-- Widen the workout_blocks type constraint to what the app actually builds
-- (2026-12-23).
--
-- 01-schema.sql allowed six block types:
--   straight, superset, interval, amrap, emom, ladder
--
-- The apps have since grown two more, and both are first-class:
--
--   cardio-choice  "Cardio — Your Choice". A whole branch of admin's editor
--                  knows it: admin/app.js:95 labels it, :105 tests for it,
--                  :3383 and :3580 treat it as its own shape with no exercise
--                  list, because the member picks the cardio themselves.
--   rest           A rest block inside a workout. The player builds a real
--                  phase for it (app.js:6242), with its own kind and progress
--                  label, and counts it among the phases it will run.
--
-- The constraint was never updated, so 03-seed-content.sql has been
-- UN-RUNNABLE for as long as a cardio-choice block has existed in
-- admin/data.js. That is almost certainly why the live database sat at 105
-- workouts while the app knew about 196: the seed stopped applying and nobody
-- noticed, because nothing reads these tables yet. Found 2026-12-23 when the
-- seed was re-run for the first time in a while and failed on
-- block-cardio-choice:
--
--   ERROR 23514: new row for relation "workout_blocks" violates check
--   constraint "workout_blocks_type_check"
--
-- RUN THIS BEFORE 03-seed-content.sql. On a database created from an updated
-- 01-schema.sql this is a no-op, which is the point: re-running it is safe.
--
-- 'rest' is included even though nothing in admin/data.js uses one today. The
-- member app's own data.js has two, the player supports them, and admin will
-- start writing workouts directly in the next phase — so leaving it out just
-- schedules this same failure for later.

alter table workout_blocks
  drop constraint if exists workout_blocks_type_check;

alter table workout_blocks
  add constraint workout_blocks_type_check
  check (type in ('straight','superset','interval','amrap','emom','ladder',
                  'cardio-choice','rest'));

-- Check it took: should list all eight.
select pg_get_constraintdef(oid) as workout_blocks_type_check
from pg_constraint
where conname = 'workout_blocks_type_check';
