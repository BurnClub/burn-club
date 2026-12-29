// Burn Club prototype — navigation & workout player logic, no real backend.

// ---------------- Minimalist icons ----------------
// Replacing full-color emoji app-wide, one page at a time, starting with Home
// (Chris's 2026-08-06 request). Single-color line/fill icons that inherit
// `color` from their surrounding CSS — same currentColor approach as the
// bottom nav icons built earlier this session.
const ICON_MSG = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/></svg>`;
const ICON_STEPS = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><ellipse cx="8" cy="15" rx="3" ry="5" transform="rotate(-15 8 15)"/><circle cx="10.8" cy="8.2" r="1.4"/><ellipse cx="16" cy="9" rx="3" ry="5" transform="rotate(15 16 9)"/><circle cx="13.2" cy="15.8" r="1.4"/></svg>`;
const ICON_FLAME = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.2 3-2.6 4.3-2.6 7.8a2.6 2.6 0 0 0 5.2 0c0-.9-.5-1.6-.9-2.4 2 1.3 3.8 4 3.8 6.9a5.5 5.5 0 0 1-11 0C6.5 9 9.5 6.5 12 2z"/></svg>`;
const ICON_HEART = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12,21.35L10.55,20.03C5.4,15.36 2,12.28 2,8.5 2,5.42 4.42,3 7.5,3c1.74,0 3.41,0.81 4.5,2.09C13.09,3.81 14.76,3 16.5,3 19.58,3 22,5.42 22,8.5c0,3.78 -3.4,6.86 -8.55,11.54L12,21.35z"/></svg>`;
const ICON_CLOCK = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>`;
const ICON_LINK = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 15l6-6"/><path d="M13 6l1-1a3 3 0 1 1 4 4l-1 1"/><path d="M11 18l-1 1a3 3 0 1 1-4-4l1-1"/></svg>`;

// ---------------- Home / Circuits / Community / Progress rendering ----------------

// Background pictogram per workout, keyed off category/meta text (Chris's
// 2026-08-06 request — original flat single-color figures, not the stock
// clipart/photo he referenced for inspiration, which is copyrighted).
// Each is a simple rounded-stroke stick figure, viewBox 0 0 100 100, colored
// via CSS `color` (see .circuit-bg-icon) so it inherits the card's accent.
const CIRCUIT_ICONS = {
  core: `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="26" r="9"/><path d="M30 34L46 55"/><path d="M46 55L70 48"/><path d="M70 48L77 72"/><path d="M38 42L58 50"/></svg>`,
  cardio: `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="62" cy="18" r="9"/><path d="M58 26L42 50"/><path d="M42 50L58 64L48 90"/><path d="M42 50L22 56L27 82"/><path d="M50 32L67 22"/><path d="M50 32L32 44"/></svg>`,
  legs: `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="16" r="9"/><path d="M50 25L50 48"/><path d="M50 48L30 58L35 85"/><path d="M50 48L70 58L65 85"/><path d="M50 30L27 36"/><path d="M50 30L73 36"/></svg>`,
  upper: `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="16" r="9"/><path d="M50 25L50 62"/><path d="M50 62L35 90"/><path d="M50 62L65 90"/><path d="M50 30L30 12"/><path d="M50 30L70 12"/><path d="M18 12L42 12"/><path d="M58 12L82 12"/></svg>`,
  fullbody: `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="16" r="9"/><path d="M50 25L50 55"/><path d="M50 30L25 10"/><path d="M50 30L75 10"/><path d="M50 55L25 90"/><path d="M50 55L75 90"/></svg>`,
  stretch: `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="35" cy="20" r="9"/><path d="M37 28L56 55"/><path d="M56 55L50 90"/><path d="M56 55L68 88"/><path d="M42 34L68 14"/><path d="M42 34L30 55"/></svg>`,
};

function circuitIconKey(c) {
  if (c.category === "stretch") return "stretch";
  const mid = ((c.meta || "").split("·")[1] || "").trim();
  if (/core|abs/i.test(mid)) return "core";
  if (/cardio/i.test(mid)) return "cardio";
  if (/lower body|quads|glutes|hamstring/i.test(mid)) return "legs";
  if (/back|biceps|chest|tris|shoulders/i.test(mid)) return "upper";
  if (/full body/i.test(mid)) return "fullbody";
  return "upper";
}

// Stretch & Core workouts are meant to be repeated within the month (Chris,
// 2026-09-16), so they deliberately never get the crossed-off treatment a
// one-off weekly workout gets — striking one through says "finished with
// this", which is the opposite of what the library is for. They carry a
// tally instead: how many times this month, and when it was last done.
//
// Three states rather than two, because the month rolls over. Done this
// month shows the count; done in an earlier month still has to answer "when
// did I last do this", so it drops the count and keeps the date; never done
// keeps the tag chip exactly as before.
function repeatMarkFor(c) {
  const completion = mostRecentCompletion(c.id);
  // Nothing on a workout nobody has done yet (Chris, 2026-10-01: category
  // chips off the cards). The card's own line underneath already says what
  // kind of workout it is.
  if (!completion) return "";
  const times = completionsThisMonth(c.id);
  const date = formatShortDate(completion.date);
  // Nothing this month: the count is the uninteresting half, so it goes and
  // the date carries its own label rather than sitting under a big "0".
  if (!times) return `<div class="circuit-repeat-mark"><span class="circuit-completed-date">Last ${date}</span></div>`;
  // "3× / SEP 12" on its own could be read as three times on Sep 12 — which
  // is a real thing a member could have done — so anything above one says so.
  return `<div class="circuit-repeat-mark"><span class="circuit-repeat-count">${times}×</span><span class="circuit-completed-date">${times > 1 ? "Last " : ""}${date}</span></div>`;
}

function renderCircuitCard(c) {
  const completion = mostRecentCompletion(c.id);
  const repeatable = STRETCH_CORE_CATEGORIES.includes(c.category);
  const done = completion && !repeatable;
  return `
    <button class="circuit-card color-${c.color}${done ? " completed" : ""}" data-open-circuit="${c.id}">
      <span class="circuit-bg-icon">${CIRCUIT_ICONS[circuitIconKey(c)]}</span>
      <div class="circuit-card-top">
        <h3>${esc(c.title)}</h3>
        ${repeatable
          ? repeatMarkFor(c)
          : completion
            ? `<div class="circuit-completed-mark"><span class="circuit-check">✓</span><span class="circuit-completed-date">${formatShortDate(completion.date)}</span></div>`
            : ""}
      </div>
      <p>${c.meta}</p>
    </button>
  `;
}

// A member's community is the people on their own program (2026-08-13) —
// see FEED's own note in data.js.
//
// NOBODY INVENTED (2026-12-19, T-128). The bundled FEED is demo dressing: six
// hardcoded rows of people who do not exist — "Jamie R.", "Priya K.", "Marcus
// T." — with times that never move ("12m ago"). Three of them are tagged
// `burn-club`, which is CHRIS'S OWN programme id, so his account and every
// pre-tester on that programme saw strangers presented as their community.
// A real member sees real activity or nothing. Never strangers.
//
// Chris said on 2026-10-13 "now is the time when we start getting rid of the
// invented, demo information". That was done in admin; the member app went on
// shipping it, which is the demo-data trap this project keeps hitting: the
// card looks full in demo and is wrong signed in.
//
// The old "no programId, so show everything" fallback went with it. It existed
// so the card was "never mysteriously empty", but it could only fire for a
// member with no programme at all, and what it showed them was the invented
// rows — a worse answer than empty.
function feedForCurrentMember() {
  if (!isDemoSession()) return [];
  if (!CURRENT_MEMBER.programId) return FEED;
  return FEED.filter((f) => f.programId === CURRENT_MEMBER.programId);
}

// Home's "Community Buzz" — same FEED data as the Community tab, but as plain
// rows inside one card instead of a card per item (2026-08-04 Home redesign).
function renderHomeBuzzRow(f) {
  return `
    <div class="buzz-row">
      <span class="buzz-dot"></span>
      <div class="buzz-text">
        <p><strong>${esc(f.name)}</strong> ${esc(f.action)}</p>
        <p class="buzz-time">${f.time}</p>
      </div>
    </div>
  `;
}

function renderLeaderRow(l) {
  return `
    <div class="leader-row ${l.me ? "me" : ""}">
      <span class="leader-rank">#${l.rank}</span>
      <span class="leader-name">${esc(l.name)}</span>
      <span class="leader-stat">${l.stat}</span>
    </div>
  `;
}

// Compact, tappable row — same small footprint as the old static "Past
// Weeks" list, but for real workouts (Last Week's Workouts). Title only, no
// meta/completed-date line (2026-08-10, Chris: "necessary info only" — the
// completed dim/strikethrough treatment still applies via the .completed
// class, that's just a style, not extra text).
function renderCompactCircuitRow(c) {
  const completion = mostRecentCompletion(c.id);
  return `
    <button class="circuit-row-compact${completion ? " completed" : ""}" data-open-circuit="${c.id}">
      <span>${esc(c.title)}</span>
    </button>
  `;
}

// Per-member storage (2026-08-13). Completions, habits, habit check-offs,
// the wearable connection and daily stats were all single global keys, so
// switching demo profiles showed Jordan *Chris's* history, streak and stats
// — the programs were separate but the data underneath never was. Everything
// member-owned is now suffixed with the member id, matching the pattern
// the scheduled-items store already used.
function memberKey(base) {
  return `${base}-${CURRENT_MEMBER.id}`;
}

// ---------------- Progress / completion history ----------------

const COMPLETIONS_STORAGE_KEY = "burnclub-completions";
const BENCHMARK_RESULTS_STORAGE_KEY = "burnclub-benchmark-results";
// "previous-week" counts as a regular workout everywhere stats-wise — it's
// the same kind of content, just left live an extra week.
// Two buckets for the "This Week" calendar boxes (2026-08-07 redesign): a
// workout (any circuit-type completion) highlights blue, a stretch/core
// session highlights green, and a day with both gets a diagonal split —
// see .cal-day.cal-both in style.css.
// "cardio-activity" (2026-08-09, walk/run/bike/stairs logged from the
// Workouts tab) counts as a workout here too — same blue calendar highlight.
const WORKOUT_CATEGORIES = ["circuit", "previous-week", "structured", "cardio-activity"];
const STRETCH_CORE_CATEGORIES = ["stretch", "core-burn"];

// "previous-week" and "structured" are ordinary workouts as far as any stat
// is concerned — same content, just published through a different mechanism.
// Centralised because this normalisation has now been missed twice: once for
// previous-week (2026-07-24) and again for structured, which made a
// structured member's completions count as nothing in the Home week stats
// and the Progress donut (2026-08-13). Anything that buckets a completion's
// category for counting should go through here.
function statsBucket(category) {
  return category === "previous-week" || category === "structured" ? "circuit" : category;
}
let COMPLETIONS = [];
let progressRange = "week"; // "week" | "month" | "year"
let currentCompletionEntry = null; // the just-logged completion, for the RPE slider to update
let currentBenchmarkId = null; // set on finish() when the just-completed circuit is a benchmark
// Whether THIS finish has already written its benchmark result. Until
// 2026-12-18 the only thing stopping a second write was the Save button being
// given display:none at the end of saveBenchmarkScore() - a CSS property doing
// the job of a flag. It held, because the handler is synchronous and the
// section is only ever built by finish(), so no second click could reach a
// hidden button. But a benchmark result is a row the member sees in Progress
// and CANNOT delete, which is the same reason finish-once (T-77) was fixed
// despite also being hard to reach by hand. The guard belongs in the function,
// not in the stylesheet.
let benchmarkScoreSaved = false;

// ---------------- Demo seeding, and who must never get it ----------------
// The loaders below invent history when localStorage is empty: 229
// completions going back to 2025, 23 check-ins, 401 days of step counts, six
// benchmark scores, two pinned PRs and a wearable marked as connected. That
// is what makes the demo worth looking at, and it must never reach a real
// member.
//
// A signed-in member with no history HAS no history. Seeding it would tell
// them they had trained 229 times when they had not, and every number
// downstream — streak, personal bests, challenge points, the progress chart —
// would be computed from it and look entirely ordinary.
function isDemoSession() {
  return typeof AUTH_MEMBER === "undefined" || !AUTH_MEMBER;
}

// A seed is WRITTEN, not just returned, so a demo survives a profile switch
// and a reload. It must only be written when somebody actually asked for a
// demo (tester T-106).
//
// isDemoSession() above means "nobody is signed in" - which is also true on
// the sign-in screen, during the boot before auth resolves, and after a
// session expires. So every real member's phone was seeded with a full set of
// invented history under `chris-v`, the first demo profile in data.js, on the
// way in, and nothing ever took it off again. Measured on a cleared store: a
// plain open, no ?demo=1, nobody signed in, wrote SEVEN of them - completions,
// check-ins, benchmark results, daily stats, showcased PRs, a fake wearable
// and the habit defaults. The tester found these on Jordan's device and read
// them as demo leftovers; they are not, they are what the app writes to
// everybody.
//
// isDemoSession() itself is deliberately NOT redefined. It also decides
// whether the nutrition card shows demo numbers and whether app settings are
// fetched from the server, and giving it a new meaning would move those two
// as well. What was wrong here is narrower than what it means: not what a
// signed-out visitor is SHOWN, but what gets written to their phone and left
// there for good.
function persistSeed(key, value) {
  if (!demoEntriesRequested()) return;
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    // A full or blocked store costs the demo its persistence, nothing else.
  }
}

// Demo-profile data already on a device, from before persistSeed() existed or
// from a real demo someone ran here. Swept when a REAL member enters, because
// that is the moment the device stops being a demo phone - sign-out's own
// sweep is keyed to the signed-in member's id, and a demo id is not that id,
// so these were the one thing it could never reach.
//
// Only the demo profile ids from data.js, and never the signed-in member's
// own key. Real ids are UUIDs, so they cannot collide with "chris-v" or
// "jordan-p", but the guard is cheap and the cost of being wrong is somebody's
// training history.
function forgetDemoProfileData() {
  const ids = (typeof MEMBER_PROFILES === "undefined" ? [] : MEMBER_PROFILES)
    .map((p) => p && p.id)
    .filter((id) => id && !(AUTH_MEMBER && id === AUTH_MEMBER.id));
  if (!ids.length) return [];
  const removed = [];
  Object.keys(localStorage).forEach((k) => {
    // Pure defence: a Supabase key is `sb-<ref>-auth-token` and cannot end in
    // a demo id. If one ever did, the session wins - discarding it would sign
    // the member out in the middle of signing them in.
    if (k.startsWith("sb-")) return;
    // endsWith, not indexOf: a substring match would also take a key that
    // merely CONTAINS a demo id, and the suffix is what "belongs to this
    // member" actually means.
    //
    // No separate clause for the scheduled-items key, unlike
    // discardLocalMemberData(), which carries one. The prefix ends in a dash,
    // so `burnclub-scheduled-chris-v` ends in `-chris-v` and the suffix rule
    // above has already caught it - there and here both. The clause is dead
    // in the sibling too; it is left alone rather than tidied, because that
    // function guards real members' data and is not what is being changed.
    const isDemoKey = ids.some((id) => k.endsWith("-" + id));
    if (!isDemoKey) return;
    localStorage.removeItem(k);
    removed.push(k);
  });
  // The health profile is a shared object keyed by member id rather than a
  // suffixed key, the same exception discardLocalMemberData() has to make.
  try {
    const all = JSON.parse(localStorage.getItem(LIVE_HEALTH_PROFILES_KEY) || "{}");
    let touched = false;
    ids.forEach((id) => { if (all[id]) { delete all[id]; touched = true; } });
    if (touched) localStorage.setItem(LIVE_HEALTH_PROFILES_KEY, JSON.stringify(all));
  } catch (e) {}
  return removed;
}

function loadCompletions() {
  const stored = localStorage.getItem(memberKey(COMPLETIONS_STORAGE_KEY));
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // fall through and reseed
    }
  }
  if (!isDemoSession()) return [];
  const seeded = buildSeedCompletionsForMember(CURRENT_MEMBER);
  persistSeed(memberKey(COMPLETIONS_STORAGE_KEY), JSON.stringify(seeded));
  return seeded;
}

// TWO TABS ON ONE ACCOUNT USED TO ERASE EACH OTHER'S WORKOUTS (tester,
// 2026-12-07; mechanism traced 12-08, fixed 12-09).
//
// COMPLETIONS is snapshotted from localStorage at page load, and this function
// wrote the WHOLE array back. So a save did not add a row, it replaced the
// list with one tab's idea of the list. Driven with two real tabs on the same
// profile:
//
//   tab A  logCompletion(core-crusher)      stored 246 -> 247, row present
//   tab B  logCompletion(lower-body-blast)  stored 247 -> 247, ITS row present,
//                                           tab A's core-crusher row GONE
//
// For a signed-in member the server usually saved them: `completions` is a
// merging store in sync.js, not in REPLACE_STORES, and queueSync() drains
// immediately, so tab A's row was already upserted and came back on the next
// pull. It was NOT recoverable when the push had not landed - offline, failed
// or held - and never in demo mode, where queueSync() returns early on
// !SB || !AUTH_MEMBER and nothing is pushed at all.
//
// So the write is now read-modify-write: re-read what is on disk, lay this
// tab's rows over it by id, and keep the rest. The merged list becomes this
// tab's list too, which is what stops the next save undoing the merge.
//
// `removedIds` is how a DELETE still works. Merging is additive by nature, so
// without it the one path that drops a completion - removeScheduledItem(),
// taking out the completion a scheduled cardio created - would have the row
// handed straight back by the stored copy. Tombstones were the other option
// and are what SESSION_NOTE_DELETES does; a parameter is enough here because
// there is exactly one caller and it knows the id it just removed.
// Which completions THIS PAGE LOAD has written: the two that create one, and
// the RPE slider that edits one. Per tab, in memory, never persisted.
//
// Narrower trigger than check-ins but the same bug (measured 2026-12-15). The
// only edit to an existing completion is the RPE slider on the finish screen,
// so it takes a second tab opened between finishing a workout and dragging
// that slider - after which tab B logging anything at all put the default 5
// back over the member's 9, and synced it.
//
// The delete path deliberately records nothing. A save that removes one row
// must not hand this tab authority over every other row it happens to be
// holding; that is the bug, not the fix.
const COMPLETIONS_TOUCHED = new Set();

function saveCompletions(removedIds) {
  COMPLETIONS = mergeWithStoredRows(
    memberKey(COMPLETIONS_STORAGE_KEY), COMPLETIONS, (c) => c && c.id,
    removedIds, COMPLETIONS_TOUCHED);
  localStorage.setItem(memberKey(COMPLETIONS_STORAGE_KEY), JSON.stringify(COMPLETIONS));
  queueSync("completions");
}

// A MAP on disk, with `mine` laid over it key by key. Same bug as the row
// merge below, different shape: SESSION_NOTES is an object keyed by the
// completion entry's id, so a whole-object write loses a note the other tab
// made on a different entry (measured 2026-12-09, two tabs).
//
// `removedKeys` is what stops the merge handing a deleted note straight back
// off the disk. Session notes already carry that list - SESSION_NOTE_DELETES,
// which exists so a removal reaches the server (tester T-20) - so unlike
// completions this needed no new bookkeeping.
function mergeWithStoredMap(key, mine, removedKeys, touchedKeys) {
  let stored = {};
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) stored = parsed;
  } catch (e) {
    // Unreadable disk copy: this tab's map is the only one left.
    return mine || {};
  }
  const gone = new Set(removedKeys || []);
  const out = {};
  Object.keys(stored).forEach((k) => { if (!gone.has(k)) out[k] = stored[k]; });
  // ONLY WHAT THIS TAB WROTE gets laid over the disk (tester T-111).
  //
  // The first version laid over the whole of `mine`, and a tab cannot tell a
  // note it WROTE from one it merely LOADED at boot. So a tab opened before
  // the member deleted a note still held that note, and its next save - of
  // some unrelated note - put the deleted one back, onto the server, where a
  // coach can read something the member removed. T-20 again, through the fix
  // for a different bug.
  //
  // `touchedKeys` is the keys setSessionNote() has written in this page's
  // lifetime. Absent, nothing is laid over, which is the safe direction: the
  // disk wins and this tab's edits are what would be lost, not somebody's
  // deletion.
  // No `gone` check in this loop, deliberately: a removed note is deleted out
  // of the map by setSessionNote(), so it is never among these keys at all.
  // Mutation testing proved it dead - made to throw if it ever fired, it did
  // not across 74 checks. The `gone` filter that IS load-bearing is on the
  // stored keys above, which is where a note another tab deleted comes from.
  const touched = touchedKeys ? new Set(touchedKeys) : null;
  Object.keys(mine || {}).forEach((k) => {
    if (touched && !touched.has(k)) return;
    out[k] = mine[k];
  });
  return out;
}

// NESTED: HABIT_CHECKS is { date: { habitId: boolean } }, so this has to merge
// a level deeper than the others. Merging whole dates would still lose a habit
// ticked in the other tab ON THE SAME DAY, which is the likeliest case of all
// - two tabs open on the same morning.
//
// Per-habit "mine wins" is safe here because unchecking stores an explicit
// false rather than deleting the key (toggleHabit), so an unchecked habit is
// distinguishable from one the other tab has never touched. If that ever
// changes to a delete, this merge starts resurrecting unchecked habits.
// The touch key for a nested store. JSON rather than `date + "|" + habitId`
// on purpose: a delimiter in a composite key is how the weight-slot format
// became load-bearing, and a habit id is app-defined today but need not stay
// that way. This one never leaves memory, so there is no round trip to get
// wrong - but there is still no reason to invent an ambiguity.
function checkTouchKey(dateStr, habitId) {
  return JSON.stringify([dateStr, habitId]);
}

function mergeWithStoredChecks(key, mine, touchedKeys) {
  let stored = {};
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) stored = parsed;
  } catch (e) {
    return mine || {};
  }
  const out = {};
  Object.keys(stored).forEach((d) => {
    const day = stored[d];
    out[d] = day && typeof day === "object" ? { ...day } : day;
  });
  // ONLY THE TICKS THIS TAB MADE are laid over the disk (2026-12-10, the same
  // hole as tester T-111 one store along).
  //
  // Laying over the whole of `mine` reverted the other tab's tick: this tab
  // loaded `false` for a habit, the other tab ticked it true, and this tab's
  // next save - of some OTHER habit on the same day - wrote its stale false
  // back. Measured. Two tabs on one morning is exactly the case the nesting
  // was written for, so it was the likeliest of the three.
  const touched = touchedKeys ? new Set(touchedKeys) : null;
  Object.keys(mine || {}).forEach((d) => {
    const mineDay = mine[d];
    if (!mineDay || typeof mineDay !== "object") {
      // A day that is not a map cannot have been ticked habit by habit, so
      // with touches in play the disk keeps it.
      if (!touched) out[d] = mineDay;
      return;
    }
    Object.keys(mineDay).forEach((h) => {
      if (touched && !touched.has(checkTouchKey(d, h))) return;
      if (!out[d] || typeof out[d] !== "object") out[d] = {};
      out[d][h] = mineDay[h];
    });
  });
  return out;
}

// An id list, unioned with what is on disk. Only used for the session-note
// tombstones.
//
// `settledIds` is not optional in practice, and leaving it out is the bug I
// wrote first: a UNION CANNOT EXPRESS "CLEARED". sync.js empties this list
// once the server has accepted the deletes, and a plain union read the stale
// disk copy straight back - six checks in session-note-removal.test.js went
// red, which is the T-20 removal failing all over again. Whoever settled the
// ids has to name them, exactly as the one local delete names its completion.
function mergeStoredIdList(key, mine, settledIds) {
  let stored = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(parsed)) stored = parsed;
  } catch (e) {
    return mine || [];
  }
  const settled = new Set(settledIds || []);
  const out = (mine || []).filter((id) => !settled.has(id));
  stored.forEach((id) => {
    if (settled.has(id)) return;
    if (out.indexOf(id) === -1) out.push(id);
  });
  return out;
}

// Rows on disk, with `mine` laid over them by id. Stored order is kept and
// rows only this tab has are appended, so a list both tabs have been adding to
// stays in the order it was written.
//
// A row with no usable id cannot be matched, so it is kept rather than
// guessed at: a duplicate is a cosmetic problem, a dropped workout is not.
//
// `touchedIds` is the same rule the session-note and habit-check merges use:
// a tab cannot tell a row it WROTE from one it merely LOADED at boot, and
// laying the second kind over the disk reverts whatever another tab did to it.
// Measured on check-ins (2026-12-15): tab A corrects yesterday, tab B - which
// never opened that day - logs today, and tab A's correction is replaced by
// tab B's boot copy. It then SYNCS, so the revert reaches every device.
//
// Optional on purpose. Callers that pass nothing keep the old
// whole-list-wins behaviour, so this is per-store rather than a change to
// every row store at once.
//
// Scoped to the CONFLICT case only - a row in both lists. A row that exists
// only in `mine` is still appended, touched or not: deciding that an untouched
// row missing from disk must have been deleted elsewhere is the "a union
// cannot express cleared" problem, and guessing it here would drop real work.
function mergeWithStoredRows(key, mine, idOf, removedIds, touchedIds) {
  let stored = [];
  // Whether the disk copy was actually READ, as against defaulted to empty.
  // The "another tab deleted this" rule below turns on the difference: you can
  // only conclude a row was removed if you can see what the other tab left.
  // Without this, a missing key or a stored value that is not an array makes
  // every row in memory look deleted, and the whole list is thrown away - far
  // worse than the bug being fixed. Caught by the existing checks, not by me.
  let storedUsable = false;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) { stored = parsed; storedUsable = true; }
    }
  } catch (e) {
    // Unreadable disk copy: this tab's list is the only one left, so use it.
    return mine;
  }
  const gone = new Set(removedIds || []);
  // An EMPTY set still gates: a save that recorded no touches should lay
  // nothing over the disk. Only an absent argument means "no gating".
  const touched = touchedIds ? new Set(touchedIds) : null;
  const out = [];
  const taken = new Set();
  const byId = new Map();
  (mine || []).forEach((row) => {
    const id = idOf(row);
    if (id !== undefined && id !== null && id !== "") byId.set(id, row);
  });
  stored.forEach((row) => {
    const id = idOf(row);
    if (id !== undefined && id !== null && id !== "" && gone.has(id)) return;
    if (byId.has(id)) {
      // Taken either way, so the pass below does not append a second copy.
      // Belt and braces, and PROVEN REDUNDANT: marking only the "mine wins"
      // branch changes no test, because the second pass also checks `out` by
      // id. Kept because relying on that check to notice is less obvious than
      // saying the row is dealt with, and the cost is one Set insert.
      taken.add(id);
      out.push(touched && !touched.has(id) ? row : byId.get(id));
      return;
    }
    out.push(row);
  });
  (mine || []).forEach((row) => {
    const id = idOf(row);
    const hasId = id !== undefined && id !== null && id !== "";
    if (hasId && (taken.has(id) || gone.has(id))) return;
    if (hasId && out.some((r) => idOf(r) === id)) return;
    // Absent from disk AND never written by this tab, so another tab removed
    // it while this one was open (tester T-120). Without this the row comes
    // back on this device and the next push puts it back on the SERVER too:
    // the member deletes something, and it reappears.
    //
    // This is the exact mirror of the rule above. Up there, a row in both
    // places is taken from memory only if this tab wrote it. The same question
    // has to be asked when the row is in memory and NOT on disk, because the
    // two cases are indistinguishable without the touched set - a row this tab
    // just created and a row another tab just deleted both look like "in
    // memory, not on disk". That ambiguity is why the bug existed, and
    // resolving it is what the touched set was for.
    //
    // Safe for all three callers because each records the value its own idOf
    // returns: completions and benchmark results by id, check-ins by date.
    // Checked before writing this - every writer that CREATES a row records it
    // before saving, so no row this tab made can be dropped here.
    //
    // A row with no id is appended as before: it cannot be matched, so it
    // cannot be touched, and gating it would throw it away.
    if (hasId && storedUsable && touched && !touched.has(id)) return;
    out.push(row);
  });
  return out;
}

// Benchmark scores persist per member exactly like completions (2026-08-17).
// They didn't until now — a retest score updated the Progress tab and then
// vanished on reload, which defeats the point of a benchmark: the comparison
// against your own first attempt only means anything if it accumulates.
function loadBenchmarkResults() {
  const stored = localStorage.getItem(memberKey(BENCHMARK_RESULTS_STORAGE_KEY));
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // fall through and reseed
    }
  }
  if (!isDemoSession()) return [];
  const seeded = buildSeedBenchmarkResults();
  persistSeed(memberKey(BENCHMARK_RESULTS_STORAGE_KEY), JSON.stringify(seeded));
  return seeded;
}

// The fourth and last row store to take the touched rule, and the only one
// where it fixes NOTHING TODAY. Both writers push a new row with a fresh id and
// nothing anywhere mutates an existing result - checked, there is no
// assignment to a result's fields, no splice and no delete - so a row held in
// memory is always byte-identical to its copy on disk, and laying one over the
// other changes nothing. There is no revert to reproduce and no behavioural
// test that could tell this on from off.
//
// Applied anyway, for the reason the completions fix gave: the trap is that
// the FIRST edit path somebody adds to a benchmark result opens the hole
// silently, in a store that then looks exactly like the three that were fixed.
// Cheaper to close now than to find later. Said plainly here rather than
// written up as a fix, because it is not one.
const BENCHMARK_RESULTS_TOUCHED = new Set();

function saveBenchmarkResults() {
  // Nothing removes a benchmark result locally - checked, there is no filter,
  // splice or delete anywhere - so the merge needs no removal list.
  BENCHMARK_RESULTS = mergeWithStoredRows(
    memberKey(BENCHMARK_RESULTS_STORAGE_KEY), BENCHMARK_RESULTS, (r) => r && r.id,
    null, BENCHMARK_RESULTS_TOUCHED);
  localStorage.setItem(memberKey(BENCHMARK_RESULTS_STORAGE_KEY), JSON.stringify(BENCHMARK_RESULTS));
  queueSync("benchmarkResults");
}

// Most recent completion of this specific workout, for the "✓ Completed"
// grey-out treatment on the Home/Workouts cards.
function mostRecentCompletion(workoutId) {
  return COMPLETIONS.filter((c) => c.workoutId === workoutId).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
}

// Times this workout was completed in the current calendar month, for the
// Stretch & Core tally (2026-09-16). Scoped to the month because that's the
// unit Chris thinks in for the library — an all-time count on an `always:
// true` workout only ever grows, which stops meaning anything. Compares on
// the "YYYY-MM" prefix of the stored date key rather than parsing, matching
// how the rest of the file treats these strings.
function completionsThisMonth(workoutId) {
  const prefix = dateKey(new Date()).slice(0, 7);
  return COMPLETIONS.filter((c) => c.workoutId === workoutId && String(c.date).startsWith(prefix)).length;
}

// "YYYY-MM-DD" -> "Jul 22". Built from local date parts (not `new Date(string)`,
// which parses as UTC and can roll the date back a day in the evening).
// ---------------- Toast ----------------
// One at a time: a second message replaces the first rather than queueing, so
// a rapid sequence can't leave the member reading something already stale.
let toastTimer = null;
function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("visible"), 2600);
}

// Everything a coach types — exercise names, workout titles, custom habit
// labels — reaches the screen through innerHTML template strings, unescaped
// (2026-08-23). Two real consequences, both found by probing rather than by
// anything visibly going wrong:
//   * a double quote ends the attribute it sits in. `Farmer's Carry 20" Box`
//     silently broke the weight field's data-ex-name, so weight logged
//     against that exercise went nowhere and the member's history just never
//     filled in.
//   * angle brackets render as markup. `Squat <b>Heavy</b>` came out bold.
// Escaping at the interpolation site rather than on the data keeps what's
// stored true to what was typed.
function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Six testers got their password right and the app still would not open, and
// the two rows that carried a detail both read `key.split is not a function`
// (tester T-15, builds around v54). The only thing that produces that wording
// is a date-splitter handed something that is not a string — a number, a Date,
// an object. One bad date in one member's stored history stopped their whole
// app loading, every time, with no way back.
//
// Nobody has found where the bad value came from: not the server (every date
// column is `date`-typed, so PostgREST can only return a string), not any
// write path still in the code. Which means it is in somebody's stored data,
// put there by a build that no longer exists, and it is still there.
//
// So the rule here is now: a date this app cannot read is a date it SHOWS
// badly, never a date that stops it opening. dateKeyFrom() takes anything and
// returns "YYYY-MM-DD" or null; every splitter below goes through it, and junk
// now behaves exactly the way a malformed date STRING already behaved — a
// blank label, an Invalid Date, a NaN — rather than throwing.
function dateKeyFrom(value) {
  if (typeof value === "string") {
    // 1-or-2 digit month and day, because "2026-10-5" parsed perfectly well
    // before this function existed and silently became NaN after it — which
    // on Home reads as "Week NaN · Day NaN" and "Nothing scheduled today",
    // with the member fully inside the app and no error anywhere (tester
    // T-48). Hardening must not narrow what the app already accepted.
    // Also catches a full ISO timestamp, whose leading date is what we want.
    const m = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)/);
    if (!m) return null;
    return m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0");
  }
  if (value instanceof Date) return isNaN(value.getTime()) ? null : dateKey(value);
  if (typeof value === "number" && Number.isFinite(value)) {
    const d = new Date(value);
    const y = isNaN(d.getTime()) ? 0 : d.getFullYear();
    // Epoch MILLISECONDS, and only for a year this app could possibly mean.
    // 12345 is a number, not a date: reading it as 1969 would turn a loud
    // crash into a quiet wrong answer, which is the worse of the two.
    return (y >= 2000 && y <= 2100) ? dateKey(d) : null;
  }
  return null;
}

// Said once per session, loudly enough to be found and quietly enough not to
// flood. The first trial had six of these and only two carried any detail at
// all; next time we should know the value and where it was being shown.
let BAD_DATE_REPORTED = false;
function reportBadDate(where, value) {
  const described = value === null ? "null"
    : value === undefined ? "undefined"
    : `${typeof value}: ${String(value).slice(0, 60)}`;
  console.warn("[date] " + where + " was handed something it cannot read —", described);
  if (BAD_DATE_REPORTED) return;
  BAD_DATE_REPORTED = true;
  try { logAuthEvent("bad_date", where + " <- " + described); } catch (e) {}
}

function formatShortDate(key) {
  const k = dateKeyFrom(key);
  // Reported even when it was recovered. Every call site in this app passes a
  // "YYYY-MM-DD" string; anything else arriving means something upstream is
  // wrong, and rendering it correctly is not a reason to stay quiet about it.
  if (!k || typeof key !== "string") reportBadDate("formatShortDate", key);
  if (!k) return "";
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ---------------- Weight used (2026-08-18) ----------------
// Weight entry existed only on Straight Sets / Rep Ladders, and even there it
// was written onto the row and thrown away at the end of the workout. Now it's
// recorded on the completion and kept per exercise, so the next session can
// show what you last lifted.

const WEIGHTS_STORAGE_KEY = "burnclub-last-weights";

function loadLastWeights() {
  try {
    return JSON.parse(localStorage.getItem(memberKey(WEIGHTS_STORAGE_KEY)) || "{}");
  } catch (e) {
    return {};
  }
}

// ---------------- Personal bests (2026-08-19) ----------------
// Derived, never stored. Every completion has carried its own `weights` map
// since weight tracking landed, so the lifting history already exists on the
// completion record — LAST_WEIGHTS only ever cached the most recent value for
// prefilling the input, it was never the history. Nothing here needs a new
// store or a migration; it reads what's already kept.
//
// Weight only, not weight x reps: the app records what was lifted, not how
// many times, so "best" here means heaviest ever used. A true 1RM would need
// reps captured per set.

function weightHistoryFor(name) {
  return COMPLETIONS
    .filter((c) => c.weights && c.weights[name])
    .map((c) => ({ weight: Number(c.weights[name]), date: c.date }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

// The heaviest lift for one exercise, plus what it beat — a best with nothing
// to compare against is just a number.
function personalBestFor(name) {
  const history = weightHistoryFor(name);
  if (!history.length) return null;
  let best = history[0];
  let previous = null;
  history.forEach((entry) => {
    if (entry.weight > best.weight) {
      previous = best;
      best = entry;
    }
  });
  return { name, best: best.weight, date: best.date, previous: previous ? previous.weight : null, sessions: history.length };
}

// ---- Showcasing (2026-09-04) -----------------------------------------------
// Progress used to list a personal best for every exercise the member had ever
// logged a weight against. Chris: "this program isn't necessarily about
// breaking PRs... that shouldn't be the goal of each workout" — a wall of
// numbers argues the opposite. So the member picks which lifts appear there,
// prompted at the moment one actually happens.
//
// What's stored is the exercise *name*, not the number. A showcased lift shows
// its current best, so it can't go stale and sit there claiming 220 while the
// member has since done 235. The choice is which lifts they care about, not
// which single result to frame.
const SHOWCASED_PRS_KEY = "burnclub-showcased-prs";
// Workouts a member kept for themselves (2026-11-04). Stored as {id, title}
// rather than bare ids: the title is what lets a saved workout stay readable
// if the content it points at is renamed or retired, the same reason
// showcasedPRs carries an exercise name.
const SAVED_WORKOUTS_KEY = "burnclub-saved-workouts";

// A real member starts with an empty Progress section and fills it as they go.
// The demo seeds two so the card isn't blank on first look — same
// seeded-on-first-load pattern as COMPLETIONS above.
const SHOWCASED_PRS_SEED = ["Barbell Back Squat", "Barbell Deadlift"];

function loadShowcasedPRs() {
  const stored = localStorage.getItem(memberKey(SHOWCASED_PRS_KEY));
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      // fall through and reseed
    }
  }
  if (!isDemoSession()) return [];
  persistSeed(memberKey(SHOWCASED_PRS_KEY), JSON.stringify(SHOWCASED_PRS_SEED));
  return [...SHOWCASED_PRS_SEED];
}

let SHOWCASED_PRS = [];

function saveShowcasedPRs() {
  localStorage.setItem(memberKey(SHOWCASED_PRS_KEY), JSON.stringify(SHOWCASED_PRS));
  queueSync("showcasedPRs");
}

function isShowcased(name) {
  return SHOWCASED_PRS.includes(name);
}

function toggleShowcased(name) {
  if (isShowcased(name)) SHOWCASED_PRS = SHOWCASED_PRS.filter((n) => n !== name);
  else SHOWCASED_PRS.push(name);
  saveShowcasedPRs();
}

// What Progress actually lists.
function showcasedPersonalBests() {
  return personalBests().filter((pr) => isShowcased(pr.name));
}

// Ordered by how recently the best was set, so a lift moving this month sits
// above one that peaked in March. This is every exercise with a logged weight —
// the picker's list. Progress uses showcasedPersonalBests() above.
function personalBests() {
  const names = new Set();
  COMPLETIONS.forEach((c) => {
    if (c.weights) Object.keys(c.weights).forEach((n) => names.add(n));
  });
  return [...names]
    .map(personalBestFor)
    .filter(Boolean)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

// Called before the completion is written, so "previous best" doesn't include
// the session being logged. Returns only genuine improvements.
function newPersonalBests(weights) {
  if (!weights) return [];
  return Object.entries(weights).reduce((out, [name, weight]) => {
    const current = personalBestFor(name);
    const w = Number(weight);
    if (!current) {
      // A first-ever entry isn't a PR to celebrate — there's nothing beaten.
      return out;
    }
    if (w > current.best) out.push({ name, weight: w, previous: current.best });
    return out;
  }, []);
}

let prListExpanded = false;

// Renders into whatever element carries id="pr-list" — deliberately not tied
// to the Progress tab, since its placement there is provisional (2026-08-19,
// Chris: wants it elsewhere, hasn't decided where). Moving the section is a
// markup change only.
function renderPersonalBests() {
  const host = document.getElementById("pr-list");
  if (!host) return;
  const eligible = personalBests();
  const all = showcasedPersonalBests();
  // Two different empty states, because they mean different things: nothing
  // logged yet, versus logged plenty and chosen not to pin any of it.
  if (!all.length) {
    host.innerHTML = eligible.length
      ? `<p class="checkin-empty">Nothing pinned here yet. When you beat a lift you'll be asked if you want it on this page — or pick some now.</p>`
      : `<p class="checkin-empty">Log a weight during a workout and your bests can show up here.</p>`;
    if (eligible.length) appendPRChooseButton(host, eligible);
    return;
  }
  const shown = prListExpanded ? all : all.slice(0, 3);
  const hidden = all.length - shown.length;

  host.innerHTML = shown.map((pr) => `
    <div class="pr-row">
      <div class="pr-row-left">
        <span class="pr-exercise">${esc(pr.name)}</span>
        <span class="pr-meta">${formatShortDate(pr.date)} · ${pr.sessions} session${pr.sessions === 1 ? "" : "s"} logged</span>
      </div>
      <div class="pr-row-right">
        <span class="pr-weight">${pr.best}<span class="pr-unit">lbs</span></span>
        ${pr.previous ? `<span class="pr-delta">+${pr.best - pr.previous} on previous</span>` : ""}
      </div>
    </div>
  `).join("");

  if (hidden > 0 || prListExpanded) {
    host.insertAdjacentHTML("beforeend", `
      <button class="checkin-more-btn" id="pr-more-btn">
        ${prListExpanded ? "Show less" : `Show ${hidden} more`}
        <span class="checkin-caret">${prListExpanded ? "\u25B4" : "\u25BE"}</span>
      </button>
    `);
    host.querySelector("#pr-more-btn").addEventListener("click", () => {
      prListExpanded = !prListExpanded;
      renderPersonalBests();
    });
  }
  appendPRChooseButton(host, eligible);
}

// Without this the completion screen would be the only way in, and a member who
// tapped past it would have lost that lift for good — and would have no way to
// take one down again either.
function appendPRChooseButton(host, eligible) {
  if (!eligible.length) return;
  host.insertAdjacentHTML("beforeend", `
    <button class="checkin-more-btn" id="pr-choose-btn">Choose what shows here</button>
  `);
  host.querySelector("#pr-choose-btn").addEventListener("click", openPRPicker);
}

function renderPRPicker() {
  const eligible = personalBests();
  document.getElementById("pr-picker-body").innerHTML = `
    <p class="pr-picker-note">Pick the lifts worth keeping an eye on. The rest still count — they just aren't on the page.</p>
    ${eligible.map((pr) => `
      <button class="notif-row pr-picker-row ${isShowcased(pr.name) ? "checked" : ""}" data-showcase-name="${esc(pr.name)}" type="button">
        <span class="notif-checkbox">${isShowcased(pr.name) ? "✓" : ""}</span>
        <span class="notif-label">${esc(pr.name)}<span class="pr-picker-best">${pr.best} lbs</span></span>
      </button>
    `).join("")}
  `;
  document.querySelectorAll("[data-showcase-name]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleShowcased(btn.dataset.showcaseName);
      renderPRPicker();
      renderPersonalBests();
    });
  });
}

function openPRPicker() {
  renderPRPicker();
  showOverlay("pr-picker-overlay");
}

function closePRPicker() {
  document.getElementById("pr-picker-overlay").classList.remove("visible");
}

// The moment worth catching: shown on the completion screen when a weight just
// beat the previous best, rather than leaving it to be discovered in Progress.
// Saved against the completion entry's id, so the note follows the session
// rather than the day — two workouts in a day get their own notes.
function saveSessionNoteFromForm() {
  const input = document.getElementById("session-note-input");
  if (!input || !currentCompletionEntry) return;
  setSessionNote(currentCompletionEntry.id, input.value);
}

function resetSessionNoteField() {
  const input = document.getElementById("session-note-input");
  if (input) input.value = "";
}

function renderPRBanner(prs) {
  const el = document.getElementById("pr-banner");
  if (!el) return;
  if (!prs || !prs.length) {
    el.style.display = "none";
    return;
  }
  el.style.display = "block";
  el.innerHTML = `
    <p class="pr-banner-title">${prs.length === 1 ? "New personal best" : `${prs.length} new personal bests`}</p>
    ${prs.map((p) => `
      <div class="pr-banner-row">
        <p class="pr-banner-line"><strong>${esc(p.name)}</strong> ${p.weight} lbs <span>&middot; beat ${p.previous}</span></p>
        <button class="pr-showcase-btn ${isShowcased(p.name) ? "on" : ""}" data-showcase-name="${esc(p.name)}" type="button">
          ${isShowcased(p.name) ? "✓ On your Progress page" : "Add to Progress"}
        </button>
      </div>
    `).join("")}
    <p class="pr-banner-foot">Only what you add here shows up in Progress. Everything you lift still counts either way.</p>
  `;
  // Rebound on every render because the buttons are replaced above.
  el.querySelectorAll("[data-showcase-name]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleShowcased(btn.dataset.showcaseName);
      renderPRBanner(prs);
      renderPersonalBests();
    });
  });
}

// ---------------- Daily Check-Ins (2026-08-19) ----------------
// Private by default: this never syncs anywhere on its own. The member can
// share a single entry into their coach thread by hand — see shareCheckin().
// Per-member key like everything else member-owned.

const CHECKIN_STORAGE_KEY = "burnclub-checkins";
const CHECKIN_DISMISS_KEY = "burnclub-checkin-dismissed";
let CHECKINS = [];
// Which days THIS PAGE LOAD has written. Per tab, in memory, never persisted
// and never synced — persisting it would defeat the point, since the whole
// question is what this tab did since it booted. The date is the identity of a
// check-in, so the date is what goes in here.
const CHECKINS_TOUCHED = new Set();

function loadCheckins() {
  const stored = localStorage.getItem(memberKey(CHECKIN_STORAGE_KEY));
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // fall through and reseed
    }
  }
  if (!isDemoSession()) return [];
  const seeded = buildSeedCheckins();
  persistSeed(memberKey(CHECKIN_STORAGE_KEY), JSON.stringify(seeded));
  return seeded;
}

function saveCheckins() {
  // Keyed on the date: one row per day, and a second check-in on the same day
  // edits that row rather than adding one. Nothing removes a check-in locally.
  //
  // Only the days this tab actually wrote lay over the disk. Without that, a
  // tab that has had the page open since this morning reverts any correction
  // another tab made to an earlier day, simply by logging today.
  CHECKINS = mergeWithStoredRows(
    memberKey(CHECKIN_STORAGE_KEY), CHECKINS, (c) => c && c.date,
    null, CHECKINS_TOUCHED);
  localStorage.setItem(memberKey(CHECKIN_STORAGE_KEY), JSON.stringify(CHECKINS));
  queueSync("checkins");
}

function checkinFor(dateStr) {
  return CHECKINS.find((c) => c.date === dateStr) || null;
}

function todaysCheckin() {
  return checkinFor(dateKey(new Date()));
}

// One entry per day — checking in twice edits the day rather than stacking a
// second row, so the trend has exactly one point per date.
function saveCheckin({ mental, physical, sleepHours, sleepQuality, note }) {
  const date = dateKey(new Date());
  const existing = checkinFor(date);
  const fields = { mental, physical, sleepHours, sleepQuality, note };
  if (existing) {
    Object.assign(existing, fields);
  } else {
    CHECKINS.push({ date, ...fields, sharedAt: null });
  }
  CHECKINS.sort((a, b) => (a.date < b.date ? -1 : 1));
  // BEFORE the save, or the merge inside it runs without knowing this day was
  // written and drops the member's own entry back to the disk copy.
  CHECKINS_TOUCHED.add(date);
  saveCheckins();
}

// Members can switch the daily prompt off entirely (2026-08-30, Chris).
// Distinct from dismissing: dismissing is for today, this is until they say
// otherwise. Per-member, defaulting to on.
//
// "Off" means the two things that come at the member unprompted — the daily
// modal and the post-workout nudge. The Home shortcut icon and their existing
// history both stay: turning the prompt off should stop the asking, not
// delete the feature or lock them out of logging a day they do want to.
// ---------------- Notebook (2026-09-06) ----------------
// One place for everything the member wrote: the daily check-in, the note they
// left after a session, their pinned bests, and free-form notes. What the app
// worked out for itself — charts, streaks, wearable figures — stays on
// Progress. That split is the whole organising rule; if a thing is computed it
// doesn't belong in here.
//
// Opens from the topbar icon that used to open the check-in directly. The
// check-in now lives on the Today page, so that's still the way in.
const NOTEBOOK_NOTES_KEY = "burnclub-notebook-notes";
const SESSION_NOTES_KEY = "burnclub-session-notes";

const NOTEBOOK_TABS = [
  { id: "today", label: "Today" },
  { id: "log", label: "Log" },
  { id: "prs", label: "PRs" },
  { id: "notes", label: "Notes" },
];
let notebookTab = "today";
// Which past months are open in the Log. Not persisted on purpose — the recent
// week is what you come back to.
let notebookOpenMonths = new Set();

// Free-form notes, split by whether they're meant for the coach — that's a
// different kind of note, because it has a destination.
function loadNotebookNotes() {
  try {
    const stored = JSON.parse(localStorage.getItem(memberKey(NOTEBOOK_NOTES_KEY)) || "null");
    if (stored && Array.isArray(stored.coach) && Array.isArray(stored.other)) return stored;
  } catch (e) {}
  return { coach: [], other: [] };
}
let NOTEBOOK_NOTES = { coach: [], other: [] };

// Deliver a "For my coach" note. Fire-and-forget on purpose: the member has
// already seen it land in their notebook, and a failed POST must not make it
// look like the note was lost. Queued locally and retried if the send fails,
// so a note written on the Tube still arrives.
const PENDING_COACH_NOTES_KEY = "burnclub-pending-coach-notes";

function loadPendingCoachNotes() {
  try { return JSON.parse(localStorage.getItem(memberKey(PENDING_COACH_NOTES_KEY)) || "[]"); }
  catch (e) { return []; }
}

function savePendingCoachNotes(list) {
  localStorage.setItem(memberKey(PENDING_COACH_NOTES_KEY), JSON.stringify(list));
}

function sendCoachNote(body) {
  const note = { clientId: `cn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, body };
  const pending = loadPendingCoachNotes();
  pending.push(note);
  savePendingCoachNotes(pending);
  flushCoachNotes();
}

// Each note carries its own client_id and the table is unique on it, so a
// retry after a timeout that actually succeeded cannot post it twice.
async function flushCoachNotes() {
  if (typeof pushCoachNote !== "function") return;
  const pending = loadPendingCoachNotes();
  if (!pending.length) return;
  const left = [];
  for (const note of pending) {
    const ok = await pushCoachNote(note.clientId, note.body);
    if (!ok) left.push(note);
  }
  savePendingCoachNotes(left);
}
function saveNotebookNotes() {
  localStorage.setItem(memberKey(NOTEBOOK_NOTES_KEY), JSON.stringify(NOTEBOOK_NOTES));
  queueSync("notebookNotes");
}

// A note attached to one workout, keyed by the completion entry's id.
function loadSessionNotes() {
  try {
    return JSON.parse(localStorage.getItem(memberKey(SESSION_NOTES_KEY)) || "{}") || {};
  } catch (e) { return {}; }
}
let SESSION_NOTES = {};
function saveSessionNotes() {
  SESSION_NOTES = mergeWithStoredMap(
    memberKey(SESSION_NOTES_KEY), SESSION_NOTES, SESSION_NOTE_DELETES,
    SESSION_NOTES_TOUCHED);
  localStorage.setItem(memberKey(SESSION_NOTES_KEY), JSON.stringify(SESSION_NOTES));
  queueSync("sessionNotes");
}
function sessionNoteFor(entryId) {
  return (SESSION_NOTES[entryId] || "").trim();
}

// Which notes the member has REMOVED and the server has not been told about
// yet (tester T-20).
//
// Clearing the box is how a note is deleted — the app says so. It went from
// the phone, and the push then uploaded the notes that remained, an upsert.
// Nothing ever told the server to remove the row. So the note was still
// there for a coach to read, and the next pull put it back on the phone.
// The member deleted it twice and it came back twice.
//
// A list of what was removed, rather than the delete-everything-then-insert
// the notebook uses: that clears every row the member has in the table first,
// and a device that has never completed a pull would wipe notes it has never
// seen. This can only ever remove ids this device was told to remove.
const SESSION_NOTE_DELETES_KEY = "burnclub-session-note-deletes";
let SESSION_NOTE_DELETES = [];
// Which notes THIS PAGE has written or removed, so the merge lays over only
// those and never a stale copy of somebody else's (tester T-111). Per page
// load and never persisted: a tab that is gone has written nothing.
const SESSION_NOTES_TOUCHED = new Set();
function loadSessionNoteDeletes() {
  try {
    const v = JSON.parse(localStorage.getItem(memberKey(SESSION_NOTE_DELETES_KEY)) || "[]");
    return Array.isArray(v) ? v : [];
  } catch (e) { return []; }
}
function saveSessionNoteDeletes(settledIds) {
  SESSION_NOTE_DELETES = mergeStoredIdList(
    memberKey(SESSION_NOTE_DELETES_KEY), SESSION_NOTE_DELETES, settledIds);
  localStorage.setItem(memberKey(SESSION_NOTE_DELETES_KEY), JSON.stringify(SESSION_NOTE_DELETES));
}

// COMPLETIONS THE MEMBER HAS DELETED (tester T-112).
//
// `completions` is an upsert-only store: sync.js had no way at all to remove
// one from the server. So deleting a ticked-off cardio session took the
// workout out of the member's log, and the next pull handed it straight back -
// points, minutes and all, with no card left on the calendar to explain where
// it came from. Deleting it again did the same thing again.
//
// The local half was fixed in v142 (saveCompletions names the id so the merge
// cannot read it back off the disk). This is the half that was missing: a
// tombstone the push can act on, exactly as session notes have had since T-20.
const COMPLETION_DELETES_KEY = "burnclub-completion-deletes";
let COMPLETION_DELETES = [];
function loadCompletionDeletes() {
  try {
    const v = JSON.parse(localStorage.getItem(memberKey(COMPLETION_DELETES_KEY)) || "[]");
    return Array.isArray(v) ? v : [];
  } catch (e) { return []; }
}
function saveCompletionDeletes(settledIds) {
  COMPLETION_DELETES = mergeStoredIdList(
    memberKey(COMPLETION_DELETES_KEY), COMPLETION_DELETES, settledIds);
  localStorage.setItem(memberKey(COMPLETION_DELETES_KEY), JSON.stringify(COMPLETION_DELETES));
}

// The one way a session note is written or removed. Both callers used to do
// their own `delete SESSION_NOTES[id]`, which is how the removal came to be
// the only edit that never reached the server.
function setSessionNote(entryId, text) {
  const body = (text == null ? "" : String(text)).trim();
  SESSION_NOTES_TOUCHED.add(entryId);
  if (body) {
    SESSION_NOTES[entryId] = body;
    // Written again after being removed: not a deletion any more.
    SESSION_NOTE_DELETES = SESSION_NOTE_DELETES.filter((id) => id !== entryId);
    // Named as settled, or the merge reads the tombstone back off the disk and
    // the member's rewritten note gets deleted on the server after all. If the
    // other tab is the one that deleted it, this rewrite wins - two tabs doing
    // opposite things to one note, and somebody has to.
    saveSessionNoteDeletes([entryId]);
  } else {
    delete SESSION_NOTES[entryId];
    if (SESSION_NOTE_DELETES.indexOf(entryId) === -1) SESSION_NOTE_DELETES.push(entryId);
    saveSessionNoteDeletes();
  }
  saveSessionNotes();
}

function qualityLabel(value) {
  const opt = APP_SETTINGS.checkin.sleepQuality.options.find((o) => o.value === value);
  return opt ? opt.label : null;
}

function openNotebook(tab) {
  notebookTab = tab || "today";
  renderNotebook();
  // Opening starts at the top; toggling a month inside it does not. That reset
  // used to be written here, a line early, where it could not work.
  showOverlay("notebook-overlay");
}

function closeNotebook() {
  document.getElementById("notebook-overlay").classList.remove("visible");
}

function renderNotebook() {
  document.getElementById("notebook-tabs").innerHTML = NOTEBOOK_TABS.map((t) => `
    <button class="notebook-tab ${t.id === notebookTab ? "active" : ""}" role="tab"
            aria-selected="${t.id === notebookTab}" data-notebook-tab="${t.id}">${t.label}</button>
  `).join("");
  const body = document.getElementById("notebook-content");
  body.innerHTML = {
    today: notebookToday, log: notebookLog, prs: notebookPRs, notes: notebookNotes,
  }[notebookTab]();
  wireNotebookBody();
}

// ---- Today -----------------------------------------------------------------

function notebookToday() {
  const today = dateKey(new Date());
  const checkin = checkinFor(today);
  const done = COMPLETIONS.filter((c) => c.date === today);
  const session = done[done.length - 1] || null;

  const scale = (q, value) => {
    if (value == null || value === "") return `<div class="nb-row"><b>${esc(q.label)}</b><span class="nb-val">Not recorded</span></div>`;
    const pct = Math.max(0, Math.min(100, (value / 10) * 100));
    const colour = (CHECKIN_SERIES.find((cs) => cs.key === q.key) || {}).color || "#788CE3";
    return `<div class="nb-row"><b>${esc(q.label)}</b>
      <div class="nb-bar"><i style="width:${pct}%;background:${colour}"></i></div>
      <em>${value}</em></div>`;
  };

  const quality = checkin ? qualityLabel(checkin.sleepQuality) : null;
  const note = session ? sessionNoteFor(session.id) : "";

  return `
    <p class="nb-title">${new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</p>
    <p class="nb-sub">${session ? esc(session.title) + " · " + session.minutes + " min" : "Nothing logged yet"}</p>

    <p class="nb-sect">How you felt</p>
    ${checkin
      ? APP_SETTINGS.checkin.questions.map((q) => scale(q, checkin[q.key])).join("") +
        `<div class="nb-row"><b>Sleep quality</b><span class="nb-val">${quality ? esc(quality) : "Not recorded"}</span></div>`
      : `<p class="nb-empty">You haven't checked in today.</p>
         <button class="nb-action" data-notebook-action="checkin">+ Check in now</button>`}

    <p class="nb-sect">Session note</p>
    ${session
      ? (note
          // The note and its pencil on ONE line (Chris, 2026-12-26). "Edit"
          // used to sit on its own row underneath, costing a whole line on a
          // screen made mostly of short lines - and the word did no work that
          // a pencil beside the text does not already do.
          ? `<div class="nb-note-row"><p class="nb-note">${esc(note)}</p><button class="nb-action nb-action-icon" data-notebook-action="edit-session-note" data-entry="${esc(session.id)}" aria-label="Edit session note" title="Edit"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button></div>`
          : `<button class="nb-action" data-notebook-action="edit-session-note" data-entry="${esc(session.id)}">+ Add a note about today's session</button>`)
      : `<p class="nb-empty">Finish a workout and you can write about it here.</p>`}

    <p class="nb-sect">What you lifted</p>
    ${todaysLiftsHtml(done)}
  `;
}

function todaysLiftsHtml(done) {
  const lifts = [];
  done.forEach((c) => {
    Object.entries(c.weights || {}).forEach(([name, weight]) => lifts.push({ name, weight }));
  });
  if (!lifts.length) return `<p class="nb-empty">No weights logged today.</p>`;
  return lifts.map((l) => {
    const best = personalBestFor(l.name);
    const isPR = best && Number(l.weight) >= best.best;
    return `<div class="nb-lift"><b>${esc(l.name)}</b><span>${l.weight} <small>lbs</small>${isPR ? `<span class="nb-pill">PR</span>` : ""}</span></div>`;
  }).join("");
}

// ---- Log -------------------------------------------------------------------

function notebookLog() {
  // Every day the member put something down — a check-in, a session, or a note.
  //
  // Grouped, sorted and bucketed on a NORMALISED key rather than on whatever
  // was stored (tester T-50). The old code compared `r.date` directly, which
  // is a string comparison, and that goes wrong two ways:
  //
  //   * a date stored as a NUMBER is neither `>= cutoff` nor `< cutoff`, so
  //     the day fell into neither list and was never drawn. The session did
  //     not move or look odd — it vanished from the log entirely, with
  //     nothing anywhere saying so. Reproduced: a completion dated 20260903
  //     is not in the rendered page at all.
  //   * "2026-9-3" is lexically GREATER than "2026-11-14", so an unpadded
  //     September date listed among the last seven days. Also reproduced.
  //
  // dateKeyFrom() answers both and was already being used three lines further
  // down for the month heading; it simply was not used for the comparisons.
  // It is also what reportBadDate() hangs off, so a date this app cannot read
  // now says so instead of taking a day off the screen with it — which is
  // the T-15 hunt's whole problem.
  const days = new Map();
  const dayFor = (raw) => {
    const key = dateKeyFrom(raw);
    if (!key) reportBadDate("notebookLog", raw);
    // An unreadable date keeps its own identity rather than every one of them
    // collapsing into a single row.
    const id = key || "unreadable:" + String(raw);
    const row = days.get(id) || { id, key, date: key || raw };
    days.set(id, row);
    return row;
  };
  CHECKINS.forEach((c) => { dayFor(c.date).checkin = c; });
  COMPLETIONS.forEach((c) => { dayFor(c.date).session = c; });
  const rows = [...days.values()].sort((a, b) => ((a.key || "") < (b.key || "") ? 1 : -1));
  if (!rows.length) return `<p class="nb-title">Your log</p><p class="nb-empty">Nothing written down yet.</p>`;

  // The last week is what gets referenced; everything older is history, and a
  // year of it unrolled would bury the part you came for (2026-09-06, Chris).
  // Month headings sit directly under the recent days rather than behind a
  // second "show earlier" tap — one tap to a month, and the list of months
  // says at a glance how far back it goes.
  const cutoff = dateKey(new Date(Date.now() - 6 * 864e5));
  // Complements of one another, deliberately: whatever a row's date turns out
  // to be, it lands in exactly one of these. The pair this replaced could
  // leave a row in neither.
  const recent = rows.filter((r) => r.key && r.key >= cutoff);
  const older = rows.filter((r) => !(r.key && r.key >= cutoff));

  const byMonth = [];
  older.forEach((r) => {
    const key = (r.key || "").slice(0, 7);
    let group = byMonth.find((g) => g.key === key);
    if (!group) {
      const [y, m] = key.split("-").map(Number);
      // A day whose date this app cannot read is still the member's day, and
      // it is still SHOWN — under a heading that says what is wrong with it
      // rather than "Invalid Date", and rather than disappearing.
      const label = key
        ? new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })
        : "Undated";
      group = { key, label, rows: [] };
      byMonth.push(group);
    }
    group.rows.push(r);
  });

  return `
    <p class="nb-title">Your log</p>
    <p class="nb-sub">${CHECKIN_SERIES.map((c) => esc(c.label)).join(" \u00b7 ")}</p>
    ${recent.length ? recent.map(notebookLogRow).join("") : `<p class="nb-empty">Nothing this week.</p>`}
    ${byMonth.map((g) => {
      const open = notebookOpenMonths.has(g.key);
      return `
        <button class="nb-month" data-notebook-month="${esc(g.key)}" aria-expanded="${open}">
          <span class="nb-month-caret">${open ? "\u25B4" : "\u25BE"}</span>
          <span class="nb-month-name">${esc(g.label)}</span>
          <span class="nb-month-count">${g.rows.length} day${g.rows.length === 1 ? "" : "s"}</span>
        </button>
        ${open ? g.rows.map(notebookLogRow).join("") : ""}`;
    }).join("")}
  `;
}

function notebookLogRow(r) {
  const note = r.session ? sessionNoteFor(r.session.id) : "";
  const scores = CHECKIN_SERIES.map((cs) => {
    const value = r.checkin ? r.checkin[cs.key] : null;
    if (value == null || value === "") return "";
    return `<span><i class="nb-dot" style="background:${cs.color}"></i>${value}</span>`;
  }).join("");
  return `
    <div class="nb-logrow">
      <span class="nb-d">${formatShortDate(r.date)}</span>
      <span class="nb-t">${r.session ? esc(r.session.title) : "Rest day"}</span>
      <span class="nb-scores">${scores}</span>
    </div>
    ${note ? `<p class="nb-note">${esc(note)}</p>` : ""}
    ${r.checkin && r.checkin.note ? `<p class="nb-note">${esc(r.checkin.note)}</p>` : ""}
  `;
}

// ---- PRs -------------------------------------------------------------------

function notebookPRs() {
  const shown = showcasedPersonalBests();
  const eligible = personalBests();
  if (!shown.length) {
    return `
      <p class="nb-title">Personal bests</p>
      <p class="nb-sub">The lifts you're keeping an eye on</p>
      <p class="nb-empty">${eligible.length
        ? "Nothing pinned yet. When you beat a lift you'll be asked if you want it here."
        : "Log a weight during a workout and your bests can show up here."}</p>
      ${eligible.length ? `<button class="nb-action" data-notebook-action="choose-prs">+ Choose what shows here</button>` : ""}`;
  }
  return `
    <p class="nb-title">Personal bests</p>
    <p class="nb-sub">The lifts you're keeping an eye on</p>
    ${shown.map((pr) => `
      <div class="nb-lift"><b>${esc(pr.name)}</b><span>${pr.best} <small>lbs</small></span></div>
      <p class="nb-meta">${formatShortDate(pr.date)}${pr.previous ? ` · up ${pr.best - pr.previous} on previous` : " · first at this weight"}</p>
    `).join("")}
    <button class="nb-action" data-notebook-action="choose-prs">+ Choose what shows here</button>`;
}

// ---- Notes -----------------------------------------------------------------

function notebookNotes() {
  const list = (items, kind) => items.length
    ? items.map((t, i) => `<p class="nb-note" data-note-kind="${kind}" data-note-index="${i}">${esc(t)}</p>`).join("")
    : `<p class="nb-empty">Nothing here yet.</p>`;
  return `
    <p class="nb-title">Notes</p>
    <p class="nb-sub">Not tied to a day</p>
    <p class="nb-sect first">For my coach</p>
    ${list(NOTEBOOK_NOTES.coach, "coach")}
    <button class="nb-action" data-notebook-action="add-note" data-kind="coach">+ Add</button>
    <p class="nb-sect">Anything else</p>
    ${list(NOTEBOOK_NOTES.other, "other")}
    <button class="nb-action" data-notebook-action="add-note" data-kind="other">+ Add</button>`;
}

// ---- wiring ----------------------------------------------------------------

function wireNotebookBody() {
  document.querySelectorAll("#notebook-content [data-notebook-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.notebookAction;
      if (action === "checkin") { closeNotebook(); openCheckinModal(); return; }
      if (action === "choose-prs") { closeNotebook(); openPRPicker(); return; }
      // askText, not prompt — see its note. These three were the same silent
      // failure as the profile pencils: in a context where prompt() is not
      // supported the tap did nothing at all, and the Notebook is something
      // testers are being asked to use.
      if (action === "edit-session-note") {
        const id = btn.dataset.entry;
        // allowEmpty, because clearing the box is how a note is deleted.
        askText({ title: "Session note", label: "How did today go?",
                  value: sessionNoteFor(id), multiline: true, allowEmpty: true }).then((next) => {
          if (next === null) return;
          setSessionNote(id, next);
          renderNotebook();
        });
        return;
      }
      if (action === "add-note") {
        const kind = btn.dataset.kind;
        askText({ title: kind === "coach" ? "Ask your coach" : "New note",
                  label: kind === "coach" ? "Something to ask your coach" : "Note",
                  multiline: true }).then((text) => {
          if (!text || !text.trim()) return;
          const body = text.trim();
          NOTEBOOK_NOTES[kind].push(body);
          saveNotebookNotes();
          // A coach note is SENT, not just written (2026-10-26). The notebook
          // keeps the member's own copy; this delivers it. Editing or deleting
          // their copy afterwards does not rewrite what the coach received,
          // which is the same promise a sent message makes.
          if (kind === "coach") sendCoachNote(body);
          renderNotebook();
        });
      }
    });
  });
  document.querySelectorAll("#notebook-content [data-notebook-month]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.notebookMonth;
      if (notebookOpenMonths.has(key)) notebookOpenMonths.delete(key);
      else notebookOpenMonths.add(key);
      // Hold the scroll position, or opening a month near the bottom throws
      // you back to the top of the page.
      const page = document.getElementById("notebook-page");
      const y = page.scrollTop;
      renderNotebook();
      page.scrollTop = y;
    });
  });
  // Tapping an existing note edits or clears it.
  document.querySelectorAll("#notebook-content [data-note-kind]").forEach((el) => {
    el.addEventListener("click", () => {
      const kind = el.dataset.noteKind, i = Number(el.dataset.noteIndex);
      askText({ title: "Edit note", label: "Clear it to delete",
                value: NOTEBOOK_NOTES[kind][i], multiline: true, allowEmpty: true }).then((next) => {
        if (next === null) return;
        if (next.trim()) NOTEBOOK_NOTES[kind][i] = next.trim();
        else NOTEBOOK_NOTES[kind].splice(i, 1);
        saveNotebookNotes();
        renderNotebook();
      });
    });
  });
}

// ---------------- Appearance (2026-09-04) ----------------
// Three states, not two: "system" follows the phone, and light/dark pin it.
// Stored per browser rather than per member — a phone is a phone whoever is
// signed in on it, and it has to be readable before we know who that is (the
// login screen is themed too). See applyTheme() in index.html's head for why
// the first paint can't wait for this file.
const THEME_KEY = "burnclub-theme";
const THEME_OPTIONS = [
  { id: "system", label: "Match my phone" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

function currentTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  return THEME_OPTIONS.some((o) => o.id === stored) ? stored : "system";
}

function applyTheme(theme) {
  // "system" removes the attribute entirely so the prefers-color-scheme media
  // query in style.css is the only thing deciding.
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}

function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
  queueSync("preferences");
}

const CHECKIN_ENABLED_KEY = "burnclub-checkin-enabled";

function checkinEnabled() {
  return localStorage.getItem(memberKey(CHECKIN_ENABLED_KEY)) !== "0";
}

function setCheckinEnabled(on) {
  localStorage.setItem(memberKey(CHECKIN_ENABLED_KEY), on ? "1" : "0");
  renderCheckinAffordances();
  renderCheckinSection();
  queueSync("preferences");
}

// Asked once a day at most. Dismissing is remembered for that day only, so
// skipping today never turns the prompt off for good.
function checkinPromptDismissedToday() {
  return localStorage.getItem(memberKey(CHECKIN_DISMISS_KEY)) === dateKey(new Date());
}

function dismissCheckinPrompt() {
  localStorage.setItem(memberKey(CHECKIN_DISMISS_KEY), dateKey(new Date()));
  queueSync("preferences");
}

// ---- capture ---------------------------------------------------------------

// The quality answer is its own control because four choices aren't a scale —
// a slider would imply a precision that "Bad / OK / Good / Great" doesn't have.
let checkinQuality = null;

function renderCheckinQuality() {
  const cfg = APP_SETTINGS.checkin.sleepQuality;
  document.getElementById("checkin-quality-label").textContent = cfg.label;
  document.getElementById("checkin-quality-row").innerHTML = cfg.options.map((o) => `
    <button type="button" class="checkin-quality-btn ${o.value === checkinQuality ? "selected" : ""}"
            data-quality="${esc(o.value)}" aria-pressed="${o.value === checkinQuality}">${esc(o.label)}</button>
  `).join("");
}

function openCheckinModal() {
  const existing = todaysCheckin();
  const mental = document.getElementById("checkin-mental");
  const physical = document.getElementById("checkin-physical");
  const sleep = document.getElementById("checkin-sleepHours");
  mental.value = existing ? existing.mental : 7;
  physical.value = existing ? existing.physical : 7;
  sleep.value = existing && existing.sleepHours != null ? existing.sleepHours : 7;
  document.getElementById("checkin-mental-value").textContent = mental.value;
  document.getElementById("checkin-physical-value").textContent = physical.value;
  document.getElementById("checkin-sleepHours-value").textContent = sleep.value;
  checkinQuality = existing ? existing.sleepQuality || null : null;
  renderCheckinQuality();
  document.getElementById("checkin-note").value = existing ? existing.note || "" : "";
  // Wording from Admin -> Settings -> Daily Check-In. The two question keys
  // stay fixed — they're the field names inside every stored check-in.
  const ci = APP_SETTINGS.checkin;
  document.getElementById("checkin-title").textContent = existing ? "Update today's check-in" : ci.title;
  document.getElementById("checkin-sub").textContent = ci.sub;
  document.getElementById("checkin-note-prompt").innerHTML = `${esc(ci.notePrompt)} <em>Optional</em>`;
  document.getElementById("checkin-note").placeholder = ci.notePlaceholder;
  ci.questions.forEach((q) => {
    const input = document.getElementById("checkin-" + q.key);
    if (!input) return;
    const label = document.querySelector(`label[for="checkin-${q.key}"]`);
    // Hours read "7.5 hrs"; the 1-10 ratings read "7/10".
    const suffix = q.unit ? ` ${esc(q.unit)}` : "/10";
    if (label) label.innerHTML = `${esc(q.label)} <span id="checkin-${q.key}-value">${input.value}</span>${suffix}`;
    const scale = document.getElementById(`checkin-${q.key}-scale`);
    if (scale) scale.innerHTML = `<span>${esc(q.low)}</span><span>${esc(q.high)}</span>`;
  });
  document.getElementById("checkin-saved").style.display = "none";
  // "Not now" is only meaningful on a fresh day — once there's an entry the
  // button below is Done, not a dismissal.
  document.getElementById("checkin-skip-btn").textContent = existing ? "Close" : "Not now";
  showOverlay("checkin-overlay");
}

function closeCheckinModal() {
  document.getElementById("checkin-overlay").classList.remove("visible");
}

function saveCheckinForm() {
  saveCheckin({
    mental: Number(document.getElementById("checkin-mental").value),
    physical: Number(document.getElementById("checkin-physical").value),
    sleepHours: Number(document.getElementById("checkin-sleepHours").value),
    // null rather than a default: not answering is different from answering
    // "OK", and the read-back should be able to tell.
    sleepQuality: checkinQuality,
    note: document.getElementById("checkin-note").value.trim(),
  });
  document.getElementById("checkin-saved").style.display = "block";
  renderCheckinSection();
  renderCheckinAffordances();
  setTimeout(closeCheckinModal, 900);
}

// Asked on the first open of a day, and never again that day whether they
// answered or dismissed it. Deliberately not blocking: it's an overlay with a
// close button, not a gate in front of the app.
function maybePromptCheckin() {
  if (!checkinEnabled()) return;
  if (todaysCheckin() || checkinPromptDismissedToday()) return;
  openCheckinModal();
}

// The dot on the Home icon, and the post-workout nudge, both just answer
// "has today been logged yet".
function renderCheckinAffordances() {
  const done = !!todaysCheckin();
  // The dot answers "is today logged" and rides the Home shortcut, which stays
  // whether or not the prompt is on.
  document.querySelectorAll("[data-role='checkin-done-dot']").forEach((dot) => {
    dot.style.display = done ? "block" : "none";
  });
  // The nudge does come at the member, so it goes with the prompt.
  const nudge = document.getElementById("complete-checkin-nudge");
  if (nudge) nudge.style.display = done || !checkinEnabled() ? "none" : "block";
}

// ---- read-back -------------------------------------------------------------

// Labels come from Settings; the colours and the two keys stay here. The keys
// are the field names inside every stored check-in, and the colours are picked
// for contrast against each other and the chart background, not by taste.
// The second colour is not the palette's --danger: that sits at 2.94:1 on
// white, just under the 3:1 floor. This is the same coral nudged until it
// passes (3.33:1), with CVD separation from the blue of 19.7 (target 8) —
// computed, not eyeballed. Don't swap either for a nicer-looking hue.
const CHECKIN_SERIES = APP_SETTINGS.checkin.questions.map((q, i) => ({
  ...q,
  // Third is a teal: measured 4.6:1 on the light card and 5.4:1 on the dark
  // one, and separable from both the blue and the coral for the common forms
  // of colour blindness. Identity never rests on colour alone here anyway —
  // every series is labelled in the legend and at its last point.
  color: ["#788CE3", "#E0685E", "#2F7D74"][i] || "#5C7A99",
}));
function recentCheckins(days) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - (days - 1));
  const cutoffKey = dateKey(cutoff);
  return CHECKINS.filter((c) => c.date >= cutoffKey).sort((a, b) => (a.date < b.date ? -1 : 1));
}

// Consecutive days with an entry, counting back from today. Yesterday still
// counts as alive — a streak shouldn't die because it's 9am.
function checkinStreak() {
  let streak = 0;
  const cursor = new Date();
  if (!todaysCheckin()) cursor.setDate(cursor.getDate() - 1);
  while (checkinFor(dateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// The point of the whole feature: a score alone is a diary, a score joined to
// training days says something the member couldn't otherwise see. Only shown
// once there's enough of both kinds of day to mean anything.
function checkinInsights() {
  const out = [];
  const window = recentCheckins(28);
  const trainingDates = new Set(COMPLETIONS.map((c) => c.date));
  const trained = window.filter((c) => trainingDates.has(c.date));
  const rested = window.filter((c) => !trainingDates.has(c.date));
  const avg = (list, key) => list.reduce((sum, c) => sum + c[key], 0) / list.length;

  if (trained.length >= 3 && rested.length >= 3) {
    const t = avg(trained, "physical"), r = avg(rested, "physical");
    // 0.8 of a point, not 0.4: a 4% gap on a 1-10 scale is noise, and an
    // insight that reports noise as a finding teaches people to ignore the
    // ones that aren't.
    const diff = Math.abs(t - r);
    if (diff >= 0.8) {
      out.push(`Physically you average <strong>${t.toFixed(1)}</strong> on days you train and <strong>${r.toFixed(1)}</strong> on days you don't.`);
    }
  }

  const streak = checkinStreak();
  if (streak >= 3) out.push(`<strong>${streak} days</strong> checked in a row.`);

  const last7 = recentCheckins(7), prior = CHECKINS.filter((c) => {
    const start = new Date(); start.setDate(start.getDate() - 13);
    const end = new Date(); end.setDate(end.getDate() - 7);
    return c.date >= dateKey(start) && c.date <= dateKey(end);
  });
  if (last7.length >= 3 && prior.length >= 3) {
    const now = avg(last7, "mental"), before = avg(prior, "mental");
    const delta = now - before;
    if (Math.abs(delta) >= 0.8) {
      out.push(`Mentally you're <strong>${delta > 0 ? "up" : "down"} ${Math.abs(delta).toFixed(1)}</strong> on last week.`);
    }
  }
  return out;
}

// Two series on one 1-10 axis — the case where a shared axis is right, since
// both measure the same thing on the same scale. Legend always (2 series), and
// both are direct-labelled at their last point, so identity never rests on
// colour alone. Markers only on that final point: 24 of them would be noise.
function renderCheckinChart(entries) {
  const host = document.getElementById("checkin-chart");
  if (!host) return;
  if (entries.length < 2) {
    host.innerHTML = `<p class="checkin-empty">Check in a few days running and your trend shows up here.</p>`;
    return;
  }

  const w = 300, h = 120, padL = 6, padR = 34, padT = 10, padB = 18;
  const x = (i) => padL + (i / (entries.length - 1)) * (w - padL - padR);
  // 0-10, not 1-10: hours slept can legitimately be under 1, and a rating of 1
  // still lands inside the range.
  const y = (v) => padT + (1 - v / 10) * (h - padT - padB);

  const gridHtml = [0, 5, 10].map((v) =>
    `<line class="checkin-grid" x1="${padL}" x2="${w - padR}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" />`
  ).join("");

  // Sleep only started being recorded partway through, so a series can begin
  // mid-chart. Points with no value break the line rather than being drawn as
  // zero — a member who wasn't asked didn't sleep zero hours.
  const drawn = CHECKIN_SERIES.map((s) => {
    const pts = entries.map((e, i) => ({ i, v: e[s.key] })).filter((p) => p.v != null && p.v !== "");
    return pts.length ? { s, pts, last: pts[pts.length - 1] } : null;
  }).filter(Boolean);

  // Three series close together put their end labels on top of each other, so
  // nudge any that land within a label's height of one another. Only the label
  // moves — the dot stays on its real value.
  const labels = drawn
    .map((d) => ({ text: d.last.v, colour: d.s.color, y: y(d.last.v) }))
    .sort((a, b) => a.y - b.y);
  const MIN = 10;
  labels.forEach((l, i) => { if (i && l.y - labels[i - 1].y < MIN) l.y = labels[i - 1].y + MIN; });

  const seriesHtml = drawn.map(({ s, pts, last }) => {
    let d = "", prev = null;
    pts.forEach((p) => {
      d += `${prev !== null && p.i === prev + 1 ? "L" : "M"}${x(p.i).toFixed(1)},${y(p.v).toFixed(1)} `;
      prev = p.i;
    });
    const label = labels.find((l) => l.colour === s.color && l.text === last.v);
    return `
      <path d="${d.trim()}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${x(last.i).toFixed(1)}" cy="${y(last.v).toFixed(1)}" r="4" fill="${s.color}" stroke="var(--card-white)" stroke-width="2" />
      <text class="checkin-point-label" x="${(w - padR + 6).toFixed(1)}" y="${((label ? label.y : y(last.v)) + 3.5).toFixed(1)}">${last.v}</text>
    `;
  }).join("");

  const first = formatShortDate(entries[0].date);
  const lastDate = formatShortDate(entries[entries.length - 1].date);

  host.innerHTML = `
    <div class="checkin-legend">
      ${CHECKIN_SERIES.map((s) => `<span class="checkin-legend-item"><span class="checkin-swatch" style="background:${s.color}"></span>${s.label}</span>`).join("")}
    </div>
    <svg aria-hidden="true" class="checkin-chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Check-in scores over time">
      ${gridHtml}
      <text class="checkin-axis-label" x="${padL}" y="${h - 4}">${first}</text>
      <text class="checkin-axis-label checkin-axis-end" x="${w - padR}" y="${h - 4}">${lastDate}</text>
      ${seriesHtml}
    </svg>
  `;
}

let checkinListExpanded = false;

function renderCheckinSection() {
  const insightsEl = document.getElementById("checkin-insights");
  if (!insightsEl) return;
  const entries = recentCheckins(28);
  renderCheckinChart(entries);

  const insights = checkinInsights();
  const offNote = checkinEnabled()
    ? ""
    : `<p class="checkin-off-note">Daily prompt is off — turn it back on in Profile → Daily Check-In. You can still log a day from the notebook in the top bar.</p>`;
  insightsEl.innerHTML = offNote + (insights.length
    ? insights.map((t) => `<p class="checkin-insight">${t}</p>`).join("")
    : "");

  // The written entries moved to the Notebook's Log (2026-09-06). This section
  // is now the trend only — the chart and what it implies. The guard above is
  // on the insights element rather than the list, which no longer exists here;
  // guarding on the list would have skipped the chart too.
}

function lastWeightFor(exerciseName) {
  const w = LAST_WEIGHTS[exerciseName];
  return w ? w.weight : null;
}

// Keyed by exercise name rather than id — the block schema stores names, and
// an exercise renamed in the library shouldn't silently inherit another's
// history.
function recordWeights(weights) {
  if (!weights) return;
  const today = dateKey(new Date());
  Object.entries(weights).forEach(([name, weight]) => {
    if (!weight) return;
    LAST_WEIGHTS[name] = { weight, date: today };
  });
  localStorage.setItem(memberKey(WEIGHTS_STORAGE_KEY), JSON.stringify(LAST_WEIGHTS));
}

let LAST_WEIGHTS = {};

// The heaviest the member actually lifted for each exercise (2026-11-17,
// tester T-5). `weights` has always been DOCUMENTED as the top number per
// exercise - personal bests, the notebook and every older completion read it
// that way - but nothing ever computed it. noteWeight() records whatever is
// in the box, so a member who worked up 21, 22, 23, 26 and backed off to 24
// on the last set had 24 stored as their best, and was told they had beaten
// 24 next time when the number to beat was 26.
//
// Left where it is rather than changed in noteWeight(): sessionWeights is
// also what fills the box back in on a re-render, so making IT the maximum
// would stop a member correcting a number downwards.
// The heaviest the member actually lifted for each exercise, whichever screen
// they typed it on.
//
// `setWeights` is the end-of-block screens, one entry per set. `roundWeights`
// is the EMOM and AMRAP boxes, one entry per time the box was handed to an
// exercise — those had no per-slot record at all, so working up 30/35/40 and
// backing off to 25 for the last rotation recorded 25, while the identical
// numbers on a per-set screen recorded 40 (tester T-76). Both maps are keyed
// "something|Exercise Name|something", so both are read the same way.
function topWeightsFrom(weights, setWeights, roundWeights) {
  const top = Object.assign({}, weights || {});
  const takeHeaviest = (map) => {
    Object.keys(map || {}).forEach((key) => {
      // "setNumber|Exercise Name|Set 2" - the middle part is the exercise.
      const name = key.split("|")[1];
      const w = Number(map[key]);
      if (!name || !Number.isFinite(w)) return;
      const cur = Number(top[name]);
      if (!Number.isFinite(cur) || w > cur) top[name] = w;
    });
  };
  takeHeaviest(setWeights);
  takeHeaviest(roundWeights);
  return top;
}

// `opts.minutes` is what the member actually spent, when the caller knows it.
// Without it this falls back to the workout's own label, which is what every
// completion used to store: a session the member skipped to the end of in 11
// minutes was recorded as the full 45 the coach had written on it, and the
// finish screen showed one number while the notebook showed the other
// (tester T-73).
function logCompletion(circuit, weights, setWeights, opts) {
  // No circuit means there's nothing to write, and writing a completion with
  // a null workoutId would put a junk row in the member's history that every
  // stat then has to count around. Returning null rather than throwing:
  // both callers treat the entry as optional, and a failed log should not
  // take the screen down with it (2026-09-16).
  if (!circuit || !circuit.id) return null;
  // Zero counts as an answer, not as silence. Both callers always know the
  // time — absence is signalled by leaving `opts` out — so a session that
  // really did take no measurable time is a one-minute session, not a
  // forty-five-minute one. Caught in the browser, where a scripted run
  // finished in 0ms and was recorded as the full label again.
  const given = opts ? Number(opts.minutes) : NaN;
  const minutes = Number.isFinite(given) && given >= 0
    ? Math.max(1, Math.round(given))
    : (parseInt(circuit.meta, 10) || 20);
  const topWeights = topWeightsFrom(weights, setWeights, opts && opts.roundWeights);
  const entry = {
    id: `local-${Date.now()}`,
    workoutId: circuit.id,
    // Which scheduled day this satisfies, for programs whose sessions have
    // home/gym variants — doing either finishes the day (2026-08-14).
    slotId: circuit.slotId || null,
    title: circuit.title,
    category: circuit.category,
    date: dateKey(new Date()),
    minutes,
    caloriesBurned: estimateCalories(minutes),
    avgHeartRate: estimateHeartRate(),
    // Five out of ten, unless the caller says otherwise (tester T-64).
    //
    // The finish screen shows this slider at 5 and the member can move it, so
    // on a finished workout 5 is a default they were shown and let stand. A
    // PARTIAL never shows that screen — it is written for them when they walk
    // away — so writing 5 puts a rating on their record, and into the RPE
    // median their coach reads, that nobody ever asked them for.
    //
    // "Not given" was always expressible and simply never used: the column has
    // been nullable since the first schema, and `01-schema.sql` carries
    // `create index on completions (workout_id) where rpe is not null` written
    // for that very median. A median over fabricated fives is worse than a
    // median over fewer, honest numbers.
    rpe: opts && opts.rpe !== undefined ? opts.rpe : 5,
    // What they lifted, per exercise. Empty for bodyweight-only sessions.
    weights: Object.keys(topWeights).length ? { ...topWeights } : null,
    // And per set, from the end-of-block screens (2026-10-02). `weights` keeps
    // the top number per exercise because personal bests, the notebook and
    // every completion written before today read it; this is the detail
    // underneath, and is absent on anything older.
    setWeights: setWeights && Object.keys(setWeights).length ? { ...setWeights } : null,
  };
  COMPLETIONS.push(entry);
  COMPLETIONS_TOUCHED.add(entry.id);
  saveCompletions();
  // The personal-best history gets the heaviest too, for the same reason.
  recordWeights(topWeights);
  return entry;
}

// ---------------- Cardio Log (2026-08-09) ----------------
// Manual entry (Workouts tab, "+ Log Activity") or a fake "Sync from
// Wearable" button — either way it becomes a COMPLETIONS entry with
// category "cardio-activity", so it automatically counts toward challenge
// points (challengePointsForMember just counts COMPLETIONS in range),
// the workout streak (currentStreak checks COMPLETIONS dates generically),
// and the This-Week calendar highlight (see WORKOUT_CATEGORIES above).
// Set in Admin -> Settings -> Cardio Activities. The buttons used to be
// hardcoded in the markup too, which meant a member who rowed, swam or hiked
// had nowhere to log it — and so earned no challenge points for it.
const CARDIO_ACTIVITY_TYPES = APP_SETTINGS.cardioTypes;
let cardioSelectedActivity = "Walk";

// `date` defaults to today (the manual-log and wearable-sync callers), but
// completing a planned calendar session passes the day it was scheduled for
// so it lands on the right calendar day (2026-08-12).
// A cardio type carries `unitLabel` - "Distance (mi)", "Flights Climbed" - and
// has never carried a bare `unit`. Two lines below read `meta.unit` anyway, so
// every activity with a distance was titled "Walk - 5 undefined" and stored
// distanceUnit: undefined, on the device AND on the server, where the title is
// what a member and a coach both read back. Found 2026-12-16 while checking
// T-119 through a real click; the unit tests could not see it because they
// stubbed CARDIO_ACTIVITY_TYPES with a `unit` field that does not exist.
//
// The unit is taken from the parenthetical, which is the convention the admin
// field itself teaches (its placeholder is "e.g. Distance (m)"). A label
// without one yields no unit rather than a wrong one, so a type named
// "Flights Climbed" reads "Stair Stepper - 12" and never prints a guess.
//
// The clean fix is a real `unit` on the type, set in Admin -> Settings. That
// needs a schema change and a migration for existing rows, so it is Chris's
// call; this stops the garbage in the meantime.
function cardioUnit(meta) {
  const m = /\(([^)]+)\)/.exec((meta && meta.unitLabel) || "");
  return m ? m[1].trim() : "";
}

function logCardioActivity({ activityType, distanceValue, minutes, source, date }) {
  const meta = CARDIO_ACTIVITY_TYPES.find((t) => t.id === activityType) || CARDIO_ACTIVITY_TYPES[0];
  const unit = cardioUnit(meta);
  const entry = {
    id: `cardio-${Date.now()}`,
    workoutId: null,
    title: `${activityType}${distanceValue ? ` — ${distanceValue}${unit ? ` ${unit}` : ""}` : ""}`,
    category: "cardio-activity",
    // Type-checked for the same reason as the modal door (T-119). This is the
    // line that actually writes the value a member is stuck with: a row whose
    // performed_on Postgres refuses cannot be deleted from the app (T-121), so
    // it fails the sync push and shows a raw database error on EVERY open, for
    // the life of the account. Today is the right default for a manual log.
    date: typeof date === "string" && date ? date : dateKey(new Date()),
    minutes,
    caloriesBurned: estimateCalories(minutes),
    avgHeartRate: estimateHeartRate(),
    rpe: 5,
    activityType,
    distanceValue,
    distanceUnit: unit || null,
    source, // "manual" | "wearable"
  };
  COMPLETIONS.push(entry);
  COMPLETIONS_TOUCHED.add(entry.id);
  saveCompletions();
  return entry;
}

// activityType and distanceUnit are esc()'d (2026-12-20, T-134). Both are
// strings Chris types in Admin -> Settings -> Cardio Activities, pulled from
// the backend, and they were dropped into the page raw. The picker twelve
// lines below has always escaped the SAME value, so this was an oversight
// rather than a decision. minutes and distanceValue are parseInt/parseFloat
// with a || 0, so they are numbers by the time they get here.
function renderCardioLog() {
  const container = document.getElementById("cardio-log-list");
  if (!container) return;
  const entries = COMPLETIONS
    .filter((c) => c.category === "cardio-activity")
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  container.innerHTML = entries.length === 0
    ? `<p class="cardio-log-empty">No cardio activities logged yet.</p>`
    : entries.map((e) => `
        <div class="cardio-log-row">
          <div class="cardio-log-row-left">
            <span class="cardio-log-activity">${esc(e.activityType)}${e.distanceValue ? ` · ${e.distanceValue} ${esc(e.distanceUnit)}` : ""}</span>
            <span class="cardio-log-meta">${e.minutes} min · ${formatShortDate(e.date)}</span>
          </div>
          ${e.source === "wearable" ? `<span class="cardio-log-source">Synced</span>` : ""}
        </div>
      `).join("");
  const syncBtn = document.getElementById("cardio-sync-btn");
  if (syncBtn) syncBtn.style.display = WEARABLE.provider ? "inline-block" : "none";
}

// Built from the configured list rather than fixed markup, so adding Row or
// Swim in Settings actually gives members a button to press.
function renderCardioActivityPicker() {
  document.getElementById("cardio-activity-picker").innerHTML = CARDIO_ACTIVITY_TYPES
    .map((t) => `<button class="pill-filter" type="button" data-activity="${esc(t.id)}">${esc(t.id)}</button>`)
    .join("");
}

function updateCardioActivityPicker() {
  document.querySelectorAll("#cardio-activity-picker .pill-filter").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.activity === cardioSelectedActivity);
  });
  // Falls back to the first type if the selected one was removed in Settings.
  const meta = CARDIO_ACTIVITY_TYPES.find((t) => t.id === cardioSelectedActivity) || CARDIO_ACTIVITY_TYPES[0];
  if (!meta) return;
  document.getElementById("cardio-distance-label").textContent = meta.unitLabel;
  document.getElementById("cardio-distance-input").step = meta.step;
}

// The date this log will be filed under. Today unless a coach-scheduled cardio
// item opened the modal for an earlier day (2026-10-10) — logging Tuesday's
// assigned session on Wednesday should land on Tuesday, which is the day the
// calendar then ticks.
let cardioLogDate = null;

function openCardioLogModal(dateStr) {
  // Type-checked, not just truthiness-checked. Every object is truthy, which
  // is how an Event got through here and reached the server (T-119).
  cardioLogDate = typeof dateStr === "string" && dateStr ? dateStr : null;
  cardioSelectedActivity = (CARDIO_ACTIVITY_TYPES[0] || {}).id;
  renderCardioActivityPicker();
  updateCardioActivityPicker();
  document.getElementById("cardio-distance-input").value = "";
  document.getElementById("cardio-minutes-input").value = "";
  document.getElementById("cardio-log-saved").style.display = "none";
  showOverlay("cardio-log-overlay");
}

function closeCardioLogModal() {
  document.getElementById("cardio-log-overlay").classList.remove("visible");
}

function saveCardioLogForm() {
  const minutes = parseInt(document.getElementById("cardio-minutes-input").value, 10) || 0;
  const distanceValue = parseFloat(document.getElementById("cardio-distance-input").value) || 0;
  if (minutes <= 0) return;
  logCardioActivity({ activityType: cardioSelectedActivity, distanceValue, minutes, source: "manual", date: cardioLogDate || undefined });
  renderCardioLog();
  // The Calendar ticks a coach's cardio item off a completion on that date, so
  // it has to re-read after one is written. Guarded because the modal is also
  // opened from the Cardio tab, where the Calendar may never have rendered.
  if (CURRENT_MEMBER.scheduleType === "structured") renderCalendarTab();
  renderHomeWeekSnapshot();
  renderCircuitLists();
  document.getElementById("cardio-log-saved").style.display = "block";
  setTimeout(closeCardioLogModal, 900);
}

// Fake sync — no real wearable data feed exists, so this just fabricates one
// plausible walk/run for today, same as the rest of the wearable stats.
function syncCardioFromWearable() {
  if (!WEARABLE.provider) return;
  const options = [
    { activityType: "Walk", distanceValue: +(1.5 + Math.random() * 2).toFixed(1), minutes: 20 + Math.floor(Math.random() * 25) },
    { activityType: "Run", distanceValue: +(1.5 + Math.random() * 3).toFixed(1), minutes: 15 + Math.floor(Math.random() * 20) },
  ];
  const pick = options[Math.floor(Math.random() * options.length)];
  logCardioActivity({ ...pick, source: "wearable" });
  renderCardioLog();
}

// Weeks start MONDAY (2026-10-18, Chris: "we default the start of the week to
// Monday in everything we do"). Was Sunday, which is what `- d.getDay()`
// gives, because getDay() calls Sunday 0.
//
//   (getDay() + 6) % 7  ->  Mon 0, Tue 1 ... Sun 6
//
// so Sunday walks back six days to the Monday that began its week instead of
// starting a new one. There are THREE copies of this function — here, in
// data.js and in admin/data.js — and they must agree: admin tags a workout
// into a week and the member app decides whether that week is the live one,
// so a one-day disagreement silently publishes the wrong circuits.
function startOfWeek(date) {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

function completionsInRange(range) {
  const today = new Date();
  let start;
  if (range === "week") start = startOfWeek(today);
  else if (range === "month") start = new Date(today.getFullYear(), today.getMonth(), 1);
  else start = new Date(today.getFullYear(), 0, 1);
  const startKey = dateKey(start);
  const todayKey = dateKey(today);
  return COMPLETIONS.filter((c) => c.date >= startKey && c.date <= todayKey);
}

// The full prior period (2026-08-11) — previous calendar week/month/year, used
// for the stat bubbles' %-change badges. Deliberately the *whole* prior
// period (e.g. all 7 days of last week), not "the same number of days
// elapsed so far" — simpler to reason about and matches how "vs last week"
// reads colloquially, at the cost of being a slightly unfair comparison
// mid-week (comparing 3 days-in so far vs a full 7-day prior week).
function completionsInPreviousRange(range) {
  const today = new Date();
  let start, end;
  if (range === "week") {
    end = startOfWeek(today);
    end.setDate(end.getDate() - 1);
    start = new Date(end);
    start.setDate(start.getDate() - 6);
  } else if (range === "month") {
    end = new Date(today.getFullYear(), today.getMonth(), 0);
    start = new Date(end.getFullYear(), end.getMonth(), 1);
  } else {
    start = new Date(today.getFullYear() - 1, 0, 1);
    end = new Date(today.getFullYear() - 1, 11, 31);
  }
  const startKey = dateKey(start);
  const endKey = dateKey(end);
  return COMPLETIONS.filter((c) => c.date >= startKey && c.date <= endKey);
}

function currentStreak() {
  const done = new Set(COMPLETIONS.map((c) => c.date));
  const cursor = new Date();
  if (!done.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (done.has(dateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function completionsByDate() {
  const map = {};
  COMPLETIONS.forEach((c) => {
    if (!map[c.date]) map[c.date] = [];
    map[c.date].push(c);
  });
  return map;
}

// showName adds the three-letter weekday above the date (2026-11-27, Chris).
// Only the WEEK strips ask for it - renderWeekGrid, which feeds both Home's
// snapshot and the Progress tab's "This Week" range. The month grid leaves it
// off: thirty-odd cells each labelled Mon/Tue/Wed is noise, and the column
// position already says which day it is.
function renderDayCell(date, byDate, today, showName) {
  const key = dateKey(date);
  const entries = byDate[key] || [];
  const hasWorkout = entries.some((c) => WORKOUT_CATEGORIES.includes(c.category));
  const hasStretchCore = entries.some((c) => STRETCH_CORE_CATEGORIES.includes(c.category));
  const classes = ["cal-day"];
  if (hasWorkout && hasStretchCore) classes.push("done", "cal-both");
  else if (hasWorkout) classes.push("done", "cal-workout");
  else if (hasStretchCore) classes.push("done", "cal-stretch");
  // The week strips are the only cells that stand tall; the month grid keeps
  // its square so five or six rows of them stay a readable block.
  if (showName) classes.push("cal-day-tall");
  if (date > today) classes.push("future");
  if (key === dateKey(today)) classes.push("today");
  const title = entries.map((e) => e.title).join(", ");
  // Same toLocaleDateString idiom the rest of the file uses for short
  // weekdays, rather than a hand-written array to drift out of step.
  const name = showName
    ? `<span class="cal-day-name">${date.toLocaleDateString("en-US", { weekday: "short" })}</span>`
    : "";
  return `<div class="${classes.join(" ")}" title="${title}">${name}<span class="cal-day-num">${date.getDate()}</span></div>`;
}

// Where a structured member is in their own program, all derived from their
// personal startDate — nobody shares a calendar in a structured program
// (2026-08-19). Returns null for rolling members and for anyone whose
// program hasn't started or has finished, so callers can fall back.
// Which completion satisfies each scheduled workout, worked out once for the
// whole programme (2026-11-23, tester T-70).
//
// A workout used to count only if it was done ON its scheduled date. A member
// who did Monday's session on Tuesday got no tick, no "Done This Week" and no
// progress — the app simply did not notice they had trained. In a six-person
// trial that is most people most weeks. Worse, the same was true of a workout
// the member MOVED with the app's own ⇄ handle: the move changed where the
// card sat and nothing else, so doing it on the new date counted for nothing
// either.
//
// Two passes, so nobody who trains on the day is ever mis-assigned: exact
// dates first (the moved date where there is one), then whatever is left is
// filled from anywhere in that programme week. The matching is one-to-one in
// both directions — one session cannot tick two days, and two sessions of the
// same workout cannot tick one day twice.
//
// A week is the window because a week is the unit the member is shown: "2/6
// Done This Week". A session done the FOLLOWING week still does not count
// towards the week it was scheduled in, which is deliberate — it would make
// the number the member is reading wrong.
//
// A session done EARLY does count, from pass three (2026-12-19, tester T-127).
// The Calendar offers a "look ahead" week whose workouts start with one tap,
// so a member who knows they are busy on Tuesday can do Tuesday's session on
// Saturday. Before this it matched NOTHING, ever: not the week-5 slot (no
// week-5 day asks for that workout) and not the week-6 slot (the session is
// outside week 6's window). The work saved and synced fine; the credit for it
// was lost permanently, and when Tuesday came the Calendar still showed the
// session as outstanding.
//
// Early and late are treated differently on purpose, and the reason is the
// same one that rules late sessions out: a number the member has ALREADY READ
// must not change underneath them. Crediting a late session rewrites last
// week's "2/6" after they have seen it. Crediting an early one fills a slot in
// a week they have not reached yet — nothing they have read moves, and the
// overall programme percentage goes up immediately, which is honest, because
// they really have done one more session.
//
// Bounded to the week before, not "any time earlier", because a template can
// schedule the same workout in several weeks: an unbounded search would let a
// session from week 2 tick a slot in week 6 that the member never trained
// for. One week back is the realistic distance for working ahead.
function scheduleCompletionMap(template, startDate) {
  const done = new Map();
  if (!startDate || !template || !template.length) return done;
  const items = template.filter((it) => it.type === "workout").slice().sort((a, b) => a.day - b.day);
  if (!items.length) return done;

  const keyForDay = (programDay) => {
    const d = parseDateKey(startDate);
    d.setDate(d.getDate() + (programDay - 1));
    return dateKey(d);
  };
  // One id set per slot rather than one per comparison: this runs on every
  // render of Home and the Calendar.
  const idsBySlot = new Map();
  const idsFor = (slotId) => {
    if (!idsBySlot.has(slotId)) {
      const ids = new Set(workoutsForSlot(slotId).map((c) => c.id));
      ids.add(slotId);
      idsBySlot.set(slotId, ids);
    }
    return idsBySlot.get(slotId);
  };
  const matches = (c, slotId) => idsFor(slotId).has(c.workoutId) || c.slotId === slotId;

  const used = new Set();
  const take = (item, from, to) => {
    const hit = COMPLETIONS.find((c) => !used.has(c.id) && c.date >= from && c.date <= to
      && matches(c, item.workoutId));
    if (!hit) return false;
    used.add(hit.id);
    done.set(item.day, hit);
    return true;
  };

  // Pass one: done on the day it was meant to be done — or on the day it was
  // moved to, which may be outside that week entirely.
  items.forEach((item) => {
    const moved = moveForProgramDay(item.day);
    const on = moved ? moved.date : keyForDay(item.day);
    take(item, on, on);
  });
  // Pass two: anywhere else in the same programme week.
  items.forEach((item) => {
    if (done.has(item.day)) return;
    const weekFirst = (Math.ceil(item.day / 7) - 1) * 7 + 1;
    take(item, keyForDay(weekFirst), keyForDay(weekFirst + 6));
  });
  // Pass three: done EARLY, in the week before it was scheduled. Runs last so
  // that every slot which can be filled from its OWN week already has been —
  // a session only reaches back a week if nothing in its own week wanted it.
  items.forEach((item) => {
    if (done.has(item.day)) return;
    const weekFirst = (Math.ceil(item.day / 7) - 1) * 7 + 1;
    if (weekFirst <= 1) return; // nothing is scheduled before week one
    take(item, keyForDay(weekFirst - 7), keyForDay(weekFirst - 1));
  });
  return done;
}

function memberProgramPosition() {
  const m = CURRENT_MEMBER;
  if (m.scheduleType !== "structured" || !m.startDate) return null;
  const template = SCHEDULE_TEMPLATES[m.programId] || [];
  if (!template.length) return null;

  const day = daysBetween(m.startDate, dateKey(new Date())) + 1;
  // The LAST DAY, not the number of items. template.length was right only
  // while every day held exactly one entry — which stopped being true on
  // 2026-10-10 when cardio and reminders could share a day with a workout.
  // An 8-week programme with 10 extra items read as 10 weeks: "Week 2 of 10",
  // a completion card that never came, and two weeks of empty days after the
  // programme had actually finished. Caught 2026-10-16 by the week-preview
  // button offering a Week 9 that does not exist.
  const totalDays = template.reduce((max, it) => Math.max(max, it.day || 0), 0);
  const totalWeeks = Math.ceil(totalDays / 7);
  // Clamped so a member who hasn't started, or who finished last month, still
  // gets a sensible week to look at rather than "Week 0" or "Week 12 of 8".
  const clampedDay = Math.min(Math.max(day, 1), totalDays);
  const week = Math.ceil(clampedDay / 7);
  const weekFirstDay = (week - 1) * 7 + 1;

  const weekItems = template.filter((it) => it.type === "workout" && it.day >= weekFirstDay && it.day <= weekFirstDay + 6);
  const dateForProgramDay = (pd) => {
    const d = parseDateKey(m.startDate);
    d.setDate(d.getDate() + (pd - 1));
    return d;
  };
  // One assignment for the whole programme, so the week count, the progress
  // percentage and the Calendar's ticks can never disagree (tester T-70).
  const doneByDay = scheduleCompletionMap(template, m.startDate);
  const doneThisWeek = weekItems.filter((it) => doneByDay.has(it.day)).length;

  const allWorkouts = template.filter((it) => it.type === "workout");
  const doneAll = allWorkouts.filter((it) => doneByDay.has(it.day)).length;

  return {
    day, clampedDay, totalDays, week, totalWeeks, weekFirstDay,
    // Shared with the Calendar and Home so every screen ticks the same days.
    doneByDay,
    weekStartDate: dateForProgramDay(weekFirstDay),
    scheduledThisWeek: weekItems.length,
    doneThisWeek,
    totalWorkouts: allWorkouts.length,
    doneAll,
    percentComplete: allWorkouts.length ? Math.round((doneAll / allWorkouts.length) * 100) : 0,
    notStarted: day < 1,
    finished: day > totalDays,
    endDate: dateForProgramDay(totalDays),
  };
}

function renderWeekGrid() {
  const today = new Date();
  // A structured member's strip follows their program week (days 8–14 of an
  // 8-week plan), not Sun–Sat — otherwise it straddles two program weeks and
  // disagrees with the "Week 2" language on every workout title.
  const pos = memberProgramPosition();
  const start = pos ? pos.weekStartDate : startOfWeek(today);
  const byDate = completionsByDate();
  let html = "";
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    html += renderDayCell(d, byDate, today, true);
  }
  return html;
}

function renderMonthGrid() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const byDate = completionsByDate();
  let html = "";
  // Leading blanks before the 1st. Monday-first, so the columns line up with
  // every other week view in the app rather than being the one grid still
  // reading Sunday-first.
  const lead = (first.getDay() + 6) % 7;
  for (let i = 0; i < lead; i++) html += `<div class="cal-day empty"></div>`;
  for (let day = 1; day <= daysInMonth; day++) html += renderDayCell(new Date(year, month, day), byDate, today);
  return html;
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Bar chart (2026-08-11) — was a plain text list ("January — 3 workouts").
// Same monthly counts, just plotted instead of printed. Single series (one
// hue, no legend needed per the dataviz skill's rules), current month
// picked out in --ink so "where am I now" is legible at a glance, direct
// value labels above each bar instead of a hover tooltip (this is a
// touch-only mobile surface — hover doesn't apply here).
function renderYearChart() {
  const today = new Date();
  const counts = new Array(12).fill(0);
  COMPLETIONS.forEach((c) => {
    // parseDateKey, not new Date(c.date) — the latter parses "YYYY-MM-DD" as
    // UTC midnight and can roll the date (and so the month) back a day in
    // timezones behind UTC. Same bug class fixed elsewhere via dateKey().
    const d = parseDateKey(c.date);
    if (d.getFullYear() === today.getFullYear()) counts[d.getMonth()]++;
  });

  const max = Math.max(1, ...counts);
  const barW = 18, gap = 8, chartH = 90, labelH = 16, valueH = 14;
  const width = 12 * (barW + gap) - gap;

  const bars = counts.map((count, i) => {
    const barH = count === 0 ? 0 : Math.max(6, Math.round((count / max) * chartH));
    const x = i * (barW + gap);
    const y = valueH + (chartH - barH);
    const isCurrentMonth = i === today.getMonth();
    return `
      <rect class="year-chart-bar${isCurrentMonth ? " current" : ""}" x="${x}" y="${y}" width="${barW}" height="${barH}" rx="3" />
      ${count > 0 ? `<text class="year-chart-value" x="${x + barW / 2}" y="${valueH + (chartH - barH) - 4}" text-anchor="middle">${count}</text>` : ""}
      <text class="year-chart-label${isCurrentMonth ? " current" : ""}" x="${x + barW / 2}" y="${valueH + chartH + 12}" text-anchor="middle">${MONTH_ABBR[i]}</text>
    `;
  }).join("");

  return `<svg aria-hidden="true" class="year-chart" viewBox="0 0 ${width} ${valueH + chartH + labelH}" role="img" aria-label="Workouts completed per month this year">${bars}</svg>`;
}

// Home's "This Week" snapshot (2026-08-10) — a copy of the Progress tab's
// Week calendar, week-only (no Month/Year toggle), plus a 3-stat row Chris
// asked to add underneath: workouts done, stretch & core sessions, and
// cardio sessions. Same category buckets renderProgressTab() uses, just
// always scoped to this week regardless of the Progress tab's own range
// toggle.
//
// All three are plain counts. This one used to read "4/3" against a weekly
// target, which was Burn Club's cadence hardcoded for everyone and read as
// nonsense for a member on a different program — dropped entirely rather
// than made per-program, since Chris wanted the number to be unambiguous
// (2026-08-13).

// A finished programme replaces the week snapshot instead of sitting beside
// it (2026-08-23). The snapshot clamps to the last week, so without this a
// member who finished in May still sees "Week 8 · Day 7" and "0/6 Done This
// Week" — an active week they look like they're failing, forever.
// Longest run of consecutive days with any completion, inside the programme's
// own window. Not currentStreak(), which is anchored to today and would read
// 0 for anyone who finished a while ago.
function longestStreakBetween(startKey, endKey) {
  const days = [...new Set(COMPLETIONS.map((c) => c.date))]
    .filter((d) => d >= startKey && d <= endKey)
    .sort();
  let best = 0, run = 0, prev = null;
  days.forEach((d) => {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    prev = d;
    if (run > best) best = run;
  });
  return best;
}

function formatTrainingTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

// {placeholder} -> value. An unknown placeholder is left as written rather
// than blanked, so a typo in Settings shows up as "{weks}" on the card
// instead of silently swallowing the word.
function fillCopyTemplate(template, vars) {
  return String(template || "").replace(/\{(\w+)\}/g, (whole, key) => (key in vars ? vars[key] : whole));
}

function renderProgramComplete(pos) {
  const card = document.getElementById("program-complete");
  const snapshot = document.getElementById("home-week-snapshot");
  if (!card || !snapshot) return false;
  const done = !!(pos && pos.finished);
  card.style.display = done ? "block" : "none";
  snapshot.style.display = done ? "none" : "";
  if (!done) return false;

  // Every word on this card is Chris's to reword (Admin -> Settings ->
  // Member-Facing Copy); only the member's own numbers are computed. The
  // headline and subline take placeholders because they name the member's
  // program and dates — see fillCopyTemplate().
  //
  // The default headline is "Your 8 weeks are up", not "You finished" (Chris,
  // 2026-08-23): the card fires on the calendar, not on effort, so a member
  // who trained twice would have been congratulated for finishing. If that
  // wording is ever changed here, that's the reasoning it's changing away
  // from.
  const pc = APP_SETTINGS.copy.programComplete;
  // Year included deliberately: this can be read months or years after the
  // fact, and "Aug 23" alone is ambiguous once a year has turned over.
  const ended = pos.endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const vars = { weeks: pos.totalWeeks, program: CURRENT_MEMBER.program, date: ended };

  // One week gets its own headline, because "Your 1 weeks are up" is what the
  // eight-week wording produces for it (tester T-71). An empty one means the
  // coach wants the ordinary headline, and a settings record saved before this
  // existed has no titleOne at all — mergeAppSettings fills it from the
  // default, and this falls back anyway.
  const headline = pos.totalWeeks === 1 && (pc.titleOne || "").trim() ? pc.titleOne : pc.title;
  document.getElementById("program-complete-title").textContent = fillCopyTemplate(headline, vars);
  document.getElementById("program-complete-sub").textContent = fillCopyTemplate(pc.sub, vars);
  document.getElementById("program-complete-eyebrow").textContent = pc.eyebrow;
  document.getElementById("program-complete-cta").textContent = pc.cta;
  document.getElementById("program-complete-note").textContent = pc.note;

  // Three stats that each say something different. The old set repeated
  // itself: "8 Weeks" was already in the sentence above, and "63% of the
  // plan" is "30/48" a second time.
  const startKey = CURRENT_MEMBER.startDate;
  const endKey = dateKey(pos.endDate);
  const inProgram = COMPLETIONS.filter((c) => c.date >= startKey && c.date <= endKey);
  const minutes = inProgram.reduce((sum, c) => sum + (c.minutes || 0), 0);
  document.getElementById("pc-workouts").textContent = `${pos.doneAll}/${pos.totalWorkouts}`;
  document.getElementById("pc-time").textContent = formatTrainingTime(minutes);
  document.getElementById("pc-streak").textContent = longestStreakBetween(startKey, endKey);
  return true;
}

function renderHomeWeekSnapshot() {
  const grid = document.getElementById("home-week-grid");
  if (!grid) return;
  const finishedPos = memberProgramPosition();
  if (renderProgramComplete(finishedPos)) return;
  grid.innerHTML = renderWeekGrid();

  // Structured members get program-shaped numbers instead. "Stretch & Core"
  // and "Cardio Sessions" are Burn Club's content split — a Fit & Functional
  // member has neither, so both sat at a permanent 0 (2026-08-19).
  const pos = memberProgramPosition();
  const titleEl = document.getElementById("home-week-title");
  if (pos) {
    // Week and day together (2026-08-19, Chris) — the week says where they are
    // in the plan, the day says where they are inside the week.
    const dayOfWeek = pos.clampedDay - pos.weekFirstDay + 1;
    if (titleEl) titleEl.textContent = pos.notStarted ? "Your Program" : `Week ${pos.week} · Day ${dayOfWeek}`;
    setWeekStat("home-week-circuits", pos.week, `of ${pos.totalWeeks} Weeks`);
    setWeekStat("home-week-stretch-core", `${pos.doneThisWeek}/${pos.scheduledThisWeek}`, "Done This Week");
    setWeekStat("home-week-cardio", `${pos.percentComplete}%`, "Program Complete");
    return;
  }
  if (titleEl) titleEl.textContent = "This Week";
  setWeekStat("home-week-circuits", null, "Workouts Done");
  setWeekStat("home-week-stretch-core", null, "Stretch & Core");
  setWeekStat("home-week-cardio", null, "Cardio Sessions");

  const items = completionsInRange("week");
  let circuits = 0, stretchCore = 0, cardio = 0;
  items.forEach((c) => {
    const bucket = statsBucket(c.category);
    if (bucket === "circuit") circuits++;
    else if (bucket === "stretch" || bucket === "core-burn") stretchCore++;
    else if (bucket === "cardio-activity") cardio++;
  });
  document.getElementById("home-week-circuits").textContent = circuits;
  document.getElementById("home-week-stretch-core").textContent = stretchCore;
  document.getElementById("home-week-cardio").textContent = cardio;
}

// The three tiles are shared between both program shapes, so the label moves
// with the number rather than being fixed in the markup.
function setWeekStat(numId, value, label) {
  const numEl = document.getElementById(numId);
  if (!numEl) return;
  if (value !== null) numEl.textContent = value;
  const labelEl = numEl.parentElement.querySelector(".stat-label");
  if (labelEl) labelEl.textContent = label;
}

// Donut, 4 categorical series in a fixed hue order (2026-08-11) — Workouts/
// Stretch/Core-Burn/Cardio, same counts the stat tiles above already show,
// just as a shape instead of 4 separate numbers. Always has a legend (the
// dataviz skill's rule for 2+ series) with direct counts since 4 series is
// within the "≤4 also direct-labeled" allowance. Empty state (no data yet
// this range) shows a flat grey ring rather than a broken/invisible chart.
const WORKOUT_MIX_SEGMENTS = [
  { key: "workouts", label: "Workouts", countKey: "circuit" },
  { key: "stretch", label: "Stretch", countKey: "stretch" },
  { key: "core-burn", label: "Core-Burn", countKey: "core-burn" },
  { key: "cardio", label: "Cardio", countKey: "cardio-activity" },
];

function renderWorkoutMixDonut(counts) {
  const segments = WORKOUT_MIX_SEGMENTS.map((s) => ({ ...s, value: counts[s.countKey] || 0 }));
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const r = 40, cx = 50, cy = 50, strokeWidth = 16;
  const circumference = 2 * Math.PI * r;
  const gap = 3;

  let ringHtml;
  if (total === 0) {
    ringHtml = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" class="donut-empty-ring" stroke-width="${strokeWidth}" />`;
  } else {
    let offset = 0;
    ringHtml = segments.filter((s) => s.value > 0).map((s) => {
      const frac = s.value / total;
      const segLen = Math.max(frac * circumference - gap, 0);
      const dash = `${segLen} ${circumference - segLen}`;
      const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" class="donut-seg donut-seg-${s.key}" stroke-width="${strokeWidth}" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" />`;
      offset += frac * circumference;
      return el;
    }).join("");
  }

  const legend = segments.map((s) => `
    <div class="donut-legend-row">
      <span class="donut-legend-dot donut-seg-${s.key}"></span>
      <span class="donut-legend-label">${s.label}</span>
      <span class="donut-legend-count">${s.value}</span>
    </div>
  `).join("");

  return `
    <div class="workout-mix-donut-wrap">
      <svg aria-hidden="true" class="workout-mix-donut" viewBox="0 0 100 100" role="img" aria-label="Breakdown of workout types this period">
        ${ringHtml}
        <text x="50" y="46" text-anchor="middle" class="donut-center-num">${total}</text>
        <text x="50" y="60" text-anchor="middle" class="donut-center-label">Total</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    </div>
  `;
}

// Burn totals (2026-12-01) — was two 132px circles. They were the only data
// block on the Progress tab with no card and no heading, and the only place in
// the app using a circle stat, so they read as a foreign object between two
// cards. Now they use the app's one stat vocabulary (.today-stat, as on Home
// and the end-of-workout screen) inside the same card as every sibling
// section. Covers Burn Minutes + Calories Burned; the 4 session counts are in
// the Workout Mix donut above. Calories keeps the wearable gate the old
// stat-calories-card tile had.
//
// The heading follows the range toggle, which the circles never did: a member
// looking at the two numbers had no way to tell whether they were a week or a
// year without scrolling back up to the toggle.
function statPercentChange(current, previous) {
  if (previous === 0) return current === 0 ? null : Infinity; // Infinity = "new" (no prior baseline to compare)
  return Math.round(((current - previous) / previous) * 100);
}

// Home's delta vocabulary, not the circles' own (2026-12-01): "+12%", "-8%",
// "even", riding alongside the number rather than under it. Drops two of the
// ▲▼ glyphs on the way — the sign already says the direction.
//
// No baseline at all renders nothing. The circles said "No prior data", but
// that is a sentence where a number should be, and it was the widest thing in
// the bubble; absence reads as absence.
function renderStatDelta(pct, periodLabel) {
  if (pct === null) return "";
  const title = ` title="vs ${periodLabel}"`;
  if (pct === Infinity) return `<span class="today-stat-delta tone-up"${title}>new</span>`;
  if (pct === 0) return `<span class="today-stat-delta tone-flat"${title}>even</span>`;
  const sign = pct > 0 ? "+" : "";
  return `<span class="today-stat-delta tone-${pct > 0 ? "up" : "down"}"${title}>${sign}${pct}%</span>`;
}

function burnTotalsHeading(range) {
  return range === "week" ? "This Week" : range === "month" ? "This Month" : "This Year";
}

function renderBurnTotals(minutes, calories) {
  const prevItems = completionsInPreviousRange(progressRange);
  let prevMinutes = 0, prevCalories = 0;
  prevItems.forEach((c) => {
    prevMinutes += c.minutes || 0;
    prevCalories += c.caloriesBurned || 0;
  });
  const showCalories = !!WEARABLE.provider;
  const periodLabel = progressRange === "week" ? "last week" : progressRange === "month" ? "last month" : "last year";

  return `
    <div class="today-stats-row burn-totals-row">
      <div class="today-stat"><span class="today-stat-icon">${ICON_CLOCK}</span><div><p class="today-stat-num">${minutes}${renderStatDelta(statPercentChange(minutes, prevMinutes), periodLabel)}</p><p class="today-stat-label">Burn Minutes</p></div></div>
      ${showCalories ? `
        <div class="today-stat"><span class="today-stat-icon">${ICON_FLAME}</span><div><p class="today-stat-num">${calories.toLocaleString()}${renderStatDelta(statPercentChange(calories, prevCalories), periodLabel)}</p><p class="today-stat-label">Calories Burned</p></div></div>
      ` : ""}
    </div>
    <p class="burn-totals-caption">vs ${periodLabel}</p>
  `;
}

// ---------------- Nutrition targets (2026-10-19) ----------------
// Chris: "I do not want to be a food tracker whatsoever. I want the member to
// see targets, and if we can influence people to track ... when they are
// tracking, they are at the same time learning more about food, serving
// sizes, where calories come from."
//
// So: four numbers, a line from the coach, and a daily yes/no about whether
// they tracked — somewhere else. No meals, no foods, no entries.

// Ten, not fourteen (2026-10-19, Chris: "14 days is too much, lets see 10
// and go from there"). Wider dots, and a row you can count at a glance
// instead of one you have to measure.
const NUTRITION_DAYS = 10;

let NUTRITION_TARGETS = null;   // what the coach set, or null if nothing set
let NUTRITION_LOG = {};         // { "YYYY-MM-DD": { tracked, hit_targets } }

const NUTRITION_DEMO_TARGETS = {
  calories: 2100, protein_g: 165, carbs_g: 190, fat_g: 65,
  note: "Protein first — hit that number every day. Carbs around training, fat fills the rest.",
};

async function loadNutrition() {
  // The demo shows the card with plausible numbers; a real session reads the
  // coach's. A member with no targets set sees nothing at all, which is the
  // point of the nulls in member_nutrition.
  if (isDemoSession()) {
    NUTRITION_TARGETS = NUTRITION_DEMO_TARGETS;
    NUTRITION_LOG = buildDemoNutritionLog();
    renderNutritionCards();
    return;
  }
  if (typeof fetchNutritionTargets !== "function") return;
  const since = new Date();
  since.setDate(since.getDate() - (NUTRITION_DAYS - 1));
  const [targets, log] = await Promise.all([
    fetchNutritionTargets(),
    fetchNutritionLog(dateKey(since)),
  ]);
  NUTRITION_TARGETS = targets;
  NUTRITION_LOG = {};
  log.forEach((row) => { NUTRITION_LOG[row.log_date] = row; });
  renderNutritionCards();
}

// A fortnight of plausible marks so the demo's dot row is not empty. Seeded
// off the day offset rather than random, so a screenshot taken today still
// matches one taken next week.
function buildDemoNutritionLog() {
  const out = {};
  for (let i = 1; i < NUTRITION_DAYS; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const tracked = (i * 7) % 10 > 2;
    out[dateKey(d)] = { tracked, hit_targets: tracked ? (i * 3) % 10 > 3 : null };
  }
  return out;
}

function nutritionMarkFor(key) {
  return NUTRITION_LOG[key] || { tracked: false, hit_targets: null };
}

// Oldest first, today last — same direction as reading.
function nutritionRecentDays() {
  const out = [];
  for (let i = NUTRITION_DAYS - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    out.push({ key, date: d, isToday: i === 0, ...nutritionMarkFor(key) });
  }
  return out;
}

function nutritionCardHtml() {
  const t = NUTRITION_TARGETS;
  const todayKey = dateKey(new Date());
  const today = nutritionMarkFor(todayKey);
  const macro = (label, value, unit) =>
    value || value === 0
      ? `<div class="nutrition-macro">
           <p class="nutrition-macro-num">${esc(String(value))}<span class="nutrition-macro-unit">${unit}</span></p>
           <p class="nutrition-macro-label">${label}</p>
         </div>`
      : "";
  const days = nutritionRecentDays().map((d) => {
    // Three states, and they are genuinely different: didn't track, tracked
    // but missed, tracked and hit. A missed day is not a blank — blank is a
    // day that has not happened yet or was never answered.
    const state = !d.tracked ? "none" : d.hit_targets ? "hit" : "tracked";
    return `<span class="nutrition-dot is-${state} ${d.isToday ? "is-today" : ""}"
                  title="${esc(d.date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }))}"></span>`;
  }).join("");

  return `
    <div class="section-head">
      <span class="section-icon nutrition-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-3.9 0-6.5-3.4-6.5-7.4 0-3.2 2-5.6 4.3-5.6 1.2 0 1.8.5 2.2.5s1-.5 2.4-.5c2.2 0 4.1 2.2 4.1 5.4C18.5 17.5 15.9 21 12 21z"/><path d="M12 7.6c0-2 1.5-3.6 3.4-3.8"/></svg></span>
      <h2 class="home-section-title has-icon">Your Targets</h2>
    </div>
    <div class="nutrition-macros">
      ${macro("Calories", t.calories, "")}
      ${macro("Protein", t.protein_g, "g")}
      ${macro("Carbs", t.carbs_g, "g")}
      ${macro("Fat", t.fat_g, "g")}
    </div>
    ${t.note ? `<p class="nutrition-note">${esc(t.note)}</p>` : ""}
    <div class="nutrition-track">
      <div class="nutrition-ask">
        <p class="nutrition-ask-q">Tracked your food today?</p>
        <div class="nutrition-choices">
          <button type="button" class="nutrition-choice ${today.tracked ? "is-on" : ""}" data-track="yes">Yes</button>
          <button type="button" class="nutrition-choice ${!today.tracked && NUTRITION_LOG[todayKey] ? "is-on" : ""}" data-track="no">Not today</button>
        </div>
      </div>
      ${today.tracked ? `
        <div class="nutrition-ask">
          <p class="nutrition-ask-q">Hit your targets?</p>
          <div class="nutrition-choices">
            <button type="button" class="nutrition-choice ${today.hit_targets === true ? "is-on" : ""}" data-hit="yes">Yes</button>
            <button type="button" class="nutrition-choice ${today.hit_targets === false ? "is-on" : ""}" data-hit="no">Not quite</button>
          </div>
        </div>` : ""}
      <div class="nutrition-dots" aria-label="Your last ${NUTRITION_DAYS} days">${days}</div>
    </div>`;
}

// Both training tabs get the same card. They are mutually exclusive per
// member, so this fills whichever one that member actually has.
function renderNutritionCards() {
  ["nutrition-card-program", "nutrition-card-calendar"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    // No targets set means no card. A coach who has not set someone up yet
    // should not leave them looking at four dashes.
    if (!NUTRITION_TARGETS) { el.hidden = true; el.innerHTML = ""; return; }
    el.innerHTML = nutritionCardHtml();
    el.hidden = false;
    el.querySelectorAll("[data-track]").forEach((b) => {
      b.addEventListener("click", () => setNutritionMark(b.dataset.track === "yes", null));
    });
    el.querySelectorAll("[data-hit]").forEach((b) => {
      b.addEventListener("click", () => setNutritionMark(true, b.dataset.hit === "yes"));
    });
  });
}

function setNutritionMark(tracked, hitTargets) {
  const key = dateKey(new Date());
  const prev = nutritionMarkFor(key);
  // Answering "yes" again must not wipe an answer already given to the second
  // question — only a switch to "not today" clears it, because the question
  // stops applying.
  const hit = tracked ? (hitTargets === null ? prev.hit_targets ?? null : hitTargets) : null;
  NUTRITION_LOG[key] = { tracked, hit_targets: hit };
  renderNutritionCards();
  if (!isDemoSession() && AUTH_MEMBER && typeof saveNutritionMark === "function") {
    // Not awaited: the tap has already been answered on screen, and a slow
    // network must not make a yes/no feel broken.
    saveNutritionMark(AUTH_MEMBER.id, key, tracked, hit);
  }
}

function renderProgressTab() {
  const items = completionsInRange(progressRange);
  const counts = { circuit: 0, stretch: 0, "core-burn": 0, "cardio-activity": 0 };
  let minutes = 0;
  let calories = 0;
  items.forEach((c) => {
    // Cardio-log entries get their own "Cardio Sessions" bucket (2026-08-09)
    // instead of folding into "Workouts Done".
    const bucket = statsBucket(c.category);
    counts[bucket] = (counts[bucket] || 0) + 1;
    minutes += c.minutes || 0;
    calories += c.caloriesBurned || 0;
  });
  document.getElementById("workout-mix-donut").innerHTML = renderWorkoutMixDonut(counts);
  document.getElementById("burn-totals").innerHTML = renderBurnTotals(minutes, calories);
  document.getElementById("burn-totals-title").textContent = burnTotalsHeading(progressRange);

  // Rendered from settings rather than left in the markup (2026-10-17): it is
  // the closing line of the page and the one bit of member-facing copy that
  // used to need a deploy to change. textContent, not innerHTML — this string
  // comes from an editable field, and the day it holds an apostrophe or an
  // ampersand it should read as one, not break the card.
  const motivation = document.getElementById("progress-motivation-text");
  if (motivation) motivation.textContent = APP_SETTINGS.copy.motivation || "";
  const motivationCard = document.getElementById("progress-motivation");
  // An empty quote hides the card instead of leaving a coloured blank — a
  // coach who clears the field means "no quote", not "a quote with nothing
  // in it".
  if (motivationCard) motivationCard.hidden = !(APP_SETTINGS.copy.motivation || "").trim();

  const streak = currentStreak();
  document.getElementById("progress-streak-num").textContent = `${streak} Day Streak`;
  document.getElementById("progress-streak-sub").textContent =
    streak > 0 ? "Keep it going — don't break the chain" : "Complete a workout today to start a streak";

  document.querySelectorAll(".range-btn").forEach((b) => b.classList.toggle("active", b.dataset.range === progressRange));

  const section = document.getElementById("progress-calendar-section");
  if (progressRange === "week") {
    section.innerHTML = `<h2 class="home-section-title">This Week</h2><div class="calendar-grid">${renderWeekGrid()}</div>`;
  } else if (progressRange === "month") {
    section.innerHTML = `<h2 class="home-section-title">This Month</h2><div class="calendar-grid">${renderMonthGrid()}</div>`;
  } else {
    section.innerHTML = `<h2 class="home-section-title">This Year</h2>${renderYearChart()}`;
  }

  renderBenchmarkList();
}

// ---------------- Benchmarks ----------------

function benchmarkResults(benchmarkId) {
  return BENCHMARK_RESULTS.filter((r) => r.benchmarkId === benchmarkId).sort((a, b) => (a.date < b.date ? -1 : 1));
}

// "rounds" -> "8 rounds"; "time" (seconds) -> "3:57.5"
// Three score types, two shapes (2026-10-21). `rounds` and `reps` are the same
// number counted differently — more is better and only the word changes, which
// is why admin's picker has always lumped them together ("rounds or reps (more
// is better)"). `time` is the odd one: fewer seconds is better, and it is
// entered and shown as min:sec.
//
// `weight` is in the server's check constraint but deliberately NOT offered
// (2026-10-21). A weight benchmark is a 1RM test, which is a Personal Best
// with a date on it — and Chris already decided PRs are member-curated rather
// than a wall of numbers. It also scores one lift where every other type
// scores a whole workout, and it would force the unit question the player has
// so far avoided (the field just says "Weight used").
function benchmarkLowerIsBetter(benchmark) {
  return benchmark.scoreType === "time";
}

// The unit word, singular. Anything that isn't `time` or `reps` counts rounds,
// so an unrecognised type reads as a count rather than being mangled into a
// clock — which is the way round that fails safely.
function benchmarkUnit(benchmark) {
  return benchmark.scoreType === "reps" ? "rep" : "round";
}

function formatBenchmarkScore(benchmark, score) {
  if (benchmark.scoreType === "time") {
    const mins = Math.floor(score / 60);
    const secs = score - mins * 60;
    const secsStr = Number.isInteger(secs) ? String(secs).padStart(2, "0") : secs.toFixed(1).padStart(4, "0");
    return `${mins}:${secsStr}`;
  }
  const unit = benchmarkUnit(benchmark);
  return `${score} ${unit}${score === 1 ? "" : "s"}`;
}

// Improvement since the first attempt: more rounds is better, less time is
// better — "best" is always at least as good as "beginning" by construction
// (it's computed across the same result set), so this never needs to show
// a regression, only "+2 rounds" / "−12.5 sec" / no change yet.
function formatBenchmarkDelta(benchmark, beginning, best) {
  const delta = best - beginning;
  if (delta === 0) return null;
  if (benchmarkLowerIsBetter(benchmark)) return `−${Math.abs(delta)} sec`;
  const unit = benchmarkUnit(benchmark);
  return `+${delta} ${unit}${delta === 1 ? "" : "s"}`;
}

function renderBenchmarkCard(benchmark) {
  const results = benchmarkResults(benchmark.id);
  // A benchmark backed by a workout retests THROUGH that workout; one that
  // isn't is a number the member types in. The card says which, so tapping it
  // is never a surprise.
  const action = circuitForBenchmark(benchmark.id) ? "Retest" : "Log result";
  const nameBlock = `
    <p class="benchmark-name">${esc(benchmark.name)}</p>
    <p class="benchmark-subtitle">${esc(benchmark.subtitle)}</p>
  `;
  const actionLine = `<span class="benchmark-action">${action} ›</span>`;

  if (results.length === 0) {
    return `
      <button class="benchmark-card" type="button" data-benchmark-id="${esc(benchmark.id)}">
        ${nameBlock}
        <div class="benchmark-bottom">
          <span class="benchmark-baseline-tag">Not yet tested</span>
          ${actionLine}
        </div>
      </button>
    `;
  }

  const beginning = results[0].score;
  const scores = results.map((r) => r.score);
  // Direction is decided by "is lower better", not by naming one type that
  // goes up: the old test was `=== "rounds" ? max : min`, which would have
  // quietly taken the MINIMUM of a reps benchmark.
  const best = benchmarkLowerIsBetter(benchmark) ? Math.min(...scores) : Math.max(...scores);
  const delta = formatBenchmarkDelta(benchmark, beginning, best);

  const footer =
    results.length === 1
      ? `<span class="benchmark-baseline-tag">Baseline set — retest to track improvement</span>`
      : delta
      ? `<span class="benchmark-delta">${delta} since your first test</span>`
      : `<span class="benchmark-baseline-tag">No change yet — keep retesting</span>`;

  // WHEN the best was set (2026-10-21, Chris). A number with no date behind it
  // can't be read: "8 rounds, +2 since your first test" means something very
  // different if the 8 was last week or two years ago. The date of the BEST
  // result, not the latest — it's the number printed above it.
  const bestResult = results.filter((r) => r.score === best).pop();

  return `
    <button class="benchmark-card" type="button" data-benchmark-id="${esc(benchmark.id)}">
      ${nameBlock}
      <div class="benchmark-bottom">
        <span class="benchmark-best">${formatBenchmarkScore(benchmark, best)}</span>
        <span class="benchmark-when">${formatShortDate(bestResult.date)}</span>
        ${footer}
        ${actionLine}
      </div>
    </button>
  `;
}

function renderBenchmarkList() {
  const list = document.getElementById("benchmark-list");
  // A program with no benchmarks used to render an empty blue card with a
  // title and nothing under it. Hiding the whole card isn't the answer either
  // — it's the blue one Chris deliberately put between the two white ones
  // (2026-10-18, "the card that can take a colour"), so removing it leaves two
  // plain cards butted together. An empty state keeps the page's rhythm.
  if (!BENCHMARKS.length) {
    list.classList.add("is-empty");
    list.innerHTML = `<p class="benchmark-empty">No benchmarks on your program yet — your coach sets these up as repeatable tests, so you can see progress over months rather than workouts.</p>`;
    return;
  }
  list.classList.remove("is-empty");
  list.innerHTML = BENCHMARKS.map(renderBenchmarkCard).join("");
  list.querySelectorAll("[data-benchmark-id]").forEach((btn) => {
    btn.addEventListener("click", () => openBenchmarkAction(btn.dataset.benchmarkId));
  });
}

// ---- Self-testing a benchmark (2026-10-21) --------------------------------
// Until now a benchmark could only be scored by finishing a workout tagged
// with it, which left the useful ones unreachable: a 500m sprint or a mile run
// isn't a workout the app can pace, so there was no way to record one at all.

// The workout that IS this benchmark, within the member's own program. Scoped
// to the program deliberately — two programs can tag their own workouts
// against benchmark ids of their own, and a member should only ever be sent to
// theirs.
function circuitForBenchmark(benchmarkId) {
  return CIRCUITS.find(
    (c) => c.isBenchmark && c.benchmarkId === benchmarkId && c.programId === CURRENT_MEMBER.programId
  ) || null;
}

let benchmarkLogId = null;
let benchmarkRetestCircuitId = null;

// Every result, newest first, with the best one marked. The card only has room
// for one number and one date; this is where a member checks whether they have
// actually been retesting, and how long ago.
function renderBenchmarkHistory(benchmark) {
  const host = document.getElementById("benchmark-log-history");
  const results = benchmarkResults(benchmark.id);
  if (!results.length) {
    host.innerHTML = "";
    host.style.display = "none";
    return;
  }
  const scores = results.map((r) => r.score);
  const best = benchmarkLowerIsBetter(benchmark) ? Math.min(...scores) : Math.max(...scores);
  host.style.display = "";
  host.innerHTML = `
    <p class="benchmark-history-head">Your results</p>
    <div class="benchmark-history-list">
      ${[...results].reverse().map((r) => `
        <div class="benchmark-history-row${r.score === best ? " is-best" : ""}">
          <span class="benchmark-history-date">${formatShortDate(r.date)}</span>
          <span class="benchmark-history-score">${formatBenchmarkScore(benchmark, r.score)}</span>
        </div>
      `).join("")}
    </div>
  `;
}

function openBenchmarkAction(benchmarkId) {
  const benchmark = BENCHMARKS.find((b) => b.id === benchmarkId);
  if (!benchmark) return;
  const circuit = circuitForBenchmark(benchmarkId);
  benchmarkLogId = benchmarkId;
  benchmarkRetestCircuitId = circuit ? circuit.id : null;

  document.getElementById("benchmark-log-title").textContent = benchmark.name;
  renderBenchmarkHistory(benchmark);
  const fields = document.getElementById("benchmark-log-fields");
  const retest = document.getElementById("benchmark-retest-actions");

  if (circuit) {
    // No number to type: the workout's own completion screen asks for the
    // score, which keeps one prompt rather than two that could disagree.
    document.getElementById("benchmark-log-sub").textContent =
      `Retesting runs the full workout — ${circuit.title}. You'll be asked for your score at the end.`;
    fields.style.display = "none";
    retest.style.display = "flex";
  } else {
    document.getElementById("benchmark-log-sub").textContent =
      `${benchmark.subtitle} — test it whenever you like and record what you got.`;
    fields.style.display = "";
    retest.style.display = "none";

    const countBased = !benchmarkLowerIsBetter(benchmark);
    document.getElementById("benchmark-log-count-field").style.display = countBased ? "" : "none";
    document.getElementById("benchmark-log-time-field").style.display = countBased ? "none" : "";
    document.getElementById("benchmark-log-count-label").textContent =
      benchmark.scoreType === "reps" ? "Reps completed" : "Rounds completed";
    document.getElementById("benchmark-log-count").value = "";
    document.getElementById("benchmark-log-min").value = "";
    document.getElementById("benchmark-log-sec").value = "";
  }

  showOverlay("benchmark-log-overlay");
}

function closeBenchmarkLog() {
  document.getElementById("benchmark-log-overlay").classList.remove("visible");
  benchmarkLogId = null;
  benchmarkRetestCircuitId = null;
}

// Straight to the workout's detail screen rather than into the player: that
// screen is where Start lives, and it shows the blocks first, which is what
// Chris asked for ("pop up to the actual workout where they can press start
// and go").
function startBenchmarkRetest() {
  const id = benchmarkRetestCircuitId;
  closeBenchmarkLog();
  if (id) openCircuit(id);
}

function saveBenchmarkLog() {
  const benchmark = BENCHMARKS.find((b) => b.id === benchmarkLogId);
  if (!benchmark) return;

  let score;
  if (!benchmarkLowerIsBetter(benchmark)) {
    const input = document.getElementById("benchmark-log-count");
    if (input.value.trim() === "") return;
    score = Number(input.value);
    if (isNaN(score) || score < 0) return;
  } else {
    const minInput = document.getElementById("benchmark-log-min");
    const secInput = document.getElementById("benchmark-log-sec");
    if (minInput.value.trim() === "" && secInput.value.trim() === "") return;
    score = (Number(minInput.value) || 0) * 60 + (Number(secInput.value) || 0);
    if (score <= 0) return;
  }

  // Same shape and same id prefix as a score saved from a finished workout:
  // sync keys on `id` as client_id, so a self-logged result travels on the
  // existing benchmarkResults store with no new plumbing.
  const logged = {
    id: `br-${Date.now()}`,
    benchmarkId: benchmark.id,
    benchmarkName: benchmark.name,
    date: dateKey(new Date()),
    score,
  };
  BENCHMARK_RESULTS.push(logged);
  BENCHMARK_RESULTS_TOUCHED.add(logged.id);
  saveBenchmarkResults();
  closeBenchmarkLog();
  renderBenchmarkList();
}

// Shows/configures the post-workout score prompt when the just-finished
// circuit is flagged as a benchmark (isBenchmark/benchmarkId, set by admin's
// workout builder) — hidden entirely for regular workouts.
// The round total the player already counted (2026-10-21).
//
// The +1 button kept a running tally on screen for the whole block and then
// the score prompt blanked the field and asked for it again from memory — on
// a benchmark AMRAP, the one number the whole test is about. It is prefilled
// here and still editable, because a miscount is the member's to correct.
//
// Only prefilled when the workout has exactly ONE AMRAP block: with two,
// "the" round count is ambiguous, and a guess sitting in the box is worse
// than an empty one.
function countedRoundsFor(circuit, roundsByBlock) {
  if (!roundsByBlock) return null;
  const amrapIndexes = (circuit.blocks || [])
    .map((b, i) => (b.type === "amrap" ? i : -1))
    .filter((i) => i >= 0);
  if (amrapIndexes.length !== 1) return null;
  const counted = roundsByBlock[amrapIndexes[0]];
  return counted ? counted : null;
}

function setupBenchmarkScoreSection(circuit, roundsByBlock) {
  const section = document.getElementById("benchmark-score-section");
  currentBenchmarkId = circuit.isBenchmark ? circuit.benchmarkId : null;
  const benchmark = currentBenchmarkId ? BENCHMARKS.find((b) => b.id === currentBenchmarkId) : null;

  if (!benchmark) {
    section.style.display = "none";
    return;
  }

  section.style.display = "";
  benchmarkScoreSaved = false;
  document.getElementById("benchmark-score-saved").style.display = "none";
  document.getElementById("benchmark-score-save-btn").style.display = "";
  document.getElementById("benchmark-score-min").value = "";
  document.getElementById("benchmark-score-sec").value = "";

  // rounds and reps share one integer field; only `time` wants min:sec.
  const countBased = !benchmarkLowerIsBetter(benchmark);
  const counted = countBased ? countedRoundsFor(circuit, roundsByBlock) : null;
  document.getElementById("benchmark-score-rounds").value = counted != null ? counted : "";

  const askCount = benchmark.scoreType === "reps"
    ? `${benchmark.name} — how many reps did you complete?`
    : `${benchmark.name} — how many rounds did you complete?`;
  document.getElementById("benchmark-score-label").textContent = countBased
    ? askCount
    : `${benchmark.name} — what was your finish time?`;
  document.getElementById("benchmark-score-rounds").placeholder = benchmark.scoreType === "reps" ? "Reps" : "Rounds";
  document.getElementById("benchmark-score-rounds-row").style.display = countBased ? "" : "none";
  document.getElementById("benchmark-score-time-row").style.display = countBased ? "none" : "";
}

function saveBenchmarkScore() {
  if (!currentBenchmarkId) return;
  if (benchmarkScoreSaved) return;
  const benchmark = BENCHMARKS.find((b) => b.id === currentBenchmarkId);
  if (!benchmark) return;

  let score;
  if (!benchmarkLowerIsBetter(benchmark)) {
    const input = document.getElementById("benchmark-score-rounds");
    if (input.value.trim() === "") return;
    score = Number(input.value);
    if (isNaN(score) || score < 0) return;
  } else {
    const minInput = document.getElementById("benchmark-score-min");
    const secInput = document.getElementById("benchmark-score-sec");
    if (minInput.value.trim() === "" && secInput.value.trim() === "") return;
    score = (Number(minInput.value) || 0) * 60 + (Number(secInput.value) || 0);
    if (score <= 0) return;
  }

  const logged = {
    id: `br-${Date.now()}`,
    benchmarkId: currentBenchmarkId,
    // Copied, not looked up (2026-10-21). Chris: deleting a benchmark should
    // take away the card, not the history. A result whose benchmark is gone
    // still has to be able to say what it was a result FOR — same reason
    // completions copy the workout title.
    benchmarkName: benchmark.name,
    date: dateKey(new Date()),
    score,
  };
  BENCHMARK_RESULTS.push(logged);
  BENCHMARK_RESULTS_TOUCHED.add(logged.id);
  benchmarkScoreSaved = true;
  saveBenchmarkResults();

  document.getElementById("benchmark-score-saved").style.display = "";
  document.getElementById("benchmark-score-save-btn").style.display = "none";
}

// ---------------- Challenges ----------------

function currentChallenge() {
  const today = dateKey(new Date());
  return CHALLENGES.find((c) => today >= c.startDate && today <= c.endDate) || null;
}

// "YYYY-MM-DD" parsed as local-time components, not new Date(str) — that
// parses as UTC midnight and can roll the day back a date in timezones
// behind UTC (same class of bug fixed elsewhere via dateKey()).
function parseDateKey(dateStr) {
  const k = dateKeyFrom(dateStr);
  // An Invalid Date is what a malformed string already produced here, so
  // callers see nothing new — only the throw is gone (tester T-15).
  if (!k) { reportBadDate("parseDateKey", dateStr); return new Date(NaN); }
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Habits count toward the challenge as a "perfect day" — all of the member's
// habits checked that date — worth the same points as one workout, rather
// than a smaller per-checkbox amount (2026-08-11, Chris's call via
// AskUserQuestion). Mirrors currentHabitStreak()'s all-habits-done check,
// just counted across a date range instead of a consecutive streak.
function perfectHabitDaysInRange(startDate, endDate) {
  if (MY_HABITS.length === 0) return 0;
  const cursor = parseDateKey(startDate);
  const end = parseDateKey(endDate);
  const today = new Date();
  let count = 0;
  while (cursor <= end && cursor <= today) {
    const key = dateKey(cursor);
    if (MY_HABITS.every((h) => isHabitCheckedOnDate(h, key))) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

// Real breakdown by source (2026-08-11) — was one flat count × pointsPerWorkout
// with no category split. Cardio-log entries and habit "perfect days" both
// score at the same per-workout rate; everything else in COMPLETIONS
// (circuit/previous-week/structured/stretch/core-burn) buckets as "workouts".
function challengePointsBreakdown(challenge) {
  const inRange = COMPLETIONS.filter((c) => c.date >= challenge.startDate && c.date <= challenge.endDate);
  const cardioCount = inRange.filter((c) => c.category === "cardio-activity").length;
  const workoutCount = inRange.length - cardioCount;
  const habitDays = perfectHabitDaysInRange(challenge.startDate, challenge.endDate);
  // Each source has its own value now (Admin -> Settings -> Challenge
  // Scoring). They all used to borrow the challenge's per-workout number,
  // which made a habit day worth as much as a full circuit.
  const workouts = workoutCount * challenge.pointsPerWorkout;
  const cardio = cardioCount * APP_SETTINGS.scoring.cardioPoints;
  const habits = habitDays * APP_SETTINGS.scoring.habitDayPoints;
  const adjustment = CURRENT_MEMBER.pointAdjustment || 0;
  return { workouts, cardio, habits, adjustment, total: workouts + cardio + habits + adjustment };
}

function challengePointsForMember(challenge) {
  return challengePointsBreakdown(challenge).total;
}

// Every 50 points is a "level" — shows how many members (seeded leaderboard
// + You) currently sit in each bracket (2026-08-11, replaces the
// always-visible leaderboard as the main at-a-glance view — Chris's members
// said a ranked leaderboard wasn't motivating for many of them). Level count
// scales with the highest score on the board, so it's never fewer levels
// than there are people to place.
function challengeLevels(standings) {
  const size = Math.max(1, APP_SETTINGS.scoring.levelSize);
  const maxPoints = Math.max(size, ...standings.map((s) => s.points));
  const levelCount = Math.ceil(maxPoints / size);
  const levels = [];
  for (let i = 1; i <= levelCount; i++) {
    const min = (i - 1) * size + 1;
    const max = i * size;
    const count = standings.filter((s) => Math.max(1, Math.ceil(s.points / size)) === i).length;
    const mine = standings.some((s) => s.me && Math.max(1, Math.ceil(s.points / size)) === i);
    levels.push({ level: i, min, max, count, mine });
  }
  return levels.reverse(); // highest level first, reads top-down like a ladder
}

let challengeLeaderboardExpanded = false;

// A team's score is its members' points added up. Only the current member's
// points are real here — everyone else's come from the seeded table, same
// limitation as the individual leaderboard. A backend computes all of them.
function teamStandings(challenge) {
  const myPoints = challengePointsForMember(challenge);
  return CHALLENGE_TEAMS.map((t) => ({
    team: t,
    mine: (t.memberIds || []).includes(CURRENT_MEMBER.id),
    total: (t.memberIds || []).reduce((sum, id) =>
      sum + (id === CURRENT_MEMBER.id ? myPoints : (SEEDED_TEAM_POINTS[id] || 0)), 0),
  })).sort((a, b) => b.total - a.total);
}

// Built to mirror renderChallengeCard() above (2026-08-27, Chris: "I want the
// team challenge card to look more like the individual"): same eyebrow ->
// name -> ranked rows -> your own line. The individual card ranks point
// brackets; this one ranks the teams themselves, biggest first.
//
// The member's own team keeps the coloured left border and a marked row, so
// "which one is mine" doesn't depend on reading the names.
function renderTeamChallengeCard() {
  const container = document.getElementById("team-challenge-card");
  if (!container) return;
  const challenge = currentChallenge();
  const team = myChallengeTeam();
  if (!challenge || !team || !CHALLENGE_TEAMS.length) {
    container.innerHTML = "";
    container.style.display = "none";
    return;
  }
  container.style.display = "block";

  const standings = teamStandings(challenge);
  const myIndex = standings.findIndex((s) => s.mine);
  const mine = standings[myIndex];
  const myPoints = challengePointsForMember(challenge);
  // Bars are relative to the leader, not to a target: a team challenge has no
  // threshold to hit, so the only meaningful scale is each other.
  const leader = Math.max(1, standings[0].total);

  const rows = standings.map((row, i) => {
    const colour = esc(row.team.color || "#788CE3");
    return `
    <div class="team-standing-row ${row.mine ? "mine" : ""}" ${row.mine ? `style="--team-colour:${colour}"` : ""}>
      <span class="team-standing-rank">${i + 1}</span>
      <span class="team-standing-dot" style="background:${colour}"></span>
      <span class="team-standing-name">${esc(row.team.name)}</span>
      <span class="team-standing-you-slot">${row.mine ? `<span class="team-standing-you">You</span>` : ""}</span>
      <div class="team-standing-track"><div class="team-standing-fill" style="width:${Math.round((row.total / leader) * 100)}%;background:${colour}"></div></div>
      <span class="team-standing-total">${row.total}</span>
    </div>
  `;
  }).join("");

  container.innerHTML = `
    <div class="team-challenge" style="--team-colour:${esc(team.color || "#788CE3")}">
      <p class="challenge-eyebrow">Team Challenge</p>
      <h2 class="challenge-name">${esc(TEAM_CHALLENGE_NAME)}</h2>

      <div class="team-standings-list">${rows}</div>

      <div class="team-challenge-mine-block">
        <p class="team-challenge-mine">
          ${myPoints === mine.total
            ? `Every one of ${esc(team.name)}'s <strong>${mine.total}</strong> points is yours`
            : `You've put <strong>${myPoints}</strong> of ${esc(team.name)}'s <strong>${mine.total}</strong>`}
          ${myIndex === 0 ? "— and they're in front." : `— they're #${myIndex + 1} of ${standings.length}.`}
        </p>
        <div class="team-challenge-mates">
          ${(team.memberNames || []).map((n) => `<span class="team-mate">${esc(n)}</span>`).join("")}
        </div>
      </div>
    </div>
  `;
}

function renderChallengeCard() {
  const container = document.getElementById("challenge-card");
  const challenge = currentChallenge();
  if (!challenge) {
    container.innerHTML = `<div class="challenge-card"><p class="challenge-empty">No active challenge right now — check back soon!</p></div>`;
    return;
  }

  const breakdown = challengePointsBreakdown(challenge);
  const myPoints = breakdown.total;
  const reached = myPoints >= challenge.thresholdPoints;
  const pct = Math.min(100, Math.round((myPoints / challenge.thresholdPoints) * 100));

  const standings = [...CHALLENGE_LEADERBOARD, { name: "You", points: myPoints, me: true }].sort((a, b) => b.points - a.points);
  // Top 10 only for now (2026-08-11) — full ranked list felt like too much.
  // Chris's stated next step (not built yet): once there are enough members
  // that "You" might fall outside the top 10, show your own position "and
  // up" instead of always starting from #1 — deliberately deferred since it
  // doesn't matter with today's ~5-person seeded leaderboard.
  const topStandings = standings.slice(0, 10);
  const rowsHtml = topStandings.map((s, i) => renderLeaderRow({ rank: i + 1, name: s.name, stat: `${s.points} pts`, me: s.me })).join("");
  const levels = challengeLevels(standings);

  container.innerHTML = `
    <div class="challenge-card">
      <p class="challenge-eyebrow">Current Challenge</p>
      <h2 class="challenge-name">${esc(challenge.name)}</h2>
      <div class="challenge-points-row">
        <span class="challenge-points-num">${myPoints}</span>
        <span class="challenge-points-label">/ ${challenge.thresholdPoints} pts</span>
      </div>
      <div class="player-progress-track"><div class="player-progress-fill" style="width:${pct}%"></div></div>

      <div class="challenge-breakdown">
        <span><strong>${breakdown.workouts}</strong> from Workouts</span>
        <span><strong>${breakdown.habits}</strong> from Habits</span>
        <span><strong>${breakdown.cardio}</strong> from Cardio</span>
      </div>

      <p class="challenge-reward ${reached ? "reached" : ""}">${reached ? "You've hit the threshold — " + challenge.reward : `Reach ${challenge.thresholdPoints} points — ${challenge.reward}`}</p>

      <p class="challenge-levels-title">Levels (every ${APP_SETTINGS.scoring.levelSize} pts)</p>
      <div class="challenge-levels">
        ${levels.map((l) => `
          <div class="challenge-level-row ${l.mine ? "mine" : ""}">
            <span class="challenge-level-range">${l.min}–${l.max}</span>
            <div class="challenge-level-bar-track"><div class="challenge-level-bar-fill" style="width:${standings.length ? Math.round((l.count / standings.length) * 100) : 0}%"></div></div>
            <span class="challenge-level-count">${l.count}</span>
          </div>
        `).join("")}
      </div>

      <button class="challenge-leaderboard-toggle" id="challenge-leaderboard-toggle" type="button">
        <span>${challengeLeaderboardExpanded ? "Hide" : "See"} Top 10</span>
        <span class="challenge-leaderboard-caret ${challengeLeaderboardExpanded ? "expanded" : ""}">⌄</span>
      </button>
      <div class="leaderboard" id="challenge-leaderboard" style="display:${challengeLeaderboardExpanded ? "flex" : "none"};">${rowsHtml}</div>
    </div>
  `;

  document.getElementById("challenge-leaderboard-toggle").addEventListener("click", () => {
    challengeLeaderboardExpanded = !challengeLeaderboardExpanded;
    renderChallengeCard();
  renderTeamChallengeCard();
  });
}

// ---------------- Wearable (faked) ----------------

const WEARABLE_STORAGE_KEY = "burnclub-wearable";
const DAILY_STATS_STORAGE_KEY = "burnclub-daily-stats";
const WEARABLE_LABELS = { apple: "Apple Health", garmin: "Garmin" };
let WEARABLE = { ...WEARABLE_DEFAULT };
let DAILY_STATS = [];

function loadWearableState() {
  const stored = localStorage.getItem(memberKey(WEARABLE_STORAGE_KEY));
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // fall through and reseed
    }
  }
  if (!isDemoSession()) return { provider: null };
  persistSeed(memberKey(WEARABLE_STORAGE_KEY), JSON.stringify(WEARABLE_DEFAULT));
  return { ...WEARABLE_DEFAULT };
}

function saveWearableState() {
  localStorage.setItem(memberKey(WEARABLE_STORAGE_KEY), JSON.stringify(WEARABLE));
  queueSync("preferences");
}

function loadDailyStats() {
  const stored = localStorage.getItem(memberKey(DAILY_STATS_STORAGE_KEY));
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Backfill restingHR for stats saved before it existed (2026-08-09) —
      // otherwise anyone with an existing local session just sees blank/0.
      if (parsed.length && parsed[0].restingHR === undefined) {
        parsed.forEach((d) => { d.restingHR = 54 + Math.floor(Math.random() * 16); });
        localStorage.setItem(memberKey(DAILY_STATS_STORAGE_KEY), JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      // fall through and reseed
    }
  }
  if (!isDemoSession()) return [];
  const seeded = buildSeedDailyStats();
  persistSeed(memberKey(DAILY_STATS_STORAGE_KEY), JSON.stringify(seeded));
  return seeded;
}

function connectProvider(provider) {
  WEARABLE.provider = provider;
  saveWearableState();
  renderWearableSection();
  renderTodayStats();
  renderHabitsSection();
}

function disconnectProvider() {
  WEARABLE.provider = null;
  saveWearableState();
  renderWearableSection();
  renderTodayStats();
  renderHabitsSection();
}

// Same day last week, which is the comparison that holds a weekly training
// rhythm still: a Monday against a Monday rather than against yesterday
// (2026-08-19, Chris — "a +/- % relationship to the same day of the previous
// week perhaps?"). Returns null when there's nothing to compare against, so a
// brand-new member sees a clean number instead of a fake 0%.
function dailyStatDelta(field, lowerIsBetter) {
  const today = DAILY_STATS.find((d) => d.date === dateKey(new Date()));
  const prior = new Date();
  prior.setDate(prior.getDate() - 7);
  const lastWeek = DAILY_STATS.find((d) => d.date === dateKey(prior));
  if (!today || !lastWeek || !lastWeek[field]) return null;

  const pct = Math.round(((today[field] - lastWeek[field]) / lastWeek[field]) * 100);
  if (pct === 0) return { pct, text: "even", tone: "flat" };
  // "Good" isn't the same as "up" for every metric — a resting heart rate
  // falling is the improvement.
  const good = lowerIsBetter ? pct < 0 : pct > 0;
  return { pct, text: `${pct > 0 ? "+" : ""}${pct}%`, tone: good ? "up" : "down" };
}

function todayStatDeltaHtml(field, lowerIsBetter) {
  const d = dailyStatDelta(field, lowerIsBetter);
  if (!d) return "";
  return `<span class="today-stat-delta tone-${d.tone}" title="vs. the same day last week">${d.text}</span>`;
}

function renderTodayStats() {
  const container = document.getElementById("today-stats-row");
  if (!container) return;
  if (!WEARABLE.provider) {
    container.innerHTML = `<div class="wearable-prompt-card">Connect a wearable in Profile to see today's steps &amp; calories.</div>`;
    return;
  }
  const today = DAILY_STATS.find((d) => d.date === dateKey(new Date())) || { steps: 0, calories: 0, restingHR: 0 };
  container.innerHTML = `
    <div class="today-stat"><span class="today-stat-icon">${ICON_STEPS}</span><div><p class="today-stat-num">${today.steps.toLocaleString()}${todayStatDeltaHtml("steps", false)}</p><p class="today-stat-label">Steps Today</p></div></div>
    <div class="today-stat"><span class="today-stat-icon">${ICON_FLAME}</span><div><p class="today-stat-num">${today.calories.toLocaleString()}${todayStatDeltaHtml("calories", false)}</p><p class="today-stat-label">Calories Today</p></div></div>
    <div class="today-stat"><span class="today-stat-icon">${ICON_HEART}</span><div><p class="today-stat-num">${today.restingHR}${todayStatDeltaHtml("restingHR", true)}</p><p class="today-stat-label">Resting HR</p></div></div>
  `;
}

// Wearables are off until the integration is real (2026-10-16, Chris: "can we
// make the buttons to connect to a wearable in the profile greyed out for now
// since this feature will not be available for some time").
//
// Off rather than hidden: the Today card already shows steps and resting heart
// rate for a connected member, so removing the section would leave a member
// wondering where that data comes from and no way to ask. Greyed says "not
// yet"; absent says nothing at all.
//
// DISCONNECT is disabled too, and that is the part worth getting right.
// Jordan Tester is connected on purpose — his watch figures are what the
// demo visuals are built on — and leaving Disconnect live next to a dead
// Connect is a one-way door: one tap and the data is gone with no way back.
const WEARABLES_AVAILABLE = false;

function renderWearableSection() {
  const container = document.getElementById("wearable-section");
  if (!container) return;
  const notice = document.getElementById("wearable-coming-soon");
  if (notice) notice.hidden = WEARABLES_AVAILABLE;

  container.innerHTML = ["apple", "garmin"].map((provider) => {
    const connected = WEARABLE.provider === provider;
    const off = !WEARABLES_AVAILABLE;
    return `
      <div class="wearable-row${off ? " is-unavailable" : ""}">
        <div>
          <p class="wearable-name">${WEARABLE_LABELS[provider]}</p>
          <p class="wearable-status ${connected ? "connected" : ""}">${connected ? "● Connected" : "Not connected"}</p>
        </div>
        ${connected
          ? `<button class="btn-ghost-lg small" ${off ? `disabled title="Not available yet"` : `data-disconnect-provider="${provider}"`}>Disconnect</button>`
          : `<button class="btn-ghost-lg small" ${off ? `disabled title="Not available yet"` : `data-connect-provider="${provider}"`}>Connect</button>`}
      </div>
    `;
  }).join("");

  document.querySelectorAll("[data-connect-provider]").forEach((btn) => {
    btn.addEventListener("click", () => connectProvider(btn.dataset.connectProvider));
  });
  document.querySelectorAll("[data-disconnect-provider]").forEach((btn) => {
    btn.addEventListener("click", () => disconnectProvider());
  });
}

// ---------------- Daily Habits ----------------

// The cap, in one place. It was the literal 3 in the guard, the literal 3 in
// the "can add more" test, and the literal 3 twice over in a hardcoded
// sentence that claimed "3 of 3 habits set" no matter how many there actually
// were — which is what hid ten of them from view (2026-10-19).
const MAX_HABITS = 3;

const MY_HABITS_STORAGE_KEY = "burnclub-my-habits";
const HABIT_CHECKS_STORAGE_KEY = "burnclub-habit-checks";
let MY_HABITS = [];
let HABIT_CHECKS = {};
// Which (day, habit) ticks THIS PAGE has made. Per page load, never persisted
// - a reloaded tab has ticked nothing, and a stored set would have it claim
// ticks it only read.
const HABIT_CHECKS_TOUCHED = new Set();
let habitPickerOpen = false;

// One entry per habit, first wins, capped at the three the UI allows.
//
// Deduped by LABEL as well as id (2026-10-19). Same-id duplicates should be
// impossible — the table's primary key is (member_id, habit_id) — but Chris's
// account showed "10,000 Steps" three times, which means rows whose ids had
// drifted apart while the label stayed. An admin edit to the Habit Library
// reslugs a label into a new id, and the old row was never deleted because
// habit removals did not reach the server until today. Deduping on the label
// is what a member actually sees: two rows reading the same thing are the
// same habit however they are filed.
//
// Exported-ish: sync.js calls this on pulled rows too, so a dirty server
// cannot put the duplicates straight back.
function dedupeHabits(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  list.forEach((h) => {
    if (!h || !h.id) return;
    const key = String(h.label || h.id).trim().toLowerCase();
    if (seen.has(h.id) || seen.has(key)) return;
    seen.add(h.id);
    seen.add(key);
    out.push(h);
  });
  return out.slice(0, MAX_HABITS);
}

function loadMyHabits() {
  const stored = localStorage.getItem(memberKey(MY_HABITS_STORAGE_KEY));
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const clean = dedupeHabits(parsed);
      // Self-healing: an account that already accumulated duplicates is fixed
      // on the next load rather than needing anyone to notice and prune them
      // by hand. Written back so the repair survives, and only when something
      // actually changed, so a healthy account does no write at all.
      if (!Array.isArray(parsed) || clean.length !== parsed.length) {
        localStorage.setItem(memberKey(MY_HABITS_STORAGE_KEY), JSON.stringify(clean));
        if (typeof queueSync === "function") queueSync("myHabits");
      }
      return clean;
    } catch (e) {
      // fall through and reseed
    }
  }
  // No isDemoSession() guard here, unlike every other loader: three default
  // habits are a sensible starting set rather than invented history. They
  // start unchecked, so a real member is told nothing untrue.
  persistSeed(memberKey(MY_HABITS_STORAGE_KEY), JSON.stringify(MY_HABITS_DEFAULT));
  return [...MY_HABITS_DEFAULT];
}

function saveMyHabits() {
  localStorage.setItem(memberKey(MY_HABITS_STORAGE_KEY), JSON.stringify(MY_HABITS));
  queueSync("myHabits");
}

function loadHabitChecks() {
  const stored = localStorage.getItem(memberKey(HABIT_CHECKS_STORAGE_KEY));
  if (!stored) return {};
  try {
    return JSON.parse(stored);
  } catch (e) {
    return {};
  }
}

function saveHabitChecks() {
  HABIT_CHECKS = mergeWithStoredChecks(
    memberKey(HABIT_CHECKS_STORAGE_KEY), HABIT_CHECKS, HABIT_CHECKS_TOUCHED);
  localStorage.setItem(memberKey(HABIT_CHECKS_STORAGE_KEY), JSON.stringify(HABIT_CHECKS));
  queueSync("habitChecks");
}

// Auto habits (steps) derive from real wearable data unless the member has
// explicitly tapped the checkbox today, in which case that override wins.
// Date-parameterized so currentHabitStreak() (below) can reuse the same
// check logic for past days, not just today.
function isHabitCheckedOnDate(habit, dateStr) {
  const log = HABIT_CHECKS[dateStr] || {};
  if (habit.id in log) return log[habit.id];
  if (habit.auto === "steps") {
    const day = DAILY_STATS.find((d) => d.date === dateStr);
    return !!(WEARABLE.provider && day && day.steps >= habit.target);
  }
  return false;
}

function isHabitChecked(habit) {
  return isHabitCheckedOnDate(habit, dateKey(new Date()));
}

// Consecutive days every current habit was checked off (2026-08-09, fills
// the empty space at the bottom of the Habits card) — same walk-backward
// pattern as currentStreak() above, but habit-based instead of workout-
// based. Today doesn't break the streak if it isn't done yet (still in
// progress), same reasoning as the workout streak.
function currentHabitStreak() {
  if (MY_HABITS.length === 0) return 0;
  const allDoneOn = (dateStr) => MY_HABITS.every((h) => isHabitCheckedOnDate(h, dateStr));
  const cursor = new Date();
  if (!allDoneOn(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (allDoneOn(dateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function toggleHabit(habitId) {
  const habit = MY_HABITS.find((h) => h.id === habitId);
  if (!habit) return;
  const key = dateKey(new Date());
  if (!HABIT_CHECKS[key]) HABIT_CHECKS[key] = {};
  HABIT_CHECKS[key][habitId] = !isHabitChecked(habit);
  HABIT_CHECKS_TOUCHED.add(checkTouchKey(key, habitId));
  saveHabitChecks();
  renderHabitsSection();
}

function renderHabitsSection() {
  const container = document.getElementById("habits-list");
  if (!container) return;
  if (MY_HABITS.length === 0) {
    container.innerHTML = `<div class="habit-empty-card">Set up to 3 daily habits in Profile.</div>`;
  } else {
    container.innerHTML = MY_HABITS.map((h) => {
      const checked = isHabitChecked(h);
      return `
        <button class="habit-row ${checked ? "checked" : ""}" data-toggle-habit="${h.id}">
          <span class="habit-checkbox">${checked ? "✓" : ""}</span>
          <span class="habit-label">${esc(h.label)}</span>
          ${h.auto && WEARABLE.provider ? `<span class="habit-auto-tag"><span class="habit-auto-icon">${ICON_LINK}</span>Auto</span>` : ""}
        </button>
      `;
    }).join("");
    // Scoped to the container just rebuilt, not the whole document
    // (2026-10-19). A document-wide query binds a fresh listener to every
    // habit button on the page, including ones in a container this render did
    // not replace — so those accumulate a listener per render and a single
    // tap fires toggleHabit several times. The nodes here are new every time,
    // so scoping also means nothing stacks.
    container.querySelectorAll("[data-toggle-habit]").forEach((btn) => {
      btn.addEventListener("click", () => toggleHabit(btn.dataset.toggleHabit));
    });
  }
  const streakNumEl = document.getElementById("habit-streak-num");
  if (streakNumEl) streakNumEl.textContent = currentHabitStreak();
}

function addHabit(habit) {
  if (!habit || MY_HABITS.length >= MAX_HABITS) return;
  // Never twice. The picker already filters out anything held, so this should
  // be unreachable — but it is the only line that can grow the list, and the
  // list growing past its cap is the bug this whole pass is about.
  const key = String(habit.label || habit.id).trim().toLowerCase();
  if (MY_HABITS.some((h) => h.id === habit.id || String(h.label || "").trim().toLowerCase() === key)) return;
  MY_HABITS.push(habit);
  habitPickerOpen = false;
  saveMyHabits();
  renderHabitManager();
  renderHabitsSection();
}

function removeHabit(habitId) {
  MY_HABITS = MY_HABITS.filter((h) => h.id !== habitId);
  saveMyHabits();
  renderHabitManager();
  renderHabitsSection();
}

function renderHabitManager() {
  const container = document.getElementById("habit-manager");
  if (!container) return;

  const rowsHtml = MY_HABITS.length
    ? MY_HABITS.map((h) => `
        <div class="wearable-row">
          <p class="wearable-name">${esc(h.label)}</p>
          <button class="habit-remove-btn" data-remove-habit="${h.id}" aria-label="Remove ${esc(h.label)}">✕</button>
        </div>
      `).join("")
    : `<div class="wearable-row"><p class="wearable-status">No habits set yet.</p></div>`;

  const canAddMore = MY_HABITS.length < MAX_HABITS;
  const availablePresets = HABIT_PRESETS.filter((p) => p.custom || !MY_HABITS.some((h) => h.id === p.id));

  let addUi = "";
  if (canAddMore && habitPickerOpen) {
    addUi = `
      <div class="habit-picker">
        ${availablePresets.map((p) => `<button class="habit-picker-option" data-pick-habit="${p.id}">${p.label}</button>`).join("")}
        <div class="habit-custom-row" id="habit-custom-row" style="display:none;">
          <input type="text" id="habit-custom-input" placeholder="e.g. Meditate 10 minutes" />
          <button class="btn-primary small" id="habit-custom-save-btn">Add</button>
        </div>
      </div>
    `;
  } else if (canAddMore) {
    addUi = `<button class="btn-ghost-lg small" id="add-habit-btn">+ Add Habit</button>`;
  } else {
    // The REAL count, not a hardcoded "3 of 3". The old string said three
    // whatever the list held, so an account carrying ten of them read as
    // perfectly normal and nobody could tell from this screen that anything
    // was wrong (2026-10-19).
    addUi = `<p class="habit-limit-note">${MY_HABITS.length} of ${MAX_HABITS} habits set — remove one to add another.</p>`;
  }

  container.innerHTML = `<div class="wearable-section">${rowsHtml}</div>${addUi}`;

  // Same reasoning as renderHabitsSection: bind inside what was just drawn.
  container.querySelectorAll("[data-remove-habit]").forEach((btn) => {
    btn.addEventListener("click", () => removeHabit(btn.dataset.removeHabit));
  });
  const addBtn = document.getElementById("add-habit-btn");
  if (addBtn) addBtn.addEventListener("click", () => { habitPickerOpen = true; renderHabitManager(); });
  container.querySelectorAll("[data-pick-habit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.pickHabit === "custom") {
        document.getElementById("habit-custom-row").style.display = "flex";
      } else {
        addHabit(HABIT_PRESETS.find((p) => p.id === btn.dataset.pickHabit));
      }
    });
  });
  const customSaveBtn = document.getElementById("habit-custom-save-btn");
  if (customSaveBtn) {
    customSaveBtn.addEventListener("click", () => {
      const text = document.getElementById("habit-custom-input").value.trim();
      if (!text) return;
      addHabit({ id: `custom-${Date.now()}`, label: text });
    });
  }
}

// ---------------- Profile settings popups (2026-08-12) ----------------
// Notifications / My Health Profile / Invite a Friend / Help & Support —
// making the Profile tab's settings rows actually do something. Health
// Profile is the one with real data to save; the other three are lighter
// (device-local prefs, or purely static content) so they don't need a
// backend bridge the way Health Profile does.

// My Health Profile — bridged to Admin via LIVE_HEALTH_PROFILES_KEY, the
// same same-browser-only localStorage bridge pattern already used for
// circuits and messages (see data.js). A real product would POST this to
// an account API; this is the closest a static prototype can get to
// "ties back to the back end" without one.
function loadHealthProfiles() {
  try {
    return JSON.parse(localStorage.getItem(LIVE_HEALTH_PROFILES_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function saveHealthProfile(memberId, data) {
  const all = loadHealthProfiles();
  all[memberId] = { ...data, updatedAt: new Date().toISOString() };
  localStorage.setItem(LIVE_HEALTH_PROFILES_KEY, JSON.stringify(all));
  queueSync("healthProfile");
}

// ---------------- Health profile completeness (2026-10-12) ----------------
// Nothing in onboarding asks a member for any of this: setting a password
// drops them straight into the app, and the form is five taps deep at
// Profile → My Health Profile with nothing pointing at it. Chris's call is to
// leave the filling-in to them but to say plainly that it is unfinished
// ("a red icon of sorts in their profile letting them know something is
// missing"), so this is the only thing that will ever prompt them.
//
// Target Weight and Injuries are excluded — both are labelled optional on the
// form itself, and a badge that can never be cleared is worse than no badge.
const HEALTH_PROFILE_REQUIRED = [
  { key: "height", label: "Height" },
  { key: "weight", label: "Weight" },
  { key: "dob", label: "Date of birth" },
  { key: "sex", label: "Sex" },
  { key: "activityLevel", label: "Activity level" },
  { key: "goal", label: "Primary goal" },
];

function healthProfileStatus() {
  const saved = loadHealthProfiles()[CURRENT_MEMBER.id] || {};
  const missing = HEALTH_PROFILE_REQUIRED.filter((f) => !String(saved[f.key] || "").trim());
  return { missing, complete: missing.length === 0, total: HEALTH_PROFILE_REQUIRED.length };
}

// Two places, because they answer different questions: the badge on the row
// says WHAT is unfinished, and the dot on the nav says there is something to
// go and look at — without it a member who never opens Profile never finds
// out.
// A flag beside each required field that is still empty, rather than a list of
// field names at the top of the form (2026-10-12, Chris: "just add a small
// icon next to the required filed that needs filled in that disappears once
// saved"). It points at the thing to fix instead of describing it, and the
// optional two never carry one.
function renderHealthProfileFieldFlags() {
  const saved = loadHealthProfiles()[CURRENT_MEMBER.id] || {};
  document.querySelectorAll("[data-hp-flag]").forEach((el) => {
    el.hidden = !!String(saved[el.dataset.hpFlag] || "").trim();
  });
}

function renderHealthProfileFlag() {
  const { missing, complete, total } = healthProfileStatus();
  const badge = document.getElementById("health-profile-badge");
  if (badge) {
    badge.hidden = complete;
    badge.textContent = complete ? "" : `${missing.length} of ${total} missing`;
  }
  const dot = document.getElementById("profile-nav-dot");
  if (dot) dot.hidden = complete;
}

// The three dropdowns are filled from APP_SETTINGS rather than written into
// the markup (2026-10-12), so Chris can change them at Admin → Settings →
// Health Profile Options. Rebuilt on every open so an edit made in admin shows
// up without a reload, the same way the rest of the settings bridge works.
//
// A value the member saved under an option that has since been removed is kept
// rather than silently cleared: it is appended as its own option, so opening
// the form doesn't quietly rewrite their answer to blank.
// The label that went with a removed option is gone with it, so the id is all
// there is to go on — "sedentary" reads like a bug next to "Lightly Active",
// and this at least reads like a word. The `opt-` prefix is the one auto
// ids carry (see slugify in admin), and it means nothing to a member.
function labelFromOptionId(id) {
  return String(id).replace(/^opt-/, "").split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function fillHealthProfileSelect(elId, options, savedValue) {
  const el = document.getElementById(elId);
  const known = options.some((o) => o.id === savedValue);
  el.innerHTML = [`<option value="">Select…</option>`]
    .concat(options.map((o) => `<option value="${esc(o.id)}">${esc(o.label)}</option>`))
    .concat(savedValue && !known
      ? [`<option value="${esc(savedValue)}">${esc(labelFromOptionId(savedValue))}</option>`]
      : [])
    .join("");
  el.value = savedValue || "";
}

// ---------------- Change password (2026-10-15) ----------------
// Testers are handed a password set for them in the Supabase dashboard,
// because the invite email lands in spam. Without this the only way to change
// it is that same emailed link — so a member keeps whatever they were given,
// forever, in the one part of the app that should be theirs.
function openPasswordScreen() {
  ["pw-current", "pw-new", "pw-confirm"].forEach((id) => { document.getElementById(id).value = ""; });
  document.getElementById("pw-error").hidden = true;
  document.getElementById("pw-saved").style.display = "none";
  showOverlay("password-overlay");
}

function closePasswordScreen() {
  document.getElementById("password-overlay").classList.remove("visible");
}

async function savePasswordForm() {
  const err = document.getElementById("pw-error");
  const btn = document.getElementById("pw-save-btn");
  const current = document.getElementById("pw-current").value;
  const next = document.getElementById("pw-new").value;
  const confirmed = document.getElementById("pw-confirm").value;
  const fail = (msg) => { err.textContent = msg; err.hidden = false; };
  err.hidden = true;

  if (!current) return fail("Enter your current password.");
  // Matches the invite form's rule, and Supabase's own minimum.
  if (next.length < 8) return fail("Use at least 8 characters.");
  // Checked here rather than after the round trip: a typo in the confirm box
  // should not cost a network call, and should certainly not change anything.
  if (next !== confirmed) return fail("Those two don't match.");
  if (next === current) return fail("That's the password you already have.");

  btn.disabled = true;
  btn.textContent = "Saving…";
  const res = await changePassword(current, next);
  btn.disabled = false;
  btn.textContent = "Save Password";
  if (res.error) return fail(res.error);

  ["pw-current", "pw-new", "pw-confirm"].forEach((id) => { document.getElementById(id).value = ""; });
  document.getElementById("pw-saved").style.display = "block";
  setTimeout(closePasswordScreen, 1200);
}

// Only a real account has a password. A demo session has nothing to change,
// and offering it there would be a row that can only fail.
function applyPasswordRowVisibility() {
  const row = document.getElementById("open-password-btn");
  if (row) row.hidden = typeof AUTH_MEMBER === "undefined" || !AUTH_MEMBER;
}

function openHealthProfileScreen() {
  const saved = loadHealthProfiles()[CURRENT_MEMBER.id] || {};
  const opts = APP_SETTINGS.healthProfileOptions;
  fillHealthProfileSelect("hp-sex", opts.sex, saved.sex);
  fillHealthProfileSelect("hp-activity", opts.activityLevel, saved.activityLevel);
  fillHealthProfileSelect("hp-goal", opts.goal, saved.goal);
  document.getElementById("hp-height").value = saved.height || "";
  document.getElementById("hp-weight").value = saved.weight || "";
  document.getElementById("hp-dob").value = saved.dob || "";
  document.getElementById("hp-target-weight").value = saved.targetWeight || "";
  document.getElementById("hp-injuries").value = saved.injuries || "";
  document.getElementById("hp-saved-note").style.display = "none";
  renderHealthProfileFieldFlags();
  showOverlay("health-profile-overlay");
}

function closeHealthProfileScreen() {
  document.getElementById("health-profile-overlay").classList.remove("visible");
}

function saveHealthProfileForm() {
  const data = {
    height: document.getElementById("hp-height").value.trim(),
    weight: document.getElementById("hp-weight").value.trim(),
    dob: document.getElementById("hp-dob").value,
    sex: document.getElementById("hp-sex").value,
    activityLevel: document.getElementById("hp-activity").value,
    goal: document.getElementById("hp-goal").value,
    targetWeight: document.getElementById("hp-target-weight").value.trim(),
    injuries: document.getElementById("hp-injuries").value.trim(),
  };
  saveHealthProfile(CURRENT_MEMBER.id, data);
  document.getElementById("hp-saved-note").style.display = "block";
  // Both have to answer to what was just saved, or a member who fills the form
  // in still sees the flags and "Incomplete" behind it.
  renderHealthProfileFlag();
  renderHealthProfileFieldFlags();
}

// Notifications — device-local prefs only (no member-facing product would
// bridge these to staff/admin), so plain localStorage, not the shared key.
const NOTIF_PREFS_KEY = "burnclub-notif-prefs";
// Set in Admin -> Settings -> Notifications, defaults included.
const NOTIF_TYPES = APP_SETTINGS.notifications;
let NOTIF_PREFS = {};

function loadNotifPrefs() {
  try {
    const stored = JSON.parse(localStorage.getItem(NOTIF_PREFS_KEY) || "null");
    if (stored) return stored;
  } catch (e) {}
  const defaults = {};
  NOTIF_TYPES.forEach((t) => { defaults[t.id] = t.defaultOn !== false; });
  return defaults;
}

function saveNotifPrefs() {
  localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(NOTIF_PREFS));
  queueSync("preferences");
}

function renderNotifPrefs() {
  document.getElementById("notif-prefs-list").innerHTML = NOTIF_TYPES.map((t) => `
    <button class="notif-row ${NOTIF_PREFS[t.id] ? "checked" : ""}" data-toggle-notif="${t.id}" type="button">
      <span class="notif-checkbox">${NOTIF_PREFS[t.id] ? "✓" : ""}</span>
      <span class="notif-label">${t.label}</span>
    </button>
  `).join("");
  document.querySelectorAll("[data-toggle-notif]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleNotif;
      NOTIF_PREFS[id] = !NOTIF_PREFS[id];
      saveNotifPrefs();
      renderNotifPrefs();
    });
  });
}

// Inline on the profile page since 2026-12-16 — it used to be a row that
// opened an overlay. Three choices rather than a two-state switch: "Match my
// phone" is the default and the app really does follow the phone's night mode
// (41 themed rules plus token overrides in palette.css), so a light/dark
// toggle would have had to quietly drop that for everyone already on it.
//
// Reuses .pill-filter, which is already on this same screen for the equipment
// picker, instead of inventing a segmented control. role=radio rather than
// plain buttons: it is one choice among three, and a screen reader should say
// so. Only the chosen one is in the tab order, which is how a radio group is
// meant to behave.
function renderAppearanceSettings() {
  const body = document.getElementById("appearance-body");
  if (!body) return;
  const active = currentTheme();
  body.innerHTML = `
    <div class="theme-choice-row">
      ${THEME_OPTIONS.map((o) => `
        <button class="pill-filter ${o.id === active ? "active" : ""}"
                data-theme-choice="${o.id}" type="button"
                role="radio" aria-checked="${o.id === active}"
                tabindex="${o.id === active ? "0" : "-1"}">${o.label}</button>
      `).join("")}
    </div>
    <p class="settings-appearance-note">${active === "system"
      ? "Follows whatever your phone is set to, and switches with it."
      : `Stays ${active} whatever your phone is set to.`}</p>
  `;
  body.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setTheme(btn.dataset.themeChoice);
      renderAppearanceSettings();
    });
  });
}

// Toggling it on plays the finish cue straight away. Two reasons: a member
// can tell whether they will actually hear it in the room they train in, and
// the tap doubles as the gesture iOS needs before any audio will play at all.
function renderSoundSettings() {
  const on = timerSoundsEnabled();
  document.getElementById("sound-settings-body").innerHTML = `
    <button class="notif-row ${on ? "checked" : ""}" id="toggle-sound-pref" type="button">
      <span class="notif-checkbox">${on ? "✓" : ""}</span>
      <span class="notif-label">Timer cues during a workout</span>
    </button>
    <p class="checkin-settings-note">${on
      ? "Two notes ten seconds before a timer ends, three when it does. They play over your music instead of stopping it, so they can be hard to hear — your phone's ringer has to be on, and loud music will drown them. The clock also pulses for the last ten seconds either way."
      : "Timers run silently. The clock still pulses for the last ten seconds of every work period and rest."}</p>
  `;
  document.getElementById("toggle-sound-pref").addEventListener("click", () => {
    const next = !timerSoundsEnabled();
    setTimerSoundsEnabled(next);
    renderSoundSettings();
    if (next) cueSegmentEnd();
  });
}

function openSoundSettings() {
  ensureAudio();
  renderSoundSettings();
  showOverlay("sound-settings-overlay");
}

function closeSoundSettings() {
  document.getElementById("sound-settings-overlay").classList.remove("visible");
}

// Reuses the notification toggle row so "off" looks the same everywhere in
// Profile, plus a line saying what off actually does — a member shouldn't have
// to switch it off to find out whether it deletes their history.
// (This comment sat above renderAppearanceSettings until 2026-12-16; it had
// drifted there when Appearance was added between the two in September, and
// it has always described this function.)
function renderCheckinSettings() {
  const on = checkinEnabled();
  document.getElementById("checkin-settings-body").innerHTML = `
    <button class="notif-row ${on ? "checked" : ""}" id="toggle-checkin-pref" type="button">
      <span class="notif-checkbox">${on ? "✓" : ""}</span>
      <span class="notif-label">Ask me once a day</span>
    </button>
    <p class="checkin-settings-note">${on
      ? "You'll get the check-in once a day, and a nudge after a workout if you haven't done it yet."
      : "The daily prompt is off. Your past check-ins are still in your notebook, and you can log one any time from Today in there."}</p>
  `;
  document.getElementById("toggle-checkin-pref").addEventListener("click", () => {
    setCheckinEnabled(!checkinEnabled());
    renderCheckinSettings();
  });
}

function openCheckinSettings() {
  renderCheckinSettings();
  showOverlay("checkin-settings-overlay");
}

function closeCheckinSettings() {
  document.getElementById("checkin-settings-overlay").classList.remove("visible");
}

// ---------------------------------------------------------------------------
// Push notifications (2026-12-22)
//
// The per-type toggles above this have existed for months and have never sent
// anything - they record a preference with no delivery behind it. This is the
// delivery.
//
// iPhone is the whole shape of this code. Safari allows Web Push only for a
// web app added to the HOME SCREEN; in an ordinary tab subscribing throws and
// the permission prompt never appears. So a member on an uninstalled iPhone is
// shown how to install rather than given a button that cannot work - a dead
// toggle teaches them the feature is broken, and they will not come back to it.
const VAPID_PUBLIC_KEY =
  "BJ-h2bkedW5XSUK8BHYgolHmzzYOXgOryNUH9IfKf3sKPBGrgToFaKKGfv_zc3O3bNESjIPqDEPnPsbcSBdttK8";

function pushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function isIOSDevice() {
  const ua = navigator.userAgent || "";
  // iPadOS reports itself as a Mac, and the touch points are what give it away.
  return /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isInstalledApp() {
  return window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
}

function urlBase64ToUint8Array(base64) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(padded);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function currentPushSubscription() {
  if (!pushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    return await reg.pushManager.getSubscription();
  } catch (e) {
    return null;
  }
}

async function renderPushBlock() {
  const el = document.getElementById("push-enable-block");
  if (!el) return;

  // A demo profile has no account to attach a device to, and saying so is
  // better than a button that fails at the last step.
  if (isDemoSession()) {
    el.innerHTML = '<p class="push-note">Sign in with your own account to turn on notifications.</p>';
    return;
  }
  if (!pushSupported()) {
    el.innerHTML = '<p class="push-note">This browser cannot show notifications.</p>';
    return;
  }
  if (isIOSDevice() && !isInstalledApp()) {
    el.innerHTML =
      '<div class="push-install">' +
        '<p class="push-note"><strong>Add Burn Club to your Home Screen first.</strong></p>' +
        '<p class="push-note">On iPhone, notifications only work from the installed app. Tap the Share button, then <strong>Add to Home Screen</strong>, and open Burn Club from your Home Screen.</p>' +
      '</div>';
    return;
  }
  if (Notification.permission === "denied") {
    el.innerHTML = '<p class="push-note">Notifications are blocked for Burn Club. ' +
      'Allow them in your browser or phone settings, then come back to this screen.</p>';
    return;
  }

  const sub = await currentPushSubscription();
  if (sub) {
    el.innerHTML =
      '<button class="notif-row checked" id="push-off-btn" type="button">' +
        '<span class="notif-checkbox">&#10003;</span>' +
        '<span class="notif-label">Notifications are on for this device</span>' +
      '</button>';
    const off = document.getElementById("push-off-btn");
    if (off) off.addEventListener("click", disablePush);
    return;
  }

  el.innerHTML =
    '<button class="notif-row" id="push-on-btn" type="button">' +
      '<span class="notif-checkbox"></span>' +
      '<span class="notif-label">Turn on notifications for this device</span>' +
    '</button>';
  const on = document.getElementById("push-on-btn");
  if (on) on.addEventListener("click", enablePush);
}

async function enablePush() {
  // iOS requires the permission request to come from a real tap. It does here:
  // this only ever runs from the button's click handler.
  let permission;
  try {
    permission = await Notification.requestPermission();
  } catch (e) {
    permission = "denied";
  }
  if (permission !== "granted") { renderPushBlock(); return; }

  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
    const saved = await savePushSubscription(sub);
    if (!saved) {
      // Registered with the push service but not stored, which means we could
      // never send to it. Undo rather than leave a subscription nothing knows
      // about - otherwise the member sees "on" and never hears anything.
      try { await sub.unsubscribe(); } catch (e) {}
      alert("Could not save this device. Try again in a moment.");
    }
  } catch (e) {
    console.warn("[push] subscribe failed:", e && e.message);
    alert("Could not turn on notifications on this device.");
  }
  renderPushBlock();
}

async function disablePush() {
  const sub = await currentPushSubscription();
  if (!sub) { renderPushBlock(); return; }
  const endpoint = sub.endpoint;
  try { await sub.unsubscribe(); } catch (e) {}
  try {
    await SB.from("push_subscriptions").delete().eq("endpoint", endpoint);
  } catch (e) {
    // The browser subscription is gone either way, so nothing will arrive. A
    // stale row costs one failed send, which send-push prunes.
    console.warn("[push] could not remove the stored device:", e && e.message);
  }
  renderPushBlock();
}

async function savePushSubscription(sub) {
  try {
    const { data: u } = await SB.auth.getUser();
    if (!u || !u.user) return false;
    const raw = sub.toJSON();
    const { error } = await SB.from("push_subscriptions").upsert({
      member_id: u.user.id,
      endpoint: sub.endpoint,
      p256dh: raw.keys && raw.keys.p256dh,
      auth: raw.keys && raw.keys.auth,
      user_agent: String(navigator.userAgent || "").slice(0, 300),
      last_error: null,
    }, { onConflict: "endpoint" });
    if (error) { console.warn("[push] save failed:", error.message); return false; }
    return true;
  } catch (e) {
    console.warn("[push] save threw:", e && e.message);
    return false;
  }
}

function openNotificationsScreen() {
  NOTIF_PREFS = loadNotifPrefs();
  renderNotifPrefs();
  // Async on purpose and not awaited: reading the existing subscription asks
  // the service worker, and the screen must open now rather than after it.
  renderPushBlock();
  showOverlay("notifications-overlay");
}

function closeNotificationsScreen() {
  document.getElementById("notifications-overlay").classList.remove("visible");
}

// Invite a Friend — code generated client-side from the member's name, no
// real referral backend behind it yet.
function referralCodeFor(member) {
  const base = (member.name || "MEMBER").toUpperCase().replace(/[^A-Z]/g, "");
  return `${base}-BURN`;
}

function openInviteScreen() {
  document.getElementById("invite-code").textContent = referralCodeFor(CURRENT_MEMBER);
  document.getElementById("invite-copied-note").style.display = "none";
  showOverlay("invite-overlay");
}

function closeInviteScreen() {
  document.getElementById("invite-overlay").classList.remove("visible");
}

function copyInviteLink() {
  const code = document.getElementById("invite-code").textContent;
  // burnclub.app was never ours — someone else registered it in 2022. The
  // real domain is burnclub.fit, and join.html is a page that exists, which
  // /join never was.
  const link = `https://burnclub.fit/join.html?ref=${encodeURIComponent(code)}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(link).catch(() => {});
  }
  document.getElementById("invite-copied-note").style.display = "block";
}

// Help & Support — static FAQ + mailto, no ticketing system behind it.
// Questions and the contact address are Chris's to edit (Admin -> Settings ->
// Support & Contact) rather than markup, so a wrong support address or a
// missing answer isn't a deploy.
function renderSupportScreen() {
  const { email, faqs } = APP_SETTINGS.support;
  document.getElementById("support-faq-list").innerHTML = faqs.map((f) => `
    <div class="support-faq-item">
      <p class="support-faq-q">${esc(f.q)}</p>
      <p class="support-faq-a">${esc(f.a)}</p>
    </div>
  `).join("") || `<p class="support-faq-a">No questions here yet — message your coach and they'll help.</p>`;
  const link = document.getElementById("support-email-link");
  link.href = `mailto:${email}`;
  link.style.display = email ? "" : "none";
}

function openSupportScreen() {
  renderSupportScreen();
  showOverlay("support-overlay");
}

function closeSupportScreen() {
  document.getElementById("support-overlay").classList.remove("visible");
}

// ---------------- Block summary rendering (circuit detail screen) ----------------

// Collapsible per-exercise technique cue (2026-08-11) — pulls from the same
// EXERCISE_LIBRARY.technique field the Exercise Library tab's detail popup
// uses. Pass null/omit to hide it (AMRAP/superset phases show a list of
// exercises, not a single one under the title, so there's no one technique
// to show there yet). Always collapses back down on a new exercise so it
// never shows stale text left open from the previous one.
// ---------------- Speaking the technique cue (2026-09-05) ----------------
// The demo videos are silent, so EXERCISE_LIBRARY.technique is already their
// text alternative and nothing here is required for that. This is for the
// member mid-set, whose eyes are on the movement rather than the phone.
//
// Uses the browser's own speech synthesis — no audio files, nothing to record,
// and it reads whatever the technique text says, so re-wording a cue in the
// library changes what's spoken with no other work.
//
// Deliberately on demand rather than automatic: a voice starting by itself
// every time the exercise changes would be worse than useless in a gym.
function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let speakingNow = false;

function stopSpeaking() {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  speakingNow = false;
  document.querySelectorAll(".player-technique-speak.speaking")
    .forEach((b) => b.classList.remove("speaking"));
}

function speakText(text, button) {
  if (!canSpeak() || !text) return;
  // Second tap stops it — the same button both starts and interrupts, because
  // mid-workout the thing you most want is to shut it up.
  if (speakingNow) { stopSpeaking(); return; }
  stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(text);
  // A shade under default: these are instructions being followed in real time.
  utterance.rate = 0.95;
  utterance.onend = stopSpeaking;
  utterance.onerror = stopSpeaking;
  speakingNow = true;
  if (button) button.classList.add("speaking");
  window.speechSynthesis.speak(utterance);
}

// The technique text, plus the FEEL CUE under it when there is one.
//
// Chris, 2026-10-19: "on exercises that are perhaps a little more complex, I
// like to add an additional indicator ... on a db row, I would say it should
// feel like you are trying to lift the weight to put it in your pocket. I
// know this won't apply for all of them, or even most of them, but I have
// gotten great feedback on it."
//
// A separate field rather than more words on the end of `technique`, because
// the two answer different questions — technique is what to DO, the cue is
// how you know it is working — and because most exercises will never have
// one. Bolting it onto the sentence would make every technique note longer
// to serve the handful that need it.
//
// Rendered inside the same element the read-aloud button reads from, so the
// cue is spoken along with the mechanics rather than being the one part a
// member listening instead of reading never hears.
function techniqueBodyHtml(ex) {
  const parts = [];
  if (ex.technique) parts.push(esc(ex.technique));
  // No invented lead-in. Chris's example is already a whole sentence in his
  // own voice — "it should feel like..." — and prefixing it with a label of
  // mine would put words in a coach's mouth.
  if (ex.feelCue) parts.push(`<span class="technique-feel">${esc(ex.feelCue)}</span>`);
  return parts.join("");
}

function setPlayerExerciseTechnique(exerciseName) {
  const row = document.getElementById("player-technique-row");
  const toggle = document.getElementById("player-technique-toggle");
  const body = document.getElementById("player-technique-body");
  const speak = document.getElementById("player-technique-speak");
  toggle.classList.remove("expanded");
  body.classList.remove("expanded");
  // A cue for the previous exercise must not carry on over this one.
  stopSpeaking();
  const ex = exerciseName ? EXERCISE_LIBRARY.find((x) => x.name === exerciseName) : null;
  // Either one is enough to show the row. A complex lift might carry only a
  // feel cue, and a simple one only the mechanics.
  if (ex && (ex.technique || ex.feelCue)) {
    row.style.display = "flex";
    body.innerHTML = techniqueBodyHtml(ex);
    speak.style.display = canSpeak() ? "flex" : "none";
  } else {
    row.style.display = "none";
    body.textContent = "";
  }
}

// Reps under the exercise name. Kept in one place because the name's bottom
// margin changes depending on whether reps are showing — set one without the
// other and the spacing goes wrong.
// Reps as the member reads it (2026-10-26, Chris).
//
// A BARE NUMBER gets the word added: "8" -> "8 reps". ANYTHING ELSE is already
// a phrase and is printed verbatim: "8 each leg" stays "8 each leg", because
// appending the word would produce "8 each leg reps".
//
// This exists because the Reps box used to be numbers-only and silently stored
// 0 for anything else — Chris types "8 each leg" for single-limb work, saved
// it, and it came back as zero with no warning. The honest fix is to let the
// field hold what a coach actually writes rather than to teach the coach the
// parser's rules.
//
// Nothing arithmetic depends on reps: the duration estimate counts a flat 30
// seconds per exercise and never reads it. A numeric SCHEME (10,8,8,6) is a
// separate field and is unaffected.
function repsLabel(reps) {
  if (reps == null || reps === "") return "";
  const text = String(reps).trim();
  return /^\d+$/.test(text) ? `${text} reps` : text;
}

function setPlayerExerciseReps(reps) {
  const el = document.getElementById("player-exercise-reps");
  const nameEl = document.getElementById("player-exercise-name");
  if (!reps) {
    el.style.display = "none";
    nameEl.classList.remove("has-reps");
    return;
  }
  el.textContent = repsLabel(reps);
  el.style.display = "block";
  nameEl.classList.add("has-reps");
}

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

// ---------------- Static holds ----------------
// A hold is a modifier on an exercise, not an exercise of its own: one extra
// optional field (`hold`, in seconds) on a superset/AMRAP exercise entry, or
// on a straight-sets block where it applies to every set. Purely additive —
// anything saved before this has no `hold` and renders exactly as it did.
// Drop sets will land as a sibling field on the same entry rather than an
// overloaded "add-on" object, so the two never have to know about each other.

function holdLabel(seconds) {
  return `${seconds}s hold`;
}

// 2026-10-03: the hold is an *instruction*, not a timer. It used to be a pill
// on the row that the member tapped to start a countdown, and Chris killed
// it: "pressing start on a timer for the hold is not ideal as we dont want
// them trying to find their phone and locating a small button to press to
// start a timer for the hold, that they may have already done for 10 seconds.
// Or they put the weight down to find the button, press it then waste time
// getting into position thus doing the hold for less time that programmed."
//
// His case is the one that matters: a superset of normal glute bridges where
// the last rep is held at the top. At the moment the old button wanted a tap
// the member is under load, hands occupied, phone on the floor. A timer there
// is not a feature, it is an interruption that makes the hold wrong.
//
// So the row says what to do and the member does it. Nothing to tap, nothing
// to start, and — the point — the reps and the hold are now ONE row rather
// than the same exercise listed twice. Completion is the tap that was always
// going to happen anyway: Done on a straight set, Finish set on a superset.
// (markSetRowDone lived here until 2026-12-03. The set rows are re-rendered
// as a list now rather than patched one at a time, because `is-next` and the
// logged weight both change rows OTHER than the one just ticked — see
// Player.renderSetRows().)

// The hold under the reps rather than beside them (2026-10-06, Chris: "can we
// make it so the hold button/test is subtext of the rep. I want to
// differenciate it a little bit at least"). On a set row the hold is not a
// second thing of the same kind as the reps — it is a note about how the last
// one of them ends — so it reads as a line under, not a pill alongside.
function holdSubText(seconds) {
  return `last rep: hold ${seconds}s`;
}

function holdTagHtml(seconds, hasReps) {
  if (!seconds) return "";
  // "last rep: hold 20s" where there are reps to hold at the end of; plain
  // "hold 20s" where the hold is the whole set and the row has said so.
  const text = hasReps ? `last rep: hold ${seconds}s` : `hold ${seconds}s`;
  return `<span class="hold-tag">${text}</span>`;
}

// A per-slot instruction appended to the exercise name, so the member reads
// one heading instead of a name plus a footnote (2026-10-09, Chris: "i could
// just go in and add '- Left Leg' at the end of the exercise name, so it is
// simple and easy for the member to understand, and hard to miss"). His case
// is an EMOM of Bulgarian Split Squats, left leg on the first minute and right
// leg on the second — the player already rotates the exercise list by minute,
// so listing the lift twice gives him the two minutes; all that was missing
// was the words.
//
// Only the suffix is stored, never the whole name. The slot keeps the library
// name it has always had, which is what every lookup here runs off — the demo
// video, the technique row, whether the slot asks for a weight — and what the
// history joins on (exerciseIdForName in sync.js slugifies a name the library
// doesn't know, so a free-text name would log "Left Leg" as its own exercise
// with its own PRs). Storing the suffix also means a library rename still
// flows through to every cue that uses it.
function exerciseDisplayName(e) {
  if (!e) return "";
  return e.cue ? `${e.name} — ${e.cue}` : e.name;
}

// On a superset of one movement — Chris's Left Leg / Right Leg pair — the
// heading above the list is already the exercise name, so repeating it on
// every row leaves three lines all saying "Bulgarian Split Squats". Where the
// whole list shares one name, the rows carry just their cue.
function rowLabelFor(e, sharedName) {
  if (sharedName && e.cue) return e.cue;
  return exerciseDisplayName(e);
}

// The player's big heading, and the one rule that governs it: **never more
// than two lines** (2026-10-09, Chris: "lets shrink the type enough to make
// sure it is only 2 lines. Lets make this a rule across the board").
//
// It arrived as a cue problem — "Bulgarian Split Squats — Right Leg" wrapped
// to three at 39px and pushed the clock off a phone screen — but it was never
// only about cues: "Single Arm Farmer Carry Cossack Squat" already ran to
// three lines on its own, and the library has plenty more like it. So the fit
// applies to every heading the player shows, cued or not.
//
// Shrink-to-fit rather than truncation or a smaller fixed size: the short
// names keep the full size, and only a name that needs the room gives any up.
//
// 28 is --text-xl, the type scale's title step (2026-11-27). It was 39, which
// was on no scale at all and made the exercise name the second biggest thing
// in the app after the clock. This is the one type size that lives in
// JavaScript rather than CSS - fitPlayerHeading() writes an inline font-size,
// so the value in .player-exercise-name is only a starting point and THIS is
// what governs. Keep the two in step.
const PLAYER_NAME_MAX_PX = 28;
// Below this it is no longer a heading you can read at arm's length mid-set,
// so a name long enough to hit the floor takes a third line rather than
// shrinking into illegibility.
//
// 20 is measured, not picked: on the narrowest phone worth supporting (320px,
// an SE) exactly two of the 636 library names need to go under 22px, and both
// fit at 21 — "Sumo DB Squat Static Hold w/ Alternating Calf Raise" is the
// worst of them. So every real exercise name clears two lines on every phone.
// A name that long with a cue after it would need 17px, which is past
// readable; that one takes its third line, and the answer there is a shorter
// cue.
const PLAYER_NAME_MIN_PX = 20;
// Must match the line-height in .player-exercise-name — computing two lines
// is the whole measurement.
const PLAYER_NAME_LINE_RATIO = 1.12;

let playerHeadingText = "";

function setPlayerExerciseHeading(text) {
  // The TEXT only. The swap control is a sibling span inside the same <p>,
  // so writing to the paragraph's textContent would delete it (2026-12-06).
  const el = document.getElementById("player-exercise-text");
  playerHeadingText = text || "";
  el.textContent = playerHeadingText;
  fitPlayerHeading();
}

function fitPlayerHeading() {
  const el = document.getElementById("player-exercise-name");
  if (!el) return;
  // The fit shrinks to fit the WIDTH, and a phone on its side has width to
  // spare — so "Set 1 of 4" stayed at the full 39px on a screen only 393px
  // tall, eating a sixth of it (2026-10-23). Height is the dimension actually
  // in short supply there, so the ceiling comes down with it. The resize
  // listener below already re-runs this on rotation.
  // 20 is --text-lg, one step below the ceiling. It was 26, which sat between
  // two steps and, now the ceiling is 28, was barely a reduction at all.
  let size = window.innerHeight < 500 ? 20 : PLAYER_NAME_MAX_PX;
  el.style.fontSize = size + "px";
  // offsetParent is null while the player screen is hidden, and every
  // measurement then reads 0 — the loop would exit immediately and leave a
  // long name at full size. Bail instead, and re-fit when the screen opens.
  if (!el.offsetParent) return;
  const twoLines = () => Math.ceil(size * PLAYER_NAME_LINE_RATIO * 2) + 1;
  while (size > PLAYER_NAME_MIN_PX && el.scrollHeight > twoLines()) {
    size -= 1;
    el.style.fontSize = size + "px";
  }
}

// Rotating the phone changes the width the heading has to fit into, so a size
// chosen in portrait is wrong in landscape.
window.addEventListener("resize", () => {
  if (playerHeadingText) fitPlayerHeading();
});

// A fit measured before the heading font has loaded is measured against the
// fallback's metrics, which are not the same width — on a cold load that is
// the first workout of the session, so it is worth re-running once the real
// font is in. Guarded: document.fonts is absent on older WebViews, and a
// rejected promise here must not take the player down with it.
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (playerHeadingText) fitPlayerHeading();
  }).catch(() => {});
}

function blockTypeLabel(type) {
  return {
    interval: "Circuit",
    superset: "Superset",
    straight: "Straight Sets",
    ladder: "Rep Ladder",
    amrap: "AMRAP",
    emom: "EMOM",
    "cardio-choice": "Cardio — Your Choice",
    rest: "Rest",
  }[type] || type;
}

function blockSummaryLine(block) {
  switch (block.type) {
    case "interval":
      return `${block.rounds} rounds · ${block.work}s work / ${block.rest}s rest`;
    case "superset":
      return `${block.rounds} sets · rest ${block.rest}s between sets`;
    case "straight":
      return `${block.sets} sets × ${repsLabel(block.reps)} · rest ${block.rest}s`;
    case "ladder":
      return `${block.scheme.join("-")} reps · rest ${block.rest}s`;
    case "amrap":
      return `${formatClock(block.duration)} as many rounds as possible`;
    case "emom":
      return `${formatClock(block.duration)} · new exercise every ${block.interval}s`;
    // A rest block is its own thing: a programmed break between blocks, not
    // the seconds between a block's own rounds (2026-10-19, Chris).
    case "rest":
      return `${formatClock(block.duration)} — take a breather`;
    default:
      return "";
  }
}

function blockExerciseNames(block) {
  // The hold belongs on this line rather than as its own bullet — a separate
  // bullet is exactly the "two exercises" reading the modifier exists to
  // avoid (2026-08-21).
  const suffix = (hold) => (hold ? ` + ${holdLabel(hold)}` : "");
  // Drops are marked (2026-10-15). A drop row was always invisible here — it
  // read as a second identical exercise — and that got worse the moment a
  // stack could hold three of them: "Lat Pulldown (10 reps)" four times over
  // tells a member nothing about what they are being asked to do.
  const dropTag = (e) => (e.drop ? " — drop set" : "");
  if (block.exercise) return [exerciseDisplayName(block.exercise) + suffix(block.hold)];
  if (block.exercises) return block.exercises.map((e) => exerciseDisplayName(e) + (e.reps ? ` (${repsLabel(e.reps)})` : "") + suffix(e.hold) + dropTag(e));
  return [];
}

// ---------------- Block transition helpers (2026-12-04) ----------------

// The block's movements, whatever shape the block stores them in. Straight
// sets and ladders hold ONE exercise on `block.exercise`; everything else
// holds a list on `block.exercises`. blockExerciseNames() already has to know
// this; so does the transition screen, so it is said once here instead.
function blockMoves(block) {
  if (block.exercises) return block.exercises;
  if (block.exercise) return [block.exercise];
  return [];
}

// What to carry to the mat. Derived, because the library holds equipment per
// EXERCISE and nothing holds it per block.
//
// "Bodyweight" is dropped, and that is not a tidy-up: it is a tag for what an
// exercise NEEDS, and bodyweight is the absence of a need. A block of eight
// moves where one happens to be a push-up should read "DB · Bench", not
// "Bodyweight · DB · Bench" — the member cannot go and fetch a bodyweight.
// When nothing is left, the screen says so in words instead of showing an
// empty row.
//
// Ordered by EQUIPMENT_TAGS rather than by first appearance, so the same
// block reads the same way every time and two blocks needing the same kit
// look alike.
function blockEquipment(block) {
  const needed = new Set();
  blockMoves(block).forEach((e) => {
    const lib = EXERCISE_LIBRARY.find((x) => x.name === e.name);
    (lib && lib.equipment ? lib.equipment : []).forEach((t) => needed.add(t));
  });
  needed.delete("Bodyweight");
  return EQUIPMENT_TAGS.filter((t) => needed.has(t));
}

// Start <what>. AMRAP and EMOM are acronyms — lower-casing them the way
// "Start superset" works turns them into words — so they keep their capitals,
// and cardio drops its "— Your Choice" because the choice is the thing the
// member is standing on that screen making.
function startBlockLabel(block) {
  if (block.type === "cardio-choice") return "Start cardio";
  const label = blockTypeLabel(block.type);
  return `Start ${block.type === "amrap" || block.type === "emom" ? label : label.toLowerCase()}`;
}

// One row per movement: what it is called, what you lifted last time, and
// what this block asks of it.
//
// THE THUMBNAIL IS BACK (Chris, 2026-12-05: "i want the preview pages to look
// like the mock up ... white card for exercises and the video preview as
// well"). It was taken out on 2026-12-04 on two measurements, and re-measuring
// both before rebuilding it is what makes this a decision rather than a
// reversal. One of the two was simply wrong.
//
//   1. "Every clip opens on the Burn Club K title card." TRUE at t=0, and it
//      is why a thumbnail cannot just be the first frame. But the logo is a
//      CROSSFADE, not a held card, so there is a clean frame close behind it.
//      Frames grabbed off the clips themselves:
//        bulgarian-split-squats  t=0 logo   t=0.3 dissolving   t=1.0 clean
//        lat-pulldown            t=0 logo                      t=1.0 clean
//        barbell-bench-press     t=0 logo   t=1.0 STILL LOGO   t=2.0 clean
//      The intro is NOT the same length on every clip — bench press runs a
//      darker, longer title than the other two, and t=1 caught it mid-fade.
//      t=2 is clean on all of them, so that is the frame, and a media
//      fragment gets it without a line of JavaScript: src="...mp4#t=2".
//      (If a clip is ever shorter than 2s the browser clamps to the end,
//      which is still real footage. The shortest in the library is 7.6s.)
//
//   2. "preload=metadata took every clip to readyState 4 (fully buffered)."
//      This one was a MISREADING, and it is the reason the feature was
//      dropped. readyState 4 is HAVE_ENOUGH_DATA — enough buffered to play
//      through at the current rate — NOT "the whole file". Reading
//      video.buffered on the 2.8 MB / 26.8s worst case in the library:
//        preload="metadata", no fragment   0.69s buffered   3%   ~85 KB
//        preload="metadata" + #t=1         9.74s buffered  36%  ~1.0 MB
//      So metadata alone is cheap; it is the SEEK that costs, because the
//      browser reads forward from the start to reach the seek point.
//
// 1 MB a row is still too much to spend on every row of a nine-station
// circuit, so the rows load LAZILY — see wireTransitionThumbs(). A row builds
// its <video> only when it is actually scrolled into view, so a member who
// starts the block without reading to the bottom pays for what they saw and
// nothing else.
//
// Worth knowing when weighing the cost: this is not new bandwidth so much as
// EARLIER bandwidth. renderDemoStrip fetches these same clips on the rest
// screen a minute later, so a thumbnail warms the cache for the demo that
// follows it.
//
// The real fix is still a poster image per exercise — ~15 KB instead of
// ~1 MB — which wants the intro-trimming workstream and a place to put 688
// stills. Until then this is the honest version: real frames, lazily, at a
// measured price.
// The name every row shares, or null. rowLabelFor() drops a shared name from
// the rows themselves — Chris's Left Leg / Right Leg EMOM would otherwise be
// two identical lines — which works on a work screen because the big heading
// above is already that name. This screen's heading is the BLOCK ("EMOM"), so
// unless someone puts it back the list reads "Left Leg / Right Leg" with no
// subject anywhere on the page.
function sharedMoveName(moves) {
  if (moves.length < 2) return null;
  return moves.every((m) => m.name === moves[0].name) ? moves[0].name : null;
}

function renderTransitionMoves(block, moves) {
  const sharedName = !!sharedMoveName(moves);
  // An ordinal means "do these in this order", which is not something a
  // single movement can be told.
  const numbered = moves.length > 1;
  return moves.map((e, i) => {
    const tracks = exerciseTracksWeight(e.name);
    const last = tracks ? lastWeightFor(e.name) : null;
    const sub = !tracks ? "Bodyweight"
      : last ? `Last time ${last} lb`
      : "No weight logged yet";
    const lib = EXERCISE_LIBRARY.find((x) => x.name === e.name);
    const url = lib && lib.videoUrl;
    // data-thumb, not a <video> — nothing is fetched until the row is seen.
    // The empty box is NOT a missing state: it is what every row looks like
    // until wireTransitionThumbs() reaches it, so it has to be the same size
    // as a filled one or the list reflows as the member scrolls.
    const thumb = url
      ? `<span class="transition-move-thumb" data-thumb="${esc(url)}"></span>`
      : `<span class="transition-move-thumb transition-move-thumb-none"
              aria-hidden="true"></span>`;
    return `
      <div class="transition-move">
        ${numbered ? `<span class="transition-move-num">${i + 1}</span>` : ""}
        ${thumb}
        <div class="transition-move-main">
          <p class="transition-move-name">${esc(rowLabelFor(e, sharedName))}</p>
          <p class="transition-move-sub">${esc(sub)}</p>
        </div>
        <span class="transition-move-presc">${transitionPrescHtml(block, e)}</span>
      </div>`;
  }).join("");
}

// The prescription, with the NUMBERS made unbreakable and everything else
// left free to wrap.
//
// The thumbnail costs the row 62px and the name column was paying all of it,
// so the prescription is capped (see .transition-move-presc) and its words
// wrap instead. The cap is only safe if no single unbreakable run is wider
// than it — and line breaking is allowed AFTER A HYPHEN, so a 4-set scheme
// is the hazard in both directions: left alone "10-10-10-10" comes apart as
// "10-10-" / "10-10" and reads as two different numbers, and pinned with
// nowrap it is 98px that will not fold.
//
// So: only tokens that actually look like a figure get nowrap, one token at
// a time. Spaces between them stay ordinary wrap points, which is what keeps
// the widest shape this produces — "12 reps + 30s hold", 101px if pinned
// whole — inside the cap.
//
// MEASURED at 375 (--text-md bold), the reason the cap is 104 and not less:
//   "10-10-10-10"    98px   <- the widest unbreakable token in the library
//   "12 reps + 30s" 101px   <- only if pinned whole, which is why it is not
//   "10-8-8-6"       69px
const PRESC_FIGURE = /\d/;
function transitionPrescHtml(block, e) {
  const text = transitionPresc(block, e);
  if (!text) return "";
  return text.split(" ").map((tok) =>
    PRESC_FIGURE.test(tok) ? `<span class="presc-fig">${esc(tok)}</span>` : esc(tok)
  ).join(" ");
}

// Fills the thumbnails in, one row at a time, as they are scrolled into view.
//
// Lazily on purpose: a seeked frame costs up to ~1 MB (the numbers are in the
// comment above renderTransitionMoves), and a nine-station circuit would spend
// all nine before the member had read past the third. An IntersectionObserver
// means an unread row at the bottom of the list costs nothing at all.
//
// Each row is filled ONCE and the observer lets it go, so scrolling up and
// down a list does not re-create videos that are already there.
function wireTransitionThumbs() {
  const host = document.getElementById("transition-moves");
  if (!host) return;
  // Tear down the previous block's observer, or the observers stack up one
  // per block for the length of the workout.
  if (host._thumbObserver) { host._thumbObserver.disconnect(); host._thumbObserver = null; }

  const pending = host.querySelectorAll(".transition-move-thumb[data-thumb]");
  if (!pending.length) return;

  const fill = (box) => {
    const url = box.dataset.thumb;
    if (!url || box.dataset.filled === "1") return;
    box.dataset.filled = "1";
    // #t=2 lands past the logo crossfade on every clip measured; muted +
    // playsInline so iOS renders
    // the frame inline instead of handing it to the fullscreen player. No
    // controls and never played — this is a still, not a video surface. The
    // demo strip on the rest screen is where these actually play.
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "metadata";
    v.tabIndex = -1;
    v.setAttribute("aria-hidden", "true");
    // A clip that fails to load leaves the plain box rather than a broken
    // element - the row still reads correctly without it.
    //
    // But it gets ONE retry first (2026-12-17). That quiet box is also what
    // an exercise with no clip at all looks like, deliberately (see the CSS
    // note on .transition-move-thumb-none) — so a transient fetch failure
    // here does not read as "the thumbnail didn't load", it reads as "this
    // exercise has no demo". That is what was reported as "the EMOM intro
    // disagrees with the player": a Burpee showed the empty box on the intro
    // and then played perfectly in the player. Nothing disagreed — both read
    // the same library field — the intro had simply failed to fetch and had
    // no way to say so. The look is unchanged on a real miss; only a clip
    // that exists gets a second chance.
    let tries = 0;
    const load = () => { v.src = demoClipSrc(url); };
    v.addEventListener("error", () => {
      if (tries++ < 1) { setTimeout(load, 400); return; }
      v.remove();
      box.classList.add("transition-move-thumb-none");
    });
    load();
    box.appendChild(v);
  };

  if (typeof IntersectionObserver !== "function") {
    // No observer (old WebView): fill them all rather than show none.
    pending.forEach(fill);
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      fill(entry.target);
      obs.unobserve(entry.target);
    });
  }, {
    // The scrolling box is .transition-body, not the page.
    root: document.getElementById("transition-body"),
    // A little ahead of the scroll, so the frame is there by the time the row
    // is, rather than popping in under the member's eyes.
    rootMargin: "120px 0px",
  });
  pending.forEach((box) => obs.observe(box));
  host._thumbObserver = obs;
}

// What this block asks of one movement. Where the number lives depends on the
// block: a circuit prescribes on the BLOCK (every station works the same
// seconds), a straight block holds its reps and any hold on the block, and
// the list shapes prescribe per exercise.
//
// `scheme` is the one that is easy to miss. A rep ladder carries it on the
// block, but a SUPERSET row can carry its own — 18 rows across the library
// are programmed "10-8-8-6", a different count each set. Everywhere else in
// the app that is already resolved by the time it is read: buildPhaseQueue
// does `Array.isArray(e.scheme) ? e.scheme[round - 1] : e.reps`, so a work
// screen only ever sees the one number for the round it is on. This screen
// reads the RAW block, before any round exists, so it has to show the whole
// ladder — and a row that only had `scheme` came out blank until it did.
function transitionPresc(block, e) {
  if (block.type === "interval") return `${block.work}s`;
  // Straight sets and rep ladders hold the prescription on the block.
  const onBlock = block.type === "straight" || block.type === "ladder";
  const src = onBlock ? block : e;
  const reps = Array.isArray(src.scheme) ? `${src.scheme.join("-")} reps`
    : src.reps ? repsLabel(src.reps)
    : "";
  // Both, where a movement is reps AND a hold — blockExerciseNames() prints
  // the pair the same way, and dropping either one misstates the set.
  const hold = src.hold ? holdLabel(src.hold) : "";
  return [reps, hold].filter(Boolean).join(" + ");
}

// What a block is called, and whether its label is worth printing at all
// (2026-10-08, Chris: "they seem to be redundant ... if that second on is
// redundant, just delete it").
//
// It almost never is. Admin derives a block's label rather than asking for one
// — derivedBlockLabel gives a multi-exercise block the name of its TYPE and a
// single-exercise block the name of its ONE EXERCISE — so the label line was
// printing something already on the card either way: the type tag under it, or
// the exercise bullet below it. On the Core Crusher card that read "Straight
// Sets" directly above "STRAIGHT SETS".
//
// So the type leads, and the label only appears when it says something neither
// the type nor the exercise list already does. That happens with a workout
// imported from the spreadsheet, which has a Block Label column — "Main
// Strength", "8-Minute Finisher" — and those are worth keeping.
function blockHeading(block) {
  const type = blockTypeLabel(block.type);
  const label = String(block.label || "").trim();
  const names = [
    block.exercise && block.exercise.name,
    block.exercise && exerciseDisplayName(block.exercise),
    ...(block.exercises || []).flatMap((e) => [e.name, exerciseDisplayName(e)]),
  ].filter(Boolean).map((n) => n.toLowerCase());
  const adds = label
    && label.toLowerCase() !== type.toLowerCase()
    && !names.includes(label.toLowerCase());
  return { type, label: adds ? label : null };
}

function renderBlockSummaryCard(block, index) {
  const exercises = blockExerciseNames(block)
    .map((name) => `<li>${esc(name)}</li>`)
    .join("");
  const { type, label } = blockHeading(block);
  return `
    <div class="block-card">
      <div class="block-card-top">
        <span class="block-num">${index + 1}</span>
        <div>
          <p class="block-name">${esc(type)}</p>
          ${label ? `<p class="block-type-tag">${esc(label)}</p>` : ""}
        </div>
      </div>
      <p class="block-summary-line">${blockSummaryLine(block)}</p>
      <ul class="block-exercise-names">${exercises}</ul>
    </div>
  `;
}

// ---------------- Overlays ----------------

// Show a modal overlay, starting at the top of whatever is inside it.
//
// The reset has to come AFTER the overlay is shown, and that is the whole
// trap. A hidden overlay is display:none, so the scrolling areas inside it
// have no scroll box at all: reading scrollTop answers 0 whatever the real
// offset is, and writing it is silently ignored. The browser remembers the
// offset from the last time the overlay was shown and puts it back on the way
// in. So the obvious one-line fix, written a line too early, looks right and
// does nothing — openNotebook() had exactly that, under a comment saying
// "Opening starts at the top", for months.
//
// What it cost: the move picker reopened wherever the member had last left it,
// and a member only ever leaves it scrolled DOWN, because scrolling down is how
// they reached the later day they picked. Coming back to undo the move, they
// got a list that began five days late, with "Back to its own day" — always
// the first row — clipped out of the top with no sliver, no arrow and no
// shadow to say anything was up there. Tapping where that row belongs does
// nothing at all, which reads as a broken button (tester T-89).
//
// Every scrolling area inside the overlay, not just the one that is known to
// be long today: the next list someone puts in a modal should not have to
// rediscover this.
function showOverlay(overlay) {
  const el = typeof overlay === "string" ? document.getElementById(overlay) : overlay;
  if (!el) return null;
  el.classList.add("visible");
  resetOverlayScroll(el);
  return el;
}

function resetOverlayScroll(el) {
  if (el.scrollTop) el.scrollTop = 0;
  // scrollTop is 0 for anything that does not scroll, so this only writes
  // where there is something to put back.
  el.querySelectorAll("*").forEach((node) => { if (node.scrollTop) node.scrollTop = 0; });
}

// ---------------- Screen / tab navigation ----------------

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("visible"));
  document.getElementById(id).classList.add("visible");
}

function showTab(tabId) {
  Player.stop();
  document.getElementById("main-app").classList.add("visible");
  document.getElementById("screen-login").classList.remove("visible");
  document.querySelectorAll(".tab-screen").forEach((s) => s.classList.remove("visible"));
  document.querySelectorAll(".screen:not(.tab-screen)").forEach((s) => s.classList.remove("visible"));
  document.getElementById(tabId).classList.add("visible");
  if (tabId === "tab-progress") renderProgressTab();
  if (tabId === "tab-community") renderChallengeCard();
  renderTeamChallengeCard();
  if (tabId === "tab-home" || tabId === "tab-circuits") { renderCircuitLists(); renderResumeBanner(); }
  if (tabId === "tab-home") renderHomeWeekSnapshot();
  if (tabId === "tab-circuits" || tabId === "tab-home") renderCardioLog();
  if (tabId === "tab-progress") { renderCheckinSection(); renderPersonalBests(); }
  if (tabId === "tab-home") renderCheckinAffordances();
  if (tabId === "tab-calendar") renderCalendarTab();

  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  const navBtn = document.querySelector(`.nav-btn[data-tab-target="${tabId}"]`);
  if (navBtn) navBtn.classList.add("active");

  document.getElementById("bottom-nav").style.display = "flex";
}

let openCircuitId = null;

function openCircuit(id) {
  const c = CIRCUITS.find((x) => x.id === id);
  if (!c) return;
  openCircuitId = id;
  document.getElementById("detail-tag").textContent = c.tag;
  document.getElementById("detail-title").textContent = c.title;
  document.getElementById("detail-meta").textContent = c.meta;
  document.getElementById("detail-desc").textContent = c.desc;
  document.getElementById("block-summary-list").innerHTML = c.blocks.map(renderBlockSummaryCard).join("");
  renderDetailSaveButton(id);
  renderDetailStartButton(id);
  showScreen("screen-detail");
}

// ---------------- In-progress session (resume) ----------------
// Written continuously while the player runs and read on the way back in.
// Deliberately NOT a "pause on exit" handler: iOS can kill the app without
// running one, which is exactly the abandonment case this has to cover. So
// nothing is decided on the way out — we record what was true, and the
// decision happens on return, where it always gets to run.

const IN_PROGRESS_STORAGE_KEY = "burnclub-in-progress";
// Two hours (Chris, 2026-08-21): long enough that a phone call or a school
// run doesn't kill the session, short enough that you're never offered
// yesterday's workout over breakfast.
const RESUME_WINDOW_MS = 2 * 60 * 60 * 1000;
// How often the heartbeat refreshes lastSeenAt. Non-timed blocks have no tick
// of their own to piggyback on, so without this a straight-sets session would
// look "left" at whenever the last set was ticked.
const IN_PROGRESS_HEARTBEAT_MS = 15000;

// WHICH TAB IS RUNNING THE WORKOUT (tester, 2026-12-07; Chris's call,
// 2026-12-09: refuse the second tab).
//
// Two tabs on one workout both heartbeat to the same in-progress record, and
// the stale one's beat reverts whatever the other just did - the tester
// watched a third round logged in one tab go back to 2 on the other tab's
// next beat.
//
// It cannot be fixed by merging the record. The obvious rule, keep the larger
// round count, is wrong: bumpRounds(-1) means a member can take a round OFF,
// so merging by maximum would silently undo the minus button. Weights can be
// edited downward too. Two tabs running one workout is an incoherent state and
// something has to decide which one is real, so one tab owns it.
//
// New per page load, not stored: a tab that is gone must not still own
// anything.
const TAB_ID = `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

// Three beats. The owner refreshes lastSeenAt every IN_PROGRESS_HEARTBEAT_MS,
// so a record older than that belongs to a tab that has been closed, and a
// closed tab must never lock a member out of their own workout. Erring long
// rather than short: the cost of waiting is one dialog the member dismisses,
// the cost of being too eager is two tabs writing again.
const IN_PROGRESS_OWNER_STALE_MS = IN_PROGRESS_HEARTBEAT_MS * 3;

function inProgressHeldByAnotherTab(rec) {
  if (!rec || !rec.ownerTab || rec.ownerTab === TAB_ID) return false;
  return Date.now() - (rec.lastSeenAt || 0) < IN_PROGRESS_OWNER_STALE_MS;
}

// IS THE TAB THAT OWNS THIS RECORD ACTUALLY THERE? (tester T-114)
//
// The heartbeat above cannot answer that. TAB_ID is new on every page load by
// design, so A RELOAD OF THE ONLY TAB looks exactly like a second tab: the
// record carries the old page's id and a beat from seconds ago, and the member
// is told their workout is open somewhere it is not. They then have to agree
// to "stop" a tab that does not exist to get back into their own workout, or
// tap Cancel and get the same dialog again, for as long as the window lasts.
// On a phone this is the common case, not the edge one - iOS reclaims and
// reloads a backgrounded tab constantly, and the app does not control when.
//
// So ASK. Write a ping; a page that is genuinely running this workout answers.
// A page that has been replaced by this one cannot answer, because it is gone.
// `storage` events fire in every OTHER page of the origin and never in the
// writer, which is what makes this work at all - the same mechanism the
// stand-down listener already relies on.
//
// A frozen background tab does not answer either, and taking over from one is
// right: a frozen page is not writing anything, and when it wakes its own
// stand-down listener sees the record is no longer its and leaves quietly.
const OWNER_PING_KEY = "burnclub-owner-ping";
const OWNER_PONG_KEY = "burnclub-owner-pong";
// Long enough for another page's storage handler to run, short enough that a
// member who taps Resume does not see a stall. Only ever paid in the case
// that currently shows the wrong dialog.
const OWNER_PROBE_MS = 250;

function probeOwnerAlive(circuitId) {
  return new Promise((resolve) => {
    let nonce;
    try {
      nonce = `${TAB_ID}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(memberKey(OWNER_PING_KEY), JSON.stringify({
        nonce, circuitId, from: TAB_ID, at: Date.now(),
      }));
    } catch (e) {
      // No way to ask. Fall back on the heartbeat's answer rather than
      // assuming either way: that is the behaviour this replaces.
      resolve(true);
      return;
    }
    setTimeout(() => {
      let pong = null;
      try { pong = JSON.parse(localStorage.getItem(memberKey(OWNER_PONG_KEY))); } catch (e) { pong = null; }
      resolve(!!pong && pong.nonce === nonce);
    }, OWNER_PROBE_MS);
  });
}

// The answering half. Only a page that is really tracking this workout
// answers: a heartbeat running, a circuit loaded, and not already stood down.
window.addEventListener("storage", (e) => {
  if (e.key !== memberKey(OWNER_PING_KEY) || !e.newValue) return;
  if (!Player.heartbeatId || !Player.circuit || Player.lostToAnotherTab) return;
  let ping = null;
  try { ping = JSON.parse(e.newValue); } catch (err) { return; }
  if (!ping || !ping.nonce) return;
  if (ping.circuitId && ping.circuitId !== Player.circuit.id) return;
  try {
    localStorage.setItem(memberKey(OWNER_PONG_KEY), JSON.stringify({
      nonce: ping.nonce, from: TAB_ID, at: Date.now(),
    }));
  } catch (err) { /* nothing to be done, and the prober will take over */ }
});

function loadInProgress() {
  try {
    return JSON.parse(localStorage.getItem(memberKey(IN_PROGRESS_STORAGE_KEY))) || null;
  } catch (e) {
    return null;
  }
}

function clearInProgress() {
  localStorage.removeItem(memberKey(IN_PROGRESS_STORAGE_KEY));
  // Every path that bins a session goes through here — finishing it, starting
  // over, discarding, a workout that no longer exists. Redrawing from this one
  // place is what keeps the banner from outliving the thing it describes, and
  // the detail screen's button from offering to resume a session that is gone.
  renderResumeBanner();
  if (typeof openCircuitId !== "undefined" && openCircuitId) renderDetailStartButton(openCircuitId);
}

// Did the member actually DO anything in this session (2026-11-20, tester
// T-54)?
//
// The resume path used to answer this with "did they finish a whole block",
// and threw the record away otherwise — silently, two hours later, with no
// banner, no prompt and no mention. The decision to drop sessions with
// nothing behind them is right. The MEASUREMENT was wrong: a Fit & Functional
// block is six sets, so five-sixths of a 32-minute workout counted as nothing
// and was deleted on sight, taking any weights typed on the way with it.
//
// setsChecked is per-phase — it is rebuilt for each phase — so it cannot be
// summed over the session. index is what carries the history: past the first
// phase, something happened. Everything else here is work that leaves a trace
// even when the member is still on phase one.
//
// Erring towards keeping is deliberate: the cost of a wrong "keep" is one
// prompt the member taps Discard on, and the cost of a wrong "drop" is their
// workout.
function hasLoggedWork(rec) {
  if (!rec) return false;
  if ((rec.index || 0) > 0) return true;
  if (Array.isArray(rec.setsChecked) && rec.setsChecked.some(Boolean)) return true;
  const any = (o) => !!o && Object.keys(o).length > 0;
  if (any(rec.setWeights) || any(rec.sessionWeights)) return true;
  if (rec.amrapRoundsByBlock && Object.keys(rec.amrapRoundsByBlock)
      .some((k) => rec.amrapRoundsByBlock[k])) return true;
  return false;
}

// How many whole blocks were finished before the phase they stopped on.
// Phases carry their own blockIndex, so the block they're partway through is
// simply the count of the ones behind it.
function blocksCompletedAt(phases, index) {
  if (index >= phases.length) return phases.length ? phases[phases.length - 1].blockIndex + 1 : 0;
  return phases[index].blockIndex;
}

// Logs an abandoned session for the blocks that were actually finished, so a
// member who got two-thirds through and never came back still has it on their
// record and their coach still sees it. Reuses logCompletion so the entry is
// shaped like any other and reaches the same stats.
// How long they were actually in the workout: first start to last heartbeat.
// NOT Date.now() — they walked away hours ago and the clock kept no watch
// over an empty room. The heartbeat stops when the app does, so this is the
// time the player was open, to within one heartbeat.
//
// Capped at the workout's own length, because a phone left on the weights
// screen all afternoon keeps the heartbeat ticking, and because a member who
// resumed once and left again has the gap between the two stints sitting
// inside this span. Null when the record has no usable timestamps — records
// written before they existed, and anything with a clock that ran backwards.
function partialMinutesOnTheClock(rec, fullMinutes) {
  const started = Number(rec && rec.startedAt);
  const last = Number(rec && rec.lastSeenAt);
  // Missing, zero, negative or not a number at all. A stored 0 matters:
  // without this it reads as 1970 and claims the whole workout.
  if (!(started > 0)) return null;
  const mins = Math.round((last - started) / 60000);
  // Catches a missing lastSeenAt (NaN) and a clock that ran backwards.
  if (!Number.isFinite(mins) || mins <= 0) return null;
  return Math.min(mins, fullMinutes);
}

function logPartialCompletion(circuit, rec, blocksDone, phases) {
  const fullMinutes = parseInt(circuit.meta, 10) || 20;
  // Blocks are the honest unit once at least one is finished.
  let minutes;
  if (blocksDone >= 1) {
    minutes = Math.round(fullMinutes * (blocksDone / circuit.blocks.length));
  } else {
    // Below one block there is nothing to count in blocks, and counting
    // PHASES does not work either: a straight-sets or ladder block is a
    // single phase holding the whole checklist (`pushSetPhases`), so a member
    // who did five of six sets still has index 0 and was written into their
    // history as "1 min" — the exact symptom T-54 was supposed to have fixed
    // (tester T-62). So ask the clock, which knows.
    //
    // The phase fraction stays as the fallback for a record too old to carry
    // timestamps: coarse, but better than the floor for a format where phases
    // really do tick along, like an interval circuit.
    const clocked = partialMinutesOnTheClock(rec, fullMinutes);
    minutes = clocked !== null
      ? clocked
      : Math.round(fullMinutes * (phases && phases.length ? (rec.index || 0) / phases.length : 0));
  }
  // One way of saying "this took N minutes", shared with the finished-workout
  // path (2026-11-23). This used to fabricate a `meta` string purely so
  // logCompletion would parse the number back out of it.
  const partial = { ...circuit, title: `${circuit.title} (partial)` };
  // No effort rating: the member never saw the slider, so there is no answer
  // of theirs to record (tester T-64).
  return logCompletion(partial, rec.sessionWeights || {}, rec.setWeights || {},
    { minutes: Math.max(1, minutes), roundWeights: rec.roundWeights || {}, rpe: null });
}

function showResumeOverlay({ title, body, primary, secondary, third, onPrimary, onSecondary, onThird }) {
  document.getElementById("resume-title").textContent = title;
  document.getElementById("resume-body").textContent = body;
  const primaryBtn = document.getElementById("resume-primary-btn");
  const secondaryBtn = document.getElementById("resume-secondary-btn");
  const thirdBtn = document.getElementById("resume-third-btn");
  primaryBtn.textContent = primary;
  secondaryBtn.textContent = secondary;
  // onclick, not addEventListener: this overlay is reused for every outcome
  // and can be raised more than once per page load, so handlers have to
  // replace rather than stack.
  const close = () => document.getElementById("resume-overlay").classList.remove("visible");
  primaryBtn.onclick = () => { close(); onPrimary(); };
  secondaryBtn.onclick = () => { close(); onSecondary(); };
  // Hidden AND unbound when there is no third choice. Leaving a stale handler
  // on a hidden button is how a dialog ends up doing the last dialog's job.
  if (thirdBtn) {
    thirdBtn.hidden = !third;
    thirdBtn.textContent = third || "";
    thirdBtn.onclick = third ? () => { close(); onThird(); } : null;
  }
  showOverlay("resume-overlay");
}

function maybeOfferResume() {
  const rec = loadInProgress();
  if (!rec) return false;
  const circuit = CIRCUITS.find((c) => c.id === rec.circuitId);
  // The workout could have been unpublished or the member moved programs
  // while they were away — nothing to resume into, so drop it quietly.
  if (!circuit) { clearInProgress(); return false; }

  const phases = buildPhaseQueue(circuit);
  const blocksDone = blocksCompletedAt(phases, rec.index);
  const away = Date.now() - (rec.lastSeenAt || 0);

  if (away <= RESUME_WINDOW_MS) {
    showResumeOverlay({
      title: "Resume workout?",
      body: `You were partway through ${circuit.title} — block ${Math.min(blocksDone + 1, circuit.blocks.length)} of ${circuit.blocks.length}.`,
      primary: "Resume",
      secondary: "Start over",
      onPrimary: () => Player.resume(circuit, rec),
      onSecondary: () => { clearInProgress(); openCircuit(circuit.id); },
    });
    return true;
  }

  // Past the window it isn't the same session any more. Anything with real
  // work behind it is worth keeping; anything else just goes — and "real
  // work" is whether they logged anything, not whether they crossed a block
  // boundary (tester T-54). Only a session with nothing in it at all is
  // dropped without asking, because there is nothing to ask about.
  if (!hasLoggedWork(rec) && blocksDone < 1) { clearInProgress(); return false; }
  showResumeOverlay({
    title: "Unfinished workout",
    body: blocksDone >= 1
      ? `You finished ${blocksDone} of ${circuit.blocks.length} block${circuit.blocks.length === 1 ? "" : "s"} of ${circuit.title} earlier, then left. Want it logged as a partial workout?`
      : `You were partway through the first block of ${circuit.title} earlier, then left. Want what you logged kept as a partial workout?`,
    primary: "Log as partial",
    secondary: "Discard",
    onPrimary: () => {
      logPartialCompletion(circuit, rec, blocksDone, phases);
      clearInProgress();
      init();
      showTab("tab-home");
    },
    onSecondary: () => { clearInProgress(); },
  });
  return true;
}

// Starting a workout used to throw away the one you were part-way through,
// without a word (tester T-86). Four blocks and seven weights, left with the
// X, Home showing "WORKOUT IN PROGRESS" — then Start Workout on any workout,
// the same one included, and it was gone. There is one record per member, so
// the first persist() of the new session wrote over it and there was nowhere
// for the old one to go.
//
// The app already knew how to ask this question. maybeOfferResume() has asked
// it since August — but only on the way INTO the app, which is one of the two
// moments an unfinished session can be destroyed. This is the other one.
//
// So the guard lives in Player.start() rather than on the button that calls
// it: the detail screen's Start is the only route in today, and a guard on
// the button would be a guard on today's route. Anything that starts a
// workout tomorrow gets this for free.

// The unfinished session a new workout would destroy, or null if there is
// nothing to lose. "Something to lose" is the same test the resume path and
// the banner use (hasLoggedWork, or a whole block behind them), so all three
// agree about what counts as a session worth a question.
function unfinishedWorthKeeping() {
  const rec = loadInProgress();
  if (!rec) return null;
  const circuit = CIRCUITS.find((c) => c.id === rec.circuitId);
  // Unpublished, or the member changed programmes — nothing to resume into.
  if (!circuit) { clearInProgress(); return null; }
  const phases = buildPhaseQueue(circuit);
  const blocksDone = blocksCompletedAt(phases, rec.index);
  if (!hasLoggedWork(rec) && blocksDone < 1) return null;
  const inWindow = Date.now() - (rec.lastSeenAt || 0) <= RESUME_WINDOW_MS;
  return { rec, circuit, phases, blocksDone, inWindow };
}

// Asked before any workout starts. Returns true if it put the question to the
// member, in which case the caller must not start anything — the overlay's
// buttons carry on from here.
function offerBeforeStart(nextCircuit) {
  const held = unfinishedWorthKeeping();
  if (!held) {
    // Nothing to lose, but a record with nothing in it is still a record: it
    // would raise a resume prompt later for a session the member abandoned.
    if (loadInProgress()) clearInProgress();
    return false;
  }
  const onBlock = Math.min(held.blocksDone + 1, held.circuit.blocks.length);
  const where = `block ${onBlock} of ${held.circuit.blocks.length}`;
  const startAnyway = () => { clearInProgress(); Player.beginFresh(nextCircuit); };
  const logAndStart = () => {
    logPartialCompletion(held.circuit, held.rec, held.blocksDone, held.phases);
    clearInProgress();
    Player.beginFresh(nextCircuit);
    showToast(`${held.circuit.title} logged as a partial workout.`);
  };

  // Past the resume window it is not the same session any more, so resuming
  // it is not on offer — the same rule the banner follows, which stops saying
  // "Resume" at two hours and starts asking to log or discard.
  if (!held.inWindow) {
    showResumeOverlay({
      title: "Unfinished workout",
      body: `You left ${held.circuit.title} at ${where} earlier. Starting `
        + `${nextCircuit.title} will clear it — what would you like to do with it?`,
      primary: "Log it as partial, then start",
      secondary: "Discard it and start",
      onPrimary: logAndStart,
      onSecondary: startAnyway,
    });
    return true;
  }

  // The same workout, within the window. Almost always a member meaning to
  // carry on: the detail screen offered them "Start Workout" and nothing
  // else, which is what makes this the worse half of the finding.
  if (held.circuit.id === nextCircuit.id) {
    showResumeOverlay({
      title: "Resume workout?",
      body: `You're partway through ${held.circuit.title} — ${where}. `
        + `Starting again would throw that away.`,
      primary: "Resume",
      secondary: "Start over",
      onPrimary: () => Player.resume(held.circuit, held.rec),
      onSecondary: startAnyway,
    });
    return true;
  }

  // A different workout, within the window: a real three-way question. The
  // names are in the body so the buttons can stay short enough to read on a
  // phone, and the one that destroys something is last.
  showResumeOverlay({
    title: "You have one unfinished",
    body: `You're partway through ${held.circuit.title} — ${where}. `
      + `Starting ${nextCircuit.title} will clear it.`,
    primary: `Back to ${held.circuit.title}`,
    third: "Log it as partial, then start",
    secondary: "Discard it and start",
    onPrimary: () => Player.resume(held.circuit, held.rec),
    onThird: logAndStart,
    onSecondary: startAnyway,
  });
  return true;
}

// The detail screen said "Start Workout" and nothing else while a session of
// that very workout was waiting, which is what a member would tap expecting
// to carry on (tester T-86). The button now says what it will do.
function renderDetailStartButton(id) {
  const btn = document.getElementById("start-circuit-btn");
  if (!btn) return;
  const held = unfinishedWorthKeeping();
  const resumable = held && held.inWindow && held.circuit.id === id;
  btn.textContent = resumable
    ? `Resume workout \u00b7 Block ${Math.min(held.blocksDone + 1, held.circuit.blocks.length)}`
      + ` of ${held.circuit.blocks.length}`
    : "Start Workout";
}

// ---------------- Unfinished workout banner (2026-09-30, Chris) ----------------
// Leaving a workout already saved it, and the resume prompt already existed —
// but it only appeared on the way back INTO the app, so between those two
// moments there was nothing on screen saying a workout was waiting. The toast
// on the way out said it once and vanished.
//
// The countdown is the time left on the resume window, not a countdown to
// anything being logged. Nothing is logged without the member choosing it:
// past the window the same banner turns into the log-or-discard question that
// the overlay has always asked.

function resumeBannerEls() {
  return [document.getElementById("resume-banner-home"),
          document.getElementById("resume-banner-workouts")].filter(Boolean);
}

// "1h 42m" / "8m" — minutes only under an hour, because a seconds counter on a
// two-hour window would be a ticking clock on a screen nobody is watching.
function formatResumeLeft(ms) {
  const mins = Math.max(0, Math.round(ms / 60000));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    return `${h}h ${mins - h * 60}m`;
  }
  return `${Math.max(1, mins)}m`;
}

function renderResumeBanner() {
  const els = resumeBannerEls();
  if (!els.length || typeof CIRCUITS === "undefined" || !CIRCUITS) return;
  const rec = loadInProgress();
  const circuit = rec && CIRCUITS.find((c) => c.id === rec.circuitId);
  if (!rec || !circuit) {
    els.forEach((el) => { el.style.display = "none"; el.innerHTML = ""; });
    return;
  }

  const phases = buildPhaseQueue(circuit);
  const blocksDone = blocksCompletedAt(phases, rec.index);
  const left = RESUME_WINDOW_MS - (Date.now() - (rec.lastSeenAt || 0));
  const onBlock = Math.min(blocksDone + 1, circuit.blocks.length);

  // Past the window with nothing logged at all there is no decision to put to
  // the member — the resume path drops these silently, and so does this. The
  // two conditions have to agree, or the banner offers a session the resume
  // path has already deleted, or hides one it is about to ask about
  // (tester T-54).
  if (left <= 0 && !hasLoggedWork(rec) && blocksDone < 1) {
    els.forEach((el) => { el.style.display = "none"; el.innerHTML = ""; });
    return;
  }

  const html = left > 0
    ? `<div class="resume-banner-top">
         <p class="resume-banner-eyebrow">Workout in progress</p>
         <p class="resume-banner-countdown">Resume for ${formatResumeLeft(left)}</p>
       </div>
       <p class="resume-banner-title">${circuit.title}</p>
       <p class="resume-banner-sub">Block ${onBlock} of ${circuit.blocks.length}</p>
       <div class="resume-banner-actions">
         <button class="resume-banner-btn" data-resume-action="resume">Pick up where you left off</button>
       </div>`
    : `<div class="resume-banner-top">
         <p class="resume-banner-eyebrow">Unfinished workout</p>
       </div>
       <p class="resume-banner-title">${circuit.title}</p>
       <p class="resume-banner-sub">${blocksDone >= 1
         ? `You finished ${blocksDone} of ${circuit.blocks.length} block${circuit.blocks.length === 1 ? "" : "s"}, then left.`
         : "You were partway through the first block, then left."}</p>
       <div class="resume-banner-actions">
         <button class="resume-banner-btn" data-resume-action="log">Log as partial</button>
         <button class="resume-banner-btn is-secondary" data-resume-action="discard">Discard</button>
       </div>`;

  els.forEach((el) => { el.innerHTML = html; el.style.display = "flex"; });
}

// The tab that LOST the workout finds out here. A "storage" event fires only
// in the other tabs on the origin, which is precisely the tab that needs
// telling - the one that took over already knows.
//
// Stopping the heartbeat is not enough on its own: every tap on the old screen
// also persists. Hence the flag, which persist() checks.
window.addEventListener("storage", (e) => {
  if (e.key !== memberKey(IN_PROGRESS_STORAGE_KEY)) return;
  if (!Player.circuit || Player.lostToAnotherTab) return;
  let rec = null;
  try { rec = e.newValue ? JSON.parse(e.newValue) : null; } catch (err) { return; }
  // Cleared, not taken: the other tab finished or discarded the session. That
  // is not a takeover and this tab's own finish() still has work to do.
  if (!rec || !rec.ownerTab || rec.ownerTab === TAB_ID) return;
  if (rec.circuitId !== Player.circuit.id) return;
  Player.standDown();
});

function handleResumeBannerAction(action) {
  const rec = loadInProgress();
  const circuit = rec && CIRCUITS.find((c) => c.id === rec.circuitId);
  if (!rec || !circuit) { renderResumeBanner(); return; }

  if (action === "resume") { Player.resume(circuit, rec); return; }
  if (action === "log") {
    // phases passed through so a session below one whole block is pro-rated
    // on the work actually done rather than logged as "1 min" (tester T-54).
    const phases = buildPhaseQueue(circuit);
    logPartialCompletion(circuit, rec, blocksCompletedAt(phases, rec.index), phases);
    clearInProgress();
    init();
    showTab("tab-home");
    showToast("Logged as a partial workout.");
    return;
  }
  clearInProgress();
  renderResumeBanner();
  showToast("Unfinished workout discarded.");
}

// A minute is the finest the countdown shows, so refreshing on the minute is
// enough — and it only matters while the app is open and on a tab that has one.
let resumeBannerTimer = null;
function startResumeBannerTicker() {
  if (resumeBannerTimer) return;
  resumeBannerTimer = setInterval(() => {
    if (!document.hidden) renderResumeBanner();
  }, 60000);
}

// An unfinished workout outranks the daily check-in nudge — it's the more
// urgent of the two, and stacking both modals would bury one behind the other.
function onEnterApp() {
  // Before the early returns below: a member who lands on the resume prompt
  // or the tour still has a Program tab behind it, and it should not be
  // missing its targets card when they dismiss them.
  loadNutrition();
  if (maybeOfferResume()) return;
  // The tour wins on a first entry and the check-in waits for it — otherwise
  // a brand new member's first sight of the app is two stacked overlays.
  // endTour() calls maybePromptCheckin() once it's done.
  if (maybeStartTour()) return;
  maybePromptCheckin();
}

// ---------------- First-run app tour ----------------
// A short walkthrough on a member's first entry, replayable from Help &
// Support. Three things worth knowing about it:
//
// 1. The deck is built from the member's own program shape, not hard-coded.
//    applyMemberProgramMode() hides Workouts for structured members and
//    Calendar for rolling ones, so a fixed five-slide deck would always show
//    one tab the member doesn't have. tourSlides() reads the same flag.
//
// 2. The spotlight only ever anchors to a bottom-nav button. Tours like this
//    usually rot because they point at in-page content that moves when
//    anything reflows or scrolls; the nav is five fixed buttons in a fixed
//    bar, so there is nothing to keep in sync.
//
// 3. Demo-level: "already seen it" is a localStorage flag, so it's per
//    browser. Once the system is set up properly that flag belongs on the
//    member's record server-side — as written, a reinstall or a second device
//    replays the tour for someone who has already taken it.
//
// All copy below is placeholder, for Chris to rewrite.
const TOUR_SEEN_KEY = "burnclub-tour-seen";

let tourDeck = [];
let tourIndex = 0;
let tourIsReplay = false;

function tourSeen() {
  // Any value counts, not just "1". The sync used to write a timestamp here,
  // which meant a strict check failed and the tour replayed forever; this also
  // repairs the phones already holding one (2026-10-02).
  return !!localStorage.getItem(memberKey(TOUR_SEEN_KEY));
}

function tourSlides() {
  const isStructured = CURRENT_MEMBER.scheduleType === "structured";
  // Wording lives in Admin -> Settings -> Member-Facing Copy. The structure —
  // which slides exist and what each one points at — stays here, because it
  // follows the nav rather than the copy.
  const t = APP_SETTINGS.copy.tour;
  const slide = (key, anchor, extra) => ({ anchor, title: t[key].title, body: t[key].body, ...extra });
  return [
    slide("home", "nav-home-btn"),
    isStructured ? slide("calendar", "nav-calendar-btn") : slide("workouts", "nav-workouts-btn"),
    slide("community", "nav-community-btn"),
    slide("progress", "nav-progress-btn"),
    // No anchor: the closing slide has nothing to point at, so the card
    // centers and the dim covers the whole frame.
    slide("contact", null, {
      actionLabel: t.contact.action,
      action: () => openThread(`dm-${CURRENT_MEMBER.id}`),
    }),
  ];
}

function maybeStartTour() {
  if (tourSeen()) return false;
  startTour(false);
  return true;
}

function startTour(isReplay) {
  tourDeck = tourSlides();
  tourIndex = 0;
  tourIsReplay = !!isReplay;
  showOverlay("tour-overlay");
  window.addEventListener("resize", positionTourSpotlight);
  renderTourSlide();
}

function renderTourSlide() {
  const slide = tourDeck[tourIndex];
  if (!slide) return;

  // Switch the app behind the dim to the tab being described, so the member is
  // looking at the real screen rather than a description of it.
  const anchorEl = slide.anchor ? document.getElementById(slide.anchor) : null;
  if (anchorEl && anchorEl.dataset.tabTarget) showTab(anchorEl.dataset.tabTarget);

  document.getElementById("tour-title").textContent = slide.title;
  document.getElementById("tour-body").textContent = slide.body;
  document.getElementById("tour-card").classList.toggle("center", !slide.anchor);

  const actionBtn = document.getElementById("tour-action-btn");
  actionBtn.style.display = slide.actionLabel ? "block" : "none";
  if (slide.actionLabel) actionBtn.textContent = slide.actionLabel;

  const last = tourIndex === tourDeck.length - 1;
  document.getElementById("tour-next-btn").textContent = last ? "Done" : "Next";
  document.getElementById("tour-skip-btn").style.display = last ? "none" : "block";

  document.getElementById("tour-dots").innerHTML = tourDeck
    .map((_, i) => `<span class="tour-dot${i === tourIndex ? " active" : ""}"></span>`)
    .join("");

  positionTourSpotlight();
}

// Positions are measured against .app, which is the overlay's offset parent —
// the whole UI lives inside the phone frame, so viewport coordinates would be
// off by the frame's own offset.
function positionTourSpotlight() {
  const slide = tourDeck[tourIndex];
  const spot = document.getElementById("tour-spotlight");
  const anchorEl = slide && slide.anchor ? document.getElementById(slide.anchor) : null;
  if (!anchorEl) {
    // Collapsed to nothing in the middle: the box-shadow then dims everything.
    spot.style.width = "0px";
    spot.style.height = "0px";
    spot.style.left = "50%";
    spot.style.top = "50%";
    return;
  }
  const frame = document.getElementById("app").getBoundingClientRect();
  const rect = anchorEl.getBoundingClientRect();
  const pad = 6;
  spot.style.left = `${rect.left - frame.left - pad}px`;
  spot.style.top = `${rect.top - frame.top - pad}px`;
  spot.style.width = `${rect.width + pad * 2}px`;
  spot.style.height = `${rect.height + pad * 2}px`;
}

function advanceTour() {
  if (tourIndex < tourDeck.length - 1) {
    tourIndex += 1;
    renderTourSlide();
    return;
  }
  endTour();
}

// Skipping counts as seen — a member who skips is telling us they don't want
// it, and showing it again on next launch would be arguing with them.
function endTour(afterAction) {
  localStorage.setItem(memberKey(TOUR_SEEN_KEY), "1");
  document.getElementById("tour-overlay").classList.remove("visible");
  window.removeEventListener("resize", positionTourSpotlight);
  if (!afterAction) showTab("tab-home");
  // Only on a real first run: a replay from Help & Support shouldn't drag the
  // daily check-in up with it.
  if (!tourIsReplay && !afterAction) maybePromptCheckin();
  queueSync("preferences");
}

function bindTour() {
  // Through on() like everything else (2026-11-18, tester T-4): bindTour is
  // the FIRST call inside wireStaticControls, so a missing tour element threw
  // there and the try/catch around it then skipped every other binding in
  // that function — defeating the 2026-10-27 fix from the inside.
  on("tour-next-btn", "click", advanceTour);
  on("tour-skip-btn", "click", () => endTour());
  on("tour-action-btn", "click", () => {
    const slide = tourDeck[tourIndex];
    endTour(true);
    if (slide && slide.action) slide.action();
  });
  on("support-tour-btn", "click", () => {
    closeSupportScreen();
    startTour(true);
  });
}

// ---------------- Workout player engine ----------------

// A set that asks for more than one thing — reps then a hold, and drop sets
// next — runs as a superset (2026-08-23, Chris: "make the static holds and
// drop sets look and act exactly like a superset"). There is no separate
// screen or phase kind for it: a superset round already means "several
// actions, one unit of work, then rest", which is exactly what this is, and a
// second way of saying it was complexity for nothing.
//
// Since 2026-10-03 a hold is a line on the row rather than a second row, so
// reps-then-hold no longer reaches this at all — it stays a plain set.

// ---------------- Where weight is logged (2026-12-03) ----------------
// It used to be one screen at the end of each block, built by
// weightEntriesForBlock() and rendered as a `log-weights` phase. Both are
// gone. The weight is asked for in the rest card now, one set at a time,
// and the box arrives holding the number from the set before — which is what
// makes asking repeatedly honest rather than nagging.
//
// The 2026-10-02 reasoning that put it on one screen still holds and is still
// met: a member asked to remember four sets of a descending scheme will round
// it off, so nothing is ever asked for cold. The pre-fill simply moved from
// a column of boxes to a single box that follows them down the block.
//
// See Player.restLogSlotsFor() for the KEY FORMAT, which did not change:
// `blockIndex|Exercise Name|Set N`, because sync.js splits that key to
// recover set_label.

function pushSetPhases(phases, blockMeta, block, sets) {
  // Reps-then-hold used to be rewritten as a superset here: two rows, the
  // lift and then the hold, because "several actions, one unit of work" is
  // what a superset screen says. Chris's 2026-10-03 call retires that. The
  // hold is one line of instruction on the lift's own row, so a set of ten
  // glute bridges with a hold on the last one is a set of ten glute bridges —
  // one row, one Done, rest as usual. `holdExercise` went with it: there is
  // no second row for a separate library entry to carry a video on.
  phases.push({
    ...blockMeta,
    kind: "sets",
    exerciseName: block.exercise.name,
    exerciseCue: block.exercise.cue,
    sets,
    restDuration: block.rest,
  });
}

function buildPhaseQueue(circuit) {
  const phases = [];
  const totalBlocks = circuit.blocks.length;

  circuit.blocks.forEach((block, blockIndex) => {
    // Circuits are timed. A rep-based one used to put a single exercise on
    // screen with a rest after every station, but that isn't how Chris
    // programs rep work — he rests once the whole set is done, which is what
    // a superset is. The builder no longer offers the rep-based option
    // (2026-08-18); anything already saved that way runs as a superset rather
    // than through a screen with no clock and the wrong instructions.
    const isRepBased = block.type === "interval" && block.timed === false;

    // Notes come from the block's format, not the block itself (see
    // BLOCK_FORMAT_NOTES in data.js) — staff no longer author these per
    // workout, so every block of a given type always has the same explainer.
    // A rep-based leftover takes the superset note, since that's the screen it
    // actually gets; keyed on type alone it would promise a clock it hasn't got.
    const noteKey = isRepBased ? "superset" : block.type;
    const blockMeta = { blockLabel: block.label, blockIndex, totalBlocks, blockType: block.type, noteKey, blockNotes: BLOCK_FORMAT_NOTES[noteKey] || "" };

    // Holds no exercises — the member picks the activity when they get there
    // (2026-08-19). One timed phase, so it reads as part of the session rather
    // than homework, and the total session clock stays honest.
    if (block.type === "cardio-choice") {
      phases.push({
        ...blockMeta,
        kind: "cardio-choice",
        duration: block.duration,
        progressLabel: `${Math.round(block.duration / 60)} minutes, your pick`,
      });
    }

    if (block.type === "interval" && !isRepBased) {
      for (let round = 1; round <= block.rounds; round++) {
        block.exercises.forEach((ex, exIndex) => {
          // The rest between stations is NOT a phase any more (2026-12-03,
          // the player redesign) — it is a card floating over the station you
          // are walking to, with that station already on screen behind it.
          // Same move the superset had: the length rides on the phase, so the
          // queue needs no position for it. See Player.showStationRest().
          const isLastOfBlock = round === block.rounds && exIndex === block.exercises.length - 1;
          const nextEx = block.exercises[exIndex + 1] || block.exercises[0];
          phases.push({
            ...blockMeta,
            kind: "work",
            exerciseName: ex.name,
            exerciseCue: ex.cue,
            duration: block.work,
            // 0 on the last station of the block, where the block simply ends.
            restAfter: isLastOfBlock ? 0 : block.rest,
            // Structured, not just inside progressLabel, because the station
            // pips need to count them (2026-12-03).
            round,
            rounds: block.rounds,
            stationIndex: exIndex,
            stationCount: block.exercises.length,
            // Resolved here rather than at render time for the same reason
            // the programmed rest block resolves its own: by the time the
            // card is up, what the member wants is the thing they are resting
            // FOR, and the phase that knows it is this one.
            nextStationName: isLastOfBlock ? "" : exerciseDisplayName(nextEx),
            progressLabel: `Round ${round} of ${block.rounds} · Station ${exIndex + 1} of ${block.exercises.length}`,
          });
        });
      }
    }

    // Supersets: both (or all) exercises on one screen instead of a separate
    // screen per exercise (2026-08-07) — Chris wants everything right in
    // front of them, video swapped for a per-exercise popup button like the
    // AMRAP list already does. One "superset" phase per round.
    if (block.type === "superset" || isRepBased) {
      for (let round = 1; round <= block.rounds; round++) {
        phases.push({
          ...blockMeta,
          kind: "superset",
          round,
          rounds: block.rounds,
          // Reps can change round to round — Chris's real programming is
          // "Barbell Bench Press 10, 8, 8, 6" against "Tricep Bench Dips
          // 10, 10, 10, 10" (2026-10-02). An exercise with a `scheme` takes
          // its round's number; one with plain `reps` repeats it, which is
          // every superset written before this existed.
          exercises: block.exercises.map((e) => ({
            ...e,
            reps: Array.isArray(e.scheme) ? e.scheme[round - 1] : e.reps,
          })),
          // A superset counts SETS, not rounds (Chris, 2026-10-16: "round is
          // for circuits"). A round is a lap of several stations; going down
          // two exercises back to back and resting is one set of the pair.
          // The loop variable keeps its name because the data does — a block
          // stores `rounds` — but nothing a member reads says round.
          progressLabel: `Set ${round} of ${block.rounds}`,
          // What happens when they press the button, carried on the phase so
          // the button can say it. 0 on the last set, where no rest phase is
          // pushed below and the block simply ends.
          restAfter: round !== block.rounds ? block.rest : 0,
        });
        // The rest between sets is NOT a phase any more (2026-12-03, the
        // player redesign). It is a card floating over the set you are about
        // to do, exactly as straight sets has always worked — the length is
        // already carried on the phase as `restAfter`, so the queue does not
        // need a position for it. Player.showSupersetRest() opens it and
        // dismissing it is what advances.
      }
    }

    // Straight Sets and Rep Ladders both boil down to "one exercise, several
    // sets" — Chris found stepping through them one set/rest screen at a time
    // (2026-08-06) mostly empty space for very little info. Both now collapse
    // into a single "sets" phase: one screen listing every set with a weight
    // field and a check-off, popping a rest-timer overlay between sets
    // instead of a full screen change, with no rest after the last set.
    if (block.type === "straight") {
      const sets = [];
      for (let i = 1; i <= block.sets; i++) sets.push({ num: i, reps: block.reps, hold: block.hold });
      pushSetPhases(phases, blockMeta, block, sets);
    }

    if (block.type === "ladder") {
      const sets = block.scheme.map((reps, i) => ({ num: i + 1, reps, hold: block.hold }));
      pushSetPhases(phases, blockMeta, block, sets);
    }

    if (block.type === "amrap") {
      phases.push({
        ...blockMeta,
        kind: "amrap",
        duration: block.duration,
        exercises: block.exercises,
        progressLabel: "As Many Rounds As Possible",
      });
    }

    if (block.type === "emom") {
      phases.push({
        ...blockMeta,
        kind: "emom",
        duration: block.duration,
        interval: block.interval,
        exercises: block.exercises,
        progressLabel: "Every Minute On the Minute",
      });
    }

    // A programmed rest between blocks. The player already has a `rest` phase
    // with a clock and an "Up next" line, so this reuses it rather than
    // inventing a screen — the only new thing is that the rest is a block of
    // its own rather than a gap inside one.
    //
    // upNext is resolved at build time from the NEXT block, because by the
    // time this renders the member wants to know what they are resting FOR.
    // Falls back to "the end" on the last block, which a coach can legitimately
    // program — a cooldown rest to finish on.
    if (block.type === "rest") {
      const nextBlock = circuit.blocks[blockIndex + 1];
      phases.push({
        ...blockMeta,
        kind: "rest",
        duration: block.duration,
        upNext: nextBlock ? (nextBlock.label || blockTypeLabel(nextBlock.type)) : "the end of the workout",
        progressLabel: blockTypeLabel("rest"),
      });
    }

    // The end-of-block logging screen is gone (2026-12-03). Every block that
    // ever asked for a weight — straight, ladder, superset — now asks for it
    // in the rest card, one set at a time, pre-filled from the set before.
    // AMRAP and EMOM never came here: their rounds are not known until the
    // clock stops, so they keep their inline fields.
  });

  return phases;
}

// ---------------- "Up next", at the bottom of the player ----------------
// Chris, 2026-10-16: built for the superset first, then "add it everywhere".
//
// Why it earns the space. On a descending scheme — his real programming is
// "Barbell Bench Press 10, 8, 8, 6" against "Tricep Bench Dips 10, 10, 10,
// 10" — the numbers change under you between sets, and nothing told you until
// you were already in the next one and had the wrong weight in your hands.
//
// Read off the next PHASE rather than recomputed from the block, so it cannot
// disagree with the screen it is predicting.

// Rests are skipped: "up next: rest" is not news. The button says the rest is
// starting, and the rest screen carries its own Up next line. (It also
// skipped `log-weights`, which stopped being a phase kind on 2026-12-03.)
function nextWorkingPhase(phases, index) {
  for (let i = index + 1; i < phases.length; i++) {
    const p = phases[i];
    if (p.kind !== "rest") return p;
  }
  return null;
}

function previewLinesFor(phase) {
  const amount = (e) => (e.reps ? repsLabel(e.reps) : e.hold ? holdLabel(e.hold) : "");
  const join = (name, a) => (a ? `${name} · ${a}` : name);
  const named = (e) => exerciseDisplayName(e);

  if (phase.kind === "superset") {
    const shared = new Set(phase.exercises.map((e) => e.name)).size === 1;
    return phase.exercises.map((e) => join(rowLabelFor(e, shared), amount(e)));
  }
  if (phase.kind === "sets") {
    // One phase holds every set, so the preview describes the SHAPE rather
    // than listing four identical lines. A ladder says its scheme, which is
    // the whole point of a ladder.
    const name = named({ name: phase.exerciseName, cue: phase.exerciseCue });
    const reps = phase.sets.map((x) => x.reps).filter(Boolean);
    const same = reps.length && reps.every((r) => r === reps[0]);
    const detail = !reps.length
      ? `${phase.sets.length} sets`
      : same
      ? `${phase.sets.length} × ${repsLabel(reps[0])}`
      : `${reps.join("-")} reps`;
    return [join(name, detail)];
  }
  if (phase.kind === "work") {
    return [join(named({ name: phase.exerciseName, cue: phase.exerciseCue }),
                 phase.duration ? `${phase.duration}s` : "")];
  }
  if (phase.kind === "emom" || phase.kind === "amrap") {
    return phase.exercises.map((e) => join(named(e), amount(e)));
  }
  if (phase.kind === "cardio-choice") {
    return [`${Math.round(phase.duration / 60)} minutes, your pick`];
  }
  return [];
}

// Shown on every working screen; hidden on rests, on the logging screen, and
// on the last piece of work in the session, where there is nothing to say.
function renderNextUp(phases, index) {
  const el = document.getElementById("player-next-set");
  if (!el) return;
  const current = phases[index];
  const next = current && current.kind !== "rest"
    ? nextWorkingPhase(phases, index)
    : null;
  const lines = next ? previewLinesFor(next) : [];
  if (!next || !lines.length) {
    el.hidden = true;
    return;
  }
  // Crossing into a new block, the block is the news; inside one, the
  // position is ("Set 3 of 4"). progressLabel is per-phase and a sets phase
  // has none, hence the fallbacks.
  const crossesBlock = next.blockIndex !== current.blockIndex;
  const where = crossesBlock
    ? next.blockLabel || blockTypeLabel(next.blockType)
    : next.progressLabel || next.blockLabel || "";
  // Inside the same block, the moves listed here are the SAME moves already
  // on screen immediately above - on a superset, both of them, verbatim. That
  // cost 78px on a screen that overflowed by 140 (2026-12-04). Crossing INTO a
  // new block they are news, so they stay; within a block only the position
  // line does, which is what the approved mockup shows ("Up next  Rest 1:30,
  // log it, then set 2").
  el.innerHTML = crossesBlock
    ? `<p class="next-set-label">Up next${where ? ` · ${esc(where)}` : ""}</p>
       ${lines.map((t) => `<p class="next-set-line">${esc(t)}</p>`).join("")}`
    : `<p class="next-set-label">Up next${where ? ` · ${esc(where)}` : ""}</p>`;
  el.hidden = false;
}

// Per-exercise demo video, poppable over the AMRAP list without pausing the clock —
// the workout keeps running underneath, same as glancing at a demo mid-round would.
function openExerciseVideo(name) {
  document.getElementById("exercise-video-name").textContent = name;
  const ex = EXERCISE_LIBRARY.find((x) => x.name === name);
  document.getElementById("exercise-video-technique").innerHTML = ex ? techniqueBodyHtml(ex) : "";
  // Show the overlay first: a video inside a hidden element won't start
  // playing, and it would sit there on frame one until the member tapped it.
  showOverlay("exercise-video-overlay");
  showDemoVideo("exercise-video-frame", "exercise-video-el", ex);
}

function closeExerciseVideo() {
  document.getElementById("exercise-video-overlay").classList.remove("visible");
  showDemoVideo("exercise-video-frame", "exercise-video-el", null);
}

// ---------------- The demo videos themselves (2026-09-30) ----------------
// Silent, looping, and started the moment the frame is shown: a member glancing
// at a demo mid-set wants to see the movement, not to press play with one hand
// full of dumbbell. Muted and playsinline are what let a phone autoplay at all.
//
// An exercise with no video keeps the placeholder frame it always had. So does
// one whose video fails to load, which is why the error handler undoes the
// class rather than leaving a black rectangle where the demo should be.
// How many times a demo plays before it stops and waits to be asked again
// (Chris, 2026-10-02). A clip cycling in a member's eyeline for a four-set
// block is a distraction long after they have seen the movement. Looping costs
// no extra data — the file is cached after the first play — so this is about
// attention and battery, not bandwidth.
const DEMO_PLAYS_BEFORE_STOP = 2;

// How far into a clip is the first frame worth showing a member. Every clip
// opens with a logo crossfade: measured 2026-12-17, bulgarian-split-squats is
// clean by t=1.0 but barbell-bench-press is STILL the logo at t=1.0 and clean
// at t=2.0, so 2 is the number that works for all of them.
//
// Named because scattering the literal is exactly how T-132 happened: v164
// added "#t=2" to the superset row thumbnails and to the intro thumbnails and
// MISSED the big panel, which went on loading at frame 0 - the logo - with
// nothing to connect the three places. Use demoClipSrc() and
// resetDemoToFirstGoodFrame() rather than writing the fragment or the seek by
// hand again.
const DEMO_SEEK_SECONDS = 2;

function demoClipSrc(url) {
  return `${url}#t=${DEMO_SEEK_SECONDS}`;
}

// Park a clip on its first worthwhile frame rather than on 0. A clip shorter
// than the seek point keeps its old behaviour, because seeking past the end
// would leave it wherever the browser decides.
function resetDemoToFirstGoodFrame(video) {
  const d = video.duration || 0;
  video.currentTime = d > DEMO_SEEK_SECONDS ? DEMO_SEEK_SECONDS : 0;
}

// Every demo surface gets the same two behaviours: it stops itself after a
// couple of plays, and it has a visible control. Called once per frame; safe to
// call again, since it only wires what it hasn't already.
function attachDemoControls(frame, video) {
  if (!frame || !video || frame.dataset.demoWired === "1") return;
  frame.dataset.demoWired = "1";

  // loop is off: a looping video never fires "ended", which is the event the
  // play count needs.
  video.loop = false;
  video.addEventListener("ended", () => {
    const played = Number(video.dataset.played || 0) + 1;
    video.dataset.played = String(played);
    if (played < DEMO_PLAYS_BEFORE_STOP && frame.dataset.stopped !== "1") {
      resetDemoToFirstGoodFrame(video);
      tryPlayDemo(video);
    } else {
      setDemoStopped(frame, video, true);
      // Back to the first GOOD frame (2026-10-16, corrected 2026-12-19). A demo
      // that has played itself out sits on its LAST frame, and these clips end
      // dark — a black rectangle where the exercise should be, which reads as
      // broken rather than as "tap to watch it again".
      //
      // It used to go to currentTime = 0, which is the logo crossfade: it
      // traded a black rectangle for a Kelly logo. This is the COMMON half of
      // T-132 — the tester found the panel on the logo and put it down to
      // autoplay being refused, but it happens every single time a demo
      // finishes its plays, on every phone, with no refusal needed.
      //
      // Only on this path: a member who hit pause did it to look at something,
      // and yanking them back to the start would be the opposite of what they
      // asked for.
      resetDemoToFirstGoodFrame(video);
    }
  });

  let btn = frame.querySelector(".demo-pause-btn");
  if (!btn) {
    btn = document.createElement("button");
    btn.className = "demo-pause-btn";
    btn.type = "button";
    frame.appendChild(btn);
  }
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setDemoStopped(frame, video, frame.dataset.stopped !== "1");
  });
  setDemoStopped(frame, video, false);
}

function setDemoStopped(frame, video, stopped) {
  frame.dataset.stopped = stopped ? "1" : "0";
  const btn = frame.querySelector(".demo-pause-btn");
  if (btn) {
    btn.textContent = stopped ? "▶" : "❚❚";
    btn.setAttribute("aria-label", stopped ? "Play demo" : "Pause demo");
  }
  if (stopped) {
    video.pause();
  } else {
    // Asking for it again starts the count over — the member wants to watch it
    // a couple more times, not get one play and another stop.
    video.dataset.played = "0";
    if (video.ended || video.currentTime >= (video.duration || 0) - 0.05) resetDemoToFirstGoodFrame(video);
    tryPlayDemo(video);
  }
}

function showDemoVideo(frameId, videoId, ex) {
  const frame = document.getElementById(frameId);
  const video = document.getElementById(videoId);
  if (!frame || !video) return;

  const url = ex && ex.videoUrl ? ex.videoUrl : "";
  if (!url) {
    frame.classList.remove("has-video");
    video.pause();
    video.removeAttribute("src");
    video.load();                       // drops the buffered data
    // The src is gone, so the memo of what is loaded must go with it. Leaving
    // it set made the guard below skip re-loading the SAME exercise when it
    // came back — and the player reset calls this with null on every phase
    // render (setPlayerVideo(null), app.js ~9701), so from set 2 onward every
    // block showed an empty panel that still claimed "has-video" and still
    // showed a pause icon. Found running a full workout on 2026-12-16.
    delete video.dataset.url;
    return;
  }
  if (video.dataset.url !== url) {
    video.dataset.url = url;
    // #t=2 via demoClipSrc, the same fragment the thumbnails use. Without it
    // this panel loaded at frame 0 - the logo crossfade - so any time it was
    // not actively playing the member saw a full-width Kelly logo instead of
    // the move they were about to do (T-132). dataset.url keeps the BARE url,
    // so the "is this already loaded" guard above is unaffected.
    video.src = demoClipSrc(url);
    video.load();                       // after a reset, setting src alone can leave it idle
    video.onerror = () => {
      frame.classList.remove("has-video");
      delete video.dataset.url;
    };
  }
  frame.classList.add("has-video");
  attachDemoControls(frame, video);
  video.dataset.played = "0";
  frame.dataset.stopped = "0";
  const btn = frame.querySelector(".demo-pause-btn");
  if (btn) { btn.textContent = "❚❚"; btn.setAttribute("aria-label", "Pause demo"); }
  // Start it when the file is ready rather than immediately: on a cold load
  // there is nothing to play yet, and that first attempt is simply ignored.
  // oncanplay also covers the panel being shown a tick after this runs.
  video.oncanplay = () => { if (frame.dataset.stopped !== "1") tryPlayDemo(video); };
  tryPlayDemo(video);
}

function tryPlayDemo(video) {
  const played = video.play();
  if (played && played.catch) played.catch(() => {});   // autoplay refused: the frame still shows
}

// Phones pause video the moment the app goes to the background, and do not
// resume it on the way back. Mid-workout that is normal behaviour — a member
// answers a message, locks the screen, puts the phone down between sets — and
// without this they would return to a demo frozen on whatever frame it stopped
// at, looking broken.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  document.querySelectorAll(".player-video.has-video .player-video-el")
    .forEach((v) => { if (v.paused && v.getAttribute("src")) tryPlayDemo(v); });
});

// The kinds that show one exercise at a time — timed circuits, straight sets,
// rep ladders and EMOM — have the persistent video panel rather than the
// per-row play buttons a superset or AMRAP list gets. Until now that panel was
// decoration: it couldn't be opened, and on a timed circuit it didn't even say
// which exercise it was for (2026-08-19). Naming the exercise on the panel is
// what makes it tappable — the overlay needs to know what to show.
function setPlayerVideo(exerciseName) {
  const panel = document.getElementById("player-video");
  const label = document.getElementById("player-video-label");
  if (!exerciseName) {
    delete panel.dataset.exName;
    panel.classList.remove("is-playable");
    label.textContent = "Demo Video Placeholder";
    showDemoVideo("player-video", "player-video-el", null);
    return;
  }
  panel.dataset.exName = exerciseName;
  panel.classList.add("is-playable");
  label.textContent = `Demo Video — ${exerciseName}`;
  showDemoVideo("player-video", "player-video-el",
    EXERCISE_LIBRARY.find((x) => x.name === exerciseName));
}

// Whether the Straight Sets / Rep Ladder checklist shows a weight field for
// this exercise — set per-exercise via the "Track Weight Used" checkbox in
// the Exercise Library (admin), matched here by name since blocks reference
// exercises by name, not id (2026-08-07).
// ---------------- Backup status, on the device (2026-11-05) ----------------
// A one-line answer for the ordinary case and the full report behind a tap.
// Most members never need the detail; the member whose phone is stuck needs
// all of it, and cannot get at it any other way.
function renderSyncStatusSection() {
  const summary = document.getElementById("profile-sync-summary");
  if (!summary || typeof loadDirty !== "function") return;
  let waiting = 0;
  let stuckSince = 0;
  try {
    waiting = loadDirty().size;
    stuckSince = Number(localStorage.getItem(staleKey()) || 0);
  } catch (e) {
    summary.textContent = "Couldn't read this device's backup status.";
    return;
  }
  if (!AUTH_MEMBER) {
    summary.textContent = "Not signed in, so nothing is backing up.";
  } else if (!waiting) {
    summary.textContent = "Everything on this device has been backed up.";
  } else {
    const days = stuckSince ? Math.max(1, Math.round((Date.now() - stuckSince) / 86400000)) : 0;
    summary.textContent = days
      ? `${waiting} thing${waiting === 1 ? "" : "s"} still to back up, stuck for ${days} day${days === 1 ? "" : "s"}. It's safe on this phone — send your coach the details below.`
      : `${waiting} thing${waiting === 1 ? "" : "s"} waiting to back up.`;
  }
}

// ---------------- Saved workouts (2026-11-04) ----------------
// Chris: "mark a workout as a favorite which allows them to access it from
// their account whenever they want to do a workout."
function loadSavedWorkouts() {
  try {
    const raw = localStorage.getItem(memberKey(SAVED_WORKOUTS_KEY));
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((w) => w && w.id) : [];
  } catch (e) {
    return [];
  }
}

function isWorkoutSaved(id) {
  return loadSavedWorkouts().some((w) => w.id === id);
}

function toggleSavedWorkout(id) {
  const c = CIRCUITS.find((x) => x.id === id);
  if (!c) return;
  const list = loadSavedWorkouts();
  const at = list.findIndex((w) => w.id === id);
  if (at >= 0) list.splice(at, 1);
  else list.push({ id: c.id, title: c.title });
  localStorage.setItem(memberKey(SAVED_WORKOUTS_KEY), JSON.stringify(list));
  queueSync("savedWorkouts");
  renderDetailSaveButton(id);
  renderSavedAndExtras();
}

function renderDetailSaveButton(id) {
  const btn = document.getElementById("detail-save-btn");
  if (!btn) return;
  const saved = isWorkoutSaved(id);
  btn.classList.toggle("is-saved", saved);
  btn.setAttribute("aria-pressed", saved ? "true" : "false");
  // Filled heart when kept, outline when not. The word changes too, because a
  // heart on its own is ambiguous about which state it is reporting.
  btn.querySelector(".detail-save-icon").textContent = saved ? "\u2665" : "\u2661";
  btn.querySelector(".detail-save-text").textContent = saved ? "Saved" : "Save";
}

// Home's shelf of things that are not on a schedule: what the member saved,
// and - for structured members only - their programme's evergreen content.
//
// Rolling members already reach that content on the Workouts tab, so adding a
// second copy here would be two lists of the same cards on one screen. The
// structured half of the club could not reach it at all, which is the gap
// Chris asked about.
function renderSavedAndExtras() {
  const section = document.getElementById("home-saved-section");
  if (!section) return;

  const saved = loadSavedWorkouts();
  const savedCards = saved.map((w) => {
    const c = CIRCUITS.find((x) => x.id === w.id);
    // A workout that has gone - retired, or belonging to a programme the
    // member has moved off - is SAID to be gone rather than vanishing. The
    // title is why the row can still name it.
    return c ? renderCircuitCard(c) : `
      <div class="circuit-card is-missing">
        <p class="circuit-missing-title">${esc(w.title || "Saved workout")}</p>
        <p class="circuit-missing-note">Not available on your programme right now.</p>
      </div>`;
  }).join("");

  const isStructured = CURRENT_MEMBER.scheduleType === "structured";
  const extras = isStructured
    ? CIRCUITS.filter((c) => c.programId === CURRENT_MEMBER.programId
        && STRETCH_CORE_CATEGORIES.includes(c.category)
        // Something already saved is shown once, under Saved.
        && !saved.some((w) => w.id === c.id))
    : [];

  document.getElementById("home-saved-list").innerHTML = savedCards;
  const group = document.getElementById("home-extras-group");
  group.hidden = !extras.length;
  if (extras.length) {
    document.getElementById("home-extras-list").innerHTML = extras.map(renderCircuitCard).join("");
  }

  const sub = document.getElementById("home-saved-sub");
  sub.hidden = !!saved.length;
  if (!saved.length) {
    sub.textContent = "Open any workout and tap Save to keep it here.";
  }
  section.hidden = !saved.length && !extras.length;
}

// ---------------- What equipment the member has (2026-11-04) ----------------
// Chris: "a place in the user profile that they can select the list of
// equipment they have access to using the list we already have in admin."
//
// The list IS the admin one - EQUIPMENT_TAGS from data.js, the same vocabulary
// every exercise is tagged with. That shared vocabulary is the whole point: it
// is what lets "what I have" and "what this needs" be compared at all.
//
// EMPTY MEANS "HASN'T SAID", not "owns nothing". A member who has never opened
// this should not have their substitute list quietly reordered around an
// assumption they never made. Someone who genuinely trains with nothing picks
// Bodyweight, which is a real tag.
const MY_EQUIPMENT_KEY = "burnClubMyEquipment";

function loadMyEquipment() {
  try {
    const raw = localStorage.getItem(memberKey(MY_EQUIPMENT_KEY));
    const list = raw ? JSON.parse(raw) : [];
    // Filtered against the live tag list, so a tag Kelly renames or removes in
    // admin stops counting rather than silently matching nothing forever.
    return Array.isArray(list) ? list.filter((t) => EQUIPMENT_TAGS.includes(t)) : [];
  } catch (e) {
    return [];
  }
}

function saveMyEquipment(list) {
  localStorage.setItem(memberKey(MY_EQUIPMENT_KEY), JSON.stringify(list));
  // queueSync marks dirty itself and no-ops in demo mode. preferences is a
  // REPLACE store, so the dirty flag is what gives this device permission to
  // overwrite the server's row at all.
  queueSync("preferences");
}

function renderMyEquipment() {
  const host = document.getElementById("my-equipment-picker");
  if (!host) return;
  const mine = new Set(loadMyEquipment());
  host.innerHTML = EQUIPMENT_TAGS.map((tag) => `
    <button class="pill-filter${mine.has(tag) ? " active" : ""}" type="button"
            data-equipment="${esc(tag)}">${esc(tag)}</button>`).join("");
  const note = document.getElementById("my-equipment-note");
  if (note) {
    note.textContent = mine.size
      ? `${mine.size} selected \u00b7 used to rank exercise swaps`
      : "Pick what you can get to. We'll put swaps you can actually do first.";
  }
}

function toggleMyEquipment(tag) {
  const mine = loadMyEquipment();
  const at = mine.indexOf(tag);
  if (at >= 0) mine.splice(at, 1);
  else mine.push(tag);
  saveMyEquipment(mine);
  renderMyEquipment();
}

// The picker. Opened from the button under the exercise name, and from the
// per-row controls on list screens.
let swapPickerFor = null;

function openSwapPicker(name) {
  if (!name) return;
  swapPickerFor = name;
  const original = Player.originalNameFor(name);
  document.getElementById("swap-picker-title").textContent = "Swap " + name;
  const src = EXERCISE_LIBRARY.find((e) => e.name === original);
  document.getElementById("swap-picker-sub").textContent = src && (src.bodyParts || []).length
    ? "Same muscles: " + src.bodyParts.join(", ")
    : "";
  const search = document.getElementById("swap-picker-search");
  if (search) search.value = "";
  renderSwapPickerList("");
  showOverlay("swap-picker-overlay");
}

function closeSwapPicker() {
  swapPickerFor = null;
  document.getElementById("swap-picker-overlay").classList.remove("visible");
}

function renderSwapPickerList(query) {
  const host = document.getElementById("swap-picker-list");
  if (!host || !swapPickerFor) return;
  const original = Player.originalNameFor(swapPickerFor);
  const q = (query || "").trim().toLowerCase();
  let rows = exerciseSubstitutes(original);
  if (q) rows = rows.filter((e) => e.name.toLowerCase().includes(q));

  // Putting the coach's own exercise at the top is how a swap is undone -
  // there is no separate undo button to find, and nothing to explain.
  const showOriginal = !q || original.toLowerCase().includes(q);
  const undoRow = showOriginal ? `
    <button class="swap-row is-original${swapPickerFor === original ? " is-current" : ""}"
            type="button" data-swap-to="${esc(original)}">
      <span class="swap-row-name">${esc(original)}</span>
      <span class="swap-row-tags">${swapPickerFor === original ? "Doing this now" : "Back to your coach's pick"}</span>
    </button>` : "";

  host.innerHTML = undoRow + rows.map((e) => {
    // Shown, not hidden, and told why. exerciseSubstitutes() ranks on shared
    // muscle groups - which is exactly why two movements get supersetted
    // together in the first place - so for 77 of the 199 superset/AMRAP blocks
    // in the library the picker was offering the OTHER row of the block by
    // name, no searching, both directions. Silently dropping those rows would
    // leave a member hunting for a substitute the app had decided not to
    // mention.
    //
    // No data-swap-to on a refused row: the delegated handler matches on that
    // attribute, so leaving it off is what makes the row inert.
    const clash = Player.swapWouldCollide(swapPickerFor, e.name);
    const tags = clash
      ? "Already in this block"
      : `${esc((e.bodyParts || []).join(", "))}${
          (e.equipment || []).length ? " \u00b7 " + esc(e.equipment.join(", ")) : ""}`;
    return `
    <button class="swap-row${e.name === swapPickerFor ? " is-current" : ""}${
              clash ? " is-unavailable" : ""}"
            type="button"${clash ? " disabled" : ` data-swap-to="${esc(e.name)}"`}>
      <span class="swap-row-name">${esc(e.name)}</span>
      <span class="swap-row-tags">${tags}</span>
    </button>`;
  }).join("");

  if (!host.innerHTML) {
    host.innerHTML = `<p class="swap-picker-empty">Nothing matches "${esc(query)}".</p>`;
  }
}

// ---------------- Substitute exercises (2026-11-04) ----------------
// Chris: "if there is an exercise programmed that is not comfortable for the
// member, they can click a button to find a substitute that would work better,
// and replace it in the workout... it populates a list of all exercises that
// match the main muscle group listed."
//
// Nothing to maintain and no new data: all 688 library entries already carry
// bodyParts, modality and equipment. This reads those.
//
// A SWAP LASTS FOR THIS SESSION ONLY (Chris's call). The workout belongs to
// the coach; next time it comes round it says what they wrote. That also means
// there is nothing to sync, nothing to undo later and nothing for a coach to
// police - the whole feature lives and dies inside one Player run.
function exerciseSubstitutes(name) {
  const src = EXERCISE_LIBRARY.find((e) => e.name === name);
  if (!src) return [];
  const parts = new Set(src.bodyParts || []);
  if (!parts.size) return [];
  const equip = new Set(src.equipment || []);
  // Empty = hasn't said. Then canDo is true for everything and this signal
  // drops out of the sort entirely rather than ranking on a guess.
  const mine = new Set(loadMyEquipment());

  return EXERCISE_LIBRARY
    .filter((e) => e.name !== name
      // Same KIND of movement. Without this a Stretch comes back as a
      // substitute for a Strength lift because they share a muscle, which is
      // the one suggestion guaranteed to be wrong.
      && e.modality === src.modality
      && (e.bodyParts || []).some((b) => parts.has(b)))
    .map((e) => {
      const theirs = e.bodyParts || [];
      const shared = theirs.filter((b) => parts.has(b)).length;
      // Muscles this one hits that the original did NOT. A glute bridge is
      // Glutes; a Jump Split Squat is Quads AND Glutes, and offering it first
      // for a glute bridge is how this ranked before extras were counted.
      const extra = theirs.length - shared;
      const sameKit = (e.equipment || []).filter((q) => equip.has(q)).length;
      // Equipment lists read as ALTERNATIVES, not requirements - Bulgarian
      // Split Squats are ["DB","KB"], meaning either will do. So one match is
      // enough to call it doable.
      const canDo = !mine.size || (e.equipment || []).some((q) => mine.has(q));
      return { ex: e, shared, extra, sameKit, canDo };
    })
    .sort((a, b) =>
      // What they can actually get to, first and above everything: the best
      // match in the world is useless if the kit is not in the room.
      (b.canDo - a.canDo)
      // Then most of the same muscles, and fewest unrelated ones.
      || b.shared - a.shared
      || a.extra - b.extra
      || b.sameKit - a.sameKit
      // Name last so the order never jitters between renders.
      || a.ex.name.localeCompare(b.ex.name))
    .map((r) => r.ex);
}

// Returns a COPY of the circuit with substituted names applied, leaving the
// one in CIRCUITS untouched. Done here, at the source, rather than at each of
// the half-dozen places that render an exercise name: everything downstream -
// the demo video, the technique text, the weight field, the completion that
// gets logged - then reads the substitute without knowing a swap happened.
// Patching the render sites instead would mean a member seeing one exercise
// and logging another the first time one was missed.
function applyExerciseSwaps(circuit, swaps) {
  if (!swaps || !Object.keys(swaps).length) return circuit;
  const sub = (n) => (n && swaps[n]) || n;
  const copy = JSON.parse(JSON.stringify(circuit));
  (copy.blocks || []).forEach((b) => {
    if (b.exercise && b.exercise.name) b.exercise.name = sub(b.exercise.name);
    (b.exercises || []).forEach((e) => { if (e.name) e.name = sub(e.name); });
  });
  return copy;
}

function exerciseTracksWeight(name) {
  const ex = EXERCISE_LIBRARY.find((e) => e.name === name);
  return ex ? !!ex.trackWeight : false;
}


// The strip of demos on a superset screen. Only the one in view plays: the
// others keep their src so a sideways flick starts them instantly, but a
// paused video downloads nothing more (2026-10-02).
// No numbering circles on the captions either (2026-10-06): they are the same
// circle the set card uses for a set number, sitting directly above a list
// that just lost its own for exactly that reason.
function renderDemoStrip(exercises) {
  const strip = document.getElementById("player-demo-strip");
  if (!strip) return;
  const sharedName = new Set(exercises.map((x) => x.name)).size === 1;
  strip.innerHTML = exercises.map((e, i) => {
    const ex = EXERCISE_LIBRARY.find((x) => x.name === e.name);
    const url = ex && ex.videoUrl;
    return `
      <div class="demo-card">
        <div class="demo-card-frame">
          ${url
            ? `<video muted playsinline preload="none" src="${url}"></video>`
            : `<span class="demo-card-empty">No demo yet</span>`}
        </div>
        <p class="demo-card-name">
          <span>${esc(rowLabelFor(e, sharedName))}</span>
        </p>
      </div>`;
  }).join("");
  strip.style.display = "flex";
  strip.scrollLeft = 0;
  // Same controls as every other demo: stops itself after a couple of plays,
  // and the button starts it again. Stopping one card stops the strip — a
  // member who doesn't want video won't want the next one starting when they
  // scroll either (2026-10-02, Chris).
  strip.querySelectorAll(".demo-card-frame").forEach((frame) => {
    const v = frame.querySelector("video");
    if (!v) return;
    attachDemoControls(frame, v);
    frame.querySelector(".demo-pause-btn").addEventListener("click", () => {
      strip.dataset.paused = frame.dataset.stopped === "1" ? "1" : "0";
    });
  });
  playVisibleDemo(strip);
  strip.onscroll = () => {
    clearTimeout(strip._settle);
    // After the flick settles, not during it: switching video on every scroll
    // event would thrash play/pause a dozen times across one swipe.
    strip._settle = setTimeout(() => playVisibleDemo(strip), 120);
  };
}

function playVisibleDemo(strip) {
  if (strip.dataset.paused === "1") {
    strip.querySelectorAll("video").forEach((v) => v.pause());
    return;
  }
  const mid = strip.scrollLeft + strip.clientWidth / 2;
  let best = null, bestDist = Infinity;
  strip.querySelectorAll(".demo-card").forEach((card) => {
    const centre = card.offsetLeft + card.offsetWidth / 2;
    const dist = Math.abs(centre - mid);
    if (dist < bestDist) { bestDist = dist; best = card; }
  });
  strip.querySelectorAll("video").forEach((v) => {
    const isBest = best && best.contains(v);
    const frame = v.closest(".demo-card-frame");
    if (isBest) {
      if (frame && frame.dataset.stopped === "1") return;   // the member stopped it
      // preload="none" means there is nothing to play on the first attempt and
      // the call is simply ignored — the same cold-start that caught the demo
      // popup. Start on the video's own ready event as well.
      // ONE SHOT, and only while the demo is still running. Left standing it
      // becomes a perpetual motion machine now that a finished demo rewinds:
      // the rewind is a seek, a seek fires canplay, and canplay started the
      // clip again — it played forever while the pause button said otherwise
      // (found 2026-10-16 by reading the live elements, which said
      // stopped: "1" with paused: false and a play count past its limit).
      v.oncanplay = () => {
        v.oncanplay = null;
        if (frame && frame.dataset.stopped !== "1") tryPlayDemo(v);
      };
      if (v.paused) { v.dataset.played = "0"; tryPlayDemo(v); }
    } else if (!v.paused) {
      v.pause();
    }
  });
}


// ---------------- Workout overview (2026-10-02, Chris) ----------------
// Every block of the session in one list, opened from the block pill at the
// top of the player. Blocks behind you are faded and ticked, the one you are
// on is marked, the rest read as what is coming. It is the preview page with
// the sales copy taken out: a member mid-workout wants the shape of what is
// left, not the description they already read.
function openWorkoutOverview() {
  const circuit = Player.circuit;
  if (!circuit) return;
  const phase = Player.currentPhase();
  const currentBlock = phase ? phase.blockIndex : 0;

  document.getElementById("overview-title").textContent = circuit.title;
  document.getElementById("overview-list").innerHTML = circuit.blocks.map((block, i) => {
    const state = i < currentBlock ? "is-done" : i === currentBlock ? "is-current" : "";
    const names = blockExerciseNames(block).map((n) => `<li>${esc(n)}</li>`).join("");
    return `
      <div class="overview-block ${state}">
        <div class="overview-block-top">
          <span class="overview-block-num">${i < currentBlock ? "✓" : i + 1}</span>
          <div>
            <p class="overview-block-name">${esc(blockHeading(block).type)}</p>
            <p class="overview-block-line">${blockSummaryLine(block)}</p>
          </div>
        </div>
        <ul class="overview-block-names">${names}</ul>
      </div>`;
  }).join("");

  showOverlay("overview-overlay");
  scrollOverviewToCurrent();
}

// THE SHEET OPENED ON WORK THAT WAS ALREADY DONE (tester T-139).
//
// The list opens at the top, which is where the FINISHED blocks are. The one
// the member is on was below the fold: 65px past the card's bottom edge at
// 320x568, and 17px at 375x812 — the worse of the two, because a sheet that
// looks whole gives nobody a reason to scroll. Not a T-129 regression: the
// timer-screen pill opens the same sheet through the same function and did
// before the transition pill was wired up.
//
// The sheet is for "the shape of what is left" — the comment above says so —
// so the block the member is on goes to the top of the list, with everything
// still to come below it.
//
// AFTER showOverlay(), and that is not a detail. A card that is display:none
// has no scroll box: the write is dropped and the browser puts its own
// remembered offset back when the card is shown. The same one-line fix written
// a line too early sat in openNotebook() for months doing nothing, and it is
// what made T-89 hard to see. showOverlay() ends by resetting the scroll to 0,
// so this has to come after that too, or it is undone.
const OVERVIEW_PEEK = 28;

function scrollOverviewToCurrent() {
  const card = document.querySelector("#overview-overlay .overview-card");
  const current = card && card.querySelector(".overview-block.is-current");
  if (!current) return;
  const cardBox = card.getBoundingClientRect();
  const box = current.getBoundingClientRect();
  // Already whole on screen — block 1 always is, and often block 2 on a big
  // phone. Scrolling then would push the workout's title off the top for
  // nothing, which is a second bug, not half a fix.
  if (box.top >= cardBox.top && box.bottom <= cardBox.bottom) return;
  // A relative move: getBoundingClientRect has already accounted for wherever
  // the card is scrolled to. OVERVIEW_PEEK leaves a sliver of the block before
  // showing, so the sheet still reads as scrollable rather than looking like
  // it starts here — content clipped with nothing on screen saying it is there
  // is exactly what read as a broken button in T-89.
  //
  // No special case for a block taller than the card: such a block is never
  // "already whole on screen", so it top-aligns, which shows its first moves
  // rather than scrolling past them to reach its end. The browser clamps the
  // result to the scrollable range, so the last block simply goes as far as
  // the sheet goes.
  card.scrollTop += box.top - cardBox.top - OVERVIEW_PEEK;
}

function closeWorkoutOverview() {
  document.getElementById("overview-overlay").classList.remove("visible");
}


// ---------------- Timer sounds (2026-10-03, Chris) ----------------
// There was no audio in the player at all: a member running a timed circuit
// had to watch the screen to know when work ended. These are the two cues
// Chris asked for — ten seconds out, and time up.
//
// Synthesised rather than loaded from files: nothing to download, nothing to
// cache, and it works with no connection. iOS keeps an AudioContext suspended
// until a user gesture, so it is created and resumed on the tap that starts a
// workout; before that there is nothing to hear anyway.
//
// Second pass, same day. The first version was inaudible under Pandora (Chris:
// "i either couldnt hear the timer with the music, or it didnt play at all").
// Both of those readings are real, and both come from the same fact: a web
// page does not own the phone's audio session.
//   - Web Audio gets iOS's "ambient" category. It mixes with music, which is
//     what Chris asked for, but it is also silenced by the hardware mute
//     switch and it cannot duck what is already playing.
//   - An <audio> element would survive the mute switch and be far louder, but
//     iOS gives it the "playback" category, which pauses the music.
// Only a native build can have both (playback + mixWithOthers). So two
// changes here: make the tone as hard to mask as a web page can, and stop the
// cue being audio-only — the clock carries the ten-second warning visually as
// well, which is the part that still works on a muted phone.
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;                 // no Web Audio: the app runs silent
    try { audioCtx = new Ctx(); } catch (e) { return null; }
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

// Sounds can be switched off. Device-local, like the notification prefs and
// unlike the theme: whether a cue is any use depends on this phone, its mute
// switch and whether the member trains in headphones, so it is not something
// to carry across to another device.
const TIMER_SOUND_KEY = "burnclub-timer-sounds";

function timerSoundsEnabled() {
  return localStorage.getItem(memberKey(TIMER_SOUND_KEY)) !== "0";
}

function setTimerSoundsEnabled(on) {
  localStorage.setItem(memberKey(TIMER_SOUND_KEY), on ? "1" : "0");
}

// One short tone. Shaped with a quick attack and decay: a square-edged beep
// clicks, and a click in a quiet gym is worse than no sound.
//
// Two oscillators rather than one, and up in the 1-2kHz band. A pure sine is
// the easiest sound there is for music to mask — all of its energy sits at a
// single frequency, so anything playing at that frequency buries it. A
// triangle plus its octave spreads the energy across a band the ear is most
// sensitive to and music has least going on in, which is what makes a beep
// "cut through". Peak stays under 1.0 (volume x 1.4) so nothing clips.
function playTone(freq, ms, volume) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
  gain.connect(ctx.destination);
  [["triangle", freq, 1], ["sine", freq * 2, 0.4]].forEach((layer) => {
    const osc = ctx.createOscillator();
    const mix = ctx.createGain();
    osc.type = layer[0];
    osc.frequency.value = layer[1];
    mix.gain.value = layer[2];
    osc.connect(mix).connect(gain);
    osc.start(now);
    osc.stop(now + ms / 1000 + 0.02);
  });
}

// Ten seconds left: two notes. Still the quieter of the two cues — it is a
// nudge to start finishing, not an instruction to stop — but no longer the
// gentle thing it was, because gentle lost to the radio.
function cueTenSeconds() {
  if (!timerSoundsEnabled()) return;
  playTone(1480, 140, 0.45);
  setTimeout(() => playTone(1480, 140, 0.45), 190);
}

// Time up: three rising notes, as loud as this can go without distorting.
function cueSegmentEnd() {
  if (!timerSoundsEnabled()) return;
  playTone(1175, 150, 0.6);
  setTimeout(() => playTone(1568, 150, 0.6), 160);
  setTimeout(() => playTone(2093, 320, 0.6), 320);
}

// The 3·2·1 lead-in (2026-12-04). Deliberately BELOW the other two cues: the
// warning is 1480 and the end run climbs 1175-2093, so a signal that means
// "about to begin" must not land in the band that means "about to end". Three
// ticks on one note and then a step up to go — the shape of every start
// signal there has ever been, and the only one of the three cues you can
// follow without looking at the phone, which is what it is for.
//
// A countdown nobody can hear is a countdown you have to watch, so this is
// the part of Get Ready that does the work. Still behind the member's own
// sound setting, like every other tone in here.
function cueGetReadyTick() {
  if (!timerSoundsEnabled()) return;
  playTone(784, 120, 0.45);
}

function cueGetReadyGo() {
  if (!timerSoundsEnabled()) return;
  playTone(1046, 260, 0.55);
}

// The cue that survives a muted phone, headphones full of music, or a member
// who has turned the sounds off: the big clock colours and pulses for the last
// ten seconds. `left` is seconds remaining, or null when nothing is counting,
// so it clears itself between screens.
function paintClockUrgency(left) {
  const clock = document.getElementById("player-clock");
  if (!clock) return;
  clock.classList.toggle("urgent", left !== null && left <= 10);
}

// ---------------- Keeping the screen on (2026-10-22) ----------------
// Members are starting to run workouts from a laptop propped in the room
// (Chris, 2026-10-22), and a laptop nobody touches through a 90-second rest
// dims and then locks. The phone had the same problem and it mattered less
// only because a phone gets picked up.
//
// Bracketed by startHeartbeat/stopHeartbeat, which already mark exactly the
// span where a workout is live: start() turns both on, finish() and exit()
// turn both off.
//
// Every call is best-effort. The API is unsupported in some browsers, and
// even where it exists the request REJECTS when the page isn't visible or the
// battery is low — neither is an error worth showing a member mid-set, and
// the workout runs fine without it.
let screenWakeLock = null;

async function requestWakeLock() {
  if (!("wakeLock" in navigator) || screenWakeLock) return;
  try {
    screenWakeLock = await navigator.wakeLock.request("screen");
    // The browser drops it whenever the tab is hidden, and does NOT give it
    // back on return. Without this, switching tabs once during a workout
    // silently ends the whole thing.
    screenWakeLock.addEventListener("release", () => { screenWakeLock = null; });
  } catch (e) {
    screenWakeLock = null;
  }
}

function releaseWakeLock() {
  if (!screenWakeLock) return;
  const held = screenWakeLock;
  screenWakeLock = null;
  try { held.release(); } catch (e) { /* already gone */ }
}

// Coming back to the tab mid-workout re-takes it. Keyed on the heartbeat
// rather than on the screen being visible: that is the one flag that means
// "a workout is actually running", so a member reading Progress between sets
// doesn't get the lock taken out from under a live session.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && Player.heartbeatId) requestWakeLock();
});

// The one sentence on the finish screen. A top-level function rather than an
// inline template inside finish() so it can be tested on its own: this string
// told every member "You completed all 1 blocks of Week 7 Circuit" once a
// week for eight weeks, because the weekly Fit & Functional Circuit is built
// from a single block (tester T-56).
// How many of the workout's blocks the member actually did any of.
//
// A block whose every real phase was skipped was not done, whatever the
// finish screen used to say (tester T-73). Rests and the weights screen are
// not work: skipping a rest is not skipping the block, and a superset whose
// first round was skipped but whose other three were done is still a block
// the member did.
function blocksWorked(phases, skipped) {
  const perBlock = new Map();
  (phases || []).forEach((p, i) => {
    if (!p || p.blockIndex == null) return;
    if (p.kind === "rest") return;
    const already = perBlock.get(p.blockIndex) || false;
    perBlock.set(p.blockIndex, already || !(skipped && skipped.has(i)));
  });
  let n = 0;
  perBlock.forEach((did) => { if (did) n += 1; });
  return n;
}

function completionSentence(circuit, blocksDone) {
  const blocks = (circuit && circuit.blocks && circuit.blocks.length) || 0;
  const title = (circuit && circuit.title) || "your workout";
  // "You completed all 4 blocks" over a block the member had just explicitly
  // skipped, with the app's own warning still fresh ("This skips the whole
  // EMOM block, not just part of it") — tester T-73.
  if (Number.isFinite(blocksDone) && blocksDone >= 0 && blocksDone < blocks) {
    return `You finished ${blocksDone} of ${blocks} blocks of ${title}.`;
  }
  // A one-block workout names the workout instead of counting to one.
  // "all 1 block" is grammatical and still reads like a bug, so the count
  // only appears when there is more than one thing to count.
  if (blocks < 2) return `You completed ${title}.`;
  return `You completed all ${blocks} blocks of ${title}.`;
}

// The heaviest number the app will take for a single set. The column behind
// it is numeric(6,2) (`supabase/01-schema.sql:202`), so anything from 10000
// up is refused by Postgres and used to jam that member's weights for ever
// (tester T-59) — but the number that actually reaches members is smaller
// and more ordinary than the column limit. A mistyped `80` becomes `8850`
// (tester T-60), which the column would have accepted and filed as a
// personal best. 2000 sits far above any real lift in either unit and far
// below the column's ceiling. One place to change it if Chris disagrees.
const MAX_LOGGED_WEIGHT = 2000;

// What a weight box holds, decided once, for the three places that ask:
// seeding the pre-fill, every keystroke, and the test. Returns a state
// rather than a number because "blank" and "impossible" are different
// answers — blank means they did not lift it, impossible means they typed
// something that must not be stored OR shown as if it were stored.
// "12,5" is twelve and a half to most of the world, and an iOS numeric keypad
// offers the comma. The input cleaner used to strip it, turning 12,5 into 125
// — ten times the weight, silently, on every set it carried down to (tester
// T-68). "1,000" is a thousand, though, so: one comma with one or two digits
// behind it is a decimal point; anything else is a separator and goes.
function normaliseDecimalComma(text) {
  if (text.indexOf(",") === -1) return text;

  // T-135 (2026-12-20). This used to end `: text.replace(/,/g, "")` — ANY
  // string that was not the decimal shape had its commas stripped and was
  // handed on as if it were a number. So "22,5," — one slip on a key next to
  // the one you want — became 225, passed "Numbers only", passed the 2000
  // cap because 225 lb is an ordinary weight, and was pre-filled into every
  // remaining set and synced to Kelly as real coaching data. Nothing on
  // screen said anything. "12,,5" became 125 the same way, and ",5" became 5.
  //
  // T-68 is recorded in NOTES.md as having fixed "ten times the weight,
  // silently". It fixed the comma that IS a decimal point; it left every
  // other comma string silently reinterpreted. A malformed number must be
  // refused, not guessed at.
  //
  // So: commas are stripped only in the two shapes where they are really
  // separators. Anything else keeps its commas, fails the caller's
  // `^\d*\.?\d*$` test, and the member is told it was not saved.

  // One trailing comma is someone still typing — "22," on the way to "22,5" —
  // and is tolerated exactly as the caller already tolerates "22.".
  const body = text.replace(/,$/, "");
  if (body.indexOf(",") === -1) return body;

  // A decimal comma: one comma with one or two digits behind it.
  const dec = /^(\d+),(\d{1,2})$/.exec(body);
  if (dec) return dec[1] + "." + dec[2];

  // Thousands separators, in the only shape they legally take. "1,234.5"
  // lands here rather than falling through to a blind strip.
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(body)) return body.replace(/,/g, "");

  // Malformed. Hand it back with its commas so it is refused.
  return text;
}

function parseLoggedWeight(raw) {
  const text = normaliseDecimalComma(String(raw == null ? "" : raw).trim());
  if (!text) return { state: "blank", value: null };
  if (!/^\d*\.?\d*$/.test(text)) return { state: "rejected", value: null, why: "Numbers only" };
  const val = Number(text);
  // A number too long to BE one. Around 310 digits overflow to Infinity, and
  // that used to be returned as `blank` — so markWeightInput cleared the
  // warning and the box sat there holding 5,000 characters in ordinary black
  // with nothing saved and nothing said (tester T-95). A key held down or a
  // bad paste is enough.
  //
  // It is over the cap by any reading. The line below still answers `blank`
  // for a lone "0", "0." or "." because another keystroke turns each of those
  // into a real weight — marking them red would flash a warning at a member
  // halfway through typing 0.5. Nothing rescues an overflow but deleting, so
  // this one is a refusal.
  if (val === Infinity) {
    return { state: "rejected", value: null, why: "Over " + MAX_LOGGED_WEIGHT };
  }
  if (!Number.isFinite(val) || val <= 0) return { state: "blank", value: null };
  if (val > MAX_LOGGED_WEIGHT) {
    return { state: "rejected", value: null, why: "Over " + MAX_LOGGED_WEIGHT };
  }
  // Two decimal places is what the column keeps; rounding here means the
  // device and the server hold the same number rather than nearly the same.
  return { state: "ok", value: Math.round(val * 100) / 100 };
}

// Every weight box in the app goes through here (tester T-65).
//
// The end-of-block screen was given a cap, a cleaner and select-on-focus for
// T-60; the AMRAP list and the EMOM field — a second, completely separate
// place the app asks for a weight — kept none of it, so 5,000 lb went
// straight into the member's history as a personal best. Three screens, one
// door, so the next screen that asks for a weight cannot quietly be the
// fourth exception.
function readWeightBox(input) {
  // Digits, a decimal point and a comma survive; a second point does not.
  const cleaned = input.value
    .replace(/[^0-9.,]/g, "")
    .replace(/(\..*)\./g, "$1")
    // A comma between digits is this box's decimal point and has been read as
    // one since T-68 — but only the reading was fixed, not the box. So `37,5`
    // typed into set 1 sat there reading "37,5" while sets 2, 3 and 4, which
    // the app filled from the parsed number, read "37.5". All four stored
    // 37.5; the column just did not look like it agreed with itself
    // (tester T-95).
    //
    // Only once the digits after the comma are there: rewriting "37," would
    // delete the comma as the member typed it, and they could never enter a
    // decimal this way at all. Same length either way, so the caret cannot be
    // moved by this — which on this box is the whole of T-74, T-80, T-83,
    // T-85, T-90 and T-91.
    .replace(/^(\d+),(\d{1,2})$/, "$1.$2");
  return setWeightBoxValue(input, cleaned);
}

// The one place a weight box's value is written, by the member's own keystroke
// or by the app, and the one place the red mark beside it is decided
// (tester T-90).
//
// They were two things. The EMOM hands its single box to the next exercise
// every minute and refills it through fillWeightBox(), which set the value and
// left the mark alone — so a 2500 refused on minute 2 left the box red, with
// "Over 2000 — not saved" beside it, on the empty box of minute 4. The member
// is told an empty box was not saved, about a number they typed two minutes
// ago, on a rotation they never touched.
//
// The mark describes what is in the box. So it is set where the value is set,
// and there is nowhere else to set a value from.
function setWeightBoxValue(input, value) {
  const next = value == null ? "" : String(value);
  // Only when it actually differs: assigning an input's value moves the caret
  // to the end in some engines, and this runs on every keystroke.
  if (input.value !== next) input.value = next;
  const parsed = parseLoggedWeight(next);
  markWeightInput(input, parsed);
  return parsed;
}

// Tapping a pre-filled box selects what is in it, so typing replaces the
// number instead of being spliced into it (T-60).
//
// The select has to be deferred a tick, because the browser places the caret
// after the focus handler runs and undoes a synchronous select(). That tick is
// a race, and on a phone — where the keyboard is already up by the second box,
// so there is nothing to wait for — it loses (tester T-74). Tap a box holding
// 15, type 20 with no pause, and both keystrokes land before the select: 1205,
// under the cap, so it is stored, carried down the column, synced and filed as
// a personal best. The mirror case is worse still: one keystroke lands, the
// select then takes the whole box, and the next keystroke wipes the lot — 20
// typed, 0 recorded.
//
// So both selects are now best-effort, and correctness no longer rests on
// either of them landing. What the box held when it was tapped is remembered,
// and if the first thing typed turns out to have been spliced into that number
// rather than replacing it, the splice is undone and only what was typed is
// kept.
function selectWeightBoxOnFocus(input) {
  armWeightBox(input);
  trySelectWeightBox(input);
  // Second pass, for the caret the browser places after this handler. Skipped
  // the moment anything has been typed, so it can no longer eat a keystroke.
  // setTimeout rather than requestAnimationFrame, which does not fire in a tab
  // that is not being drawn — a real state for a phone that has just woken.
  setTimeout(() => {
    if (input.dataset.weightBoxFresh !== "1") return;
    if (document.activeElement !== input) return;
    trySelectWeightBox(input);
  }, 0);
}

// select() does nothing on a number input and setSelectionRange() throws
// InvalidStateError there, which is why every weight box is a text input with
// inputmode="decimal". Wrapped anyway: a box that cannot be selected must
// still be typable.
function trySelectWeightBox(input) {
  try { input.select(); } catch (e) {}
}

// Remembers what the box held, so the first thing typed into it can be told
// from the number that was already there.
//
// Tapping in is not the only way a box comes to hold a number the member is
// about to type over. On an EMOM the box is NEVER re-focused between rotations
// — the keyboard is already up and the app simply refills the field with the
// last weight as the clock hands it to the next exercise. Arming only on focus
// meant the correction never ran there at all, so 15 with 20 typed over it
// still gave 1205, stored and synced (tester T-80). Anything that changes a
// weight box under the member arms it.
function armWeightBox(input) {
  wireWeightBoxTyping(input);
  input.dataset.weightBoxFresh = "1";
  input.dataset.weightBoxWas = input.value;
}

// The one way the app puts a number into a weight box: the value, the mark
// that goes with it, and the arming, in that order.
function fillWeightBox(input, value) {
  setWeightBoxValue(input, value);
  armWeightBox(input);
}

let weightSpliceWatcherWired = false;

// Two listeners, and the difference between them matters.
//
// The correction is ONE listener, on the document, in the capture phase. It has
// to run before whichever input handler the screen itself attached, because
// those handlers are what carry a weight down the column, record it against the
// exercise and check it for a personal best — a correction attached to the box
// would run last, after the wrong number had already been spread around. In the
// capture phase the value is put right before the screen ever reads it, so no
// screen needs to know this exists.
//
// It deliberately uses the plain input event. The first version of this fix
// cancelled `beforeinput` instead, and its unit tests passed — because the fake
// browser in the tests implemented beforeinput and the real one did not deliver
// it at all. An event that may or may not arrive is no basis for a fix that
// stops a wrong weight being stored.
function wireWeightBoxTyping(input) {
  if (!weightSpliceWatcherWired) {
    weightSpliceWatcherWired = true;
    document.addEventListener("input", (e) => undoWeightSplice(e.target, e), true);
    document.addEventListener("click", (e) => armWeightBoxOnTap(e.target), true);
  }
  if (input.dataset.weightBoxWired === "1") return;
  input.dataset.weightBoxWired = "1";
  // Per box, and only ever on a box that has been tapped: the EMOM field
  // outlives every exercise rotation.
  input.addEventListener("blur", () => { delete input.dataset.weightBoxFresh; });
}

// Tapping a box that is ALREADY focused fires no focus event. The browser
// still moves the caret to wherever the thumb landed, so the member's
// correction was spliced into the old number: 60, tap, 5 meaning 65, and the
// box held 650 — carried down every set, under the cap, no warning, filed as a
// personal best (tester T-85).
//
// That is the fourth entry point into the same bug, and the first three were
// each fixed one at a time: focus (T-74), the app refilling the field between
// EMOM rotations (T-80), a backspace spending the arming (T-83). The pattern
// in all four is that the arming hung off a state CHANGE — focus, a refill —
// while the thing that actually endangers the number is the member putting the
// caret somewhere. A click says that, every time, focused or not. So this
// listens for the gesture rather than for another state change, and does it on
// the document beside the correction itself, so no screen has to remember.
//
// It selects as well as arms, which is the visible half: the number highlights
// on the second tap exactly as it does on the first, so the box stops quietly
// behaving differently depending on how many times it has been tapped. The
// select stays best-effort — correctness rests on the correction below, never
// on the select landing (T-74).
function armWeightBoxOnTap(input) {
  // A weight box is one the app has already armed at least once. Every box
  // reaches that state the moment it is first focused or first filled, both of
  // which happen before a second tap is possible, so there is nothing to mark
  // at the three places boxes are built — and so a fourth place cannot forget.
  if (!input || !input.dataset) return;
  if (input.dataset.weightBoxWired !== "1") return;
  armWeightBox(input);
  trySelectWeightBox(input);
}

// The first thing typed after tapping into a box that already held a number
// replaces that number. Runs once per visit to the box, for every box in the
// app, and ignores anything that is not a weight box the member has just tapped.
function undoWeightSplice(input, event) {
  if (!input || !input.dataset) return;
  if (input.dataset.weightBoxFresh !== "1") return;
  const was = input.dataset.weightBoxWas || "";
  const now = input.value;
  // `input` IS an InputEvent and carries inputType — checked in the browser,
  // because `beforeinput` turned out not to be delivered at all and a fix that
  // rests on an event that may not arrive is no fix (T-74).
  const how = event && typeof event.inputType === "string" ? event.inputType : "";

  // A backspace as the first thing after tapping in. Had the select landed,
  // the whole box would have gone with it — so it does. Before this, the
  // deletion spent the one correction and the digits typed afterwards were
  // spliced into what was left: 35, backspace, 40 gave 405, carried down the
  // column (tester T-83).
  if (how.indexOf("delete") === 0) {
    delete input.dataset.weightBoxFresh;
    if (!was || now === "") return;
    setWeightBoxValue(input, "");
    try { input.setSelectionRange(0, 0); } catch (e) {}
    return;
  }

  delete input.dataset.weightBoxFresh;
  // Shorter means the browser replaced a selection, which is already right.
  // Without an inputType to go on this is genuinely ambiguous — deleting a
  // character from "25" and replacing "25" with "2" both leave "2" — so an
  // engine that does not report one gets the safe half of the rule rather
  // than a guess that could empty a box the member had just filled.
  if (!was || now.length <= was.length) return;
  const caret = typeof input.selectionEnd === "number"
    && isFinite(input.selectionEnd) ? input.selectionEnd : null;
  // With no caret to go on, several characters arriving at once cannot be
  // taken apart with any confidence, so they are left alone rather than
  // guessed at. One character still can be, which keeps T-74, T-80, T-83 and
  // T-85 fixed on an engine that reports no selection on a text input.
  const typed = caret === null
    ? (now.length - was.length === 1 ? splicedAddition(was, now) : null)
    : insertedIntoBox(was, now, caret, event && event.data);
  if (typed === null || typed === now) return;    // not a splice; leave it be
  setWeightBoxValue(input, typed);
  try { input.setSelectionRange(typed.length, typed.length); } catch (e) {}
}

// What the member just put into the box, worked out from where the caret
// ended up rather than from the shape of the two strings (tester T-91).
//
// Matching a common prefix and suffix is exactly right for ONE character and a
// guess for several. With "35" in the box and "50" put in after the 3, the
// prefix match eats the original 35 and hands back "05" — 5 lb, carried down
// every set of the exercise, under the cap, no warning. The same arithmetic
// answers "7.53" for a 3 with 37.5 put in front of it, and "205" for a 12.5
// with 205 put into it.
//
// The browser already knows the answer and says so twice: the caret sits
// immediately after whatever was just put in, and an insertText carries the
// inserted string in `event.data`. Both were read off the live site with a
// real insertion before this was written — the beforeinput lesson from T-74 is
// that a fix resting on something the engine may not deliver is no fix. The
// caret is the rule because every weight box is a text input and always has
// one; `data` is a cross-check, because a paste reports none.
//
// Null when the box was not simply added to. An autofill or an autocorrect
// that rewrote the whole value is the member's business, not a splice.
function insertedIntoBox(was, now, caret, data) {
  const added = now.length - was.length;
  if (added <= 0) return null;
  // No bounds test on the caret: a position that could not have produced this
  // box fails the two comparisons below anyway, because they only hold when
  // what is in front of the insertion and what follows it are what the old
  // number had in those places — which forces the two strings to be the same
  // length everywhere a caret outside the box would put the split. A guard
  // here would be a line that can never change an answer, and would suggest
  // these two do less than they do.
  const at = caret - added;                      // where it went in
  if (now.slice(0, at) !== was.slice(0, at)) return null;
  if (now.slice(caret) !== was.slice(at)) return null;
  const inserted = now.slice(at, caret);
  if (typeof data === "string" && data !== "" && data !== inserted) return null;
  return inserted;
}

// The same question answered without a caret, for an engine that reports none.
// Only ever asked about a single character, where matching a common prefix and
// suffix is unambiguous — see insertedIntoBox above for why it is not, beyond
// that.
function splicedAddition(was, now) {
  let head = 0;
  while (head < was.length && was[head] === now[head]) head++;
  let tail = 0;
  while (tail < was.length - head
    && was[was.length - 1 - tail] === now[now.length - 1 - tail]) tail++;
  if (head + tail !== was.length) return null;
  return now.slice(head, now.length - tail);
}

// Says so on the row itself. A number the app will not store must never look
// like one it has stored — the box is the only thing the member reads.
function markWeightInput(input, parsed) {
  // FOUR screens have weight boxes now, and they are laid out differently:
  // the end-of-block checklist row, an AMRAP list row, the EMOM field, and
  // the between-sets rest card.
  //
  // .rest-log-row was missing from this list until 2026-12-20 (T-131), so the
  // rest card fell through to input.parentElement — .rest-log-field, a flex
  // row that does NOT wrap. The warning carries flex-basis: 100%, so landing
  // there forced the field to full width and collapsed .rest-log-main (it is
  // min-width: 0) — the exercise name vanished behind the box, and on a
  // six-move superset there was no way to tell which lift was being rejected.
  // Named here, the warning lands on the row and drops to its own line.
  const row = input.closest(".weight-row, .amrap-row-line2, .player-emom-weight, .rest-log-row")
    || input.parentElement;
  let warn = row ? row.querySelector(".weight-log-warn") : null;
  if (parsed.state === "rejected") {
    input.classList.add("is-bad");
    if (!warn && row) {
      warn = document.createElement("span");
      warn.className = "weight-log-warn";
      row.appendChild(warn);
    }
    if (warn) warn.textContent = parsed.why + " — not saved";
    return;
  }
  input.classList.remove("is-bad");
  if (warn) warn.remove();
}

// How long a control ignores taps after the app has just put it under the
// member's thumb (tester T-66). Long enough to swallow the second half of a
// double tap; short enough that a tap aimed at what is now on screen is not,
// since seeing a new screen and deciding to tap it takes a person longer
// than this.
const NEW_CONTROL_DEAD_MS = 400;

// The 3·2·1 lead-in between the Start tap and the clock (2026-12-04). Three,
// not five: it is time to put the phone down and stand up, not a rest. Long
// enough that the member is not reading the screen when the work clock starts,
// which is the whole point of it.
const GET_READY_SECONDS = 3;

const Player = {
  circuit: null,
  phases: [],
  index: 0,
  remaining: 0,
  // The clock's source of truth is a wall-clock deadline, not `remaining`
  // (2026-08-21). `remaining` is still what everything else reads, but it is
  // now *computed* from this each tick rather than decremented by one.
  // A decrementing counter silently loses however long the OS stops firing
  // timers for, which on a backgrounded tab is the whole time you were away:
  // a 5s stall cost 4s of clock and never came back. Deriving it from
  // Date.now() means throttling can delay the repaint but can't change the
  // number it repaints to.
  deadlineAt: null,
  lastShownRemaining: null,
  heartbeatId: null,
  intervalId: null,
  paused: false,
  amrapRoundsByBlock: {},
  // Whether this session has already been written down. Finishing is the one
  // action in the app that writes a row the member can see and cannot delete,
  // and it had no guard at all (tester T-77).
  finished: false,
  // When the app last changed what is under the member's thumb (tester T-66).
  screenChangedAt: 0,
  startedAt: null,
  // Time the member was away between leaving and resuming, so the elapsed
  // clock measures the workout rather than the gap (2026-11-23). Without it,
  // now that elapsed is what gets RECORDED, a session resumed after an hour
  // and a half would go into their history as a ninety-minute workout.
  awayMs: 0,
  // Phase indexes the member skipped through the confirm dialog. A block
  // counts as done if any of its real phases was not skipped (tester T-73).
  skippedPhases: new Set(),
  // Another tab took this workout over, so this screen is a stale view of
  // their session and must stop writing to the record (2026-12-09). Reset by
  // beginFresh() and resume(), which are the two ways this tab takes a
  // workout on.
  lostToAnotherTab: false,
  // Which blocks the member has already BEGUN, by blockIndex (2026-12-06).
  // The block transition screen is chosen positionally — isNewBlockStart() is
  // true whenever the current phase is the first of its block — and nothing
  // recorded that the block had already been started. So any renderPhase()
  // while parked on a block's first phase put the preview back up over a block
  // in progress: a swap did it every time on a straight-sets block (one phase,
  // therefore always its block's first), and with the clock still running
  // underneath on an interval. Keyed on blockIndex rather than phase index
  // because a swap rebuilds the queue, and because it has to outlive one.
  startedBlocks: new Set(),
  setsChecked: [],
  tickOrder: [],
  restIntervalId: null,
  restRemaining: 0,
  // The full length of the current rest, for gating the ten-second cue.
  restTotal: 0,
  restDeadlineAt: null,
  restLogRef: null,
  // What dismissing the rest card does: "advance" to the next phase,
  // "start" the phase already rendered behind it, or null to stay put.
  restThen: null,
  restCardKind: null,
  restIsLastSet: false,
  // The 3·2·1 lead-in. Nothing else reads these: they exist so dismissGetReady()
  // has something to clear, and so a stale deadline cannot outlive the card.
  readyIntervalId: null,
  readyDeadlineAt: null,

  // Nothing starts over an unfinished session without the member saying so
  // (tester T-86). Here rather than on the button, so a second way to start a
  // workout cannot be a second way to lose one.
  start(circuit) {
    if (offerBeforeStart(circuit)) return;
    this.beginFresh(circuit);
  },

  beginFresh(circuit) {
    // The coach's workout, kept aside untouched. this.circuit is whatever the
    // member is actually doing, which is the same object until they swap.
    this.sourceCircuit = circuit;
    this.swaps = {};
    this.circuit = circuit;
    this.phases = buildPhaseQueue(circuit);
    this.index = 0;
    this.amrapRoundsByBlock = {};
    // Starting fresh takes the workout outright - whatever another tab was
    // doing, this is a new session and clearInProgress()/persist() will own it.
    this.lostToAnotherTab = false;
    // A new session has not been written down yet (tester T-77).
    this.finished = false;
    this.startedAt = Date.now();
    this.awayMs = 0;
    this.skippedPhases = new Set();
    this.startedBlocks = new Set();
    this.deadlineAt = null;
    this.lastShownRemaining = null;
    this.sessionWeights = {};
    // Per set, keyed block|exercise|label — sessionWeights keeps the top
    // number for personal bests, this keeps what was actually lifted each set.
    this.setWeights = {};
    // The same idea for the screens that have ONE box per exercise rather than
    // one per set: the EMOM field that follows the clock, and the AMRAP list.
    // Without it the only record of those was sessionWeights, which holds
    // whatever was typed last, so backing off on the final rotation threw away
    // the heaviest thing the member lifted (tester T-76).
    this.roundWeights = {};
    // Which rotation the EMOM box currently belongs to. Correcting a typo
    // inside a rotation overwrites that rotation; the next one is a new entry.
    this.emomBindSeq = 0;
    // The rotation id each MINUTE of an EMOM was given, so a minute the member
    // returns to is the same rotation it was the first time. Tapping Back to
    // redo a minute used to allocate a new one, which under the heaviest rule
    // meant the number you went back to correct was the one that got kept
    // (tester T-81).
    this.emomSeqByMinute = {};
    this.cardioChoice = null;
    this.cardioMinutes = 0;
    this.steppingBack = false;
    this.restIncoming = false;
    closeExerciseVideo();
    document.getElementById("bottom-nav").style.display = "none";
    showScreen("screen-player");
    this.renderPhase();
    this.startHeartbeat();
  },

  // What the member is resting FOR, taken from the queue rather than from the
  // phase's own `upNext` (2026-11-05). upNext is a display STRING - sometimes
  // an exercise name, sometimes a whole block's label - so it can say what is
  // coming but cannot be looked up in the library.
  //
  // Walking the queue instead answers it for every kind of rest: between
  // stations, between rounds, and a standalone rest block a coach programmed.
  // Phases with nothing to show - another rest, the weight log, a cardio
  // choice - carry neither field, so they are skipped without naming them.
  upcomingExercises() {
    for (let i = this.index + 1; i < this.phases.length; i++) {
      const p = this.phases[i];
      if (Array.isArray(p.exercises) && p.exercises.length) return p.exercises;
      if (p.exerciseName) return [{ name: p.exerciseName, cue: p.exerciseCue }];
    }
    return [];
  },

  // Is the name on screen a substitute rather than the coach's choice?
  // Asked in three places now (the heading control and both row lists), so it
  // lives in one.
  isSwappedName(name) {
    return Object.values(this.swaps || {}).includes(name);
  },

  // Shows or hides the swap button, and remembers which exercise it means.
  updateSwapButton(name) {
    const btn = document.getElementById("player-swap-btn");
    if (!btn) return;
    // Only offered for something the library actually knows, because the list
    // is built from its tags. A one-off movement a coach typed by hand has
    // nothing to match against, and an empty picker is worse than no button.
    const known = name && EXERCISE_LIBRARY.some((e) => e.name === name);
    this.swapTarget = known ? name : null;
    // One control on every screen, and it is the small one (Chris, 2026-12-06:
    // "use the small swap everywhere"). This was a full-width pill reading
    // "Swap this exercise" while the superset card and the AMRAP rows already
    // used a 26px icon, so the same verb had three different sizes depending
    // on the block. The icon is the only form that fits all three: measured at
    // 320px, putting the WORD on an AMRAP row drops one-line exercise names
    // from 64% to 43%.
    const row = document.getElementById("player-swap-row");
    if (row) row.style.display = known ? "inline-flex" : "none";
    if (known) {
      // Says so when this screen is already showing a substitute, so a member
      // is never confused about why the name differs from the coach's plan.
      // The button no longer has room to say it, so the tag beside it does.
      const swapped = this.isSwappedName(name);
      btn.textContent = "\u21c4";
      btn.classList.toggle("is-swapped", swapped);
      const label = swapped ? "Swapped \u2014 change or undo" : "Swap this exercise";
      btn.title = label;
      btn.setAttribute("aria-label", label);
      const tag = document.getElementById("player-swapped-tag");
      if (tag) tag.hidden = !swapped;
    }
  },

  // Applies a substitution to the WHOLE workout, not just this screen. If a
  // member cannot do an exercise in block one they cannot do it in block three
  // either, and swapping it twice would be a worse answer than swapping once.
  swapExercise(fromName, toName) {
    if (!fromName) return;
    const original = this.originalNameFor(fromName);
    if (toName && toName !== original) this.swaps[original] = toName;
    else delete this.swaps[original];           // chose the original = undo

    this.circuit = applyExerciseSwaps(this.sourceCircuit, this.swaps);
    // Names do not change the SHAPE of the queue - same blocks, sets, rounds
    // and types - so the member keeps their place rather than being thrown
    // back to the start of the workout.
    const at = this.index;
    this.phases = buildPhaseQueue(this.circuit);
    this.index = Math.min(at, this.phases.length - 1);
    // A swap renames an exercise. It does not undo work already done.
    //
    // The sets branch of renderPhase() rebuilds the checklist empty - it has
    // to, it is the same code that opens a fresh phase - and renderPhase()
    // ends with persist(). So before this, swapping part-way through a
    // straight-sets block took the ticked sets off the screen AND out of the
    // saved record, with no undo and nothing said (tester T-102). A member
    // who did not notice stopped short of the sets they were owed.
    //
    // Carried across exactly as a resume carries them. The saved array still
    // lines up set for set, because applyExerciseSwaps() rewrites `name` and
    // nothing else: same blocks, same sets, same rounds, same kinds.
    const checked = Array.isArray(this.setsChecked) ? this.setsChecked.slice() : null;
    const order = Array.isArray(this.tickOrder) ? this.tickOrder.slice() : null;
    // The same carry for a timed block: a swap must not take the clock, the
    // controls or a pause off a block already under way (tester T-103).
    // Mutually exclusive with the ticks above - a sets phase has no duration
    // and a timed phase has no set list - so the two never both apply.
    const clock = this.liveClockSnapshot();
    this.renderPhase();
    // After renderPhase(), not before: it is renderPhase() that clears them,
    // and its own persist() runs on the way out, so restoring first would be
    // overwritten on the screen and in the record both. The persist() below
    // is what writes the restored ticks down.
    this.restoreSetTicks(checked, order);
    if (clock) this.restoreLiveClock(clock);
    this.persist();
  },

  // Would swapping `fromName` to `toName` put the same weighted movement
  // twice in one block? (tester T-107)
  //
  // Two rows of a block that share a name AND a cue share a weight SLOT:
  // restLogSlotsFor() keys a superset row `blockIndex|name|Set n` and
  // weightSlotFor() keys an AMRAP row `index|name|amrap-n`, neither carrying
  // the row's position. So the last number typed overwrites the first, and
  // since topWeightsFrom() then takes the heaviest of what SURVIVED, the
  // heavier lift is the one thrown away - out of the session, the finished
  // record and the personal-best history. Confirmed through to the database
  // on 2026-12-09: five `lifts` rows for nine sets of work.
  //
  // The cue is what normally keeps two copies of a lift apart - `Set 1 · left`
  // against `Set 1 · right` - and a swap cannot set a cue, so a swapped-in row
  // always collides with a cue-less row of the same name.
  //
  // Asked of the circuit the swap WOULD produce, not of the block on screen: a
  // swap applies to the WHOLE workout, so picking a substitute while on block
  // 1 can collide two rows of block 3 that the member is not even looking at.
  //
  // Only superset and amrap. A `sets` phase holds one exercise, and an EMOM's
  // field belongs to the current minute alone, keyed by emomSlotForNow(), so
  // neither can have two boxes open at once to collide.
  swapWouldCollide(fromName, toName) {
    if (!fromName || !toName || !this.sourceCircuit) return false;
    const original = this.originalNameFor(fromName);
    const next = { ...(this.swaps || {}) };
    if (toName !== original) next[original] = toName;
    else delete next[original];
    const circuit = applyExerciseSwaps(this.sourceCircuit, next);
    return (circuit.blocks || []).some((b) => {
      if (b.type !== "superset" && b.type !== "amrap") return false;
      const seen = new Set();
      return (b.exercises || [])
        // The same three exclusions the weight boxes themselves use: a hold is
        // held at whatever the lift was just done at, a drop is always lighter
        // than the set before it, and a bodyweight movement is never asked.
        // A row with no box cannot collide with anything.
        .filter((e) => !e.hold && !e.drop && exerciseTracksWeight(e.name))
        .some((e) => {
          const slot = `${e.name}|${e.cue || ""}`;
          if (seen.has(slot)) return true;
          seen.add(slot);
          return false;
        });
    });
  },

  // A member can swap a substitute for a different substitute. The map is
  // always keyed on what the COACH wrote, so chains cannot build up.
  originalNameFor(name) {
    const hit = Object.keys(this.swaps || {}).find((k) => this.swaps[k] === name);
    return hit || name;
  },

  stop() {
    // Settle `remaining` off the deadline before the interval dies, so a pause
    // (or an advance that reads `remaining` on the way out, like the cardio
    // banking below) sees the true figure and not the last tick's. Guarded on
    // intervalId because stop() also runs when no clock is going, and
    // deadlineAt would still be holding a previous phase's value.
    if (this.intervalId) {
      this.syncRemaining();
      clearInterval(this.intervalId);
    }
    this.intervalId = null;
    this.dismissRestOverlay();
    this.dismissGetReady();
  },

  syncRemaining() {
    if (this.deadlineAt === null) return;
    this.remaining = Math.round((this.deadlineAt - Date.now()) / 1000);
  },

  // Snapshot for the resume path. Cheap enough to call on every state change;
  // the heartbeat below covers the stretches where nothing changes (a member
  // resting between straight sets, say) so lastSeenAt stays honest.
  persist() {
    if (!this.circuit || this.index >= this.phases.length) return;
    // Another tab took this workout over. Everything on this screen is now a
    // stale view of somebody else's session, and one more write would undo
    // whatever they have done since.
    if (this.lostToAnotherTab) return;
    const awaitingStart = document.getElementById("player-start-btn").style.display === "block";
    localStorage.setItem(memberKey(IN_PROGRESS_STORAGE_KEY), JSON.stringify({
      circuitId: this.circuit.id,
      index: this.index,
      kind: this.currentPhase().kind,
      // Read by resolveResumeIndex() when the queue's SHAPE has changed under
      // an in-progress record.
      blockIndex: this.currentPhase().blockIndex,
      // Only meaningful while a clock is actually running — awaiting Start or
      // paused, `remaining` is the truth and the deadline is stale.
      deadlineAt: this.intervalId ? this.deadlineAt : null,
      remaining: this.remaining,
      paused: this.paused,
      awaitingStart,
      startedAt: this.startedAt,
      awayMs: this.awayMs,
      skippedPhases: [...this.skippedPhases],
      // A Set cannot be JSON, so the same array round-trip skippedPhases uses
      // above. Without this a resume re-showed the preview for a block the
      // member was already in the middle of (Chris, 2026-12-06).
      startedBlocks: [...this.startedBlocks],
      // THE OPEN REST CARD (tester T-115). For a superset the card standing
      // open IS the member's position - the round they just finished is
      // recorded by nothing else, because dismissing the card is what
      // advances. Without this a reload during the rest handed that round
      // straight back and asked them to do it again.
      restCard: this.restCardKind ? {
        kind: this.restCardKind,
        then: this.restThen,
        logRef: this.restLogRef,
        isLast: this.restIsLastSet,
        paused: this.restPaused,
        remaining: this.restRemaining,
        // Deadline while a clock is actually running, so time away is time
        // rested - the same rule the phase clock above follows.
        deadlineAt: this.restIntervalId ? this.restDeadlineAt : null,
      } : null,
      lastSeenAt: Date.now(),
      ownerTab: TAB_ID,
      amrapRoundsByBlock: this.amrapRoundsByBlock,
      sessionWeights: this.sessionWeights,
      setWeights: this.setWeights,
      roundWeights: this.roundWeights,
      emomBindSeq: this.emomBindSeq,
      emomSeqByMinute: this.emomSeqByMinute,
      setsChecked: this.setsChecked,
      tickOrder: this.tickOrder,
      cardioChoice: this.cardioChoice,
      cardioMinutes: this.cardioMinutes,
      // Session-only, but a resume IS the same session - coming back from a
      // phone call to the exercise you swapped away from would be its own bug.
      swaps: this.swaps,
    }));
  },

  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatId = setInterval(() => this.persist(), IN_PROGRESS_HEARTBEAT_MS);
    requestWakeLock();
  },

  // Hand the workout over for real (tester T-109, 2026-12-10).
  //
  // v141 set a flag and left the member looking at a player that still worked:
  // buttons responded, the rest clock ticked, and the only word they got was a
  // toast that faded. Everything they then recorded went nowhere, because
  // persist() was refusing - and that was the GOOD half. finish() and exit()
  // were not checking at all, so the abandoned tab could still log a workout
  // nobody did and clear the record the live tab was using.
  //
  // So leave the screen. A player that cannot save anything has no business
  // looking like a player, and the resume overlay says it in a way that does
  // not disappear on its own.
  // Idempotent in its STATE, but it always explains itself: finish() routes
  // here too, and a member who taps Finish on a tab that has already stood
  // down must not get silence.
  standDown() {
    if (!this.lostToAnotherTab) {
      this.lostToAnotherTab = true;
      this.stopHeartbeat();
    }
    this.stop();
    this.closeSkipConfirm();
    this.hideBlockTransition();
    const title = this.circuit ? this.circuit.title : "That workout";
    // Nothing is persisted or cleared on the way out: this tab owns none of
    // it, and the tab that does is mid-workout.
    showTab("tab-home");
    renderResumeBanner();
    showResumeOverlay({
      title: "Taken over in another tab",
      body: `${title} is now being tracked in the other tab, and anything `
        + `recorded on this one since is not saved. Carry on there.`,
      primary: "OK",
      secondary: "Open it here instead",
      onPrimary: () => {},
      // Taking it back is the same takeover as from the resume banner, record
      // and all - not a resume of this tab's stale copy.
      onSecondary: () => {
        const rec = loadInProgress();
        const circuit = rec && CIRCUITS.find((c) => c.id === rec.circuitId);
        if (!rec || !circuit) { showToast("That workout has finished."); return; }
        this.lostToAnotherTab = false;
        this.resume(circuit, rec, { takeOver: true });
      },
    });
  },

  stopHeartbeat() {
    if (this.heartbeatId) clearInterval(this.heartbeatId);
    this.heartbeatId = null;
    releaseWakeLock();
  },

  // Rebuilds the player from a stored record. How the clock comes back is the
  // only part that varies by format, and it's the whole policy in one place:
  //   AMRAP     — never stopped. Its clock is the workout, so it's read
  //               straight off the stored deadline and may already be spent.
  //   EMOM      — back to the top of the minute they were in, exactly where
  //               the Back button would land them.
  //   everything else — the phase they were on, from the top, full clock.
  // Anything that was already waiting on Start (or paused) stays that way.
  resume(circuit, rec, opts) {
    // Refuse the second tab (Chris, 2026-12-09), rather than let two of them
    // write to one record. Taking over is still offered, because the member
    // may well have abandoned the other tab without closing it - and the
    // takeover re-reads the record first, so it carries on from where that tab
    // actually got to rather than from this one's older idea of it.
    //
    // takeOver skips the guard rather than re-asking: the other tab still owns
    // the record at this point, so without it the answer to the dialog raises
    // the dialog again, for ever.
    const live = loadInProgress();
    if (!(opts && opts.takeOver) && inProgressHeldByAnotherTab(live)) {
      // The heartbeat says SOME page owns this. Ask whether it is still there
      // before telling the member it is (tester T-114): after a reload of the
      // only tab - which on a phone is most reloads - nobody answers, and the
      // member should simply get their workout back.
      probeOwnerAlive(circuit.id).then((alive) => {
        if (!alive) {
          this.resume(circuit, loadInProgress() || rec, { takeOver: true });
          return;
        }
        showResumeOverlay({
          title: "Open in another tab",
          body: `${circuit.title} is being tracked in another tab. Rounds and `
            + `weights are saved there. Taking over here picks up where that tab `
            + `has got to, and stops it tracking.`,
          primary: "Take over here",
          secondary: "Cancel",
          onPrimary: () => this.resume(circuit, loadInProgress() || rec, { takeOver: true }),
          onSecondary: () => {},
        });
      });
      return;
    }
    this.lostToAnotherTab = false;
    this.sourceCircuit = circuit;
    this.swaps = rec.swaps || {};
    this.circuit = applyExerciseSwaps(circuit, this.swaps);
    this.phases = buildPhaseQueue(this.circuit);
    this.index = this.resolveResumeIndex(rec);
    // A session being picked up has not been written down either, or it would
    // not be in progress (tester T-77).
    this.finished = false;
    // Was a single `amrapRounds` number until 2026-10-21. It was reset in
    // start() and nowhere else, so a workout with two AMRAP blocks carried the
    // first block's count into the second and kept adding. No workout has ever
    // had two, so the bug was latent — but it is a count, and a count that
    // silently belongs to the wrong block is the kind of thing nobody notices
    // until a benchmark depends on it.
    //
    // An in-flight record from the old shape has exactly one AMRAP to belong
    // to, by the same argument, so it is mapped onto that block.
    this.amrapRoundsByBlock = rec.amrapRoundsByBlock || {};
    if (!rec.amrapRoundsByBlock && rec.amrapRounds) {
      const onlyAmrap = this.phases.find((ph) => ph.kind === "amrap");
      if (onlyAmrap) this.amrapRoundsByBlock[onlyAmrap.blockIndex] = rec.amrapRounds;
    }
    this.startedAt = rec.startedAt || Date.now();
    // Everything between the last heartbeat and now is time they were not in
    // the workout. Accumulated, so a second resume does not forget the first.
    this.awayMs = (rec.awayMs || 0) + Math.max(0, Date.now() - (rec.lastSeenAt || Date.now()));
    this.skippedPhases = new Set(rec.skippedPhases || []);
    // An in-flight record written before 2026-12-06 carries no startedBlocks,
    // so it resumes with an empty set and shows the preview once, exactly as
    // it did before the fix. Nothing to migrate.
    this.startedBlocks = new Set(rec.startedBlocks || []);
    this.sessionWeights = rec.sessionWeights || {};
    this.setWeights = rec.setWeights || {};
    // Carried across a resume like the others: a session picked up after a
    // phone call must still know what was lifted before it.
    this.roundWeights = rec.roundWeights || {};
    this.emomBindSeq = rec.emomBindSeq || 0;
    this.emomSeqByMinute = rec.emomSeqByMinute || {};
    this.cardioChoice = rec.cardioChoice || null;
    this.cardioMinutes = rec.cardioMinutes || 0;
    this.steppingBack = false;
    this.restIncoming = false;
    this.paused = false;
    closeExerciseVideo();
    document.getElementById("bottom-nav").style.display = "none";
    showScreen("screen-player");

    const phase = this.currentPhase();
    const liveClock = !rec.awaitingStart && !rec.paused && rec.deadlineAt;

    if (liveClock && phase.kind === "amrap") {
      this.remaining = Math.round((rec.deadlineAt - Date.now()) / 1000);
      if (this.remaining <= 0) {
        // The cap ran out while they were away. The rounds they logged still
        // count; the block is simply over.
        this.renderPhase();
        this.advance();
        this.startHeartbeat();
        return;
      }
      this.resumeInto(phase, this.remaining, true);
    } else if (liveClock && phase.kind === "emom") {
      // Measured at lastSeenAt, not now. The whole point of the EMOM rule is
      // that the clock did NOT run while they were away, so counting to the
      // present would charge them for the absence and drop them minutes
      // further into the block than they ever got.
      const elapsed = phase.duration - Math.round((rec.deadlineAt - rec.lastSeenAt) / 1000);
      const minute = Math.max(0, Math.floor(elapsed / phase.interval));
      this.resumeInto(phase, phase.duration - minute * phase.interval, false);
    } else if (liveClock) {
      this.resumeInto(phase, phase.duration, false);
    } else {
      this.resumeInto(phase, rec.remaining || phase.duration, false);
    }
    this.restoreSetTicks(rec.setsChecked, rec.tickOrder);
    this.restoreRestCard(rec.restCard);
    this.startHeartbeat();
  },

  // Put the member back where the rest card had them (tester T-115).
  //
  // Only the two cards that can HOLD something. A superset's card holds the
  // member's position outright. A straight-sets last-set card holds the
  // weight logging and the Continue that advances. A station rest holds
  // neither: advance() has already moved on and the next station is rendered
  // awaiting Start, so a reload there loses the countdown and nothing else -
  // it is left alone deliberately rather than reconstructed from `leaving`.
  restoreRestCard(saved) {
    if (!saved || (saved.kind !== "superset" && saved.kind !== "set")) return;
    const phase = this.currentPhase();
    if (!phase) return;

    // A card with no clock - the last unit of work in a block - is the way
    // out of that block and the place the weight is logged. It never expires,
    // so it is simply re-opened.
    const timed = !saved.isLast && (saved.deadlineAt || saved.remaining);
    if (timed) {
      const left = saved.deadlineAt
        ? Math.round((saved.deadlineAt - Date.now()) / 1000)
        : saved.remaining;
      // The rest ran out while they were away, so it is over. Dismissing the
      // card is what advances, and the clock would have done it for them.
      if (left <= 0) {
        if (saved.then === "advance") this.advance();
        return;
      }
      this.reopenRestCard(saved, phase);
      this.restRemaining = left;
      // A resumed rest does not know its original length, so what is LEFT
      // stands in. It gates the same question well enough: 40s still to go gets
      // a ten-second warning, 12s does not, and the end cue fires either way.
      this.restTotal = left;
      const clockEl = document.getElementById("rest-overlay-clock");
      if (clockEl) clockEl.textContent = formatClock(left);
      this.startRestTick();
      return;
    }
    this.reopenRestCard(saved, phase);
  },

  reopenRestCard(saved, phase) {
    if (saved.kind === "superset") this.showSupersetRest(phase);
    else this.showSetPopup(saved.logRef, phase, saved.then === "advance");
  },

  // renderPhase() decides the clock and the Start button for itself, so
  // resuming re-runs it and then overrides both.
  resumeInto(phase, remaining, running) {
    this.renderPhase();
    this.stop();
    this.remaining = remaining;
    this.updateClock();
    if (running) {
      this.beginPhaseTimer();
    } else if (phase.duration) {
      document.getElementById("player-controls").style.display = "none";
      this.awaitStart();
      this.renderBackBtn();
    } else {
      // No clock on this phase (sets or superset), so there's nothing
      // for Start to start. renderPhase() has already put up the right
      // control — the checklist or Mark Set Complete — and offering Start
      // beside it would run a timer against an undefined duration.
      this.renderBackBtn();
    }
    this.persist();
  },

  // Set ticks are DOM state that renderPhase() rebuilds empty, so they have to
  // be re-applied after it. Only the visual half — showSetPopup isn't called,
  // since a resumed member shouldn't land in a rest popup they didn't trigger.
  // Where a resumed workout should land.
  //
  // The phase queue's SHAPE is not fixed across deploys. The player redesign
  // removes phases as each block type is converted — the `log-weights` screen
  // at the end of every block, and a superset's rest between sets — so a
  // member who was mid-workout when the deploy landed would otherwise resume
  // at whatever now sits at their stored index: a different exercise, or a
  // rest they already took. Nothing checked, and `index` alone cannot tell.
  //
  // persist() has always written the phase's `kind`; nothing ever read it.
  // It does now, with `blockIndex` beside it on records written from today.
  // The search walks BACKWARDS from the stored position, never forwards:
  // repeating a set already done costs a member a minute, and skipping one
  // they have not done costs them the set.
  resolveResumeIndex(rec) {
    const last = this.phases.length - 1;
    if (last < 0) return 0;
    const at = Math.max(0, Math.min(rec.index == null ? 0 : rec.index, last));
    const want = rec.kind;
    // No kind stored, or it still matches: the record is from a queue of the
    // same shape and the index is good.
    if (!want || (this.phases[at] && this.phases[at].kind === want)) return at;
    // Prefer the same kind in the same block, which pins both what they were
    // doing and where they were doing it.
    if (rec.blockIndex != null) {
      for (let i = at; i >= 0; i--) {
        const p = this.phases[i];
        if (p.kind === want && p.blockIndex === rec.blockIndex) return i;
      }
    }
    for (let i = at; i >= 0; i--) if (this.phases[i].kind === want) return i;
    // The kind is gone from the queue entirely. Both cases that produce this
    // are records of a member who had FINISHED a unit of work: `log-weights`
    // sat after all of a block's sets, and a superset's `rest` sat after one
    // of them. So the last phase at or before where they stood is the right
    // landing, not the first phase of the block — that would hand back a
    // whole block they had already done.
    if (rec.blockIndex != null) {
      for (let i = at; i >= 0; i--) if (this.phases[i].blockIndex === rec.blockIndex) return i;
    }
    return at;
  },

  restoreSetTicks(saved, savedOrder) {
    if (!Array.isArray(saved) || this.currentPhase().kind !== "sets") return;
    this.setsChecked = saved.slice();
    // The tick ORDER has to survive a resume as well, or Back after a phone
    // call un-ticks a set the member never touched last. An in-progress
    // record written before this existed has no order to restore, so it is
    // rebuilt in set order — the best guess available, and the right one
    // whenever the sets were ticked in order, which is nearly always.
    this.tickOrder = (Array.isArray(savedOrder)
      ? savedOrder.filter((i) => saved[i])
      : saved.map((c, i) => (c ? i : -1)).filter((i) => i >= 0));
    this.renderSetRows();
    // Back is shown on a sets phase BECAUSE there is a tick to undo
    // (canGoBack -> setsBackTarget), and both callers render it while the
    // order is still empty: renderPhase()'s tail, and resumeInto() before
    // this runs. Without this the button stayed hidden over restored ticks
    // on the workout's first block, where `index > 0` is not there to carry
    // it. back() has always re-rendered it after changing tickOrder; this is
    // the other half of that.
    this.renderBackBtn();
  },

  currentPhase() {
    return this.phases[this.index];
  },

  // The app changed what is under the member's thumb. Armed wherever that
  // happens, which is a phase rendering, the rest popup opening, and the rest
  // popup closing (tester T-66).
  noteScreenChanged() {
    this.screenChangedAt = Date.now();
  },

  // The second half of a double tap belongs to the button the member was
  // AIMING at, not to whatever has just moved into that spot.
  //
  // At the end of a block the member taps "Save and continue". People tap it
  // twice -- on a phone that has just stuttered, or with wet hands, or simply
  // because nothing seemed to happen. The first tap saves and renders the
  // next screen synchronously, and the second tap is a complete, genuine tap
  // on whatever is now there. Measured on the real screen: of fifteen points
  // inside the rectangle that button occupied, TWELVE land on a set-row
  // button of the next exercise. Tapping twice in one spot ticked set 1 of
  // Russian Twists and started a 15-second rest for a set nobody had done --
  // and when that exercise's weights screen comes round it asks for a weight
  // for it, which is then sent to the server as work done.
  //
  // This is not a stray click to be swallowed by looking at where the finger
  // went down: it is a real second tap, aimed at a button that is no longer
  // there. The only thing that distinguishes it is that the control it landed
  // on had been on screen for a few milliseconds. So that is what is checked.
  //
  // It guards the member's taps, not the calls: advance() and
  // dismissRestOverlay() are still reachable from a timer and from the code,
  // and must be, or a rest that runs out would be swallowed too.
  tapCameFromTheLastScreen() {
    return Date.now() - this.screenChangedAt < NEW_CONTROL_DEAD_MS;
  },

  advance() {
    // Bank the cardio time as its phase ends — counting it at finish() would
    // credit the full block to someone who skipped straight past it.
    const leaving = this.currentPhase();
    if (leaving && leaving.kind === "cardio-choice" && this.cardioChoice) {
      this.cardioMinutes += leaving.duration - Math.max(0, this.remaining);
    }
    // Read before the index moves: a circuit station carries the rest that
    // follows it.
    const restAfter = leaving && leaving.kind === "work" ? (leaving.restAfter || 0) : 0;
    this.stop();
    this.index++;
    if (this.index >= this.phases.length) {
      this.finish();
      return;
    }
    // The next station must NOT start its own clock while a rest card is
    // about to cover it — that was the first bug Chris caught in the circuit
    // preview, a countdown driving the clock behind the card.
    this.restIncoming = restAfter > 0;
    this.renderPhase();
    this.restIncoming = false;
    if (restAfter > 0) this.showStationRest(leaving);
  },

  // The button on the weights screen says "Save and continue", and it used to
  // say nothing at all about a box the app had refused (tester T-94). The row
  // itself does say so — red, with "Over 2000 — not saved" beside it — but
  // the member taps a button with "Save" in its name and is taken to the next
  // block with nothing logged for that set.
  //
  // Said on the way out rather than in the way of it: a member mid-workout
  // must always be able to move on, so this does not block the tap. It names
  // the sets, because the one that was refused may be the one scrolled off
  // the top by then.
  warnRefusedWeights() {
    const logEl = document.getElementById("rest-overlay-log-list");
    if (!logEl) return;
    const bad = [...logEl.querySelectorAll(".weight-log-input.is-bad")];
    if (!bad.length) return;
    // "1|DB Chest Fly|Set 2" — the label is what the screen numbered the row.
    const names = bad.map((input) => (input.dataset.key || "").split("|")[2] || "a set");
    showToast(names.length === 1
      ? "Nothing saved for " + names[0]
      : "Nothing saved for " + names.slice(0, -1).join(", ") + " or " + names[names.length - 1]);
  },

  // ---- Straight Sets / Rep Ladder single-screen checklist (2026-08-06) ----
  // All sets for the block's one exercise sit on one screen; tapping Done on
  // a set pops a rest overlay on top rather than moving to a new screen.
  // Weight moved from the row into that popup (2026-08-07) — Chris didn't
  // want members rushing to type a number and hit Done at the same moment,
  // and didn't want a slow entry inflating real rest time, so Done starts
  // rest immediately and the weight field lives in the popup where they have
  // the whole rest period to fill it in. The last set has no rest to attach
  // it to, so it gets the same popup minus the countdown — a "nice work"
  // message and a Continue button instead of Skip Rest. Weight is still
  // UI-only for now (not saved anywhere) — the plan is per-exercise/rep-range
  // weight history and suggestions, saved for a future session per Chris.
  // ---- Straight sets and rep ladders: logging, and Back (2026-12-03) ----
  // Both run as ONE `sets` phase holding several units of work, which is the
  // same shape as an EMOM's minutes. Everything below follows from that.

  // Every slot the rest card should ask about, for one unit of work.
  //   `sets`     — the single set just ticked (ref is its index)
  //   `superset` — one row per exercise in the set just finished (ref is the
  //                set/round number), skipping the ones that never take a
  //                number: a hold is held at whatever the lift was done at,
  //                and a drop is lighter than the set before by definition
  //                (Chris, 2026-08-23).
  // Nothing else logs: a circuit's stations are timed, and AMRAP/EMOM keep
  // their own inline fields.
  restLogSlotsFor(phase, ref) {
    if (!phase) return [];
    if (phase.kind === "sets") {
      const slot = this.setLogSlot(phase, ref);
      if (!slot) return [];
      const sdef = phase.sets[ref];
      return [{ ...slot, name: phase.exerciseName, cue: phase.exerciseCue,
                reps: sdef.reps, hold: sdef.hold }];
    }
    if (phase.kind === "superset") {
      return phase.exercises
        .filter((e) => !e.hold && !e.drop && exerciseTracksWeight(e.name))
        .map((e) => {
          const label = e.cue ? `Set ${ref} \u00b7 ${e.cue}` : `Set ${ref}`;
          return { key: `${phase.blockIndex}|${e.name}|${label}`, label, num: ref,
                   name: e.name, cue: e.cue, reps: e.reps, hold: e.hold };
        });
    }
    return [];
  },

  // Every slot of ONE exercise across the whole block, oldest first. Used to
  // work out what that exercise is worth this session without reading the
  // keystroke that just happened (tester T-92).
  allSlotsForExercise(phase, name, cue) {
    if (!phase) return [];
    if (phase.kind === "sets") {
      return phase.sets.map((s, i) => this.setLogSlot(phase, i)).filter(Boolean);
    }
    if (phase.kind === "superset") {
      const out = [];
      for (let r = 1; r <= (phase.rounds || 1); r++) {
        const label = cue ? `Set ${r} \u00b7 ${cue}` : `Set ${r}`;
        out.push({ key: `${phase.blockIndex}|${name}|${label}`, label, num: r });
      }
      return out;
    }
    return [];
  },

  // Where one set's weight is filed. The key is `blockIndex|Name|Set N`,
  // byte for byte what the end-of-block log screen wrote, because sync.js
  // recovers set_label by splitting this key.
  // Returns null where there is no question to ask — a bodyweight lift.
  setLogSlot(phase, setIndex) {
    if (!phase || phase.kind !== "sets") return null;
    const sdef = phase.sets[setIndex];
    if (!sdef) return null;
    if (!exerciseTracksWeight(phase.exerciseName)) return null;
    // The cue rides in the LABEL, not the name, exactly as the log screen had
    // it: two cued slots of one lift need distinct keys without inventing a
    // second exercise.
    const label = phase.exerciseCue ? `Set ${sdef.num} \u00b7 ${phase.exerciseCue}` : `Set ${sdef.num}`;
    return { key: `${phase.blockIndex}|${phase.exerciseName}|${label}`, label, num: sdef.num };
  },

  // What a box opens holding: this slot if it has been logged before (a
  // resumed workout, or a set being redone), else the nearest earlier set of
  // the SAME exercise, else what the member lifted last time.
  slotPrefill(phase, slot) {
    if (!slot) return "";
    if (this.setWeights[slot.key] != null) return this.setWeights[slot.key];
    const all = this.allSlotsForExercise(phase, slot.name, slot.cue);
    let standing = "";
    for (const s of all) {
      if (s.num >= slot.num) break;
      if (this.setWeights[s.key] != null) standing = this.setWeights[s.key];
    }
    if (standing !== "") return standing;
    const last = lastWeightFor(slot.name);
    return last == null ? "" : last;
  },

  // An exercise's own weight is read off its whole COLUMN, never off the
  // keystroke — the same one way in the log screen used (tester T-92), so a
  // refused number cannot leave a stale best standing in sessionWeights.
  syncLoggedExerciseWeight(name, cue) {
    const phase = this.currentPhase();
    if (!phase) return;
    let standing = null;
    this.allSlotsForExercise(phase, name, cue).forEach((s) => {
      if (this.setWeights[s.key] != null) standing = this.setWeights[s.key];
    });
    this.noteWeight(name, standing === null ? "" : standing);
  },

  // Every keystroke in any of the rest card's weight boxes.
  recordRestWeight(input) {
    const parsed = parseLoggedWeight(input.value);
    markWeightInput(input, parsed);
    const key = input.dataset.key;
    if (!key) return;
    if (parsed.state === "ok") this.setWeights[key] = parsed.value;
    else delete this.setWeights[key];
    this.syncLoggedExerciseWeight(input.dataset.exName, input.dataset.exCue || "");
    // Redrawn behind the card, so a ticked set row is already showing the
    // number by the time the card is dismissed. No-op on a superset, whose
    // screen has no per-set rows.
    this.renderSetRows();
    this.persist();
  },

  // The weight field, back in the rest card. It was taken out on 2026-10-02
  // because asking between sets asked the same member for the same number
  // twice; it comes back because the box now arrives pre-filled, so the
  // question is "still 135?" and not "what did you lift?".
  renderRestLog(phase, ref, setNum) {
    const wrap = document.getElementById("rest-overlay-log");
    const headEl = document.getElementById("rest-overlay-log-head");
    const listEl = document.getElementById("rest-overlay-log-list");
    if (!wrap || !headEl || !listEl) return;
    const slots = this.restLogSlotsFor(phase, ref);
    // A block where nothing takes a weight asks for nothing: the card is the
    // clock and the way out of it, not an empty form.
    if (!slots.length) {
      wrap.style.display = "none";
      listEl.innerHTML = "";
      return;
    }
    wrap.style.display = "";
    headEl.textContent = `Set ${setNum} \u00b7 what you lifted`;
    // The name is on every row even on a straight set, where it repeats the
    // screen behind: the card covers that screen, and a bare number box with
    // nothing naming it is the one thing a member cannot check.
    listEl.innerHTML = slots.map((slot) => {
      const presc = slot.reps ? repsLabel(slot.reps) : (slot.hold ? holdLabel(slot.hold) : "");
      const value = this.slotPrefill(phase, slot);
      return `
        <div class="rest-log-row">
          <div class="rest-log-main">
            <p class="rest-log-name">${esc(exerciseDisplayName({ name: slot.name, cue: slot.cue }))}</p>
            ${presc ? `<p class="rest-log-presc">${esc(presc)}</p>` : ""}
          </div>
          <div class="rest-log-field">
            <input type="text" inputmode="decimal" enterkeyhint="done" maxlength="7"
                   class="weight-log-input" data-key="${esc(slot.key)}"
                   data-ex-name="${esc(slot.name)}" data-ex-cue="${esc(slot.cue || "")}"
                   value="${esc(String(value))}"
                   aria-label="Weight for ${esc(slot.name)}" />
            <!-- No placeholder: the unit span beside the box already says it,
                 and an empty box showed BOTH, reading "lb lb" (2026-12-17).
                 The EMOM field keeps its "lbs" placeholder because it has a
                 "Weight used" label and no unit span — there the placeholder
                 is the only thing naming the unit. -->
            <span class="rest-log-unit">lbs</span>
          </div>
        </div>`;
    }).join("");
    const seeded = new Set();
    listEl.querySelectorAll(".weight-log-input").forEach((input) => {
      const parsed = parseLoggedWeight(input.value);
      markWeightInput(input, parsed);
      // A pre-filled box the member never touches MUST still count. That is
      // the whole point of carrying the number forward: four sets at one
      // weight should be three confirmations, and a confirmation is a box
      // left alone. The end-of-block screen seeded its pre-fills for exactly
      // this reason and the first version of this card did not, so a member
      // who agreed with every number logged only the sets they retyped.
      //
      // Only when the app would accept it: a pre-fill can itself be a number
      // it no longer would (an 8850 typed before T-60 was fixed), and
      // flagging that must not also store it.
      if (parsed.state !== "ok") return;
      if (this.setWeights[input.dataset.key] != null) return;
      this.setWeights[input.dataset.key] = parsed.value;
      seeded.add(input.dataset.exName + "\u0000" + (input.dataset.exCue || ""));
    });
    if (seeded.size) {
      seeded.forEach((k) => {
        const [name, cue] = k.split("\u0000");
        this.syncLoggedExerciseWeight(name, cue);
      });
      // So a ticked set row shows the seeded number rather than "logged" —
      // the row was drawn before the card opened.
      this.renderSetRows();
      this.persist();
    }
  },

  // The set that is live: the lowest one not yet ticked. -1 once they all are.
  nextSetIndex() {
    for (let i = 0; i < this.setsChecked.length; i++) if (!this.setsChecked[i]) return i;
    return -1;
  },

  // One place draws the rows, because three things change them now: first
  // render, ticking one, and stepping back off one. Re-rendering the list
  // rather than patching a row keeps `is-next` and the logged weight honest
  // without three copies of the same arithmetic.
  renderSetRows() {
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "sets") return;
    const listEl = document.getElementById("player-sets-list");
    if (!listEl) return;
    const nextIdx = this.nextSetIndex();
    listEl.innerHTML = phase.sets.map((s, i) => {
      const done = !!this.setsChecked[i];
      const isNext = !done && i === nextIdx;
      const slot = this.setLogSlot(phase, i);
      // A ticked row carries the number logged against it. The shipped row
      // showed nothing, so a weight typed into the rest card vanished from
      // the screen the moment the card was dismissed and the member had no
      // way to see what the app had kept.
      // A bodyweight set says nothing when it is ticked: there was no
      // question, so "logged" would be answering one that was never asked.
      const sub = done
        ? (!slot ? "" : (this.setWeights[slot.key] != null ? `${this.setWeights[slot.key]} lb` : "logged"))
        : (s.reps && s.hold ? holdSubText(s.hold) : "");
      return `
        <button class="set-row${done ? " done" : ""}${isNext ? " is-next" : ""}" type="button"
                data-set-index="${i}" aria-pressed="${done ? "true" : "false"}"${done ? " disabled" : ""}>
          <span class="set-row-num">${s.num}</span>
          <span class="set-row-main">
            <span class="set-row-reps">${s.reps ? repsLabel(s.reps) : holdLabel(s.hold)}</span>
            ${sub ? `<span class="set-row-sub">${esc(sub)}</span>` : ""}
          </span>
          <span class="set-row-leader"></span>
          <span class="set-row-done">${done ? "\u2713 Done" : "Done"}</span>
        </button>`;
    }).join("");
    listEl.querySelectorAll(".set-row").forEach((row) => {
      row.addEventListener("click", () => this.toggleSetChecked(Number(row.dataset.setIndex)));
    });
  },

  toggleSetChecked(setIndex) {
    // Not if this row has only just arrived under the thumb (tester T-66).
    // Inside the method rather than on the row's listener because ticking a
    // set is the harm, and this is the one way in.
    if (this.tapCameFromTheLastScreen()) return;
    if (this.setsChecked[setIndex]) return;
    this.setsChecked[setIndex] = true;
    // The ORDER ticked, not the set number: rows can be ticked in any order,
    // and Back has to undo the last action rather than the highest number.
    this.tickOrder.push(setIndex);
    this.renderSetRows();
    // The tick is the thing Back undoes, so the button has to appear with it.
    // On a block that is not the first, `index > 0` had already shown Back on
    // arrival and hid this; on a workout whose FIRST block is straight sets -
    // Fit & Functional Week 1 Shoulders & Abs opens on Push Press - a
    // mis-tapped set could not be taken back at all. Found 2026-12-07 while
    // fixing T-102; pre-existing, and the same shape as it.
    this.renderBackBtn();
    const phase = this.currentPhase();
    const isLastSet = this.setsChecked.every(Boolean);
    this.persist();
    this.showSetPopup(setIndex, phase, isLastSet);
  },

  // ---- The rest card (2026-12-03) ----
  // One card, opened by both kinds of block that rest between units of work:
  // straight sets/ladders, where it floats over the set list, and supersets,
  // where it floats over the set about to be done. A superset's rest used to
  // be a phase of its own; it is not any more, so for a superset DISMISSING
  // THE CARD IS WHAT ADVANCES.
  openRestCard(opts) {
    // WHICH card, so a resume can re-open the right one (tester T-115).
    this.restCardKind = opts.cardKind || null;
    this.restLogRef = opts.logRef;
    this.restIsLastSet = !!opts.isLast;
    this.restThen = opts.then || null;

    const clockWrap = document.getElementById("rest-overlay-clock-wrap");
    const clockEl = document.getElementById("rest-overlay-clock");
    const upNextEl = document.getElementById("rest-overlay-upnext");
    const skipBtn = document.getElementById("rest-overlay-skip-btn");

    if (this.restIntervalId) clearInterval(this.restIntervalId);
    this.restIntervalId = null;

    // Every card opens running. A card left paused would otherwise hand the
    // next one a stopped clock and a button reading "Resume".
    this.restPaused = false;
    const pauseBtn = document.getElementById("rest-overlay-pause-btn");
    // Only where a clock is actually counting: no clock on the last unit of
    // work in a block, and nothing to pause on an untimed one.
    const canPause = !!opts.pausable && !opts.isLast && !!opts.restDuration;
    pauseBtn.style.display = canPause ? "" : "none";
    pauseBtn.textContent = "Pause";
    document.getElementById("rest-overlay-clock").classList.remove("is-paused");

    this.renderRestLog(opts.phase, opts.logRef, opts.logSetNum);

    // No clock on the last unit of work in a block: there is no rest behind
    // it, so the card is the logging and the way out of it.
    if (opts.isLast || !opts.restDuration) {
      clockWrap.style.display = "none";
      upNextEl.textContent = opts.lastLine;
      skipBtn.textContent = "Continue \u2192";
    } else {
      clockWrap.style.display = "";
      upNextEl.textContent = opts.upNextText;
      // A circuit's card names the station you are walking to, because that
      // is the thing the button actually does. Everywhere else "Skip Rest"
      // is still the honest label: the screen behind is where you already are.
      skipBtn.textContent = opts.btnLabel || "Skip Rest \u2192";
      this.restRemaining = opts.restDuration;
      // The rest's FULL length, kept so the ten-second warning can be gated on
      // how long the rest was - restRemaining is already counting down, and
      // after a pause it is whatever was left, which is not the same question.
      this.restTotal = opts.restDuration;
      clockEl.textContent = formatClock(this.restRemaining);
      this.startRestTick();
    }

    showOverlay("rest-timer-overlay");
    // A popup has just appeared under wherever the thumb was (tester T-66).
    this.noteScreenChanged();
  },

  showSetPopup(setIndex, phase, isLastSet) {
    this.openRestCard({
      cardKind: "set",
      phase,
      logRef: setIndex,
      logSetNum: phase.sets[setIndex].num,
      isLast: isLastSet,
      restDuration: phase.restDuration,
      upNextText: `Up next: ${phase.exerciseName}`,
      lastLine: "Nice work \u2014 that's the last set of this exercise.",
      // The set list stays put behind the card, so only the last set has
      // anywhere to advance TO.
      then: isLastSet ? "advance" : null,
    });
  },

  showSupersetRest(phase) {
    const isLast = !phase.restAfter;
    this.openRestCard({
      cardKind: "superset",
      phase,
      logRef: phase.round,
      logSetNum: phase.round,
      isLast,
      restDuration: phase.restAfter,
      upNextText: `Up next: Set ${phase.round + 1} of ${phase.rounds}`,
      lastLine: "Nice work \u2014 that's the last set of this superset.",
      // Always: the rest is no longer a phase, so the card standing open IS
      // the member's position in the block.
      then: "advance",
    });
  },

  // The station pips: where you are in the round, for a screen whose job is
  // one clock. Hidden on every other kind — a dot row means nothing where
  // there are no stations to count.
  renderStationPips() {
    const el = document.getElementById("player-station-pips");
    if (!el) return;
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "work" || !phase.stationCount) {
      el.style.display = "none";
      el.innerHTML = "";
      return;
    }
    let dots = "";
    for (let i = 0; i < phase.stationCount; i++) {
      const state = i < phase.stationIndex ? " is-past" : i === phase.stationIndex ? " is-now" : "";
      dots += `<span class="station-pip${state}"></span>`;
    }
    el.innerHTML = `${dots}<span class="station-pip-label">Round ${phase.round} of ${phase.rounds}</span>`;
    el.style.display = "flex";
  },

  // What a superset row says about weight. The number is SHOWN and never
  // asked for here — set 1 quotes history, later sets quote what was logged
  // during the previous rest, which is the whole payoff of moving logging
  // into the rest card.
  supersetRefLine(phase, e) {
    // THREE REASONS, THREE ANSWERS (Chris, 2026-12-26). These used to share the
    // single word "Bodyweight", which is right for only one of them. A drop set
    // on a Seated Close Grip Cable Row is not a bodyweight movement, and the row
    // said it was. None of the three takes a weight box - that part was always
    // correct - but "no box" and "no weight" are not the same statement.
    if (e.drop) return "Drop \u2014 go lighter";
    if (e.hold) return "Hold \u2014 same weight";
    if (!exerciseTracksWeight(e.name)) return "Bodyweight";
    if (phase.round > 1) {
      const label = e.cue ? `Set ${phase.round - 1} \u00b7 ${e.cue}` : `Set ${phase.round - 1}`;
      const prev = this.setWeights[`${phase.blockIndex}|${e.name}|${label}`];
      if (prev != null) return `Last set ${prev} lb`;
    }
    const last = lastWeightFor(e.name);
    return last == null ? "No history yet" : `Last time ${last} lb`;
  },

  // The superset list, as an accordion (2026-12-03, the player redesign).
  //
  // ORDER IS THE INSTRUCTION — bench, then pulldown, then face pull — so the
  // list always renders in programmed order and the open move expands where
  // it sits. An earlier mockup promoted the tapped move to the top, which
  // redrew a three-move block as though the order had changed.
  //
  // Opening a row also swaps the big demo above, which is what retires the
  // horizontal strip: the strip made a member scroll sideways to see a move
  // they were about to do.
  renderSupersetRows() {
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "superset") return;
    const listEl = document.getElementById("player-superset-list");
    if (!listEl) return;
    const oneMovement = new Set(phase.exercises.map((e) => e.name)).size === 1;
    const openIdx = Math.max(0, Math.min(this.supersetOpen || 0, phase.exercises.length - 1));
    const openEx = phase.exercises[openIdx];

    listEl.innerHTML = phase.exercises.map((e, i) => {
      const open = i === openIdx;
      const lib = EXERCISE_LIBRARY.find((x) => x.name === e.name);
      const url = lib && lib.videoUrl;
      const presc = e.reps ? repsLabel(e.reps) : (e.hold ? holdLabel(e.hold) : "");
      const short = e.hold ? `${e.hold}s` : (e.reps ? String(e.reps) : "");
      const ref = this.supersetRefLine(phase, e);
      // A <span>, not a nested <button>, for the same reason the set row's
      // Done is: a button inside a button is not valid markup.
      return `
        <button class="superset-move${open ? " is-open" : ""}" type="button"
                data-move-index="${i}" aria-expanded="${open ? "true" : "false"}">
          <span class="superset-move-ord">${i + 1}</span>
          <span class="superset-thumb">${url
            // #t=2, the same fragment the intro thumbnails use. Without it the
            // row sits on frame 0, which on these clips is the LOGO CROSSFADE,
            // not footage - see the long note above wireTransitionThumbs() with
            // the per-clip frame grabs. That is the whole of "black in-workout
            // thumbnails": the intro screens seeked and the running workout did
            // not, so the same move looked right before the block and wrong
            // during it. Measured 2026-12-18: both rows at currentTime 0 and no
            // fragment; bench press is the worst clip, still the logo at t=1.
            //
            // The seek costs bandwidth - ~1 MB a row against ~85 KB for bare
            // metadata, per the same note. Accepted here rather than lazily
            // loaded like the transition rows, because a superset list is 2-6
            // rows and every reachable one is 2, so they are all on screen at
            // once and an observer would defer nothing. If a long superset ever
            // becomes reachable, make this lazy rather than dropping the seek.
            ? `<video muted playsinline preload="metadata" src="${esc(demoClipSrc(url))}"></video>`
            : `<span class="superset-thumb-none">No demo</span>`}</span>
          <span class="superset-move-main">
            <span class="superset-move-name">${esc(rowLabelFor(e, oneMovement))}${
              e.drop ? ` <span class="row-seg-tag">drop</span>` : ""}</span>
            ${open
              ? `<span class="superset-move-presc${e.hold ? " is-hold" : ""}">${esc(presc)}</span>
                 <span class="superset-move-ref">${esc(ref)}</span>`
              : `<span class="superset-move-sub">${esc(ref)}</span>`}
          </span>
          ${open ? "" : `<span class="superset-move-reps">${esc(short)}</span>`}
          ${open ? `<span class="superset-swap${this.isSwappedName(e.name) ? " is-swapped" : ""}"
                          data-swap="1"
                          title="${this.isSwappedName(e.name) ? "Swapped \u2014 change or undo" : "Swap this exercise"}"
                          aria-label="Swap this exercise">\u21c4</span>` : ""}
        </button>`;
    }).join("");

    listEl.querySelectorAll(".superset-move").forEach((row) => {
      row.addEventListener("click", (ev) => {
        if (this.tapCameFromTheLastScreen()) return;
        // Swap sits inside the row, so its tap would otherwise also re-open
        // the row it is already in. It is a span, not a button, for the same
        // reason the row's other controls are: a button inside a button is
        // not valid markup.
        if (ev.target.closest(".superset-swap")) {
          openSwapPicker(this.swapTarget);
          return;
        }
        this.supersetOpen = Number(row.dataset.moveIndex);
        this.renderSupersetRows();
      });
    });

    // The demo follows whichever move is open.
    document.getElementById("player-video").style.display = "flex";
    setPlayerVideo(openEx.name);
    // And so does the swap control. It was off on this screen because "this
    // exercise" was ambiguous in a list — with one move open it no longer is,
    // which is what lets the per-row swap buttons go.
    this.updateSwapButton(openEx.name);
  },

  // "Mark Set Complete" on a superset. It used to advance straight into a
  // rest PHASE; now it opens the rest card over the set just finished, which
  // is also where that set's weights are asked for.
  completeSupersetSet() {
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "superset") { this.advance(); return; }
    this.showSupersetRest(phase);
  },

  // The one way out of the card, whether the clock ran out or they tapped.
  // The one place the rest clock is started, so opening a card and resuming a
  // paused one can never derive the deadline differently. (The EMOM minute
  // already taught this lesson the hard way: three places computing the same
  // number is three chances for them to disagree.)
  startRestTick() {
    if (this.restIntervalId) clearInterval(this.restIntervalId);
    const clockEl = document.getElementById("rest-overlay-clock");
    this.restDeadlineAt = Date.now() + this.restRemaining * 1000;
    // Deadline-derived for the same reason as the phase clock — rest that
    // quietly stops counting while the member reads a text is rest they
    // never actually took.
    this.restIntervalId = setInterval(() => {
      const left = Math.round((this.restDeadlineAt - Date.now()) / 1000);
      if (left <= 0) { this.finishRest(); return; }
      if (left === this.restRemaining) return;
      this.restRemaining = left;
      clockEl.textContent = formatClock(this.restRemaining);
      // THE SAME TWO CUES THE PHASE CLOCK USES (Chris, 2026-12-26). Rest between
      // sets runs on THIS timer, not the phase timer, so it was the one
      // countdown in the app that made no sound at all - the member had to watch
      // the phone to know when to lift again, which is the exact thing the cues
      // exist to avoid.
      //
      // Gated on a rest longer than 20s, the same floor the phase clock uses: on
      // a 15s rest the warning and the end cue would nearly run together. Both
      // sit behind the member's own sound setting, like every tone in here.
      const longEnough = (this.restTotal || 0) > 20;
      if (left === 10 && longEnough) cueTenSeconds();
      if (left === 1) cueSegmentEnd();
    }, 250);
  },

  // Stops the REST clock only. During a station rest the next station is
  // already rendered but its own clock is not running yet — finishRest()
  // starts it — so there is no phase timer here to touch, and this
  // deliberately does not go through togglePause().
  toggleRestPause() {
    const btn = document.getElementById("rest-overlay-pause-btn");
    const clockEl = document.getElementById("rest-overlay-clock");
    if (this.restPaused) {
      this.restPaused = false;
      btn.textContent = "Pause";
      clockEl.classList.remove("is-paused");
      this.startRestTick();
    } else {
      this.restPaused = true;
      btn.textContent = "Resume";
      // The digits stop being the loud thing on the card the moment they stop
      // moving — a 56px accent number that is not counting reads as broken.
      clockEl.classList.add("is-paused");
      if (this.restIntervalId) clearInterval(this.restIntervalId);
      this.restIntervalId = null;
      // Nulled so a stray tick cannot finish the rest off a stale deadline.
      this.restDeadlineAt = null;
    }
  },

  finishRest() {
    const then = this.restThen;
    // Said on the way out rather than in the way of it: a member mid-workout
    // must always be able to move on, so this never blocks (tester T-94).
    this.warnRefusedWeights();
    this.dismissRestOverlay();
    if (then === "advance") this.advance();
    // The circuit's next station is already rendered and holding its clock —
    // leaving the card is what sets it running.
    else if (then === "start") this.beginPhaseTimer();
  },

  // A timed circuit's rest. Opened by advance() AFTER the next station has
  // rendered, so the member rests looking at what is coming rather than at
  // what they just finished.
  showStationRest(leaving) {
    this.openRestCard({
      cardKind: "station",
      phase: leaving,                 // kind "work" logs nothing, so no rows
      logRef: null,
      logSetNum: null,
      isLast: false,
      restDuration: leaving.restAfter,
      // NOT the station's name: the button below already carries it, and
      // the real names run to 51 characters, so the card said the same long
      // thing twice and grew a three-line button to do it. The line above
      // the clock earns its place by saying where in the block they are,
      // which nothing else on the card does.
      upNextText: (this.currentPhase() && this.currentPhase().progressLabel) || "",
      btnLabel: `Start ${leaving.nextStationName} \u2192`,
      lastLine: "",
      then: "start",
      // The only card with a Pause: this is the one rest whose clock is
      // running inside a timed block.
      pausable: true,
    });
  },



  // Hides the popup. Doesn't advance the phase itself — the last-set
  // "Continue" click handles that separately, so exiting mid-popup
  // (Player.stop()) can't accidentally skip ahead a phase.
  dismissRestOverlay() {
    // LET GO OF THE KEYBOARD (Chris, 2026-12-26).
    //
    // "Undo Typing" came up after every set where a weight got logged. That is
    // iOS shake-to-undo, and it fires because a weight box was STILL FOCUSED
    // when the card closed: the undo stack stays armed as long as the field
    // holds focus, and the next set is three minutes of shaking a phone in a
    // pocket or on a bench. The member gets a system dialog mid-lift, over a
    // number they finished typing a minute ago.
    //
    // Blurring here rather than on each input's own handler because this is the
    // one place every close path goes through - the clock running out, Skip
    // Rest, Mark Set Complete and a tap outside all land here.
    const overlay = document.getElementById("rest-timer-overlay");
    const focused = document.activeElement;
    if (overlay && focused && overlay.contains(focused) && typeof focused.blur === "function") {
      focused.blur();
    }
    if (this.restIntervalId) clearInterval(this.restIntervalId);
    this.restIntervalId = null;
    this.restDeadlineAt = null;
    document.getElementById("rest-timer-overlay").classList.remove("visible");
    this.restCardKind = null;
    this.restLogRef = null;
    this.restIsLastSet = false;
    this.restThen = null;
    this.restPaused = false;
    // And the set rows are tappable again where Skip Rest just was, which is
    // the same trap the other way round (tester T-66).
    this.noteScreenChanged();
  },

  finish() {
    // Nothing to finish without an open workout. this.circuit starts null and
    // is only ever set by opening one, so this is the "finish fired with no
    // session" case — reachable by firing the skip-confirm button before any
    // workout has been opened. Guarding logCompletion alone wouldn't be
    // enough: the completion screen below reads this.circuit's blocks and
    // title, so the crash would just move a few lines down (2026-09-16).
    if (!this.circuit) return;
    // Another tab owns this workout, so there is nothing here to write down.
    // Guarding persist() alone was not enough (tester T-109): finish() clears
    // the in-progress record and logs a completion, and it did both for a tab
    // that owned nothing - a workout the member never did, on top of wiping
    // the session the other tab was still using.
    if (this.lostToAnotherTab) { this.standDown(); return; }
    // Once, and once only (tester T-77). advance() calls finish() whenever the
    // index runs past the last phase, confirmSkip() calls advance(), and
    // nothing said "already done". Run twice, the workout is logged twice —
    // and because logCompletion builds the id from the clock in milliseconds,
    // both copies carry the SAME id, so afterwards they are not even
    // distinguishable. Called three times in the tester's harness it produced
    // three rows all reading `local-1795460776740`.
    //
    // They could not reach it with a finger, and nor could I: the skip-confirm
    // overlay is gone the instant the first tap lands, and the screen has
    // already changed under the second one. What is left is the narrow stuff —
    // two taps in one event-loop turn, a timer tick arriving after a manual
    // skip, a second tab on the same workout. This is the one action where
    // being nearly unreachable is not a good enough reason to leave the door
    // open, because there is no way for a member to undo the result.
    //
    // The flag belongs to the SESSION, not to the player, so it is cleared by
    // beginFresh() and resume() rather than here — everything below reads
    // this.circuit, and clearing that instead would move the crash rather
    // than prevent it.
    if (this.finished) return;
    this.finished = true;
    this.stopHeartbeat();
    clearInProgress();
    // Before logCompletion, deliberately: once this session is written its own
    // weights are part of the history and nothing can look like a PR.
    // The HEAVIEST set, not the last one typed (2026-11-18, tester T-24).
    // sessionWeights holds whatever number was entered last for an exercise,
    // so a member who worked up to 56 and backed off to 54 was congratulated
    // on 54 - and if that last set was at or below the old best, there was no
    // banner and no "Add to Progress" offer at all, though Progress showed the
    // new best. logCompletion() derives the same top weight one line below;
    // both now read from one place.
    const prs = newPersonalBests(topWeightsFrom(this.sessionWeights, this.setWeights, this.roundWeights));
    // Real wall-clock time from tapping "Start Workout" to finishing the last
    // phase, less any stretch the member was away for and came back from.
    // Computed HERE, before the completion is written, because it is now what
    // gets recorded as well as what gets shown — the two were different
    // numbers until today, 11 minutes on screen and 45 in their history
    // (tester T-73).
    const elapsedSec = this.startedAt
      ? Math.max(0, Math.round((Date.now() - this.startedAt - (this.awayMs || 0)) / 1000))
      : 0;
    const entry = logCompletion(this.circuit, this.sessionWeights, this.setWeights,
      { minutes: elapsedSec / 60, roundWeights: this.roundWeights });
    renderPRBanner(prs);
    // A previous session's note must not be sitting in the box.
    resetSessionNoteField();
    // The cardio block is part of the workout, but the minutes belong in the
    // cardio log too — otherwise they'd be buried inside a structured-workout
    // completion and never reach the mix donut or the cardio count
    // (2026-08-19). Logged only if they actually did it.
    this.logCardioBlock();
    currentCompletionEntry = entry;
    document.getElementById("workout-complete-text").textContent =
      completionSentence(this.circuit, blocksWorked(this.phases, this.skippedPhases));
    const statsEl = document.getElementById("workout-complete-stats");
    if (statsEl) {
      // Deliberately just Total Time here — Chris pulled Calories Burned/Avg Heart
      // Rate off this specific screen because clients were fixating on those numbers
      // post-workout and feeling like the session "didn't count" if a number came up
      // short. Calories/HR still exist and are tracked (Progress tab, Home, entry.*
      // fields) — this is a completion-screen-only change, not a data change.
      statsEl.innerHTML = `<div class="today-stat"><div><p class="today-stat-num">${formatClock(elapsedSec)}</p><p class="today-stat-label">Total Time</p></div></div>`;
    }
    setupBenchmarkScoreSection(this.circuit, this.amrapRoundsByBlock);
    const rpeSlider = document.getElementById("rpe-slider");
    // A finished workout always carries one; the fallback is for a record
    // written without a rating ever reaching this screen (tester T-64).
    const shownRpe = entry.rpe == null ? 5 : entry.rpe;
    rpeSlider.value = shownRpe;
    document.getElementById("rpe-value").textContent = shownRpe;
    showScreen("screen-workout");
  },

  exit() {
    this.stopHeartbeat();
    stopSpeaking();
    // Leaving no longer destroys the session (2026-08-23, Chris). The X sits
    // in the top-left corner, exactly where a thumb rests holding a phone, and
    // it used to wipe the workout on a single tap with no confirmation. Rather
    // than guard that with a dialog, leaving now feeds the resume path that
    // already exists — so there's one behaviour for "I stopped partway",
    // however it happened, and nothing to be inconsistent with. Deliberately
    // binning a session is "Start over" on the resume prompt.
    //
    // Nothing to resume to on the very first phase, so that case still clears
    // rather than nagging them about a workout they didn't start.
    //
    // "Still on phase one" is NOT the same as "has not started" (2026-11-17,
    // tester T-6). A straight-sets block is a single phase however many sets
    // it holds, and every Fit & Functional workout opens with one — so three
    // of four sets of the first exercise, several minutes of real work, was
    // index 0 and went in the bin on one tap of the X, with no toast and no
    // question. Reloading at that exact point kept the session, so the two
    // ways of leaving disagreed with each other.
    //
    // So ask what the member actually did, not where the queue got to. Each
    // of these is something they recorded by hand; none of them can be true
    // of someone who opened the workout and changed their mind, which is the
    // case the original rule was protecting. Time on the clock deliberately
    // does NOT count: a workout left open in a pocket is the nag.
    const didSomething =
      (this.setsChecked || []).some(Boolean)
      || Object.keys(this.sessionWeights || {}).length > 0
      || Object.keys(this.setWeights || {}).length > 0
      || Object.values(this.amrapRoundsByBlock || {}).some((n) => Number(n) > 0)
      || Number(this.cardioMinutes || 0) > 0;
    const worthKeeping = this.index > 0 || didSomething;
    // Persisted before stop(): stop() settles the clock and drops the
    // deadline, and an AMRAP's clock is supposed to keep running while you're
    // away — same as backgrounding.
    // Leaving a taken-over tab touches NOTHING. persist() would refuse
    // anyway, but clearInProgress() would not - and on this path it runs
    // whenever the stale tab looks unstarted, binning the other tab's
    // session on one tap of the X (tester T-109).
    if (this.lostToAnotherTab) {
      this.stop();
      this.closeSkipConfirm();
      this.hideBlockTransition();
      showTab("tab-home");
      renderResumeBanner();
      return;
    }
    if (worthKeeping) this.persist(); else clearInProgress();
    this.stop();
    this.closeSkipConfirm();
    // Or the panel is still sitting there over the home tab on the way out.
    this.hideBlockTransition();
    showTab("tab-home");
    renderResumeBanner();
    if (worthKeeping) showToast("Saved — pick up where you left off.");
  },

  togglePause() {
    const phase = this.currentPhase();
    if (!["work", "rest", "amrap", "emom"].includes(phase.kind)) return;
    if (this.paused) {
      this.paused = false;
      document.getElementById("player-pause-btn").textContent = "Pause";
      this.runTimer();
    } else {
      this.paused = true;
      document.getElementById("player-pause-btn").textContent = "Resume";
      this.stop();
    }
    this.persist();
  },

  // True only for the first phase of a block (including the very first phase of the
  // whole workout) — rounds/rest within a block still auto-chain hands-free once
  // that block has been started.
  roundsForBlock(blockIndex) {
    return this.amrapRoundsByBlock[blockIndex] || 0;
  },

  // +1 / −1 both come through here so the stored count and the number on
  // screen can never disagree, and so neither can touch a phase that isn't
  // counting rounds.
  // The count and the "−1" button are two views of one number, so one place
  // sets both. The two callers that used to set the number on its own
  // (bumpRounds and renderPhase) would each have had to remember the button,
  // which is how they drift apart.
  syncRoundControls(count) {
    document.getElementById("round-count").textContent = count;
    // There is no round to take back at zero. It used to sit there fully
    // tappable and do nothing — bumpRounds() clamps at 0 — so a member who
    // pressed it got no answer either way: no round removed, and no sign that
    // none could be.
    document.getElementById("round-minus-btn").disabled = count === 0;
  },

  bumpRounds(delta) {
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "amrap") return;
    const was = this.roundsForBlock(phase.blockIndex);
    const next = Math.max(0, was + delta);
    this.amrapRoundsByBlock[phase.blockIndex] = next;
    this.syncRoundControls(next);
    // A round taken back takes its weights with it (tester T-93). Only
    // downwards: going UP carries the last number into the new round as a
    // pre-fill, the same way the end-of-block screen carries one down a
    // column, and sweeping on the way up would wipe every box instead.
    if (next < was) this.dropRoundsAbove(next);
  },

  // "−1" used to move the counter and nothing else, and the weight typed
  // during the round being removed was filed under a key carrying that round's
  // number — `amrap-1` while the counter said 1. Take the round back and the
  // entry was simply left there. `topWeightsFrom()` files the HEAVIEST round,
  // which is the right rule (tester T-82) and is what makes this bite: the
  // number from the round they cancelled usually wins. Type 40, add a round,
  // type 300, press −1, correct the box to 30, and the screen reads
  // "0 rounds, 30 lb" while the session records 300 and offers it as a
  // personal best. Nothing on the screen says it is there, it survives a
  // reload and a resume, and it reaches the server as a lift row.
  //
  // The same shape as T-92: a number nobody can see being stored as if they
  // had lifted it.
  //
  // So the counter going down drops every round at or above where it lands,
  // and then each box is put back to what the round it has RETURNED to holds
  // — through noteWeight, the one door, so `sessionWeights` cannot keep the
  // cancelled number after `roundWeights` has let it go. (It would: the box
  // the member is looking at writes both, and topWeightsFrom reads both.)
  //
  // What the member sees afterwards is the weight of the round they are now
  // on, which is the honest answer to "I did one fewer round than I said".
  // `count` is where the counter has LANDED, and the rounds above it go. The
  // slot carries the count that was on screen while the round was being done,
  // so `amrap-1` is the round the member was on when the counter read 1 —
  // dropping from 1 to 0 drops `amrap-1` and leaves `amrap-0`, the round they
  // did finish. Strictly above, never at: `amrap-0` is the round in progress
  // at a count of zero, not a round anybody cancelled.
  dropRoundsAbove(count) {
    const mine = `${this.index}|`;
    Object.keys(this.roundWeights).forEach((key) => {
      if (key.indexOf(mine) !== 0) return;
      const at = /\|amrap-(\d+)$/.exec(key);
      if (at && Number(at[1]) > count) delete this.roundWeights[key];
    });
    document.querySelectorAll("#player-amrap-list .superset-weight-input").forEach((input) => {
      const name = input.dataset.exName;
      const held = this.roundWeights[this.weightSlotFor(name)];
      const shown = held == null ? "" : String(held);
      fillWeightBox(input, shown);
      this.noteWeight(name, shown);
    });
  },

  isNewBlockStart() {
    if (this.index === 0) return true;
    return this.phases[this.index - 1].blockIndex !== this.currentPhase().blockIndex;
  },

  // ---- Going back (2026-08-18) ----
  // Until now nothing decremented index, so an accidental Skip left you either
  // finishing from the wrong place or exiting and starting the whole workout
  // over — losing weights entered, rounds counted and sets ticked off.
  //
  // EMOM is the odd one out. Its minutes aren't separate phases; the exercise
  // is computed from how much time is left, so going back a minute means
  // putting time back on the clock rather than moving between phases. That
  // does make the block run longer than programmed, which is right — you're
  // redoing a minute, so it should cost you one.

  // Where a back press would land inside an EMOM: the top of the minute you're
  // on, or — if you're already parked there — the top of the one before.
  // Returns null when there's nothing left to rewind to.
  emomBackTarget() {
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "emom") return null;
    const elapsed = phase.duration - this.remaining;
    const minute = Math.floor(elapsed / phase.interval);
    const atMinuteStart = elapsed % phase.interval === 0;
    const target = atMinuteStart ? minute - 1 : minute;
    return target >= 0 ? target : null;
  },

  // The set a back press would un-tick: the one ticked most recently, which
  // is NOT the highest-numbered one, because rows can be ticked in any order.
  setsBackTarget() {
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "sets") return null;
    if (!this.tickOrder || !this.tickOrder.length) return null;
    return this.tickOrder[this.tickOrder.length - 1];
  },

  canGoBack() {
    if (this.emomBackTarget() !== null) return true;
    // Straight sets and ladders hold several units of work in ONE phase, so
    // the 2026-08-18 rule — back one unit, rewind it, leave the clock
    // stopped — lands INSIDE the phase, exactly as it does on an EMOM's
    // minutes. Stepping out of the block instead would throw away every set
    // already ticked, which is the accident Back exists to undo.
    if (this.setsBackTarget() !== null) return true;
    return this.index > 0;
  },

  back() {
    if (!this.canGoBack()) return;
    this.stop();

    const setsTarget = this.setsBackTarget();
    if (setsTarget !== null) {
      this.tickOrder.pop();
      this.setsChecked[setsTarget] = false;
      // Rewind, not resume: the set is handed back whole, so the number
      // logged against it goes with it. Leaving it would show a weight on a
      // set the member is about to do again.
      const back_phase = this.currentPhase();
      const slot = this.setLogSlot(back_phase, setsTarget);
      if (slot) delete this.setWeights[slot.key];
      this.syncLoggedExerciseWeight(back_phase.exerciseName, back_phase.exerciseCue || "");
      this.renderSetRows();
      this.renderBackBtn();
      this.persist();
      return;
    }

    const emomTarget = this.emomBackTarget();
    if (emomTarget !== null) {
      const phase = this.currentPhase();
      this.remaining = phase.duration - emomTarget * phase.interval;
      // Force the weight field to re-read whichever exercise that minute is,
      // since syncEmomWeightField skips work when the name hasn't changed.
      this.emomWeightFor = null;
      this.updateClock();
      this.pauseAfterBack();
      return;
    }

    this.index--;
    // Rewind rather than resume — you went back to redo the thing, so it
    // should hand you the whole interval again.
    this.steppingBack = true;
    this.renderPhase();
    this.steppingBack = false;
  },

  // Back always leaves the clock stopped, whatever the phase, so there's a
  // beat to get set up before it runs again.
  pauseAfterBack() {
    document.getElementById("player-controls").style.display = "none";
    document.getElementById("player-round-counter").style.display = "none";
    this.awaitStart();
    this.renderBackBtn();
  },

  renderBackBtn() {
    document.getElementById("player-back-btn").style.display = this.canGoBack() ? "block" : "none";
  },

  // ---- Skip confirmation (2026-08-18) ----
  // Skip sits next to Pause and is one tap. On a work phase it costs the
  // exercise; on an AMRAP or EMOM it discards the whole block, since those are
  // a single phase each. Names what's actually being skipped rather than
  // asking "are you sure?" about nothing in particular.
  skipConfirmText() {
    const phase = this.currentPhase();
    if (!phase) return "";
    switch (phase.kind) {
      case "rest":
        return `Skip the rest of this break and start ${phase.upNext} now?`;
      case "amrap":
      case "emom":
        return `This skips the whole ${phase.blockLabel} block, not just part of it.`;
      // Cardio is ONE timed phase like an AMRAP or an EMOM, so skipping it
      // ends the whole block - but it has no exerciseName, and without a case
      // of its own it fell through to the default and asked members "Skip
      // undefined and move on?" (found 2026-12-05 while stripping this screen
      // back to a timer; pre-existing, not from that change).
      //
      // Not folded in with amrap/emom above, which would have read "the whole
      // Cardio Choice block" - blockLabel is the admin's name for the block
      // type, and it is the only one of the three that does not survive being
      // dropped into a sentence.
      case "cardio-choice":
        return "This skips your whole cardio block, not just part of it.";
      case "superset":
        return `Skip this round of ${phase.exercises.length} exercises?`;
      case "sets":
        return `Skip the remaining sets of ${phase.exerciseName}?`;
      default:
        return `Skip ${phase.exerciseName} and move on?`;
    }
  },

  requestSkip() {
    if (!this.currentPhase()) return;
    document.getElementById("skip-confirm-body").textContent = this.skipConfirmText();
    showOverlay("skip-confirm-overlay");
  },

  closeSkipConfirm() {
    document.getElementById("skip-confirm-overlay").classList.remove("visible");
  },

  confirmSkip() {
    // Recorded before advancing, because advance() is what moves off it.
    this.skippedPhases.add(this.index);
    this.closeSkipConfirm();
    this.advance();
  },

  // Arms a timed phase without starting its countdown yet — lets the member see
  // what's coming (e.g. the AMRAP's exercise list) before committing to start it.
  // One place every weight field reports to, so the value survives the
  // re-renders each block type does between rounds/minutes.
  // Checked, not trusted (2026-11-22, tester T-65). This used to store
  // Number(whatever was typed), which is how an AMRAP box put 5,000 lb into a
  // member's history and won the personal best against a properly capped
  // number typed on the weights screen for the same exercise. Anything the
  // app will not store clears the entry rather than keeping a stale one.
  // Which entry in `roundWeights` the box in front of the member belongs to.
  // On an EMOM that is the current rotation, so a weight typed on one rotation
  // is not overwritten by the next; everywhere else there is one box per
  // exercise per block, which is one entry.
  // Which minute of the current EMOM the clock is in. The same arithmetic
  // updateClock() and emomBackTarget() use — if those three ever disagree the
  // member's weight lands against a minute they are not on.
  currentEmomMinute() {
    const phase = this.currentPhase();
    if (!phase || phase.kind !== "emom" || !phase.interval) return null;
    return Math.floor((phase.duration - this.remaining) / phase.interval);
  },

  // The rotation id for where the clock is now. Allocated the first time a
  // minute is reached and remembered, so going back to it returns to the same
  // rotation rather than starting another one.
  emomSlotForNow() {
    const minute = this.currentEmomMinute();
    const key = `${this.index}|${minute === null ? "no-clock" : minute}`;
    if (this.emomSeqByMinute[key] == null) {
      this.emomSeqByMinute[key] = Object.keys(this.emomSeqByMinute).length + 1;
    }
    return this.emomSeqByMinute[key];
  },

  // Which entry a weight belongs to. One per rotation, so working up across
  // rotations keeps the heaviest while correcting a typo inside one overwrites
  // it (tester T-76, T-81).
  //
  // What counts as a rotation is different on each screen, because what the
  // member sees is different:
  //
  //   EMOM   the clock hands the box to the next exercise and the app refills
  //          it, so a rotation is a MINUTE.
  //   AMRAP  the box is handed to its exercise once for the whole block and
  //          never re-bound, so there is no boundary in the box itself — but
  //          there is one on screen, and the member taps it: a rotation is a
  //          ROUND. Without this, every number typed into an AMRAP box
  //          overwrote the last, so working up 40 → 50 and backing off to 30
  //          recorded 30 (tester T-82). The commit and NOTES.md for T-76 both
  //          claimed to cover the AMRAP and did not; this is what makes that
  //          true.
  //   Other  one box per set already, so the box IS the entry.
  //
  // The way back to a round's entry is the − beside the round counter, one
  // tap away on the same screen. A member who mistypes, logs the round and
  // then notices can step the counter back — which un-logs that round and
  // rebinds the box to it — correct it, and step forward again. That is a
  // better way back than the EMOM has.
  //
  // Since T-93 the − also means what it says about the round ABOVE: the one
  // that had been started is discarded, weights and all. Both readings are
  // the same act — "I have completed one fewer round than I said" — and the
  // box the member is left looking at is the round they are now on.
  weightSlotFor(name) {
    const phase = this.currentPhase();
    const kind = phase && phase.kind;
    if (kind === "emom") return `${this.index}|${name}|emom-${this.emomBindSeq}`;
    if (kind === "amrap") return `${this.index}|${name}|amrap-${this.roundsForBlock(phase.blockIndex)}`;
    return `${this.index}|${name}|${kind || "block"}`;
  },

  noteWeight(name, raw) {
    const parsed = parseLoggedWeight(raw);
    const slot = this.weightSlotFor(name);
    if (parsed.state === "ok") {
      this.sessionWeights[name] = parsed.value;
      // The box the member is looking at, not the exercise as a whole: an
      // emptied or refused box clears this rotation and leaves the earlier
      // ones standing, which is what actually happened.
      this.roundWeights[slot] = parsed.value;
    } else {
      delete this.sessionWeights[name];
      delete this.roundWeights[slot];
    }
    this.persist();
    return parsed;
  },

  // (recordSetWeight / carryWeightDown / syncExerciseWeight lived here until
  // 2026-12-03. They drove the end-of-block weights screen, which is gone —
  // a column of boxes needed a carry-DOWN, and the rest card asks for one
  // number at a time so the carry is a pre-fill instead. Two lessons from
  // them that the new path keeps, both bought from testers:
  //
  // T-92: ONE way in for an accepted number and a refused one. The old code
  // had a branch each, and the refusing branch cleaned up only the box in
  // front of the member — so typing 2500 a key at a time left the 250 from
  // the keystroke before standing on sets nobody had touched, and standing
  // in sessionWeights as a personal best, while the screen said "not saved"
  // and the member believed it. recordRestWeight() is the single door now.
  //
  // T-94: read the COLUMN, not the keystroke. An exercise's session weight is
  // whatever still stands in its slots after the edit, which is what
  // syncLoggedExerciseWeight() walks — never the value just typed.)

  // EMOM rotates exercises minute by minute, so it gets one field that follows
  // the active exercise rather than a list of them. Only rebuilt when the
  // exercise actually changes — updateClock() runs every second, and swapping
  // the input each tick would wipe whatever was half-typed.
  syncEmomWeightField(exerciseName) {
    const wrap = document.getElementById("player-emom-weight");
    const input = document.getElementById("player-emom-weight-input");
    if (!exerciseTracksWeight(exerciseName)) {
      wrap.style.display = "none";
      this.emomWeightFor = null;
      return;
    }
    wrap.style.display = "flex";
    if (this.emomWeightFor === exerciseName) return;
    this.emomWeightFor = exerciseName;
    // Which rotation this is. Not a bare increment: back() nulls emomWeightFor
    // to force the field to re-read, so redoing a minute came back through
    // here and counted as a NEW rotation — and under the heaviest rule the
    // number the member went back to correct was the one that survived
    // (tester T-81). Keyed by the minute, so returning to it returns to it.
    this.emomBindSeq = this.emomSlotForNow();
    const last = lastWeightFor(exerciseName);
    // Through fillWeightBox, not a bare assignment: the member's keyboard is
    // still up and their next keystroke must replace this number rather than
    // being spliced into it (tester T-80).
    fillWeightBox(input, this.sessionWeights[exerciseName] || "");
    input.placeholder = last ? `${last} last time` : "lbs";
    // Assigning oninput (rather than addEventListener) replaces the previous
    // exercise's handler instead of stacking another one on each rotation.
    input.oninput = () => {
      const parsed = readWeightBox(input);
      this.noteWeight(exerciseName, parsed.state === "ok" ? parsed.value : "");
    };
    input.onfocus = () => selectWeightBoxOnFocus(input);
  },

  awaitStart() {
    document.getElementById("player-start-btn").style.display = "block";
    // Rounds shouldn't be addable before the clock is actually running — otherwise
    // the full-width "+ Add Round" button sits directly under (and visually
    // collides with) the sticky Start button on the ready screen.
    document.getElementById("player-round-counter").style.display = "none";
  },

  // ---- GET READY, 3·2·1 (2026-12-04, from the player mockup) ----
  // Everything that reaches a running clock from a Start tap comes through
  // here first. Until now the tap went straight to beginPhaseTimer(), so the
  // first seconds of every timed block were spent putting the phone on the
  // floor and standing up — against a clock that was already counting them.
  //
  // The card floats over the work screen, which renderPhase() has ALREADY
  // drawn by this point, exactly as the rest card does. Nothing is re-laid
  // out and `remaining` is not touched: the work clock still starts from
  // phase.duration when beginPhaseTimer() finally runs, so the lead-in costs
  // the member no work time. It does add ~3s of wall clock to the recorded
  // session length, the same way a pause does today.
  startGetReady() {
    const phase = this.currentPhase();
    // Never in front of a REST. awaitStart() can put a Start button on a rest
    // phase after all — restIncoming, or a deliberate step back — and the
    // 2026-10-19 note on that condition already spells out why a button in
    // front of a break was wrong the first time. Three seconds to get into
    // position to rest is the same mistake with a countdown on it. The
    // lead-in is for work.
    if (!phase || phase.kind === "rest") { this.beginPhaseTimer(); return; }
    // Both lines come from what the screen underneath already says. The four
    // phase kinds that can show a Start button each word their own heading and
    // sub-pill correctly (an exercise name, a block label, "Cardio — Your
    // Choice", "Minute 1 of 10"); deriving them a second time here would be a
    // second place to get it wrong, which is the EMOM-minute lesson again.
    document.getElementById("get-ready-next").textContent = playerHeadingText;
    document.getElementById("get-ready-sub").textContent =
      document.getElementById("player-sub-pill").textContent;
    document.getElementById("get-ready-num").textContent = GET_READY_SECONDS;
    // showOverlay(), not classList.add() — every other overlay in this app is
    // opened through it, and it resets the scroll of the overlay and anything
    // scrollable inside it. Get Ready arrived during the redesign setting the
    // class directly and was the only stray left (move-picker-opens-at-top).
    showOverlay("get-ready-overlay");
    // "Start now" arrives under a thumb that was just on the Start button, so
    // it gets the same dead window every other newly-placed control gets
    // (tester T-66).
    this.noteScreenChanged();
    cueGetReadyTick();
    // Deadline-derived, like the phase clock and the rest clock. A counter
    // that decrements on a tick stops counting when the phone sleeps, so a
    // member who glanced away mid-countdown would come back to a frozen "2"
    // and a block that never began.
    this.readyDeadlineAt = Date.now() + GET_READY_SECONDS * 1000;
    this.readyIntervalId = setInterval(() => {
      const left = Math.ceil((this.readyDeadlineAt - Date.now()) / 1000);
      if (left <= 0) {
        cueGetReadyGo();
        // No teardown here: beginPhaseTimer() → runTimer() → stop() takes the
        // card down and kills this interval on its way past.
        this.beginPhaseTimer();
        return;
      }
      const el = document.getElementById("get-ready-num");
      if (el.textContent === String(left)) return;
      el.textContent = left;
      cueGetReadyTick();
    }, 100);
  },

  // Called from stop(), and from nowhere else. runTimer() opens with stop(),
  // so the card comes down at the instant the clock starts and at no other
  // time — whether the countdown ran out, the member pressed "Start now", or
  // they left the workout mid-count. One door, so there is no route that can
  // leave a dead interval behind a dismissed card.
  dismissGetReady() {
    if (this.readyIntervalId) clearInterval(this.readyIntervalId);
    this.readyIntervalId = null;
    // Nulled so a stray tick cannot start a block off a stale deadline.
    this.readyDeadlineAt = null;
    document.getElementById("get-ready-overlay").classList.remove("visible");
  },

  beginPhaseTimer() {
    this.showRunningControls();
    this.runTimer();
  },

  // The controls that belong on screen when this phase's clock has been
  // started. Split out of beginPhaseTimer() so a re-render can put them back
  // WITHOUT restarting the clock, which is the whole difficulty of swapping
  // an exercise part-way through a timed block (tester T-103).
  showRunningControls() {
    document.getElementById("player-start-btn").style.display = "none";
    document.getElementById("player-controls").style.display = "flex";
    if (this.currentPhase().kind === "amrap") {
      document.getElementById("player-round-counter").style.display = "flex";
    }
  },

  // The clock state renderPhase() is about to decide for itself, captured so
  // it can be put back afterwards — the same thing resumeInto() does for a
  // resume, and for the same reason: "renderPhase() decides the clock and the
  // Start button for itself".
  //
  // Null unless this phase's clock has actually been STARTED. A block still
  // waiting on Start wants exactly what renderPhase() gives it, and a phase
  // with no clock has nothing to put back.
  liveClockSnapshot() {
    const phase = this.currentPhase();
    if (!phase || !phase.duration) return null;
    if (!this.intervalId && !this.paused) return null;
    // Settles `remaining` off the live deadline, so what goes back is the
    // true figure and not the last repaint's.
    if (this.intervalId) this.syncRemaining();
    return {
      remaining: this.remaining,
      paused: this.paused,
      running: !!this.intervalId,
      deadlineAt: this.deadlineAt,
    };
  },

  // Puts a started clock back after a re-render.
  //
  // WHY THIS IS NEEDED AT ALL. The amrap, emom and cardio branches of
  // renderPhase() - and the first work phase of an interval block - decide
  // between Start and a running clock with isNewBlockStart(), which is purely
  // POSITIONAL. Each of those blocks is a single phase, so it is for ever the
  // first phase of its block, and every re-render took the awaitStart()
  // branch: Pause, Skip and the round counter came off the screen and a Start
  // button went up over a clock the member could watch counting down.
  //
  // A mid-block work phase was never hit, because its branch falls through to
  // beginPhaseTimer() -> runTimer() -> stop(), whose syncRemaining() quietly
  // rescues `remaining` from the live deadline. That is also why the PAUSED
  // case was the worst of the set: stop() is guarded on intervalId, so with no
  // interval to read there was nothing to rescue it, and `remaining` kept the
  // phase.duration the branch had just assigned. A member who paused an
  // 8-minute AMRAP five minutes in and swapped an exercise got the whole
  // eight minutes back, with the pause silently cancelled.
  restoreLiveClock(snap) {
    // Is the clock the member was actually running still the one ticking? If
    // so it is left completely alone: re-anchoring would move a deadline that
    // is already right. renderPhase() only starts one of its own on the paths
    // through beginPhaseTimer(), and there it is anchored to phase.duration,
    // which is the one thing it must not be.
    const keepTicking = snap.running
      && !!this.intervalId
      && this.deadlineAt === snap.deadlineAt;
    // Anything else renderPhase() left running has to go, and go FIRST:
    // stop() settles `remaining` off the deadline it is clearing, so stopping
    // after the restore below would overwrite it with phase.duration. A
    // PAUSED phase in particular must come out of here with no timer at all —
    // the mid-block work branch starts one unconditionally, which is how a
    // swap used to cancel a pause and set the clock running.
    if (!keepTicking) this.stop();
    this.remaining = snap.remaining;
    this.paused = snap.paused;
    this.updateClock();
    this.showRunningControls();
    // togglePause() owns this label, so it has to be put back with the state.
    document.getElementById("player-pause-btn").textContent =
      snap.paused ? "Resume" : "Pause";
    if (snap.running && !keepTicking) this.runTimer();
  },

  runTimer() {
    this.stop();
    // Anchored to whatever `remaining` currently holds, which is what makes
    // pause/resume and the EMOM rewind work unchanged: they set `remaining`
    // and the next runTimer() turns it back into a deadline.
    this.deadlineAt = Date.now() + this.remaining * 1000;
    this.lastShownRemaining = null;
    // Persisted after the deadline is set, not before -- the stored record has
    // to carry the deadline the clock is actually running to.
    setTimeout(() => this.persist(), 0);
    // 250ms, not 1000ms. The tick is only a repaint trigger now, so a short
    // one costs nothing and means a tab returning from the background shows
    // the corrected time immediately rather than up to a second later.
    // updateClock still only runs when the whole second changes.
    this.intervalId = setInterval(() => {
      this.syncRemaining();
      if (this.remaining <= 0) {
        // Exactly one phase, even if the member was away long enough to
        // outlast several. Advancing lands on the next phase with a full
        // fresh clock; cascading through everything they missed would be
        // worse. Revisit alongside the resume-after-kill decision.
        this.advance();
        return;
      }
      if (this.remaining === this.lastShownRemaining) return;
      this.lastShownRemaining = this.remaining;
      this.cueTimerSounds();
      this.updateClock();
    }, 250);
  },

  // For EMOM, the big clock shows time left in the *current minute* (resetting to
  // a fresh :60 each time the exercise changes) rather than the whole block's total —
  // members were losing track of where they were with only one continuously-draining
  // number. The overall block time still counts down in the small clock alongside it.
  // The two audible cues, decided once per whole second (2026-10-03). An EMOM
  // is the awkward one: the phase clock runs the whole block, but what the
  // member is counting is the minute, so its cues come off the seconds left in
  // the current interval rather than the phase.
  cueTimerSounds() {
    const phase = this.currentPhase();
    const timed = !!phase && ["work", "rest", "amrap", "emom", "cardio-choice"].includes(phase.kind);
    if (!timed) {
      paintClockUrgency(null);
      return;
    }

    let left = this.remaining;
    if (phase.kind === "emom" && phase.interval) {
      const elapsed = phase.duration - this.remaining;
      left = phase.interval - (elapsed % phase.interval);
      // The last minute's end is the block's end; don't sound both.
      if (this.remaining <= phase.interval) left = this.remaining;
    }

    const longEnough = phase.kind === "emom" ? (phase.interval || 0) > 20 : (phase.duration || 0) > 20;
    // Painted whether or not a sound follows: on a muted phone this is the
    // only warning there is, and it stays correct while paused.
    paintClockUrgency(longEnough ? left : null);
    if (this.paused) return;

    // A ten-second warning on anything long enough for it to mean something.
    if (left === 10 && longEnough && this.lastCueAt !== "warn-" + left + "-" + this.remaining) {
      this.lastCueAt = "warn-" + left + "-" + this.remaining;
      cueTenSeconds();
      return;
    }
    // "Time up" lands on 1 rather than 0: the clock advances the phase the
    // moment it reaches zero, so a cue there would fire as the screen changed.
    if (left === 1) cueSegmentEnd();
  },

  updateClock() {
    const phase = this.currentPhase();
    if (phase.kind === "emom") {
      const elapsed = phase.duration - this.remaining;
      const minute = Math.floor(elapsed / phase.interval);
      const totalMinutes = Math.ceil(phase.duration / phase.interval);
      const secondsLeftInMinute = phase.interval - (elapsed % phase.interval);
      document.getElementById("player-clock").textContent = formatClock(secondsLeftInMinute);
      document.getElementById("player-total-clock").textContent = `${formatClock(this.remaining)} total remaining`;
      const ex = phase.exercises[minute % phase.exercises.length];
      setPlayerExerciseHeading(exerciseDisplayName(ex));
      // Follows the minute: on an EMOM the exercise on screen changes under
      // the member, and a swap button has to mean the one they can see.
      this.updateSwapButton(ex.name);
      setPlayerVideo(ex.name);
      document.getElementById("player-sub-pill").textContent =
        `Minute ${Math.min(minute + 1, totalMinutes)} of ${totalMinutes}`;
      setPlayerExerciseReps(ex.reps);
      setPlayerExerciseTechnique(ex.name);
      this.syncEmomWeightField(ex.name);
      // Unlike every other phase, whether an EMOM can go back changes as the
      // clock runs — there's nothing to rewind to in the first few seconds of
      // minute one, and something to rewind to ever after. Every other kind
      // depends only on the phase index, so renderPhase covers them.
      this.renderBackBtn();
    } else {
      document.getElementById("player-clock").textContent = formatClock(this.remaining);
    }
  },

  // Which activity they picked, per cardio block. Held on the player like
  // sessionWeights so it survives re-renders and rides into the completion.
  // Called on finish. A member who skipped the block, or never picked an
  // activity, records nothing rather than a guess.
  logCardioBlock() {
    if (!this.cardioMinutes || !this.cardioChoice) return;
    logCardioActivity({
      activityType: this.cardioChoice,
      distanceValue: 0,
      minutes: Math.round(this.cardioMinutes / 60),
      source: "workout",
    });
    renderCardioLog();
  },

  // ---------------- BLOCK TRANSITION (2026-12-04) ----------------
  // A short screen before every block: what it is, how it works, what to
  // bring, and the moves in order. It covers the player rather than joining
  // the phase queue - the same choice the rest card and the Get Ready card
  // made, and for the same reason. A "transition" phase would have had to be
  // taught to every piece of code that counts phases: isNewBlockStart(), the
  // progress bar, Back, Skip, the skipped-phases tally behind the finish
  // screen (tester T-73), and resume. None of that needs to know this screen
  // exists, because the block's REAL first phase is already rendered behind
  // it - which is also what lets the CTA simply stand in for Start.
  showBlockTransition() {
    const phase = this.currentPhase();
    const block = this.circuit.blocks[phase.blockIndex];
    if (!block) return;

    // Type and label STACKED, not joined with a "·", which is how
    // renderBlockSummaryCard already prints the same pair on the workout page.
    // Joined, blockHeading()'s redundant labels read as a stammer — "Circuit ·
    // Interval Circuit", "Rep Ladder · Ladder", "Cardio — Your Choice ·
    // Cardio Choice". blockHeading() is supposed to drop a label that says
    // nothing new, and it does catch the exact matches, but not the ones that
    // merely reword the type. Fixing THAT belongs in blockHeading(), which
    // also feeds the workout page and the overview — see NOTES.md.
    const { type, label } = blockHeading(block);
    document.getElementById("transition-name").textContent = type;
    const labelEl = document.getElementById("transition-label");
    labelEl.textContent = label || "";
    labelEl.hidden = !label;
    // blockSummaryLine() has no cardio-choice case and returns "" for one, so
    // the most useful line on the screen was blank on the only block that
    // starts with a decision. progressLabel says the same kind of thing —
    // "10 minutes, your pick" — and is already built for that phase.
    document.getElementById("transition-how").textContent =
      blockSummaryLine(block) || phase.progressLabel || "";
    const note = document.getElementById("transition-note");
    note.textContent = phase.blockNotes || "";
    note.hidden = !phase.blockNotes;
    document.getElementById("transition-pill").textContent =
      `Block ${phase.blockIndex + 1} of ${phase.totalBlocks}`;

    const isCardio = block.type === "cardio-choice";
    // Cardio holds no exercises, so the library knows no equipment for it and
    // there is no list to draw. What it has instead is the choice. The heads
    // are HIDDEN rather than emptied, so "Bring with you" can never sit over
    // nothing.
    ["transition-equip-head", "transition-equip", "transition-moves-head", "transition-moves"]
      .forEach((id) => { document.getElementById(id).hidden = isCardio; });
    ["transition-pick-head", "transition-cardio-picker"]
      .forEach((id) => { document.getElementById(id).hidden = !isCardio; });

    if (isCardio) {
      this.renderCardioPicker();
    } else {
      const moves = blockMoves(block);
      const eq = blockEquipment(block);
      document.getElementById("transition-equip").innerHTML = eq.length
        ? eq.map((t) => `<span class="detail-tag">${esc(t)}</span>`).join("")
        : `<span class="transition-noequip">Nothing — bodyweight only</span>`;
      const head =
        block.type === "emom" ? "The rotation"
        : (block.type === "interval" || block.type === "amrap") ? "The stations"
        : moves.length > 1 ? "The moves" : "The movement";
      // The subject the rows had to give up, said once above them instead.
      const shared = sharedMoveName(moves);
      document.getElementById("transition-moves-head").textContent =
        shared ? `${head} · ${shared}` : head;
      document.getElementById("transition-moves").innerHTML = renderTransitionMoves(block, moves);
    }

    document.getElementById("transition-start-btn").textContent = startBlockLabel(block);
    document.getElementById("player-transition").classList.add("visible");
    // Scrolled to the top every time, and AFTER it is shown. A hidden panel is
    // display:none, so writing scrollTop while it is hidden is silently
    // ignored and the browser hands back the old offset on the way in - the
    // exact trap the move picker fell into for months (tester T-89).
    document.getElementById("transition-body").scrollTop = 0;
    // AFTER the panel is visible and AFTER the scroll is reset, both of which
    // this depends on. An IntersectionObserver on a display:none panel sees
    // zero-sized boxes and reports nothing intersecting, and one wired before
    // the scroll reset would have measured against the previous block's
    // offset — the same trap recorded just above for scrollTop itself.
    wireTransitionThumbs();
    this.noteScreenChanged();
  },

  // The mockup's footer carries an "Up next" line here. Built, rendered, and
  // taken back out (2026-12-04): on this screen it only ever restated the
  // list above it — "Up next · Round 1 of 3 · Station 1 of 3 · DB Thruster",
  // directly under a numbered list whose first row is DB Thruster. The
  // mockup has one in every footer because its other screens have nothing
  // else saying what is coming; this screen is nothing BUT that.

  hideBlockTransition() {
    document.getElementById("player-transition").classList.remove("visible");
    this.noteScreenChanged();
  },

  // The CTA. It is Start, standing somewhere else: on a screen that was
  // waiting for #player-start-btn it does exactly what tapping that did, and
  // on a superset or a set list - which have no clock and so never wait for
  // anything - it just gets out of the way.
  beginBlockFromTransition() {
    const awaitingStart = document.getElementById("player-start-btn").style.display === "block";
    // This tap is the only way into a block, so it is the one place that knows
    // the block has been begun. Written down BEFORE anything else happens, and
    // persisted on the spot: a sets or superset block takes the branch below
    // that starts no clock, and so would otherwise reach no persist() of its
    // own until the next heartbeat. awaitingStart is read above, so this
    // cannot disturb it.
    this.startedBlocks.add(this.currentPhase().blockIndex);
    this.persist();
    this.hideBlockTransition();
    if (awaitingStart) {
      // The same gesture-unlock the Start button does, for the same reason:
      // the countdown's first tick is the earliest cue in the session.
      ensureAudio();
      this.startGetReady();
    }
  },

  renderCardioPicker() {
    // Two hosts, one value. The transition screen is where the choice is made
    // and the work screen is where it is corrected, so both read and write
    // this.cardioChoice - a second place to see the same truth, not a second
    // truth. Both are redrawn on every pick so they cannot drift.
    [document.getElementById("player-cardio-picker"),
     document.getElementById("transition-cardio-picker")]
      .forEach((host) => { if (host) this.renderCardioPickerInto(host); });
  },

  renderCardioPickerInto(host) {
    const chosen = this.cardioChoice;
    host.innerHTML = CARDIO_ACTIVITY_TYPES.map((t) => `
      <button class="cardio-pick-btn${chosen === t.id ? " active" : ""}" data-cardio-pick="${t.id}">${t.id}</button>
    `).join("");
    host.querySelectorAll("[data-cardio-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.cardioChoice = btn.dataset.cardioPick;
        this.renderCardioPicker();
        this.persist();
      });
    });
  },

  // Is the member ARRIVING at a block, or merely standing on its first phase?
  // Its own method, and not inline at the tail of renderPhase(), because the
  // answer is four separate rules and because the bug below could not be
  // tested while it was an expression halfway down a 400-line render.
  //
  // Four exclusions, each for its own reason:
  //   - not mid-block. isNewBlockStart() is the same test the explainer
  //     popup used, so the screen arrives exactly where that did.
  //   - not a block already begun. isNewBlockStart() is purely POSITIONAL, so
  //     on its own it cannot tell "arriving at this block" from "still
  //     standing on its first phase" — and a straight-sets block is a SINGLE
  //     phase, so it is always on its block's first one. Every swap on one
  //     threw the member back to the preview, with the clock still running
  //     underneath on an interval. startedBlocks is consulted here rather than
  //     folded into isNewBlockStart(), which also drives the Start button, the
  //     Get Ready card and the rest exclusion; redefining that helper would
  //     have moved four behaviours to fix one.
  //   - not on a step back. A rewind is a correction, not an introduction;
  //     being made to re-read the block you are already in the middle of
  //     would make Back feel like starting over.
  //   - not in front of a REST. Same rule the Start button and the Get
  //     Ready card already follow: the app refuses to put anything between
  //     a member and a break they are already taking.
  shouldShowBlockTransition() {
    const phase = this.currentPhase();
    if (!phase) return false;
    return this.isNewBlockStart()
      && !this.startedBlocks.has(phase.blockIndex)
      && !this.steppingBack
      && phase.kind !== "rest";
  },

  renderPhase() {
    const phase = this.currentPhase();
    this.paused = false;
    // A STYLING HOOK AND NOTHING ELSE (2026-12-04). The stylesheet had no way
    // to address one kind of player screen except by guessing from which
    // elements happen to be visible, which is how the cardio screen ended up
    // with 392px of empty page under its button: the two elements that carry
    // margin-top:auto (.player-controls and .player-next-set) are both hidden
    // on that screen, so nothing absorbed the slack. No behaviour reads this
    // attribute - if you are tempted to branch on it in JS, branch on
    // phase.kind instead, which is where the truth already lives.
    document.getElementById("screen-player").dataset.phaseKind = phase.kind;
    // Off by default, on only where a single named exercise is the subject of
    // the screen. Screens built from a LIST - supersets, AMRAP - get a swap
    // control on each row instead, because "this exercise" is ambiguous there.
    this.updateSwapButton(null);

    // The workout's name, not the block's (2026-10-02, Chris). The block is
    // already named right below this on most screens, and since tapping here
    // opens the whole session, naming the session is what makes the button
    // read as what it does.
    document.getElementById("player-block-label").textContent =
      (this.circuit && this.circuit.title) || phase.blockLabel;
    // Closed on every phase change: an overview left open over a rest timer
    // hides the clock the member is waiting on.
    closeWorkoutOverview();
    // "Block 1 of 1" is noise in a prime corner — a count is only worth the
    // space when there is something to count (2026-10-16).
    const progressText = document.getElementById("player-progress-text");
    progressText.textContent = `Block ${phase.blockIndex + 1} of ${phase.totalBlocks}`;
    progressText.style.visibility = phase.totalBlocks > 1 ? "visible" : "hidden";
    // The whole-workout progress bar was removed on 2026-12-04 (Chris: "we
    // have the block progress info listed, so its kind of redundant anyway").
    // Not identical information - the bar was index/phases.length, so it moved
    // within a block while "Block 2 of 2" sat still - but layout A's rule list
    // asks only for a position line, and the bar cost 24px on a screen that
    // was overflowing. The .player-progress-track/-fill CLASSES stay: the
    // challenge screen renders its own copy with them.

    // Reset all conditional sections
    document.getElementById("player-center").style.display = "none";
    document.getElementById("player-amrap-list").style.display = "none";
    document.getElementById("player-round-counter").style.display = "none";
    document.getElementById("player-controls").style.display = "none";
    document.getElementById("player-complete-set-btn").style.display = "none";
    const nextSetEl = document.getElementById("player-next-set");
    if (nextSetEl) nextSetEl.hidden = true;
    document.getElementById("player-start-btn").style.display = "none";
    document.getElementById("player-total-clock").style.display = "none";
    document.getElementById("player-sets-list").style.display = "none";
    document.getElementById("player-superset-list").style.display = "none";
    document.getElementById("player-round-line").style.display = "none";
    const stripEl = document.getElementById("player-demo-strip");
    if (stripEl) {
      // Stop anything playing before the screen changes, or a demo keeps
      // streaming behind a rest timer nobody can see it from.
      stripEl.querySelectorAll("video").forEach((v) => v.pause());
      stripEl.style.display = "none";
      stripEl.innerHTML = "";
    }
    const pipsEl = document.getElementById("player-station-pips");
    if (pipsEl) { pipsEl.style.display = "none"; pipsEl.innerHTML = ""; }
    document.getElementById("player-emom-weight").style.display = "none";
    document.getElementById("player-cardio-picker").style.display = "none";
    setPlayerExerciseReps(null);
    document.getElementById("player-back-btn").style.display = "none";
    this.closeSkipConfirm();
    setPlayerVideo(null);
    // Hide these in the reset rather than relying on each kind to turn them
    // off (2026-10-02, Chris spotted a video frame and a TECHNIQUE row sitting
    // on the weight-logging screen). Display was only ever set by the kinds
    // that wanted them, so any kind that didn't mention them inherited
    // whatever the previous screen had left on.
    document.getElementById("player-video").style.display = "none";
    setPlayerExerciseTechnique(null);
    document.getElementById("player-pause-btn").textContent = "Pause";
    paintClockUrgency(null);

    // The per-block explainer is printed inline on the block transition
    // screen, off phase.blockNotes (see showBlockTransition) — the same
    // BLOCK_FORMAT_NOTES text staff reword in Admin -> Settings -> Workout
    // Settings. It used to arrive here as a popup shown once per format per
    // workout, rationed because "identical popups teach members to dismiss
    // popups unread"; the modal and that rule were both dropped on
    // 2026-12-04 (Chris: "move the editable paragraph inline, drop the
    // modal"). A paragraph sitting on a screen interrupts nobody, so every
    // block carries it now, including the third straight-sets block in a row.

    if (phase.kind === "work" || phase.kind === "rest") {
      setPlayerExerciseHeading(phase.kind === "work"
        ? exerciseDisplayName({ name: phase.exerciseName, cue: phase.exerciseCue })
        : "Rest");
      // "Station 2 of 3" alone: the ROUND moved down to the pips, which say
      // it once, beside the dots that show it (2026-12-03). The pill was
      // carrying "Round 1 of 2 · Station 2 of 3", which put the two counts
      // that change at different rates in one line of small type.
      document.getElementById("player-sub-pill").textContent =
        phase.kind === "work"
          ? (phase.stationCount ? `Station ${phase.stationIndex + 1} of ${phase.stationCount}` : phase.progressLabel)
          : `Up next: ${phase.upNext}`;
      document.getElementById("player-center").style.display = "flex";
      document.getElementById("player-clock-label").textContent = phase.kind === "work" ? "Work" : "Rest";
      document.getElementById("player-video").style.display = phase.kind === "work" ? "flex" : "none";
      setPlayerVideo(phase.kind === "work" ? phase.exerciseName : null);
      setPlayerExerciseTechnique(phase.kind === "work" ? phase.exerciseName : null);
      this.updateSwapButton(phase.kind === "work" ? phase.exerciseName : null);
      // Rest is the one moment in a workout with nothing to look at and time
      // to look at it, and the next thing is exactly what a member wants to
      // see. A superset coming up shows all of its movements, which is the
      // case the single video above could never have covered.
      if (phase.kind === "rest") {
        const upcoming = this.upcomingExercises();
        if (upcoming.length) renderDemoStrip(upcoming);
      }
      this.renderStationPips();
      this.remaining = phase.duration;
      this.updateClock();
      // A REST never waits for Start (2026-10-19). isNewBlockStart() is true
      // for a standalone rest block, which would have put a Start button in
      // front of a break — asking someone to press a button to begin resting,
      // while the rest they are already taking goes uncounted. Stepping back
      // still pauses, because that is a deliberate rewind.
      const waitForStart = (this.isNewBlockStart() && phase.kind !== "rest")
        || this.steppingBack || this.restIncoming;
      if (waitForStart) this.awaitStart(); else this.beginPhaseTimer();
    }

    // The "set" phase kind that lived here is gone (2026-08-18) — it was the
    // one-exercise-per-screen rep-based circuit, which nothing produces now
    // that rep work is programmed as a superset.

    // Superset: every exercise on one screen (2026-08-07) — no persistent
    // video panel, each exercise row gets its own popup play button instead
    // (same pattern as the AMRAP list). Mark Set Complete advances to the
    // rest phase between rounds, same as every other kind.
    if (phase.kind === "superset") {
      const names = new Set(phase.exercises.map((e) => e.name));
      // A reps-then-hold set is ONE movement and says so — that name is the
      // thing you read from three feet away, which is what the big slot is for.
      //
      // A real superset has no single name, so this slot used to take a
      // derived one: "2-Exercise Superset". That is a description of the
      // block's SHAPE, which cannot change while you are inside the block,
      // printed in the largest type on the screen — while the round, the one
      // thing that does change, sat small underneath it. On a descending
      // scheme (the demo block drops 10 reps to 8 in round 2) the round is
      // the only way to know which numbers apply to you. The hierarchy was
      // upside down, which is what Chris could feel on 2026-10-16 without it
      // having a name: "it has never felt right to me."
      //
      // So the round takes the big slot and the separate round line goes.
      // Nothing is lost — the pill above still names the block.
      const oneMovement = names.size === 1;
      setPlayerExerciseHeading(oneMovement ? [...names][0] : phase.progressLabel);
      // The block's own label ("Back and Biceps", "Station Circuit") is said
      // once, on the block transition screen that opens the block, and not
      // again on every set (Chris, 2026-12-04: "taking up unnecessary
      // space"). The label that prompted this, "Hold as a Station", was
      // deleted outright from its block in data.js later the same day, so
      // don't go looking for it - the rule outlived the example. Only the two
      // kinds that put a LABEL here are emptied; emom, amrap and cardio put a
      // progressLabel here ("Minute 4 of 10"), which is a position line the
      // brief requires and which stays.
      document.getElementById("player-sub-pill").textContent = "";
      const roundLine = document.getElementById("player-round-line");
      if (oneMovement) {
        // Still wanted here: the heading is the movement's name, so the round
        // needs somewhere of its own, right above the list it governs
        // (2026-10-02, Chris).
        roundLine.textContent = phase.progressLabel;
        roundLine.style.display = "block";
      }
      setPlayerExerciseTechnique(null);
      const supersetListEl = document.getElementById("player-superset-list");
      supersetListEl.style.display = "flex";
      // The set number goes on the OUTSIDE of the card, centred against the
      // whole of it (2026-10-16, Chris: "something that tells you these
      // exercises are meant to be done together ... anything that connects
      // the two"). One marker spanning both rows is what says they are one
      // unit. Kept through the 2026-12-03 redesign: the mockup had no
      // equivalent, and this was Chris's own pick over the number alone.
      //
      // Carried as a data attribute and drawn by CSS, so the card needs no
      // extra element and the rows keep the markup they already have.
      supersetListEl.dataset.set = phase.round || "";
      // The first move is open on arrival, every set: order is the
      // instruction, so the top of the list is where the member starts.
      this.supersetOpen = 0;
      this.renderSupersetRows();
      // Held on the player, not the DOM, so it survives the re-render between
      // rounds and carries into the completion record.
      // The button says what it DOES (2026-10-16, Chris: "it marks the set
      // complete, and triggers the rest period. so lets say that"). "Finish
      // set ✓" named the first half and left the second — the rest clock
      // starting is the part that surprises people, because it starts whether
      // or not they were ready for it.
      //
      // The second line also carries the rest LENGTH, which is the one number
      // a member wants before they commit to pressing it, and on the last set
      // it says there is no rest coming at all rather than lying by omission.
      const roundBtn = document.getElementById("player-complete-set-btn");
      // One line, as the approved mockup has it ("Set done — rest 1:30").
      // The rest LENGTH stays, because the 2026-10-16 reasoning still holds -
      // it is the one number a member wants before committing to the tap. It
      // moves into the label rather than sitting under it, which is how the
      // mockup fits this button beside a demo at 46% of the screen.
      const restMins = Math.floor((phase.restAfter || 0) / 60);
      const restSecs = (phase.restAfter || 0) % 60;
      const restLabel = restMins
        ? `${restMins}:${String(restSecs).padStart(2, "0")}`
        : `${restSecs}s`;
      roundBtn.innerHTML = phase.restAfter
        ? `<span class="cta-main">Set done — rest ${restLabel}</span>`
        : `<span class="cta-main">Set done — finishes this block</span>`;
      // flex, not block: the inline style wins over the stylesheet, so the
      // two lines would not stack if this said block.
      roundBtn.style.display = "flex";

    }

    if (phase.kind === "sets") {
      setPlayerExerciseHeading(exerciseDisplayName({ name: phase.exerciseName, cue: phase.exerciseCue }));
      this.updateSwapButton(phase.exerciseName);
      // The count moved into the card, so the pill carries the block label —
      // which is what the superset screen already shows in this spot.
      // The block's own label ("Back and Biceps", "Station Circuit") is said
      // once, on the block transition screen that opens the block, and not
      // again on every set (Chris, 2026-12-04: "taking up unnecessary
      // space"). The label that prompted this, "Hold as a Station", was
      // deleted outright from its block in data.js later the same day, so
      // don't go looking for it - the rule outlived the example. Only the two
      // kinds that put a LABEL here are emptied; emom, amrap and cardio put a
      // progressLabel here ("Minute 4 of 10"), which is a position line the
      // brief requires and which stays.
      document.getElementById("player-sub-pill").textContent = "";
      document.getElementById("player-video").style.display = "flex";
      setPlayerVideo(phase.exerciseName);
      setPlayerExerciseTechnique(phase.exerciseName);
      this.setsChecked = phase.sets.map(() => false);
      this.tickOrder = [];
      const listEl = document.getElementById("player-sets-list");
      listEl.style.display = "flex";
      // Weight is logged in the rest card now, one set at a time, pre-filled
      // (2026-12-03 — see renderRestLog). Tapping a row still starts rest
      // immediately; the number is asked for during the rest it just began,
      // which is what 2026-08-07 wanted and 2026-10-02 moved away from.
      //
      // One card per set, in the superset's own idiom, replacing the single
      // card of rows (2026-12-02, Chris: convert every block type to this
      // look). No per-row thumbnail: on a superset the clips differ row to
      // row, which is what earns them the space; here it would be the same
      // clip four to nine times over, already playing full size above.
      this.renderSetRows();
    }

    if (phase.kind === "amrap") {
      // The big slot holds what CHANGES; the block's name moves to the pill
      // (Chris, 2026-12-06, ruling on the three heading treatments).
      //
      // This screen was the one that still had it upside down. The heading
      // was phase.blockLabel - "12-Minute AMRAP", or just "AMRAP" on the demo
      // block - which cannot change while you are inside the block, printed
      // in the largest type on the screen, with "As Many Rounds As Possible"
      // in the pill directly above it saying the same thing again. That is
      // the same fault 2026-10-16 fixed on the superset screen, left standing
      // here.
      //
      // The heading comes off rather than becoming the round, because the
      // round is ALREADY on this screen, bigger and better placed: the
      // "Rounds Completed" counter sits with the + Add Round / -1 buttons
      // that change it. Putting it in the heading too would print the same
      // number twice, and moving it UP there would leave the member tapping
      // + Add Round with its only feedback half a screen away.
      //
      // So what is left is the clock and the round counter, both of which
      // move - the same shape the cardio screen took on 2026-12-05.
      setPlayerExerciseHeading("");
      // Falls back to the type for a block the coach left unlabelled;
      // block.label is optional and at least one seeded block has none.
      document.getElementById("player-sub-pill").textContent =
        phase.blockLabel || blockTypeLabel(phase.blockType);
      document.getElementById("player-video").style.display = "none";
      setPlayerExerciseTechnique(null);
      document.getElementById("player-center").style.display = "flex";
      document.getElementById("player-clock-label").textContent = "Time Remaining";
      document.getElementById("player-amrap-list").style.display = "block";
      // Same inline weight fields as a superset (2026-08-18). The list is on
      // screen before Start as well as during, so these can be filled in while
      // setting up rather than against the clock.
      document.getElementById("player-amrap-list").innerHTML = phase.exercises
        .map((e, i) => {
          // Neither a hold nor a drop takes a weight field: a hold is held at
          // whatever the lift was just done at, and a drop is always lighter
          // than the set before it (Chris, 2026-08-23). Both behave like
          // no weight field of its own (2026-08-23, Chris) -- same as a
          // bodyweight movement. Drop-set segments will work the same way.
          const tracks = !e.hold && !e.drop && exerciseTracksWeight(e.name);
          const last = tracks ? lastWeightFor(e.name) : null;
          // Unnumbered, like the superset list (2026-10-06): that circle means
          // "set number" on the set card, and an AMRAP row is a station, not a
          // set. The indent it used to hold stays.
          return `
          <div class="amrap-row">
            <div class="amrap-row-line1">
              <div class="amrap-row-left">
                <span class="amrap-ex-name">${esc(exerciseDisplayName(e))}</span>
                ${e.drop ? `<span class="row-seg-tag">drop</span>` : ""}
                <!-- Beside the name here too, so the control means the same
                     thing on every screen. It leaves the demo button alone on
                     the right, which is where a play button belongs. -->
                <button class="amrap-swap-btn${this.isSwappedName(e.name) ? " is-swapped" : ""}"
                        data-swap-row="${esc(e.name)}"
                        title="${this.isSwappedName(e.name) ? "Swapped — change or undo" : "Swap this exercise"}">⇄</button>
              </div>
              <button class="amrap-play-btn" data-ex-name="${esc(e.name)}" title="Watch demo">▶</button>
            </div>
            <div class="amrap-row-line2">
              ${e.reps ? `<span class="amrap-reps">${repsLabel(e.reps)}</span>` : ""}
              ${tracks ? `<input type="text" inputmode="decimal" maxlength="7" class="superset-weight-input"
                    data-ex-name="${esc(e.name)}"
                    value="${this.sessionWeights[e.name] || ""}"
                    placeholder="${last ? last + " lb" : "add weight"}"
                    title="${last ? `Last time: ${last} lbs` : "Weight used"}" />` : ""}
              ${holdTagHtml(e.hold, !!e.reps)}
            </div>
          </div>
        `;
        })
        .join("");
      document.querySelectorAll(".amrap-play-btn").forEach((btn) => {
        btn.addEventListener("click", () => openExerciseVideo(btn.dataset.exName));
      });
      // Per row, because "this exercise" means nothing on a screen listing
      // four of them. Only offered for movements the library knows.
      document.querySelectorAll(".amrap-swap-btn").forEach((btn) => {
        const name = btn.dataset.swapRow;
        if (!EXERCISE_LIBRARY.some((x) => x.name === name)) { btn.style.display = "none"; return; }
        btn.addEventListener("click", () => openSwapPicker(name));
      });
      document.querySelectorAll("#player-amrap-list .superset-weight-input").forEach((input) => {
        input.addEventListener("focus", () => selectWeightBoxOnFocus(input));
        input.addEventListener("input", () => {
          const parsed = readWeightBox(input);
          this.noteWeight(input.dataset.exName, parsed.state === "ok" ? parsed.value : "");
        });
      });
      // Visibility of player-round-counter is handled by awaitStart()/beginPhaseTimer()
      // below — it should only appear once the clock is actually running.
      this.syncRoundControls(this.roundsForBlock(phase.blockIndex));
      this.remaining = phase.duration;
      this.updateClock();
      if (this.isNewBlockStart() || this.steppingBack) this.awaitStart(); else this.beginPhaseTimer();
    }

    // JUST A TIMER (Chris, 2026-12-05: "i think i want the cardio screen to
    // just a timer. no need for anything else at this point").
    //
    // The heading and the activity picker both came off this screen. The
    // picker is the one that needed care, because it is NOT only decoration:
    //
    //   - logCardioBlock() returns without recording anything unless
    //     this.cardioChoice is set, and
    //   - next() only banks cardioMinutes `if (leaving.kind ===
    //     "cardio-choice" && this.cardioChoice)`.
    //
    // So a cardio block with no choice logs no activity AND counts no
    // minutes. Taking the picker off this screen is safe only because it was
    // never the place the choice was made: showBlockTransition() renders its
    // own picker and the member picks there, one screen earlier, which is
    // where Chris moved it on 2026-12-04. This host was the correction - "two
    // hosts, one value" in renderCardioPicker() - and correcting now means
    // Back to the preview rather than a second picker over the clock.
    //
    // The heading is dropped rather than blanked to "": "Cardio — Your
    // Choice" was saying what the block pill and the clock label under the
    // clock already say twice over.
    if (phase.kind === "cardio-choice") {
      setPlayerExerciseHeading("");
      document.getElementById("player-sub-pill").textContent = phase.progressLabel;
      document.getElementById("player-video").style.display = "none";
      setPlayerVideo(null);
      setPlayerExerciseTechnique(null);
      document.getElementById("player-center").style.display = "flex";
      document.getElementById("player-clock-label").textContent = "Cardio";
      this.remaining = phase.duration;
      this.updateClock();
      if (this.isNewBlockStart() || this.steppingBack) this.awaitStart(); else this.beginPhaseTimer();
    }

    if (phase.kind === "emom") {
      document.getElementById("player-sub-pill").textContent = phase.progressLabel;
      this.emomWeightFor = null;
      this.syncEmomWeightField(phase.exercises[0].name);
      document.getElementById("player-video").style.display = "flex";
      document.getElementById("player-center").style.display = "flex";
      document.getElementById("player-clock-label").textContent = "This Minute";
      document.getElementById("player-total-clock").style.display = "block";
      this.remaining = phase.duration;
      this.updateClock();
      if (this.isNewBlockStart() || this.steppingBack) this.awaitStart(); else this.beginPhaseTimer();
    }

    // One call for every phase kind rather than a copy in each branch — the
    // branches above already disagree about enough.
    renderNextUp(this.phases, this.index);

    // The block transition screen, over the top of everything above
    // (2026-12-04). Last, so the screen it covers is finished and correct
    // underneath: the CTA hands straight over to it.
    if (this.shouldShowBlockTransition()) {
      this.showBlockTransition();
    } else {
      this.hideBlockTransition();
    }

    this.renderBackBtn();
    // A whole screen has just appeared under wherever the thumb was. This is
    // the one that matters most: "Save and continue" is replaced by the next
    // exercise's set rows (tester T-66).
    this.noteScreenChanged();
    this.persist();
  },
};

// Best-effort exact leave time. When it fires we learn precisely when they
// went away; when it doesn't (the OS killing the app outright) the 15s
// heartbeat has already left a recent enough lastSeenAt to decide on.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") Player.persist();
});

// ---------------- Messaging ----------------

// Recomputed per CURRENT_MEMBER rather than a fixed seed — ids match the
// admin/staff apps' dm-<memberId>/group-<programId> convention exactly, which
// is what makes the live message bridge below actually land in the same
// thread on all three sides instead of three disconnected copies.
let CONVERSATIONS = [];
// The team a member is on for the active challenge, or null. Teams belong to
// the challenge rather than the member, so this is a lookup, not a field.
function myChallengeTeam() {
  if (!currentChallenge()) return null;
  return CHALLENGE_TEAMS.find((t) => (t.memberIds || []).includes(CURRENT_MEMBER.id)) || null;
}

function memberConversations() {
  const list = [{ id: `dm-${CURRENT_MEMBER.id}`, type: "dm", name: "Burn Club Staff" }];
  if (CURRENT_MEMBER.programId) {
    list.push({ id: `group-${CURRENT_MEMBER.programId}`, type: "group", name: `${CURRENT_MEMBER.program} Group Chat` });
  }
  // Only while the challenge is running. Four new chats a month would be
  // forty-eight dead ones a year sitting in the inbox, so a team chat appears
  // with its challenge and goes when it ends (2026-08-24).
  // Team chats are demo-only for now (2026-10-12): 16-messages.sql covers the
  // member↔staff DM and the program group, not per-team rooms. Offering one
  // while signed in would be a thread that silently accepts nothing.
  const team = myChallengeTeam();
  if (team && !messagingIsLive()) {
    list.push({ id: `group-team-${team.id}`, type: "group", name: `${team.name} Team Chat` });
  }
  // Custom groups a coach put them in (2026-10-15) — the peer room. Named for
  // the group rather than "Group Chat", because a member who is in two should
  // be able to tell them apart.
  MY_GROUPS.forEach((g) => {
    list.push({ id: `group-${g.id}`, type: "group", name: g.name });
  });
  return list;
}

function conversationMessages(conversationId) {
  return MESSAGES.filter((m) => m.conversationId === conversationId);
}

function conversationPreview(conv) {
  const msgs = conversationMessages(conv.id);
  const last = msgs[msgs.length - 1];
  const prefix = last && !messageIsMine(last) && conv.type === "group" ? `${last.senderName.split(" ")[0]}: ` : last && messageIsMine(last) ? "You: " : "";
  return {
    lastText: last ? `${prefix}${last.text}` : "No messages yet.",
    lastTime: last ? last.time : "",
    unread: msgs.some((m) => !messageIsMine(m) && !m.read),
  };
}

// Real SVG icons instead of emoji (2026-08-11) — needed once the icon
// bubbles got their own colors (blue for staff, pink for group): an emoji
// glyph can't be recolored via CSS, a stroke="currentColor" SVG can. Same
// paths already used elsewhere in the app (msg-icon-btn's bubble, the
// bottom nav's Community icon), just reused here for visual consistency.
const CONVERSATION_ICON_SVG = {
  dm: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/></svg>`,
  group: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3"/><path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="7" r="2.3"/><path d="M14 20c.3-2.7 2-4.6 4.3-5"/></svg>`,
};

function renderConversationRow(conv) {
  const preview = conversationPreview(conv);
  return `
    <div class="conversation-row conversation-row-${conv.type}" data-open-thread="${conv.id}">
      <div class="conversation-icon">${CONVERSATION_ICON_SVG[conv.type] || CONVERSATION_ICON_SVG.dm}</div>
      <div class="conversation-text">
        <p class="conversation-name">${esc(conv.name)}</p>
        <p class="conversation-preview">${esc(preview.lastText)}</p>
      </div>
      <div class="conversation-meta">
        ${conv.type === "dm" ? `<span class="conversation-trainer">Trainer</span>` : ""}
        <span class="conversation-time">${preview.lastTime}</span>
        ${preview.unread ? `<span class="conversation-unread-dot"></span>` : ""}
      </div>
    </div>
  `;
}

function renderConversationList() {
  CONVERSATIONS = memberConversations();
  document.getElementById("conversation-list").innerHTML = CONVERSATIONS.map(renderConversationRow).join("");
  document.querySelectorAll("[data-open-thread]").forEach((row) => {
    row.addEventListener("click", () => openThread(row.dataset.openThread));
  });
}

function updateUnreadBadges() {
  const unreadCount = MESSAGES.filter((m) => !messageIsMine(m) && !m.read).length;
  document.querySelectorAll("[data-role='msg-unread-badge']").forEach((badge) => {
    badge.textContent = unreadCount;
    badge.style.display = unreadCount > 0 ? "flex" : "none";
  });
}

// Did THIS member write this message? (2026-10-26)
//
// IN A DM, `isStaff` decides — there are exactly two participants, so "not
// staff" IS "me". Five places used to compare senderId to CURRENT_MEMBER.id
// instead, which answers the same question by proxy and has at least one way
// to be wrong: a coach signed into admin as the same account they are
// messaging has matching ids, so their own reply comes back as the member's.
// Chris hit exactly that testing with one account on both ends — every bubble
// in the thread rendered blue and right-aligned.
//
// It is not only cosmetic. The unread badge and the "mark read on open" pass
// asked it too, so a staff reply in that state would never count as unread.
//
// IN A GROUP the id comparison stays: "not staff" there includes every other
// member. Unknown conversation falls back to DM semantics, which is the safer
// default — a staff message wrongly treated as the member's own goes unread
// and unseen, while the reverse merely shows a dot.
function messageIsMine(m) {
  const conv = CONVERSATIONS.find((c) => c.id === m.conversationId);
  if (conv && conv.type === "group") return m.senderId === CURRENT_MEMBER.id;
  return !m.isStaff;
}

function renderMessageBubble(m, isGroup) {
  const fromMe = messageIsMine(m);
  return `
    <div class="msg-bubble-row ${fromMe ? "from-me" : ""}">
      <div class="msg-bubble${m.failed ? " msg-bubble-failed" : ""}"${m.failed ? ` data-retry-id="${esc(m.id)}" role="button" tabindex="0" aria-label="Message not sent. Tap to try again."` : ""}>
        ${isGroup && !fromMe ? `<p class="msg-sender">${esc(m.senderName)}</p>` : ""}
        <p>${esc(m.text)}</p>
        <span class="msg-time">${m.time}</span>
      </div>
    </div>
  `;
}

let openThreadId = null;

function openThread(conversationId) {
  openThreadId = conversationId;
  CONVERSATIONS = memberConversations();
  const conv = CONVERSATIONS.find((c) => c.id === conversationId);
  if (!conv) return;
  document.getElementById("thread-title").textContent = conv.name;

  conversationMessages(conversationId).forEach((m) => {
    if (!messageIsMine(m)) m.read = true;
  });
  // Remembered across reloads, so what was read stays read (see
  // markThreadRead in sync.js).
  if (messagingIsLive() && typeof markThreadRead === "function") markThreadRead(conversationId);

  renderThreadMessages();
  updateUnreadBadges();
  showScreen("screen-thread");
  document.getElementById("bottom-nav").style.display = "none";
  loadMessagesFromServer();
  startThreadPoll();
}

function renderThreadMessages() {
  const conv = CONVERSATIONS.find((c) => c.id === openThreadId);
  if (!conv) return;
  const isGroup = conv.type === "group";
  const list = document.getElementById("thread-messages");
  list.innerHTML = conversationMessages(openThreadId).map((m) => renderMessageBubble(m, isGroup)).join("");
  list.scrollTop = list.scrollHeight;
}

// Pushes locally AND into the shared localStorage bridge so admin/staff pick
// it up live (same-browser only — see LIVE_CIRCUITS_KEY's note in data.js).
function broadcastMessage(msg) {
  MESSAGES.push(msg);
  let live;
  try {
    live = JSON.parse(localStorage.getItem(LIVE_MESSAGES_KEY) || "[]");
  } catch (e) {
    live = [];
  }
  live.push(msg);
  localStorage.setItem(LIVE_MESSAGES_KEY, JSON.stringify(live));
}

// Which shape of thread an id is, and what the row needs to carry for RLS to
// place it. Derived from the id rather than stored anywhere, because the id IS
// the convention all three apps already share.
function conversationTarget(conversationId) {
  if (conversationId.startsWith("dm-")) {
    return { kind: "dm", memberId: AUTH_MEMBER ? AUTH_MEMBER.id : null, programId: null };
  }
  if (conversationId.startsWith("group-team-")) return null;   // no table yet
  if (conversationId.startsWith("group-custom-")) {
    return { kind: "custom", memberId: null, programId: null,
             groupId: conversationId.slice("group-".length) };
  }
  if (conversationId.startsWith("group-")) {
    return { kind: "group", memberId: null, programId: conversationId.slice("group-".length) };
  }
  return null;
}

// Signed in, messaging goes to the server. Signed out — a demo walkthrough —
// it keeps the old localStorage bridge, which is the only thing that makes the
// three apps talk to each other without one.
function messagingIsLive() {
  return typeof SB !== "undefined" && !!SB && !!AUTH_MEMBER;
}

// Custom groups this member is in, filled from the server. Empty for a demo
// session and for anyone in no groups, which is most people.
let MY_GROUPS = [];

// Settings a coach edited in admin, which until 2026-10-17 never left their
// browser. Applied over whatever is already loaded, then cached, so the NEXT
// start has them even with no signal — the member app has to work in a gym
// basement, and copy that arrives one session late beats copy that never
// arrives at all.
//
// Demo sessions are skipped on purpose: the demo is meant to show the app as
// built, not as one particular coach has configured it.
async function loadAppSettingsFromServer() {
  if (typeof fetchAppSettings !== "function" || isDemoSession()) return;
  const fetched = await fetchAppSettings();
  if (!fetched) return;
  APP_SETTINGS = mergeAppSettings(APP_SETTINGS_DEFAULTS, fetched);
  try {
    localStorage.setItem(LIVE_APP_SETTINGS_KEY, JSON.stringify(fetched));
  } catch (e) {
    // A full or blocked store costs the offline copy, not this session.
  }
  // Re-render what is on screen: wording may have changed under it. Progress
  // is the only tab that reads this copy at render time — the tour, the
  // check-in and Help & Support all read APP_SETTINGS when they open, so they
  // pick up new wording without being told.
  if (document.getElementById("tab-progress").classList.contains("visible")) renderProgressTab();
}

// ---------------- Unsent messages (2026-12-19, T-125) ----------------
// A message that failed to send used to be marked "Not sent" and then DELETED
// about fifteen seconds later by the thread poll below, which does
// MESSAGES.length = 0 and refills from the server. The failed bubble only ever
// lived in that in-memory array, and the composer was cleared the instant the
// member tapped send - so their words were gone with no trace. A reload or
// backgrounding the app did the same thing.
//
// The send path already knew this was the wrong outcome; its own comment says
// "silently removing their words is the one thing worse than not sending". It
// kept the bubble on screen. The poll then took it away anyway.
//
// Messages were the ONE kind of work in the app not written down: workouts,
// weights, notes, habits and check-ins all go into a queue that drains when
// signal returns. These now persist too, per member, and survive both the poll
// and a reload.
const UNSENT_MESSAGES_KEY = "burnclub-unsent-messages";

function loadUnsentMessages() {
  if (typeof CURRENT_MEMBER === "undefined" || !CURRENT_MEMBER) return [];
  try {
    return JSON.parse(localStorage.getItem(memberKey(UNSENT_MESSAGES_KEY)) || "[]");
  } catch (e) {
    return [];
  }
}

function saveUnsentMessages(list) {
  try {
    localStorage.setItem(memberKey(UNSENT_MESSAGES_KEY), JSON.stringify(list));
  } catch (e) {
    // A full disk must not also cost them the bubble that is already on screen.
  }
}

function rememberUnsentMessage(m) {
  const list = loadUnsentMessages();
  if (!list.some((u) => u.id === m.id)) list.push(m);
  saveUnsentMessages(list);
}

function forgetUnsentMessage(id) {
  saveUnsentMessages(loadUnsentMessages().filter((u) => u.id !== id));
}

// Put unsent messages back after the server refill has emptied the list.
// Anything whose words are now ON the server is dropped instead: that means
// the push actually landed and only the reply was lost, and keeping the local
// copy would show the member their own message twice.
function restoreUnsentMessages() {
  const unsent = loadUnsentMessages();
  if (!unsent.length) return;
  const kept = [];
  unsent.forEach((u) => {
    const landed = MESSAGES.some(
      (m) => m.conversationId === u.conversationId && m.text === u.text && messageIsMine(m)
    );
    if (landed) return;
    MESSAGES.push(u);
    kept.push(u);
  });
  if (kept.length !== unsent.length) saveUnsentMessages(kept);
}

async function loadMessagesFromServer() {
  if (!messagingIsLive() || typeof fetchMessages !== "function") return;
  if (typeof fetchMyGroups === "function") MY_GROUPS = await fetchMyGroups();
  // Ask only for this member's own threads. memberConversations() is the same
  // list the inbox renders, so nothing is fetched that could not be opened.
  const res = await fetchMessages(memberConversations().map((c) => c.id));
  if (!res.ok) return;
  // Replace rather than merge: the server is the whole truth for a shared
  // thread, and merging would resurrect a seeded demo message beside it.
  MESSAGES.length = 0;
  res.messages.forEach((m) => MESSAGES.push(m));
  // Before anything renders: the refill above is what used to delete a failed
  // message fifteen seconds after the member wrote it (T-125).
  restoreUnsentMessages();
  updateUnreadBadges();
  if (openThreadId) renderThreadMessages();
  renderConversationList();
}

async function sendThreadMessage(text) {
  const body = text.trim();
  if (!openThreadId || !body) return;

  if (!messagingIsLive()) {
    broadcastMessage({
      id: "msg-" + Date.now(),
      conversationId: openThreadId,
      senderId: CURRENT_MEMBER.id,
      senderName: CURRENT_MEMBER.name,
      isStaff: false,
      text: body,
      time: "Just now",
      read: true,
    });
    renderThreadMessages();
    return;
  }

  const target = conversationTarget(openThreadId);
  if (!target) return;

  // Shown immediately and replaced by the server's row when it lands. A
  // message that sits invisible until a round trip finishes reads as a failure
  // on gym wifi, which is where most of these get written.
  const pendingId = "pending-" + Date.now();
  MESSAGES.push({
    id: pendingId, conversationId: openThreadId, senderId: CURRENT_MEMBER.id,
    senderName: CURRENT_MEMBER.name, isStaff: false, text: body,
    time: "Sending…", read: true, pending: true,
  });
  renderThreadMessages();

  const res = await pushMessage({
    conversationId: openThreadId, kind: target.kind,
    memberId: target.memberId, programId: target.programId,
    groupId: target.groupId, body,
  });

  const i = MESSAGES.findIndex((m) => m.id === pendingId);
  if (res.ok) {
    if (i !== -1) MESSAGES[i] = res.message;
  } else if (i !== -1) {
    // Kept on screen and marked, rather than deleted: the member wrote it, and
    // silently removing their words is the one thing worse than not sending.
    // The label now DOES say "tap to retry" - as of 2026-12-19 something is
    // listening (retryUnsentMessage), so it is a promise the app keeps. Before
    // that it deliberately said only "check your connection", because a label
    // promising an action the app does not have is worse than a plain failure.
    MESSAGES[i].time = "Not sent — tap to retry";
    MESSAGES[i].failed = true;
    // Written to disk so the poll below, and a reload, cannot take it away.
    rememberUnsentMessage(MESSAGES[i]);
  }
  renderThreadMessages();
}

// Tapping a failed bubble sends it again (2026-12-19, T-125). Deliberately a
// TAP rather than an automatic resend: if the original push reached the server
// and only the reply was lost, resending by itself would quietly deliver the
// same message to Kelly twice. restoreUnsentMessages() catches that case on
// the next poll by dropping any local copy whose words are already on the
// server, but a member-initiated retry is the honest default - they can see
// the thread and decide.
async function retryUnsentMessage(id) {
  const i = MESSAGES.findIndex((m) => m.id === id);
  if (i === -1) return;
  const m = MESSAGES[i];
  const target = conversationTarget(m.conversationId);
  if (!target) return;

  m.time = "Sending…";
  m.failed = false;
  m.pending = true;
  renderThreadMessages();

  const res = await pushMessage({
    conversationId: m.conversationId, kind: target.kind,
    memberId: target.memberId, programId: target.programId,
    groupId: target.groupId, body: m.text,
  });

  const j = MESSAGES.findIndex((x) => x.id === id);
  if (res.ok) {
    forgetUnsentMessage(id);
    if (j !== -1) MESSAGES[j] = res.message;
  } else if (j !== -1) {
    MESSAGES[j].time = "Not sent — tap to retry";
    MESSAGES[j].failed = true;
    MESSAGES[j].pending = false;
  }
  renderThreadMessages();
}

// A shared thread changes because of someone else, so it has to be re-read
// rather than waited on. Polled rather than pushed: Supabase Realtime would be
// the right answer at scale, and for six testers a fetch on open plus one
// while the thread is in front of you is the same result with none of the
// connection handling.
let threadPollId = null;

function startThreadPoll() {
  stopThreadPoll();
  if (!messagingIsLive()) return;
  threadPollId = setInterval(() => {
    if (document.visibilityState === "visible") loadMessagesFromServer();
  }, 15000);
}

function stopThreadPoll() {
  if (threadPollId) clearInterval(threadPollId);
  threadPollId = null;
}

// Moving the Calendar's week. Bounded at both ends: never before the member's
// own week — the Calendar is for what is ahead, and what is behind is in
// Progress — and never past the last week of the programme.
// "This week" is a reset, not a shift. Written as a shift first, which the
// bounds check below would have refused outright — the button would have
// looked fine and done nothing, which is the same class of bug as the
// pencils.
function resetCalendarWeek() {
  calendarWeekStart = null;
  renderCalendarTab();
  document.getElementById("tab-calendar").scrollTop = 0;
}

// The furthest week the Calendar will show: one past the member's own, and
// never past the end of the programme (Chris, 2026-10-16: "I don't need them
// moving forward a bunch of weeks, just one"). A look ahead is for deciding
// whether to swap a session or book a gym slot; reading week 7 in week 2 is
// not planning, it is browsing, and it invites "why has this changed?" when
// the programme is still being written.
//
// ONE function, used by both the bounds check and the button's own hidden
// state. Two copies of the same arithmetic is how you end up with a Next
// button that shows and then refuses — the exact bug the comment above
// records, and the same class as the dead pencils.
function calendarMaxWeek(pos) {
  return Math.min(pos.week + 1, pos.totalWeeks);
}

function shiftCalendarWeek(deltaWeeks) {
  const pos = memberProgramPosition();
  if (!pos) return;
  const base = calendarWeekStart || pos.weekStartDate;
  const next = new Date(base);
  next.setDate(next.getDate() + deltaWeeks * 7);

  const offset = daysBetween(CURRENT_MEMBER.startDate, dateKey(next));
  const weekNumber = Math.floor(offset / 7) + 1;
  if (weekNumber < pos.week || weekNumber > calendarMaxWeek(pos)) return;

  // null rather than the member's own week start, so "which week am I on"
  // stays a question answered by the date and not by a stored copy of it that
  // goes stale at midnight.
  calendarWeekStart = weekNumber === pos.week ? null : next;
  renderCalendarTab();
  document.getElementById("tab-calendar").scrollTop = 0;
}

function openMessagesInbox() {
  openThreadId = null;
  stopThreadPoll();
  loadMessagesFromServer();
  renderConversationList();
  showScreen("screen-messages");
  document.getElementById("bottom-nav").style.display = "flex";
}

// ---------------- Init ----------------

// Re-run whenever completion state may have changed (init, and on switching
// into Home/Workouts) so the "✓ Completed" grey-out is always current.
// ---------------- Program variants (2026-08-14) ----------------
// A structured session exists once per variant (home / gym) but occupies one
// slot in the schedule. What a member sees depends on what they bought:
// home-only and gym-only get one workout for the day, combo members get both
// and choose. Completion is tracked against the slot, not the variant — see
// completionForSlotOnDate below — so doing either finishes that day.

function memberAccess() {
  return CURRENT_MEMBER.access || "both";
}

function variantLabel(variantKey) {
  const v = PROGRAM_VARIANTS.find((x) => x.key === variantKey);
  return v ? v.label : "";
}

// Every workout the member can see for a given schedule slot, in variant
// order. Falls back to a direct id match for programs with no variants at
// all (Burn Club's rolling workouts never set slotId).
function workoutsForSlot(slotId) {
  const variants = CIRCUITS.filter((c) => c.slotId === slotId);
  if (!variants.length) {
    const direct = CIRCUITS.find((c) => c.id === slotId);
    return direct ? [direct] : [];
  }
  const access = memberAccess();
  const allowed = access === "both" ? PROGRAM_VARIANTS.map((v) => v.key) : [access];
  return PROGRAM_VARIANTS
    .filter((v) => allowed.includes(v.key))
    .map((v) => variants.find((c) => c.variant === v.key))
    .filter(Boolean);
}

// A scheduled day counts as done when *any* variant of it was completed on
// that date — a combo member who did the home session hasn't left the gym
// session outstanding, they've finished the day.
function completionForSlotOnDate(slotId, dateStr) {
  const ids = new Set(workoutsForSlot(slotId).map((c) => c.id));
  ids.add(slotId);
  return COMPLETIONS.find((c) => c.date === dateStr && (ids.has(c.workoutId) || c.slotId === slotId)) || null;
}

// ---------------- Home: Upcoming Workouts (structured programs) ----------------
// A structured member's Home used to show the same rolling Burn Club workout
// list as everyone else, which isn't their program at all (2026-08-13, Chris).
// Their schedule decides what's next, so Home answers "what's coming up"
// instead of "what's available."

// Everything on TODAY, and nothing else (2026-10-16, Chris: "for the coming
// up section i want to just show what is on the calendar for today, thats
// it"). Home had been showing the next three items from today forward, which
// on a Tuesday meant Wednesday and Thursday's sessions sitting under today's
// — three cards to read before knowing what to do now. Looking ahead is what
// the Calendar is for, and it has a week preview of its own since today.
//
// A finished item is KEPT and marked rather than dropped: an empty section on
// a day the member has already trained reads as "nothing scheduled", which is
// the opposite of what happened. Their day should close, not disappear.
function todayScheduledItems() {
  const member = CURRENT_MEMBER;
  const template = SCHEDULE_TEMPLATES[member.programId] || [];
  if (!member.startDate) return [];
  const today = new Date();
  const todayKey = dateKey(today);
  const todayProgramDay = daysBetween(member.startDate, todayKey) + 1;

  const out = [];
  // The same rule the Calendar uses, from the same place: a workout moved off
  // today is not today's session, and one moved onto today is (tester T-75).
  const { items, movedAway } = scheduledItemsOnDay(template, todayProgramDay, todayKey);
  // Said rather than left blank, and in the Calendar's words — the member put
  // it there and should be able to see where it went without hunting the week.
  if (movedAway) {
    out.push({ kind: "moved", date: today, movedTo: movedAway.date });
  }
  items.forEach((item) => {
    if (item.type === "rest") { out.push({ kind: "rest" }); return; }
    if (item.type === "cardio") {
      out.push({ kind: "cardio", item, date: today, done: cardioLoggedOnDate(todayKey).done });
    } else if (item.type === "note") {
      out.push({ kind: "note", item, date: today });
    } else {
      // BOTH variants for a combo member, which is what the Calendar does and
      // what this failed to do when first written: it took only the first,
      // carrying over a rule from the old three-item list where showing two
      // would have crowded it. That reason left with the list.
      // workoutsForSlot already filters by what the member bought, so a
      // home-only member still sees one.
      const options = workoutsForSlot(item.workoutId);
      if (!options.length) return;
      // Same rule as the Calendar (T-70): done is done, whichever day they
      // did it on, so today's card stops offering a session they finished
      // yesterday.
      const pos = memberProgramPosition();
      const completion = (pos && pos.doneByDay && item.day != null)
        ? (pos.doneByDay.get(item.day) || null)
        : completionForSlotOnDate(item.workoutId, todayKey);
      // The day is done once EITHER variant is, so the one they did keeps its
      // tick and the other stops being offered — no half-finished day for a
      // combo member. Same rule as the Calendar.
      options
        .filter((c) => !completion || completion.workoutId === c.id)
        .forEach((circuit) => {
          out.push({ kind: "workout", circuit, date: today,
                     done: !!completion,
                     variant: options.length > 1 ? circuit.variant : null });
        });
    }
  });
  return out;
}

function renderUpcomingWorkoutCard(entry) {
  const { kind, circuit, item, date, done, variant } = entry;
  // The day tag said "Today" under a heading that says Today (2026-10-16).
  // The corner carries what is actually useful instead: which variant this is
  // while there is a choice to make, and whether it is finished once there is
  // not.
  const tag = done
    ? `<span class="circuit-tag is-done">✓ Done</span>`
    : variant
    ? `<span class="circuit-tag">${esc(variantLabel(variant))}</span>`
    : "";

  // Cardio and reminders ride in the same list as the workouts (2026-10-10),
  // because "what is next" is the question Home answers and the coach put them
  // on the schedule to be seen. They keep the card shape and the day tag so
  // the list still scans as one column, and differ where they differ: cardio
  // taps through to the cardio log rather than a player, and a reminder is not
  // a button at all.
  if (kind === "cardio") {
    const label = item.text && item.text.trim() ? item.text.trim() : "Cardio";
    const isFuture = daysBetween(dateKey(new Date()), dateKey(date)) > 0;
    return `
      <button class="circuit-card circuit-card-upcoming color-blue ${done ? "is-done" : ""}"
              ${isFuture || done ? "disabled" : `data-coach-cardio="${esc(dateKey(date))}"`}>
        <div class="circuit-card-top">
          <h3>${esc(label)}</h3>
          ${tag}
        </div>
        <p>Cardio${done ? " · logged" : isFuture ? "" : " · tap to log it"}</p>
      </button>
    `;
  }

  if (kind === "note") {
    const label = item.text && item.text.trim() ? item.text.trim() : "Reminder";
    return `
      <div class="circuit-card circuit-card-upcoming circuit-card-reminder">
        <div class="circuit-card-top">
          <h3>${esc(label)}</h3>
        </div>
        <p>Reminder from your coach</p>
      </div>
    `;
  }

  return `
    <button class="circuit-card circuit-card-upcoming color-${circuit.color} ${done ? "is-done" : ""}" data-open-circuit="${circuit.id}">
      <span class="circuit-bg-icon">${CIRCUIT_ICONS[circuitIconKey(circuit)]}</span>
      <div class="circuit-card-top">
        <h3>${circuit.title}</h3>
        ${tag}
      </div>
      <p>${circuit.meta}</p>
    </button>
  `;
}

function renderHomeUpcomingWorkouts() {
  const items = todayScheduledItems();
  const card = document.getElementById("home-circuit-list").closest(".home-section-card");
  const pos = memberProgramPosition();
  // Once the programme is over this card has nothing to say, and "you're all
  // caught up" sitting under a completion card reads as a shrug. The
  // completion card is what answers "what now" (2026-08-23).
  if (card) card.style.display = pos && pos.finished ? "none" : "";
  if (pos && pos.finished) return;

  document.getElementById("home-workouts-title").textContent = "Today";

  // A rest day is a thing the coach said, not an absence — so it gets said
  // back, rather than falling through to the empty state as if the schedule
  // had a hole in it. A workout the member MOVED is the same: they put it
  // somewhere, and "Nothing scheduled today" reads as though it vanished
  // (tester T-75). Same wording as the Calendar, so the two screens answer
  // the same question the same way.
  const onlyRest = items.length && items.every((i) => i.kind === "rest");
  const moved = items.find((i) => i.kind === "moved");
  const real = items.filter((i) => i.kind !== "rest" && i.kind !== "moved");

  document.getElementById("home-circuit-list").innerHTML =
    real.length ? real.map(renderUpcomingWorkoutCard).join("")
    : moved ? `<p class="home-upcoming-empty">Moved to ${formatWeekdayDate(parseDateKey(moved.movedTo))}.</p>`
    : onlyRest ? `<p class="home-upcoming-empty">Rest day — nothing scheduled. Take it.</p>`
    : `<p class="home-upcoming-empty">Nothing scheduled today.</p>`;
}

function renderCircuitLists() {
  // Reset before either branch runs. renderHomeUpcomingWorkouts() hides this
  // card for a finished programme, and only the structured branch calls it —
  // so without this, the hidden state survived into a rolling member's Home
  // and their workout list vanished.
  const listCard = document.getElementById("home-circuit-list").closest(".home-section-card");
  if (listCard) listCard.style.display = "";

  // Structured members get their own schedule-driven section instead of the
  // rolling program's weekly list.
  if (CURRENT_MEMBER.scheduleType === "structured") {
    renderHomeUpcomingWorkouts();
    document.querySelectorAll("#home-circuit-list [data-open-circuit]").forEach((btn) => {
      btn.addEventListener("click", () => openCircuit(btn.dataset.openCircuit));
    });
    document.querySelectorAll("#home-circuit-list [data-coach-cardio]").forEach((btn) => {
      btn.addEventListener("click", () => openCardioLogModal(btn.dataset.coachCardio));
    });
    return;
  }
  document.getElementById("home-workouts-title").textContent = "Workouts";

  // Rolling content is scoped to the member's own program (2026-08-15). This
  // was a real leak: a workout published to any rolling program's live folder
  // showed to every rolling member regardless of what they'd bought. It never
  // bit because Burn Club is the only rolling program, and it only became
  // fixable now that workouts carry a programId of their own.
  const mine = (c) => c.programId === CURRENT_MEMBER.programId;

  // Which bucket a workout lands in is worked out here, on every render, from
  // its own availability date — admin no longer tags content as "this week"
  // or "previous week" by moving it between folders (2026-08-15). Scheduled
  // and past workouts simply match nothing, so they're invisible to members
  // without anyone having to publish or retire them.
  const isEvergreen = (c) => STRETCH_CORE_CATEGORIES.includes(c.category);
  const inWeek = (c, state) => !isEvergreen(c) && c.category !== "structured"
    && circuitAvailability(c).state === state;

  const weeklyCircuits = CIRCUITS.filter((c) => mine(c) && inWeek(c, "live"));
  const extraCircuits = CIRCUITS.filter((c) => mine(c) && isEvergreen(c));
  const lastWeekCircuits = CIRCUITS.filter((c) => mine(c) && inWeek(c, "last-week"));

  document.getElementById("home-circuit-list").innerHTML = weeklyCircuits.map(renderCircuitCard).join("");
  document.getElementById("circuits-list-full").innerHTML = weeklyCircuits.map(renderCircuitCard).join("");
  document.getElementById("circuits-list-extras").innerHTML = extraCircuits.map(renderCircuitCard).join("");
  // After the lists above, because it reuses renderCircuitCard and reads the
  // same CIRCUITS - and because a saved workout can be one of the cards
  // already rendered, so this has to run on the same pass.
  renderSavedAndExtras();
  document.getElementById("last-week-list").innerHTML = lastWeekCircuits.map(renderCompactCircuitRow).join("");

  document.querySelectorAll("[data-open-circuit]").forEach((btn) => {
    btn.addEventListener("click", () => openCircuit(btn.dataset.openCircuit));
  });
}

// Picks up whatever the admin last drew. Falls back to the seeded teams if
// nothing has been bridged, so the demo isn't empty.
function loadChallengeTeams() {
  try {
    const stored = JSON.parse(localStorage.getItem(LIVE_TEAMS_KEY) || "null");
    if (!Array.isArray(stored) || !stored.length) return;
    const challenge = currentChallenge();
    const forChallenge = challenge && stored.find((s) => s.challengeId === challenge.id);
    const entry = forChallenge || stored[0];
    if (entry && Array.isArray(entry.teams) && entry.teams.length) {
      CHALLENGE_TEAMS = entry.teams;
      if (entry.teamChallengeName) TEAM_CHALLENGE_NAME = entry.teamChallengeName;
    }
  } catch (e) {
    // Keep the seeded teams rather than blanking the section.
  }
}

function init() {
  loadChallengeTeams();
  loadProgramBenchmarks();
  COMPLETIONS = loadCompletions();
  CHECKINS = loadCheckins();
  BENCHMARK_RESULTS = loadBenchmarkResults();
  LAST_WEIGHTS = loadLastWeights();
  renderCircuitLists();
  renderHomeWeekSnapshot();
  renderResumeBanner();
  startResumeBannerTicker();

  // Community tab's Activity Feed and Home's Community Buzz share the same
  // .buzz-row markup (2026-08-11). Both read the same program-scoped list
  // (2026-08-13) so Home and
  // Community can't disagree about who a member's community is.
  // Chris, 2026-12-19: keep the panel empty for now, and decide what kind of
  // notifications belong in it closer to go-live. Empty is not the same as
  // broken, though — a heading over a blank coloured box reads as a loading
  // failure, which is exactly what the tester saw. One quiet line says the
  // same thing honestly and commits to nothing about what will go here.
  const feed = feedForCurrentMember();
  const buzz = feed.length
    ? feed.map(renderHomeBuzzRow).join("")
    : `<p class="buzz-empty">Nothing yet.</p>`;
  document.getElementById("community-feed").innerHTML = buzz;
  document.getElementById("home-community-feed").innerHTML = buzz;
  updateUnreadBadges();

  WEARABLE = loadWearableState();
  DAILY_STATS = loadDailyStats();
  renderTodayStats();
  renderWearableSection();
  renderMyEquipment();
  renderSyncStatusSection();

  SHOWCASED_PRS = loadShowcasedPRs();
  NOTEBOOK_NOTES = loadNotebookNotes();
  SESSION_NOTES = loadSessionNotes();
  SESSION_NOTE_DELETES = loadSessionNoteDeletes();
  COMPLETION_DELETES = loadCompletionDeletes();
  MY_HABITS = loadMyHabits();
  HABIT_CHECKS = loadHabitChecks();
  renderHabitsSection();
  renderHabitManager();

  // Home's greeting was hardcoded to "Chris" in the markup, so every other
  // demo member was welcomed by someone else's name (2026-08-13).
  document.getElementById("home-greeting-name").textContent = CURRENT_MEMBER.name;

  document.getElementById("profile-name").textContent = CURRENT_MEMBER.name;
  document.getElementById("profile-badge").style.display = CURRENT_MEMBER.badge ? "" : "none";
  document.getElementById("profile-badge").textContent = CURRENT_MEMBER.badge;
  document.getElementById("profile-email").textContent = CURRENT_MEMBER.email;
  document.getElementById("profile-program").textContent = CURRENT_MEMBER.program;
  document.getElementById("profile-member-since").textContent = CURRENT_MEMBER.memberSince;
  applyMemberProgramMode();
  renderCheckinSection();
  renderPersonalBests();
  renderCheckinAffordances();
  // In init() rather than wired once: switchMemberProfile() re-runs init(),
  // and the badge belongs to the member, not the page.
  renderHealthProfileFlag();
  applyPasswordRowVisibility();
  applyAvatar();
}

// One-time wiring for static elements that exist from page load and are
// never re-created. Kept out of init() on purpose: switchMemberProfile()
// calls init() again, so binding here would stack a duplicate handler per
// profile switch — harmless for a popup open, but it made "Add to
// Calendar" save the same session twice (2026-08-12).
// Bind a listener by id, and DO NOT THROW when the element is not there
// (2026-10-27).
//
// A tester could not sign in on her iPhone: "I type in my email and password
// and when I click login just nothing happens... no message, no loading icon."
// Nothing happened because the submit handler was never attached. One line in
// wireStaticControls did `getElementById("move-workout-close-btn")
// .addEventListener(...)`, that element was missing from the stale copy of
// index.html her phone had cached, and the TypeError took out every binding
// after it — including login, which is wired further down.
//
// 37 bindings in this function alone were one missing node away from doing
// that, and the app gave no sign of it. A missing element is now a warning in
// the console and nothing more.
function on(id, type, handler, opts) {
  const el = document.getElementById(id);
  if (!el) {
    console.warn("[wiring] no element for", id, "- skipping", type, "handler");
    return;
  }
  el.addEventListener(type, handler, opts);
}

function wireStaticControls() {
  bindTour();
  // Delegated: the banner's buttons are re-rendered every minute, so handlers
  // bound to them directly would be thrown away with the markup.
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-resume-action]");
    if (btn) handleResumeBannerAction(btn.dataset.resumeAction);
  });
  // Straight into the staff thread rather than the inbox — the whole point of
  // the card is to start that conversation, and the inbox is one more step
  // between the member and it.
  on("program-complete-cta", "click", () => {
    openThread(`dm-${CURRENT_MEMBER.id}`);
  });
  on("edit-name-btn", "click", openNameScreen);
  on("text-prompt-close", "click", () => closeTextPrompt(null));
  on("text-prompt-save", "click", submitTextPrompt);
  on("text-prompt-input", "keydown", (e) => {
    if (e.key === "Enter") submitTextPrompt();
  });
  on("avatar-btn", "click", () => {
    document.getElementById("avatar-input").click();
  });
  on("avatar-input", "change", (e) => {
    if (e.target.files && e.target.files[0]) uploadAvatar(e.target.files[0]);
  });

  // Delegated: the day rows are rebuilt on every week change, so handlers
  // bound to the buttons themselves would be thrown away with the markup.
  //
  // BOTH containers since 2026-10-19 — today's row moved out of the list into
  // its own pinned block, and a listener on the list alone left the + on the
  // one day anybody actually adds to doing nothing at all.
  ["calendar-day-list", "calendar-today"].forEach((id) => {
    const host = document.getElementById(id);
    if (!host) return;
    host.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add-on]");
      if (btn) openCalendarAddPopup(btn.dataset.addOn);
    });
  });
  on("calendar-rest-label", "click", () => {
    calendarRestExpanded = !calendarRestExpanded;
    applyCalendarRestState();
  });
  on("calendar-week-next", "click", () => shiftCalendarWeek(1));
  on("calendar-week-back", "click", resetCalendarWeek);
  on("move-workout-close-btn", "click", closeMoveWorkoutPopup);
  on("calendar-add-close-btn", "click", closeCalendarAddPopup);
  on("calendar-add-save-btn", "click", saveScheduledCardio);
  document.querySelectorAll("#calendar-add-activity-picker .pill-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      schedSelectedActivity = btn.dataset.schedActivity;
      renderCalendarAddActivityPicker();
    });
  });

  on("complete-sched-close-btn", "click", closeCompleteScheduledPopup);
  on("complete-sched-save-btn", "click", confirmCompleteScheduled);

  on("open-notifications-btn", "click", openNotificationsScreen);
  on("notifications-close-btn", "click", closeNotificationsScreen);
  on("open-password-btn", "click", openPasswordScreen);
  on("password-close-btn", "click", closePasswordScreen);
  on("pw-save-btn", "click", savePasswordForm);
  on("open-health-profile-btn", "click", openHealthProfileScreen);
  on("health-profile-close-btn", "click", closeHealthProfileScreen);
  on("health-profile-save-btn", "click", saveHealthProfileForm);
  on("open-invite-btn", "click", openInviteScreen);
  on("invite-close-btn", "click", closeInviteScreen);
  on("invite-copy-btn", "click", copyInviteLink);
  // Appearance is inline now, so it is rendered once at wire-up instead of
  // being built when an overlay opens. It re-renders itself on each choice.
  renderAppearanceSettings();
  on("notebook-close-btn", "click", closeNotebook);
  on("notebook-scrim", "click", closeNotebook);
  on("notebook-tabs", "click", (e) => {
    const tab = e.target.closest("[data-notebook-tab]");
    if (!tab) return;
    notebookTab = tab.dataset.notebookTab;
    renderNotebook();
    document.getElementById("notebook-page").scrollTop = 0;
  });
  on("pr-picker-close-btn", "click", closePRPicker);
  on("open-sound-settings-btn", "click", openSoundSettings);
  on("sound-settings-close-btn", "click", closeSoundSettings);
  on("open-checkin-settings-btn", "click", openCheckinSettings);
  on("checkin-settings-close-btn", "click", closeCheckinSettings);
  on("open-support-btn", "click", openSupportScreen);
  on("support-close-btn", "click", closeSupportScreen);
}

// Prototype-level edit: prompt + in-memory update, no backend to save to yet
// (2026-08-12, Chris: "an edit button ... if they want to change their
// email"). Real path would be a proper edit form + account API call.
// Downscaled in the browser before upload (2026-10-16). A phone photo is
// 3-5MB and 4000px wide; the avatar is displayed at 96px. Sending the
// original would cost a member on gym wifi half a minute to upload a file the
// app immediately throws 95% of away — and would trip the bucket's 2MB cap.
// 512px square is generous for a circle that renders at 96.
const AVATAR_MAX_PX = 512;

function downscaleImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      // Square, cropped from the centre: the frame it goes into is a circle,
      // so letterboxing a portrait photo would just add bars nobody asked for.
      const side = Math.min(img.width, img.height);
      const size = Math.min(side, AVATAR_MAX_PX);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Couldn't read that image.")),
                    "image/jpeg", 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That file isn't an image we can read.")); };
    img.src = url;
  });
}

async function uploadAvatar(file) {
  const note = document.getElementById("avatar-note");
  const say = (msg) => { note.hidden = false; note.textContent = msg; };

  if (!AUTH_MEMBER || typeof SB === "undefined" || !SB) {
    say("Sign in to change your picture.");
    return;
  }
  say("Uploading…");
  let blob;
  try {
    blob = await downscaleImage(file);
  } catch (e) {
    say(e.message);
    return;
  }

  // One file per member, overwritten. Without upsert every change would leave
  // the old one behind, and a member who changed their picture ten times would
  // be paying for ten files nothing points at.
  const path = `${AUTH_MEMBER.id}/avatar.jpg`;
  const up = await SB.storage.from("avatars")
    .upload(path, blob, { upsert: true, contentType: "image/jpeg" });
  if (up.error) { say("Couldn't upload: " + up.error.message); return; }

  // The cache-buster is the point of storing a URL rather than deriving one:
  // the path never changes, so without it every browser and CDN would keep
  // serving the picture it already had.
  const base = SB.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  const url = `${base}?v=${Date.now()}`;

  const { error } = await SB.from("members").update({ avatar_url: url }).eq("id", AUTH_MEMBER.id);
  if (error) { say("Uploaded, but couldn't save it: " + error.message); return; }

  AUTH_MEMBER.avatar_url = url;
  CURRENT_MEMBER.avatarUrl = url;
  applyAvatar();
  say("Picture updated");
  setTimeout(() => { note.hidden = true; }, 2000);
}

function applyAvatar() {
  const img = document.getElementById("profile-avatar");
  if (!img) return;
  img.src = CURRENT_MEMBER.avatarUrl || "assets/burn-club-logo.png";
  // No picture yet: the logo is a placeholder, not a portrait, so the hint
  // says what to do rather than sitting silently over it.
  const hint = document.getElementById("avatar-hint");
  if (hint) hint.textContent = CURRENT_MEMBER.avatarUrl ? "Change" : "Add photo";
}

// ---------------- Your own name and picture (2026-10-16) ----------------
// A member could change neither. The name came from whatever the account was
// created with — for a tester invited by email that is the bit before the @,
// so "jordan.tester" rather than Jordan.
//
// first_name and last_name are the two columns a member IS allowed to write:
// protect_member_columns blocks role, program_id, start_date, access, email,
// member_since, badge and data_epoch, and deliberately leaves these alone.
// A real dialog, not window.prompt (2026-10-16). prompt() THROWS here —
// "prompt() is not supported" — so the pencil looked clickable and did
// nothing at all. The email pencil beside it had the same fault and had
// therefore never worked in its life; it has been removed, since a member
// cannot change their own email anyway.
//
// The lesson is not about prompt: it is that a control whose only failure
// mode is silence will sit broken for weeks. This one reports.
// Resolves to the text, or to null when dismissed — the same contract
// window.prompt had, so call sites read the way they always did. The
// difference is that this one exists in every context.
let textPromptResolve = null;

function askText({ title, label, value = "", placeholder = "", multiline = false, allowEmpty = false }) {
  const overlay = document.getElementById("text-prompt-overlay");
  const input = document.getElementById(multiline ? "text-prompt-textarea" : "text-prompt-input");
  const other = document.getElementById(multiline ? "text-prompt-input" : "text-prompt-textarea");
  document.getElementById("text-prompt-title").textContent = title;
  document.getElementById("text-prompt-label").textContent = label || "";
  document.getElementById("text-prompt-error").hidden = true;
  other.hidden = true;
  input.hidden = false;
  input.value = value || "";
  input.placeholder = placeholder || "";
  overlay.dataset.allowEmpty = allowEmpty ? "1" : "";
  overlay.dataset.multiline = multiline ? "1" : "";
  showOverlay(overlay);
  input.focus();
  if (!multiline) input.select();

  // A previous dialog left unresolved would leak its caller; settle it as a
  // dismissal before taking over.
  if (textPromptResolve) textPromptResolve(null);
  return new Promise((resolve) => { textPromptResolve = resolve; });
}

function closeTextPrompt(value) {
  document.getElementById("text-prompt-overlay").classList.remove("visible");
  const done = textPromptResolve;
  textPromptResolve = null;
  if (done) done(value);
}

function submitTextPrompt() {
  const overlay = document.getElementById("text-prompt-overlay");
  const multiline = overlay.dataset.multiline === "1";
  const input = document.getElementById(multiline ? "text-prompt-textarea" : "text-prompt-input");
  const value = input.value;
  if (!value.trim() && !overlay.dataset.allowEmpty) {
    const err = document.getElementById("text-prompt-error");
    err.textContent = "Type something, or close this to cancel.";
    err.hidden = false;
    return;
  }
  closeTextPrompt(value);
}

async function openNameScreen() {
  const next = await askText({
    title: "Your name",
    label: "What should we call you?",
    value: CURRENT_MEMBER.name || "",
    placeholder: "e.g. Jordan Tester",
  });
  if (next === null) return;
  const res = await applyMemberName(next.trim());
  if (res && res.error) alert(res.error);
}

async function applyMemberName(trimmed) {

  // Split the way the rest of the app does: everything after the first space
  // is the surname, so a two-word surname survives.
  const parts = trimmed.split(/\s+/);
  const first = parts[0];
  const last = parts.slice(1).join(" ") || null;

  CURRENT_MEMBER.name = trimmed;
  document.getElementById("profile-name").textContent = trimmed;
  document.getElementById("home-greeting-name").textContent = first;

  if (!AUTH_MEMBER || typeof SB === "undefined" || !SB) return {};   // demo session
  const { error } = await SB.from("members")
    .update({ first_name: first, last_name: last }).eq("id", AUTH_MEMBER.id);
  // Returned rather than alerted: the dialog shows it in place, where the
  // person is already looking.
  if (error) return { error: "Couldn't save: " + error.message };
  AUTH_MEMBER.first_name = first;
  AUTH_MEMBER.last_name = last;
  return {};
}

// ---------------- Program mode (rolling vs. structured) ----------------
// Two demo member profiles (see MEMBER_PROFILES in data.js) so both program
// shapes can be previewed here: a "rolling" member sees today's Workouts tab
// unchanged; a "structured" member sees a Calendar tab instead, built from
// their own startDate projected onto SCHEDULE_TEMPLATES.

function applyMemberProgramMode() {
  const isStructured = CURRENT_MEMBER.scheduleType === "structured";

  document.getElementById("nav-workouts-btn").style.display = isStructured ? "none" : "";
  document.getElementById("nav-calendar-btn").style.display = isStructured ? "" : "none";

  // Cardio logging was unreachable for structured members (2026-08-19): the
  // block sits in the Workouts tab, which they don't have — while "Cardio
  // Sessions" was being counted on their Home. The block moves to Home for
  // them rather than being copied there, so there's still one of everything.
  // Moving a node keeps its listeners, so nothing needs rebinding.
  const cardio = document.getElementById("cardio-log-section");
  const slot = document.getElementById(isStructured ? "home-cardio-slot" : "workouts-cardio-slot");
  if (cardio && slot && cardio.parentElement !== slot.parentElement) slot.after(cardio);
  renderCardioLog();

  if (isStructured) renderCalendarTab();
}

function switchMemberProfile(id) {
  const profile = MEMBER_PROFILES.find((p) => p.id === id);
  if (!profile) return;
  CURRENT_MEMBER = profile;
  init();
  showTab("tab-home");
}

// If the admin app is open in another tab and publishes a new workout, pick it up
// live instead of requiring a manual reload — the "storage" event only fires in
// other tabs/windows on the same origin, which matches this bridge's same-browser scope.
window.addEventListener("storage", (e) => {
  if (e.key !== LIVE_CIRCUITS_KEY) return;
  let liveCircuits;
  try {
    liveCircuits = JSON.parse(e.newValue || "[]");
  } catch (err) {
    return;
  }
  liveCircuits.forEach((lc) => {
    const idx = CIRCUITS.findIndex((c) => c.id === lc.id);
    if (idx === -1) CIRCUITS.unshift(lc);
    else CIRCUITS[idx] = lc;
  });
  renderCircuitLists();
});

// Same bridge, for messages — a reply sent from admin or staff (same browser,
// different tab) shows up here without needing a reload.
window.addEventListener("storage", (e) => {
  if (e.key !== LIVE_MESSAGES_KEY) return;
  let liveMessages;
  try {
    liveMessages = JSON.parse(e.newValue || "[]");
  } catch (err) {
    return;
  }
  liveMessages.forEach((m) => {
    const idx = MESSAGES.findIndex((x) => x.id === m.id);
    if (idx === -1) MESSAGES.push(m);
    else MESSAGES[idx] = m;
  });
  updateUnreadBadges();
  if (document.getElementById("screen-messages").classList.contains("visible")) renderConversationList();
  if (document.getElementById("screen-thread").classList.contains("visible")) renderThreadMessages();
});

// Whole-day difference between two "YYYY-MM-DD" keys, built from local date
// parts (not `new Date(string)`, which parses as UTC — see dateKey's own note).
function daysBetween(startKey, endKey) {
  const a = dateKeyFrom(startKey), b = dateKeyFrom(endKey);
  // NaN is what a malformed string already returned, and it degrades to
  // "nothing scheduled today" rather than an app that will not open (T-15).
  if (!a || !b) { reportBadDate("daysBetween", a ? endKey : startKey); return NaN; }
  const [sy, sm, sd] = a.split("-").map(Number);
  const [ey, em, ed] = b.split("-").map(Number);
  const start = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  return Math.round((end - start) / 86400000);
}

function formatWeekdayDate(date) {
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// ---------------- Member-scheduled calendar items (2026-08-12) ----------------
// Cardio sessions the member plans onto their own calendar via "+ Add".
// Deliberately NOT written into COMPLETIONS: these are planned, not done,
// so they must not inflate stats, streaks, or challenge points. When the
// member actually finishes one, they log it through the existing Cardio
// Log on the Workouts tab, which is what feeds COMPLETIONS.
const SCHEDULED_ITEMS_STORAGE_PREFIX = "burnclub-scheduled-";
const SCHEDULE_ACTIVITY_TYPES = ["Run", "Walk", "Stairs"];
// The calendar picker's short labels map onto the canonical
// CARDIO_ACTIVITY_TYPES ids the Cardio Log uses, so a completed session
// gets the right units instead of silently falling back to Walk's "mi".
const SCHEDULED_TO_CARDIO_TYPE = { Run: "Run", Walk: "Walk", Stairs: "Stair Stepper" };
let schedSelectedActivity = SCHEDULE_ACTIVITY_TYPES[0];

function loadScheduledItems(memberId) {
  const stored = localStorage.getItem(SCHEDULED_ITEMS_STORAGE_PREFIX + memberId);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (e) {
    return [];
  }
}

function saveScheduledItems(memberId, list) {
  localStorage.setItem(SCHEDULED_ITEMS_STORAGE_PREFIX + memberId, JSON.stringify(list));
  queueSync("scheduledItems");
}

// The member's OWN items on a date — the cardio sessions they scheduled
// themselves. Explicitly cardio rather than "everything on this date",
// because the same store now also holds workout moves (2026-10-26), and those
// are not items to draw: the move is already expressed by the workout
// appearing on its new day. Rendered blindly they came out as a green card
// reading "undefined — Cardio · Tap to complete".
function scheduledItemsOnDate(dateStr) {
  return loadScheduledItems(CURRENT_MEMBER.id)
    .filter((i) => i.date === dateStr && i.type !== "moved-workout");
}

function addScheduledCardio(activity, dateStr) {
  const list = loadScheduledItems(CURRENT_MEMBER.id);
  list.push({ id: `sched-${Date.now()}`, type: "cardio", activity, date: dateStr });
  saveScheduledItems(CURRENT_MEMBER.id, list);
}

function removeScheduledItem(id) {
  const list = loadScheduledItems(CURRENT_MEMBER.id);
  const item = list.find((i) => i.id === id);
  // If it had already been marked complete, drop the completion it created
  // too — otherwise it would keep counting toward points and stats with no
  // card left on the calendar to explain where those points came from.
  if (item && item.completedId) {
    const idx = COMPLETIONS.findIndex((c) => c.id === item.completedId);
    if (idx !== -1) {
      COMPLETIONS.splice(idx, 1);
      // Named, or the merge in saveCompletions() reads it back off disk and
      // hands it straight back - this is the only place a completion is
      // removed locally.
      saveCompletions([item.completedId]);
      // And the server has to be told, or the next pull brings it back
      // (tester T-112). Recorded before the push rather than attempted here:
      // a member on gym wifi may well be offline, and a deletion that only
      // happens while online is not a deletion.
      if (COMPLETION_DELETES.indexOf(item.completedId) === -1) {
        COMPLETION_DELETES.push(item.completedId);
      }
      saveCompletionDeletes();
      queueSync("completions");
    }
  }
  saveScheduledItems(CURRENT_MEMBER.id, list.filter((i) => i.id !== id));
  renderCalendarTab();
  renderCardioLog();
  renderHomeWeekSnapshot();
}

function renderScheduledItems(dateStr) {
  return scheduledItemsOnDate(dateStr).map((item) => {
    const done = !!item.completedId;
    return `
      <div class="calendar-item-scheduled ${done ? "completed" : ""}">
        <button class="calendar-scheduled-main" data-complete-scheduled="${item.id}">
          <span class="calendar-scheduled-label">${item.activity}</span>
          <span class="calendar-scheduled-meta">${done ? `Cardio · ${item.completedMinutes} min logged` : "Cardio · Tap to complete"}</span>
        </button>
        ${done ? `<span class="calendar-scheduled-check">✓</span>` : ""}
        <button class="calendar-scheduled-remove" data-remove-scheduled="${item.id}" aria-label="Remove ${item.activity}">✕</button>
      </div>
    `;
  }).join("");
}

// ---------------- Completing a planned session (2026-08-12) ----------------
// Tapping a green calendar card logs it as a real cardio completion, which
// is what makes it count toward challenge points — challengePointsBreakdown
// simply counts COMPLETIONS with category "cardio-activity" inside the
// challenge's date range, so no challenge-specific wiring is needed here.
let completingScheduledId = null;

function openCompleteScheduledPopup(itemId) {
  const item = loadScheduledItems(CURRENT_MEMBER.id).find((i) => i.id === itemId);
  if (!item) return;
  completingScheduledId = itemId;

  const isFuture = daysBetween(dateKey(new Date()), item.date) > 0;
  document.getElementById("complete-sched-title").textContent = `Complete ${item.activity}`;
  document.getElementById("complete-sched-date").textContent = formatWeekdayDate(parseDateKey(item.date));
  document.getElementById("complete-sched-minutes").value = 30;
  document.getElementById("complete-sched-saved").style.display = "none";

  // A session planned for a future day can't be finished yet — say so
  // rather than letting the button quietly create a future-dated
  // completion that would skew this week's stats.
  const saveBtn = document.getElementById("complete-sched-save-btn");
  const note = document.getElementById("complete-sched-future-note");
  saveBtn.style.display = isFuture ? "none" : "";
  document.getElementById("complete-sched-minutes-field").style.display = isFuture ? "none" : "";
  note.style.display = isFuture ? "block" : "none";
  note.textContent = `You can log this on ${formatWeekdayDate(parseDateKey(item.date))}.`;

  showOverlay("complete-sched-overlay");
}

function closeCompleteScheduledPopup() {
  document.getElementById("complete-sched-overlay").classList.remove("visible");
  completingScheduledId = null;
}

function confirmCompleteScheduled() {
  const list = loadScheduledItems(CURRENT_MEMBER.id);
  const item = list.find((i) => i.id === completingScheduledId);
  if (!item || item.completedId) return;

  const minutes = parseInt(document.getElementById("complete-sched-minutes").value, 10) || 0;
  const entry = logCardioActivity({
    activityType: SCHEDULED_TO_CARDIO_TYPE[item.activity] || item.activity,
    distanceValue: 0,
    minutes,
    source: "manual",
    date: item.date,
  });

  item.completedId = entry.id;
  item.completedMinutes = minutes;
  saveScheduledItems(CURRENT_MEMBER.id, list);

  renderCalendarTab();
  renderCardioLog();
  renderHomeWeekSnapshot();

  const challenge = currentChallenge();
  const note = document.getElementById("complete-sched-saved");
  note.textContent = challenge
    ? `✓ Logged — you're at ${challengePointsForMember(challenge)} points`
    : "✓ Logged";
  note.style.display = "block";
}

function openCalendarAddPopup(presetDate) {
  schedSelectedActivity = SCHEDULE_ACTIVITY_TYPES[0];
  renderCalendarAddActivityPicker();
  const dateInput = document.getElementById("calendar-add-date");
  dateInput.value = presetDate || dateKey(new Date());
  dateInput.min = dateKey(new Date());
  // Opened from a specific day, the date is already answered — showing the
  // field would invite changing it and make the + on that row a lie. The
  // heading says which day instead, so nothing is hidden, only settled.
  const dateField = dateInput.closest(".field");
  if (dateField) dateField.hidden = !!presetDate;
  document.querySelector("#calendar-add-overlay .cardio-log-title").textContent =
    presetDate ? `Add to ${formatWeekdayDate(parseDateKey(presetDate))}` : "Add to Calendar";
  document.getElementById("calendar-add-saved").style.display = "none";
  showOverlay("calendar-add-overlay");
}

function closeCalendarAddPopup() {
  document.getElementById("calendar-add-overlay").classList.remove("visible");
}

function renderCalendarAddActivityPicker() {
  document.querySelectorAll("#calendar-add-activity-picker .pill-filter").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.schedActivity === schedSelectedActivity);
  });
}

function saveScheduledCardio() {
  const dateStr = document.getElementById("calendar-add-date").value;
  if (!dateStr) return;
  addScheduledCardio(schedSelectedActivity, dateStr);
  renderCalendarTab();

  // The calendar only renders the next 7 days, so something scheduled
  // further out saves correctly but won't be visible yet — say so rather
  // than letting it look like the save failed.
  const note = document.getElementById("calendar-add-saved");
  const withinView = daysBetween(dateKey(new Date()), dateStr) < 7;
  note.textContent = withinView
    ? `✓ ${schedSelectedActivity} added for ${formatWeekdayDate(parseDateKey(dateStr))}`
    : `✓ ${schedSelectedActivity} added for ${formatWeekdayDate(parseDateKey(dateStr))} — shows up here closer to the date`;
  note.style.display = "block";
}

// ---------------- Coach-scheduled cardio and reminders (2026-10-10) ----------------
// Admin has been able to put `cardio` and `note` items on a programme day
// since the calendar grid landed (2026-10-08), and the member app dropped
// every one of them: each read filtered `type === "workout"`, and the Calendar
// took `template.find(...)` — the FIRST item for a day — so a reminder sharing
// a day with a workout vanished, and a day holding only a cardio item rendered
// the words "Workout unavailable" at the member. Authored, invisible, and on
// its own day actively broken.
//
// A day can hold several items, so everything below works from a list.
function scheduleItemsForProgramDay(template, programDay) {
  return template.filter((it) => it.day === programDay);
}

// ---------------- Moving a workout to another day (2026-10-26) ----------------
//
// Chris, from the first tester feedback of the trial: a member who misses a day
// should not have to skip it, and "some people can't do Mondays, so they move
// their Monday workout to Sunday each week."
//
// A move is stored as the member's own scheduled item with kind
// "moved-workout", carrying the programme DAY it belongs to and the date it
// now happens on. Reusing that store means no new table, no SQL to run, and it
// syncs across a member's devices on the plumbing that already exists.
//
// Keyed on the programme day rather than the original date, because the day is
// what the schedule template is written in — a date is derived from the
// member's start date and would go stale if that were ever corrected.
//
// Rules Chris set:
//   - The destination simply DOUBLES UP. Nothing is displaced or swapped;
//     a day already holds several items, and shuffling the rest of the week
//     is a surprise nobody asked for.
//   - Never onto a past day. Moving a MISSED workout forward is the whole
//     point, but backdating one you did not do is logging, not scheduling.
//   - This week or next only, so a session cannot be pushed into December and
//     forgotten.
// The date a programme day falls on for THIS member, from their own start
// date. There is a local closure of the same name inside the Home snapshot;
// this is the shared one, so the calendar and the move picker agree.
function dateForProgramDay(day) {
  const d = parseDateKey(CURRENT_MEMBER.startDate);
  d.setDate(d.getDate() + (day - 1));
  return d;
}

function workoutMoves() {
  return loadScheduledItems(CURRENT_MEMBER.id).filter((i) => i.type === "moved-workout");
}

function moveForProgramDay(day) {
  return workoutMoves().find((m) => m.day === day) || null;
}

function workoutsMovedOnto(dateStr) {
  return workoutMoves().filter((m) => m.date === dateStr);
}

// What is actually on a day, once the member's moves are taken into account.
//
// A workout moved AWAY leaves its day; one moved ONTO this date joins it. Only
// workouts move — a coach's cardio or reminder stays where it was put, because
// it is the coach's instruction about that day.
//
// This lives in one place because it did not used to: the Calendar knew both
// halves and Home knew neither, so a member who swapped Monday and Tuesday was
// shown one session by the Calendar and a different one by Home — on the day
// they moved it off, Home still offered it, and on the day they moved it to,
// Home said nothing was scheduled (tester T-75). Home is the screen members
// actually open. Anything that answers "what is on this day" calls this.
function scheduledItemsOnDay(template, programDay, dayKey) {
  const movedAway = moveForProgramDay(programDay);
  const items = scheduleItemsForProgramDay(template, programDay)
    .filter((it) => !(it.type === "workout" && movedAway));
  const movedIn = workoutsMovedOnto(dayKey).flatMap((m) =>
    scheduleItemsForProgramDay(template, m.day)
      .filter((it) => it.type === "workout")
      // The programme day it belongs to is kept, not rewritten to the day it
      // landed on: it is what the completion map is keyed by, and what tells
      // the Calendar where the workout came from.
      .map((it) => ({ ...it, movedFromDay: m.day }))
  );
  items.push(...movedIn);
  return { items, movedAway };
}

// The days the Calendar can actually draw: the member's own week, plus the
// preview week when there is one, from today onward — and always the
// workout's own day, so a move can be undone.
//
// This used to be its own arithmetic — today through the Sunday of next week,
// Monday-based — which is the same mistake the Next button made before
// calendarMaxWeek() existed: two copies of "how far ahead can you go", free
// to disagree. They did. A member on the last week of a programme was offered
// seven days past the end of it, and the Calendar will not show a week past
// the programme's last, so the workout landed on a day no screen renders.
// Nothing could then bring it back, because the only move handle is on the
// day the workout is sitting on (tester T-72).
//
// It was wrong in the other direction too: Monday-based weeks only line up
// with the Calendar for a member who started on a Monday. Everyone else was
// offered days out of a week their Calendar cannot show. And a member whose
// programme has not started yet was offered the days before it begins.
//
// The end is the programme's LAST DAY, not the end of its last week. The
// Calendar does draw a final part-week in full, so a day past the end would
// render — but Home hides its Today card once the programme is over, so that
// day is only half a place to put a session. Every programme Burn Club has
// today is a whole number of weeks, which makes the two the same; the clamp
// is there for the first one that is not.
function moveTargetDates(day, pos) {
  pos = pos || memberProgramPosition();
  const out = [];
  // Its own day is on offer even when it is behind us: putting a workout back
  // where the programme had it is how a move is undone, and an undo you are
  // not offered is a move you cannot take back.
  if (day != null) out.push(dateKey(dateForProgramDay(Number(day))));
  if (pos) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firstDay = (pos.week - 1) * 7 + 1;
    const lastDay = Math.min(calendarMaxWeek(pos) * 7, pos.totalDays);
    for (let d = firstDay; d <= lastDay; d++) {
      const date = dateForProgramDay(d);
      if (date < today) continue;
      const key = dateKey(date);
      if (out.indexOf(key) === -1) out.push(key);
    }
  }
  // YYYY-MM-DD sorts chronologically, and the list is read as a week.
  return out.sort();
}

// Whether there is anywhere to move this workout TO. A handle that opens a
// list holding only the day the workout is already on is the dead-pencil bug
// again: it looks like it does something, and it does not.
function hasMoveTarget(day, pos) {
  const current = moveForProgramDay(Number(day));
  const on = current ? current.date : dateKey(dateForProgramDay(Number(day)));
  return moveTargetDates(day, pos).some((d) => d !== on);
}

let movingWorkoutDay = null;

function openMoveWorkoutPopup(day) {
  movingWorkoutDay = Number(day);
  const template = SCHEDULE_TEMPLATES[CURRENT_MEMBER.programId] || [];
  const slot = scheduleItemsForProgramDay(template, movingWorkoutDay).find((it) => it.type === "workout");
  const options = slot ? workoutsForSlot(slot.workoutId) : [];
  const title = options.length ? options[0].title : "this workout";
  const current = moveForProgramDay(movingWorkoutDay);
  const original = dateKey(dateForProgramDay(movingWorkoutDay));
  const on = current ? current.date : original;

  document.getElementById("move-workout-sub").textContent =
    `${title} — currently on ${formatWeekdayDate(parseDateKey(on))}. Pick a new day.`;

  document.getElementById("move-workout-days").innerHTML = moveTargetDates(movingWorkoutDay).map((d) => {
    const isNow = d === on;
    const isHome = d === original;
    return `
      <button class="move-day-btn ${isNow ? "is-current" : ""}" data-move-to="${d}" ${isNow ? "disabled" : ""}>
        <span>${esc(formatWeekdayDate(parseDateKey(d)))}</span>
        ${isNow ? `<span class="move-day-tag">Currently here</span>`
                : isHome ? `<span class="move-day-tag">Back to its own day</span>` : ""}
      </button>`;
  }).join("");

  document.getElementById("move-workout-days").querySelectorAll("[data-move-to]").forEach((btn) => {
    btn.addEventListener("click", () => {
      moveWorkoutToDate(movingWorkoutDay, btn.dataset.moveTo);
      closeMoveWorkoutPopup();
      renderCalendarTab();
    });
  });
  showOverlay("move-workout-overlay");
}

function closeMoveWorkoutPopup() {
  document.getElementById("move-workout-overlay").classList.remove("visible");
  movingWorkoutDay = null;
}

function moveWorkoutToDate(day, dateStr) {
  const list = loadScheduledItems(CURRENT_MEMBER.id).filter(
    (i) => !(i.type === "moved-workout" && i.day === day)
  );
  // Choosing the day it was always on is how a member puts it back, so that
  // case removes the override rather than storing a move to nowhere.
  const original = dateKey(dateForProgramDay(day));
  if (dateStr !== original) {
    list.push({ id: `moved-${day}-${Date.now()}`, type: "moved-workout", day, date: dateStr });
  }
  saveScheduledItems(CURRENT_MEMBER.id, list);
}

// Done-ness for a coach's cardio item is "is there cardio logged on that day".
// There is no per-item record to tick: the item belongs to the programme
// template, which is the coach's, not the member's — unlike a session the
// member scheduled themselves, which lives in their own store and carries its
// own completedId.
//
// So nothing is matched and nothing is tagged. A member who goes out for a run
// and logs it the ordinary way, from the Cardio tab, clears that day's
// assigned cardio without ever touching the card — which is the generous
// reading, and Chris's call (2026-10-10: "i like it"). Note what it does NOT
// check: not the activity, not the duration. Six minutes of stairs clears
// "20 min easy run".
//
// Minutes are SUMMED across the day rather than read off one entry. Taking the
// first logged showed "6 min logged" on a day the member later ran for 25,
// which reads as a worse day than they had.
function cardioLoggedOnDate(dateStr) {
  const entries = COMPLETIONS.filter((c) => c.category === "cardio-activity" && c.date === dateStr);
  return {
    done: entries.length > 0,
    minutes: entries.reduce((sum, c) => sum + (Number(c.minutes) || 0), 0),
    count: entries.length,
  };
}

function calendarCoachCardioHtml(item, date) {
  const dateStr = dateKey(date);
  const logged = cardioLoggedOnDate(dateStr);
  // A future day cannot be logged yet — the same rule the member's own
  // planned sessions follow, so a tap doesn't create a future-dated
  // completion that would skew this week's numbers.
  const isFuture = daysBetween(dateKey(new Date()), dateStr) > 0;
  const label = item.text && item.text.trim() ? item.text.trim() : "Cardio";
  return `
    <button class="calendar-item-btn calendar-item-cardio has-corner-tag ${logged.done ? "done" : ""}"
            ${isFuture ? "disabled" : `data-coach-cardio="${esc(dateStr)}"`}>
      <span class="calendar-item-label">${esc(label)}</span>
      <span class="calendar-item-meta">${logged.done
        ? `Cardio · ${logged.minutes} min logged${logged.count > 1 ? ` across ${logged.count} sessions` : ""}`
        : isFuture ? "Cardio · from your coach" : "Cardio · tap to log it"}</span>
      ${logged.done ? `<span class="calendar-item-check">✓</span>`
                    : `<span class="calendar-variant-tag">Cardio</span>`}
    </button>
  `;
}

// A reminder is the one item with nothing to open and nothing to log — it is
// a line of instruction for that day, so it is drawn as one rather than as a
// button that does nothing when tapped.
function calendarReminderHtml(item) {
  const label = item.text && item.text.trim() ? item.text.trim() : "Reminder";
  return `<span class="calendar-item-reminder">${esc(label)}</span>`;
}

// The heading, and the coach's note for whichever week is on screen.
//
// The week NUMBER is derived from the start date rather than taken from
// `pos.week`, because the preview button moves `weekStart` without moving the
// member — pos.week is always the week they are actually in.
function renderCalendarWeekHeader(pos, weekStart) {
  const m = CURRENT_MEMBER;
  const dayOffset = daysBetween(m.startDate, dateKey(weekStart));
  const weekNumber = Math.floor(dayOffset / 7) + 1;
  const isCurrent = weekNumber === pos.week;

  const title = document.getElementById("calendar-week-title");
  if (title) title.textContent = isCurrent ? `Week ${weekNumber}` : `Week ${weekNumber} — a look ahead`;

  // Back only exists when there is somewhere to go back to, and Next stops at
  // calendarMaxWeek() — one week ahead, or the end of the programme, whichever
  // comes first — rather than running off into empty days.
  const back = document.getElementById("calendar-week-back");
  const next = document.getElementById("calendar-week-next");
  if (back) back.hidden = isCurrent;
  if (next) {
    next.hidden = weekNumber >= calendarMaxWeek(pos);
    next.textContent = `Week ${weekNumber + 1} ›`;
  }

  const note = document.getElementById("calendar-week-note");
  const noteText = document.getElementById("calendar-week-note-text");
  if (!note || !noteText) return;
  const text = (typeof WEEK_NOTES !== "undefined" && WEEK_NOTES[`${m.programId}-week-${weekNumber}`]) || "";
  note.hidden = !text;
  // On the inner <p>, not the wrapper: the wrapper now holds the coach badge
  // too, and textContent on it would delete the badge the first time a note
  // was written.
  noteText.textContent = text;
}

// Which week the Calendar is showing. null means "the one the member is in",
// which is what it resets to every time the tab is opened — a preview is a
// look ahead, not a new place to be.
let calendarWeekStart = null;

function renderCalendarDayRow(date, member, template, isPast, lastDay, position) {
  const today = new Date();
  const isToday = dateKey(date) === dateKey(today);
  // A structured member with no start date is a data error, not a state to
  // render: it used to reach daysBetween() as undefined and throw inside
  // init(), so their Home never drew at all (2026-08-23). Degrade to showing
  // nothing instead. (This note used to point at upcomingScheduledItems,
  // which was removed 2026-10-16 when Home stopped looking ahead.)
  if (!member.startDate) {
    return `<div class="calendar-day-row${isToday ? " today" : ""}">
      <span class="calendar-day-label">${formatShortDate(dateKey(date))}</span>
      <span class="calendar-item-label calendar-item-muted">No program start date set</span>
    </div>`;
  }
  const programDay = daysBetween(member.startDate, dateKey(date)) + 1;
  const dayKey = dateKey(date);

  // Moves are applied in one shared place so this screen and Home cannot
  // disagree about what day a workout is on (2026-10-26, tester T-75).
  const { items, movedAway } = scheduledItemsOnDay(template, programDay, dayKey);

  let bodyHtml;
  if (!items.length) {
    // Three different nothings, and they were two (2026-10-16). A day INSIDE
    // the programme with no entry at all used to read "Program complete" —
    // mid-week, often with a Rest Day the day after it. A member seeing that
    // would reasonably think their programme had ended.
    //
    // A gap says so plainly rather than borrowing the rest-day wording,
    // because an explicit rest is a coach's instruction and a gap is an
    // omission — and saying which lets Chris spot his own while building.
    // "Moved to Friday" beats "Nothing scheduled" — the member put it there
    // and should be able to see where it went without hunting the week.
    const label = movedAway ? `Moved to ${formatWeekdayDate(parseDateKey(movedAway.date))}`
                : programDay < 1 ? "Not started yet"
                : programDay > lastDay ? "Program complete"
                : "Nothing scheduled";
    // The day it came FROM keeps a handle while the workout is away, so the
    // session is always findable from its own place in the week — and so a
    // move made before the range above was fixed can still be pulled back
    // (tester T-72).
    bodyHtml = movedAway && hasMoveTarget(programDay, position)
      ? `<div class="calendar-item-wrap is-label">
          <span class="calendar-item-label calendar-item-muted">${label}</span>
          <button class="calendar-item-move" data-move-workout="${programDay}" aria-label="Move this workout to another day" title="Move to another day">\u21c4</button>
        </div>`
      : `<span class="calendar-item-label calendar-item-muted">${label}</span>`;
  } else {
    // Every item on the day, in the order the coach left them — a workout and
    // a reminder on one day are two things to show, not a choice between them.
    // Rest only speaks for a day nothing else is on: admin strips the rest
    // item when anything is added, so a leftover alongside real content is a
    // contradiction, and "Rest Day" is the half that would be wrong.
    const real = items.filter((it) => it.type !== "rest");
    bodyHtml = (real.length ? real : items).map((item) => {
      if (item.type === "rest") {
        return `<span class="calendar-item-label calendar-item-muted">Rest Day</span>`;
      }
      if (item.type === "cardio") return calendarCoachCardioHtml(item, date);
      if (item.type === "note") return calendarReminderHtml(item);

      const options = workoutsForSlot(item.workoutId);
      if (!options.length) {
        return `<span class="calendar-item-label calendar-item-muted">Workout unavailable</span>`;
      }
      // The day is done once either variant is completed, so the tick lands
      // on the one they actually did and the other simply stops being
      // offered — no half-finished day for a combo member.
      //
      // Asked of the schedule rather than of this date (tester T-70): a
      // session done a day late, or on the day it was moved to, ticks the day
      // it belongs to. `item.day` is the programme day this card came from,
      // which is the key the assignment is made on.
      const completion = (position && position.doneByDay && item.day != null)
        ? (position.doneByDay.get(item.day) || null)
        : completionForSlotOnDate(item.workoutId, dateKey(date));
      const showVariantLabels = options.length > 1;
      return options
        .filter((c) => !completion || completion.workoutId === c.id)
        .map((circuit) => {
          const isDone = !!completion;
          return `
        <div class="calendar-item-wrap">
          <button class="calendar-item-btn ${isDone ? "done" : ""}${
            isDone || showVariantLabels ? " has-corner-tag" : ""}" data-open-circuit="${circuit.id}">
            <span class="calendar-item-label">${circuit.title}</span>
            <span class="calendar-item-meta">${circuit.meta}</span>
            ${item.movedFromDay ? `<span class="calendar-moved-tag">Moved from ${esc(formatWeekdayDate(dateForProgramDay(item.movedFromDay)))}</span>` : ""}
            ${showVariantLabels && !isDone ? `<span class="calendar-variant-tag">${variantLabel(circuit.variant)}</span>` : ""}
            ${isDone ? `<span class="calendar-item-check">✓ Done</span>` : ""}
          </button>
          ${isDone || !hasMoveTarget(item.movedFromDay || programDay, position) ? "" : `<button class="calendar-item-move" data-move-workout="${item.movedFromDay || programDay}" aria-label="Move ${esc(circuit.title)} to another day" title="Move to another day">\u21c4</button>`}
        </div>
      `;
        })
        .join("");
    }).join("");
  }

  return `
    <div class="calendar-day-row ${isToday ? "today" : ""}${isPast ? " is-past" : ""}">
      <div class="calendar-day-date">
        <span>${formatWeekdayDate(date)}</span>
        ${isToday ? `<span class="calendar-today-tag">Today</span>` : ""}
        <!-- One + per day instead of one for the whole week (2026-10-16,
             Chris). The day you tapped IS the date, so the popup stops asking
             for one — which was the only question in it a member could get
             wrong. Not offered on a day already behind them: scheduling a
             session for last Tuesday is not a thing anyone means to do. -->
        ${isPast ? "" : `<button class="calendar-day-add" data-add-on="${esc(dateKey(date))}" aria-label="Add to ${esc(formatWeekdayDate(date))}" title="Add to this day">+</button>`}
      </div>
      <!-- One items container with a gap, instead of a chain of adjacent-
           sibling margins (2026-10-26). The old spacing was five rules of the
           form "calendar-item-btn + calendar-item-scheduled" — no backticks
           in here, they close the template literal this HTML lives in — and
           adding the
           move handle put each workout inside a wrapper — so the coach's
           cardio no longer FOLLOWED a .calendar-item-btn and lost its gap.
           A container that spaces its children cannot be broken by changing
           what one of them is wrapped in. -->
      <div class="calendar-day-items">
        ${bodyHtml}
        ${renderScheduledItems(dateKey(date))}
      </div>
    </div>
  `;
}

// Whether "The rest of this week" is open. Module-level so it survives the
// re-renders that follow completing, moving or scheduling a workout - a
// member who opened the list does not want it shut again by their own tap.
let calendarRestExpanded = false;

function applyCalendarRestState() {
  const label = document.getElementById("calendar-rest-label");
  const list = document.getElementById("calendar-day-list");
  if (!list) return;
  // No label means no way to expand, so the list must not be hidden.
  const open = !label || label.hidden || calendarRestExpanded;
  list.style.display = open ? "" : "none";
  if (label) label.setAttribute("aria-expanded", String(!label.hidden && calendarRestExpanded));
}

function renderCalendarTab() {
  const member = CURRENT_MEMBER;
  // Only structured members have a startDate to project a schedule from.
  // The tab is hidden for everyone else so this never fires in normal use,
  // but without the guard a rolling member reaching it would crash on an
  // undefined date rather than just showing nothing (2026-08-13).
  if (member.scheduleType !== "structured" || !member.startDate) return;
  const template = SCHEDULE_TEMPLATES[member.programId] || [];

  // Pinned to the PROGRAMME week, not the next seven days (2026-10-14, Chris).
  // It used to run today → today+6, which meant that from Tuesday onward it
  // straddled two programme weeks: the heading said one thing and half the
  // rows belonged to the next. Home's week strip has always followed the
  // programme week for exactly that reason, so the two screens disagreed about
  // what "this week" meant.
  //
  // Days already past stay in the list rather than being dropped — a member
  // who missed Tuesday can still open it on Thursday (Chris: "keep past days
  // tappable"). They are only receded, which says "behind you", not "locked".
  const pos = memberProgramPosition();
  if (!pos) return;
  const weekStart = calendarWeekStart || pos.weekStartDate;
  const todayKey = dateKey(new Date());

  // Today comes out of the list and goes above everything (2026-10-19). The
  // rest of the week keeps its order below, past days included and still
  // tappable — a member who missed Tuesday can open it on Thursday.
  //
  // A previewed week has no today in it, and neither does a programme that
  // has not started or has finished. In those cases the pinned block is
  // simply absent and the list is the whole week, which is what it always
  // was — no special-casing beyond `todayHtml` staying empty.
  const rows = [];
  let todayHtml = "";
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    const key = dateKey(date);
    const html = renderCalendarDayRow(date, member, template, key < todayKey, pos.totalDays, pos);
    if (key === todayKey) todayHtml = html;
    else rows.push(html);
  }

  renderCalendarWeekHeader(pos, weekStart);
  const todayEl = document.getElementById("calendar-today");
  todayEl.innerHTML = todayHtml;
  todayEl.hidden = !todayHtml;
  // The label only earns its line when there is a pinned day above to be the
  // rest OF. On a previewed week the list is simply the week.
  const restLabel = document.getElementById("calendar-rest-label");
  if (restLabel) restLabel.hidden = !todayHtml;
  const dayList = document.getElementById("calendar-day-list");
  dayList.innerHTML = rows.join("");
  // Collapsed by default (2026-11-28, Chris) - today is the thing a member
  // opens this tab for, and six more day cards under it is a lot of screen to
  // scroll past to reach anything else.
  //
  // The visibility is driven by whether the LABEL is showing, not by the flag
  // alone. With no pinned today there is no button, so an honoured flag would
  // leave a previewed week collapsed behind a control that is not on screen -
  // the list would simply be missing with no way to get it back.
  applyCalendarRestState();
  // Both containers, not just the list. Today's row moved out of
  // #calendar-day-list, so a selector scoped to that id alone would leave the
  // one day a member actually taps with no handlers on it — the whole point
  // of the change, silently dead.
  // Bound by SEARCHING INSIDE each container, not with a selector string built
  // from both (2026-10-26). The old version did this:
  //
  //     const scopes = "#calendar-day-list, #calendar-today";
  //     document.querySelectorAll(`${scopes} [data-open-circuit]`)
  //
  // which expands to "#calendar-day-list, #calendar-today [data-open-circuit]".
  // A comma separates a selector LIST, so the attribute only qualifies the
  // last entry — the first selector was a bare `#calendar-day-list`, matching
  // the CONTAINER.
  //
  // Two consequences, and a tester hit both. Every render attached four more
  // listeners to that container, each firing with `undefined` because the
  // container carries none of those attributes — so tapping anywhere in the
  // day list opened the cardio log with no date, and the listeners piled up
  // one set per render. Meanwhile the workout buttons INSIDE the list never
  // got a listener at all, so tapping a workout did nothing.
  //
  // Scoping per container cannot express that mistake.
  const calendarHosts = ["calendar-day-list", "calendar-today"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const bindInCalendar = (selector, handler) => {
    calendarHosts.forEach((host) => {
      host.querySelectorAll(selector).forEach((el) => {
        el.addEventListener("click", () => handler(el));
      });
    });
  };

  bindInCalendar("[data-open-circuit]", (el) => openCircuit(el.dataset.openCircuit));
  bindInCalendar("[data-remove-scheduled]", (el) => removeScheduledItem(el.dataset.removeScheduled));
  bindInCalendar("[data-complete-scheduled]", (el) => openCompleteScheduledPopup(el.dataset.completeScheduled));
  bindInCalendar("[data-coach-cardio]", (el) => openCardioLogModal(el.dataset.coachCardio));
  bindInCalendar("[data-move-workout]", (el) => openMoveWorkoutPopup(el.dataset.moveWorkout));
}

// ---------------- Entering the app ----------------
// One way in for a real member, so the profile is loaded and the tour and
// check-in prompts fire in the same order however they arrived — a fresh
// sign-in, an invite link, or a session restored from last time.
// What to say to a member who is in, but looking at a copy the server has not
// caught up with yet (tester T-50).
//
// The question it answers is "does this phone have your history on it", and
// `deviceHasHydrated()` is exactly that question: has a full pull for this
// member ever finished here. Pulled out so it can be driven both ways — the
// wrong half of it was unreachable for weeks, which is the kind of thing a
// grep over a 10,000-line file does not catch.
function weakSignalMessage(deviceHasHistory) {
  return deviceHasHistory
    ? "Weak signal, so this is what's saved on your phone. It'll catch up when the connection does."
    : "Weak signal, so your history hasn't loaded yet. Reopen the app when the connection is better.";
}

async function enterAsAuthedMember() {
  // A member can exist without a program: invites go out before anyone is
  // assigned, so this is an ordinary state, not an error. Saying so beats
  // rendering a program-shaped app built from whichever demo profile happened
  // to be first in data.js — which is what happened on the first three real
  // accounts, and looked correct purely because that profile is rolling.
  if (AUTH_MEMBER && !AUTH_MEMBER.program_id) {
    logAuthEvent("blocked_no_program");
    showUnassignedScreen("no-program");
    return;
  }
  // Assigned to a program, but we have no copy of it — the lookup failed and
  // this device had nothing saved. applyAuthMemberToProfile() would quietly
  // take scheduleType from whichever demo profile is first in data.js, which
  // is the same mistake as above wearing a disguise: the member gets a
  // plausible, wrong app rather than being told (2026-11-19, tester T-13).
  if (AUTH_MEMBER && AUTH_MEMBER.program_id && !AUTH_PROGRAM) {
    logAuthEvent("blocked_program_unavailable");
    showUnassignedScreen("program-unavailable");
    return;
  }
  applyAuthMemberToProfile();
  // A real member is entering, so this device is not a demo phone (T-106).
  // Skipped when a demo was asked for, because then it IS one and wiping the
  // data somebody is about to show would be the rude reading of the same rule.
  if (!demoEntriesRequested()) {
    try { forgetDemoProfileData(); } catch (e) {}
  }
  // Before init(), deliberately: every loadX() reads localStorage
  // synchronously, so the server's copy has to be in place first. A fresh
  // browser's empty localStorage is not an opinion about the member's history.
  let onLocalCopy = false;
  const hadData = typeof deviceHasHydrated === "function" && deviceHasHydrated();
  if (typeof hydrateMemberData === "function") {
    const h = await hydrateForEntry();
    if (!h.ok && h.reason !== "not signed in") {
      console.warn("[sync] hydrate incomplete:", h.reason || "", h.report);
    }
    onLocalCopy = h.reason === "slow" || h.reason === "entered from saved profile";
  }
  // A structured program is a day-by-day sequence projected from each member's
  // own start date. Without one there is no way to say which day they are on,
  // so the account is half set up rather than ready — and showing a calendar
  // built from a default would be wrong in a way nobody would notice.
  if (CURRENT_MEMBER.scheduleType === "structured" && !CURRENT_MEMBER.startDate) {
    logAuthEvent("blocked_no_start_date");
    showUnassignedScreen("no-start-date");
    return;
  }
  init();
  showTab("tab-home");
  // Here, and nowhere earlier: this is the first line that only runs when a
  // member is genuinely looking at their own home screen. Everything above it
  // can still turn back. A blank last_seen in admin therefore means exactly
  // one thing — this member has never reached the app — which is the fact
  // nobody had during the first trial.
  touchLastSeen();
  logAuthEvent("entered", onLocalCopy ? "on local copy" : null);
  // Said once, quietly: they are in and nothing is wrong with their account,
  // but what they see may be a little behind and they should know why.
  if (onLocalCopy && navigator.onLine !== false && typeof showToast === "function") {
    // `hadData` alone, not `hadData || OFFLINE_ENTRY` (tester T-50).
    //
    // The question this message answers is "does this phone have your history
    // on it", and `deviceHasHydrated()` is exactly that question: has a full
    // pull for this member ever finished here. OFFLINE_ENTRY answers a
    // different one — "did we come in on the saved profile" — and a saved
    // PROFILE is a name and a programme, not a history.
    //
    // Because entering on the cache is one of the two ways `onLocalCopy`
    // becomes true, OR-ing it in meant the first wording always won on that
    // path, and the second — written for exactly this case — could never be
    // reached from it. A device whose first open loaded the profile but timed
    // out before hydrating lands here with nothing to show and was told
    // "this is what's saved on your phone", which is not true and sets them
    // looking for history that is not there.
    showToast(weakSignalMessage(hadData));
  }
  // Not awaited: the inbox badge is worth having as soon as it arrives, and
  // nothing on Home should wait on a message fetch to render.
  loadMessagesFromServer();
  // Likewise. Settings a coach changed are worth picking up, but the app has
  // a perfectly good copy on disk and must not sit on a blank screen waiting
  // for the network to confirm the wording.
  loadAppSettingsFromServer();
  onEnterApp();
}

// Pulling the member's data, without letting a bad connection hold the door
// shut (2026-11-17, tester T-1/T-2). Three cases:
//
//   - Entered from the saved profile, so no session was confirmed. Do not
//     pull at all; just make sure anything unsynced gets its retry.
//   - This device has completed a pull before. Wait ENTRY_WAIT_MS, then open
//     on the local copy. The pull is abandoned, not left running: see
//     abandonHydrate() in sync.js for why a late one must never write.
//   - A device that has never held this member's data. There is nothing much
//     to open without it, so it gets FIRST_LOAD_WAIT_MS and the login button
//     says what is happening. Past that it lets them in anyway, as hydrate has
//     always done when its pulls fail: the "has pulled" flag stays unset, so
//     the next open tries the whole thing again. (Measured 2026-11-17: without
//     this limit supabase-js retries each stalled read four times, and the
//     wait ran past two minutes.)
async function hydrateForEntry() {
  if (OFFLINE_ENTRY) {
    if (typeof resumeDirtySync === "function") resumeDirtySync();
    return { ok: false, reason: "entered from saved profile" };
  }
  const wait = (typeof deviceHasHydrated === "function" && deviceHasHydrated())
    ? ENTRY_WAIT_MS : FIRST_LOAD_WAIT_MS;
  const h = await within(hydrateMemberData(), wait, null);

  // Published workouts. FIRED, NOT AWAITED, and deliberately outside the
  // `within` timeout above: content is not the member's data, so a slow or
  // dead content read must never hold up letting them in. If it fails they
  // keep the workouts they already had - the bundled data.js is still the
  // floor underneath all of this.
  //
  // Its result is written to the cache and applied by data.js on the NEXT
  // open, which is also what guarantees nothing swaps under a member who is
  // part way through a workout.
  if (typeof pullPublishedWorkouts === "function") {
    pullPublishedWorkouts().catch((e) => console.warn("[content] pull threw:", e));
  }

  if (h) return h;
  abandonHydrate();
  if (typeof resumeDirtySync === "function") resumeDirtySync();
  return { ok: false, reason: "slow" };
}

// Deliberately a dead end rather than a degraded app. There is nothing a
// member can usefully do here, and letting them wander a half-populated app
// invites "why is my program empty" questions that have nothing to do with
// the program.
function showUnassignedScreen(reason) {
  const name = AUTH_MEMBER.first_name || "there";
  const host = document.getElementById("screen-login");
  document.getElementById("login-form").hidden = true;
  document.getElementById("forgot-btn").hidden = true;
  document.getElementById("set-password-form").hidden = true;
  const demo = document.getElementById("login-demo");
  if (demo) demo.hidden = true;

  let box = document.getElementById("unassigned-note");
  if (!box) {
    box = document.createElement("div");
    box.id = "unassigned-note";
    box.className = "login-unassigned";
    host.querySelector(".login-wrap").appendChild(box);
  }
  const body = reason === "no-start-date"
    ? `Your program is set, but it doesn't have a start date yet — that's what
       decides which week you begin on. Your coach can set it; nothing else for
       you to do.`
    : reason === "program-unavailable"
    ? `We couldn't load your program just now, and this device doesn't have a
       copy saved yet. You're signed in and nothing is wrong with your account.
       Close the app and open it again when you have a better connection — if
       it keeps saying this, tell your coach.`
    : `Your coach hasn't put you on a program yet. As soon as they do, your
       workouts show up here — nothing else for you to do.`;
  box.innerHTML = `
    <h2>You're signed in, ${esc(name)}</h2>
    <p>${body}</p>
    ${reason === "program-unavailable"
      ? `<button class="btn-primary" id="unassigned-retry">Try again</button>` : ""}
    <button class="btn-ghost" id="unassigned-signout">Sign out</button>`;
  box.hidden = false;
  on("unassigned-signout", "click", async () => {
    await signOut();
    window.location.reload();
  });
  // Reloading IS the fix when the program simply could not be fetched, and it
  // is what the text tells them to do, so it should not need the app closing.
  // Looked up rather than on()'d: it is absent by design for the other two
  // reasons, and a wiring warning for that would be crying wolf.
  const retry = document.getElementById("unassigned-retry");
  if (retry) retry.addEventListener("click", () => window.location.reload());
  // The apology above renders FIRST and is replaced only if there is something
  // to choose from. If the query fails, or nothing is offered yet, the member
  // keeps the honest message rather than a question with no answers - the
  // failure mode of a chooser that loads after its screen is an empty chooser,
  // which is worse than what it replaced.
  if (reason === "no-program") offerProgrammeChoice(box, name);
  showScreen("screen-login");
}

// THE INVITEE PICKS THEIR OWN PROGRAMME (Chris, 2026-12-28).
//
// Staff used to pick, and a plain invite that picked nothing left a real person
// signed in to an empty app, told to wait for a coach who was not coming. The
// same moment now asks a question instead: someone who chooses the training
// they want is likelier to stay than someone dropped onto a guess.
//
// Only programmes flagged offered_at_signup appear, which is what lets this
// ship before the trial weeks exist - nothing here changes when they are
// written, they simply start being returned.
async function offerProgrammeChoice(box, name) {
  if (typeof SB === "undefined" || !SB || !AUTH_MEMBER) return;
  let rows = [];
  try {
    const r = await SB.from("programs")
      .select("id,name,description,schedule_type")
      .eq("offered_at_signup", true)
      .order("name")
      .limit(20);
    if (r.error) { console.warn("[chooser] programs:", r.error.message); return; }
    rows = r.data || [];
  } catch (e) {
    console.warn("[chooser] programs threw:", e && e.message);
    return;
  }
  if (!rows.length) return;

  box.innerHTML = `
    <h2>Welcome, ${esc(name)}</h2>
    <p>Pick where you'd like to start. Your coach can move you later, so this
       isn't a decision you're stuck with.</p>
    <div class="program-choice-list">
      ${rows.map((p) => `
        <button class="program-choice" data-program="${esc(p.id)}" data-schedule="${esc(p.schedule_type || "")}">
          <span class="program-choice-name">${esc(p.name)}</span>
          ${p.description ? `<span class="program-choice-desc">${esc(p.description)}</span>` : ""}
        </button>`).join("")}
    </div>
    <p class="program-choice-error" id="program-choice-error" hidden></p>
    <button class="btn-ghost" id="unassigned-signout">Sign out</button>`;

  // Re-wired: the innerHTML above replaced the button the caller had bound.
  on("unassigned-signout", "click", async () => {
    await signOut();
    window.location.reload();
  });

  const err = document.getElementById("program-choice-error");
  const buttons = Array.from(box.querySelectorAll(".program-choice"));
  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      // EVERY button goes dead on the first tap, not just the one pressed. Two
      // choices racing would be two updates over the single field that decides
      // the member's entire app, and the loser would win silently.
      buttons.forEach((b) => { b.disabled = true; });
      btn.classList.add("is-choosing");
      if (err) err.hidden = true;
      try {
        // A STRUCTURED PROGRAMME NEEDS A START DATE IN THE SAME BREATH.
        //
        // app.js:12554 blocks a structured member with no start_date on its own
        // screen - it is what decides which week they begin on. Setting only
        // the programme would move the member from one blocked screen to the
        // next, which is the same dead end wearing a different message, and a
        // one-week trial is structured by definition.
        //
        // Today, because they are starting today. Rolling programmes are left
        // alone: start_date is structured-only (schema), and writing it there
        // would be inventing data for a field that programme never reads.
        const patch = { program_id: btn.dataset.program };
        if (btn.dataset.schedule === "structured") patch.start_date = dateKey(new Date());
        const { error } = await SB.from("members")
          .update(patch)
          .eq("id", AUTH_MEMBER.id);
        if (error) throw new Error(error.message);
        // Reload rather than entering directly: the whole app is built from the
        // programme at start-up - schedule type, circuits, the home feed - and
        // re-running that from the top is the one path already proven to
        // produce a correct app.
        window.location.reload();
        return;
      } catch (e) {
        buttons.forEach((b) => { b.disabled = false; });
        btn.classList.remove("is-choosing");
        if (err) {
          err.textContent = "That didn't save \u2014 " + (e && e.message ? e.message : "please try again.");
          err.hidden = false;
        }
      }
    });
  });
}

// Maps the members row onto the profile shape the app already reads, rather
// than changing 5,000 lines to a new one. The app keeps working from
// CURRENT_MEMBER exactly as before; only where it comes from has changed.
function applyAuthMemberToProfile() {
  if (!AUTH_MEMBER) return;
  const program = AUTH_PROGRAM;
  CURRENT_MEMBER = {
    ...CURRENT_MEMBER,
    id: AUTH_MEMBER.id,
    name: [AUTH_MEMBER.first_name, AUTH_MEMBER.last_name].filter(Boolean).join(" ") || AUTH_MEMBER.email,
    email: AUTH_MEMBER.email,
    programId: AUTH_MEMBER.program_id || CURRENT_MEMBER.programId,
    scheduleType: program ? program.schedule_type : CURRENT_MEMBER.scheduleType,
    memberSince: AUTH_MEMBER.member_since || CURRENT_MEMBER.memberSince,
    badge: AUTH_MEMBER.badge || "",
    // null, not undefined: the spread above would otherwise leave a real
    // member wearing the demo profile's picture, which renders perfectly and
    // is somebody else's face.
    avatarUrl: AUTH_MEMBER.avatar_url || null,
    // Both of these were missing and both fall through the spread above to the
    // demo profile if they are not set explicitly. start_date is the worse of
    // the two: memberProgramDay() counts from it, so an unmapped one put a
    // real member on the demo member's week — which renders perfectly and is
    // wrong. null rather than undefined so the guard below can see it.
    startDate: AUTH_MEMBER.start_date || null,
    access: AUTH_MEMBER.access || "both",
    // Lives in member_private, which members cannot read by design, so there
    // is nothing to map it from — zero rather than the demo member's value,
    // which would otherwise credit a real member with someone else's manual
    // points adjustment.
    pointAdjustment: 0,
    // The program's display name, shown on Profile, the calendar label and the
    // group chat title. null would render the word "null" in three places.
    program: program ? program.name : CURRENT_MEMBER.program,
  };
}

// Decides what the member sees before anything renders: the set-password form
// if they came from an emailed link, the app if they already have a session,
// otherwise sign-in. Runs before init() so a signed-in member never sees the
// login screen flash past.
// The two demo entries run the app on data.js's seed and never touch Supabase,
// which is what makes them useful for a walkthrough and unacceptable once real
// members exist: a tester who taps one is looking at someone else's fake
// workouts and logging into nothing (2026-10-12, before the tester trial).
//
// Hidden rather than deleted, because they are still how this app gets driven
// for a demo or a quick check without burning a real account — and deleting
// them would mean rebuilding them the first time Chris wants to show someone.
// `?demo=1` brings them back; nothing else does, so a member who is simply
// handed the app never sees them.
function demoEntriesRequested() {
  try {
    return new URLSearchParams(location.search).get("demo") === "1";
  } catch (e) {
    return false;
  }
}

function applyDemoEntryVisibility() {
  const demo = document.getElementById("login-demo");
  if (!demo) return;
  // Asked for, or not at all (2026-11-21, tester T-55).
  //
  // These used to appear whenever there was no Supabase client, on the
  // reasoning that a copy with no config is otherwise a login form that
  // cannot do anything. But the config is not optional — the URL and the
  // publishable key are constants in supabase-client.js — so in practice
  // "no client" meant "the library did not load", and a real member whose
  // sign-in had just broken was shown "Continue as Guest" and "Preview as
  // Fit & Functional member". Tapping one puts them in a fake app full of
  // invented people, which looks a great deal like their account having been
  // wiped. `?demo=1` still works, which is how every demo in this project is
  // actually opened.
  demo.hidden = !demoEntriesRequested();
}

// The sign-in library did not load. Rare now that it is served from this repo
// and sits in the service worker's SHELL, but a first-ever open with no
// connection still has nothing cached, and a file can 404 after a bad deploy.
//
// Before this, that was the one way into the app where NOTHING was said and
// nothing was recorded: routeOnLoad() returned at its first line, the member
// saw an ordinary login form, and admin showed them as never having tried
// (tester T-55). logAuthEvent() can speak now — since T-53 it posts
// anonymously and does not touch the client — so this is recordable.
function showSignInUnavailable() {
  const err = document.getElementById("login-error");
  if (err) {
    err.textContent = "Burn Club couldn't finish loading the part that signs you in. "
      + "You're not locked out and nothing on this phone is lost — close the app "
      + "and open it again, on wifi or mobile data. If it keeps happening, tell your coach.";
    err.hidden = false;
  }
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  logAuthEvent("library_missing", "supabase-js did not load; the device reports "
    + (offline ? "no connection" : "a connection"));
}

const ENTRY_WAIT_MS = 6000;
const FIRST_LOAD_WAIT_MS = 30000;

// A dead invite, magic or reset link (2026-11-18, tester T-3). Checked BEFORE
// arrivedFromEmailLink(), because a link that failed carries an error where the
// token would have been and so matches neither of that function's tests.
function showEmailLinkError(info) {
  const err = document.getElementById("login-error");
  const spent = /expired|invalid|otp/i.test(info.code + " " + info.description);
  // The account already exists at this point — Chris creates it before the
  // invite goes out — so "Forgot your password?" really does send them a
  // working link. That makes it the one thing on this screen they can act on,
  // which is why it is named rather than just left sitting there.
  const msg = spent
    ? "That link has expired or was already opened. Some email apps and company "
      + "security scanners open links automatically, which uses them up. Tap "
      + "“Forgot your password?” below to send yourself a fresh one, or "
      + "ask your coach for a new invite."
    : "That link didn’t work" + (info.description ? ": " + info.description : "")
      + ". Tap “Forgot your password?” below to send yourself a fresh one, "
      + "or ask your coach for a new invite.";
  if (err) {
    err.textContent = msg;
    err.hidden = false;
  }
  // The login form and "Forgot your password?" are what they need, so leave
  // them where they are and make sure the set-a-password form is not covering
  // them — a half-finished link can leave that showing.
  const setPw = document.getElementById("set-password-form");
  if (setPw) setPw.hidden = true;
  const form = document.getElementById("login-form");
  if (form) form.hidden = false;
  const forgot = document.getElementById("forgot-btn");
  if (forgot) forgot.hidden = false;
  // Drop the error out of the address so a reload is an ordinary login screen
  // rather than this message again, and so it is not carried into a bookmark.
  try {
    window.history.replaceState(null, "", window.location.pathname + window.location.search.replace(/[?&]error[^&]*/g, "").replace(/^&/, "?"));
  } catch (e) { /* replaceState is not available everywhere; the message still shows */ }
}

async function routeOnLoad() {
  applyDemoEntryVisibility();
  // Not "demo mode": the only way to get here is the sign-in library failing
  // to load, and the member deserves to be told so rather than shown a login
  // form that cannot work (tester T-55).
  if (!supabaseReady()) { showSignInUnavailable(); return false; }
  const linkError = emailLinkError();
  if (linkError) {
    showEmailLinkError(linkError);
    // Logged so the next trial can tell "never opened the invite" apart from
    // "opened it and the app turned them away", which the last one could not.
    logAuthEvent("email_link_dead", linkError.code
      + (linkError.description ? " — " + linkError.description : ""));
    return true;                               // stay on the login screen
  }
  if (arrivedFromEmailLink()) {
    document.getElementById("login-form").hidden = true;
    document.getElementById("forgot-btn").hidden = true;
    document.getElementById("login-demo").hidden = true;
    document.getElementById("set-password-form").hidden = false;
    return true;
  }
  // Each step on the way in waits this long and no longer when the phone
  // already holds what is needed to open (2026-11-17, tester T-1). Before, a
  // returning member on a connection that was "online" but not getting through
  // watched the logo for 34 seconds and was then handed an empty login form —
  // or, if requests stalled rather than failed, watched the logo forever.
  let session = null;
  let sessionSlow = false;
  try {
    const r = await within(currentSession().then((s) => ({ s })), ENTRY_WAIT_MS, { slow: true });
    session = r.s || null;
    sessionSlow = !!r.slow;
  } catch (e) {
    session = null;                 // reading the session can itself need the network
  }

  // A session object that cannot say who it belongs to is not a session
  // (2026-11-20, tester T-52). getSession() hands back whatever is in storage
  // when it carries an access token and an unexpired expires_at — it does not
  // require a user on it. So a token damaged into that shape sailed past a
  // bare `!session` check, and three lines down `session.user.id` threw into
  // DOMContentLoaded's catch, which warns to a console no phone has and then
  // shows the login screen. Blank form, nothing written on it, no auth_events
  // row: the exact failure T-14 was written to end, reached by the one route
  // T-14's branch could not see.
  //
  // storedSessionState() already calls this shape damaged. Treating it as "no
  // session" is what puts it in front of the branch that knows what to say.
  if (!session || !session.user || !session.user.id) {
    // No session usually means "not signed in", and the login screen is right.
    // It can also mean the token refresh couldn't reach the server — in which
    // case this member IS signed in, on a phone that holds their whole
    // program, and showing them a login form they cannot complete is the one
    // answer that helps nobody.
    //
    // This used to be tested with navigator.onLine === false, which on a phone
    // means airplane mode and almost nothing else. The stored session is the
    // better witness: it is still there exactly when the member is signed in
    // and the server simply could not be asked.
    const stored = storedSessionState();
    const uid = stored.uid;
    const cached = usableCachedProfile(uid ? loadCachedAuthMember(uid)
      : (navigator.onLine === false ? loadCachedAuthMember() : null));
    if (!cached) {
      // Signed in, unreachable, and nothing saved to open: the login form is
      // all there is to show, but it must not be a silent one.
      const err = document.getElementById("login-error");
      if (uid) {
        if (err) {
          // "You're still signed in" belongs here too (tester T-49). This is
          // the same member in the same state as the message in
          // supabase-client.js, on the same login form, and what frightens
          // them is not knowing whether their account is still there.
          err.textContent = "Couldn't reach the server to open your account. "
            + "You're still signed in and nothing on this phone is lost — "
            + "check your connection, then close and reopen the app.";
          err.hidden = false;
        }
        logAuthEvent("return_unreachable_no_cache", sessionSlow ? "session check slow" : "no session returned");
      } else if (stored.state === "damaged") {
        // The saved sign-in is unreadable, so we cannot say who this phone
        // belongs to — but the key is there, which means it was signed in
        // (2026-11-20, tester T-14). This was the one way into the login
        // screen that wrote nothing on it and logged nothing at all, which
        // is exactly what the first trial's unexplained failures looked
        // like.
        //
        // No cache entry here, deliberately. Offline, the branch above
        // already opens on the saved copy and that is the gym case covered.
        // Online, signing in is both possible and the actual repair: it
        // overwrites the damaged key, so the member is fixed for good rather
        // than entering an app whose sync can never authenticate.
        if (err) {
          err.textContent = "The saved sign-in on this device was damaged, so we couldn't "
            + "open your account automatically. Sign in once and it'll be fixed.";
          err.hidden = false;
        }
        logAuthEvent("return_session_damaged",
          stored.why + "; cache " + (loadCachedAuthMember() ? "present" : "absent"));
      }
      return false;
    }
    AUTH_MEMBER = cached.member;
    AUTH_PROGRAM = cached.program || null;
    OFFLINE_ENTRY = true;
    return await enterFromSession(
      navigator.onLine === false ? "offline_cache"
        : (sessionSlow ? "cache_session_slow" : "cache_server_unreachable"));
  }

  // Same limit on the profile lookup, when there is a saved profile to fall
  // back on. Without one there is nothing to open, so it gets the full wait.
  // usableCachedProfile, not loadCachedAuthMember: a copy with no program is
  // not something to open on, and treating it as one cost this path twice over
  // — it took the short wait AND then dead-ended on what it found
  // (2026-11-20, tester T-37).
  const savedProfile = usableCachedProfile(loadCachedAuthMember(session.user.id));
  let res = savedProfile
    ? await within(loadAuthMember(session.user), ENTRY_WAIT_MS, null)
    : await loadAuthMember(session.user);
  if (!res) {
    // The lookup is STILL RUNNING — within() stops waiting, it does not
    // cancel. Abandoning it here is the whole point of the guard added for
    // T-38, and it was not wired to the one timeout it was written for
    // (2026-11-20, tester T-47). Without this the late answer reaches its
    // commit point minutes later and writes over the cache we are about to
    // open on: if its program lookup came back empty, that cache becomes
    // program-less, T-37's rule then refuses it, and the NEXT open with no
    // signal says the device has nothing saved. The open that does the damage
    // looks perfectly successful.
    //
    // sync.js has called abandonHydrate() at exactly this point since phase 4.
    // Same situation, same answer.
    abandonAuthLoad();
    AUTH_MEMBER = savedProfile.member;
    AUTH_PROGRAM = savedProfile.program || null;
    OFFLINE_ENTRY = true;
    return await enterFromSession("cache_profile_slow");
  }
  if (res.abandoned) {
    // Signed out while this was in flight. Nothing to show and nothing to
    // enter: whatever triggered the sign-out owns the screen now (T-38).
    return false;
  }
  if (res.error) {
    // That comment was right and the line under it was wrong (2026-11-19,
    // tester T-13). isOfflineError(null) throws the error away and asks
    // navigator.onLine instead — which on a phone means airplane mode and
    // almost nothing else — so a server hiccup, a timeout, or a captive wifi
    // portal signed the member out of an app their phone could have opened
    // perfectly well, and handed them a login form carrying wording written
    // for a failed save.
    //
    // A saved profile means there IS a good app to open. The slow path three
    // lines up already does this; only the error path didn't.
    if (entryDecision(res, !!savedProfile) === "enter-from-cache") {
      AUTH_MEMBER = savedProfile.member;
      AUTH_PROGRAM = savedProfile.program || null;
      OFFLINE_ENTRY = true;
      logAuthEvent("entered_on_cache_after_error", res.error);
      return await enterFromSession("cache_profile_error");
    }
    const err = document.getElementById("login-error");
    if (err) {
      err.textContent = res.error;
      err.hidden = false;
    }
    logAuthEvent("entry_failed", (res.kind || "?") + " — " + res.error);
    // Only the server saying this account or session is no good signs anyone
    // out. A hiccup must not: signing out strands them, because they cannot
    // sign back in until the server is reachable again.
    // keepLocalData: this sign-out is the server rejecting the session, not
    // the member choosing to leave the device. T-13's reasoning applies —
    // signing someone out on a bad day already strands them, and clearing
    // their phone as well would make a recoverable situation worse.
    // reason: this is the server throwing them out, not the member leaving,
    // and the log has to say so or they vanish from the panel that would have
    // shown them (tester T-46).
    if (entryDecision(res, !!savedProfile) === "sign-out") {
      await signOut({
        keepLocalData: true,
        reason: "the server refused this session — " + (res.error || res.kind || "no reason given"),
      });
    }
    return false;
  }
  return await enterFromSession("returning");
}

// Entering on a session this browser already had — the day-two path, and the
// one the first trial actually broke on.
//
// This used to be a bare `await enterAsAuthedMember()`. A throw here did not
// reach the member at all: DOMContentLoaded caught it, logged to a console
// nobody can open on a phone, and called init(), which leaves a signed-in
// member sitting on a login form with no explanation. They then type a
// password that is perfectly correct and get bounced, because the same throw
// is waiting on the other path too.
//
// So this is the twin of enterAfterAuth(), for the half of the problem that
// happens before anyone touches a button (2026-11-03).
async function enterFromSession(how) {
  try {
    logAuthEvent("session_restored", how);
    await enterAsAuthedMember();
    return true;
  } catch (e) {
    console.error("[auth] session restored but could not enter:", e);
    const detail = (e && (e.message || e.name)) ? String(e.message || e.name) : "unknown error";
    logAuthEvent("return_entry_threw", how + ": " + throwDetail(e));
    const err = document.getElementById("login-error");
    if (err) {
      err.textContent = "You're signed in, but the app couldn't finish loading "
        + "your account. Send your coach this message: " + detail;
      err.hidden = false;
    }
    // false, so the caller shows the login screen rather than a blank one.
    // Signing them out would be wrong: the session is fine, and anything they
    // logged on this device has not synced yet.
    return false;
  }
}

// The session ended while they were using the app — expired, revoked, or
// cleared out from under the page. Nothing reacted to this before, so the app
// stayed on screen looking ordinary while every save was being refused.
//
// Deliberately does NOT sign out or clear anything. Whatever is on this device
// is still the member's and still unsynced; the only thing missing is a live
// token, and the only thing needed is for them to sign in again.
function onSessionLost() {
  const err = document.getElementById("login-error");
  if (err) {
    err.textContent = "You were signed out. Nothing you've logged is lost — "
      + "sign in again and it'll upload.";
    err.hidden = false;
  }
  const form = document.getElementById("login-form");
  if (form) form.hidden = false;
  showScreen("screen-login");
}

// The boot screen comes down once there is something real to show, whichever
// way routing went — signed in, signed out, or failed. A cover that can outlive
// the thing it covers is worse than no cover at all, so this runs in a finally.
function endBoot() {
  const el = document.getElementById("boot-screen");
  if (el) el.classList.add("is-done");
}

document.addEventListener("DOMContentLoaded", async () => {
  // SIGN-IN IS WIRED FIRST, before routing and before any other control
  // (2026-10-27). It used to be last, so anything that threw on the way —
  // a missing element in wireStaticControls, a failed route — left a member
  // looking at a working-looking login form whose button did nothing at all.
  // That is the worst failure this app has: it looks like the member's
  // password is wrong, and there is nothing they can do about it.
  //
  // Everything below is allowed to fail now. Signing in is not.
  wireAuthControls();

  let routed = false;
  try {
    routed = await routeOnLoad();
    if (!routed) init();
  } catch (e) {
    // Never leave a member staring at a logo because something threw on the
    // way in. Fall back to the login screen, which at least they can act on.
    console.warn("[boot] routing failed:", e);
    init();
  } finally {
    endBoot();
  }
  // Guarded as a whole as well as per-binding: a throw here must never reach
  // the sign-in form, which is already wired above.
  try {
    wireStaticControls();
  } catch (e) {
    console.warn("[boot] wiring failed:", e);
  }

  // Guarded like wireStaticControls above (2026-11-18, tester T-4). Every
  // binding inside now goes through on(), so a missing element can no longer
  // throw — this catches anything else, because a throw here used to silence
  // every control wired after it with no sign to the member at all.
  try {
    wireRemainingControls();
  } catch (e) {
    console.warn("[boot] remaining wiring failed:", e);
  }
});

function wireAuthControls() {
  on("login-form", "submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("login-submit");
    const err = document.getElementById("login-error");
    err.hidden = true;
    // Disabled while the request is in flight: a member on gym wifi will
    // otherwise tap Log In three times and fire three sign-ins.
    btn.disabled = true;
    btn.textContent = "Signing in…";
    // Belt and braces, the same as the Having trouble? button below
    // (2026-11-20, tester T-51). signIn() now catches its own throws, so this
    // should never fire — but between these two lines and the ones that undo
    // them there must be nothing that can escape. A throw here left the button
    // reading "Signing in…", disabled, permanently, after a CORRECT password:
    // no message, no auth_events row, and reloading did it again. That is the
    // October failure word for word, and the button a member taps when
    // everything else has failed them is the last place to leave an unguarded
    // await.
    let res;
    try {
      res = await signIn(
        document.getElementById("login-email").value,
        document.getElementById("login-password").value
      );
    } catch (e) {
      logAuthEvent("signin_handler_threw", throwDetail(e));
      res = { error: "Something went wrong signing you in. Try again, and tell your coach if it keeps happening." };
    }
    if (!res || res.error) {
      btn.disabled = false;
      btn.textContent = "Log In";
      err.textContent = (res && res.error) || "Something went wrong signing you in. Try again.";
      err.hidden = false;
      return;
    }
    // The button used to go back to "Log In" HERE, with the account still
    // loading behind it. On a slow connection that is a login form that has
    // quietly reset itself after a correct password — exactly what a wrong
    // one looks like, and what Hannah described on 2026-10-28. The fix that
    // day covered loading that threw; this covers loading that is merely slow.
    // It also stays disabled, so a second tap cannot start a second sign-in on
    // top of the first (2026-11-17, tester T-2).
    btn.textContent = "Loading your account…";
    try {
      await enterAfterAuth(err);
    } finally {
      btn.disabled = false;
      btn.textContent = "Log In";
    }
  });

  // Wired in here with sign-in, not in wireStaticControls, deliberately: this
  // is the button a member reaches for when the app is already misbehaving, so
  // it has to survive whatever took the rest of the wiring down.
  const trouble = document.getElementById("trouble-btn");
  if (trouble) {
    trouble.addEventListener("click", async () => {
      const out = document.getElementById("login-diagnostics");
      if (!out) return;
      trouble.disabled = true;
      trouble.textContent = "Checking…";
      let text;
      try {
        // Belt and braces (2026-11-20, tester T-11). Every step inside
        // authDiagnostics() is now time-boxed, so this should never fire — but
        // this is the button a member reaches for when the app is ALREADY
        // misbehaving, and it has to come back even if something in there
        // breaks in a way nobody predicted. It used to sit on "Checking…"
        // forever, on a stalled connection, which is the exact situation it
        // exists for.
        const r = await within(authDiagnostics().then((t) => ({ t })), DIAG_TOTAL_MS, null);
        text = r ? r.t
          : "The check itself didn't finish within " + (DIAG_TOTAL_MS / 1000)
            + " seconds. That almost always means this device cannot reach the "
            + "internet at all.\n\n"
            + "App version: " + appVersion() + "\n"
            // Strict === false, matching the convention everywhere else:
            // anything that is not an explicit false counts as online.
            // Labelled as the browser's flag because nothing probed the
            // server on this path — the check timed out before it could.
            + "Online (browser flag): " + (navigator.onLine === false ? "no" : "yes") + "\n"
            + "Browser: " + (navigator.userAgent || "").slice(0, 200);
      } catch (e) {
        text = "Couldn't run the check: " + (e.message || e);
      }
      out.textContent = text;
      out.hidden = false;
      const copy = document.getElementById("diagnostics-copy");
      if (copy) { copy.hidden = false; copy.textContent = "Copy this"; }
      trouble.disabled = false;
      trouble.textContent = "Having trouble?";
      // The verdict, not the panel: enough to tell whether the device could
      // reach us, without copying a session email into a log row.
      logAuthEvent("diagnostics_opened",
        /Server reachable: yes/.test(text) ? "server reachable"
          : /no answer|NO ANSWER|didn't finish/.test(text) ? "no answer from server"
          : "server unreachable");
    });
  }

  // Copying beats screenshotting: the panel is deliberately long, and the
  // first trial's diagnosis consisted of screenshots that cut off the useful
  // half (tester T-11).
  const copyBtn = document.getElementById("diagnostics-copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const out = document.getElementById("login-diagnostics");
      if (!out) return;
      try {
        await navigator.clipboard.writeText(out.textContent);
        copyBtn.textContent = "Copied";
      } catch (e) {
        // No clipboard permission, or not a secure context. Select it instead,
        // so a long-press copy works — which is what they were doing anyway.
        try {
          const range = document.createRange();
          range.selectNodeContents(out);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          copyBtn.textContent = "Selected — long-press to copy";
        } catch (e2) {
          copyBtn.textContent = "Couldn't copy — screenshot it";
        }
      }
      setTimeout(() => { copyBtn.textContent = "Copy this"; }, 4000);
    });
  }

  on("forgot-btn", "click", async () => {
    const btn = document.getElementById("forgot-btn");
    const emailEl = document.getElementById("login-email");
    const email = emailEl ? emailEl.value.trim() : "";
    const err = document.getElementById("login-error");
    // The same element carries both outcomes, so it has to stop being red
    // when the news is good — being told a link is on its way in error type
    // reads as a failure (tester T-12).
    const show = (msg, ok) => {
      if (!err) return;
      err.textContent = msg;
      err.classList.toggle("login-error--ok", !!ok);
      err.hidden = false;
    };
    if (!email) {
      show("Type your email above first, then tap this.", false);
      return;
    }
    // Disabled while it works. The old button gave no sign anything was
    // happening, so an impatient member tapped it repeatedly — and four taps
    // is the quickest way to the rate limit that then locks them out for a
    // minute, on the one screen where they are already stuck (tester T-12).
    if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
    let res;
    try {
      res = await sendPasswordReset(email);
    } catch (e) {
      res = { error: "Couldn't send the reset email. Try again, or ask your coach for a new invite." };
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Forgot your password?"; }
    }
    show(res.error
      || "If that address is a Burn Club account, a reset link is on its way. "
        + "Check your junk folder if it hasn't arrived in a few minutes.",
      !res.error);
  });

  on("set-password-form", "submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("set-password-submit");
    const err = document.getElementById("set-password-error");
    const value = document.getElementById("new-password").value;
    err.hidden = true;
    if (value.length < 8) {
      err.textContent = "Use at least 8 characters.";
      err.hidden = false;
      return;
    }
    btn.disabled = true;
    btn.textContent = "Saving…";
    const res = await setPassword(value);
    if (res.error) {
      btn.disabled = false;
      btn.textContent = "Save and continue";
      err.textContent = res.error;
      err.hidden = false;
      return;
    }
    // The button used to be re-enabled and relabelled HERE, before the account
    // had loaded. This form is every invitee's first screen AND always a new
    // device, so the first pull can take up to 30 seconds — during which the
    // form sat there looking untouched and tappable. A second tap sent the
    // same password again, and Supabase refuses a password identical to the
    // current one, so they were shown an error for a password that had in fact
    // been saved. Same fix as the Log In button got for T-2 (tester T-17).
    btn.textContent = "Loading your account…";
    try {
      await enterAfterAuth(err);
    } finally {
      btn.disabled = false;
      btn.textContent = "Save and continue";
    }
  });
}

// The password was right and the member still did not get in. Until now that
// was a silent dead end: enterAsAuthedMember() was awaited unguarded, after the
// button had already been put back to "Log In", so a throw anywhere on the way
// to Home left a member looking at an untouched login form with no error on it
// — indistinguishable, from where they stand, from a wrong password.
//
// A tester spent two days on this (Hannah, 2026-10-28): "it changes to the
// words signing in, however it doesn't leave the original sign in page and the
// button switches back to just log in within about a second." There was nothing
// she could tell us because the app told her nothing.
//
// So: say that sign-in worked, say what broke, and keep it short enough to read
// back over email. The detail is for us; the first sentence is for them.
// Where it threw, not just what it said. The first trial logged six of these
// and four carried no detail at all, so nobody could tell which renderer had
// died — the hunt for T-15 stalled there. `detail` stays first and short,
// because the member reads it back over email; the frames are appended for us.
function throwDetail(e) {
  const head = (e && (e.message || e.name)) ? String(e.message || e.name) : "unknown error";
  let frames = "";
  try {
    frames = String((e && e.stack) || "")
      .split("\n").slice(1, 4)
      .map((l) => l.trim().replace(/^at /, "").replace(/\(?https?:\/\/[^)]*\//g, ""))
      .filter(Boolean).join(" < ");
  } catch (e2) { frames = ""; }
  return frames ? head + " | " + frames : head;
}

async function enterAfterAuth(err) {
  try {
    await enterAsAuthedMember();
  } catch (e) {
    console.error("[auth] signed in but could not enter:", e);
    const detail = (e && (e.message || e.name)) ? String(e.message || e.name) : "unknown error";
    // The failure that cost the first trial three days. It is now on screen
    // for the member AND in a table Chris can read without asking anyone.
    logAuthEvent("entry_threw", throwDetail(e));
    err.textContent = "You're signed in, but the app couldn't finish loading your "
      + "account. Send your coach this message: " + detail;
    err.hidden = false;
  }
}

// Everything that is not signing in. Separated so a fault in here cannot take
// the sign-in form down with it (2026-10-27).
function wireRemainingControls() {
  on("guest-btn", "click", () => {
    showTab("tab-home");
    onEnterApp();
  });

  on("guest-ff-btn", "click", () => {
    switchMemberProfile("jordan-p");
    onEnterApp();
  });

  document.querySelectorAll("[data-tab-target]").forEach((btn) => {
    btn.addEventListener("click", () => showTab(btn.dataset.tabTarget));
  });

  document.querySelectorAll(".range-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      progressRange = btn.dataset.range;
      renderProgressTab();
    });
  });

  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => showTab(btn.dataset.back));
  });

  document.querySelectorAll("[data-action='open-messages']").forEach((btn) => {
    btn.addEventListener("click", openMessagesInbox);
  });
  document.querySelectorAll("[data-action='open-notebook']").forEach((btn) => {
    btn.addEventListener("click", () => openNotebook("today"));
  });
  on("thread-back-btn", "click", openMessagesInbox);
  // Delegated, because the bubbles are re-rendered on every poll and a handler
  // bound to one would be thrown away with it (2026-12-19, T-125).
  const threadList = document.getElementById("thread-messages");
  if (threadList) {
    const retryFromEvent = (e) => {
      const hit = e.target.closest("[data-retry-id]");
      if (!hit) return;
      retryUnsentMessage(hit.getAttribute("data-retry-id"));
    };
    threadList.addEventListener("click", retryFromEvent);
    threadList.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); retryFromEvent(e); }
    });
  }
  on("thread-composer", "submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("thread-input");
    sendThreadMessage(input.value);
    input.value = "";
  });

  on("start-circuit-btn", "click", () => {
    const c = CIRCUITS.find((x) => x.id === openCircuitId);
    if (c) Player.start(c);
  });

  on("player-exit-btn", "click", () => Player.exit());
  on("player-start-btn", "click", () => {
    // iOS keeps an AudioContext suspended until a user gesture. Starting a
    // workout is that gesture, and it is the last moment before any cue is
    // due — unlock it here or the first beep of the session never sounds.
    // It now has to happen before startGetReady() rather than before the
    // clock: the countdown's first tick is the earliest cue in the session.
    ensureAudio();
    Player.startGetReady();
  });
  on("transition-start-btn", "click", () => {
    if (Player.tapCameFromTheLastScreen()) return;
    Player.beginBlockFromTransition();
  });
  on("transition-exit-btn", "click", () => Player.exit());
  on("get-ready-skip-btn", "click", () => {
    if (Player.tapCameFromTheLastScreen()) return;
    // Straight to the clock. beginPhaseTimer() takes the card down itself via
    // stop(), so there is nothing to tidy up here.
    Player.beginPhaseTimer();
  });
  on("player-back-btn", "click", () => Player.back());
  // ---- backup status (2026-11-05) ----
  on("profile-sync-details-btn", "click", () => {
    const pre = document.getElementById("profile-sync-details");
    const btn = document.getElementById("profile-sync-details-btn");
    if (!pre) return;
    if (!pre.hidden) { pre.hidden = true; btn.textContent = "Show details"; return; }
    pre.textContent = typeof syncDiagnosticsText === "function"
      ? syncDiagnosticsText()
      : "Sync isn't running on this device.";
    pre.hidden = false;
    btn.textContent = "Hide details";
  });

  // ---- saved workouts (2026-11-04) ----
  on("detail-save-btn", "click", () => {
    if (openCircuitId) toggleSavedWorkout(openCircuitId);
  });

  // ---- my equipment (2026-11-04) ----
  // Delegated: the pills are rebuilt on every toggle.
  on("my-equipment-picker", "click", (e) => {
    const pill = e.target.closest("[data-equipment]");
    if (pill) toggleMyEquipment(pill.dataset.equipment);
  });

  // ---- substitute exercises (2026-11-04) ----
  on("player-swap-btn", "click", () => openSwapPicker(Player.swapTarget));
  on("swap-picker-close-btn", "click", closeSwapPicker);
  on("swap-picker-search", "input", (e) => renderSwapPickerList(e.target.value));
  // Delegated: the rows are rebuilt on every keystroke of the search box.
  on("swap-picker-list", "click", (e) => {
    const row = e.target.closest("[data-swap-to]");
    if (!row) return;
    Player.swapExercise(swapPickerFor, row.dataset.swapTo);
    closeSwapPicker();
  });
  on("swap-picker-overlay", "click", (e) => {
    // Tapping the dimmed area closes, same as every other popup here.
    if (e.target.id === "swap-picker-overlay") closeSwapPicker();
  });

  on("exercise-video-close-btn", "click", closeExerciseVideo);
  on("player-block-label", "click", openWorkoutOverview);
  // The SAME control on the block intro screen (2026-12-20, T-129). It carried
  // .player-block-btn — the pointer cursor, the ▾ and the :active press — but
  // it was a <span> with no handler anywhere, so it pressed and did nothing on
  // every block of every workout. Worse, the intro screen was the one place
  // the whole-workout overview could not be reached at all: a member learns
  // the control on the timer screen and then meets a dead copy of it.
  on("transition-pill", "click", openWorkoutOverview);
  on("overview-close-btn", "click", closeWorkoutOverview);
  // Tapping the dimmed area closes it too: it is a glance, not a screen to be
  // navigated out of.
  on("overview-overlay", "click", (e) => {
    if (e.target.id === "overview-overlay") closeWorkoutOverview();
  });
  // Same contract as the per-row play buttons: opens over the running clock,
  // closes independently, never pauses anything.
  on("player-video", "click", () => {
    const name = document.getElementById("player-video").dataset.exName;
    if (name) openExerciseVideo(name);
  });
  on("checkin-close-btn", "click", closeCheckinModal);
  on("checkin-save-btn", "click", saveCheckinForm);
  on("checkin-skip-btn", "click", () => {
    if (!todaysCheckin()) dismissCheckinPrompt();
    closeCheckinModal();
  });
  on("complete-checkin-nudge", "click", openCheckinModal);
  ["mental", "physical", "sleepHours"].forEach((k) => {
    const slider = document.getElementById(`checkin-${k}`);
    if (!slider) return;
    slider.addEventListener("input", () => {
      // The readout span is rebuilt by openCheckinModal, so look it up each
      // time rather than caching a node that gets replaced.
      const out = document.getElementById(`checkin-${k}-value`);
      if (out) out.textContent = slider.value;
    });
  });
  // Delegated: the quality buttons are re-rendered whenever the modal opens.
  on("checkin-quality-row", "click", (e) => {
    const btn = e.target.closest("[data-quality]");
    if (!btn) return;
    // Tapping the selected one clears it — not answering stays possible.
    checkinQuality = checkinQuality === btn.dataset.quality ? null : btn.dataset.quality;
    renderCheckinQuality();
  });
  // Wrapped, NOT passed bare (T-119). addEventListener calls its handler with
  // the Event, and this function's first parameter is the date the activity
  // happened on - so "+ Log Activity" put a PointerEvent in it, which then
  // travelled all the way into completions.performed_on and was rejected by
  // Postgres on every sync attempt for the life of the account.
  on("cardio-log-btn", "click", () => openCardioLogModal());
  on("cardio-log-close-btn", "click", closeCardioLogModal);
  on("cardio-log-save-btn", "click", saveCardioLogForm);
  on("cardio-sync-btn", "click", syncCardioFromWearable);
  // Delegated: the buttons are rebuilt from settings each time the modal
  // opens, so listeners bound to them directly would be lost.
  on("cardio-activity-picker", "click", (e) => {
    const btn = e.target.closest(".pill-filter");
    if (!btn) return;
    cardioSelectedActivity = btn.dataset.activity;
    updateCardioActivityPicker();
  });
  on("player-pause-btn", "click", () => Player.togglePause());
  on("player-technique-speak", "click", (e) => {
    speakText(document.getElementById("player-technique-body").textContent, e.currentTarget);
  });
  on("player-technique-toggle", "click", () => {
    document.getElementById("player-technique-toggle").classList.toggle("expanded");
    document.getElementById("player-technique-body").classList.toggle("expanded");
  });
  on("player-skip-btn", "click", () => Player.requestSkip());
  on("skip-confirm-cancel-btn", "click", () => Player.closeSkipConfirm());
  on("skip-confirm-yes-btn", "click", () => Player.confirmSkip());

  // ---- the session note saves itself (2026-11-17, tester T-7) ----
  // The textarea had no handler at all. The ONLY call to
  // saveSessionNoteFromForm() was inside the RPE slider's change handler, so a
  // member who typed "left knee cranky" and tapped View Progress lost it — and
  // a member who happened to nudge the slider afterwards kept it. Same screen,
  // same typing, different outcome depending on an unrelated control.
  const noteInput = document.getElementById("session-note-input");
  if (noteInput) {
    // change fires on blur when the value differs, which covers the ordinary
    // "type, then tap something" path.
    noteInput.addEventListener("change", saveSessionNoteFromForm);
    // The backstop, for a member who never blurs the field: a hardware back
    // button, an app switch, a phone locking mid-sentence. Debounced so this
    // is not a localStorage write and a sync queue nudge per keystroke.
    let noteTimer = null;
    noteInput.addEventListener("input", () => {
      clearTimeout(noteTimer);
      noteTimer = setTimeout(saveSessionNoteFromForm, 600);
    });
  }
  // And on the way out, because a tap that lands on a button can be handled
  // before the textarea blurs. Safe at any point: the field and
  // currentCompletionEntry are only reset when the finish screen is BUILT,
  // not when it is left, so this cannot read a cleared box.
  document.querySelectorAll("#screen-workout [data-back]").forEach((btn) => {
    btn.addEventListener("click", saveSessionNoteFromForm);
  });

  const rpeSlider = document.getElementById("rpe-slider");
  rpeSlider.addEventListener("input", () => {
    document.getElementById("rpe-value").textContent = rpeSlider.value;
  });
  rpeSlider.addEventListener("change", () => {
    if (!currentCompletionEntry) return;
    currentCompletionEntry.rpe = Number(rpeSlider.value);
    // Recorded here as well as at creation, so this does not depend on the
    // entry having been made in this same page load. It also keeps
    // currentCompletionEntry the object that IS in COMPLETIONS: an untouched
    // row is replaced by the copy parsed off disk, and a slider still holding
    // the old object would write to something no longer in the list.
    COMPLETIONS_TOUCHED.add(currentCompletionEntry.id);
    saveSessionNoteFromForm();
    saveCompletions();
  });
  on("benchmark-score-save-btn", "click", saveBenchmarkScore);
  // Guarded on the handlers, not inside advance() and dismissRestOverlay():
  // a rest that runs out, and the code's own calls, must still get through
  // (tester T-66).
  on("player-complete-set-btn", "click", () => {
    if (Player.tapCameFromTheLastScreen()) return;
    Player.completeSupersetSet();
  });
  on("rest-overlay-skip-btn", "click", () => {
    if (Player.tapCameFromTheLastScreen()) return;
    Player.finishRest();
  });
  on("rest-overlay-pause-btn", "click", () => {
    if (Player.tapCameFromTheLastScreen()) return;
    Player.toggleRestPause();
  });
  // Delegated: the rows are rebuilt every time the card opens. focusin, not
  // focus, because focus does not bubble.
  on("rest-overlay-log-list", "input", (e) => {
    if (e.target && e.target.classList.contains("weight-log-input")) Player.recordRestWeight(e.target);
  });
  on("rest-overlay-log-list", "focusin", (e) => {
    const el = e.target;
    if (!el || !el.classList.contains("weight-log-input")) return;
    // Tapping a pre-filled box used to drop the caret wherever the thumb
    // landed, so correcting 80 to 85 produced 8850 (tester T-60).
    //
    // selectWeightBoxOnFocus(), not a bare el.select() (2026-12-05). The
    // bare call selected the text and nothing else, so these boxes were
    // never ARMED: armWeightBox() sets weightBoxWired and weightBoxFresh,
    // and without them undoWeightSplice() and armWeightBoxOnTap() both
    // return at their first line. That left the rest card - the app's main
    // weight entry now, and always pre-filled - without the protection T-74,
    // T-80, T-83, T-85 and T-91 are about: a SECOND tap into an already
    // focused box fires no focus event, so the caret went wherever the thumb
    // landed and the correction was spliced into the old number (135, tap,
    // 4 -> 1345, under the cap, no warning, carried onto the later sets).
    //
    // armWeightBoxOnTap's own comment says a box is armed "the moment it is
    // first focused or first filled ... so a fourth place cannot forget".
    // This was the fourth place, and it forgot. It also does the deferred
    // second pass this used to do by hand.
    selectWeightBoxOnFocus(el);
  });
  on("round-plus-btn", "click", () => {
    Player.bumpRounds(1);
    Player.persist();
  });
  on("benchmark-log-close-btn", "click", closeBenchmarkLog);
  on("benchmark-log-save-btn", "click", saveBenchmarkLog);
  on("benchmark-retest-cancel-btn", "click", closeBenchmarkLog);
  on("benchmark-retest-go-btn", "click", startBenchmarkRetest);
  on("round-minus-btn", "click", () => {
    Player.bumpRounds(-1);
    Player.persist();
  });

  // Log Out now asks first. The question names the consequence rather than
  // saying "are you sure", because the consequence is the part nobody expects:
  // a single tap takes the member's data off the device as well as ending the
  // session. Which of the two happens is decided by pendingOnThisDevice(), the
  // same function the sweep itself uses — so the dialog cannot promise one
  // thing and the sweep do the other.
  on("logout-btn", "click", () => {
    const pending = typeof pendingOnThisDevice === "function" ? pendingOnThisDevice() : [];
    const signedIn = typeof AUTH_MEMBER !== "undefined" && AUTH_MEMBER;
    document.getElementById("logout-confirm-body").textContent = !signedIn
      ? "You'll be returned to the sign-in screen."
      : pending.length
        ? "Some work hasn't backed up yet, so it will be kept on this device and sent next time you sign in here."
        : "Your training data will be removed from this device. It stays on the server and comes back when you sign in again.";
    showOverlay("logout-confirm-overlay");
  });

  on("logout-confirm-cancel-btn", "click", () => {
    document.getElementById("logout-confirm-overlay").classList.remove("visible");
  });

  on("logout-confirm-yes-btn", "click", async () => {
    document.getElementById("logout-confirm-overlay").classList.remove("visible");
    Player.stop();
    // Ends the Supabase session, not just the screen. Without this, Log Out
    // hides the app while the session stays in storage and the next visit
    // walks straight back in — which on a shared phone is the whole problem.
    // It now takes the member's saved data with it too (tester T-88), and
    // says which of the two things happened rather than leaving them to
    // guess whether the device is clean.
    const forgot = await signOut();
    document.getElementById("main-app").classList.remove("visible");
    document.getElementById("bottom-nav").style.display = "none";
    document.getElementById("login-password").value = "";
    showScreen("screen-login");
    showToast(
      forgot && forgot.kept && forgot.kept.length
        ? "Signed out. Some work hasn't backed up yet, so it was kept on this device."
        : forgot && forgot.cleared
          ? "Signed out. Your training data was removed from this device."
          : "Signed out."
    );
  });
}
