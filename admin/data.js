// Sample data for the Burn Club admin prototype — placeholder content only, in-memory.

// ---------------- Dated publishing (2026-08-15) ----------------
// Rolling programs (Burn Club) used to publish by folder placement: staff
// copied a week's workouts into a "This Week's Workouts" live folder, moved
// last week's into "Previous Week", and deleted the week before that. Three
// ordered steps every Sunday, no warning if you got the order wrong, and the
// record of what ran when was destroyed each cycle.
//
// Now a workout carries its own availability and "this week" / "last week"
// are questions asked about that date, not places content is moved between.
// Nothing has to happen on a Sunday, and nothing ages out by being deleted.
//
// Two availability shapes, always explicit — there is deliberately no default,
// so a workout can't publish itself because someone forgot to pick:
//   { always: true }              evergreen (Stretch & Core), never rotates
//   { availableFrom: "2026-08-16" } goes live the week containing that date

// Local calendar-day key (YYYY-MM-DD). Not toISOString(), which converts to
// UTC and rolls "today" over to tomorrow in the evening for any timezone
// behind UTC — that bug already bit the member app's streak logic once.
function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parseDateKey(str) {
  const [y, m, d] = String(str).split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Weeks start MONDAY (2026-10-18). Must stay identical to data.js: admin tags
// a workout into a week and the member app decides whether that week is live,
// so a one-day disagreement here publishes the wrong circuits with nothing on
// screen to show for it.
function startOfWeek(d) {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return s;
}

function shiftWeeks(weekStartKeyStr, n) {
  const d = parseDateKey(weekStartKeyStr);
  d.setDate(d.getDate() + n * 7);
  return dateKey(d);
}

// The Monday of the week containing a given YYYY-MM-DD.
function weekStartKey(dateStr) {
  return dateKey(startOfWeek(parseDateKey(dateStr)));
}

function currentWeekStartKey() {
  return dateKey(startOfWeek(new Date()));
}

// "Week of Aug 17" — the heading a derived week group gets, replacing the
// folder names staff used to type by hand.
function weekLabel(weekStartKeyStr) {
  const d = parseDateKey(weekStartKeyStr);
  return `Week of ${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

// live | last-week | scheduled | past | always | undated. Keys are plain
// YYYY-MM-DD strings, so lexicographic comparison is chronological.
function circuitAvailability(circuit) {
  if (circuit.always) return { state: "always", weekStart: null };
  if (!circuit.availableFrom) return { state: "undated", weekStart: null };
  const wk = weekStartKey(circuit.availableFrom);
  const cur = currentWeekStartKey();
  if (wk === cur) return { state: "live", weekStart: wk };
  if (wk === shiftWeeks(cur, -1)) return { state: "last-week", weekStart: wk };
  return { state: wk > cur ? "scheduled" : "past", weekStart: wk };
}

// Seed dates are computed relative to today so the demo never goes stale —
// same reason the seeded completion history is generated rather than fixed.
const SEED_THIS_WEEK = currentWeekStartKey();
const SEED_LAST_WEEK = shiftWeeks(SEED_THIS_WEEK, -1);
const SEED_NEXT_WEEK = shiftWeeks(SEED_THIS_WEEK, 1);

// Body part is its own multi-select tag dimension, separate from modality —
// switched from broad zones (Full Body/Upper Body/Lower Body/Core) to specific
// muscle groups per Chris's request (2026-08-04), so filtering is actually
// useful for programming ("what hits Biceps") rather than a vague zone.
// "Full Body" stays as the one non-muscle-specific tag for true compound
// movers (Burpees, Sprint Intervals) where naming one muscle would be misleading.
// ---- Search tags (widened 2026-09-17) ----
// These are Chris's search vocabulary, not a schema: nothing computes from
// them. They drive the Exercise Library's filter checkboxes, the exercise
// edit modal and the builder's category chips, and that's all. So the list
// follows the spreadsheet rather than the other way round.
//
// Widened when the real 636-exercise library arrived and the old lists would
// have silently dropped tags across most of it: "DB" alone appeared on 261
// rows, roughly two fifths of the library, plus "Core" as a type on 94 rows
// and "Obliques" on 42. Short forms are canonical because that's what Chris
// writes in the sheet. TAG_ALIASES maps the long forms the seeded demo data
// used, his singular/plural drift, and the one spelling slip in the sheet, so
// both spellings land on one tag instead of becoming two filter chips for
// the same thing.
const BODY_PART_TAGS = ["Chest", "Back", "Low Back", "Shoulders", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Abs", "Obliques", "Core", "Glutes", "Quads", "Hamstrings", "Calves", "Hip Flexors", "Abductors", "Adductors", "Upper Body", "Lower Body", "Full Body", "New"];
// "New" is not a body part — it is a worklist (2026-10-07, Chris: "add a
// tag to all of the exercises with no tags called 'new' so i can search it
// and add the tags as i go"). It rides in bodyParts because that is what the
// Filters popup and the edit modal already read, so it needs no code: tick
// New in Filters to list them, untick it on an exercise once its real tags
// are in. When the last one is cleared, delete the tag from this line.
// Admin-only — the member app never reads bodyParts.
const MODALITY_TAGS = ["Strength", "Core", "Cardio", "Stretch", "Static Hold"];
const EQUIPMENT_TAGS = ["Bodyweight", "DB", "KB", "Barbell", "Bands", "Cable", "Machine", "Smith Machine", "Bench", "Box", "Plate", "Medicine Ball", "Sliders", "TRX", "Landmine", "Pull Up Bar", "Battle Ropes", "Jump Rope", "Treadmill", "Assault Bike", "Stairs", "Stadium", "PVC"];
const TAG_ALIASES = { "dumbbells": "DB", "dumbbell": "DB", "kettlebell": "KB", "kettlebells": "KB", "resistance band": "Bands", "resistance bands": "Bands", "band": "Bands", "box/step": "Box", "pull-up bar": "Pull Up Bar", "pullup bar": "Pull Up Bar", "assult bike": "Assault Bike", "endurance": "Cardio", "hip flexor": "Hip Flexors", "oblique": "Obliques" };

// Master exercise list — circuits are built by picking from this list rather than
// free-typing names, so naming stays consistent across circuits/programs.
// videoUrl is intentionally blank across the board — the field exists but actual
// video isn't being built out yet.
// ---- Exercise Library ----
// Chris's real library, imported from burn-club-exercise-template.xlsx on
// 2026-09-17. Ids are authored in the sheet, not derived here, because a
// video file is named for its exercise id (<id>.mp4, see import/video-spec.md)
// — changing an id orphans a video. videoUrl is deliberately left empty:
// the filename IS the id by convention, so storing it would be a second copy
// to keep in sync. Fill these in when the videos are actually hosted.
// Technique is blank on all but two; it arrives as its own upload later,
// which is why the importer only writes the columns a sheet carries.
const EXERCISE_LIBRARY = [
  { id: "bulgarian-split-squats", name: "Bulgarian Split Squats", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB", "KB"], technique: "Rear foot elevated behind you, lower straight down until the front thigh is parallel to the floor.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bulgarian-split-squats.mp4" },
  { id: "quarter-front-raise-to-quarter-lateral-raise", name: "1/4 Front Raise to 1/4 Lateral Raise", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells a quarter of the way to the front, lower, then the same to the sides.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quarter-front-raise-to-quarter-lateral-raise.mp4" },
  { id: "21s", name: "21s", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Barbell", "DB"], technique: "Seven curls to halfway up, seven from halfway to the top, then seven full reps without resting.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/21s.mp4" },
  { id: "2-way-lateral-raise", name: "2-Way Lateral Raise", bodyParts: ["Side Delts", "Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells out to the sides, lower, then raise them to the front, keeping the arms straight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/2-way-lateral-raise.mp4" },
  { id: "3-point-row", name: "3-Point Row", bodyParts: ["Back"], modality: "Strength", equipment: ["DB"], technique: "One hand on a bench for support, row the dumbbell to the hip with a flat back.", trackWeight: true, videoUrl: "" },
  { id: "3-way-hamstring-slide", name: "3-Way Hamstring Slide", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Sliders"], technique: "Heels on sliders, slide out and back in three directions, keeping the hips lifted throughout.", trackWeight: false, videoUrl: "" },
  { id: "3-way-tricep-kickback", name: "3-Way Tricep Kickback", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Hinge forward and extend the arm back three ways — neutral, palms up, palms down — keeping the elbow still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/3-way-tricep-kickback.mp4" },
  { id: "90-degree-lateral-raise", name: "90 Degree Lateral Raise", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Elbows bent to ninety degrees, raise the upper arms out to shoulder height and lower under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/90-degree-lateral-raise.mp4" },
  { id: "90-degree-supinated-to-pronated-rise-to-press", name: "90 Degree Supinated to Pronated Rise to Press", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Elbows at ninety and palms up, raise to shoulder height, rotate the palms forward, then press overhead.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/90-degree-supinated-to-pronated-rise-to-press.mp4" },
  { id: "90-90-hip-switch", name: "90/90 Hip Switch", bodyParts: ["Hip Flexors"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Sit with both knees bent at ninety, then rotate the knees to the other side without using the hands.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/90-90-hip-switch.mp4" },
  { id: "abduction", name: "Abduction", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Machine"], technique: "Sit tall on the machine and push the knees apart against the pads, returning slowly rather than letting them snap back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/abduction.mp4" },
  { id: "adduction", name: "Adduction", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Machine"], technique: "Sit tall on the machine and squeeze the knees together against the pads, releasing slowly under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/adduction.mp4" },
  { id: "adduction-static-hold", name: "Adduction Static Hold", bodyParts: ["Adductors", "Glutes"], modality: "Static Hold", equipment: ["Machine"], technique: "Squeeze the knees together against the pads and hold, breathing steadily without letting the tension drop.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/adduction-static-hold.mp4" },
  { id: "adductor-rocks", name: "Adductor Rocks", bodyParts: ["Adductors", "Glutes"], modality: "Stretch", equipment: ["Bodyweight"], technique: "On all fours with one leg out to the side, rock the hips back until you feel the inner thigh lengthen.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/adductor-rocks.mp4" },
  { id: "adductor-side-plank", name: "Adductor Side Plank", bodyParts: ["Adductors", "Glutes"], modality: "Strength", equipment: ["Bench"], technique: "Side plank with the top leg on a bench, lifting the hips by driving the inner thigh of the bottom leg down.", trackWeight: false, videoUrl: "" },
  { id: "air-squat", name: "Air Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Feet shoulder-width, sit the hips back and down until the thighs are parallel, then drive up through the heels.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/air-squat.mp4" },
  { id: "alternating-reverse-db-lunge", name: "Alternating Reverse DB Lunge", bodyParts: ["Quads", "Glutes", "Hamstrings", "New"], modality: "Strength", equipment: ["DB"], technique: "Dumbbells at the sides, step one foot back into a lunge, drive up, then alternate legs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-reverse-db-lunge.mp4" },
  { id: "alternating-barbell-reverse-lunge", name: "Alternating Barbell Reverse Lunge", bodyParts: ["Quads", "Glutes", "Hamstrings"], modality: "Strength", equipment: ["Barbell"], technique: "Bar on the upper back, step one foot back into a lunge, drive up through the front heel, then alternate.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-barbell-reverse-lunge.mp4" },
  { id: "alternating-bent-over-db-fly-w--static-hold", name: "Alternating Bent Over DB Fly w/ Static Hold", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, raise one dumbbell out to the side while holding the other out, then swap.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-bent-over-db-fly-w--static-hold.mp4" },
  { id: "alternating-crab-toe-taps", name: "Alternating Crab Toe Taps", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "In a crab position with the hips lifted, reach one hand to the opposite toe, then alternate.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-crab-toe-taps.mp4" },
  { id: "alternating-db-dead-bug", name: "Alternating DB Dead Bug", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["DB"], technique: "Lying with arms and knees up holding dumbbells, extend opposite arm and leg while keeping the low back flat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-db-dead-bug.mp4" },
  { id: "alternating-db-deadlift", name: "Alternating DB Deadlift", bodyParts: ["Hamstrings", "Back"], modality: "Strength", equipment: ["DB"], technique: "Hinge at the hips with a flat back and lower one dumbbell toward the floor at a time, driving up through the hips.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-db-deadlift.mp4" },
  { id: "alternating-db-forward-lunge", name: "Alternating DB Forward Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Dumbbells at the sides, step forward into a lunge until the back knee nearly touches, then push back and alternate.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-db-forward-lunge.mp4" },
  { id: "alternating-cross-body-hammer-curl", name: "Alternating Cross Body Hammer Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Palms facing in, curl one dumbbell across the body toward the opposite shoulder, then alternate.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-cross-body-hammer-curl.mp4" },
  { id: "alternating-db-curl", name: "Alternating DB Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Elbows tucked at the sides, curl one dumbbell at a time without swinging, lowering each under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-db-curl.mp4" },
  { id: "alternating-db-curtsey-lunge", name: "Alternating DB Curtsey Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Step one foot diagonally behind the other into a lunge, drive back to standing, then alternate sides.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-db-curtsey-lunge.mp4" },
  { id: "alternating-db-skull-crusher", name: "Alternating DB Skull Crusher", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Lying on a bench, lower one dumbbell toward the forehead by bending the elbow, then extend and alternate.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-db-skull-crusher.mp4" },
  { id: "single-arm-db-snatch", name: "Single Arm DB Snatch", bodyParts: ["Full Body", "New"], modality: "Strength", equipment: ["DB"], technique: "Hinge and drive the dumbbell from between the legs to overhead in one pull, locking the arm out at the top.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-db-snatch.mp4" },
  { id: "alternating-db-snatch", name: "Alternating DB Snatch", bodyParts: ["Full Body"], modality: "Strength", equipment: ["DB"], technique: "Drive one dumbbell from the floor to overhead in a single pull, lower it under control, then swap hands.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-db-snatch.mp4" },
  { id: "alternating-dead-bug", name: "Alternating Dead Bug", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying on the back with arms and knees up, extend opposite arm and leg slowly, keeping the low back pressed down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-dead-bug.mp4" },
  { id: "alternating-goblet-reverse-lunge-to-squat", name: "Alternating Goblet Reverse lunge to Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB", "KB"], technique: "Holding the weight at the chest, step back into a lunge, return, squat, then repeat on the other leg.", trackWeight: true, videoUrl: "" },
  { id: "alternating-grip-single-db-squat", name: "Alternating Grip Single DB Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hold one dumbbell at the chest and squat, swapping which hand is on top each rep.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-grip-single-db-squat.mp4" },
  { id: "alternating-kb-deadlift", name: "Alternating KB Deadlift", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["KB", "DB"], technique: "Hinge at the hips with a flat back, lowering one kettlebell toward the floor at a time.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-kb-deadlift.mp4" },
  { id: "alternating-lateral-raise", name: "Alternating Lateral Raise", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Raise one dumbbell out to shoulder height, lower it under control, then raise the other.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-lateral-raise.mp4" },
  { id: "alternating-lateral-squat-w--upright-row", name: "Alternating Lateral Squat w/ Upright Row", bodyParts: ["Quads", "Front Delts", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Step wide into a side squat, push back to centre, then pull the dumbbells up to chest height.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-lateral-squat-w--upright-row.mp4" },
  { id: "kneeling-supinated-cable-row", name: "Kneeling Supinated Cable Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable", "Bands"], technique: "Kneeling tall with palms up, row the handle to the ribs and squeeze the shoulder blades together.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kneeling-supinated-cable-row.mp4" },
  { id: "alternating-neutral-db-chest-fly", name: "Alternating Neutral DB Chest Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "Lying with palms facing in, lower one dumbbell out to the side in an arc, then bring it back and swap.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-neutral-db-chest-fly.mp4" },
  { id: "alternating-neutral-db-chest-press", name: "Alternating Neutral DB Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "Lying with palms facing in, press one dumbbell up at a time while holding the other at the chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-neutral-db-chest-press.mp4" },
  { id: "alternating-neutral-db-front-raise", name: "Alternating Neutral DB Front Raise", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Palms facing in, raise one dumbbell straight out in front to shoulder height, then alternate.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-neutral-db-front-raise.mp4" },
  { id: "alternating-neutral-db-shoulder-press", name: "Alternating Neutral DB Shoulder Press", bodyParts: ["Front Delts", "Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Palms facing in, press one dumbbell overhead at a time while keeping the other at the shoulder.", trackWeight: true, videoUrl: "" },
  { id: "alternating-plank-hip-dips", name: "Alternating Plank Hip Dips", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "From a forearm plank, rotate the hips to dip one side toward the floor, then the other, keeping the core braced.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-plank-hip-dips.mp4" },
  { id: "alternating-pronated-db-chest-press", name: "Alternating Pronated DB Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "Lying with palms facing forward, press one dumbbell up at a time while holding the other at the chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-pronated-db-chest-press.mp4" },
  { id: "alternating-quarter-lateral-raise-w--static-hold", name: "Alternating 1/4 Lateral Raise w/ Static Hold", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Hold one dumbbell out at shoulder height while raising the other a quarter of the way, then swap.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-quarter-lateral-raise-w--static-hold.mp4" },
  { id: "alternating-reverse-lunge-to-jump-squat", name: "Alternating Reverse Lunge to Jump Squat", bodyParts: ["Glutes", "Quads", "Hamstrings"], modality: "Strength", equipment: ["Bodyweight"], technique: "Step back into a lunge, return to centre, jump straight up, then lunge back on the other leg.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-reverse-lunge-to-jump-squat.mp4" },
  { id: "alternating-barbell-reverse-lunge-to-squat", name: "Alternating Barbell Reverse Lunge to Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Barbell"], technique: "Bar on the back, step back into a lunge, return, squat, then repeat starting with the other leg.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-barbell-reverse-lunge-to-squat.mp4" },
  { id: "alternating-runners-lunge", name: "Alternating Runners Lunge", bodyParts: ["Lower Body"], modality: "Strength", equipment: ["Bodyweight"], technique: "Step into a deep lunge and drop the back knee toward the floor, hands down inside the front foot, then swap.", trackWeight: false, videoUrl: "" },
  { id: "alternating-side-plank", name: "Alternating Side Plank", bodyParts: ["Obliques", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Hold a side plank on one forearm, rotate through to the other side, keeping the hips lifted throughout.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-side-plank.mp4" },
  { id: "alternating-single-arm-db-thruster", name: "Alternating Single Arm DB Thruster", bodyParts: ["Side Delts", "Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Front squat with one dumbbell at the shoulder, then drive up and press it overhead, alternating arms.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-single-arm-db-thruster.mp4" },
  { id: "alternating-single-arm-lat-pulldown", name: "Alternating Single Arm Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable", "Bands"], technique: "Pull one handle down to the shoulder by driving the elbow toward the hip, then control it back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-single-arm-lat-pulldown.mp4" },
  { id: "alternating-single-leg-raise-heel-taps", name: "Alternating Single Leg Raise/Heel Taps", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying flat with the low back pressed down, lower one leg to tap the heel, then raise it and swap.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-single-leg-raise-heel-taps.mp4" },
  { id: "alternating-single-leg-up-and-overs", name: "Alternating Single Leg Up and Overs", bodyParts: ["Abs", "Quads"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying on the back, lift one leg up and across the body, then return it and repeat on the other side.", trackWeight: false, videoUrl: "" },
  { id: "alternating-single-leg-v-up", name: "Alternating Single Leg V-Up", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying flat, lift the torso and one straight leg to meet in the middle, then lower and alternate legs.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-single-leg-v-up.mp4" },
  { id: "alternating-split-stance-db-row", name: "Alternating Split Stance DB Row", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["DB"], technique: "Split stance with a flat back, row one dumbbell to the hip at a time, squeezing the shoulder blade.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-split-stance-db-row.mp4" },
  { id: "alternating-standing-toe-taps", name: "Alternating Standing Toe Taps", bodyParts: ["Lower Body", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Standing tall, lift one knee and tap the toe with the opposite hand, then alternate at a steady pace.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-standing-toe-taps.mp4" },
  { id: "supinated-db-chest-press", name: "Supinated DB Chest Press", bodyParts: ["Chest", "New"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Lying on a bench with palms facing you, press both dumbbells up over the chest and lower them under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-chest-press.mp4" },
  { id: "alternating-supinated-db-chest-press", name: "Alternating Supinated DB Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Palms facing you, press one dumbbell up at a time while holding the other at the chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-supinated-db-chest-press.mp4" },
  { id: "alternating-supinated-db-curl", name: "Alternating Supinated DB Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Palms up, curl one dumbbell at a time without swinging, lowering each under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-supinated-db-curl.mp4" },
  { id: "alternating-wall-leaning-psoas-march", name: "Alternating Wall Leaning Psoas March", bodyParts: ["Lower Body"], modality: "Core", equipment: ["Bodyweight"], technique: "Lean into a wall with the weight on one foot and drive the opposite knee up, alternating at a steady march.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/alternating-wall-leaning-psoas-march.mp4" },
  { id: "american-kb-swing", name: "American KB Swing", bodyParts: ["Full Body", "Lower Body"], modality: "Strength", equipment: ["KB", "DB"], technique: "Hinge at the hips and swing the kettlebell all the way overhead using hip drive, not the arms.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/american-kb-swing.mp4" },
  { id: "arm-circles", name: "Arm Circles", bodyParts: ["Upper Body"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Arms straight out to the sides, draw small circles forward, then reverse the direction.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/arm-circles.mp4" },
  { id: "arms-only-assault-bike", name: "Arms Only Assault Bike", bodyParts: ["Upper Body"], modality: "Cardio", equipment: ["Assault Bike"], technique: "Keep the feet off the pedals and drive the handles back and forth with the arms alone.", trackWeight: false, videoUrl: "" },
  { id: "arnold-press", name: "Arnold Press", bodyParts: ["Side Delts", "Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Start with palms facing you at the shoulders, rotate them outward as you press overhead.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/arnold-press.mp4" },
  { id: "around-the-world-raise", name: "Around the World Raise", bodyParts: ["Side Delts", "Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Arms straight, sweep the dumbbells from the hips out to the sides and together overhead, then reverse.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/around-the-world-raise.mp4" },
  { id: "around-the-world-raise-into-upright-row", name: "Around the World Raise into Upright Row", bodyParts: ["Front Delts", "Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Sweep the dumbbells out and overhead, lower them to the hips, then pull them up to chest height.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/around-the-world-raise-into-upright-row.mp4" },
  { id: "assault-echo-bike", name: "Assault/Echo Bike", bodyParts: ["Upper Body", "Lower Body"], modality: "Cardio", equipment: ["Assault Bike"], technique: "Drive with the legs and push and pull the handles together, keeping the effort steady rather than surging.", trackWeight: false, videoUrl: "" },
  { id: "band-assisted-pistol-squats", name: "Band Assisted Pistol Squats", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bands"], technique: "Hold the band for support and sit down on one leg with the other extended, driving back up through the heel.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/band-assisted-pistol-squats.mp4" },
  { id: "assisted-chin-up", name: "Assisted Chin Up", bodyParts: ["Back", "Upper Body"], modality: "Strength", equipment: ["Machine"], technique: "Palms facing you on the bar, pull the chest to the bar and lower all the way down under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/assisted-chin-up.mp4" },
  { id: "assisted-chin-up-static-hold", name: "Assisted Chin Up Static Hold", bodyParts: ["Back", "Upper Body"], modality: "Static Hold", equipment: ["Machine"], technique: "Pull up until the chin clears the bar and hold there, keeping the shoulders down away from the ears.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/assisted-chin-up-static-hold.mp4" },
  { id: "assisted-cossack-squat", name: "Assisted Cossack Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Feet wide, shift the weight over one bent leg with the other straight, using a support for balance.", trackWeight: false, videoUrl: "" },
  { id: "assisted-pull-up", name: "Assisted Pull Up", bodyParts: ["Back", "Upper Body"], modality: "Strength", equipment: ["Machine"], technique: "Palms facing away, pull the chest toward the bar by driving the elbows down, then lower under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/assisted-pull-up.mp4" },
  { id: "assisted-pull-up-static-hold", name: "Assisted Pull Up Static Hold", bodyParts: ["Back", "Upper Body"], modality: "Static Hold", equipment: ["Machine"], technique: "Pull up until the chin clears the bar and hold, keeping the shoulder blades pulled down.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/assisted-pull-up-static-hold.mp4" },
  { id: "band-assisted-pull-up", name: "Band Assisted Pull Up", bodyParts: ["Back", "Upper Body"], modality: "Strength", equipment: ["Bands"], technique: "Foot in the band, pull the chest toward the bar by driving the elbows down, then lower slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/band-assisted-pull-up.mp4" },
  { id: "seated-around-the-world", name: "Seated Around the World", bodyParts: ["Side Delts", "Front Delts"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Seated upright, sweep the dumbbells from the hips out to the sides and together overhead, then reverse.", trackWeight: true, videoUrl: "" },
  { id: "ball-slams", name: "Ball Slams", bodyParts: ["Abs", "Obliques", "Back"], modality: "Core", equipment: ["Medicine Ball"], technique: "Lift the ball overhead, then slam it into the floor using the whole body, catching it on the bounce.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/ball-slams.mp4" },
  { id: "band-external-rotations-field-goals", name: "Band External Rotations/Field Goals", bodyParts: ["Front Delts", "Side Delts"], modality: "Stretch", equipment: ["Bands"], technique: "Elbows at the sides and bent to ninety, pull the band apart by rotating the forearms outward.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/band-external-rotations-field-goals.mp4" },
  { id: "band-face-pulls", name: "Band Face Pulls", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Bands"], technique: "Pull the band toward the face with the elbows high, squeezing the rear shoulders at the end.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/band-face-pulls.mp4" },
  { id: "band-high-row", name: "Band High Row", bodyParts: ["Rear Delts", "Back"], modality: "Strength", equipment: ["Bands"], technique: "Row the band toward the upper chest with the elbows flared, squeezing the shoulder blades together.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/band-high-row.mp4" },
  { id: "band-pull-apart-w--slow-eccentric", name: "Band Pull Apart w/ Slow Eccentric", bodyParts: ["Rear Delts"], modality: "Stretch", equipment: ["Bands"], technique: "Pull the band apart at chest height, then take three or four seconds to let it back in.", trackWeight: false, videoUrl: "" },
  { id: "band-pull-aparts", name: "Band Pull Aparts", bodyParts: ["Rear Delts", "Side Delts"], modality: "Stretch", equipment: ["Bands"], technique: "Arms straight at chest height, pull the band apart until it touches the chest, then release slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/band-pull-aparts.mp4" },
  { id: "banded-clamshell", name: "Banded Clamshell", bodyParts: ["Lower Body"], modality: "Stretch", equipment: ["Bands"], technique: "Lying on one side with knees bent and a band above the knees, open the top knee without rolling the hips back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-clamshell.mp4" },
  { id: "banded-duck-walk", name: "Banded Duck Walk", bodyParts: ["Lower Body"], modality: "Stretch", equipment: ["Bands"], technique: "Band above the knees, sink into a half squat and step sideways, keeping tension on the band throughout.", trackWeight: false, videoUrl: "" },
  { id: "banded-fire-hydrant", name: "Banded Fire Hydrant", bodyParts: ["Lower Body"], modality: "Stretch", equipment: ["Bands"], technique: "On all fours with a band above the knees, lift one knee out to the side without twisting the torso.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-fire-hydrant.mp4" },
  { id: "banded-glute-bridge-static-hold-abductions", name: "Banded Glute Bridge Static Hold Abductions", bodyParts: ["Glutes", "Abductors"], modality: "Strength", equipment: ["Bands", "DB"], technique: "Hold the hips up at the top and push the knees out against the band, pulsing without dropping the hips.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-glute-bridge-static-hold-abductions.mp4" },
  { id: "banded-glute-bridge-w--abductions", name: "Banded Glute Bridge w/ Abductions", bodyParts: ["Glutes", "Abductors"], modality: "Strength", equipment: ["Bands", "DB"], technique: "Drive the hips up, push the knees apart against the band, bring them back, then lower.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-glute-bridge-w--abductions.mp4" },
  { id: "banded-hip-extension", name: "Banded Hip Extension", bodyParts: ["Glutes", "Lower Body"], modality: "Strength", equipment: ["Bands"], technique: "Band around the foot, drive the leg back and up by squeezing the glute, without arching the low back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-hip-extension.mp4" },
  { id: "banded-hip-thrust", name: "Banded Hip Thrust", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bands"], technique: "Shoulders on a bench and a band above the knees, drive the hips up until the body is flat, then lower.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-hip-thrust.mp4" },
  { id: "banded-hip-thrust-static-hold-abductions", name: "Banded Hip Thrust Static Hold Abductions", bodyParts: ["Glutes", "Abductors"], modality: "Strength", equipment: ["Bands"], technique: "Hold the hips up at the top and push the knees out against the band, keeping the hips level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-hip-thrust-static-hold-abductions.mp4" },
  { id: "banded-hip-thrust-w--abductions", name: "Banded Hip Thrust w/ Abductions", bodyParts: ["Glutes", "Abductors"], modality: "Strength", equipment: ["Bands"], technique: "Drive the hips to the top, push the knees apart against the band, bring them back, then lower.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-hip-thrust-w--abductions.mp4" },
  { id: "banded-narrow-to-wide-jump-squat", name: "Banded Narrow to Wide Jump Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bands"], technique: "Squat with the feet narrow, jump and land wide into another squat, then jump back to narrow.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-narrow-to-wide-jump-squat.mp4" },
  { id: "banded-plank-w--alternating-leg-raise", name: "Banded Plank w/ Alternating Leg Raise", bodyParts: ["Abs", "Glutes"], modality: "Core", equipment: ["Bands"], technique: "Hold a plank with a band above the ankles and lift one leg at a time, keeping the hips level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-plank-w--alternating-leg-raise.mp4" },
  { id: "banded-row-to-rdl", name: "Banded Row to RDL", bodyParts: ["Back", "Hamstrings", "Glutes"], modality: "Strength", equipment: ["Bands", "DB"], technique: "Row the band to the ribs, then hinge at the hips with a flat back and return to standing.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-row-to-rdl.mp4" },
  { id: "banded-row-w--slow-eccentric", name: "Banded Row w/ Slow Eccentric", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["Bands", "DB"], technique: "Row the band to the ribs, then take three or four seconds to let the arms straighten.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-row-w--slow-eccentric.mp4" },
  { id: "banded-squat-w--alternating-kickbacks", name: "Banded Squat w/ Alternating Kickbacks", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bands"], technique: "Squat, and as you stand, drive one leg back against the band, alternating legs each rep.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-squat-w--alternating-kickbacks.mp4" },
  { id: "banded-squat-w--alternating-side-steps", name: "Banded Squat w/ Alternating Side Steps", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Bands"], technique: "Squat, then step one foot out to the side against the band, alternating directions.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-squat-w--alternating-side-steps.mp4" },
  { id: "banded-sumo-squat-w--half-rep", name: "Banded Sumo Squat w/ Half Rep", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Bands"], technique: "Feet wide and toes out, squat to the bottom, rise halfway, sink again, then stand all the way up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-sumo-squat-w--half-rep.mp4" },
  { id: "banded-squat", name: "Banded Squat", bodyParts: ["Quads", "Glutes", "New"], modality: "Strength", equipment: ["Bands"], technique: "Band above the knees, sit the hips back and down while pushing the knees out against the band.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-squat.mp4" },
  { id: "banded-thruster", name: "Banded Thruster", bodyParts: ["Full Body"], modality: "Strength", equipment: ["Bands", "DB"], technique: "Front squat with the band at the shoulders, then drive up and press overhead in one movement.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-thruster.mp4" },
  { id: "barbell-bench-press", name: "Barbell Bench Press", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Barbell"], technique: "Shoulder blades pinned to the bench and feet planted. Lower the bar to the mid-chest, then press straight up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-bench-press.mp4" },
  { id: "barbell-box-squat", name: "Barbell Box Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Barbell"], technique: "Sit back until you touch the box without relaxing onto it, then drive straight up through the heels.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-box-squat.mp4" },
  { id: "barbell-drag-curl", name: "Barbell Drag Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Barbell"], technique: "Curl the bar by pulling the elbows back so the bar drags up the body rather than swinging out.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-drag-curl.mp4" },
  { id: "barbell-hip-thrusts", name: "Barbell Hip Thrusts", bodyParts: ["Glutes", "Hamstrings"], modality: "Strength", equipment: ["Barbell"], technique: "Shoulders on a bench and bar across the hips, drive up until the body is flat, squeezing the glutes.", trackWeight: true, videoUrl: "" },
  { id: "barbell-pusk-jerk", name: "Barbell Pusk Jerk", bodyParts: ["Front Delts", "Side Delts", "Upper Body"], modality: "Strength", equipment: ["Barbell"], technique: "Dip at the knees, drive the bar up, then drop under it and catch it locked out overhead.", trackWeight: true, videoUrl: "" },
  { id: "barbell-push-press", name: "Barbell Push Press", bodyParts: ["Front Delts", "Upper Body"], modality: "Strength", equipment: ["Barbell"], technique: "Dip slightly at the knees, then drive the bar overhead using leg drive plus a shoulder press.", trackWeight: true, videoUrl: "" },
  { id: "barbell-rdl", name: "Barbell RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Barbell"], technique: "Hinge at the hips with a soft knee, lowering the bar down the thighs until you feel the hamstrings.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-rdl.mp4" },
  { id: "barbell-split-squat", name: "Barbell Split Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Barbell"], technique: "Feet staggered with the bar on the back, lower the back knee toward the floor, then drive up.", trackWeight: true, videoUrl: "" },
  { id: "barbell-squat", name: "Barbell Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Barbell"], technique: "Bar on the upper back, sit down between the hips with the knees tracking over the toes, then drive up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-squat.mp4" },
  { id: "barbell-z-press", name: "Barbell Z Press", bodyParts: ["Front Delts", "Side Delts"], modality: "Strength", equipment: ["Barbell"], technique: "Sit on the floor with legs straight and press the bar overhead, keeping the torso upright without leaning.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-z-press.mp4" },
  { id: "bear-crawl", name: "Bear Crawl", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "On hands and toes with the knees just off the floor, crawl forward moving opposite hand and foot together.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bear-crawl.mp4" },
  { id: "bear-crawl-to-plank", name: "Bear Crawl to Plank", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Crawl forward a few steps, then drop into a plank and hold briefly before crawling on.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bear-crawl-to-plank.mp4" },
  { id: "bear-crawl-shoulder-taps", name: "Bear Crawl Shoulder Taps", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Knees hovering just off the floor, tap one hand to the opposite shoulder without letting the hips rock.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bear-crawl-shoulder-taps.mp4" },
  { id: "bear-crawl-to-narrow-push-up", name: "Bear Crawl to Narrow Push Up", bodyParts: ["Abs", "Chest", "Triceps"], modality: "Core", equipment: ["Bodyweight"], technique: "Crawl forward a few steps, then drop into a push-up with the hands close together.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bear-crawl-to-narrow-push-up.mp4" },
  { id: "bear-plank", name: "Bear Plank", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Hands under shoulders and knees under hips, hover the knees an inch off the floor and hold.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bear-plank.mp4" },
  { id: "bear-plank-w--kb-db-pass", name: "Bear Plank w/ KB/DB Pass", bodyParts: ["Abs", "Obliques", "Shoulders"], modality: "Core", equipment: ["DB", "KB"], technique: "Knees hovering, pass the weight from one hand to the other under the body without rocking the hips.", trackWeight: true, videoUrl: "" },
  { id: "bear-shoulder-taps-to-plank", name: "Bear Shoulder Taps to Plank", bodyParts: ["Abs", "Obliques", "Shoulders"], modality: "Core", equipment: ["DB", "KB"], technique: "From a bear plank tap each shoulder, then step back into a full plank and return.", trackWeight: true, videoUrl: "" },
  { id: "behind-the-back-external-rotations", name: "Behind the Back External Rotations", bodyParts: ["Shoulders", "Upper Body"], modality: "Stretch", equipment: ["Bands"], technique: "Hands behind the back holding a band, rotate the forearms away from the body to open the shoulders.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/behind-the-back-external-rotations.mp4" },
  { id: "bench-box-pistol-squats", name: "Bench/Box Pistol Squats", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bench", "Box"], technique: "Stand on one leg and sit back to lightly touch the bench, then drive up without using the other foot.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bench-box-pistol-squats.mp4" },
  { id: "bent-over-high-row", name: "Bent Over High Row", bodyParts: ["Rear Delts", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, row the dumbbells up toward the chest with the elbows wide and high.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bent-over-high-row.mp4" },
  { id: "bent-over-neutral-db-fly", name: "Bent Over Neutral DB Fly", bodyParts: ["Rear Delts", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with palms facing in, raise the dumbbells out to the sides, squeezing the rear shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bent-over-neutral-db-fly.mp4" },
  { id: "bicycles", name: "Bicycles", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying on the back, bring opposite elbow to opposite knee in a pedalling motion, keeping the low back down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bicycles.mp4" },
  { id: "banded-good-morning", name: "Banded Good Morning", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Bands"], technique: "Band across the upper back, hinge forward with a flat back until you feel the hamstrings, then stand.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/banded-good-morning.mp4" },
  { id: "bootstraps", name: "Bootstraps", bodyParts: ["Lower Body"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Hold the toes with both hands and straighten the legs as far as they will go, then sink back into a squat.", trackWeight: false, videoUrl: "" },
  { id: "bottoms-up-kb-single-arm-press", name: "Bottoms Up KB Single Arm Press", bodyParts: ["Shoulders", "Side Delts", "Front Delts"], modality: "Strength", equipment: ["KB"], technique: "Hold the kettlebell upside down by the handle and press it overhead, gripping hard to keep it balanced.", trackWeight: true, videoUrl: "" },
  { id: "box-dips-w--bent-knees", name: "Box Dips w/ Bent Knees", bodyParts: ["Triceps", "Chest"], modality: "Strength", equipment: ["Box", "Bench"], technique: "Hands on the box behind you and knees bent, lower until the elbows reach ninety, then press back up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/box-dips-w--bent-knees.mp4" },
  { id: "box-jumps", name: "Box Jumps", bodyParts: ["Quads", "Glutes"], modality: "Cardio", equipment: ["Box", "Bench"], technique: "Jump onto the box landing softly with both feet and bent knees, then step back down rather than jumping.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/box-jumps.mp4" },
  { id: "box-bench-step-ups", name: "Box/Bench Step Ups", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Box", "Bench"], technique: "Step the whole foot onto the box and drive up through that heel, controlling the way back down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/box-bench-step-ups.mp4" },
  { id: "bulgarian-db-rdl", name: "Bulgarian DB RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Rear foot on a bench, hinge forward over the front leg with a flat back, then drive back up.", trackWeight: true, videoUrl: "" },
  { id: "bulgarian-jump-split-squat", name: "Bulgarian Jump Split Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bench"], technique: "Rear foot elevated, lower into a split squat then jump off the front leg, landing softly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bulgarian-jump-split-squat.mp4" },
  { id: "burpee", name: "Burpee", bodyParts: ["Full Body", "Lower Body"], modality: "Strength", equipment: ["Bodyweight"], technique: "Drop into a squat, kick back to a plank, do a push-up, jump the feet in, then explode up into a jump.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/burpee.mp4" },
  { id: "cable-chest-fly", name: "Cable Chest Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["Cable"], technique: "Arms slightly bent, bring the handles together in front of the chest in a wide arc, then open slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-chest-fly.mp4" },
  { id: "cable-curl-w--rope", name: "Cable Curl w/ Rope", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Cable"], technique: "Elbows pinned at the sides, curl the rope up and turn the palms out slightly at the top.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-curl-w--rope.mp4" },
  { id: "cable-curl-w--straight-bar", name: "Cable Curl w/ Straight Bar", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Cable"], technique: "Elbows pinned at the sides, curl the bar to the chest without letting the elbows drift forward.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-curl-w--straight-bar.mp4" },
  { id: "cable-external-rotation", name: "Cable External Rotation", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Cable"], technique: "Elbow at the side and bent to ninety, rotate the forearm away from the body against the cable.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-external-rotation.mp4" },
  { id: "cable-glute-kickback", name: "Cable Glute Kickback", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Cable"], technique: "Strap on the ankle, drive the leg straight back by squeezing the glute, without arching the low back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-glute-kickback.mp4" },
  { id: "cable-internal-rotation", name: "Cable Internal Rotation", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Cable"], technique: "Elbow at the side and bent to ninety, rotate the forearm across the body against the cable.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-internal-rotation.mp4" },
  { id: "cable-leg-raise-abduction", name: "Cable Leg Raise/Abduction", bodyParts: ["Abductors", "Lower Body"], modality: "Strength", equipment: ["Cable"], technique: "Strap on the ankle, lift the leg out to the side against the cable, keeping the torso still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-leg-raise-abduction.mp4" },
  { id: "cable-pull-through", name: "Cable Pull Through", bodyParts: ["Glutes", "Lower Body"], modality: "Strength", equipment: ["Cable"], technique: "Face away from the stack, hinge at the hips and pull the rope through by driving the hips forward.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-pull-through.mp4" },
  { id: "pulse-squat", name: "Pulse Squat", bodyParts: ["Quads", "Glutes", "New"], modality: "Strength", equipment: ["Bodyweight"], technique: "Sit into a squat and pulse up and down through the bottom few inches without standing all the way up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pulse-squat.mp4" },
  { id: "cable-pulse-squat", name: "Cable Pulse Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Cable"], technique: "Hold the cable at the chest and pulse through the bottom of the squat without standing fully.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-pulse-squat.mp4" },
  { id: "cable-rdl", name: "Cable RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Cable"], technique: "Hinge at the hips with a flat back and a soft knee, letting the cable pull you into the stretch.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-rdl.mp4" },
  { id: "cable-rdl-to-squat", name: "Cable RDL to Squat", bodyParts: ["Hamstrings", "Quads", "Glutes"], modality: "Strength", equipment: ["Cable"], technique: "Hinge into an RDL, return to standing, then sit into a squat before repeating.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-rdl-to-squat.mp4" },
  { id: "cable-squat-walk", name: "Cable Squat Walk", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Cable"], technique: "Hold the cable at the chest in a half squat and step sideways against the resistance.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-squat-walk.mp4" },
  { id: "cable-band-press-w--rotation", name: "Cable/Band Press w/ Rotation", bodyParts: ["Shoulders", "Front Delts", "Side Delts"], modality: "Strength", equipment: ["Cable", "Bands"], technique: "Press the handle forward while rotating the torso, turning the back foot to follow.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-band-press-w--rotation.mp4" },
  { id: "calf-raise", name: "Calf Raise", bodyParts: ["Calves"], modality: "Strength", equipment: ["Bodyweight"], technique: "Rise onto the toes as high as you can, pause at the top, then lower the heels slowly past level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/calf-raise.mp4" },
  { id: "calf-raise-on-leg-press", name: "Calf Raise on Leg Press", bodyParts: ["Calves"], modality: "Strength", equipment: ["Machine"], technique: "Push the platform away with the balls of the feet, then let the heels come back slowly for a stretch.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/calf-raise-on-leg-press.mp4" },
  { id: "captain-morgan-hold", name: "Captain Morgan Hold", bodyParts: ["Lower Body", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Stand on one leg with the other knee lifted to ninety and hold still, resisting any sway.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/captain-morgan-hold.mp4" },
  { id: "cardio-of-your-choice", name: "Cardio of Your Choice", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Pick any machine or activity and work at a steady effort for the time given.", trackWeight: false, videoUrl: "" },
  { id: "chest-supported-incline-db-row", name: "Chest Supported Incline DB Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Chest against the incline bench, row the dumbbells to the hips and squeeze the shoulder blades.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/chest-supported-incline-db-row.mp4" },
  { id: "chest-shoulder-doorway-stretch", name: "Chest/Shoulder Doorway Stretch", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Forearm on the door frame with the elbow at shoulder height, step through until the chest opens.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/chest-shoulder-doorway-stretch.mp4" },
  { id: "chin-up", name: "Chin Up", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["Pull Up Bar"], technique: "Palms facing you, pull the chest toward the bar by driving the elbows down, then lower all the way.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/chin-up.mp4" },
  { id: "chin-up-w--slow-eccentric", name: "Chin Up w/ Slow Eccentric", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["Pull Up Bar"], technique: "Pull the chest to the bar, then take three or four seconds to lower all the way down.", trackWeight: false, videoUrl: "" },
  { id: "clamshell-glute-bridge", name: "Clamshell Glute Bridge", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Drive the hips up with the knees apart and hold them open, squeezing the glutes throughout.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/clamshell-glute-bridge.mp4" },
  { id: "continuous-curls", name: "Continuous Curls", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Curl without pausing at the top or bottom, keeping constant tension through the biceps.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/continuous-curls.mp4" },
  { id: "contralateral-db-kb-staggered-stance-rdl", name: "Contralateral DB/KB Staggered Stance RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB", "KB"], technique: "Weight in the hand opposite the working leg, hinge over the front leg with a flat back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/contralateral-db-kb-staggered-stance-rdl.mp4" },
  { id: "copenhagen-tuck-plank", name: "Copenhagen Tuck Plank", bodyParts: ["Adductors"], modality: "Strength", equipment: ["Bench"], technique: "Side plank with the top leg's inner thigh on the bench and the bottom knee tucked, lifting the hips.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/copenhagen-tuck-plank.mp4" },
  { id: "copenhagen-tuck-plank-hip-dips", name: "Copenhagen Tuck Plank Hip Dips", bodyParts: ["Adductors"], modality: "Strength", equipment: ["Bench"], technique: "From the Copenhagen position, lower the hips toward the floor and lift them back up under control.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/copenhagen-tuck-plank-hip-dips.mp4" },
  { id: "corkscrew-plank", name: "Corkscrew Plank", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "From a forearm plank, rotate the hips to one side and back, twisting through the waist rather than the shoulders.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/corkscrew-plank.mp4" },
  { id: "cossack-squat", name: "Cossack Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Feet wide, shift the weight over one bent leg while the other stays straight with the toe up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cossack-squat.mp4" },
  { id: "cossack-squat-to-box", name: "Cossack Squat to Box", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Box"], technique: "Feet wide, sit over one bent leg until you touch the box, then drive back to centre.", trackWeight: false, videoUrl: "" },
  { id: "cross-mountain-climbers", name: "Cross Mountain Climbers", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "From a plank, drive each knee toward the opposite elbow, keeping the hips level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cross-mountain-climbers.mp4" },
  { id: "crossbody-kb-db-rdl-w--slow-eccentric", name: "Crossbody KB/DB RDL w/ Slow Eccentric", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["KB", "DB"], technique: "Hinge over one leg with the weight across the body, taking three or four seconds on the way down.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/crossbody-kb-db-rdl-w--slow-eccentric.mp4" },
  { id: "crossbody-step-ups", name: "Crossbody Step Ups", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Box"], technique: "Step up onto the box leading with the far foot so the working leg crosses the body.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/crossbody-step-ups.mp4" },
  { id: "db-box-step-overs", name: "DB Box Step Overs", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Box", "DB"], technique: "Step up onto the box and straight down the other side, leading with the same foot each rep.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-box-step-overs.mp4" },
  { id: "db-calf-raises", name: "DB Calf Raises", bodyParts: ["Calves"], modality: "Strength", equipment: ["DB", "KB"], technique: "Dumbbells at the sides, rise onto the toes as high as possible, then lower the heels slowly.", trackWeight: true, videoUrl: "" },
  { id: "db-chest-fly", name: "DB Chest Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Arms slightly bent, lower the dumbbells out to the sides in a wide arc, then bring them back together.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-chest-fly.mp4" },
  { id: "db-chest-fly-to-narrow-press", name: "DB Chest Fly to Narrow Press", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Open into a fly, bring the dumbbells together over the chest, then press them up with the elbows tucked.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-chest-fly-to-narrow-press.mp4" },
  { id: "db-chest-fly-w--supination", name: "DB Chest Fly w/ Supination", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Open into a fly, then turn the palms up as you bring the dumbbells together at the top.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-chest-fly-w--supination.mp4" },
  { id: "db-chest-press", name: "DB Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Lying on a bench, press the dumbbells up over the chest and lower them until the elbows reach the ribs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-chest-press.mp4" },
  { id: "db-curl-to-press", name: "DB Curl to Press", bodyParts: ["Biceps", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Curl the dumbbells to the shoulders, then press them straight overhead before reversing both halves.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-curl-to-press.mp4" },
  { id: "db-curtis-p", name: "DB Curtis P", bodyParts: ["Lower Body", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "Lunge, curl into the rack position, squat, then press overhead — one continuous sequence.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-curtis-p.mp4" },
  { id: "db-curtsey-lunge", name: "DB Curtsey Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Step one foot diagonally behind the other into a lunge, then drive back up to standing.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-curtsey-lunge.mp4" },
  { id: "db-curtsey-lunge-to-knee-up", name: "DB Curtsey Lunge to Knee Up", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Curtsey lunge behind, then drive the same knee up to hip height as you stand.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-curtsey-lunge-to-knee-up.mp4" },
  { id: "db-dead-bug-to-reverse-crunch", name: "DB Dead Bug to Reverse Crunch", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["DB"], technique: "Extend opposite arm and leg, return, then curl the hips off the floor before repeating.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-dead-bug-to-reverse-crunch.mp4" },
  { id: "db-deficit-split-squat", name: "DB Deficit Split Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Front foot raised, lower the back knee further than usual, then drive up through the front heel.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-deficit-split-squat.mp4" },
  { id: "db-fire-hydrant", name: "DB Fire Hydrant", bodyParts: ["Lower Body", "Adductors"], modality: "Stretch", equipment: ["DB"], technique: "On all fours with a dumbbell behind the knee, lift the leg out to the side without twisting the torso.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-fire-hydrant.mp4" },
  { id: "db-front-raise-to-press", name: "DB Front Raise to Press", bodyParts: ["Front Delts", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells to shoulder height in front, then press them overhead before lowering.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-front-raise-to-press.mp4" },
  { id: "db-glute-bridge", name: "DB Glute Bridge", bodyParts: ["Glutes"], modality: "Strength", equipment: ["DB"], technique: "Dumbbell across the hips, drive up until the body is straight and squeeze the glutes at the top.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-glute-bridge.mp4" },
  { id: "db-high-row-complex", name: "DB High Row Complex", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, work through high rows, flies and pulls back to back without resting.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-high-row-complex.mp4" },
  { id: "db-high-row-to-fly", name: "DB High Row to Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, row the dumbbells high toward the chest, then open them out into a fly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-high-row-to-fly.mp4" },
  { id: "db-hip-extension", name: "DB Hip Extension", bodyParts: ["Glutes"], modality: "Strength", equipment: ["DB"], technique: "Dumbbell behind the knee, drive the leg back and up by squeezing the glute, keeping the back flat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-hip-extension.mp4" },
  { id: "db-hip-thrust", name: "DB Hip Thrust", bodyParts: ["Glutes"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Shoulders on a bench with a dumbbell across the hips, drive up until the body is flat, then lower.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-hip-thrust.mp4" },
  { id: "dp-hip-thrust-static-hold", name: "DP Hip Thrust Static Hold", bodyParts: ["Glutes"], modality: "Static Hold", equipment: ["DB", "Bench"], technique: "Drive the hips to the top and hold there, squeezing the glutes without letting the hips drop.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/dp-hip-thrust-static-hold.mp4" },
  { id: "db-power-jacks", name: "DB Power Jacks", bodyParts: ["Shoulders", "Lower Body"], modality: "Cardio", equipment: ["DB"], technique: "Jump the feet wide and narrow while pressing the dumbbells overhead and back down with each jump.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-power-jacks.mp4" },
  { id: "db-pullover", name: "DB Pullover", bodyParts: ["Back"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Lying on a bench, lower the dumbbell back over the head with soft elbows, then pull it back over the chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-pullover.mp4" },
  { id: "db-pullover-into-press", name: "DB Pullover into Press", bodyParts: ["Back", "Chest"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Pull the dumbbell over the chest from behind the head, then press it straight up before repeating.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-pullover-into-press.mp4" },
  { id: "db-push-jerk", name: "DB Push Jerk", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Dip at the knees, drive the dumbbells up, then drop under them and catch them locked out overhead.", trackWeight: true, videoUrl: "" },
  { id: "db-rdl", name: "DB RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hinge at the hips with a soft knee, lowering the dumbbells down the thighs until you feel the hamstrings.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-rdl.mp4" },
  { id: "db-rdl-to-curl-and-press", name: "DB RDL to Curl and Press", bodyParts: ["Hamstrings", "Biceps", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "Hinge into an RDL, stand, curl the dumbbells, then press them overhead.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-rdl-to-curl-and-press.mp4" },
  { id: "db-rdl-to-top-loaded-reverse-lunge", name: "DB RDL to Top Loaded Reverse Lunge", bodyParts: ["Quads", "Hamstrings", "Lower Body"], modality: "Strength", equipment: ["DB"], technique: "Hinge into an RDL, then bring the dumbbells to the shoulders and step back into a lunge.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-rdl-to-top-loaded-reverse-lunge.mp4" },
  { id: "db-rdl-to-top-loaded-squat", name: "DB RDL to Top Loaded Squat", bodyParts: ["Quads", "Hamstrings", "Lower Body"], modality: "Strength", equipment: ["DB"], technique: "Hinge into an RDL, then bring the dumbbells to the shoulders and squat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-rdl-to-top-loaded-squat.mp4" },
  { id: "db-rdl-w--half-rep", name: "DB RDL w/ Half Rep", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hinge to the bottom, rise halfway, hinge again, then stand all the way up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-rdl-w--half-rep.mp4" },
  { id: "db-reverse-crunch", name: "DB Reverse Crunch", bodyParts: ["Abs"], modality: "Core", equipment: ["DB"], technique: "Dumbbell held between the feet, curl the hips off the floor to bring the knees toward the chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-reverse-crunch.mp4" },
  { id: "db-reverse-fly", name: "DB Reverse Fly", bodyParts: ["Rear Delts", "Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, raise the dumbbells out to the sides, squeezing the shoulder blades together.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-reverse-fly.mp4" },
  { id: "db-skull-crushers-in-glute-bridge-static-hold", name: "DB Skull Crushers in Glute Bridge Static Hold", bodyParts: ["Triceps", "Glutes", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "Hold the hips up in a bridge while lowering the dumbbells to the forehead and pressing back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-skull-crushers-in-glute-bridge-static-hold.mp4" },
  { id: "db-skull-crushers-w--reverse-crunch", name: "DB Skull Crushers w/ Reverse Crunch", bodyParts: ["Triceps", "Abs", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "Lower the dumbbells toward the forehead, press up, then curl the hips off the floor.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-skull-crushers-w--reverse-crunch.mp4" },
  { id: "db-skull-crushers-w--slow-eccentric", name: "DB Skull Crushers w/ Slow Eccentric", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Take three or four seconds lowering the dumbbells to the forehead, then press back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-skull-crushers-w--slow-eccentric.mp4" },
  { id: "db-split-squat", name: "DB Split Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Feet staggered, lower the back knee toward the floor, then drive up through the front heel.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-split-squat.mp4" },
  { id: "db-split-squat-w--rotation", name: "DB Split Squat w/ Rotation", bodyParts: ["Quads", "Glutes", "Abs"], modality: "Strength", equipment: ["DB"], technique: "Lower into a split squat, then rotate the torso over the front leg before standing.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-split-squat-w--rotation.mp4" },
  { id: "db-split-stance-row", name: "DB Split Stance Row", bodyParts: ["Back", "Lower Body"], modality: "Strength", equipment: ["DB"], technique: "Feet staggered with a flat back, row the dumbbells to the hips and squeeze the shoulder blades.", trackWeight: true, videoUrl: "" },
  { id: "db-squat-to-calf-raise", name: "DB Squat to Calf Raise", bodyParts: ["Quads", "Calves", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Squat down, drive up to standing, then rise onto the toes before lowering the heels.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-squat-to-calf-raise.mp4" },
  { id: "db-swing", name: "DB Swing", bodyParts: ["Lower Body", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hinge at the hips and swing the dumbbell to chest height using hip drive, not the arms.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-swing.mp4" },
  { id: "db-thruster-to-top-loaded-forward-lunge", name: "DB Thruster to Top Loaded Forward Lunge", bodyParts: ["Lower Body", "Shoulders", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Front squat and press overhead, then bring the weights to the shoulders and lunge forward.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-thruster-to-top-loaded-forward-lunge.mp4" },
  { id: "db-thruster", name: "DB Thruster", bodyParts: ["Lower Body", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Front squat with the dumbbells at the shoulders, then drive up and press them overhead in one move.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-thruster.mp4" },
  { id: "db-upright-row", name: "DB Upright Row", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Pull the dumbbells up the front of the body to chest height, leading with the elbows.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-upright-row.mp4" },
  { id: "db-upright-row-to-power-clean-and-jerk", name: "DB Upright Row to Power Clean and Jerk", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Upright row, then pull the dumbbells to the shoulders and drive them overhead.", trackWeight: true, videoUrl: "" },
  { id: "db-upright-row-to-pushout", name: "DB Upright Row to Pushout", bodyParts: ["Front Delts", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Pull the dumbbells to chest height, then push them straight out in front before returning.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-upright-row-to-pushout.mp4" },
  { id: "db-walking-lunge", name: "DB Walking Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Dumbbells at the sides, step forward until the back knee nearly touches the floor, then drive up and step through.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-walking-lunge.mp4" },
  { id: "db-walk-lunge-to-squat", name: "DB Walk Lunge to Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Walk forward into a lunge on each leg, then squat before carrying on.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-walk-lunge-to-squat.mp4" },
  { id: "kb-db-goblet-good-morning", name: "KB/DB Goblet Good Morning", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Weight at the chest, hinge forward with a flat back until you feel the hamstrings, then stand.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kb-db-goblet-good-morning.mp4" },
  { id: "dead-bug-db-chest-press", name: "Dead Bug DB Chest Press", bodyParts: ["Chest", "Abs"], modality: "Strength", equipment: ["DB"], technique: "Hold the dead bug position with the knees up and press the dumbbells over the chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/dead-bug-db-chest-press.mp4" },
  { id: "dead-bug-db-skull-crusher", name: "Dead Bug DB Skull Crusher", bodyParts: ["Triceps", "Abs"], modality: "Strength", equipment: ["DB"], technique: "Knees up in the dead bug position, lower the dumbbells toward the forehead and press back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/dead-bug-db-skull-crusher.mp4" },
  { id: "dead-bug-static-hold", name: "Dead Bug Static Hold", bodyParts: ["Abs"], modality: "Static Hold", equipment: ["DB"], technique: "Hold arms and knees up off the floor with the low back pressed down, breathing steadily.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/dead-bug-static-hold.mp4" },
  { id: "dead-stop-kb-swing", name: "Dead Stop KB Swing", bodyParts: ["Full Body", "Back"], modality: "Strength", equipment: ["KB", "DB"], technique: "Start each rep with the bell on the floor, hiking it back and driving the hips to swing it up.", trackWeight: true, videoUrl: "" },
  { id: "deadball-over-shoulder", name: "Deadball Over Shoulder", bodyParts: ["Back", "Full Body"], modality: "Cardio", equipment: ["Medicine Ball"], technique: "Hinge down, lift the ball and drive it up over one shoulder, alternating shoulders each rep.", trackWeight: false, videoUrl: "" },
  { id: "death-march", name: "Death March", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Walk forward one step at a time, hinging into a single-leg RDL with each step.", trackWeight: true, videoUrl: "" },
  { id: "decline-cable-chest-fly", name: "Decline Cable Chest Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["Cable"], technique: "Bring the handles together down and in front of the hips in a wide arc, then open slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/decline-cable-chest-fly.mp4" },
  { id: "decline-push-up", name: "Decline Push Up", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bodyweight"], technique: "Feet raised on a box, lower the chest to the floor keeping the body in a straight line.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/decline-push-up.mp4" },
  { id: "devils-press", name: "Devils Press", bodyParts: ["Full Body"], modality: "Strength", equipment: ["DB"], technique: "Burpee down to the dumbbells, then swing them from the floor to overhead in one movement.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/devils-press.mp4" },
  { id: "diamond-plank", name: "Diamond Plank", bodyParts: ["Abs", "Upper Body"], modality: "Core", equipment: ["Bodyweight"], technique: "Forearm plank with the hands together forming a triangle, holding the body in a straight line.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/diamond-plank.mp4" },
  { id: "diamond-plank-jacks", name: "Diamond Plank Jacks", bodyParts: ["Abs", "Upper Body"], modality: "Core", equipment: ["Bodyweight"], technique: "Hold a diamond plank and jump the feet wide and back in, keeping the hips level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/diamond-plank-jacks.mp4" },
  { id: "downward-dog", name: "Downward Dog", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Hands and feet on the floor, push the hips up and back into an inverted V with a long spine.", trackWeight: false, videoUrl: "" },
  { id: "downward-dog-to-bear-plank", name: "Downward Dog to Bear Plank", bodyParts: ["Abs", "Upper Body"], modality: "Core", equipment: ["Bodyweight"], technique: "From downward dog, shift forward and lower to a bear plank with the knees hovering.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/downward-dog-to-bear-plank.mp4" },
  { id: "downward-dog-to-plank", name: "Downward Dog to Plank", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "From downward dog, shift the hips forward into a straight-line plank, then push back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/downward-dog-to-plank.mp4" },
  { id: "downward-dog-to-single-leg-crunch", name: "Downward Dog to Single Leg Crunch", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "From downward dog, drive one knee toward the chest, then send it back and swap sides.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/downward-dog-to-single-leg-crunch.mp4" },
  { id: "downward-dog-push-ups", name: "Downward Dog Push Ups", bodyParts: ["Abs", "Chest"], modality: "Core", equipment: ["Bodyweight"], technique: "Hips high in downward dog, bend the elbows to lower the crown of the head toward the floor.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/downward-dog-push-ups.mp4" },
  { id: "dual-db-push-press", name: "Dual DB Push Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Dip at the knees, then drive both dumbbells overhead using leg drive plus a shoulder press.", trackWeight: true, videoUrl: "" },
  { id: "dual-db-top-loaded-squat", name: "Dual DB Top Loaded Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Dumbbells resting on the shoulders, sit down between the hips and drive back up through the heels.", trackWeight: true, videoUrl: "" },
  { id: "dual-kb-db-sumo-deadlift", name: "Dual KB/DB Sumo Deadlift", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["KB", "DB"], technique: "Wide stance with the weights between the feet, hinge with a flat back and drive up through the hips.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/dual-kb-db-sumo-deadlift.mp4" },
  { id: "eccentric-push-up", name: "Eccentric Push Up", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Box", "Bench"], technique: "Take three or four seconds lowering the chest to the floor, then push back up at normal speed.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/eccentric-push-up.mp4" },
  { id: "eccentric-step-up", name: "Eccentric Step Up", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Box", "Bench"], technique: "Step up normally, then take three or four seconds lowering back down under control.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/eccentric-step-up.mp4" },
  { id: "every-other-stair-jump-squat", name: "Every Other Stair Jump Squat", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Stadium"], technique: "Jump up two stairs at a time landing in a squat, absorbing the impact with bent knees.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/every-other-stair-jump-squat.mp4" },
  { id: "every-other-stair-lateral-squat", name: "Every Other Stair Lateral Squat", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Stadium"], technique: "Facing sideways, step up two stairs at a time and sink into a squat on each one.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/every-other-stair-lateral-squat.mp4" },
  { id: "every-other-stair-lunge", name: "Every Other Stair Lunge", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Stadium"], technique: "Step up two stairs at a time, lowering into a lunge on each step before driving up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/every-other-stair-lunge.mp4" },
  { id: "every-other-stair-sprint", name: "Every Other Stair Sprint", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Stadium"], technique: "Sprint up taking two stairs at a time, driving the knees and pumping the arms.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/every-other-stair-sprint.mp4" },
  { id: "explosive-bench-push-up", name: "Explosive Bench Push Up", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench"], technique: "Hands on the bench, lower the chest then push hard enough for the hands to leave the surface.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/explosive-bench-push-up.mp4" },
  { id: "ez-bar-cable-tricep-pushdown", name: "EZ Bar Cable Tricep Pushdown", bodyParts: ["Triceps"], modality: "Strength", equipment: ["Cable"], technique: "Elbows pinned at the sides, push the bar down until the arms are straight, then return slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/ez-bar-cable-tricep-pushdown.mp4" },
  { id: "cable-face-pull-w--pause", name: "Cable Face Pull w/ Pause", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Cable"], technique: "Pull the rope toward the face with high elbows, hold for a beat, then return under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-face-pull-w--pause.mp4" },
  { id: "cable-face-pull", name: "Cable Face Pull", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Cable"], technique: "Pull the rope toward the face with the elbows high, squeezing the rear shoulders at the end.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-face-pull.mp4" },
  { id: "farmers-carry", name: "Farmers Carry", bodyParts: ["Upper Body", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Heavy weights at the sides, walk tall with the shoulders back and the core braced.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/farmers-carry.mp4" },
  { id: "feet-elevated-banded-hip-march", name: "Feet Elevated Banded Hip March", bodyParts: ["Hip Flexors", "Glutes", "Hamstrings"], modality: "Strength", equipment: ["Bench", "Bands"], technique: "Feet on a bench with the hips up, march one knee at a time against the band without dropping the hips.", trackWeight: false, videoUrl: "" },
  { id: "fire-hydrant", name: "Fire Hydrant", bodyParts: ["Glutes", "Adductors", "Abductors"], modality: "Stretch", equipment: ["Bodyweight"], technique: "On all fours, lift one knee out to the side without letting the torso twist.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/fire-hydrant.mp4" },
  { id: "flutter-kicks", name: "Flutter Kicks", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying flat with the low back pressed down, kick the straight legs up and down in small alternating beats.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/flutter-kicks.mp4" },
  { id: "forward-to-reverse-lunge", name: "Forward to Reverse Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Lunge forward, push back to standing, then step the same leg back into a reverse lunge.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/forward-to-reverse-lunge.mp4" },
  { id: "forward-to-reverse-lunge-into-jump-squat", name: "Forward to Reverse Lunge into Jump Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Lunge forward, then back, then jump straight up from a squat before repeating.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/forward-to-reverse-lunge-into-jump-squat.mp4" },
  { id: "front-raise-w--rotation", name: "Front Raise w/ Rotation", bodyParts: ["Front Delts", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells in front to shoulder height, rotating the palms up as they rise.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/front-raise-w--rotation.mp4" },
  { id: "front-to-lateral-raise", name: "Front to Lateral Raise", bodyParts: ["Front Delts", "Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells straight out in front, lower, then raise them out to the sides.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/front-to-lateral-raise.mp4" },
  { id: "functional-progression", name: "Functional Progression", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Work through the movements in the order given, taking each one at a controlled pace.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/functional-progression.mp4" },
  { id: "glute-biased-step-up", name: "Glute Biased Step Up", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bodyweight", "Box"], technique: "Step onto a higher box and lean the torso forward slightly, driving up through the heel.", trackWeight: false, videoUrl: "" },
  { id: "glute-bridge-static-hold", name: "Glute Bridge Static Hold", bodyParts: ["Glutes"], modality: "Static Hold", equipment: ["DB"], technique: "Drive the hips up until the body is straight and hold, squeezing the glutes throughout.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/glute-bridge-static-hold.mp4" },
  { id: "glute-bridge-w--pause", name: "Glute Bridge w/ Pause", bodyParts: ["Glutes"], modality: "Strength", equipment: ["DB"], technique: "Drive the hips up, hold for two seconds at the top, then lower under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/glute-bridge-w--pause.mp4" },
  { id: "glute-focused-kb-db-bulgarian-split-squat", name: "Glute Focused KB/DB Bulgarian Split Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Rear foot on a bench, lean the torso forward over the front leg as you lower.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/glute-focused-kb-db-bulgarian-split-squat.mp4" },
  { id: "glute-focused-kb-db-reverse-lunge", name: "Glute Focused KB/DB Reverse Lunge", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Step back into a lunge with the torso leaning forward slightly, driving up through the front heel.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/glute-focused-kb-db-reverse-lunge.mp4" },
  { id: "glute-focused-split-squat", name: "Glute Focused Split Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Feet staggered with the torso leaning forward slightly, lower the back knee and drive up through the front heel.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/glute-focused-split-squat.mp4" },
  { id: "goblet-squat", name: "Goblet Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hold the weight at the chest and squat down between the knees, keeping the chest tall.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/goblet-squat.mp4" },
  { id: "heels-elevated-goblet-squat", name: "Heels Elevated Goblet Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Heels on a plate, hold the weight at the chest and squat down, staying upright throughout.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/heels-elevated-goblet-squat.mp4" },
  { id: "goblet-weighted-good-morning", name: "Goblet Weighted Good Morning", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB", "KB"], technique: "Weight at the chest, hinge forward with a flat back until you feel the hamstrings, then stand.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/goblet-weighted-good-morning.mp4" },
  { id: "barbell-good-morning", name: "Barbell Good Morning", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Barbell"], technique: "Bar on the upper back, hinge forward with a flat back and a soft knee, then drive the hips through.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-good-morning.mp4" },
  { id: "good-morning-to-squat", name: "Good Morning to Squat", bodyParts: ["Hamstrings", "Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight", "Barbell"], technique: "Hinge forward with a flat back, return to standing, then sit straight down into a squat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/good-morning-to-squat.mp4" },
  { id: "gorilla-row", name: "Gorilla Row", bodyParts: ["Back"], modality: "Strength", equipment: ["DB"], technique: "Hinged over two dumbbells on the floor, row one at a time to the hip while the other stays down.", trackWeight: true, videoUrl: "" },
  { id: "hack-squat", name: "Hack Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Machine"], technique: "Back against the pad, lower until the knees reach ninety, then drive up without locking out.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hack-squat.mp4" },
  { id: "half-burpee-to-db-tricep-kickback", name: "Half Burpee to DB Tricep Kickback", bodyParts: ["Full Body", "Triceps"], modality: "Strength", equipment: ["DB"], technique: "Jump back to a plank and in again, then hinge forward and extend both arms back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/half-burpee-to-db-tricep-kickback.mp4" },
  { id: "half-burpee-to-db-upright-row", name: "Half Burpee to DB Upright Row", bodyParts: ["Full Body"], modality: "Strength", equipment: ["DB"], technique: "Jump back to a plank and in again, then pull the dumbbells up to chest height.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/half-burpee-to-db-upright-row.mp4" },
  { id: "half-kneeling-ipsilateral-shoulder-press", name: "Half Kneeling Ipsilateral Shoulder Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Kneel with the same-side knee down as the pressing arm, then press overhead without leaning.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/half-kneeling-ipsilateral-shoulder-press.mp4" },
  { id: "half-kneeling-windmill", name: "Half Kneeling Windmill", bodyParts: ["Abs", "Shoulders", "Obliques"], modality: "Strength", equipment: ["KB", "DB"], technique: "Weight locked out overhead, hinge sideways to reach the opposite hand toward the floor, eyes on the weight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/half-kneeling-windmill.mp4" },
  { id: "db-hammer-curl", name: "DB Hammer Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Palms facing in, curl the dumbbells without swinging, lowering each under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-hammer-curl.mp4" },
  { id: "db-hammer-curl-static-hold", name: "DB Hammer Curl Static Hold", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Hold the dumbbells halfway up with the palms facing in, keeping the elbows pinned at the sides.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-hammer-curl-static-hold.mp4" },
  { id: "hammer-curl-w--supination", name: "Hammer Curl w/ Supination", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Start with the palms facing in and rotate them up as you curl, squeezing at the top.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hammer-curl-w--supination.mp4" },
  { id: "hamstring-curl-w--sliders", name: "Hamstring Curl w/ Sliders", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Sliders"], technique: "Hips lifted and heels on sliders, pull the heels in toward the hips, then slide them out slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hamstring-curl-w--sliders.mp4" },
  { id: "hamstring-runners", name: "Hamstring Runners", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Sliders"], technique: "Hips lifted with heels on sliders, draw one heel in at a time in an alternating running action.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hamstring-runners.mp4" },
  { id: "hamstring-scoops", name: "Hamstring Scoops", bodyParts: ["Hamstrings"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Step one heel forward with the toe up and scoop the hands down past the leg, feeling the hamstring.", trackWeight: false, videoUrl: "" },
  { id: "hamstring-walkout", name: "Hamstring Walkout", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Bodyweight"], technique: "From standing, walk the hands out to a plank and back without bending the knees.", trackWeight: false, videoUrl: "" },
  { id: "hanging-knee-tucks", name: "Hanging Knee Tucks", bodyParts: ["Abs"], modality: "Core", equipment: ["Pull Up Bar"], technique: "Hanging from the bar, curl the knees up toward the chest without swinging, then lower under control.", trackWeight: false, videoUrl: "" },
  { id: "heel-slides", name: "Heel Slides", bodyParts: ["Lower Body", "Abs"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Slide your heels along the floor while keeping the toes pointed", trackWeight: false, videoUrl: "" },
  { id: "heels-elevated-hip-thrust", name: "Heels Elevated Hip Thrust", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bench"], technique: "Heels on a plate with the shoulders on a bench, drive the hips up until the body is flat.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/heels-elevated-hip-thrust.mp4" },
  { id: "high-plank", name: "High Plank", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Hands under the shoulders with the body in a straight line, bracing the core so the hips do not sag.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/high-plank.mp4" },
  { id: "high-to-low-plank", name: "High to Low Plank", bodyParts: ["Abs", "Upper Body"], modality: "Core", equipment: ["Bodyweight"], technique: "Lower from the hands to the forearms one arm at a time, then press back up, keeping the hips level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/high-to-low-plank.mp4" },
  { id: "hip-flexion-lift-off-hold", name: "Hip Flexion Lift Off Hold", bodyParts: ["Hip Flexors"], modality: "Static Hold", equipment: ["Bodyweight"], technique: "Lift one knee as high as it will go without using the hands and hold it there.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hip-flexion-lift-off-hold.mp4" },
  { id: "hip-hinge-w--pvc-dowel", name: "Hip Hinge w/ PVC/Dowel", bodyParts: ["Hamstrings"], modality: "Stretch", equipment: ["PVC"], technique: "Dowel along the spine touching head, upper back and tailbone — hinge without losing any of the three.", trackWeight: false, videoUrl: "" },
  { id: "horizontal-trx-row", name: "Horizontal TRX Row", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["TRX"], technique: "Body straight and heels planted, pull the chest to the handles and squeeze the shoulder blades.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/horizontal-trx-row.mp4" },
  { id: "incline-barbell-chest-press", name: "Incline Barbell Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench"], technique: "On an incline bench, lower the bar to the upper chest, then press straight up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-barbell-chest-press.mp4" },
  { id: "seated-incline-cable-chest-fly", name: "Seated Incline Cable Chest Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "Cable"], technique: "Seated on an incline, bring the handles together in front of the chest in a wide arc.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-incline-cable-chest-fly.mp4" },
  { id: "incline-bench-push-up", name: "Incline Bench Push Up", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench"], technique: "Hands on the bench with the body straight, lower the chest to the bench and press back up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-bench-push-up.mp4" },
  { id: "incline-cable-chest-fly", name: "Incline Cable Chest Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["Cable"], technique: "Bring the handles together up and in front of the chest in a wide arc, then open slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-cable-chest-fly.mp4" },
  { id: "incline-db-chest-fly", name: "Incline DB Chest Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "DB"], technique: "On an incline with soft elbows, lower the dumbbells out to the sides, then bring them back together.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-db-chest-fly.mp4" },
  { id: "incline-db-chest-fly-to-narrow-press", name: "Incline DB Chest Fly to Narrow Press", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Open into a fly, bring the dumbbells together, then press them up with the elbows tucked.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-db-chest-fly-to-narrow-press.mp4" },
  { id: "incline-db-chest-press", name: "Incline DB Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "DB"], technique: "On an incline bench, press the dumbbells up over the upper chest and lower to the ribs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-db-chest-press.mp4" },
  { id: "incline-db-skull-crushers", name: "Incline DB Skull Crushers", bodyParts: ["Triceps"], modality: "Strength", equipment: ["Bench", "DB"], technique: "On an incline, lower the dumbbells toward the forehead by bending the elbows, then extend.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-db-skull-crushers.mp4" },
  { id: "incline-neutral-to-supinated-db-fly", name: "Incline Neutral to Supinated DB Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Start the fly with palms facing in and rotate them up as the dumbbells come together.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-neutral-to-supinated-db-fly.mp4" },
  { id: "incline-push-up", name: "Incline Push Up", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Bench"], technique: "Hands on a raised surface, lower the chest to it keeping the body in a straight line.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-push-up.mp4" },
  { id: "incline-push-up-to-downward-dog", name: "Incline Push Up to Downward Dog", bodyParts: ["Chest", "Shoulders", "Triceps"], modality: "Strength", equipment: ["Bench"], technique: "Push up with the hands raised, then press the hips up and back into downward dog.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/incline-push-up-to-downward-dog.mp4" },
  { id: "incline-push-up-w--rotation", name: "Incline Push up w/ Rotation", bodyParts: ["Chest", "Triceps", "Shoulders"], modality: "Strength", equipment: ["Bench"], technique: "Push up with hands raised, then rotate to reach one arm toward the ceiling.", trackWeight: false, videoUrl: "" },
  { id: "incline-walk", name: "Incline Walk", bodyParts: ["Full Body", "Lower Body"], modality: "Cardio", equipment: ["Treadmill"], technique: "Walk at a steady pace on an incline, standing tall rather than leaning on the handles.", trackWeight: false, videoUrl: "" },
  { id: "jefferson-curls", name: "Jefferson Curls", bodyParts: ["Lower Body", "Hamstrings", "Back"], modality: "Strength", equipment: ["KB", "DB"], technique: "Stand on a box and roll down one vertebra at a time with straight legs, then roll back up slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/jefferson-curls.mp4" },
  { id: "jump-rope", name: "Jump Rope", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Jump Rope"], technique: "Small jumps off the balls of the feet, turning the rope with the wrists rather than the arms.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/jump-rope.mp4" },
  { id: "jump-split-squat", name: "Jump Split Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "Lower into a split squat, jump and switch the feet in the air, landing softly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/jump-split-squat.mp4" },
  { id: "jump-split-squat-to-pulse-squats", name: "Jump Split Squat to Pulse Squats", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "Jump split squats, then sink into a squat and pulse through the bottom few inches.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/jump-split-squat-to-pulse-squats.mp4" },
  { id: "jump-split-squat-to-air-squat", name: "Jump Split Squat to Air Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "Jump and switch the feet in a split squat, then drop into a full squat before repeating.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/jump-split-squat-to-air-squat.mp4" },
  { id: "jump-squat", name: "Jump Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Squat down, then explode upward into a jump, landing softly with bent knees.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/jump-squat.mp4" },
  { id: "jumping-jacks", name: "Jumping Jacks", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Jump the feet wide while sweeping the arms overhead, then jump them back together.", trackWeight: false, videoUrl: "" },
  { id: "kang-squat", name: "Kang Squat", bodyParts: ["Quads", "Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hinge into a good morning, sink into a squat from there, then reverse both halves.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kang-squat.mp4" },
  { id: "kb-deadlift", name: "KB Deadlift", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["KB"], technique: "Hinge at the hips with a flat back and the bell between the feet, driving up through the hips.", trackWeight: true, videoUrl: "" },
  { id: "kb-hip-shifts", name: "KB Hip Shifts", bodyParts: ["Hip Flexors"], modality: "Strength", equipment: ["KB"], technique: "Hold the bell and shift the hips side to side, keeping the shoulders square to the front.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kb-hip-shifts.mp4" },
  { id: "kb-rdl-to-squat", name: "KB RDL to Squat", bodyParts: ["Hamstrings", "Glutes", "Quads"], modality: "Strength", equipment: ["KB"], technique: "Hinge into an RDL, return to standing, then sit down into a squat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kb-rdl-to-squat.mp4" },
  { id: "kb-swing", name: "KB Swing", bodyParts: ["Hamstrings", "Low Back", "Glutes"], modality: "Strength", equipment: ["KB"], technique: "Hinge at the hips, not a squat, and swing the bell to chest height using hip drive, not the arms.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kb-swing.mp4" },
  { id: "kb-swing-to-squat", name: "KB Swing to Squat", bodyParts: ["Hamstrings", "Quads", "Glutes"], modality: "Strength", equipment: ["KB"], technique: "Swing the bell to chest height, then sit into a squat as it returns between the legs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kb-swing-to-squat.mp4" },
  { id: "kb-transfers", name: "KB Transfers", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["KB"], technique: "Swing or pass the bell from one hand to the other at the top of the movement, keeping the hips driving.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kb-transfers.mp4" },
  { id: "kneeling-front-squat", name: "Kneeling Front Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Kneeling upright with the weight at the chest, sit back toward the heels and drive up through the glutes.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kneeling-front-squat.mp4" },
  { id: "kneeling-t-spine-rotation", name: "Kneeling T-Spine Rotation", bodyParts: ["Shoulders", "Back"], modality: "Core", equipment: ["Bodyweight"], technique: "On all fours with one hand behind the head, rotate the elbow up toward the ceiling, then back under.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kneeling-t-spine-rotation.mp4" },
  { id: "knees-to-squat", name: "Knees to Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "From kneeling, step one foot up at a time and stand into a squat, then reverse it.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/knees-to-squat.mp4" },
  { id: "landmine-rdl", name: "Landmine RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Landmine"], technique: "Hinge at the hips with a flat back, lowering the bar end toward the floor, then drive the hips through.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/landmine-rdl.mp4" },
  { id: "landmine-row", name: "Landmine Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Landmine"], technique: "Hinged over the bar with a flat back, row the end to the chest and squeeze the shoulder blades.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/landmine-row.mp4" },
  { id: "landmine-squat", name: "Landmine Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Landmine"], technique: "Bar end at the chest, sit down between the hips and drive up through the heels.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/landmine-squat.mp4" },
  { id: "lat-pulldown", name: "Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Sit tall and pull the bar to the collarbone by driving the elbows down, then control it all the way back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lat-pulldown.mp4" },
  { id: "lat-pulldown-w--slow-eccentric", name: "Lat Pulldown w/ Slow Eccentric", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Pull the bar to the collarbone, then take three or four seconds letting it back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lat-pulldown-w--slow-eccentric.mp4" },
  { id: "lateral-raise-w--extension-rotation", name: "Lateral Raise w/ Extension Rotation", bodyParts: ["Side Delts", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Raise out to the sides, then rotate the arms back and down before lowering.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-raise-w--extension-rotation.mp4" },
  { id: "lateral-band-squat-walk", name: "Lateral Band Squat Walk", bodyParts: ["Abductors", "Quads", "Glutes"], modality: "Strength", equipment: ["Bands"], technique: "Band above the knees, hold a half squat and step sideways, keeping tension on the band.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-band-squat-walk.mp4" },
  { id: "lateral-bear-crawl", name: "Lateral Bear Crawl", bodyParts: ["Shoulders", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Knees hovering, crawl sideways moving the hand and foot on the same side together.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-bear-crawl.mp4" },
  { id: "lateral-db-squat", name: "Lateral DB Squat", bodyParts: ["Quads", "Abductors"], modality: "Strength", equipment: ["DB"], technique: "Step wide to one side and sit into that hip with the other leg straight, then push back to centre.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-db-squat.mp4" },
  { id: "lateral-monster-walk", name: "Lateral Monster Walk", bodyParts: ["Abductors", "Glutes"], modality: "Strength", equipment: ["Bands"], technique: "Band above the knees, step sideways in a half squat keeping the feet apart the whole time.", trackWeight: false, videoUrl: "" },
  { id: "lateral-plank-walk", name: "Lateral Plank Walk", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "From a plank, walk the hands and feet sideways, keeping the hips level throughout.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-plank-walk.mp4" },
  { id: "lateral-plank-walk-to-mountain-climbers", name: "Lateral Plank Walk to Mountain Climbers", bodyParts: ["Adductors", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Walk the plank sideways a few steps, then drive the knees to the chest before walking back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-plank-walk-to-mountain-climbers.mp4" },
  { id: "lateral-raise", name: "Lateral Raise", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells out to the sides to shoulder height, then lower them under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-raise.mp4" },
  { id: "lateral-raise-complex", name: "Lateral Raise Complex", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["DB"], technique: "Work through lateral raise variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-raise-complex.mp4" },
  { id: "lateral-shuffle", name: "Lateral Shuffle", bodyParts: ["Quads"], modality: "Strength", equipment: ["Bodyweight"], technique: "Stay low in an athletic stance and shuffle sideways without letting the feet cross.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-shuffle.mp4" },
  { id: "lateral-squat-to-crunch", name: "Lateral Squat to Crunch", bodyParts: ["Quads", "Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Step wide and sit into one hip, then drive up and crunch the knee toward the elbow.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-squat-to-crunch.mp4" },
  { id: "lateral-squat-w--plate-pass", name: "Lateral Squat w/ Plate Pass", bodyParts: ["Adductors", "Quads", "Glutes"], modality: "Strength", equipment: ["Plate"], technique: "Step wide into a side squat, passing the plate around the body as you go.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-squat-w--plate-pass.mp4" },
  { id: "lateral-step-up-w--slow-eccentric", name: "Lateral Step Up w/ Slow Eccentric", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bench", "Box"], technique: "Step up sideways onto the box, then take three or four seconds lowering back down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-step-up-w--slow-eccentric.mp4" },
  { id: "lateral-step-ups", name: "Lateral Step Ups", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bench", "Box"], technique: "Standing side-on to the box, step up through the near foot and control the way down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lateral-step-ups.mp4" },
  { id: "lateral-walking-squats", name: "Lateral Walking Squats", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Stay in a half squat and step sideways, keeping the hips low the whole way.", trackWeight: false, videoUrl: "" },
  { id: "leg-extension", name: "Leg Extension", bodyParts: ["Quads"], modality: "Strength", equipment: ["Machine"], technique: "Extend the knees until the legs are straight, pause briefly, then lower under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/leg-extension.mp4" },
  { id: "leg-extension-w--toes-pointed-in", name: "Leg Extension w/ Toes Pointed In", bodyParts: ["Quads"], modality: "Strength", equipment: ["Machine"], technique: "Toes turned inward, extend the knees until straight, then lower slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/leg-extension-w--toes-pointed-in.mp4" },
  { id: "leg-extension-w--toes-pointed-out", name: "Leg Extension w/ Toes Pointed Out", bodyParts: ["Quads"], modality: "Strength", equipment: ["Machine"], technique: "Toes turned outward, extend the knees until straight, then lower slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/leg-extension-w--toes-pointed-out.mp4" },
  { id: "leg-press", name: "Leg Press", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Machine"], technique: "Feet shoulder-width on the platform. Lower until the knees reach 90 degrees, then press back without locking out.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/leg-press.mp4" },
  { id: "leg-press-w--5-second-static-hold", name: "Leg Press w/ 5 Second Static Hold", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Machine"], technique: "Lower the platform and hold at the bottom for five seconds before pressing back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/leg-press-w--5-second-static-hold.mp4" },
  { id: "legs-only-dead-bug", name: "Legs Only Dead Bug", bodyParts: ["Abs", "Hip Flexors"], modality: "Core", equipment: ["Bodyweight"], technique: "Arms flat on the floor, lower one leg at a time while keeping the low back pressed down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/legs-only-dead-bug.mp4" },
  { id: "lemon-squeezers", name: "Lemon Squeezers", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying flat, bring the knees and chest together at the same time, then extend long without touching the floor.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lemon-squeezers.mp4" },
  { id: "low-kneeling-lat-pulldown", name: "Low Kneeling Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Kneeling tall, pull the bar to the collarbone by driving the elbows down, keeping the torso still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/low-kneeling-lat-pulldown.mp4" },
  { id: "low-plank-w--alternating-leg-raise", name: "Low Plank w/ Alternating Leg Raise", bodyParts: ["Abs", "Glutes"], modality: "Core", equipment: ["Bodyweight"], technique: "Forearm plank, lift one leg a few inches at a time without letting the hips rock.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/low-plank-w--alternating-leg-raise.mp4" },
  { id: "lunge-to-hamstring-rockbacks", name: "Lunge to Hamstring Rockbacks", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Bodyweight"], technique: "Lunge forward, then rock the hips back over the straight front leg to feel the hamstring.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lunge-to-hamstring-rockbacks.mp4" },
  { id: "lying-bodyweight-rear-delt-fly", name: "Lying Bodyweight Rear Delt Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Bodyweight"], technique: "Face down on the floor, raise the arms out to the sides, squeezing the rear shoulders.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lying-bodyweight-rear-delt-fly.mp4" },
  { id: "lying-lat-pull", name: "Lying Lat Pull", bodyParts: ["Back", "Rear Delts"], modality: "Strength", equipment: ["Bodyweight"], technique: "Face down with the arms overhead, pull the elbows down toward the ribs and lift the hands off the floor.", trackWeight: false, videoUrl: "" },
  { id: "lying-psoas-march", name: "Lying Psoas March", bodyParts: ["Hip Flexors", "Abs"], modality: "Stretch", equipment: ["Bands"], technique: "On the back with a band around the feet, march one knee toward the chest at a time.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/lying-psoas-march.mp4" },
  { id: "machine-chest-press", name: "Machine Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["Machine"], technique: "Press the handles forward until the arms are straight, then return until the elbows reach the ribs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/machine-chest-press.mp4" },
  { id: "machine-preacher-curl", name: "Machine Preacher Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Machine"], technique: "Upper arms on the pad, curl to the top, then lower until the arms are nearly straight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/machine-preacher-curl.mp4" },
  { id: "machine-shoulder-press", name: "Machine Shoulder Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["Machine"], technique: "Press the handles overhead until the arms straighten, then lower to shoulder height.", trackWeight: true, videoUrl: "" },
  { id: "med-ball-chop", name: "Med Ball Chop", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Medicine Ball"], technique: "Lift the ball above one shoulder and chop it down past the opposite hip, turning through the waist.", trackWeight: false, videoUrl: "" },
  { id: "med-ball-thruster-toss", name: "Med Ball Thruster Toss", bodyParts: ["Full Body", "Shoulders"], modality: "Strength", equipment: ["Medicine Ball"], technique: "Front squat with the ball, then drive up and throw it upward from the chest.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/med-ball-thruster-toss.mp4" },
  { id: "military-press-complex", name: "Military Press Complex", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Work through strict press variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/military-press-complex.mp4" },
  { id: "modified-box-burpee", name: "Modified Box Burpee", bodyParts: ["Full Body"], modality: "Strength", equipment: ["Box"], technique: "Hands on the box, jump the feet back to a plank, jump them in, then stand.", trackWeight: false, videoUrl: "" },
  { id: "banded-monster-walk", name: "Banded Monster Walk", bodyParts: ["Hip Flexors"], modality: "Stretch", equipment: ["Bands"], technique: "Band above the knees, step forward and out at an angle, keeping tension on the band.", trackWeight: false, videoUrl: "" },
  { id: "mountain-climber-w--sliders", name: "Mountain Climber w/ Sliders", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Sliders"], technique: "Feet on sliders in a plank, draw each knee to the chest without letting the hips rise.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/mountain-climber-w--sliders.mp4" },
  { id: "mountain-climbers", name: "Mountain Climbers", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "From a high plank, drive the knees to the chest one at a time, keeping the hips level and the back flat.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/mountain-climbers.mp4" },
  { id: "mountain-climbers-on-ball", name: "Mountain Climbers on Ball", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Medicine Ball"], technique: "Hands on the ball in a plank, drive the knees to the chest while keeping the ball still.", trackWeight: false, videoUrl: "" },
  { id: "narrow-air-squat", name: "Narrow Air Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Feet close together, sit down as far as you can while keeping the heels planted.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-air-squat.mp4" },
  { id: "narrow-glute-bridge", name: "Narrow Glute Bridge", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "Feet close together, drive the hips up until the body is straight and squeeze the glutes.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-glute-bridge.mp4" },
  { id: "narrow-incline-chest-press", name: "Narrow Incline Chest Press", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Bench", "DB"], technique: "On an incline with the elbows tucked close, press the dumbbells up over the upper chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-incline-chest-press.mp4" },
  { id: "narrow-leg-press", name: "Narrow Leg Press", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Machine"], technique: "Feet close together on the platform, lower until the knees reach ninety, then press back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-leg-press.mp4" },
  { id: "narrow-push-up-to-superman-crunch", name: "Narrow Push Up to Superman Crunch", bodyParts: ["Chest", "Abs", "Triceps"], modality: "Strength", equipment: ["Bodyweight"], technique: "Push up with the hands close, then reach the arms overhead and lift the chest off the floor.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-push-up-to-superman-crunch.mp4" },
  { id: "narrow-push-up", name: "Narrow Push Up", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Bodyweight"], technique: "Hands close together under the chest, lower with the elbows tucked and press back up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-push-up.mp4" },
  { id: "narrow-smith-machine-squat", name: "Narrow Smith Machine Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Machine"], technique: "Feet close together under the bar, sit down between the hips and drive back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-smith-machine-squat.mp4" },
  { id: "narrow-to-wide-jump-squat", name: "Narrow to Wide Jump Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Squat with the feet narrow, jump and land wide into a squat, then jump back to narrow.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-to-wide-jump-squat.mp4" },
  { id: "narrow-to-wide-supinated-db-curl", name: "Narrow to Wide Supinated DB Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Bench"], technique: "Curl with the elbows close to the body, then again with the arms out wide.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/narrow-to-wide-supinated-db-curl.mp4" },
  { id: "neutral-banded-row-static-hold", name: "Neutral Banded Row Static Hold", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["Bands"], technique: "Palms facing in, row the band to the ribs and hold there without letting the elbows drift forward.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-banded-row-static-hold.mp4" },
  { id: "neutral-db-chest-press", name: "Neutral DB Chest Press", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Palms facing in, press the dumbbells over the chest and lower until the elbows reach the ribs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-chest-press.mp4" },
  { id: "neutral-db-chest-press-complex", name: "Neutral DB Chest Press Complex", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Work through neutral press variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-chest-press-complex.mp4" },
  { id: "neutral-db-chest-press-w--5-sec-eccentric", name: "Neutral DB Chest Press w/ 5 Sec Eccentric", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Take five seconds lowering the dumbbells to the chest, then press back up at normal speed.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-chest-press-w--5-sec-eccentric.mp4" },
  { id: "neutral-db-chest-press-w--supination", name: "Neutral DB Chest Press w/ Supination", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Start with palms facing in and rotate them to face forward as you press up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-chest-press-w--supination.mp4" },
  { id: "neutral-db-floor-press", name: "Neutral DB Floor Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "Lying on the floor with palms facing in, press up until the arms lock, letting the elbows touch down between reps.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-floor-press.mp4" },
  { id: "neutral-db-front-raise-w--pronation", name: "Neutral DB Front Raise w/ Pronation", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Palms facing in, raise to shoulder height and rotate the palms down at the top.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-front-raise-w--pronation.mp4" },
  { id: "neutral-db-row", name: "Neutral DB Row", bodyParts: ["Back"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with palms facing in, row the dumbbells to the hips and squeeze the shoulder blades.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-row.mp4" },
  { id: "neutral-db-row-complex", name: "Neutral DB Row Complex", bodyParts: ["Back"], modality: "Strength", equipment: ["DB"], technique: "Work through row variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-row-complex.mp4" },
  { id: "neutral-db-row-to-hammer-curl", name: "Neutral DB Row to Hammer Curl", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["DB"], technique: "Row the dumbbells to the hips, lower them, then curl with the palms facing in.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-row-to-hammer-curl.mp4" },
  { id: "neutral-db-shoulder-press", name: "Neutral DB Shoulder Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Palms facing in, press the dumbbells overhead without flaring the elbows out.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-shoulder-press.mp4" },
  { id: "neutral-db-shoulder-press-complex", name: "Neutral DB Shoulder Press Complex", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Work through shoulder press variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-shoulder-press-complex.mp4" },
  { id: "neutral-db-shoulder-press-w--slow-eccentric", name: "Neutral DB Shoulder Press w/ Slow Eccentric", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Press overhead, then take three or four seconds lowering to the shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-shoulder-press-w--slow-eccentric.mp4" },
  { id: "neutral-db-skull-crusher", name: "Neutral DB Skull Crusher", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Palms facing in, lower the dumbbells past the ears by bending the elbows, then extend.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-db-skull-crusher.mp4" },
  { id: "neutral-glute-bridge", name: "Neutral Glute Bridge", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "Feet flat and hip-width, drive through the heels to lift the hips until the body is straight, then lower slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-glute-bridge.mp4" },
  { id: "neutral-to-pronated-tricep-kickback", name: "Neutral to Pronated Tricep Kickback", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, extend the arms back with palms in, then again with palms down.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-to-pronated-tricep-kickback.mp4" },
  { id: "neutral-tricep-kickback", name: "Neutral Tricep Kickback", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with palms facing in, extend the arms straight back, keeping the elbows still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-tricep-kickback.mp4" },
  { id: "neutral-close-grip-lat-pulldown", name: "Neutral/Close Grip Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Narrow neutral handle, pull to the collarbone by driving the elbows down to the ribs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/neutral-close-grip-lat-pulldown.mp4" },
  { id: "hammer-curl-w--band", name: "Hammer Curl w/ Band", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Bands"], technique: "Palms facing in, curl against the band without swinging, releasing slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hammer-curl-w--band.mp4" },
  { id: "kb-db-offset-march", name: "KB/DB Offset March", bodyParts: ["Biceps", "Lower Body"], modality: "Strength", equipment: ["DB", "KB"], technique: "One weight only, march on the spot while resisting the pull to lean toward the loaded side.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kb-db-offset-march.mp4" },
  { id: "overhead-cable-tricep-extension-w--rope", name: "Overhead Cable Tricep Extension w/ Rope", bodyParts: ["Triceps"], modality: "Strength", equipment: ["Cable"], technique: "Facing away with the rope overhead, extend the arms forward, keeping the elbows still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/overhead-cable-tricep-extension-w--rope.mp4" },
  { id: "overhead-db-tricep-extension", name: "Overhead DB Tricep Extension", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Hold the dumbbell overhead and lower it behind the head, then extend without flaring the elbows.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/overhead-db-tricep-extension.mp4" },
  { id: "overhead-db-walking-lunge", name: "Overhead DB Walking Lunge", bodyParts: ["Shoulders", "Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Dumbbells locked out overhead, walk forward into lunges while keeping the arms straight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/overhead-db-walking-lunge.mp4" },
  { id: "overhead-plate-walk", name: "Overhead Plate Walk", bodyParts: ["Shoulders", "Lower Body"], modality: "Cardio", equipment: ["Plate"], technique: "Plate locked out overhead with straight arms, walk tall without letting the ribs flare.", trackWeight: false, videoUrl: "" },
  { id: "palloff-press", name: "Palloff Press", bodyParts: ["Front Delts", "Chest"], modality: "Strength", equipment: ["DB"], technique: "Side-on to the resistance, press the hands straight out from the chest and resist the pull to rotate.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/palloff-press.mp4" },
  { id: "pec-deck-fly", name: "Pec Deck Fly", bodyParts: ["Chest"], modality: "Strength", equipment: ["Machine"], technique: "Bring the pads together in front of the chest with soft elbows, then open slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pec-deck-fly.mp4" },
  { id: "pec-deck-fly-static-hold", name: "Pec Deck Fly Static Hold", bodyParts: ["Chest"], modality: "Strength", equipment: ["Machine"], technique: "Bring the pads together and hold there, keeping the chest squeezed without letting them drift apart.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pec-deck-fly-static-hold.mp4" },
  { id: "pendlay-row", name: "Pendlay Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Barbell"], technique: "Bar on the floor each rep, hinge flat and row it explosively to the lower chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pendlay-row.mp4" },
  { id: "plank-jack-to-cross-and-spiderman-crunch", name: "Plank Jack to Cross and Spiderman Crunch", bodyParts: ["Abs", "Obliques", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Jump the feet wide and in, then drive each knee across to the opposite elbow and out to the same side.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-jack-to-cross-and-spiderman-crunch.mp4" },
  { id: "plank-jacks", name: "Plank Jacks", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Hold a plank and jump the feet wide and back together, keeping the hips level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-jacks.mp4" },
  { id: "plank-w--3-way-crunch-to-push-up", name: "Plank w/ 3-way Crunch to Push Up", bodyParts: ["Abs", "Shoulders", "Chest"], modality: "Core", equipment: ["Bodyweight"], technique: "From a plank, drive the knee in, across and out, then finish with a push-up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-w--3-way-crunch-to-push-up.mp4" },
  { id: "plank-w--alternating-db-tap", name: "Plank w/ Alternating DB Tap", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["DB"], technique: "In a plank, reach across to tap a dumbbell with each hand without letting the hips rock.", trackWeight: true, videoUrl: "" },
  { id: "plank-w--alternating-toe-taps", name: "Plank w/ Alternating Toe Taps", bodyParts: ["Abs", "Shoulders", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "From a plank, reach one hand back to tap the opposite toe, then alternate.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-w--alternating-toe-taps.mp4" },
  { id: "plank-w--alternating-tricep-kickbacks", name: "Plank w/ Alternating Tricep Kickbacks", bodyParts: ["Abs", "Triceps"], modality: "Core", equipment: ["DB"], technique: "Hold a plank on the dumbbells and extend one arm straight back at a time.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-w--alternating-tricep-kickbacks.mp4" },
  { id: "plank-w--db-pass", name: "Plank w/ DB Pass", bodyParts: ["Abs", "Obliques", "Shoulders"], modality: "Core", equipment: ["DB"], technique: "In a plank, pass the dumbbell from one hand to the other under the body, keeping the hips still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-w--db-pass.mp4" },
  { id: "plank-w--shoulder-taps", name: "Plank w/ Shoulder Taps", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "In a plank, tap one hand to the opposite shoulder without letting the hips rotate.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-w--shoulder-taps.mp4" },
  { id: "plank-w--side-to-side-toe-taps", name: "Plank w/ Side to Side Toe Taps", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "From a plank, tap one foot out to the side and back, alternating without rocking the hips.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-w--side-to-side-toe-taps.mp4" },
  { id: "plank-w--spiderman-crunch", name: "Plank w/ Spiderman Crunch", bodyParts: ["Abs", "Obliques", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "From a plank, drive one knee up toward the same-side elbow, then swap sides.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-w--spiderman-crunch.mp4" },
  { id: "plate-around-the-world", name: "Plate Around the World", bodyParts: ["Upper Body"], modality: "Strength", equipment: ["Plate"], technique: "Hold the plate at arm's length and circle it around the head, keeping the core braced.", trackWeight: false, videoUrl: "" },
  { id: "plate-curl", name: "Plate Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Plate"], technique: "Hold the plate by the sides and curl it to the chest without swinging the body.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plate-curl.mp4" },
  { id: "plate-snatch", name: "Plate Snatch", bodyParts: ["Full Body"], modality: "Strength", equipment: ["Plate"], technique: "Hinge down with the plate, then drive it from between the legs to overhead in one pull.", trackWeight: false, videoUrl: "" },
  { id: "pressing-wall-slide", name: "Pressing Wall Slide", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Forearms on the wall, slide them up while pressing in, keeping the ribs down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pressing-wall-slide.mp4" },
  { id: "pronated-band-curl", name: "Pronated Band Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Bands"], technique: "Palms facing down, curl against the band, keeping the elbows pinned at the sides.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-band-curl.mp4" },
  { id: "pronated-db-floor-press", name: "Pronated DB Floor Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "On the floor with palms facing forward, press up until the arms lock, touching the elbows down between reps.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-db-floor-press.mp4" },
  { id: "pronated-db-front-raise", name: "Pronated DB Front Raise", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Palms facing down, raise the dumbbells straight out in front to shoulder height.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-db-front-raise.mp4" },
  { id: "pronated-db-front-raise-complex", name: "Pronated DB Front Raise Complex", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Work through front raise variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-db-front-raise-complex.mp4" },
  { id: "pronated-db-read-delt-fly", name: "Pronated DB Read Delt Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with palms down, raise the dumbbells out to the sides, squeezing the rear shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-db-read-delt-fly.mp4" },
  { id: "pronated-ez-bar-curl", name: "Pronated EZ Bar Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Barbell"], technique: "Palms facing down on the bar, curl to the chest without letting the elbows drift forward.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-ez-bar-curl.mp4" },
  { id: "pronated-incline-db-chest-press", name: "Pronated Incline DB Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["Bench", "DB"], technique: "On an incline with palms facing forward, press the dumbbells up over the upper chest.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-incline-db-chest-press.mp4" },
  { id: "prone-hamstring-curl", name: "Prone Hamstring Curl", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Sliders"], technique: "Face down with the feet on sliders, draw the heels toward the hips, then slide out slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/prone-hamstring-curl.mp4" },
  { id: "prone-hamstring-curl-w--toes-pointed-out", name: "Prone Hamstring Curl w/ toes Pointed Out", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Sliders"], technique: "Face down with the toes turned out, draw the heels toward the hips and slide out slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/prone-hamstring-curl-w--toes-pointed-out.mp4" },
  { id: "psoas-march", name: "Psoas March", bodyParts: ["Hip Flexors"], modality: "Stretch", equipment: ["Bands"], technique: "Band around the feet, march one knee up at a time while keeping the low back flat.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/psoas-march.mp4" },
  { id: "pull-ups", name: "Pull Ups", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["Pull Up Bar"], technique: "Palms facing away, pull the chest toward the bar by driving the elbows down, then lower fully.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pull-ups.mp4" },
  { id: "quad-focused-split-squat", name: "Quad Focused Split Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Feet staggered with the torso upright, lower the back knee straight down and drive up through the front foot.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quad-focused-split-squat.mp4" },
  { id: "quadruped-knee-to-elbow-crunch", name: "Quadruped Knee to Elbow Crunch", bodyParts: ["Abs", "Obliques", "Glutes"], modality: "Core", equipment: ["Bodyweight"], technique: "On all fours, draw one knee toward the same-side elbow, then extend the leg back out.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quadruped-knee-to-elbow-crunch.mp4" },
  { id: "quadruped-opposite-arm---leg-raise", name: "Quadruped Opposite Arm + Leg Raise", bodyParts: ["Core", "Glutes"], modality: "Core", equipment: ["Bodyweight"], technique: "On all fours, extend opposite arm and leg until level with the body, holding the hips square.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quadruped-opposite-arm---leg-raise.mp4" },
  { id: "quadruped-shoulder-cars", name: "Quadruped Shoulder CARs", bodyParts: ["Shoulders", "Core"], modality: "Stretch", equipment: ["Bodyweight"], technique: "On all fours, draw the biggest slow circle you can with one shoulder, keeping the torso still.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quadruped-shoulder-cars.mp4" },
  { id: "quadruped-up-and-overs", name: "Quadruped Up and Overs", bodyParts: ["Glutes"], modality: "Core", equipment: ["Bodyweight"], technique: "On all fours, lift one knee out and over an imaginary obstacle in a wide circle.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quadruped-up-and-overs.mp4" },
  { id: "quarter-front-raise", name: "Quarter Front Raise", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells a quarter of the way in front, then lower under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quarter-front-raise.mp4" },
  { id: "quarter-lateral-raise", name: "Quarter Lateral Raise", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["Bodyweight"], technique: "Raise the arms a quarter of the way out to the sides, then lower slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/quarter-lateral-raise.mp4" },
  { id: "renegade-row", name: "Renegade Row", bodyParts: ["Back", "Abs", "Obliques"], modality: "Strength", equipment: ["DB"], technique: "From a plank on two dumbbells, row one to the hip while bracing the core to resist rotation.", trackWeight: true, videoUrl: "" },
  { id: "reverse-barbell-lunge-w--pulse", name: "Reverse Barbell Lunge w/ Pulse", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Barbell"], technique: "Step back into a lunge, pulse up and down an inch or two, then drive up to standing.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-barbell-lunge-w--pulse.mp4" },
  { id: "reverse-cable-crossover-fly", name: "Reverse Cable Crossover Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Cable"], technique: "Arms crossed in front, pull the handles out and back, squeezing the rear shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-cable-crossover-fly.mp4" },
  { id: "reverse-clamshell", name: "Reverse Clamshell", bodyParts: ["Glutes", "Abductors"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Lying on one side with knees bent, lift the bottom knee by rotating the hip inward.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-clamshell.mp4" },
  { id: "reverse-crunch-w--plate-pass", name: "Reverse Crunch w/ Plate Pass", bodyParts: ["Abs", "Core"], modality: "Core", equipment: ["Plate"], technique: "Curl the hips off the floor, then pass the plate around the knees before lowering.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-crunch-w--plate-pass.mp4" },
  { id: "reverse-db-deficit-lunge", name: "Reverse DB Deficit Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Standing on a plate, step back into a lunge so the back knee travels further down.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-db-deficit-lunge.mp4" },
  { id: "reverse-db-fly-w--slow-eccentric", name: "Reverse DB Fly w/ Slow Eccentric", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Raise the dumbbells out to the sides, then take three or four seconds lowering them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-db-fly-w--slow-eccentric.mp4" },
  { id: "reverse-incline-rear-delt-fly", name: "Reverse Incline Rear Delt Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Chest on an incline bench, raise the dumbbells out to the sides, squeezing the rear shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-incline-rear-delt-fly.mp4" },
  { id: "reverse-lunge-to-knee-hug", name: "Reverse Lunge to Knee Hug", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Step back into a lunge, then drive up and hug the knee to the chest.", trackWeight: false, videoUrl: "" },
  { id: "reverse-lunge-to-kick", name: "Reverse Lunge to Kick", bodyParts: ["Quads", "Glutes", "New"], modality: "Strength", equipment: ["Bodyweight"], technique: "Step back into a lunge, then drive up and kick that leg forward.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-lunge-to-kick.mp4" },
  { id: "reverse-lunge-to-knee-up", name: "Reverse Lunge to Knee Up", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Step back into a lunge, then drive the same knee up to hip height as you stand.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-lunge-to-knee-up.mp4" },
  { id: "reverse-lunge-to-military-press", name: "Reverse Lunge to Military Press", bodyParts: ["Quads", "Glutes", "Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Step back into a lunge, drive up to standing, then press the dumbbells overhead.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-lunge-to-military-press.mp4" },
  { id: "reverse-pec-deck-fly", name: "Reverse Pec Deck Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Machine"], technique: "Chest against the pad, push the handles out and back, squeezing the shoulder blades together.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-pec-deck-fly.mp4" },
  { id: "reverse-snow-angels", name: "Reverse Snow Angels", bodyParts: ["Back", "Rear Delts"], modality: "Strength", equipment: ["Bodyweight"], technique: "Face down with the arms by the sides, sweep them overhead along the floor and back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/reverse-snow-angels.mp4" },
  { id: "rowing", name: "Rowing", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Machine"], technique: "Drive with the legs first, then lean back and pull the handle to the ribs. Reverse that order on the recovery.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/rowing.mp4" },
  { id: "russian-twist-variation", name: "Russian Twist Variation", bodyParts: ["Obliques", "Abs"], modality: "Core", equipment: ["DB", "Medicine Ball"], technique: "Leaned back with the feet up, rotate the weight side to side, turning through the waist.", trackWeight: true, videoUrl: "" },
  { id: "russian-twist", name: "Russian Twist", bodyParts: ["Obliques", "Abs"], modality: "Core", equipment: ["DB", "Medicine Ball"], technique: "Sit with the knees bent and torso leaned back, rotating side to side and tapping the floor by each hip.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/russian-twist.mp4" },
  { id: "scap-pull-ups", name: "Scap Pull-Ups", bodyParts: ["Shoulders", "Back"], modality: "Stretch", equipment: ["Pull Up Bar"], technique: "Hang with straight arms and pull the shoulder blades down without bending the elbows.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/scap-pull-ups.mp4" },
  { id: "scap-push-up", name: "Scap Push Up", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Bodyweight"], technique: "In a plank with straight arms, let the chest sink between the shoulder blades, then push them apart.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/scap-push-up.mp4" },
  { id: "scaptions", name: "Scaptions", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["DB"], technique: "Raise the dumbbells at a forty-five degree angle between front and side, thumbs up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/scaptions.mp4" },
  { id: "scapular-cars", name: "Scapular CARs", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Draw the biggest slow circle you can with the shoulder blades, keeping the arms relaxed.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/scapular-cars.mp4" },
  { id: "seated-band-abduction", name: "Seated Band Abduction", bodyParts: ["Abductors"], modality: "Strength", equipment: ["Bands"], technique: "Band above the knees, push the knees apart against it, then release slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-band-abduction.mp4" },
  { id: "seated-cable-field-goals", name: "Seated Cable Field Goals", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Cable"], technique: "Elbows at ninety, rotate the forearms up and out against the cable, keeping the elbows still.", trackWeight: true, videoUrl: "" },
  { id: "seated-cable-pull-down-w--rope", name: "Seated Cable Pull Down w/ Rope", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Pull the rope down and apart toward the chest, driving the elbows back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-cable-pull-down-w--rope.mp4" },
  { id: "seated-cable-row-complex", name: "Seated Cable Row Complex", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Work through row variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-cable-row-complex.mp4" },
  { id: "seated-close-grip-cable-row", name: "Seated Close Grip Cable Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Sit tall and row the narrow handle to the stomach, squeezing the shoulder blades.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-close-grip-cable-row.mp4" },
  { id: "seated-db-shoulder-press", name: "Seated DB Shoulder Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Seated upright, press the dumbbells overhead without arching the low back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-db-shoulder-press.mp4" },
  { id: "seated-front-raise", name: "Seated Front Raise", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Seated upright, raise the dumbbells straight out in front to shoulder height.", trackWeight: true, videoUrl: "" },
  { id: "seated-incline-hammer-curl-w--slow-eccentric", name: "Seated Incline Hammer Curl w/ Slow Eccentric", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Bench", "DB"], technique: "On an incline with palms in, curl up, then take three or four seconds lowering.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-incline-hammer-curl-w--slow-eccentric.mp4" },
  { id: "seated-machine-hamstring-curl", name: "Seated Machine Hamstring Curl", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Machine"], technique: "Curl the heels under and back toward the seat, then return slowly without letting the weight drop.", trackWeight: true, videoUrl: "" },
  { id: "seated-machine-hamstring-curl-static-hold", name: "Seated Machine Hamstring Curl Static Hold", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Machine"], technique: "Curl the heels back and hold there, keeping the tension on without letting the weight pull back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-machine-hamstring-curl-static-hold.mp4" },
  { id: "seated-neutral-band-row", name: "Seated Neutral Band Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Bands"], technique: "Seated with palms facing in, row the band to the ribs and squeeze the shoulder blades.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-neutral-band-row.mp4" },
  { id: "seated-pronated-band-row", name: "Seated Pronated Band Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Bands"], technique: "Seated with palms facing down, row the band toward the chest with the elbows wide.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-pronated-band-row.mp4" },
  { id: "seated-single-arm-lat-pulldown", name: "Seated Single Arm Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Pull one handle to the shoulder by driving the elbow toward the hip, keeping the torso still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-single-arm-lat-pulldown.mp4" },
  { id: "single-arm-lat-pulldown-complex", name: "Single Arm Lat Pulldown Complex", bodyParts: ["Back", "New"], modality: "Strength", equipment: ["Cable"], technique: "Work through single-arm pulldown variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-lat-pulldown-complex.mp4" },
  { id: "floor-single-arm-lat-pulldown", name: "Floor Single Arm Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Kneeling or seated on the floor, pull one handle down by driving the elbow toward the hip.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/floor-single-arm-lat-pulldown.mp4" },
  { id: "seated-single-arm-row", name: "Seated Single Arm Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Sit tall and row one handle to the stomach, squeezing that shoulder blade back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-single-arm-row.mp4" },
  { id: "seated-supinated-band-row", name: "Seated Supinated Band Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Bands"], technique: "Seated with palms facing up, row the band to the ribs, keeping the elbows close.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/seated-supinated-band-row.mp4" },
  { id: "shinbox-flow", name: "Shinbox Flow", bodyParts: ["Lower Body", "Hip Flexors"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Sit in the ninety-ninety position and roll smoothly from one side to the other without using the hands.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/shinbox-flow.mp4" },
  { id: "shinbox-hip-thrust", name: "Shinbox Hip Thrust", bodyParts: ["Hip Flexors", "Quads"], modality: "Stretch", equipment: ["Bodyweight"], technique: "From the ninety-ninety seated position, drive the hips up into a kneeling tall position.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/shinbox-hip-thrust.mp4" },
  { id: "shoulder-wall-slide", name: "Shoulder Wall Slide", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Back and arms against the wall, slide the arms overhead without letting the ribs lift.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/shoulder-wall-slide.mp4" },
  { id: "shoulders-elevated-single-leg-hip-thrust", name: "Shoulders Elevated Single Leg Hip Thrust", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Box", "Bench"], technique: "Shoulders on a bench and one foot planted, drive the hips up through that heel alone.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/shoulders-elevated-single-leg-hip-thrust.mp4" },
  { id: "side-knee-drives", name: "Side Knee Drives", bodyParts: ["Obliques", "Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Standing tall, drive one knee up and out to the side toward the same elbow.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-knee-drives.mp4" },
  { id: "side-lying-adductor-raise", name: "Side Lying Adductor Raise", bodyParts: ["Adductors"], modality: "Strength", equipment: ["Bodyweight"], technique: "Lying on one side with the top leg crossed in front, lift the bottom leg using the inner thigh.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-lying-adductor-raise.mp4" },
  { id: "side-lying-bicycles", name: "Side Lying Bicycles", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "On one side, cycle the legs in and out while keeping the shoulders stacked.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-lying-bicycles.mp4" },
  { id: "side-lying-leg-raise", name: "Side Lying Leg Raise", bodyParts: ["Abductors", "Glutes"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying on one side, lift the top leg without letting the hips roll back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-lying-leg-raise.mp4" },
  { id: "side-lying-oblique-v-up", name: "Side Lying Oblique V-Up", bodyParts: ["Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "On one side, lift the legs and torso together, squeezing the side of the waist.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-lying-oblique-v-up.mp4" },
  { id: "side-lying-open-book", name: "Side Lying Open Book", bodyParts: ["Obliques", "Core"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Lying on one side with the knees bent, open the top arm across the body and follow it with the eyes.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-lying-open-book.mp4" },
  { id: "side-lying-reverse-bicycles", name: "Side Lying Reverse Bicycles", bodyParts: ["Obliques", "Hip Flexors"], modality: "Core", equipment: ["Bodyweight"], technique: "On one side, cycle the legs backward in a slow reverse pedalling motion.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-lying-reverse-bicycles.mp4" },
  { id: "side-lying-shoulder-abduction", name: "Side Lying Shoulder Abduction", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["DB"], technique: "Lying on one side, raise the top arm from the hip to overhead with the thumb up.", trackWeight: true, videoUrl: "" },
  { id: "side-plank-w--knee-to-elbow-crunch", name: "Side Plank w/ Knee to Elbow Crunch", bodyParts: ["Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Hold a side plank and draw the top knee to the top elbow, then extend it back out.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-plank-w--knee-to-elbow-crunch.mp4" },
  { id: "side-plank-w--reach-throughs", name: "Side Plank w/ Reach Throughs", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["DB"], technique: "Hold a side plank and thread the top arm under the body, then open it back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-plank-w--reach-throughs.mp4" },
  { id: "side-plank-w--tricep-extension", name: "Side Plank w/ Tricep Extension", bodyParts: ["Obliques", "Shoulders"], modality: "Core", equipment: ["DB"], technique: "Hold a side plank and extend the top arm overhead by straightening the elbow.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-plank-w--tricep-extension.mp4" },
  { id: "side-to-side-ball-slams", name: "Side to Side Ball Slams", bodyParts: ["Abs", "Obliques", "Back"], modality: "Core", equipment: ["Medicine Ball"], technique: "Slam the ball down beside one hip, pick it up and slam it beside the other.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-to-side-ball-slams.mp4" },
  { id: "side-to-side-lemon-squeezers", name: "Side to Side Lemon Squeezers", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Bring the knees and chest together, alternating the knees to one side then the other.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/side-to-side-lemon-squeezers.mp4" },
  { id: "single-arm-arnold-press", name: "Single Arm Arnold Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Start with the palm facing you at the shoulder, rotating it outward as you press overhead.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-arnold-press.mp4" },
  { id: "single-arm-bent-over-db-fly", name: "Single Arm Bent Over DB Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, raise one dumbbell out to the side, squeezing the rear shoulder.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-bent-over-db-fly.mp4" },
  { id: "single-arm-bent-over-cable-tricep-kickback", name: "Single Arm Bent Over Cable Tricep Kickback", bodyParts: ["Triceps"], modality: "Strength", equipment: ["Cable"], technique: "Hinged forward, extend the arm straight back against the cable, keeping the elbow still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-bent-over-cable-tricep-kickback.mp4" },
  { id: "single-arm-cable-field-goals", name: "Single Arm Cable Field Goals", bodyParts: ["Shoulders"], modality: "Stretch", equipment: ["Cable"], technique: "Elbow at ninety, rotate the forearm up and out against the cable without moving the elbow.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-cable-field-goals.mp4" },
  { id: "single-arm-cable-high-row", name: "Single Arm Cable High Row", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Cable"], technique: "Row the handle toward the upper chest with the elbow high and wide.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-cable-high-row.mp4" },
  { id: "single-arm-cable-lateral-raise", name: "Single Arm Cable Lateral Raise", bodyParts: ["Side Delts"], modality: "Strength", equipment: ["Cable"], technique: "Cable across the body, raise the arm out to shoulder height, then lower slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-cable-lateral-raise.mp4" },
  { id: "single-arm-cable-low-row", name: "Single Arm Cable Low Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Row the handle to the hip, driving the elbow back and squeezing the shoulder blade.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-cable-low-row.mp4" },
  { id: "single-arm-cable-rear-delt-fly", name: "Single Arm Cable Rear Delt Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["Cable"], technique: "Cable across the body, pull the arm out and back, squeezing the rear shoulder.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-cable-rear-delt-fly.mp4" },
  { id: "single-arm-db-push-jerk", name: "Single Arm DB Push Jerk", bodyParts: ["Shoulders", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "Dip at the knees, drive the dumbbell up, then drop under it and catch it locked out.", trackWeight: true, videoUrl: "" },
  { id: "single-arm-db-push-press", name: "Single Arm DB Push Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Dip at the knees, then drive one dumbbell overhead using leg drive plus a shoulder press.", trackWeight: true, videoUrl: "" },
  { id: "single-arm-db-rear-delt-fly", name: "Single Arm DB Rear Delt Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, raise one dumbbell out to the side, keeping the elbow soft.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-db-rear-delt-fly.mp4" },
  { id: "single-arm-db-row", name: "Single Arm DB Row", bodyParts: ["Back"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with a flat back, row the dumbbell to the hip and squeeze the shoulder blade.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-db-row.mp4" },
  { id: "single-arm-db-row-on-bench", name: "Single Arm DB Row on Bench", bodyParts: ["Back"], modality: "Strength", equipment: ["DB", "Bench"], technique: "One hand and knee on the bench, row the dumbbell to the hip with a flat back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-db-row-on-bench.mp4" },
  { id: "single-arm-db-skull-crusher", name: "Single Arm DB Skull Crusher", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Lying down, lower one dumbbell toward the forehead by bending the elbow, then extend.", trackWeight: true, videoUrl: "" },
  { id: "single-arm-db-sternum-crusher", name: "Single Arm DB Sternum Crusher", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Lying down, lower the dumbbell toward the sternum with the elbow tucked, then press back.", trackWeight: true, videoUrl: "" },
  { id: "single-arm-kb-db-upright-row", name: "Single Arm KB/DB Upright Row", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB", "KB"], technique: "Pull the weight up the front of the body to chest height, leading with the elbow.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-kb-db-upright-row.mp4" },
  { id: "single-arm-db-upright-row-w--front-raise", name: "Single Arm DB Upright Row w/ Front Raise", bodyParts: ["Front Delts", "New"], modality: "Strength", equipment: ["DB", "KB"], technique: "Pull the weight to chest height, lower it, then raise it straight out in front.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-db-upright-row-w--front-raise.mp4" },
  { id: "single-arm-db-upright-row-w--static-hold", name: "Single Arm DB Upright Row w/ Static Hold", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB", "KB"], technique: "Hold the weight at chest height while the other arm rows, then swap.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-db-upright-row-w--static-hold.mp4" },
  { id: "single-arm-kb-db-deadlift", name: "Single Arm KB/DB Deadlift", bodyParts: ["Full Body", "Core"], modality: "Strength", equipment: ["DB", "KB"], technique: "Hinge with a flat back and one weight between the feet, resisting any twist through the torso.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-kb-db-deadlift.mp4" },
  { id: "single-arm-kb-db-power-clean", name: "Single Arm KB/DB Power Clean", bodyParts: ["Full Body"], modality: "Strength", equipment: ["DB", "KB"], technique: "Pull the weight from the floor and drop under it to catch it at the shoulder.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-kb-db-power-clean.mp4" },
  { id: "single-arm-kb-db-overhead-walk", name: "Single Arm KB/DB Overhead Walk", bodyParts: ["Shoulders", "Full Body"], modality: "Strength", equipment: ["DB", "KB"], technique: "Weight locked out overhead, walk tall without letting the ribs flare or the arm drift.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-kb-db-overhead-walk.mp4" },
  { id: "single-arm-farmer-carry-cossack-squat", name: "Single Arm Farmer Carry Cossack Squat", bodyParts: ["Quads", "Glutes", "Abductors"], modality: "Strength", equipment: ["DB"], technique: "Weight in one hand, step wide and sit over the bent leg with the other straight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-farmer-carry-cossack-squat.mp4" },
  { id: "single-arm-farmers-march", name: "Single Arm Farmers March", bodyParts: ["Full Body"], modality: "Strength", equipment: ["DB"], technique: "One weight at the side, march on the spot while resisting the pull to lean.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-farmers-march.mp4" },
  { id: "single-arm-hammer-curl-w--static-hold", name: "Single Arm Hammer Curl w/ Static Hold", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Hold one dumbbell halfway up while curling the other, then swap.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-hammer-curl-w--static-hold.mp4" },
  { id: "single-arm-kb-swing", name: "Single Arm KB Swing", bodyParts: ["Full Body"], modality: "Strength", equipment: ["KB"], technique: "Hinge and swing the bell to chest height with one hand, keeping the shoulders square.", trackWeight: true, videoUrl: "" },
  { id: "single-arm-machine-preacher-curl", name: "Single Arm Machine Preacher Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Machine"], technique: "Upper arm on the pad, curl one side to the top, then lower until nearly straight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-machine-preacher-curl.mp4" },
  { id: "single-arm-military-press", name: "Single Arm Military Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Press one dumbbell straight overhead from the shoulder without leaning to the side.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-military-press.mp4" },
  { id: "single-arm-neutral-cable-tricep-extension", name: "Single Arm Neutral Cable Tricep Extension", bodyParts: ["Triceps"], modality: "Strength", equipment: ["Cable"], technique: "Palm facing in, push the handle down until the arm is straight, keeping the elbow still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-neutral-cable-tricep-extension.mp4" },
  { id: "single-arm-neutral-db-chest-press", name: "Single Arm Neutral DB Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "Palm facing in, press one dumbbell over the chest while keeping the hips and shoulders level.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-neutral-db-chest-press.mp4" },
  { id: "single-arm-neutral-db-shoulder-press", name: "Single Arm Neutral DB Shoulder Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Palm facing in, press one dumbbell overhead without leaning away from the weight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-neutral-db-shoulder-press.mp4" },
  { id: "single-arm-preacher-curl", name: "Single Arm Preacher Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Upper arm on the pad, curl the dumbbell up and lower until the arm is nearly straight.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-preacher-curl.mp4" },
  { id: "single-arm-pronated-cable-front-raise", name: "Single Arm Pronated Cable Front Raise", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["Cable"], technique: "Palm facing down, raise the handle straight out in front to shoulder height.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-pronated-cable-front-raise.mp4" },
  { id: "pronated-to-supinated-cable-tricep-extension", name: "Pronated to Supinated Cable Tricep Extension", bodyParts: ["Triceps", "New"], modality: "Strength", equipment: ["Cable"], technique: "Push down with the palm facing down, then again with it facing up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/pronated-to-supinated-cable-tricep-extension.mp4" },
  { id: "single-arm-pronated-cable-tricep-extension", name: "Single Arm Pronated Cable Tricep Extension", bodyParts: ["Triceps"], modality: "Strength", equipment: ["Cable"], technique: "Palm facing down, push the handle down until the arm straightens, elbow pinned.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-pronated-cable-tricep-extension.mp4" },
  { id: "single-arm-pronated-rear-delt-fly", name: "Single Arm Pronated Rear Delt Fly", bodyParts: ["Rear Delts"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with the palm down, raise one dumbbell out to the side.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-pronated-rear-delt-fly.mp4" },
  { id: "single-arm-straight-lat-pulldown", name: "Single Arm Straight Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Arm straight, pull the handle down to the hip without bending the elbow.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-straight-lat-pulldown.mp4" },
  { id: "single-arm-supinated-db-curl-w--static-hold", name: "Single Arm Supinated DB Curl w/ Static Hold", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Hold one dumbbell halfway up, palm facing up, while curling the other.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-supinated-db-curl-w--static-hold.mp4" },
  { id: "single-arm-supinated-db-tricep-extension", name: "Single Arm Supinated DB Tricep Extension", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Palm facing up, lower the dumbbell behind the head, then extend the elbow.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-supinated-db-tricep-extension.mp4" },
  { id: "single-arm-db-tricep-kickback", name: "Single Arm DB Tricep Kickback", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward, extend one arm straight back, keeping the elbow high and still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-arm-db-tricep-kickback.mp4" },
  { id: "single-db-overhead-march", name: "Single DB Overhead March", bodyParts: ["Shoulders", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "One dumbbell locked out overhead, march on the spot without letting the arm drift.", trackWeight: true, videoUrl: "" },
  { id: "single-db-push-press", name: "Single DB Push Press", bodyParts: ["Shoulders", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "Dip at the knees, then drive the single dumbbell overhead with leg drive plus a press.", trackWeight: true, videoUrl: "" },
  { id: "single-kb-front-squat", name: "Single KB Front Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["KB"], technique: "Bell in the rack position at the chest, squat down between the knees and drive up.", trackWeight: true, videoUrl: "" },
  { id: "knee-to-elbow-and-hand-to-foot-crunch", name: "Knee to Elbow and Hand to Foot Crunch", bodyParts: ["Obliques", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Crunch the knee to the same elbow, then extend and reach the hand to the opposite foot.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/knee-to-elbow-and-hand-to-foot-crunch.mp4" },
  { id: "single-leg-cable-rdl", name: "Single Leg Cable RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["Cable"], technique: "Hinge over one leg with the other extending behind, keeping the hips square to the floor.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-cable-rdl.mp4" },
  { id: "single-leg-db-rdl", name: "Single Leg DB RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hinge over one leg with the other extending behind, lowering the dumbbell with a flat back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-db-rdl.mp4" },
  { id: "single-leg-db-reverse-lunge", name: "Single Leg DB Reverse Lunge", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Step back into a lunge and drive up without letting the back foot take weight on the way up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-db-reverse-lunge.mp4" },
  { id: "single-leg-glute-bridge", name: "Single Leg Glute Bridge", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "One foot planted, drive the hips up through that heel while keeping the hips level.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-glute-bridge.mp4" },
  { id: "single-straight-leg-glute-bridge", name: "Single Straight Leg Glute Bridge", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "One leg held straight out, drive the hips up through the planted heel alone.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-straight-leg-glute-bridge.mp4" },
  { id: "single-leg-hip-thrust", name: "Single Leg Hip Thrust", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bench"], technique: "Shoulders on a bench and one foot planted, drive the hips up through that heel.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-hip-thrust.mp4" },
  { id: "single-leg-hip-thrust-static-hold", name: "Single Leg Hip Thrust Static Hold", bodyParts: ["Glutes"], modality: "Static Hold", equipment: ["Bench"], technique: "Drive the hips up on one leg and hold there, keeping the hips level throughout.", trackWeight: false, videoUrl: "" },
  { id: "single-leg-leg-press", name: "Single Leg Leg Press", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Machine"], technique: "One foot centred on the platform, lower until the knee reaches ninety, then press back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-leg-press.mp4" },
  { id: "single-leg-standing-abduction", name: "Single Leg Standing Abduction", bodyParts: ["Abductors", "Glutes"], modality: "Stretch", equipment: ["Bands"], technique: "Band above the ankles, lift one leg out to the side without leaning the torso.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-standing-abduction.mp4" },
  { id: "single-leg-up-and-overs", name: "Single Leg Up and Overs", bodyParts: ["Hip Flexors", "Quads", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Lift one knee up and across the body as if stepping over something, then return it.", trackWeight: false, videoUrl: "" },
  { id: "single-leg-up-and-overs-slow", name: "Single Leg Up and Overs Slow", bodyParts: ["Hip Flexors", "Quads", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Lift the knee up and across slowly under control, pausing at the top of the arc.", trackWeight: false, videoUrl: "" },
  { id: "single-leg-v-up-to-bicycle", name: "Single Leg V-Up to Bicycle", bodyParts: ["Abs", "Obliques"], modality: "Core", equipment: ["Bodyweight"], technique: "Lift the torso and one leg to meet, then cycle the legs through a bicycle.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-leg-v-up-to-bicycle.mp4" },
  { id: "single-sided-kb-db-deadlift", name: "Single Sided KB/DB Deadlift", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["KB", "DB"], technique: "Hinge with a flat back and one weight at the side, resisting the pull to lean toward it.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-sided-kb-db-deadlift.mp4" },
  { id: "single-stair-sprint", name: "Single Stair Sprint", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Stairs"], technique: "Sprint up one stair at a time, driving the knees and keeping the steps quick.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/single-stair-sprint.mp4" },
  // Added 2026-12-18 for Chris's leg workout — the library had no "sissy"
  // entry at all. videoUrl is "" per the convention at the top of this file:
  // the filename IS the id, so an empty string means "not filmed yet", which
  // is how the other 102 unfilmed entries are written. It will show the quiet
  // "No demo" box until a clip exists. trackWeight false because the standard
  // movement is bodyweight; flip it if you start holding a plate.
  { id: "sissy-squat", name: "Sissy Squat", bodyParts: ["Quads"], modality: "Strength", equipment: ["Bodyweight"], technique: "Rise onto the balls of the feet and lean back from the knees, lowering until the torso and thighs form one straight line, then drive back up.", trackWeight: false, videoUrl: "" },
  { id: "smith-machine-alternating-reverse-lunge", name: "Smith Machine Alternating Reverse Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Smith Machine"], technique: "Bar on the back, step one foot back into a lunge, drive up, then alternate.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/smith-machine-alternating-reverse-lunge.mp4" },
  { id: "smith-machine-incline-chest-press", name: "Smith Machine Incline Chest Press", bodyParts: ["Chest"], modality: "Strength", equipment: ["Smith Machine"], technique: "On an incline, lower the bar to the upper chest, then press straight up the track.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/smith-machine-incline-chest-press.mp4" },
  { id: "smith-machine-reverse-lunge-to-knee-drive", name: "Smith Machine Reverse Lunge to Knee Drive", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Smith Machine"], technique: "Step back into a lunge, then drive that knee up to hip height as you stand.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/smith-machine-reverse-lunge-to-knee-drive.mp4" },
  { id: "smith-machine-split-squat", name: "Smith Machine Split Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Smith Machine"], technique: "Feet staggered under the bar, lower the back knee toward the floor, then drive up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/smith-machine-split-squat.mp4" },
  { id: "spider-curl", name: "Spider Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Bench", "DB"], technique: "Chest on an incline bench, curl with the arms hanging straight down, elbows still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/spider-curl.mp4" },
  { id: "spiderman-to-cross-crunch", name: "Spiderman to Cross Crunch", bodyParts: ["Obliques", "Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "From a plank, drive the knee to the same-side elbow, then across to the opposite one.", trackWeight: false, videoUrl: "" },
  { id: "split-squat", name: "Split Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Bodyweight"], technique: "Feet staggered, lower the back knee toward the floor, then drive up through the front heel.", trackWeight: false, videoUrl: "" },
  { id: "split-squat-complex", name: "Split Squat Complex", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Bodyweight"], technique: "Work through split squat variations back to back without resting between them.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/split-squat-complex.mp4" },
  { id: "split-squat-to-pulse-kickback", name: "Split Squat to Pulse Kickback", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Bodyweight"], technique: "Lower into a split squat, drive up, then kick the back leg up behind you.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/split-squat-to-pulse-kickback.mp4" },
  { id: "split-squat-static-hold", name: "Split Squat Static Hold", bodyParts: ["Glutes", "Quads"], modality: "Static Hold", equipment: ["Bodyweight"], technique: "Hold the bottom of a split squat with the back knee just off the floor.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/split-squat-static-hold.mp4" },
  { id: "split-squat-static-hold-w--adduction-band", name: "Split Squat Static Hold w/ Adduction Band", bodyParts: ["Glutes", "Quads", "Adductors"], modality: "Strength", equipment: ["Bodyweight"], technique: "Hold the bottom of a split squat while squeezing the band between the thighs.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/split-squat-static-hold-w--adduction-band.mp4" },
  { id: "split-stance-single-arm-band-row", name: "Split Stance Single Arm Band Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Bands"], technique: "Feet staggered, row the band to the hip with one hand, keeping the torso square.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/split-stance-single-arm-band-row.mp4" },
  { id: "squat-jacks", name: "Squat Jacks", bodyParts: ["Quads", "Glutes"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Stay low in a squat and jump the feet wide and back in without standing up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/squat-jacks.mp4" },
  { id: "squat-to-calf-raise", name: "Squat to Calf Raise", bodyParts: ["Quads", "Calves", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Squat down, drive up to standing, then rise onto the toes before lowering.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/squat-to-calf-raise.mp4" },
  { id: "squat-w--alternating-knee-to-elbow-crunch", name: "Squat w/ Alternating Knee to Elbow Crunch", bodyParts: ["Quads"], modality: "Core", equipment: ["Bodyweight"], technique: "Squat, then as you stand drive one knee up to the same-side elbow.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/squat-w--alternating-knee-to-elbow-crunch.mp4" },
  { id: "squatting-cable-row", name: "Squatting Cable Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Hold a half squat and row the handle to the stomach, keeping the hips low.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/squatting-cable-row.mp4" },
  { id: "squatting-neutral-band-row", name: "Squatting Neutral Band Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Bands"], technique: "Hold a half squat and row the band to the ribs with palms facing in.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/squatting-neutral-band-row.mp4" },
  { id: "stability-ball-hamstring-curl", name: "Stability Ball Hamstring Curl", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Medicine Ball"], technique: "Heels on the ball with the hips lifted, pull the ball in toward the hips, then roll out slowly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/stability-ball-hamstring-curl.mp4" },
  { id: "staggered-squat", name: "Staggered Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "One foot slightly behind the other, squat down keeping most of the weight on the front leg.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/staggered-squat.mp4" },
  { id: "staggered-stance-db-rdl", name: "Staggered Stance DB RDL", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "One foot slightly back for balance, hinge over the front leg with a flat back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/staggered-stance-db-rdl.mp4" },
  { id: "staggered-stance-good-morning", name: "Staggered Stance Good Morning", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Bodyweight"], technique: "One foot slightly back, hinge forward with a flat back until you feel the front hamstring.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/staggered-stance-good-morning.mp4" },
  { id: "stair-stepper", name: "Stair Stepper", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Stairs"], technique: "Stand tall and step at a steady pace, avoiding leaning your weight on the handles.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/stair-stepper.mp4" },
  { id: "standing-db-military-press", name: "Standing DB Military Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Standing tall, press the dumbbells straight overhead without arching the low back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/standing-db-military-press.mp4" },
  { id: "standing-neutral-band-row", name: "Standing Neutral Band Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Bands"], technique: "Palms facing in, row the band to the ribs and squeeze the shoulder blades together.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/standing-neutral-band-row.mp4" },
  { id: "standing-pronated-to-neutral-cable-row", name: "Standing Pronated to Neutral Cable Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Row with the palms facing down, then again with them facing in.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/standing-pronated-to-neutral-cable-row.mp4" },
  { id: "static-hammer-curl-walk", name: "Static Hammer Curl Walk", bodyParts: ["Biceps", "Full Body"], modality: "Strength", equipment: ["DB"], technique: "Hold the dumbbells halfway up with palms facing in and walk without letting the arms drop.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/static-hammer-curl-walk.mp4" },
  { id: "static-v-hold", name: "Static V Hold", bodyParts: ["Abs"], modality: "Static Hold", equipment: ["Bodyweight"], technique: "Balance on the sit bones with the legs and torso lifted into a V, holding still with the chest tall and back flat.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/static-v-hold.mp4" },
  { id: "static-v-hold-w--figure-8s", name: "Static V Hold w/ Figure 8s", bodyParts: ["Abs", "Obliques"], modality: "Static Hold", equipment: ["DB", "KB"], technique: "Hold the V position and trace a figure eight with the weight around the legs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/static-v-hold-w--figure-8s.mp4" },
  { id: "sternum-crushers", name: "Sternum Crushers", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Lying down, lower the dumbbells toward the sternum with the elbows tucked, then press back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sternum-crushers.mp4" },
  { id: "straight-arm-lat-pulldown-w--rope", name: "Straight Arm Lat Pulldown w/ Rope", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Arms straight, pull the rope down to the thighs using the lats, not the elbows.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/straight-arm-lat-pulldown-w--rope.mp4" },
  { id: "straight-leg-db-crunch", name: "Straight Leg DB Crunch", bodyParts: ["Abs"], modality: "Core", equipment: ["DB"], technique: "Legs straight and up, reach the dumbbell toward the toes by curling the shoulders off the floor.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/straight-leg-db-crunch.mp4" },
  { id: "strict-barbell-press", name: "Strict Barbell Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["Barbell"], technique: "Press the bar overhead from the collarbone without any leg drive, ribs staying down.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/strict-barbell-press.mp4" },
  { id: "sumo-cable-deadlift", name: "Sumo Cable Deadlift", bodyParts: ["Glutes", "Hamstrings"], modality: "Strength", equipment: ["Cable"], technique: "Wide stance with toes out, hinge with a flat back and drive up through the hips.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-cable-deadlift.mp4" },
  { id: "sumo-cable-pulse-squat", name: "Sumo Cable Pulse Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Cable"], technique: "Wide stance with toes out, pulse through the bottom few inches without standing fully.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-cable-pulse-squat.mp4" },
  { id: "sumo-db-burpee-to-jump-squat", name: "Sumo DB Burpee to Jump Squat", bodyParts: ["Full Body", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Burpee down to the dumbbells, stand, then jump straight up from a wide squat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-burpee-to-jump-squat.mp4" },
  { id: "sumo-db-half-burpee", name: "Sumo DB Half Burpee", bodyParts: ["Full Body"], modality: "Strength", equipment: ["DB"], technique: "Wide stance over the dumbbells, jump the feet back to a plank and in again.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-half-burpee.mp4" },
  { id: "sumo-db-pulse-squat", name: "Sumo DB Pulse Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Feet wide and toes out, pulse through the bottom few inches of the squat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-pulse-squat.mp4" },
  { id: "sumo-db-rdl-to-deadlift", name: "Sumo DB RDL to Deadlift", bodyParts: ["Hamstrings", "Glutes"], modality: "Strength", equipment: ["DB"], technique: "Hinge into a wide-stance RDL, then lower all the way to the floor before standing.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-rdl-to-deadlift.mp4" },
  { id: "sumo-db-squat-to-supinated-curl", name: "Sumo DB Squat to Supinated Curl", bodyParts: ["Glutes", "Biceps", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Squat wide, then as you stand curl the dumbbells with the palms facing up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat-to-supinated-curl.mp4" },
  { id: "sumo-db-squat-static-hold", name: "Sumo DB Squat Static Hold", bodyParts: ["Glutes", "Quads"], modality: "Static Hold", equipment: ["DB"], technique: "Feet wide and toes out, hold the bottom of the squat without letting the knees fall in.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat-static-hold.mp4" },
  { id: "sumo-db-squat-static-hold-w--alternating-calf-raise", name: "Sumo DB Squat Static Hold w/ Alternating Calf Raise", bodyParts: ["Glutes", "Calves", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Hold the bottom of a wide squat and rise onto one heel at a time.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat-static-hold-w--alternating-calf-raise.mp4" },
  { id: "sumo-db-squat-static-hold-w--calf-raise", name: "Sumo DB Squat Static Hold w/ Calf Raise", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Hold the bottom of a wide squat and rise onto both toes, then lower the heels.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat-static-hold-w--calf-raise.mp4" },
  { id: "sumo-db-squat-to-calf-raise", name: "Sumo DB Squat to Calf Raise", bodyParts: ["Glutes", "Calves"], modality: "Strength", equipment: ["DB"], technique: "Squat wide, drive up to standing, then rise onto the toes before lowering.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat-to-calf-raise.mp4" },
  { id: "sumo-db-squat-w--half-rep", name: "Sumo DB Squat w/ Half Rep", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Squat to the bottom, rise halfway, sink again, then stand all the way up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat-w--half-rep.mp4" },
  { id: "sumo-db-squat-w--slow-eccentric", name: "Sumo DB Squat w/ Slow Eccentric", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Feet wide and toes out, take three or four seconds lowering, then drive up normally.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat-w--slow-eccentric.mp4" },
  { id: "sumo-db-squat", name: "Sumo DB Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["DB"], technique: "Feet wide with the toes turned out, squat down between the knees and drive up through the heels.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-db-squat.mp4" },
  { id: "sumo-barbell-deadlift", name: "Sumo Barbell Deadlift", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Barbell"], technique: "Wide stance with the hands inside the knees. Keep the back flat and chest up, pushing the floor away.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-barbell-deadlift.mp4" },
  { id: "sumo-deadlift-w--slow-eccentric", name: "Sumo Deadlift w/ Slow Eccentric", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Barbell"], technique: "Pull from the wide stance, then take three or four seconds lowering the bar.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-deadlift-w--slow-eccentric.mp4" },
  { id: "sumo-landmine-deadlift", name: "Sumo Landmine Deadlift", bodyParts: ["Glutes", "Hamstrings"], modality: "Strength", equipment: ["Landmine"], technique: "Wide stance over the bar end, hinge with a flat back and drive up through the hips.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-landmine-deadlift.mp4" },
  { id: "sumo-landmine-squat", name: "Sumo Landmine Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Landmine"], technique: "Wide stance with the bar end at the chest, squat down between the knees and drive up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-landmine-squat.mp4" },
  { id: "sumo-stance-good-morning", name: "Sumo Stance Good Morning", bodyParts: ["Hamstrings"], modality: "Strength", equipment: ["Bodyweight"], technique: "Feet wide with toes out, hinge forward with a flat back until you feel the hamstrings.", trackWeight: false, videoUrl: "" },
  { id: "superman", name: "Superman", bodyParts: ["Low Back", "Core"], modality: "Core", equipment: ["Bodyweight"], technique: "Face down, lift the chest, arms and legs off the floor at once and hold briefly.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/superman.mp4" },
  { id: "supinated-db-curl", name: "Supinated DB Curl", bodyParts: ["Biceps", "New"], modality: "Strength", equipment: ["DB"], technique: "Palms facing up, curl the dumbbells without swinging, lowering under control.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-curl.mp4" },
  { id: "supinated-band-curl", name: "Supinated Band Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["Bands"], technique: "Palms facing up, curl against the band, keeping the elbows pinned at the sides.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-band-curl.mp4" },
  { id: "supinated-db-row", name: "Supinated DB Row", bodyParts: ["Back", "New"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with palms facing up, row the dumbbells to the hips, elbows close to the body.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-row.mp4" },
  { id: "supinated-barbell-row", name: "Supinated Barbell Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Barbell"], technique: "Hinged forward with an underhand grip, row the bar to the stomach with the elbows tucked.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-barbell-row.mp4" },
  { id: "supinated-cross-front-raise", name: "Supinated Cross Front Raise", bodyParts: ["Front Delts"], modality: "Strength", equipment: ["DB"], technique: "Palms up, raise each dumbbell diagonally across the body to shoulder height.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-cross-front-raise.mp4" },
  { id: "supinated-db-chest-press-complex", name: "Supinated DB Chest Press Complex", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "Work through supinated press variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-chest-press-complex.mp4" },
  { id: "supinated-chest-press-w--slow-eccentric", name: "Supinated Chest Press w/ Slow Eccentric", bodyParts: ["Chest"], modality: "Strength", equipment: ["DB"], technique: "Palms facing you, take three or four seconds lowering before pressing back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-chest-press-w--slow-eccentric.mp4" },
  { id: "supinated-db-row-complex", name: "Supinated DB Row Complex", bodyParts: ["Back"], modality: "Strength", equipment: ["DB"], technique: "Work through underhand row variations back to back without resting between them.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-row-complex.mp4" },
  { id: "supinated-db-row-to-curl", name: "Supinated DB Row to Curl", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["DB"], technique: "Row the dumbbells to the hips with palms up, lower them, then curl.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-row-to-curl.mp4" },
  { id: "supinated-db-shoulder-press", name: "Supinated DB Shoulder Press", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Palms facing you, press the dumbbells overhead, rotating them naturally as they rise.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-shoulder-press.mp4" },
  { id: "supinated-inverted-row", name: "Supinated Inverted Row", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["Barbell"], technique: "Underhand grip on a low bar, body straight, pull the chest to the bar and lower slowly.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-inverted-row.mp4" },
  { id: "supinated-lat-pulldown", name: "Supinated Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Underhand grip, pull the bar to the collarbone by driving the elbows down to the ribs.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-lat-pulldown.mp4" },
  { id: "supinated-seated-cable-row", name: "Supinated Seated Cable Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Palms facing up, row the handle to the stomach with the elbows close to the body.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-seated-cable-row.mp4" },
  { id: "supinated-shoulder-press-complex", name: "Supinated Shoulder Press Complex", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Work through supinated shoulder press variations back to back without resting.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-shoulder-press-complex.mp4" },
  { id: "supinated-tricep-kickback", name: "Supinated Tricep Kickback", bodyParts: ["Triceps"], modality: "Strength", equipment: ["DB"], technique: "Hinged forward with palms facing up, extend the arms straight back, elbows still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-tricep-kickback.mp4" },
  { id: "supine-diaphragmatic-breathing", name: "Supine Diaphragmatic Breathing", bodyParts: ["Core"], modality: "Core", equipment: ["Bodyweight"], technique: "Lying on the back, breathe slowly into the belly so the ribs widen rather than the chest lifting.", trackWeight: false, videoUrl: "" },
  { id: "supine-mountain-climbers", name: "Supine Mountain Climbers", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "On the back with the hips lifted, drive the knees to the chest one at a time.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supine-mountain-climbers.mp4" },
  { id: "supine-mountain-climbers-on-bench", name: "Supine Mountain Climbers on Bench", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Hands on a bench behind you with the hips up, drive the knees in one at a time.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supine-mountain-climbers-on-bench.mp4" },
  { id: "supine-plank", name: "Supine Plank", bodyParts: ["Abs", "Triceps"], modality: "Core", equipment: ["Bodyweight"], technique: "Face up on the hands or forearms, lift the hips until the body is in a straight line and hold.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supine-plank.mp4" },
  { id: "t-raise", name: "T-Raise", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Arms straight, raise the dumbbells out to the sides into a T, squeezing the shoulder blades.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/t-raise.mp4" },
  { id: "t-cross-static-hold", name: "T/Cross Static Hold", bodyParts: ["Shoulders"], modality: "Static Hold", equipment: ["DB"], technique: "Hold the dumbbells out in a T, then cross them in front, holding each position still.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/t-cross-static-hold.mp4" },
  { id: "kneeling-band-cable-pulldown", name: "Kneeling Band/Cable Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable", "Bands"], technique: "Kneeling tall, pull the handle down to the collarbone by driving the elbows down.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kneeling-band-cable-pulldown.mp4" },
  { id: "barbell-traditional-deadlift", name: "Barbell Traditional Deadlift", bodyParts: ["Hamstrings", "Glutes", "Back"], modality: "Strength", equipment: ["Barbell"], technique: "Hinge with a flat back and the bar against the shins. Push the floor away rather than pulling with the arms.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-traditional-deadlift.mp4" },
  { id: "tricep-bench-dips", name: "Tricep Bench Dips", bodyParts: ["Triceps", "Chest"], modality: "Strength", equipment: ["Machine"], technique: "Hands on the bench behind you, lower until the elbows reach ninety, then press back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/tricep-bench-dips.mp4" },
  { id: "tricep-dips", name: "Tricep Dips", bodyParts: ["Triceps", "Chest"], modality: "Strength", equipment: ["Machine"], technique: "Lower between the bars until the elbows reach ninety, then press back up without swinging.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/tricep-dips.mp4" },
  { id: "bench-tricep-dips-to-supine-mountain-climbers", name: "Bench Tricep Dips to Supine Mountain Climbers", bodyParts: ["Triceps", "Abs"], modality: "Strength", equipment: ["Bench"], technique: "Dip down and press up, then drive the knees in one at a time with the hips lifted.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bench-tricep-dips-to-supine-mountain-climbers.mp4" },
  { id: "bench-tricep-dips-w--bent-knees", name: "Bench Tricep Dips w/ Bent Knees", bodyParts: ["Triceps"], modality: "Strength", equipment: ["Bench"], technique: "Hands on the bench with the knees bent, lower until the elbows reach ninety, then press up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bench-tricep-dips-w--bent-knees.mp4" },
  { id: "trx-high-row", name: "TRX High Row", bodyParts: ["Rear Delts", "Back"], modality: "Strength", equipment: ["TRX"], technique: "Lean back with straight body, pull the handles toward the face with the elbows high and wide.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/trx-high-row.mp4" },
  { id: "trx-jump-squat", name: "TRX Jump Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["TRX"], technique: "Hold the straps lightly, squat down and jump up, landing softly back into the squat.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/trx-jump-squat.mp4" },
  { id: "trx-neutral-row", name: "TRX Neutral Row", bodyParts: ["Back"], modality: "Strength", equipment: ["TRX"], technique: "Body straight and palms facing in, pull the chest toward the handles with the elbows close.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/trx-neutral-row.mp4" },
  { id: "trx-single-leg-curtsey-lunge", name: "TRX Single Leg Curtsey Lunge", bodyParts: ["Quads"], modality: "Strength", equipment: ["TRX"], technique: "Holding the straps, step one foot diagonally behind the other into a lunge.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/trx-single-leg-curtsey-lunge.mp4" },
  { id: "trx-single-leg-reverse-lunge", name: "TRX Single Leg Reverse Lunge", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["TRX"], technique: "Holding the straps for balance, step back into a lunge and drive up through the front heel.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/trx-single-leg-reverse-lunge.mp4" },
  { id: "trx-squat", name: "TRX Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["TRX"], technique: "Hold the straps lightly for balance and sit the hips back and down into a full squat.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/trx-squat.mp4" },
  { id: "trx-field-goals", name: "TRX Field Goals", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["TRX"], technique: "Lean back with the elbows at ninety and rotate the forearms up and out.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/trx-field-goals.mp4" },
  { id: "t-spine-rotation", name: "T-Spine Rotation", bodyParts: ["Core"], modality: "Core", equipment: ["Bodyweight"], technique: "Rotate the upper back to open one arm away from the body, letting the eyes follow the hand.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/t-spine-rotation.mp4" },
  { id: "turkish-get-up", name: "Turkish Get Up", bodyParts: ["Full Body"], modality: "Strength", equipment: ["DB"], technique: "Weight locked out overhead, stand up one stage at a time, keeping the eyes on the weight throughout.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/turkish-get-up.mp4" },
  { id: "bodyweight-box-squat", name: "Bodyweight Box Squat", bodyParts: ["Quads"], modality: "Strength", equipment: ["Box"], technique: "Sit back until you touch the box without relaxing onto it, then drive straight up.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bodyweight-box-squat.mp4" },
  { id: "up-and-overs", name: "Up and Overs", bodyParts: ["Abs"], modality: "Core", equipment: ["Bodyweight"], technique: "Lift the knee up and across the body as if stepping over something, then return it.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/up-and-overs.mp4" },
  { id: "up-downs", name: "Up Downs", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Drop to a plank and back up to standing as fast as you can, keeping the feet quick.", trackWeight: false, videoUrl: "" },
  { id: "walk", name: "Walk", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Walk at a steady pace you could hold a conversation at, standing tall throughout.", trackWeight: false, videoUrl: "" },
  { id: "walk-out-plank-to-mountain-climbers", name: "Walk Out Plank to Mountain Climbers", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Walk the hands out to a plank, drive the knees in, then walk the hands back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/walk-out-plank-to-mountain-climbers.mp4" },
  { id: "walk-out-plank-to-push-up", name: "Walk Out Plank to Push Up", bodyParts: ["Abs", "Shoulders", "Chest"], modality: "Core", equipment: ["Bodyweight"], technique: "Walk the hands out to a plank, do a push-up, then walk them back and stand.", trackWeight: false, videoUrl: "" },
  { id: "walk-out-plank-to-spiderman-crunch", name: "Walk Out Plank to Spiderman Crunch", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Walk out to a plank, drive each knee to the same-side elbow, then walk back.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/walk-out-plank-to-spiderman-crunch.mp4" },
  { id: "walk-out-plank-inchworm", name: "Walk Out Plank/Inchworm", bodyParts: ["Abs", "Shoulders"], modality: "Core", equipment: ["Bodyweight"], technique: "Hinge down, walk the hands out to a plank, then walk them back and stand tall.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/walk-out-plank-inchworm.mp4" },
  { id: "wall-leaning-psoas-march", name: "Wall Leaning Psoas March", bodyParts: ["Hip Flexors"], modality: "Stretch", equipment: ["Bodyweight", "Bands"], technique: "Lean into the wall and drive one knee up at a time, keeping the hips level.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wall-leaning-psoas-march.mp4" },
  { id: "wall-press-functional-progression", name: "Wall Press Functional Progression", bodyParts: ["Core"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Press the hands into the wall and work through the movements while keeping the ribs down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wall-press-functional-progression.mp4" },
  { id: "wall-sit-w--weighted-front-raise-rotation", name: "Wall Sit w/ Weighted Front Raise Rotation", bodyParts: ["Glutes", "Shoulders", "Quads"], modality: "Strength", equipment: ["DB", "Plate"], technique: "Hold a wall sit and raise the weight in front, rotating it side to side.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wall-sit-w--weighted-front-raise-rotation.mp4" },
  { id: "wall-sits", name: "Wall Sits", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Bodyweight"], technique: "Back against the wall with the knees at ninety, hold still and keep breathing.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wall-sits.mp4" },
  { id: "weighted-dead-bug", name: "Weighted Dead Bug", bodyParts: ["Abs"], modality: "Core", equipment: ["DB"], technique: "Holding a weight up, extend opposite arm and leg while keeping the low back flat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/weighted-dead-bug.mp4" },
  { id: "weighted-dead-bug-static-hold", name: "Weighted Dead Bug Static Hold", bodyParts: ["Abs"], modality: "Core", equipment: ["DB"], technique: "Hold the weight up with arms and knees off the floor, keeping the low back pressed down.", trackWeight: true, videoUrl: "" },
  { id: "weighted-functional-progression", name: "Weighted Functional Progression", bodyParts: ["Core"], modality: "Core", equipment: ["DB"], technique: "Work through the movements in the order given while holding the weight, at a controlled pace.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/weighted-functional-progression.mp4" },
  { id: "wide-grip-lat-pulldown", name: "Wide Grip Lat Pulldown", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Wide grip, pull the bar to the collarbone by driving the elbows down and out.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wide-grip-lat-pulldown.mp4" },
  { id: "wide-glute-bridge", name: "Wide Glute Bridge", bodyParts: ["Glutes"], modality: "Strength", equipment: ["Bodyweight", "DB"], technique: "Feet wider than the hips, drive up until the body is straight and squeeze the glutes.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wide-glute-bridge.mp4" },
  { id: "wide-grip-seated-cable-row", name: "Wide Grip Seated Cable Row", bodyParts: ["Back"], modality: "Strength", equipment: ["Cable"], technique: "Wide grip, row the bar to the stomach with the elbows out, squeezing the shoulder blades.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wide-grip-seated-cable-row.mp4" },
  { id: "wide-leg-press", name: "Wide Leg Press", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Machine"], technique: "Feet wide on the platform, lower until the knees reach ninety, then press back without locking out.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wide-leg-press.mp4" },
  { id: "wide-stance-box-back-squat", name: "Wide Stance Box/Back Squat", bodyParts: ["Glutes", "Quads"], modality: "Strength", equipment: ["Barbell", "Box"], technique: "Feet wide with the bar on the back, sit back to the box, then drive straight up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/wide-stance-box-back-squat.mp4" },
  { id: "worlds-greatest-stretch", name: "Worlds Greatest Stretch", bodyParts: ["Core", "Full Body"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Lunge forward, drop the elbow inside the front foot, then rotate that arm up to the ceiling.", trackWeight: false, videoUrl: "" },
  { id: "yta-raise", name: "YTA Raise", bodyParts: ["Shoulders"], modality: "Strength", equipment: ["DB"], technique: "Face down, raise the arms into a Y, then a T, then back by the sides in an A.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/yta-raise.mp4" },
  { id: "zottman-curl", name: "Zottman Curl", bodyParts: ["Biceps"], modality: "Strength", equipment: ["DB"], technique: "Curl with the palms up, rotate them down at the top, then lower with the palms facing down.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/zottman-curl.mp4" },
  // ---- From the second video batch (2026-10-07) ----
  // 14 exercises the library had no entry for, found while matching the 104
  // clips Chris named. Tags are copied from the nearest sibling already in
  // the library and are MY guesses, not his — same caveat as the 11 added on
  // 2026-09-28. Worth a pass with him before testers see them.
  { id: "barbell-clean", name: "Barbell Clean", bodyParts: ["Full Body", "New"], modality: "Strength", equipment: ["Barbell"], technique: "Pull the bar from the floor and drop under it, catching it on the front of the shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-clean.mp4" },
  { id: "barbell-hang-clean", name: "Barbell Hang Clean", bodyParts: ["Full Body", "New"], modality: "Strength", equipment: ["Barbell"], technique: "Starting from the hips, pull the bar up and drop under it to catch it at the shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-hang-clean.mp4" },
  { id: "barbell-hang-squat-clean", name: "Barbell Hang Squat Clean", bodyParts: ["Full Body", "New"], modality: "Strength", equipment: ["Barbell"], technique: "From the hips, pull the bar up and catch it at the shoulders in a full front squat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-hang-squat-clean.mp4" },
  { id: "cable-band-rotation", name: "Cable/Band Rotation", bodyParts: ["Core", "Obliques", "New"], modality: "Core", equipment: ["Cable", "Bands"], technique: "Side-on to the resistance, rotate the torso away by turning through the waist and back foot.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/cable-band-rotation.mp4" },
  { id: "db-farmers-carry-march", name: "DB Farmers Carry March", bodyParts: ["Upper Body", "Shoulders", "New"], modality: "Strength", equipment: ["DB"], technique: "Dumbbells at the sides, march on the spot standing tall with the shoulders back.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-farmers-carry-march.mp4" },
  { id: "db-hang-power-clean", name: "DB Hang Power Clean", bodyParts: ["Full Body", "New"], modality: "Strength", equipment: ["DB"], technique: "From the hips, pull the dumbbells up and drop under them to catch them at the shoulders.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-hang-power-clean.mp4" },
  { id: "db-hang-squat-clean", name: "DB Hang Squat Clean", bodyParts: ["Full Body", "New"], modality: "Strength", equipment: ["DB"], technique: "From the hips, pull the dumbbells up and catch them at the shoulders in a full squat.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/db-hang-squat-clean.mp4" },
  { id: "half-kneeling-cable-band-lat-pulldown", name: "Half Kneeling Cable/Band Lat Pulldown", bodyParts: ["Back", "New"], modality: "Strength", equipment: ["Cable", "Bands"], technique: "Half-kneeling and tall, pull the handle down by driving the elbow toward the hip.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/half-kneeling-cable-band-lat-pulldown.mp4" },
  { id: "half-kneeling-cable-band-palloff-press", name: "Half Kneeling Cable/Band Palloff Press", bodyParts: ["Front Delts", "Chest", "New"], modality: "Strength", equipment: ["Cable", "Bands"], technique: "Half-kneeling side-on to the cable, press the hands out and resist the pull to rotate.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/half-kneeling-cable-band-palloff-press.mp4" },
  { id: "hip-90-90", name: "Hip 90/90", bodyParts: ["Hip Flexors", "New"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Sit with both knees bent at ninety and rotate the knees to the other side without using the hands.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hip-90-90.mp4" },
  { id: "stability-ball-crunch", name: "Stability Ball Crunch", bodyParts: ["Abs", "New"], modality: "Core", equipment: ["Medicine Ball"], technique: "Low back supported on the ball, curl the shoulders up, then lower back over it.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/stability-ball-crunch.mp4" },
  { id: "sumo-jefferson-curl", name: "Sumo Jefferson Curl", bodyParts: ["Lower Body", "Hamstrings", "Back", "New"], modality: "Strength", equipment: ["KB", "DB"], technique: "Wide stance on a box, roll down one vertebra at a time with straight legs, then roll back up.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/sumo-jefferson-curl.mp4" },
  { id: "supinated-db-floor-press", name: "Supinated DB Floor Press", bodyParts: ["Chest", "New"], modality: "Strength", equipment: ["DB"], technique: "On the floor with palms facing you, press up until the arms lock, touching the elbows down between reps.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/supinated-db-floor-press.mp4" },
  { id: "t-spine-rotation-to-elbow", name: "T-Spine Rotation to Elbow", bodyParts: ["Core", "New"], modality: "Core", equipment: ["Bodyweight"], technique: "Rotate the upper back to open one arm, then bring that elbow down to the opposite hand.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/t-spine-rotation-to-elbow.mp4" },
  // ---- Demo-only (2026-09-17) ----
  // Not Chris's; these are the seeded exercises the placeholder workouts in
  // CIRCUITS still name, and which his library has no entry for. Kept so the
  // demo keeps its technique text and weight tracking instead of quietly
  // losing them. Delete this block when the real workouts replace CIRCUITS.
  { id: "bicycle-crunches", name: "Bicycle Crunches", bodyParts: ["Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Lying on the back, bring opposite elbow to opposite knee in a pedaling motion, keeping the lower back down.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/bicycle-crunches.mp4" },
  { id: "burpees", name: "Burpees", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Drop into a squat, kick back to a plank, do a push-up, jump the feet back in, then explode up into a jump.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/burpees.mp4" },
  { id: "goblet-squats", name: "Goblet Squats", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["KB"], technique: "Hold a kettlebell at chest height and squat down between the knees, keeping the chest tall.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/goblet-squats.mp4" },
  { id: "jump-squats", name: "Jump Squats", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Squat down, then explode upward into a jump, landing softly with bent knees to absorb impact.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/jump-squats.mp4" },
  { id: "kettlebell-swings", name: "Kettlebell Swings", bodyParts: ["Glutes", "Hamstrings"], modality: "Strength", equipment: ["KB"], technique: "Hinge at the hips (not a squat) and swing the kettlebell to chest height using hip drive, not the arms.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/kettlebell-swings.mp4" },
  { id: "leg-raises", name: "Leg Raises", bodyParts: ["Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Lying flat, keep legs straight and lower back pressed down while raising the legs to vertical and back down.", trackWeight: false, videoUrl: "" },
  { id: "plank-hold", name: "Plank Hold", bodyParts: ["Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Forearms and toes on the floor, body in a straight line. Brace the core and avoid letting the hips sag or pike.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/plank-hold.mp4" },
  { id: "push-press", name: "Push Press", bodyParts: ["Shoulders", "Triceps"], modality: "Strength", equipment: ["DB"], technique: "Dip slightly at the knees, then drive the dumbbells overhead using leg drive plus a shoulder press.", trackWeight: true, videoUrl: "" },
  { id: "push-ups", name: "Push-Ups", bodyParts: ["Chest", "Triceps"], modality: "Strength", equipment: ["Bodyweight"], technique: "Hands under shoulders, body in a straight line from head to heels. Lower chest to the floor, then press back up.", trackWeight: false, videoUrl: "" },
  { id: "russian-twists", name: "Russian Twists", bodyParts: ["Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Sit with knees bent and torso leaned back slightly. Rotate side to side, tapping the floor by each hip.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/russian-twists.mp4" },
  { id: "walking-lunges", name: "Walking Lunges", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Bodyweight"], technique: "Step forward into a lunge, back knee toward the floor, then drive up and step through into the next lunge.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/walking-lunges.mp4" },
  { id: "weighted-situps", name: "Weighted Sit-Ups", bodyParts: ["Abs"], modality: "Strength", equipment: ["DB"], technique: "Hold a light dumbbell at the chest, feet anchored, and curl the torso all the way up to a seated position.", trackWeight: true, videoUrl: "" },
  { id: "high-knees", name: "High Knees", bodyParts: ["Quads"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Run in place, driving the knees up toward hip height as quickly as possible.", trackWeight: false, videoUrl: "" },
  { id: "sprint-intervals", name: "Sprint Intervals", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Sprint at maximum effort for the interval, then walk or rest to recover before the next round.", trackWeight: false, videoUrl: "" },
  { id: "rowing-machine", name: "Rowing Machine", bodyParts: ["Full Body"], modality: "Cardio", equipment: ["Battle Ropes"], technique: "Drive with the legs first, then lean back and pull the handle to the ribs. Reverse that order on the recovery.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/rowing-machine.mp4" },
  { id: "battle-ropes", name: "Battle Ropes", bodyParts: ["Shoulders"], modality: "Cardio", equipment: ["Battle Ropes"], technique: "Alternate slamming the ropes up and down as fast as possible while staying in a low athletic stance.", trackWeight: false, videoUrl: "" },
  { id: "squat-jumps", name: "Squat Jumps", bodyParts: ["Quads", "Glutes"], modality: "Cardio", equipment: ["Bodyweight"], technique: "Squat down then jump straight up as high as comfortable, landing softly back into the squat.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/squat-jumps.mp4" },
  { id: "barbell-back-squat", name: "Barbell Back Squat", bodyParts: ["Quads", "Glutes"], modality: "Strength", equipment: ["Barbell"], technique: "Bar racked across the upper back. Sit down between the hips, knees tracking over the toes, then drive up through mid-foot.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-back-squat.mp4" },
  { id: "barbell-deadlift", name: "Barbell Deadlift", bodyParts: ["Hamstrings", "Back"], modality: "Strength", equipment: ["Barbell"], technique: "Hinge with a flat back and the bar against the shins. Push the floor away rather than pulling with the arms.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/barbell-deadlift.mp4" },
  { id: "cable-row", name: "Cable Row", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["Bands"], technique: "Sit tall and row the handle to the stomach, squeezing the shoulder blades together at the end.", trackWeight: true, videoUrl: "" },
  { id: "dead-bug", name: "Dead Bug", bodyParts: ["Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Lying on the back with arms and knees up, slowly extend opposite arm and leg while keeping the low back flat.", trackWeight: false, videoUrl: "" },
  { id: "dumbbell-rows", name: "Dumbbell Rows", bodyParts: ["Back", "Biceps"], modality: "Strength", equipment: ["DB", "Bench"], technique: "Hinge forward with a flat back and row the dumbbell to the hip, squeezing the shoulder blade at the top.", trackWeight: true, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/dumbbell-rows.mp4" },
  { id: "overhead-press", name: "Overhead Press", bodyParts: ["Shoulders", "Triceps"], modality: "Strength", equipment: ["Barbell"], technique: "Press the bar straight overhead from the collarbone, moving the head back slightly to let it pass.", trackWeight: true, videoUrl: "" },
  { id: "renegade-rows", name: "Renegade Rows", bodyParts: ["Back", "Abs"], modality: "Strength", equipment: ["DB"], technique: "From a plank on two dumbbells, row one dumbbell to the hip while bracing the core to resist rotation.", trackWeight: true, videoUrl: "" },
  { id: "side-plank", name: "Side Plank", bodyParts: ["Abs"], modality: "Strength", equipment: ["Bodyweight"], technique: "Stack the feet and prop up on one forearm, lifting the hips so the body forms a straight line.", trackWeight: false, videoUrl: "" },
  { id: "cat-cow-stretch", name: "Cat-Cow Stretch", bodyParts: ["Low Back", "Core"], modality: "Stretch", equipment: ["Bodyweight"], technique: "On all fours, round the back as you breathe out and arch it as you breathe in, moving slowly between the two.", trackWeight: false, videoUrl: "" },
  { id: "childs-pose", name: "Child's Pose", bodyParts: ["Low Back", "Glutes"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Knees wide and big toes together, sit the hips back toward the heels and reach the arms long, breathing slowly.", trackWeight: false, videoUrl: "" },
  { id: "hip-flexor-stretch", name: "Hip Flexor Stretch", bodyParts: ["Hip Flexors", "Quads"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Half-kneeling, tuck the pelvis under and ease the hips forward until the front of the back hip opens.", trackWeight: false, videoUrl: "https://nuszxjopsxwpywojbrdw.supabase.co/storage/v1/object/public/exercise-videos/hip-flexor-stretch.mp4" },
  { id: "shoulder-and-chest-opener", name: "Shoulder & Chest Opener", bodyParts: ["Chest", "Shoulders"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Clasp the hands behind the back, straighten the arms and lift the chest, drawing the shoulder blades together.", trackWeight: false, videoUrl: "" },
  { id: "standing-hamstring-stretch", name: "Standing Hamstring Stretch", bodyParts: ["Hamstrings"], modality: "Stretch", equipment: ["Bodyweight"], technique: "Hinge forward from the hips with a flat back and a soft knee, holding where you feel it without bouncing.", trackWeight: false, videoUrl: "" },
];

// scheduleType distinguishes two genuinely different program shapes:
// "rolling" (Burn Club) — an ongoing weekly rotation,
// browsed freely, no fixed start/end date. "structured" (Fit & Functional,
// 30 Minute Burn) —
// a fixed-length program with a specific day-by-day sequence, the same for
// every member, projected onto real dates from each member's own start date
// (see SCHEDULE_TEMPLATES below). Rolling programs still use the folder/live-
// folder model; structured programs are authored once as a template instead.
const PROGRAMS = [
  {
    id: "burn-club",
    name: "Burn Club",
    color: "blue",
    status: "active",
    scheduleType: "rolling",
    memberCount: 214,
    circuitsPerWeek: 3,
    description: "The flagship full-body circuit program — 3 new circuits every week.",
    // Owned by the program (2026-09-05, Chris: "a place within the program,
    // burn club specifically, where we keep the benchmarks"). Another program
    // can carry its own set, or none — a retest only means anything against
    // the programming it belongs to.
    benchmarks: [
      { id: "benchmark-a", name: "The Gauntlet", subtitle: "12-Minute AMRAP", scoreType: "rounds" },
      { id: "benchmark-b", name: "Sprint 500m", subtitle: "For Time", scoreType: "time" },
      { id: "benchmark-c", name: "Endurance Test", subtitle: "15-Minute AMRAP", scoreType: "rounds" },
    ],
  },
  {
    id: "thirty-minute-burn",
    name: "30 Minute Burn",
    color: "deepblue",
    status: "active",
    scheduleType: "structured",
    durationWeeks: 8,
    workoutsPerWeek: 5,
    memberCount: 0,
    circuitsPerWeek: 5,
    description: "A structured 8-week program built around short sessions — five 30-minute workouts a week, in Home and Gym variants.",
  },
  {
    id: "fit-functional",
    name: "Fit & Functional",
    color: "yellow",
    status: "active",
    scheduleType: "structured",
    durationWeeks: 8,
    workoutsPerWeek: 6,
    memberCount: 1,
    circuitsPerWeek: 6,
    description: "A structured 8-week program — 6 pre-scheduled workouts a week, same sequence for everyone, retested and re-run per member from their own start date.",
  },
];

// Folders organize circuits for **structured** programs only, plus a general
// (program: null) staging area for content that isn't assigned yet.
//
// Rolling programs no longer have folders at all (2026-08-15). They used to
// have three permanent `live: true` folders whose entire job was to answer
// "is this published" — a job the workout's own availability date now does.
// Keeping both would mean two facts claiming to say which week a workout
// belongs to, free to disagree; that's the same defect as the old per-workout
// `status` field, which is why folder placement replaced it in the first
// place. So Burn Club's six folders are gone, and its content is grouped by
// week computed from `availableFrom` instead. See the dated-publishing note
// at the top of this file.
const FOLDERS = [
  { id: "working-folder", name: "Working Folder", program: null },
  // Structured programs don't use the live-folder publish model — these are
  // just library folders (one per program week) holding Fit & Functional's
  // actual workout content, which gets "published" by being slotted into
  // SCHEDULE_TEMPLATES instead. One folder per week rather than one folder
  // for the whole program, since every week's 6 workouts are fully unique.
  // One convention: `<programId>-week-<n>` (2026-10-14). These were
  // `ff-home-week-N` and `tmb-week-N` — two shapes, and `ensureWeekFolders()`
  // added a third for programmes created in admin. Three names for one idea.
  // Harmless while only this browser read them; a liability once the content
  // migration makes them keys that workout rows point at, because renaming one
  // then means rewriting every reference in the right order.
  // normaliseWeekFolderIds() in admin/app.js repairs anything already saved.
  ...Array.from({ length: 8 }, (_, i) => ({ id: `fit-functional-week-${i + 1}`, name: `F&F Week ${i + 1}`, program: "fit-functional" })),
  ...Array.from({ length: 8 }, (_, i) => ({ id: `thirty-minute-burn-week-${i + 1}`, name: `30 Min Burn Week ${i + 1}`, program: "thirty-minute-burn" })),
];

// ---------------- Fit & Functional content generator ----------------
// 8 weeks × 6 focus areas = 48 unique workouts, one folder per week. Same 6
// focus-area names every week (per Chris's naming convention — the "Week N"
// prefix is what changes, not the split itself); exercise selection rotates
// and volume progresses week to week so the actual workouts differ, not
// just the label.
const FF_FOCUS_AREAS = [
  {
    key: "shoulders-abs",
    label: "Shoulders and Abs",
    pools: {
      home: ["Push Press", "Plank Hold", "Bicycle Crunches", "Dead Bug", "Side Plank"],
      gym: ["Overhead Press", "Cable Row", "Weighted Sit-Ups", "Plank Hold", "Side Plank"],
    },
  },
  {
    key: "hamstrings-glutes",
    label: "Hamstring and Glutes",
    pools: {
      home: ["Kettlebell Swings", "Walking Lunges", "Box Jumps", "Goblet Squats"],
      gym: ["Barbell Deadlift", "Leg Press", "Kettlebell Swings", "Walking Lunges"],
    },
  },
  {
    key: "back-biceps",
    label: "Back and Biceps",
    pools: {
      home: ["Dumbbell Rows", "Renegade Rows", "Battle Ropes"],
      gym: ["Lat Pulldown", "Cable Row", "Barbell Deadlift"],
    },
  },
  {
    key: "chest-tris",
    label: "Chest and Tris",
    pools: {
      home: ["Push-Ups", "Push Press", "Renegade Rows"],
      gym: ["Barbell Bench Press", "Overhead Press", "Cable Row"],
    },
  },
  {
    key: "quads-glutes",
    label: "Quads and Glutes",
    pools: {
      home: ["Goblet Squats", "Squat Jumps", "Walking Lunges", "Jump Squats", "Box Jumps"],
      gym: ["Barbell Back Squat", "Leg Press", "Walking Lunges", "Box Jumps"],
    },
  },
];
const FF_CIRCUIT_POOLS = {
  home: ["Burpees", "Mountain Climbers", "High Knees", "Sprint Intervals", "Squat Jumps"],
  gym: ["Rowing Machine", "Battle Ropes", "Burpees", "Box Jumps", "Mountain Climbers"],
};
// Mirrors PROGRAM_VARIANTS in the member app's data.js.
const PROGRAM_VARIANTS = [
  { key: "home", label: "Home" },
  { key: "gym", label: "Gym" },
];

function ffPickRotating(pool, week, count) {
  const picks = [];
  for (let i = 0; i < count; i++) picks.push(pool[(week - 1 + i) % pool.length]);
  return picks;
}

function buildFitFunctionalCircuits() {
  const circuits = [];
  for (let week = 1; week <= 8; week++) {
    const folderId = `fit-functional-week-${week}`;
    const difficulty = week <= 6 ? "Intermediate" : "Advanced";
    const sets = 3 + Math.floor((week - 1) / 2); // 3 sets weeks 1-2, up to 6 sets weeks 7-8

    FF_FOCUS_AREAS.forEach((area) => {
      const slotId = `ff-w${week}-${area.key}`;
      PROGRAM_VARIANTS.forEach((variant) => {
        const names = ffPickRotating(area.pools[variant.key], week, 3);
        circuits.push({
          id: `${slotId}-${variant.key}`,
          slotId,
          variant: variant.key,
          folderId,
          category: "structured",
          tag: `Week ${week}`,
          title: `Week ${week} ${area.label}`,
          focus: area.label,
          difficulty,
          desc: `Week ${week} strength session focused on ${area.label.toLowerCase()}.`,
          blocks: names.map((name) => ({ type: "straight", label: name, exercise: { name }, sets, reps: 10, rest: 45 })),
        });
      });
    });

    const circuitSlotId = `ff-w${week}-circuit`;
    PROGRAM_VARIANTS.forEach((variant) => {
      const circuitNames = ffPickRotating(FF_CIRCUIT_POOLS[variant.key], week, 4);
      circuits.push({
        id: `${circuitSlotId}-${variant.key}`,
        slotId: circuitSlotId,
        variant: variant.key,
        folderId,
        category: "structured",
        tag: `Week ${week}`,
        title: `Week ${week} Circuit`,
        focus: "Full Body",
        difficulty,
        desc: `Week ${week}'s conditioning finisher.`,
        blocks: [
          {
            type: "interval",
            label: "Conditioning Circuit",
            rounds: 3 + Math.floor((week - 1) / 3),
            work: 40,
            rest: 20,
            exercises: circuitNames.map((name) => ({ name })),
          },
        ],
      });
    });
  }
  return circuits;
}

