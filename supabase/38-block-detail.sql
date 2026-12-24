-- Columns for block and exercise detail the schema could not represent
-- (2026-12-23).
--
-- Found by round-tripping every circuit through the content tables and back:
-- 364 of 366 blocks came back identical, and the two that did not were losing
-- things the player actually runs on.
--
--   workout_blocks.hold   A static hold, in seconds, after the reps. The
--                         player builds its set list from it (app.js:6203,
--                         {num, reps, hold}) and renders it in the exercise
--                         label. block-static-hold exists to demonstrate one;
--                         without this column that workout seeds as an
--                         ordinary straight set.
--   workout_blocks.timed  An interval block with timed=false is REP-based, and
--                         the player runs it differently (app.js:6098). No
--                         block sets it false today, so nothing is broken
--                         right now - but a column that cannot say "false"
--                         guarantees the first one authored breaks silently.
--
--   block_exercises.cue       A short coaching note on one exercise ("Left",
--                             "right"). The member app authors 146 of them.
--   block_exercises.hold      A per-exercise hold, separate from the block's.
--                             Also excludes that exercise from weight tracking
--                             (app.js:7946), so losing it changes what gets
--                             logged, not just what is shown.
--   block_exercises.drop_set  A drop set. Named drop_set because DROP is a
--                             reserved word and a quoted column name would
--                             have to be quoted everywhere forever.
--   block_exercises.scheme    A per-exercise rep scheme, e.g. {10,10,10,10},
--                             distinct from the ladder scheme on the block.
--
-- All nullable: a workout that never had any of these is not missing them.
--
-- Re-run 03-seed-content.sql after this to populate them. That is safe - the
-- seed deletes workout_blocks and rebuilds, and block_exercises cascades.

alter table workout_blocks  add column if not exists hold     int;
alter table workout_blocks  add column if not exists timed    boolean;

alter table block_exercises add column if not exists cue      text;
alter table block_exercises add column if not exists hold     int;
alter table block_exercises add column if not exists drop_set boolean;
alter table block_exercises add column if not exists scheme   int[];

-- Check they took: expect six rows.
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and (table_name = 'workout_blocks'  and column_name in ('hold','timed')
    or table_name = 'block_exercises' and column_name in ('cue','hold','drop_set','scheme'))
order by table_name, column_name;
