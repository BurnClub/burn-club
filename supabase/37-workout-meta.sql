-- Store the workout subtitle a member reads (2026-12-23).
--
-- A member's workout card shows a line under the title: "25 min - Glutes &
-- Quads". It is not authored, it is DERIVED - estimateCircuitMinutes and
-- deriveWorkoutFocus in admin/data.js, joined with a middle dot, exactly as
-- admin/app.js's syncCircuitToMemberApp builds it today.
--
-- The member app cannot derive it itself: deriveWorkoutFocus needs the whole
-- EXERCISE_LIBRARY to count body-part tags, and a second copy of that logic in
-- the member app is precisely the drift that left three workouts in data.js
-- that admin had never heard of. So the database carries the rendered string,
-- the same denormalisation messages.sender_name already uses, and for the same
-- reason: the reader should not have to reconstruct it.
--
-- Nullable on purpose. A workout with no meta is a workout the member app
-- renders from its bundled copy, which is the correct behaviour while the read
-- path is still rolling out - not an error.
--
-- Colour is deliberately NOT stored. It is a card accent (color-blue,
-- color-yellow) picked from a four-value palette, and the member app keeps the
-- colour it already has for a workout it already knows. Storing it would have
-- changed roughly three quarters of the cards for no reason.

alter table workouts add column if not exists meta text;

-- Check it took.
select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'workouts' and column_name = 'meta';