// ---------------- 30 Minute Burn content generator ----------------
// Same shape as Fit & Functional — 8 weeks, home and gym variants sharing a
// slot — but built around shorter sessions: five 30-minute workouts a week,
// each a single conditioning block rather than straight-set strength work.
const TMB_FOCUS_AREAS = [
  {
    key: "full-body",
    label: "Full Body Burn",
    pools: {
      home: ["Burpees", "Squat Jumps", "Push-Ups", "Mountain Climbers"],
      gym: ["Rowing Machine", "Barbell Back Squat", "Battle Ropes", "Box Jumps"],
    },
  },
  {
    key: "lower",
    label: "Lower Body Burn",
    pools: {
      home: ["Walking Lunges", "Jump Squats", "Kettlebell Swings", "Box Jumps"],
      gym: ["Leg Press", "Barbell Back Squat", "Kettlebell Swings", "Walking Lunges"],
    },
  },
  {
    key: "upper",
    label: "Upper Body Burn",
    pools: {
      home: ["Push-Ups", "Renegade Rows", "Push Press", "Battle Ropes"],
      gym: ["Barbell Bench Press", "Lat Pulldown", "Overhead Press", "Cable Row"],
    },
  },
  {
    key: "core",
    label: "Core Burn",
    pools: {
      home: ["Bicycle Crunches", "Plank Hold", "Side Plank", "Dead Bug"],
      gym: ["Weighted Sit-Ups", "Plank Hold", "Leg Raises", "Russian Twists"],
    },
  },
  {
    key: "conditioning",
    label: "Conditioning",
    pools: {
      home: ["High Knees", "Sprint Intervals", "Burpees", "Mountain Climbers"],
      gym: ["Rowing Machine", "Battle Ropes", "Sprint Intervals", "Box Jumps"],
    },
  },
];

function buildThirtyMinuteBurnCircuits() {
  const circuits = [];
  for (let week = 1; week <= 8; week++) {
    const folderId = `thirty-minute-burn-week-${week}`;
    const difficulty = week <= 5 ? "Intermediate" : "Advanced";
    const rounds = 3 + Math.floor((week - 1) / 3);

    TMB_FOCUS_AREAS.forEach((area) => {
      const slotId = `tmb-w${week}-${area.key}`;
      PROGRAM_VARIANTS.forEach((variant) => {
        const names = ffPickRotating(area.pools[variant.key], week, 4);
        circuits.push({
          id: `${slotId}-${variant.key}`,
          slotId,
          variant: variant.key,
          folderId,
          category: "structured",
          tag: `Week ${week}`,
          title: `Week ${week} ${area.label}`,
          focus: area.label,
          difficulty,
          desc: `Week ${week} 30-minute ${area.label.toLowerCase()} session.`,
          blocks: [
            {
              type: "interval",
              label: area.label,
              rounds,
              work: 45,
              rest: 15,
              exercises: names.map((name) => ({ name })),
            },
          ],
        });
      });
    });
  }
  return circuits;
}

function buildThirtyMinuteBurnSchedule() {
  const focusOrder = TMB_FOCUS_AREAS.map((a) => a.key);
  const days = [];
  let day = 1;
  for (let week = 1; week <= 8; week++) {
    focusOrder.forEach((key) => {
      days.push({ day, type: "workout", workoutId: `tmb-w${week}-${key}` });
      day++;
    });
    days.push({ day, type: "rest" }); day++;
    days.push({ day, type: "rest" }); day++;
  }
  return days;
}


// ---------------- Block format explainers ----------------
// Must stay in sync with BLOCK_FORMAT_NOTES in the member app's data.js —
// same duplication as every other shared shape across these three apps.
// Admin shows this read-only in the workout builder; the member app is what
// actually renders it in the "Before You Start" popup. Replaced the old
// free-text per-block "Block Notes" field (2026-08-12, Chris) so the
// explainer can't be forgotten or worded differently workout to workout.
const BLOCK_FORMAT_NOTES = {
  interval: "This is a timed circuit — work through each station for the set time, then take a short rest before moving to the next one. Once you've been through every station, that's one round; after a brief rest, start the next round from the top. Focus on clean, controlled reps within the work window instead of racing to beat the clock.",
  // Worded for any number of exercises, not two — these are now used for
  // rep-based station circuits as well, which run three or more (2026-08-18).
  superset: "Every exercise is on this one screen — work down the list in order, finishing all the reps for one before moving straight into the next with no rest in between. Once you've been through the whole list, that's one round; rest, then start the next round from the top.",
  amrap: "AMRAP stands for As Many Rounds As Possible. Complete every exercise below once, in order — that's one round. As soon as you finish the last exercise, go right back to the first one and start the next round. Keep going until the clock hits zero, moving at a strong, steady pace and keeping your form solid. When time's up, log how many full rounds you completed. One thing to know: the AMRAP clock runs on real time, so if you leave the app mid-block it keeps counting down while you're away.",
  emom: "EMOM stands for Every Minute On the Minute. At the top of each minute, complete the listed reps for that minute's exercise, then rest with whatever time is left before the next minute starts. Move to the next exercise each time a new minute begins, cycling back to the first once you've gone through them all. The faster you finish your reps, the more rest you bank before the next round.",
  straight: "Straight sets — complete all the reps for one set, then rest before starting the next. Take the full rest between sets; it's there so each set can be as strong as the one before it. Log the weight you used as you go so you have it to build on next time.",
  ladder: "A ladder works through a changing rep count each set instead of the same number every time. Complete the reps shown for the set you're on, rest, then move to the next number in the sequence. Let the weight stay honest to the rep count rather than forcing the same load the whole way through.",
  "cardio-choice": "Cardio, your choice — pick whatever you'll actually do: walk, run, bike, or the stair stepper. The clock runs for the prescribed time; hold a steady effort you could keep up for the whole block rather than going out hard and fading. When it's done, log what you picked so it lands in your cardio log.",
};

// The built-in wording, kept aside before any saved overrides are applied —
// Settings needs it to offer "Restore default" per note.
const BLOCK_FORMAT_NOTES_DEFAULTS = { ...BLOCK_FORMAT_NOTES };

// Staff edits from Settings → Workout Settings ride the same localStorage
// bridge as circuits and messages. A blank override is ignored rather than
// saved as empty — an empty explainer would mean no popup at all, which is
// the exact gap deriving these from block type was meant to close.
const LIVE_BLOCK_NOTES_KEY = "burnClubBlockFormatNotes";
try {
  const overrides = JSON.parse(localStorage.getItem(LIVE_BLOCK_NOTES_KEY) || "{}");
  Object.keys(overrides).forEach((type) => {
    if (type in BLOCK_FORMAT_NOTES && String(overrides[type]).trim()) {
      BLOCK_FORMAT_NOTES[type] = overrides[type];
    }
  });
} catch (e) {}

// ---------------- App settings (2026-08-27) ----------------
// Things Chris should be able to change without a deploy, edited in
// Admin -> Settings and carried on the same localStorage bridge as circuits,
// messages and the block notes above.
//
// Stored as a sparse override rather than the whole object: only what's been
// changed is written, so a default that gets reworded later reaches members
// who never touched that field. mergeAppSettings() is why a stored copy from
// before a new field existed still works.
const APP_SETTINGS_DEFAULTS = {
  // The names a fresh team gets before Chris renames it. Editable from the
  // Teams panel on a challenge rather than Settings, because that's where
  // you're standing when you notice you want different ones.
  teamNames: ["Red", "Blue", "Green", "Gold", "Purple", "Pink", "Mint", "Slate"],
  // Workout points stay on the challenge (each one sets its own); these are
  // the sources that had no number of their own and silently borrowed it.
  scoring: {
    cardioPoints: 5,
    habitDayPoints: 5,
    levelSize: 50,
    defaultWorkoutPoints: 5,
    defaultThreshold: 200,
  },
  support: {
    email: "support@burnclub.com",
    faqs: [
      { q: "How do I change my workout schedule?", a: "Head to Workouts — you can start any circuit any day, or build your own from the Exercise Library." },
      { q: "Can I pause my membership?", a: "Yes — message your coach and they'll take care of it for you." },
      { q: "How do I connect a wearable?", a: "Go to Profile → Connected Devices and tap Connect next to your device." },
    ],
  },
  copy: {
    // Keyed, not indexed: the tour shows Workouts or Calendar depending on the
    // member's program shape, so slides aren't a fixed list.
    tour: {
      home: { title: "Start Here", body: "Home is your day at a glance — today's workout, your streak, and your daily habits. Most days this is the only screen you need." },
      workouts: { title: "Every Workout", body: "Browse the full circuit list and start any of them, any day. You can also build your own from the Exercise Library." },
      calendar: { title: "Your Program", body: "Your weeks are already laid out for you. Tap any day to see what's assigned and start it from there." },
      community: { title: "The Club", body: "See where you stand in this month's challenge, follow your team, and keep up with everyone else in the group." },
      progress: { title: "Watch It Add Up", body: "Your personal records, benchmark results, and every workout you've logged, all in one place." },
      contact: { title: "Questions? Just Ask.", body: "Message your coach any time and you'll get a real answer from a real person. You can replay this tour whenever you like from Profile → Help & Support.", action: "Message Your Coach" },
    },
    // {weeks}, {program} and {date} are filled in from the member's own
    // record. A heading with no placeholder is fine — it just reads the same
    // for everyone.
    programComplete: {
      eyebrow: "Program summary",
      title: "Your {weeks} weeks are up",
      // "Your 1 weeks are up" is what the line above produces for a one-week
      // programme, and one-week programmes are real — Kelly's superset week
      // and the tester's week are both one (tester T-71). Rather than bend the
      // eight-week wording Chris chose, or invent a plural syntax for a text
      // box he edits by hand, one week gets its own line. Left empty, the
      // headline above is used as it always was.
      titleOne: "Your week is up",
      sub: "{program}, finished {date}.",
      cta: "Message your coach",
      note: "Ask about repeating this program, or what to move on to next.",
    },
    // The card at the foot of Progress (2026-10-17, Chris asked for this to be
    // editable). It had been a sentence hardcoded in index.html since the
    // first build, which made it the one piece of member-facing copy nobody
    // could change without a deploy.
    motivation: "\"Every drop counts.\" — keep sweating, you're building something real. \uD83D\uDD25",
  },
  // The three dropdowns on a member's Health Profile (2026-10-12). Lists, not
  // hardcoded <option> markup, because Chris asked to be able to change them
  // from Settings — and because the same three sets were written out twice,
  // once as options in the member app's HTML and once as label maps in admin's
  // member modal, which is two places to forget.
  //
  // `id` is what gets stored on the member's profile and must not change once
  // anyone has saved one; `label` is what they read and is safe to reword. A
  // removed option still shows on a member who already picked it, since the
  // readout falls back to the stored id.
  healthProfileOptions: {
    sex: [
      { id: "female", label: "Female" },
      { id: "male", label: "Male" },
      { id: "prefer-not-to-say", label: "Prefer not to say" },
    ],
    activityLevel: [
      { id: "sedentary", label: "Sedentary" },
      { id: "lightly-active", label: "Lightly Active" },
      { id: "active", label: "Active" },
      { id: "very-active", label: "Very Active" },
    ],
    goal: [
      { id: "lose-weight", label: "Lose Weight" },
      { id: "build-muscle", label: "Build Muscle" },
      { id: "improve-endurance", label: "Improve Endurance" },
      { id: "general-fitness", label: "General Fitness" },
      { id: "other", label: "Other" },
    ],
  },
  // The menu members choose from. "Other (custom)" is appended in code rather
  // than listed here — it's the escape hatch, not a preset.
  habitPresets: [
    { id: "steps-10k", label: "10,000 Steps", auto: "steps", target: 10000 },
    { id: "water-100oz", label: "100oz Water" },
    { id: "outdoor-activity", label: "Outdoor Activity" },
    { id: "pushups-25", label: "25 Push-ups" },
  ],
  // What a member can log under "+ Log Activity". Each carries its own unit,
  // because "Distance (mi)" is wrong for a stair stepper and meaningless for a
  // swim. `step` is the input's increment.
  cardioTypes: [
    { id: "Walk", unitLabel: "Distance (mi)", step: "0.1" },
    { id: "Run", unitLabel: "Distance (mi)", step: "0.1" },
    { id: "Bike", unitLabel: "Distance (mi)", step: "0.1" },
    { id: "Stair Stepper", unitLabel: "Flights Climbed", step: "1" },
  ],
  // The two question keys are fixed: they're the field names inside every
  // stored check-in and the two series on the Progress chart. Wording and the
  // scale ends are free to change; adding a third question is not a settings
  // change (see NOTES.md).
  checkin: {
    title: "How are you today?",
    sub: "Only you can see this.",
    notePrompt: "Anything worth noting?",
    notePlaceholder: "Sleep, soreness, stress, a win…",
    questions: [
      { key: "mental", label: "Mentally", low: "Drained", high: "Sharp" },
      { key: "physical", label: "Physically", low: "Beat up", high: "Strong" },
      // Hours, not a 1-10 feeling — same 0-10 range, so it plots on the same
      // chart, but it's a measurement rather than a rating (2026-09-06).
      { key: "sleepHours", label: "Hours slept", low: "0", high: "10", unit: "hrs", min: 0 },
    ],
    // Four choices, so it's an answer rather than a scale. Labels are Chris's
    // to reword; the stored values are the fixed keys underneath them.
    sleepQuality: {
      label: "How did you sleep?",
      options: [
        { value: "bad", label: "Bad" },
        { value: "ok", label: "OK" },
        { value: "good", label: "Good" },
        { value: "great", label: "Great" },
      ],
    },
  },
  // Cosmetic until the native build gives them somewhere to go, but the
  // defaults decide whether an imported member's first week is useful or
  // noisy — worth choosing before the import, not after.
  notifications: [
    { id: "workouts", label: "Workout Reminders", defaultOn: true },
    { id: "messages", label: "New Messages", defaultOn: true },
    { id: "community", label: "Community Activity", defaultOn: true },
    { id: "challenges", label: "Challenge Updates", defaultOn: true },
    { id: "weekly-summary", label: "Weekly Progress Summary", defaultOn: true },
  ],
  // What a new member starts with. `auto` ties a habit to a wearable metric;
  // leave it off for one the member ticks themselves.
  habits: [
    { id: "steps-10k", label: "10,000 Steps", auto: "steps", target: 10000 },
    { id: "water-100oz", label: "100oz Water" },
    { id: "outdoor-activity", label: "Outdoor Activity" },
  ],
};

const LIVE_APP_SETTINGS_KEY = "burnClubAppSettings";

// Recursive merge, so an override can be as narrow as one tour slide's heading
// and everything around it still tracks the built-in wording. Arrays (faqs,
// habits) are replaced wholesale rather than merged element-wise — a saved
// list of two FAQs means two, not two laid over the three defaults.
function mergeAppSettings(defaults, stored) {
  if (Array.isArray(stored)) return JSON.parse(JSON.stringify(stored));
  if (!stored || typeof stored !== "object") return JSON.parse(JSON.stringify(defaults));
  const out = JSON.parse(JSON.stringify(defaults));
  Object.keys(stored).forEach((k) => {
    const v = stored[k];
    if (v && typeof v === "object" && !Array.isArray(v) && out[k] && typeof out[k] === "object" && !Array.isArray(out[k])) {
      out[k] = mergeAppSettings(out[k], v);
    } else {
      out[k] = Array.isArray(v) ? JSON.parse(JSON.stringify(v)) : v;
    }
  });
  return out;
}

function loadAppSettings() {
  try {
    return mergeAppSettings(APP_SETTINGS_DEFAULTS, JSON.parse(localStorage.getItem(LIVE_APP_SETTINGS_KEY) || "null"));
  } catch (e) {
    return mergeAppSettings(APP_SETTINGS_DEFAULTS, null);
  }
}

let APP_SETTINGS = loadAppSettings();

// Circuits use the same block schema as the member app:
//   interval, superset, straight, ladder, amrap, emom
const CIRCUITS = [
  // ---- Carried over from the member app's data.js, 2026-12-23 ----
  // These six existed ONLY in the root data.js: authored before admin and the
  // member app were kept in step, or created by a path that never wrote back.
  // Six of the sixty member-only circuits could actually publish (they carry a
  // date or an always flag); the other fifty-four are generated -copy-
  // duplicates and drafts that syncCircuitToMemberApp already refuses.
  //
  // THREE of those six are here. The other three - test-week-circuit-1/2/3 -
  // sit on program burn-club-test-1791470187441, which this seed does not
  // create: it exists only in the live database, made through admin. Carrying
  // them would either break the workouts foreign key on a fresh database or
  // force a timestamped test program into the permanent seed. They stay in the
  // member app's own data.js, where they already were.
  // Brought here so generate-seed.py stays the single source for the database
  // and so admin can edit them like anything else.
  //
  // `focus` is read back out of the member record's derived `meta` string,
  // because admin authors focus and derives meta from it, not the reverse.
  {"id": "chris-test-2026-12-18", "programId": "burn-club", "availableFrom": "2026-12-21", "category": "circuit", "tag": "Test", "title": "Test Workout", "focus": "Upper body", "desc": "Pull ups, a cable superset, a nine minute EMOM and a dumbbell interval circuit. One of each block type, start to finish.", "blocks": [{"type": "straight", "label": "Pull Ups", "sets": 4, "reps": 6, "rest": 90, "exercise": {"name": "Pull Ups"}}, {"type": "superset", "label": "Cable Superset", "rounds": 3, "rest": 75, "exercises": [{"name": "Incline Cable Chest Fly", "reps": 12}, {"name": "Cable Curl w/ Rope", "reps": 12}]}, {"type": "emom", "label": "EMOM", "duration": 540, "interval": 60, "exercises": [{"name": "Seated DB Shoulder Press", "reps": 10}, {"name": "Push-Ups", "reps": 10}, {"name": "Neutral DB Skull Crusher", "reps": 12}]}, {"type": "interval", "label": "Interval Circuit", "rounds": 3, "work": 40, "rest": 20, "exercises": [{"name": "Lateral Raise"}, {"name": "Supinated DB Curl"}, {"name": "Neutral Tricep Kickback"}]}]},
  {"id": "chris-test-2026-12-19", "programId": "burn-club", "availableFrom": "2026-12-21", "category": "circuit", "tag": "Test", "title": "Leg Day", "focus": "Lower body", "desc": "Back squats, a three-move superset, a six minute EMOM and a lateral timed circuit. 90 seconds rest between sets.", "blocks": [{"type": "straight", "label": "Barbell Back Squat", "sets": 3, "reps": 6, "rest": 90, "exercise": {"name": "Barbell Back Squat"}}, {"type": "superset", "label": "Sissy Squat + Step Ups", "rounds": 3, "rest": 90, "exercises": [{"name": "Sissy Squat", "reps": 8}, {"name": "Box/Bench Step Ups", "reps": 6, "cue": "Right"}, {"name": "Box/Bench Step Ups", "reps": 6, "cue": "Left"}]}, {"type": "emom", "label": "EMOM", "duration": 360, "interval": 60, "exercises": [{"name": "Alternating Reverse DB Lunge", "reps": 8, "cue": "Each Leg"}, {"name": "Barbell Hip Thrusts", "reps": 10}]}, {"type": "interval", "label": "Timed Circuit", "rounds": 3, "work": 20, "rest": 30, "exercises": [{"name": "Lateral DB Squat", "cue": "Right"}, {"name": "Lateral DB Squat", "cue": "Left"}, {"name": "Lateral Step Ups", "cue": "Right"}, {"name": "Lateral Step Ups", "cue": "Left"}]}]},
  {"id": "the-gauntlet", "programId": "burn-club", "availableFrom": "2026-12-21", "category": "circuit", "tag": "Benchmark", "title": "The Gauntlet", "focus": "Full Body", "desc": "See how many rounds you can complete in 12 minutes. This one gets retested every few months so you can watch your score climb.", "isBenchmark": true, "benchmarkId": "benchmark-a", "blocks": [{"type": "amrap", "label": "12-Minute AMRAP", "duration": 720, "exercises": [{"name": "Kettlebell Swings", "reps": 15}, {"name": "Box Jumps", "reps": 10}, {"name": "Push-Ups", "reps": 12}]}]},

  // ---------------- One workout per block type (2026-10-02, Chris) ----------------
  // Built for reviewing each player screen quickly, and for showing Kelly, not
  // for training: each holds exactly one block, named after the block type.
  // Every exercise has a demo video and tracks weight, so each screen shows all
  // of its parts. Delete them before real members arrive.
  {
    id: "block-static-hold",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "Static Hold",
    focus: "Strength",
    difficulty: "All Levels",
    desc: "The two shapes a static hold takes: held on the last rep of a lift, and a hold as its own station in a superset.",
    blocks: [
      // Chris's own 99% case: normal glute bridges, last rep held at the top.
      // One row, no button — see holdTagHtml in app.js.
      {
        type: "straight",
        label: "Reps, Then a Hold",
        sets: 4,
        reps: 10,
        rest: 60,
        hold: 20,
        exercise: { name: "Neutral Glute Bridge" },
      },
      // The other shape: the hold is a station of its own, and reads as an
      // instruction next to the lift rather than as a timer to start.
      {
        type: "superset",
        label: "Hold as a Station",
        rounds: 3,
        rest: 75,
        exercises: [
          { name: "Barbell Bench Press", reps: 10 },
          { name: "Static V Hold", hold: 30 },
        ],
      },
    ],
  },
  {
    id: "block-straight-sets",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "Straight Sets",
    focus: "Strength",
    difficulty: "All Levels",
    desc: "One straight sets block, for reviewing how this block type looks in the player.",
    blocks: [
      {
        type: "straight",
        label: "Straight Sets",
        sets: 4,
        reps: 10,
        rest: 60,
        exercise: { name: "Barbell Bench Press" },
      },
    ],
  },
  {
    id: "block-superset",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "Superset",
    focus: "Upper Body",
    difficulty: "All Levels",
    desc: "One superset block, for reviewing how this block type looks in the player.",
    blocks: [
      {
        type: "superset",
        label: "Superset",
        rounds: 4,
        rest: 90,
        exercises: [
          // A descending scheme, so the round-by-round reps are visible.
          { name: "Barbell Bench Press", scheme: [10, 8, 8, 6] },
          { name: "Lat Pulldown", scheme: [10, 10, 10, 10] },
        ],
      },
    ],
  },
  {
    id: "block-interval-circuit",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "Interval Circuit",
    focus: "Full Body",
    difficulty: "All Levels",
    desc: "One interval circuit block, for reviewing how this block type looks in the player.",
    blocks: [
      {
        type: "interval",
        label: "Interval Circuit",
        rounds: 3,
        work: 40,
        rest: 20,
        exercises: [
          { name: "DB Thruster" },
          { name: "DB Walking Lunge" },
          { name: "Alternating DB Curl" },
        ],
      },
    ],
  },
  {
    id: "block-amrap",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "AMRAP",
    focus: "Conditioning",
    difficulty: "All Levels",
    desc: "One amrap block, for reviewing how this block type looks in the player.",
    blocks: [
      {
        type: "amrap",
        label: "AMRAP",
        duration: 480,
        exercises: [
          { name: "DB Thruster", reps: 10 },
          { name: "Lat Pulldown", reps: 12 },
          { name: "Bulgarian Split Squats", reps: 8 },
        ],
      },
    ],
  },
  {
    id: "block-emom",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "EMOM",
    focus: "Conditioning",
    difficulty: "All Levels",
    desc: "One emom block, for reviewing how this block type looks in the player.",
    blocks: [
      {
        type: "emom",
        label: "EMOM",
        duration: 600,
        interval: 60,
        exercises: [
          { name: "DB Thruster", reps: 8 },
          { name: "Alternating DB Curl", reps: 10 },
        ],
      },
    ],
  },
  {
    id: "block-ladder",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "Ladder",
    focus: "Strength",
    difficulty: "All Levels",
    desc: "One ladder block, for reviewing how this block type looks in the player.",
    blocks: [
      {
        type: "ladder",
        label: "Ladder",
        scheme: [12, 10, 8, 6],
        rest: 75,
        exercise: { name: "Sumo Barbell Deadlift" },
      },
    ],
  },
  {
    id: "block-cardio-choice",
    programId: "burn-club",
    folderId: "working-folder",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Demo",
    title: "Cardio Choice",
    focus: "Cardio",
    difficulty: "All Levels",
    desc: "One cardio choice block, for reviewing how this block type looks in the player.",
    blocks: [
      {
        type: "cardio-choice",
        label: "Cardio Choice",
        duration: 600,
      },
    ],
  },
  {
    id: "full-body-burn",
    programId: "burn-club",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "New",
    title: "Full Body Burn",
    focus: "Full Body",
    difficulty: "Intermediate",
    desc: "A high-energy circuit hitting every major muscle group — timed stations into a superset finisher.",
    blocks: [
      {
        type: "interval",
        label: "Station Circuit",
        rounds: 2,
        work: 40,
        rest: 20,
        exercises: [
          { name: "Jump Squats" },
          { name: "Push-Ups" },
          { name: "Mountain Climbers" },
          { name: "Plank Hold" },
          { name: "Burpees" },
        ],
      },
      {
        type: "superset",
        label: "Finisher Superset",
        rounds: 3,
        rest: 30,
        exercises: [
          { name: "Kettlebell Swings", reps: 15 },
          { name: "Walking Lunges", reps: 12 },
        ],
      },
    ],
  },
  {
    id: "core-crusher",
    programId: "burn-club",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Core",
    title: "Core Crusher",
    focus: "Core & Abs",
    difficulty: "All Levels",
    desc: "Short, sharp, and focused entirely on your core — straight sets into a rep ladder.",
    blocks: [
      {
        type: "straight",
        label: "Straight Sets",
        exercise: { name: "Weighted Sit-Ups" },
        sets: 3,
        reps: 15,
        rest: 30,
      },
      {
        type: "ladder",
        label: "Rep Ladder",
        exercise: { name: "Russian Twists" },
        scheme: [10, 8, 6, 4, 2, 4, 6, 8, 10],
        rest: 15,
      },
    ],
  },
  {
    id: "sweat-sculpt",
    programId: "burn-club",
    availableFrom: SEED_THIS_WEEK,
    category: "circuit",
    tag: "Cardio",
    title: "Sweat & Sculpt",
    focus: "Cardio + Strength",
    difficulty: "Advanced",
    desc: "The week's toughest session — a 12-minute AMRAP into a 10-minute EMOM to finish you off.",
    blocks: [
      {
        type: "amrap",
        label: "12-Minute AMRAP",
        duration: 720,
        exercises: [
          { name: "Kettlebell Swings", reps: 15 },
          { name: "Box Jumps", reps: 10 },
          { name: "Push Press", reps: 12 },
        ],
      },
      {
        type: "emom",
        label: "10-Minute EMOM",
        duration: 600,
        interval: 60,
        exercises: [
          { name: "Burpees", reps: 8 },
          { name: "Goblet Squats", reps: 12 },
        ],
      },
    ],
  },
  {
    id: "power-hour",
    programId: "burn-club",
    availableFrom: SEED_NEXT_WEEK,
    category: "circuit",
    isBenchmark: true,
    benchmarkId: "benchmark-a",
    tag: "New",
    title: "Power Hour",
    focus: "Full Body",
    difficulty: "Advanced",
    desc: "Next week's headline circuit — already dated, goes live on its own when the week turns.",
    blocks: [
      {
        type: "interval",
        label: "Power Stations",
        rounds: 3,
        work: 30,
        rest: 15,
        exercises: [
          { name: "Squat Jumps" },
          { name: "Renegade Rows" },
          { name: "Battle Ropes" },
        ],
      },
    ],
  },
  {
    id: "foundations-intro",
    // Was "foundations-drafts", a folder deleted along with the old Strength
    // Foundations program — which left this workout pointing at nothing and
    // invisible everywhere except Library search (caught 2026-08-15 once the
    // Library started counting folders against workouts). Parked in the
    // general Working Folder, which is what that staging area is for.
    folderId: "working-folder",
    category: "circuit",
    tag: "Draft",
    title: "Foundations: Week 1",
    focus: "Full Body",
    difficulty: "Beginner",
    desc: "Early draft — straight sets to build baseline strength.",
    blocks: [
      {
        type: "straight",
        label: "Straight Sets",
        exercise: { name: "Goblet Squats" },
        sets: 3,
        reps: 10,
        rest: 45,
      },
    ],
  },
  {
    id: "stretch-mobility",
    programId: "burn-club",
    always: true,
    category: "stretch",
    tag: "Recovery",
    title: "Full Body Stretch & Mobility",
    focus: "Full Body",
    difficulty: "All Levels",
    desc: "A slow, guided stretch flow to help members recover between circuit days — one of two stretching sessions offered each month.",
    blocks: [
      {
        type: "interval",
        label: "Stretch Flow",
        timed: true,
        rounds: 1,
        work: 60,
        rest: 15,
        exercises: [
          { name: "Standing Hamstring Stretch" },
          { name: "Hip Flexor Stretch" },
          { name: "Child's Pose" },
          { name: "Cat-Cow Stretch" },
          { name: "Shoulder & Chest Opener" },
        ],
      },
    ],
  },
  {
    id: "ab-burn-10",
    programId: "burn-club",
    always: true,
    category: "core-burn",
    tag: "Core",
    title: "10-Minute Ab Burn",
    focus: "Core & Abs",
    difficulty: "All Levels",
    desc: "A quick, focused core finisher — one of two ab/core burns offered each month.",
    blocks: [
      {
        type: "amrap",
        label: "10-Minute Ab Burn",
        duration: 600,
        exercises: [
          { name: "Bicycle Crunches", reps: 20 },
          { name: "Leg Raises", reps: 15 },
          { name: "Plank Hold", reps: 30 },
          { name: "Russian Twists", reps: 20 },
        ],
      },
    ],
  },
  // Last week's content, kept only by its date. Under the old folder model
  // these would have been manually moved into "Previous Week" and then
  // deleted a week later to make room; now they age out of the member app on
  // their own and stay in the Library permanently. Mirrors the member app's
  // two previous-week circuits so both sides tell the same story.
  {
    id: "lower-body-blast",
    programId: "burn-club",
    availableFrom: SEED_LAST_WEEK,
    category: "circuit",
    tag: "Legs",
    title: "Lower Body Blast",
    focus: "Lower Body",
    difficulty: "Intermediate",
    desc: "Last week's leg day — straight sets into a rep ladder.",
    blocks: [
      {
        type: "straight",
        label: "Straight Sets",
        exercise: { name: "Jump Squats" },
        sets: 3,
        reps: 15,
        rest: 30,
      },
    ],
  },
  {
    id: "cardio-kickstart",
    programId: "burn-club",
    availableFrom: SEED_LAST_WEEK,
    category: "circuit",
    tag: "Cardio",
    title: "Cardio Kickstart",
    focus: "Cardio",
    difficulty: "All Levels",
    desc: "Last week's cardio finisher — a 20-minute AMRAP to get the heart rate up.",
    blocks: [
      {
        type: "amrap",
        label: "20-Minute AMRAP",
        duration: 1200,
        exercises: [
          { name: "Burpees", reps: 10 },
          { name: "Mountain Climbers", reps: 20 },
          { name: "Jump Squats", reps: 15 },
        ],
      },
    ],
  },
  // Fit & Functional's content — 48 fully unique workouts (6 per week × 8
  // weeks, no repeats), one folder per week. Named on Chris's convention:
  // "Week N [Focus]" — same 6 focus areas every week (the naming doesn't
  // change), but the exercise selection and volume vary week to week so the
  // actual workouts are genuinely different, not just relabeled duplicates.
  ...buildFitFunctionalCircuits(),
  ...buildThirtyMinuteBurnCircuits(),
];

// ---------------- Structured Program Schedules ----------------
// Day-by-day template for structured programs (scheduleType: "structured").
// Day 1 is relative to each individual member's own start date, not a fixed
// calendar date — see SCHEDULE_TEMPLATES usage in the member app for how a
// day-offset becomes a real date. `type` is deliberately generalized now
// ("workout" | "rest") so check-ins and progress-photo reminders can be
// added as new types later without restructuring — v1 only builds workouts.
function buildFitFunctionalSchedule() {
  const focusOrder = FF_FOCUS_AREAS.map((a) => a.key).concat("circuit");
  const days = [];
  let day = 1;
  for (let week = 1; week <= 8; week++) {
    focusOrder.forEach((key) => {
      days.push({ day, type: "workout", workoutId: `ff-w${week}-${key}` });
      day++;
    });
    days.push({ day, type: "rest" });
    day++;
  }
  return days;
}

const SCHEDULE_TEMPLATES = {
  "fit-functional": buildFitFunctionalSchedule(),
  "thirty-minute-burn": buildThirtyMinuteBurnSchedule(),
};

// Fields split into two groups, kept explicit here for clarity even though it's
// enforced in the admin UI (see the Members editor's two labeled sections):
//   Visible to member: name, email, program, memberSince, badge
//   Staff only: status (active/inactive), notes
// challengePoints: auto-calculated baseline for the currently running challenge
// (in the real member app this comes from logged completions — the admin side
// has no completion log of its own, so it's seeded here like `streak`).
// pointAdjustment: staff-entered manual nudge on top of that, e.g. for
// in-person activity the app never sees. See CHALLENGES below.
// habits: the member's own 3 Daily Habits picks — view-only in admin (staff
// don't set these, members do, on their own Profile); seeded here since admin
// has no live connection to the member app's real localStorage-backed picks.
// ---------------- Benchmarks ----------------
// Live on the program now — see PROGRAMS above, and benchmarksForProgram() in
// app.js. There used to be a standalone list here as well as a copy in
// APP_SETTINGS, which meant renaming a benchmark in Settings changed it for
// members but not in the workout builder's dropdown. One owner now.

// Emptied 2026-10-13 (Chris: "now is the time when we start getting rid of the
// invented, demo information"). Priya K., Marcus T., Jamie R., Chris V. and
// Alicia B. were fiction with active streaks and founding-member badges, and
// with Kelly about to be in here too, fiction that looks like a client list is
// a decision waiting to be made on it.
//
// This array is no longer a seed — loadRealMembers() fills it from the
// `members` table, mapped into this same shape so the groups roster, challenge
// teams, the member modal and memberById all keep working untouched. It starts
// empty so that an admin with no connection shows nothing rather than someone
// invented.
//
// Jordan is not lost: his profile is being recreated as a real account
// ("Jordan Tester"), because his wearable figures are what the watch visuals
// are built against — see supabase/17-jordan-tester.sql.
const MEMBERS = [];

// ---------------- Challenges ----------------
// Point-based, threshold challenges (not first-past-the-post): any member who
// reaches thresholdPoints qualifies for the reward. programId is either a
// specific program's id or "all" for every program at once.
// Teams are a property of the challenge, not of the member (2026-08-24,
// Chris). The point isn't team identity — it's that a fresh draw each month
// keeps introducing members to people they haven't trained alongside. So
// there's no team field on a profile: a team exists while its challenge does,
// and next month everyone is redrawn.
//
// `teams` is absent until the coach draws them, so a challenge can exist
// without being a team challenge at all.
const CHALLENGES = [
  {
    id: "summer-sweat-2026",
    name: "Summer Sweat Challenge",
    programId: "burn-club",
    // Bracketing today, same bump the member app's copy already had (see
    // CHALLENGES in ../data.js). Admin's copy still said 2026-07, so admin
    // read the challenge as "ended" while the member app read it as running —
    // the two apps disagreed about whether teams were live at all.
    startDate: "2026-09-01",
    endDate: "2026-09-30",
    pointsPerWorkout: 5,
    thresholdPoints: 200,
    reward: "Entered to win free Burn Club merch",
    // "individual" or "teams" (2026-08-26). Teams used to be something you
    // could bolt onto any challenge from the detail page; now it's what kind
    // of challenge this is, chosen when it's created.
    format: "teams",
    // The team competition is named separately from the individual challenge
    // (2026-08-27, Chris). Both run off the same points; the member app shows
    // them as two cards, so two names is what stops the second card reading
    // as a repeat of the first.
    teamChallengeName: "August Showdown",
    teamCount: 4,
    teams: [
      { id: "t-red", name: "Red", defaultName: "Red", color: "#E0685E", memberIds: [] },
      { id: "t-blue", name: "Blue", defaultName: "Blue", color: "#788CE3", memberIds: [] },
      { id: "t-green", name: "Green", defaultName: "Green", color: "#13673F", memberIds: [] },
      { id: "t-gold", name: "Gold", defaultName: "Gold", color: "#E6B400", memberIds: [] },
    ],
  },
];

// Colour comes from the palette by position and is stored on the team, not
// derived from its name (2026-08-24) — names are Chris's to edit, so keying
// colour off them would have a rename silently change a team's colour.
const TEAM_PALETTE = ["#E0685E", "#788CE3", "#13673F", "#E6B400", "#A78BFA", "#F0A6CA", "#37FF8B", "#5C7A99"];
// Kept as the fallback if the setting is ever emptied — a team with no name
// at all would render a blank input nobody could tell apart from its
// neighbours.
const DEFAULT_TEAM_NAMES = ["Red", "Blue", "Green", "Gold", "Purple", "Pink", "Mint", "Slate"];
const MAX_TEAMS = TEAM_PALETTE.length;

// ---------------- Messaging ----------------
// Messages sent here (or in the member/staff apps) are bridged live via
// localStorage, same-origin/same-browser only — see broadcastMessage() in
// app.js and the matching LIVE_CIRCUITS_KEY bridge for workouts.

// ---------------- Groups (2026-08-17) ----------------
// Two kinds, one shape once read through groupMembers():
//
//   Program groups are derived, never stored — one per program, membership is
//   every member on it. Deliberately variant-agnostic: Home, Gym and Combo
//   members of the same program are one group, per Chris. A member's access
//   level is an attribute of them, not a separate audience.
//
//   Custom groups are hand-picked. They store their member ids outright, so
//   membership only changes when someone changes it.
//
// The per-program group chats that already existed are these same program
// groups — the Groups section is where they surface, rather than a second,
// competing idea of "the Burn Club group".
const CUSTOM_GROUPS = [
  {
    id: "custom-founding-members",
    name: "Founding Members",
    description: "The original crew — first to sign up, first to hear about anything new.",
    memberIds: [],
  },
  {
    id: "custom-form-check",
    name: "Form Check Volunteers",
    description: "Members who agreed to send video for technique feedback.",
    memberIds: [],
  },
];

// A DM per member, one chat per program group, and one per custom group so a
// custom group is messageable the moment it exists.
const CONVERSATIONS = [
  ...MEMBERS.map((m) => ({ id: "dm-" + m.id, type: "dm", memberId: m.id })),
  ...PROGRAMS.map((p) => ({ id: "group-" + p.id, type: "group", programId: p.id, name: p.name + " Group Chat" })),
  ...CUSTOM_GROUPS.map((g) => ({ id: "group-" + g.id, type: "group", groupId: g.id, name: g.name + " Group Chat" })),
];

// Emptied with MEMBERS on 2026-10-13: every one of these was from a member
// who no longer exists. Messaging reads the `messages` table now
// (16-messages.sql); loadServerMessages() fills this array, and it starts
// empty so a signed-out admin shows no conversation rather than an invented
// one.
const MESSAGES = [];

const LIVE_MESSAGES_KEY = "burnClubLiveMessages";
try {
  JSON.parse(localStorage.getItem(LIVE_MESSAGES_KEY) || "[]").forEach((m) => {
    const idx = MESSAGES.findIndex((x) => x.id === m.id);
    if (idx === -1) MESSAGES.push(m);
    else MESSAGES[idx] = m;
  });
} catch (e) {}

const COMMUNITY_POSTS = [
  { id: "p1", member: "Jamie R.", program: "burn-club", content: "Completed Core Crusher 🔥", time: "12m ago", likes: 8, flagged: false, featured: false },
  { id: "p2", member: "Priya K.", program: "burn-club", content: "Hit a 10-day streak! Feeling unstoppable.", time: "1h ago", likes: 22, flagged: false, featured: true },
  { id: "p3", member: "Marcus T.", program: "burn-club", content: "Completed Full Body Burn — that superset finisher destroyed me.", time: "3h ago", likes: 14, flagged: false, featured: false },
  { id: "p4", member: "Anonymous User", program: "burn-club", content: "Check out this link for free supplements [spam link]", time: "5h ago", likes: 0, flagged: true, featured: false },
  { id: "p5", member: "Alicia B.", program: "burn-club", content: "Anyone else find the EMOM way harder than the AMRAP?", time: "6h ago", likes: 5, flagged: false, featured: false },
];

// ---------------- Activity Feed ----------------
// Recent workout completions across all members, for the Dashboard's
// "Recent Activity" panel. Static seeded list — same convention as
// COMMUNITY_POSTS above (hardcoded relative time, not computed) — not a
// live feed of real member-app events, same no-cross-app-sync limitation
// as everything else. Real member names are pulled from MEMBERS so
// clicking a row into that member's profile is provable end-to-end.
// Ordered newest-first — latestActivityFor() takes the first match per member,
// so the order is load-bearing, not cosmetic.
//
// `daysAgo` is the source of truth and `date` is derived from it at load, so
// the feed stays anchored to today rather than drifting into the past as the
// demo ages. In the real system these are timestamps on a completion record.
const ACTIVITY_FEED_SEED = [
  // Emptied 2026-10-13 with MEMBERS: every entry was a workout by someone who
  // no longer exists. The real source is a completion record, which admin does
  // not read yet — so the dashboard and the group activity counts show nothing
  // until it does, which is honest. Reading `completions` here is the next
  // slice of admin to move onto the backend, after the inbox.
];

const ACTIVITY_FEED = ACTIVITY_FEED_SEED.map((a) => {
  const d = new Date();
  d.setDate(d.getDate() - a.daysAgo);
  return { ...a, date: dateKey(d) };
});


const ANALYTICS = {
  totalMembers: 214,
  activeThisWeekPct: 68,
  avgCompletionPct: 74,
  avgStreak: 5.2,
  topCircuits: [
    { title: "Full Body Burn", completions: 189 },
    { title: "Core Crusher", completions: 162 },
    { title: "Sweat & Sculpt", completions: 141 },
  ],
};

// ---------------- Member activity (2026-08-17) ----------------
// Powers the dashboard's per-day activity chart: how many distinct members
// completed a workout or a cardio session on each day of a given week.
//
// Real records rather than pre-computed totals, so the chart's actual logic —
// count distinct members per day, filtered by program — is the same code that
// will run against a real completions table. What's synthetic is only the
// source: the prototype has no cross-app completion log (members' history
// lives in their own browser), so a plausible population is generated here
// from each program's memberCount.
//
// Deterministic: seeded off memberId + date, so reloading doesn't reshuffle
// the chart. Generated relative to today, so the demo never goes stale.

const ACTIVITY_WEEKS_BACK = 10;

// Cheap string hash → a stable number in [0, 1). Not random, just evenly
// spread and repeatable, which is all the seed data needs.
function activityHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

// Rough real-world shape: strong start to the week, tailing off into the
// weekend. Index is getDay() — 0 = Sunday.
const ACTIVITY_DAY_WEIGHTS = [0.22, 0.55, 0.48, 0.50, 0.44, 0.30, 0.24];

// Not everyone on the roster trains in a given week — a third of any real
// membership is dormant at any time. Without this the chart reported ~100%
// weekly participation, which is both implausible and useless as a signal.
const ACTIVITY_DORMANT_SHARE = 0.32;

function buildMemberActivity() {
  const records = [];
  const start = parseDateKey(shiftWeeks(currentWeekStartKey(), -ACTIVITY_WEEKS_BACK));
  const days = (ACTIVITY_WEEKS_BACK + 1) * 7;

  PROGRAMS.forEach((program) => {
    const population = program.memberCount || 0;
    for (let i = 0; i < population; i++) {
      const memberId = `${program.id}-m${i + 1}`;
      // Per-member consistency: the same people are regulars week to week,
      // rather than turnout being reshuffled at random every day.
      const engagement = activityHash(memberId);
      if (engagement < ACTIVITY_DORMANT_SHARE) continue;
      const commitment = 0.35 + engagement * 0.75;
      for (let d = 0; d < days; d++) {
        const day = new Date(start);
        day.setDate(start.getDate() + d);
        const key = dateKey(day);
        const chance = ACTIVITY_DAY_WEIGHTS[day.getDay()] * commitment;
        if (activityHash(memberId + key) >= chance) continue;
        records.push({
          memberId,
          programId: program.id,
          date: key,
          type: activityHash(key + memberId) < 0.25 ? "cardio" : "workout",
        });
      }
    }
  });

  return records;
}

const MEMBER_ACTIVITY = buildMemberActivity();

// ---------------- Derived workout figures (moved here 2026-12-23) ----------
// Moved out of admin/app.js, unchanged. They live here because this file is
// what supabase/dump-content.js loads under jsc, so the seed generator can
// compute a workout's duration and focus with the SAME code admin uses rather
// than a reimplementation that would drift the first time either changed.
// deriveWorkoutFocus needs EXERCISE_LIBRARY, which is in this file already.
// Rough estimated duration for a block, in seconds — used for the auto-calculated
// circuit length shown to admins while building (not a precise simulation).
// How long one un-timed set of one exercise takes, in seconds. 45 since
// 2026-10-26, from Chris: "we have found that is closer to what the average
// person takes, especially with all of the natural breaks we take." It was 30,
// which assumed the set and nothing around it — picking the weight up, finding
// position, the pause before starting.
//
// Only blocks with no clock of their own use it. An interval reads its real
// work and rest, and an AMRAP, EMOM, cardio choice or rest block IS a
// duration, so none of them are affected.
const SECONDS_PER_SET = 45;

function estimateBlockSeconds(block) {
  switch (block.type) {
    case "interval":
      return block.rounds * block.exercises.length * (block.work + block.rest);
    case "superset":
      return block.rounds * (block.exercises.length * SECONDS_PER_SET + block.rest);
    case "straight":
      return block.sets * SECONDS_PER_SET + (block.sets - 1) * block.rest;
    case "ladder":
      // Still 20: a ladder's steps get shorter as it climbs, so its per-step
      // figure was never the same number as a straight set's and is not what
      // Chris changed. Flagged rather than moved in sympathy.
      return block.scheme.length * 20 + (block.scheme.length - 1) * block.rest;
    case "cardio-choice":
    case "amrap":
    case "emom":
    case "rest":
      return block.duration;
    default:
      return 0;
  }
}

// Blocks whose seconds come from a real clock rather than the 45s-per-set
// average. An AMRAP, EMOM, cardio choice or rest block IS a duration, and an
// interval is computed from its own work and rest - nothing about either is
// estimated.
const CLOCKED_BLOCK_TYPES = ["interval", "amrap", "emom", "cardio-choice", "rest"];

function estimateCircuitMinutes(blocks) {
  const list = blocks || [];
  const total = list.reduce((sum, b) => sum + estimateBlockSeconds(b), 0);
  // Rounding to the nearest 5 is how the figure says "this is an estimate",
  // which is honest for a workout built from sets and wrong for one built from
  // clocks. The Gauntlet is a 12-minute AMRAP - 720 seconds, exact - and it
  // reported "10 min" (found 2026-12-23). It went unnoticed for as long as
  // workouts came from the bundled data.js carrying an authored meta string;
  // the database drives that subtitle now, so the derived number is what a
  // member actually reads.
  const exact = list.length > 0 && list.every((b) => CLOCKED_BLOCK_TYPES.includes(b.type));
  const minutes = exact ? Math.round(total / 60) : Math.round(total / 60 / 5) * 5;
  // The 5-minute floor is unchanged: a 2-minute workout still presents as 5.
  return Math.max(5, minutes);
}

// Push a workout across the localStorage bridge to the member app.
//
// This used to only send workouts sitting in a `live: true` folder — and,
// because it was called from saveCircuit() alone and never from the bulk
// Copy/Move that staff actually publish with, the real publish action never
// reached members at all. Dated availability removes the question: a rolling
// workout is sent with its date attached and the member app decides for
// itself, each time it loads, whether that date makes it this week's, last
// week's, or neither. Nothing needs to be re-pushed when the week turns.
// What a workout actually trains, worked out from the exercises in it
// (2026-10-08, Chris). Focus and Difficulty are hidden fields in the builder —
// hidden in August on the reasoning that "focus is carried by the workout's
// name" — but they were still being SAVED, as defaults nobody chose: focus
// fell back to "Full Body" and difficulty was hardcoded "Intermediate" in the
// HTML. So "W1 Shoulders and Abs" reached members labelled Full Body,
// Intermediate, and drew the full-body icon, since circuitIconKey reads the
// middle of that same string.
//
// Derived beats typed here: it cannot go stale against the exercises, it costs
// Chris nothing per workout, and it makes the body-part tags on the library
// earn their keep. Difficulty is dropped from display rather than derived —
// there is nothing in a workout to derive it from, and "Intermediate" on
// everything told a member nothing. Both values are still stored, so this is
// reversible and nothing authored is lost.
function deriveWorkoutFocus(blocks) {
  const counts = new Map();
  (blocks || []).forEach((b) => {
    const names = [b.exercise && b.exercise.name, ...(b.exercises || []).map((e) => e.name)];
    names.filter(Boolean).forEach((name) => {
      const ex = EXERCISE_LIBRARY.find((x) => x.name === name);
      if (!ex) return;
      (ex.bodyParts || []).forEach((part) => {
        // "New" is the worklist tag for exercises whose tags I guessed, not a
        // body part — a workout should never report its focus as "New".
        if (part === "New") return;
        counts.set(part, (counts.get(part) || 0) + 1);
      });
    });
  });
  if (!counts.size) return "Full Body";
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  // An umbrella tag that leads outright says more than two specifics under it.
  if (["Full Body", "Upper Body", "Lower Body"].includes(ranked[0][0])) return ranked[0][0];
  // Two at most: three reads as a list rather than a focus, and the card has
  // one line for it.
  return ranked.slice(0, 2).map(([part]) => part).join(" & ");
}

// ---------------- Authored workout subtitles ------------------------------
// The subtitle under a workout title. Derived from the blocks when there is
// nothing here, authored when there is - and authored WINS, because deriving
// throws away things the blocks cannot tell you. Measured 2026-12-23 across
// the 19 workouts that can actually publish, every one of which changed:
//
//   the-gauntlet            "12 min \u00b7 Full Body \u00b7 Benchmark"
//                           deriving drops the Benchmark label entirely.
//   block-superset          "Block demo \u00b7 Upper Body"
//                           these exist to show a member what a block format
//                           IS; deriving relabels them as ordinary workouts.
//   block-interval-circuit  "Block demo \u00b7 Full Body" derives as "Lower
//                           Body", which is simply wrong - deriveWorkoutFocus
//                           counts body-part tags and cannot read intent.
//
// Carried over from the member app's data.js, where they were authored by
// hand. Keyed by id rather than added as a field on each circuit because the
// 196 circuit literals are formatted too many different ways to edit safely,
// and one table is easier to review than 115 scattered insertions. When admin
// grows a real subtitle field, this becomes its seed data.
const AUTHORED_META = {
  "ab-burn-10": "10 min \u00b7 Core & Abs \u00b7 All Levels",
  "block-amrap": "Block demo \u00b7 Conditioning",
  "block-cardio-choice": "Block demo \u00b7 Cardio",
  "block-emom": "Block demo \u00b7 Conditioning",
  "block-interval-circuit": "Block demo \u00b7 Full Body",
  "block-ladder": "Block demo \u00b7 Strength",
  "block-static-hold": "Block demo \u00b7 Strength",
  "block-straight-sets": "Block demo \u00b7 Strength",
  "block-superset": "Block demo \u00b7 Upper Body",
  "cardio-kickstart": "20 min \u00b7 Cardio \u00b7 All Levels",
  "chris-test-2026-12-18": "Upper body \u00b7 4 blocks",
  "chris-test-2026-12-19": "Lower body \u00b7 4 blocks",
  "core-crusher": "20 min \u00b7 Core & Abs \u00b7 All Levels",
  "ff-w1-back-biceps-gym": "26 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w1-back-biceps-home": "26 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w1-chest-tris-gym": "26 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w1-chest-tris-home": "26 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w1-circuit-gym": "26 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w1-circuit-home": "26 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w1-hamstrings-glutes-gym": "26 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w1-hamstrings-glutes-home": "26 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w1-quads-glutes-gym": "26 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w1-quads-glutes-home": "26 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w1-shoulders-abs-gym": "26 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w1-shoulders-abs-home": "26 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w2-back-biceps-gym": "26 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w2-back-biceps-home": "26 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w2-chest-tris-gym": "26 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w2-chest-tris-home": "26 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w2-circuit-gym": "26 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w2-circuit-home": "26 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w2-hamstrings-glutes-gym": "26 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w2-hamstrings-glutes-home": "26 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w2-quads-glutes-gym": "26 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w2-quads-glutes-home": "26 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w2-shoulders-abs-gym": "26 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w2-shoulders-abs-home": "26 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w3-back-biceps-gym": "28 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w3-back-biceps-home": "28 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w3-chest-tris-gym": "28 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w3-chest-tris-home": "28 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w3-circuit-gym": "28 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w3-circuit-home": "28 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w3-hamstrings-glutes-gym": "28 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w3-hamstrings-glutes-home": "28 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w3-quads-glutes-gym": "28 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w3-quads-glutes-home": "28 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w3-shoulders-abs-gym": "28 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w3-shoulders-abs-home": "28 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w4-back-biceps-gym": "28 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w4-back-biceps-home": "28 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w4-chest-tris-gym": "28 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w4-chest-tris-home": "28 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w4-circuit-gym": "28 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w4-circuit-home": "28 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w4-hamstrings-glutes-gym": "28 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w4-hamstrings-glutes-home": "28 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w4-quads-glutes-gym": "28 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w4-quads-glutes-home": "28 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w4-shoulders-abs-gym": "28 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w4-shoulders-abs-home": "28 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w5-back-biceps-gym": "30 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w5-back-biceps-home": "30 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w5-chest-tris-gym": "30 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w5-chest-tris-home": "30 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w5-circuit-gym": "30 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w5-circuit-home": "30 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w5-hamstrings-glutes-gym": "30 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w5-hamstrings-glutes-home": "30 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w5-quads-glutes-gym": "30 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w5-quads-glutes-home": "30 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w5-shoulders-abs-gym": "30 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w5-shoulders-abs-home": "30 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w6-back-biceps-gym": "30 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w6-back-biceps-home": "30 min \u00b7 Back and Biceps \u00b7 Intermediate",
  "ff-w6-chest-tris-gym": "30 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w6-chest-tris-home": "30 min \u00b7 Chest and Tris \u00b7 Intermediate",
  "ff-w6-circuit-gym": "30 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w6-circuit-home": "30 min \u00b7 Full Body \u00b7 Intermediate",
  "ff-w6-hamstrings-glutes-gym": "30 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w6-hamstrings-glutes-home": "30 min \u00b7 Hamstring and Glutes \u00b7 Intermediate",
  "ff-w6-quads-glutes-gym": "30 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w6-quads-glutes-home": "30 min \u00b7 Quads and Glutes \u00b7 Intermediate",
  "ff-w6-shoulders-abs-gym": "30 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w6-shoulders-abs-home": "30 min \u00b7 Shoulders and Abs \u00b7 Intermediate",
  "ff-w7-back-biceps-gym": "32 min \u00b7 Back and Biceps \u00b7 Advanced",
  "ff-w7-back-biceps-home": "32 min \u00b7 Back and Biceps \u00b7 Advanced",
  "ff-w7-chest-tris-gym": "32 min \u00b7 Chest and Tris \u00b7 Advanced",
  "ff-w7-chest-tris-home": "32 min \u00b7 Chest and Tris \u00b7 Advanced",
  "ff-w7-circuit-gym": "32 min \u00b7 Full Body \u00b7 Advanced",
  "ff-w7-circuit-home": "32 min \u00b7 Full Body \u00b7 Advanced",
  "ff-w7-hamstrings-glutes-gym": "32 min \u00b7 Hamstring and Glutes \u00b7 Advanced",
  "ff-w7-hamstrings-glutes-home": "32 min \u00b7 Hamstring and Glutes \u00b7 Advanced",
  "ff-w7-quads-glutes-gym": "32 min \u00b7 Quads and Glutes \u00b7 Advanced",
  "ff-w7-quads-glutes-home": "32 min \u00b7 Quads and Glutes \u00b7 Advanced",
  "ff-w7-shoulders-abs-gym": "32 min \u00b7 Shoulders and Abs \u00b7 Advanced",
  "ff-w7-shoulders-abs-home": "32 min \u00b7 Shoulders and Abs \u00b7 Advanced",
  "ff-w8-back-biceps-gym": "32 min \u00b7 Back and Biceps \u00b7 Advanced",
  "ff-w8-back-biceps-home": "32 min \u00b7 Back and Biceps \u00b7 Advanced",
  "ff-w8-chest-tris-gym": "32 min \u00b7 Chest and Tris \u00b7 Advanced",
  "ff-w8-chest-tris-home": "32 min \u00b7 Chest and Tris \u00b7 Advanced",
  "ff-w8-circuit-gym": "32 min \u00b7 Full Body \u00b7 Advanced",
  "ff-w8-circuit-home": "32 min \u00b7 Full Body \u00b7 Advanced",
  "ff-w8-hamstrings-glutes-gym": "32 min \u00b7 Hamstring and Glutes \u00b7 Advanced",
  "ff-w8-hamstrings-glutes-home": "32 min \u00b7 Hamstring and Glutes \u00b7 Advanced",
  "ff-w8-quads-glutes-gym": "32 min \u00b7 Quads and Glutes \u00b7 Advanced",
  "ff-w8-quads-glutes-home": "32 min \u00b7 Quads and Glutes \u00b7 Advanced",
  "ff-w8-shoulders-abs-gym": "32 min \u00b7 Shoulders and Abs \u00b7 Advanced",
  "ff-w8-shoulders-abs-home": "32 min \u00b7 Shoulders and Abs \u00b7 Advanced",
  "full-body-burn": "30 min \u00b7 Full Body \u00b7 Intermediate",
  "lower-body-blast": "25 min \u00b7 Lower Body \u00b7 Intermediate",
  "power-hour": "30 min \u00b7 Full Body \u00b7 Intermediate",
  "stretch-mobility": "15 min \u00b7 Full Body \u00b7 All Levels",
  "sweat-sculpt": "35 min \u00b7 Cardio + Strength \u00b7 Advanced",
  "the-gauntlet": "12 min \u00b7 Full Body \u00b7 Benchmark",
};

// The one place either app decides what a workout's subtitle says. admin/app.js
// publishes it and supabase/dump-content.js seeds it, so the live bridge and
// the database cannot disagree about the same workout.
function circuitMeta(circuit) {
  const authored = AUTHORED_META[circuit.id];
  if (authored) return authored;
  // Two segments only: circuitIconKey splits on the separator to find the focus.
  return estimateCircuitMinutes(circuit.blocks || []) + " min \u00b7 " + deriveWorkoutFocus(circuit.blocks || []);
}

// ---------------- One workout, as database rows (2026-12-25) ---------------
// The single definition of what a workout looks like in the content tables.
// supabase/dump-content.js seeds through it and admin publishes through it, so
// a workout Kelly saves and the same workout coming out of the seed are the
// same rows by construction rather than by two people keeping two copies in
// step. Same reasoning as circuitMeta above, and the same reason both live in
// this file: it is what the generator loads under jsc.
//
// `key` on a block is workout id + position. The database generates the real
// id, so callers join on (workout_id, position) - which is also the unique
// constraint 01-schema.sql puts on workout_blocks, for exactly this.
function circuitProgramOf(circuit) {
  if (circuit.programId) return circuit.programId;
  const f = FOLDERS.filter((x) => x.id === circuit.folderId)[0];
  return f ? f.program : null;
}

function circuitToRows(circuit) {
  const byName = {};
  EXERCISE_LIBRARY.forEach((e) => { byName[e.name] = e.id; });
  const unresolved = [];
  const pid = circuitProgramOf(circuit);

  const workout = {
    id: circuit.id, program_id: pid || null, folder_id: circuit.folderId || null,
    slot_id: circuit.slotId || null, variant: circuit.variant || null,
    available_from: circuit.availableFrom || null, is_always: !!circuit.always,
    category: circuit.category, tag: circuit.tag || null, title: circuit.title,
    focus: circuit.focus || null, difficulty: circuit.difficulty || null,
    description: circuit.desc || null, is_benchmark: !!circuit.isBenchmark,
    benchmark_id: circuit.benchmarkId || null,
    meta: circuitMeta(circuit),
  };

  const blocks = [], blockExercises = [];
  (circuit.blocks || []).forEach((b, bi) => {
    const key = circuit.id + "#" + (bi + 1);
    blocks.push({ key: key, workout_id: circuit.id, position: bi + 1, type: b.type,
      label: b.label || null, rounds: b.rounds || null, work_sec: b.work || null,
      rest_sec: b.rest || null, duration_sec: b.duration || null,
      interval_sec: b.interval || null, scheme: b.scheme || null,
      hold: b.hold != null ? b.hold : null,
      // == null, not ||: timed:false is the whole point of the column, and
      // falsy-coercing it back to null is exactly the bug it exists to stop.
      timed: b.timed == null ? null : !!b.timed });
    const list = b.exercises || (b.exercise ? [b.exercise] : []);
    list.forEach((e, ei) => {
      const id = byName[e.name];
      if (!id) { unresolved.push(e.name); return; }
      blockExercises.push({ block_key: key, position: ei + 1, exercise_id: id,
        sets: b.sets || null, reps: (e.reps != null ? e.reps : (b.reps != null ? b.reps : null)),
        cue: e.cue != null ? e.cue : null,
        hold: e.hold != null ? e.hold : null,
        drop_set: e.drop == null ? null : !!e.drop,
        scheme: e.scheme || null });
    });
  });

  return { workout: workout, blocks: blocks, blockExercises: blockExercises, unresolved: unresolved };
}
