# Burn Club — open notes

## The visual overhaul — SHIPPED (raised 2026-11-26, run 2026-11-27 to 11-30)

**Cosmetic only. None of it may change how the app behaves.**

**Built on the `cosmetics` worktree at
`~/Desktop/Claude Projects/burn-club-cosmetics`, branch `cosmetics`,
48 commits, merged to `main` and deployed 2026-11-30 as `burnclub-v123`.**

**The end-of-workout re-cut followed on 2026-12-01 as `burnclub-v124`** —
the screen that set the whole overhaul off, and the last item that was
still open on the branch.

### Settled

- **The page background.** `--bg` is `#F8F8F8`, a neutral grey, replacing
  Kelly's cream `#FAF7F2`. It was provisional from 2026-11-27 because it
  overrode a palette value of hers; **Kelly approved it on 2026-11-30** and
  it shipped in that deploy. No longer awaiting anyone.

### Done on 2026-11-27

Each of these was audited first, applied from a plan, measured in a real
browser at 320 and 390 in both colour schemes, and committed with the
numbers. In order: radii → type scale → spacing → leading → tracking →
pills → motion → shadows → outlined cards → weight → background.

- **Six scales, by role, replacing drift:** type (6 sizes, 2 weights),
  spacing (3 insets, 3 gaps), leading (3), tracking (2 + none), pills
  (3 tag + 4 button), motion (2 durations), shadows (3).
- **Outlined cards.** White cards with a 1px edge in the section's own badge
  colour, everywhere. `.card-blue` keeps its fill — three of those: Today,
  This Week's Workouts, Benchmarks. Cardio Log became a card.
- **Weight.** 126 declarations to 400. Bold kept for titles, numbers,
  buttons and `<strong>`.
- **Titles.** Card titles `--text-lg` (20px), one 28px badge size app-wide,
  `--text-xl` now means the page title and nothing else. Page-header
  eyebrows deleted.
- **Two real bugs fixed, not cosmetic:** `--text-muted` was DARKER than
  `--text` (a 2026-08-08 placeholder overriding Kelly's `--slate`), and a
  reminder in a calendar day got 16px of gap where everything else got 8.
- **Dead CSS:** 28 rules for markup that no longer exists, 5 accent-bar
  tints that could never render, 2 dead calendar margins.

### TO COME BACK TO: the rest of the emoji job

Chris removed the five true emoji on 2026-11-28 and chose to stop there
("leave everything else as it is for now, but note it for later"). What is
left, counted at that point:

**Group B — text glyphs doing an icon's job (~70 uses).** These render in
whatever the system font supplies, so they differ between an iPhone, an
Android and a desktop, and they cannot be recoloured or sized the way the
app's SVGs can. Chris named check marks specifically.

| glyph | uses | job |
|---|---|---|
| `✓` | 27 | done ticks, "saved" confirmations |
| `✕` | 24 | close buttons |
| `▶` `❚❚` | 6 | video play / pause |
| `⇄` | 4 | the swap handle |
| `▲` `▼` | 3 | stat deltas |
| `⌄` | 2 | the two older disclosure carets |
| `✔` `♡` `●` `➤` | 4 | complete badge, save, connected dot, send |

Each needs an SVG. `app.js` already holds `ICON_FLAME`, `ICON_STEPS`,
`ICON_HEART` and `CONVERSATION_ICON_SVG` from the 2026-08-06 and 2026-08-11
passes, so the pattern and some of the artwork exist.

Worth doing the two `⌄` carets early: the Calendar's new "rest of this week"
toggle already uses an SVG chevron, so those two are now the odd ones out.

**Group C — typography, which Chris and I both read as NOT emoji.** Left
deliberately, recorded so nobody "finishes the job" by mistake: `→ ← ↔` x21
in button labels, `› ‹` x13 chevrons, `•` x8, `−` x8 (a proper minus in the
"−1" button), `≥ ≤`.

### Still open on the branch

- **Nested white rows on white cards.** Inside Last Week's Workouts and
  Stretch & Core Library the rows are white on white, separated only by a
  shadow. Flagged to Chris, not fixed — the fix is a design choice.
- **The loose `10,185 / 1,923 / 69` stats row** on Home, the one block not
  in a card. Chris looked at carding the week block and said no: "all of
  those boxes inside a box is not the right approach."
- **Five pill buttons under a 44px tap target** — see the entry below.
- **The gradient background** Chris asked about and then skipped; the
  reasons are in `2c01ce0`.

### What set it off

The end-of-workout screen. His words: "so clunky and disorganised. Too much
text, going from bold to normal weight, going from inside a pill to outside.
It doesn't look good."

He is right, and specifically: that screen has six competing text blocks and
no hierarchy between them. "Anything worth noting?" is bold with "Optional"
grey on the same line; "How hard did that feel?" is bold with a blue "5/10"
on the same line; one of those sits in a pill and the other does not;
everything is centred so there is no left edge for the eye to follow; and
three separate saturated blue shapes — the check ellipse, the check-in pill,
the View Progress button — compete for attention.

### The five things taken from his reference images

He showed two: a lavender fitness dashboard and a blue task app.

1. **One number is the hero and everything else gets out of its way.** One
   big display value per card, with a small quiet grey label. One display
   size per screen, used once. The finish screen has this in `9:07` and then
   undermines it with four more blocks at similar weight.
2. **A type scale with fixed roles, one weight per role.** Roughly display /
   title / body / label / caption, each locked to a single weight and colour.
   **No sentence may change weight or colour inside itself** — that one rule
   kills both of the mixed lines above.
3. **Left-align inside cards; centre only the one hero moment.** The
   references left-align almost everything, which is what gives them their
   spine. Centre the tick and the time; left-align the note field and the
   effort slider.
4. **Two or three radii in total, and the radius scales with the element.**
   Large on cards, fully round on pills and buttons, a smaller matching one
   on tinted tiles inside rows. Nothing in between and no one-offs.
5. **Colour as accent, not as structure.** The fitness reference is nearly all
   neutral — grey background, white cards — with colour only in small tinted
   icon squares and a single accent number. Ours uses big saturated blue fills
   to build the screen.

**Caveat worth keeping:** the dashboard reference is a different information
density from a workout player mid-session, and some of its labels are
nonsense ("Neutrinos Targets"). Take the patterns, not the layout.

### Colour, decided 2026-11-27 (Chris, third reference image)

A medical-records app: a near-white page, **white cards with a thin outline**,
and one saturated indigo used only for the hero panel at the top of a detail
screen. Everything else carries its colour in small things — a tinted icon
glyph, a coloured number, a tiny status pill ("In range", "High", "Below"),
a sparkline. No full-bleed coloured card in a list.

His call, in his words: "we are to the point we are moving against the
coloured boxes, maybe just for the main ones, and going to white with an
outline, and using the colour as accents, or text, or numbers etc."

This is point 5 above, now a decision rather than an observation. What it
means concretely, when the colour pass runs:

- **The default card becomes white with a 1px outline.** `.block-card`
  already is exactly that and can be the model for the rest.
- **Keep the fill for the one hero surface per screen**, the way the
  reference keeps indigo for the Lab Detail panel only. Candidates: the
  Today card on Home, the program-complete card. "Maybe just for the main
  ones" is his hedge and his to settle when he sees it.
- **The cards that are currently a coloured fill become white**: the Home
  split pair (Daily Habits green, Community Buzz peach), `.challenge-card`,
  `.motivation-card`, `.nutrition-card`, `.team-challenge`, and the
  periwinkle `.set-card` / `.player-sets-list`. Their hue moves into the
  icon, the number, or a small pill.
- **The tinted icon square survives** — the reference uses one on every row,
  and we already have them on the Home split cards.

**Not started, and not to be started inside the spacing pass.** Logged here
at his request: "just log this away in the notes for now until the audit and
the rest of the list is done."

**Two things the 2026-11-27 cleanup turned up that belong to this pass:**

- **`--surface-2` does not exist.** It is referenced five times and never
  defined, so what renders is always the fallback — and the five fallbacks
  are three different greys (`rgba(127,127,127,0.08)` x2, `0.06`, `0.1` x2).
  Nothing is broken, but three of those five surfaces are a different grey
  from the others for no stated reason, and none of them adapts to dark mode
  the way a real token would. Decide what `--surface-2` should be, define it
  once, and the fallbacks go away.
- **99 distinct colour literals across 187 uses** sit outside `palette.css` —
  46 hex (including `#FFFFFF` 24 times and `#fff` 3 more, which are the same
  colour spelled two ways) and 53 rgb/rgba. That is the raw material for
  this pass. Deliberately not touched; it is colour, and colour is parked.

**Watch out for:** the dark theme. Several of these cards keep their identity
in dark mode by hue alone (`--card-habits`, `--card-community`), and a white
card with an outline has to become a lifted dark card with an outline, not a
grey one. That is the part of this pass most likely to need real work rather
than a value change.

### Chris's own first ask, and the suggested order

He asked specifically to **audit every card and button for a consistent corner
radius**. Suggested order when it starts:

1. **Radius audit** — pull every `border-radius` in `style.css`, group them,
   show him how many distinct values ship today, then agree on the two or
   three. Mechanical, visible immediately.
2. **The type scale** — define the roles, then convert.
3. **Re-cut the end-of-workout screen** as the first page rebuilt on both.

All of it is CSS and class names. Nothing in this section changes behaviour,
and anything that would have is out of scope.

---

## FOUND 2026-11-27: five pill buttons are under a 44px tap target

Found while measuring for the pills pass. **Not fixed** - the pass only
guaranteed nothing got *smaller*, and several grew, but five are still short.
Making them hit 44 is a layout decision, not a cosmetic one, so it is Chris's
call.

Measured at 390px, after the pills pass:

| button | height | where |
|---|---|---|
| `.detail-save-btn` | **32.5px** | the heart/Save on a workout detail |
| `.range-btn` | 39.5px | Week / Month / Year on Progress |
| `.resume-banner-btn` | 39.5px | "Pick up where you left off" on Home |
| `.nutrition-choice` | 41.5px | Yes / Not today on the nutrition card |
| `.pill-filter` | 42.5px | the library filters |

Before the pass these were 32.5, 31.5, 37.5, 41.5 and 36.5, so the pass moved
three of them up and `.btn-ghost-lg.small` across the line (37.5 -> 45.5).

**What the number means.** These all pass WCAG 2.2 AA (2.5.8 asks 24x24 CSS
px). They sit under Apple's HIG guidance of 44x44pt and under WCAG AAA
(2.5.5), which is also 44x44. So this is not a compliance failure; it is a
"members will mis-tap it on a phone" risk, and `.detail-save-btn` at 32.5px
is the one worth looking at first.

**If Chris wants them fixed,** the cheap version is a `min-height: 44px` on
the pill buttons rather than more padding - padding would also widen them and
`.range-btn` and `.checkin-quality-btn` are flex:1 in a row where width is
already spoken for. That is a one-token change but it is a layout change, so
it should be measured on the Progress segmented control and the nutrition
row before it ships.

---

## FOUND 2026-11-27: the type scale put one label 1px over its cell

Caught by the tracking pass's 320px measurement, fixed in the same commit.
Worth recording because of *how* it got in, not because of the pixel.

`.nutrition-macro-label` was `10px` on main. The type scale has no 10px step,
so it was mapped up to `--text-xs` (11px). "CALORIES" — the longest of the
four fixed labels in `nutritionCardHtml()` — then needed 57px in a 56px cell
at 320px. One pixel over, invisible, and nothing in the 320px sweep I ran for
that pass reported it, because that sweep looked for elements overflowing
their *scroll* box and this one is an unbreakable word spilling a flex cell
that has `min-width: 0`. The tracking pass added a second pixel and the
measurement that found it was a different one: text-run width (a `Range`
rect) against `clientWidth`, which is the check that actually catches this.

Fixed by taking `.nutrition-macros` from `--gap-item` to `--gap-part`, which
is what that row should have had anyway — its own comment says the four
"are read as a set", and that is the definition of `--gap-part`. Each cell
goes 56px → 59px for 58px of text.

**The lesson for the rest of the pass:** measure the text run, not the box.
Any step of the type scale that rounded a size *upward* can have done this
somewhere else, and the remaining items (pills, the finish-screen re-cut)
all touch small uppercase labels in tight cells. The pills in particular were
held back from the spacing pass and sit inside a text line.

---

## FOUND 2026-11-27: the player heading shrinks names that already fit

**A real bug on the workout player, found while doing the line-height pass.
It is NOT a cosmetics-branch problem and the fix belongs on main.** Nothing
has been changed for it; `.player-exercise-name` is deliberately the one
line-height left off the new scale so that this stays exactly as it ships.

**What happens.** `fitPlayerHeading()` shrinks the exercise name until it
fits two lines. Its test is

```
const twoLines = () => Math.ceil(size * PLAYER_NAME_LINE_RATIO * 2) + 1;
while (size > PLAYER_NAME_MIN_PX && el.scrollHeight > twoLines()) { size -= 1; ... }
```

`PLAYER_NAME_LINE_RATIO` is 1.12 and must match `line-height: 1.12` on
`.player-exercise-name`. But **Nunito's own line box is about 1.3x its font
size**, so at a leading of 1.12 the glyphs overflow their line boxes and
`scrollHeight` comes back 2-4px larger than the box actually is. Measured on
the real element at 28px: `clientHeight` 63, two lines of 31.36 = 62.72, the
model 64 - and `scrollHeight` **66**. So the loop never satisfies its own
test and runs all the way to the 20px floor.

**How big it is.** Driven over the real `EXERCISE_LIBRARY` (688 names) with
the shipped function on the real element at 320px wide:

| leading | names at the 20px floor | names needing 3 lines |
|---|---|---|
| 1.12, as shipped | **215 of 688** | 0 |
| 1.2 | 0 | 0 |

Not one of those 215 needed to shrink at all - none of them takes three lines
even at the full 28px. "Alternating Reverse DB Lunge" renders at 20px when it
fits two lines at 26. The size spread at 1.12 is 215 at 20px and 267 at 28px,
with a thin scatter between; at 1.2 it is 267 at 28 and 379 at 26, which is
what the code was written to do.

**The comment in app.js says the opposite**, and in good faith: "on the
narrowest phone worth supporting exactly two of the 636 library names need to
go under 22px". That was true of the width arithmetic. It was never checked
against `scrollHeight`, which is the number the loop actually reads.

**The fix, when it is taken on main:** move `line-height` on
`.player-exercise-name` and `PLAYER_NAME_LINE_RATIO` together to 1.3, which
is Nunito's own box - at or above it `scrollHeight` equals `clientHeight` and
the model is honest. 1.2 also measures clean but sits under the font's box,
so it is one rounding change away from the same bug. Re-run the 688-name
measurement afterwards rather than trusting the arithmetic; the whole point
of this finding is that the arithmetic was trusted once already.

**Where it shows:** every exercise with a two-line name, which is 421 of 688
at some size and 215 at the floor. The workout flow is the pre-tester
priority, so this is worth doing before testers see it again.

---

## Tester agent, and the first fixes from it (2026-11-17)

Chris asked for a tester that uses the app badly and reads the code like a
developer. It lives outside this repo, in the parent folder's
`.claude/agents/burn-club-tester.md`, and writes to `TESTER-FINDINGS.md` here.
**That file is deliberately untracked: this repo is published, and it lists
open weaknesses.** Findings are numbered T-1 onward. The first run (2026-11-11)
was on demo profiles only — nobody was signed in — and found 14.

**Fixed and committed, NOT pushed yet (cache v61):**

- **T-8, sync tests.** `mock-supabase.js` lacked `SAVED_WORKOUTS_KEY`, so 7 of
  10 tests crashed before checking anything from 2026-11-04. All ten run again.
  The lesson is the 2026-11-03 one again: the thing that watches was itself
  unwatched. `run.sh` printing "NO CHECKS RAN" is a failure, not a quirk.
- **T-1, returning member on a bad connection.** Was 34 seconds of logo and
  then a blank login form, or the logo forever if requests stalled. Three
  changes: every Supabase request now has a 12s limit (`timedFetch`, 60s for
  Storage); each step of entry waits 6s when the phone already holds a saved
  profile; and the saved-profile fallback keys off the stored session instead
  of `navigator.onLine === false`, which only ever meant airplane mode.
- **T-2, the login button.** It went back to "Log In" while the account was
  still loading — Hannah's 2026-10-28 report, for the slow case rather than the
  throwing one. It now reads "Loading your account…" and stays disabled.
- A pull the app stopped waiting for is **abandoned**, and can no longer write
  to the device (`HYDRATE_GEN` in sync.js). Without that, a late pull could
  replace a store the member had edited after getting in.

**How these were checked, and what that does not cover.** A scratch copy of
index.html, outside the repo, with every backend request failed or stalled and
a made-up session. Six cases, all as expected: in on Home in about 6s in the
three saved-profile cases, a worded message when there is no saved profile, and
the button labelled and locked for the two password cases (known device in
about 7s, new device at the 30s cap). **None of it has run against a real
account or a real phone.** The first open on each device after this ships
still waits for one full pull, because the "has pulled before" flag is new.

**New `auth_events` values to look for:** `session_restored` with detail
`cache_session_slow`, `cache_server_unreachable` or `cache_profile_slow`;
`return_unreachable_no_cache`; and `entered` with detail `on local copy`. If
T-1 is what locked testers out on day two, these are what will show it.

**Still open from the run:** T-3 to T-7 and T-9 to T-14, in the findings file.

---

## Start the next session here (2026-10-02)

**Workout flow — supersets, straight sets and static holds all done.**
Per-round rep schemes (`scheme: [10,8,8,6]` on a superset exercise), the demo
strip with its pause, weights moved to one screen per block, the round line
under the heading, and the overview button on the block pill. What remains is
under "Agreed, not yet built".

**Per-set weights work end to end** (2026-10-02). `supabase/12-per-set-lifts.sql`
is run, and Chris logged a real superset on his phone: three rows for the
kettlebell swings, labelled Round 1-3. The old model kept one of those three.

**Admin → member content is phase 6, still after testers.** Nothing authored in
admin can reach a member: admin writes to its own localStorage, and the member
app reads workouts from the bundled `data.js`. For the trial Chris's spreadsheet
comes to me and goes in through `data.js` — which means every content change,
including a typo in a workout, costs a push. He has accepted that, and wants a
real set of workouts loaded before testers arrive.

**The tour replaying every session is fixed** (2026-10-02) along with the worse
bug under it: preferences are one row, so a device with empty localStorage was
pushing its defaults over everyone's. Preferences are a replacing store now.

---

**The videos are live in the app.** All 375 are uploaded to Supabase Storage and
playing: silent, looping, starting on their own when the frame appears. The 299
exercises with no video keep the old placeholder frame.

Resuming a demo when the app returns to the foreground **works — Chris
confirmed it on his phone on 2026-09-30.** It could not be tested here at all:
the browser pane keeps the page hidden, and a hidden page cannot start playback,
which is the very state the code recovers from. Anything touching
backgrounding, autoplay or screen lock needs a real phone, not this browser.

**Unfinished-workout banner (2026-09-30, Chris).** Leaving a workout always
saved it, but the only sign was a toast that vanished — you found out by
reopening the app. Home and Workouts now carry a banner: the workout, which
block you're on, and how long the resume is still offered. Past that window it
becomes the log-as-partial-or-discard question the overlay already asked.
**Nothing auto-logs** — Chris's call, so a member's record never gains an entry
they didn't agree to.

**Palette (2026-10-01).** Kelly's new palette is in — `palette.css` holds her
tokens, `style.css` maps the app's own 91 names onto them. **Chris doesn't like
the cream page background (`--cream` #FAF7F2)** but is shipping it to see what
Kelly thinks — he is discussing it with her and will decide next session. It is
one value in `palette.css`; changing it moves the whole app.

**Card titles — DONE 2026-10-19.** Was: "Community Buzz" looks like it is
hanging off the edge of its card.

Measured every card title on every tab at phone width first, which changed
what the fix was. **Full-width cards were never the problem** — every title
there has 157-233px of slack. It was only the two half-width Home cards, and
the cause was not the title size but the BADGE: a 162px card spends 18+18 on
its own padding and another 28+8 on the badge and its gap, leaving the title
88px. "Community Buzz" needs 115 and wrapped. "Daily Habits" needs 84 and fit
with four pixels to spare — luck, not a fix.

**Tried and rejected: stacking the badge above the title.** That gave the
title the full 124px and put both on one line, but Chris: "I don't like that
the title is sitting below the icon. We need to keep it inline with the icon,
even if that means putting community buzz on two lines centred vertically to
the icon." A badge beside its title is what every other card does, and
consistency beats a line break. **Do not re-stack it.**

The actual fix is one word. The row was `align-items: flex-start`, so a
two-line title hung off the TOP of the badge with its second line dangling —
which is what read as falling off the card. `center` makes the wrap look
deliberate. Verified by comparing midpoints, not by eye: title and badge
centre to within 2px on both cards, and the cards stay the same height.

Degrades sanely at 320px (iPhone SE): the title still wraps inside the card,
no overflow, no horizontal page scroll.

**Where the palette landed (2026-10-01).** Kelly's colours throughout, but a
good way from her intent, which puts every card on its lightest tint. Chris's
first reaction was "everything is too pale".

- **Workouts card: solid `blue-500`**, the brand blue itself, white title at
  3.17:1. The lightest blue a white title survives — nothing smaller may sit on it.
- **Every other card: pale tints**, `jade-100` and `#FBEADC`.
- **Icon badges on all 13 sections** — this is what makes the pale cards work.
  One saturated mark each, **coloured by the card it sits on, not by subject**,
  scoped by card class in `style.css`. Two exceptions: white badge on the solid
  blue card, blue badge on a white card, the only cases where matching the
  background hides the badge.
- **Gold is retired.** Surfaces that were gold take the community fill; marks
  take `#F1A07F`. The Gold *team* keeps its own colour in `data.js` — don't
  recolour a team called Gold.
- **Category chips are off the workout cards**; only the tick and date remain.
  The scheduled-day label on upcoming cards was kept: it says *when*, not *what kind*.
- **The bright accent works on filled shapes, not on words.** `#F1A07F` is
  1.78:1 on a pale card, so dots and badges can take it and 11px text cannot.
  Small text in that family uses `--persimmon-800` (#8A4522).
- **Empty states don't get cards** — the wearable prompt sits on the page.

**Kelly hasn't been told** we moved away from her tint-only system. Her mockup
anchors Home with a strong "Today's pick" hero card and keeps everything else
pale; Chris chose not to build the hero, which is why the Workouts card carries
the weight instead.

Three grounds were previewed for him on 2026-10-01 (browser only, nothing
committed): cream #FAF7F2, pure white #FFFFFF, and a barely-off-white #FCFBF9.
**If pure white wins, check the white cards first** — `--card-white` is #FFFFFF,
so those surfaces lose their separation from the page and need their own edge.
#FCFBF9 avoids that at 1.02:1, which is why his old #FDFBF7 worked.
Still open: the admin app is untouched (its own 82 colours — follow or not?),
the three fonts load from Google's CDN which breaks offline and the App Store
build, and red still marks "down" deltas.

**Phase 4 — offline, done 2026-10-01.** Five things:

1. **Opening with no signal no longer signs a member out.** A network failure
   during the member lookup was being read as a bad account, and `signOut()`
   stranded them: they could not sign back in without the connection they
   didn't have. The profile and program are now cached (`burnclub-auth-cache`,
   cleared on sign-out, never handed to a different user id), and only a real
   account error signs anyone out.
2. **The app itself opens offline** — `sw.js`, registered from `index.html`.
   Network-first with a cache fallback, so a deploy is never masked by a stale
   cache; fonts are cache-first. Supabase is never cached: a cached API response
   would be a lie about what is saved. **Bump `CACHE` in `sw.js` when editing it.**
3. **The "not backing up" warning stopped crying wolf.** It fired after five
   retries at 30s — two and a half minutes without signal, every gym session.
   Offline failures no longer count. Instead, work stranded for 24h warns once,
   which is the case a one-device member can never spot for themselves.
4. **Reconnecting uploads immediately** rather than waiting out the 30s timer,
   and re-queues anything a previous page load left dirty.
5. **A boot screen** replaces the login form flashing before auto sign-in.

`tests/sync/run.sh` is 34 tests now. **It also catches crashed test files:** an
exception inside the async body prints nothing, so a broken test used to count
as "0 passed, 0 failed" and read as success.

Next:

1. **Check the tags on the 11 exercises added from videos** — see below.
2. **Phase 4** (offline and states), then **the workout-flow rework**, which is
   Chris's top pre-tester priority.
3. Film or rename the remaining 299. Not a naming problem — those clips don't
   exist yet.

**Cover frames in admin** (2026-10-07). The Exercise Library's cards show a
still taken from 50% through each clip, and play a preview after the pointer
rests on one for 450ms. Two things are worth knowing before touching it:

- **Do not give each card its own `<video>`.** The first build did, seeked each
  to its own midpoint, and nothing rendered — 450 media elements on one page is
  past what a browser keeps alive, so they sat decoded but unpainted. The cover
  is now an `<img loading="lazy">` and there is exactly **one** `<video>` on the
  page, moved into whichever card is hovered.
- Posters are `<id>.jpg` beside `<id>.mp4` in the same bucket, generated by
  `import/make-posters.sh` and uploaded by the same script as the clips. The app
  derives one URL from the other, so there is no second field to keep in step.

The preview cannot be verified in the browser pane: the page is always
`visibilityState: "hidden"` there, and Chromium pauses video-only background
media, so `play()` rejects with AbortError. Same wall as the demo-resume work.

### Where we are with the videos

**The masters live on the CJV SSD, at `/Volumes/CJV SSD/Burn Club Exercises`**
(2026-10-08 — consolidated off the Extreme SSD, where the folder was first
called EXERCISE LIBRARY).

**Every master is on the CJV SSD, verified** (2026-10-08). Consolidated off the
Extreme SSD and checked by checksum rather than by eye — 558 files, all
identical:

- `Burn Club Exercises` — 104 (the October batch, `Duplicates` included)
- `EXERCISE LIBRARY` — 441 (September, with `_duplicates`, `_too-long` and
  `_not-in-library`)
- `Duplicate Exercise Videos` — 13

Matching names and sizes is what a copy looks like when it has silently
corrupted a file; the checksums are what rule that out. Worth the same pass
before erasing any source drive in future.

Compression is one way — 720p, CRF 26, audio stripped — so a higher-quality
re-encode, a different crop or a better poster frame can only come from a
master. That is the reason to keep them.

**Second batch, 2026-10-07: 104 more clips, already slug-named by Chris.**
26 of them turned out to be duplicates of demos already live — he spot-checked
three, all matched — and sit in `Burn Club Exercises/Duplicates/` rather than
being deleted. Of the 78 left: 34 matched an exercise id outright, 16 were
spelling variants of one, and 28 went to Chris as a numbered list with my best
guess each (the same batch rhythm as last time: he replies only with the
numbers that are wrong).

The check that earned its keep was looking for **two clips landing on one
exercise**, run across all 78 rather than just the ones in question. It found
two, both invisible from the list Chris was answering: `t-spine-rotation.mp4`
already matched T-Spine Rotation by name while he was assigning a second clip
to it, and the same for Low Kneeling Lat Pulldown. He re-cut both — the plain
T-Spine clip is Kneeling T-Spine Rotation, and `-to-elbow` is new. Ask about
collisions before showing a batch list next time; the 34 exact matches were
never put in front of him, which is what made the question unanswerable.

**14 exercises the library had no entry for** came out of this batch and are
added to `data.js` and `admin/data.js`. Their tags are copied from the nearest
sibling and are my guesses, not his — same unchecked caveat as the 11 added on
2026-09-28.

All 25 of those now carry a **"New" tag** so Chris can work through them
(2026-10-07, his ask). It rides in `bodyParts` rather than being its own field,
because that is what the Filters popup and the exercise edit modal already
read, so it needed no code: tick New in Filters to list them, untick it on an
exercise once its real tags are in, and when the list empties delete "New" from
`BODY_PART_TAGS`. Admin-only — the member app never reads `bodyParts`. Nothing
in the library is *literally* untagged, which is what he asked for; these are
the ones whose tags are mine.

**The Bear Plank demo currently live is the wrong clip** (Chris, 2026-10-07).
The new `bear-plank-quadruped.mp4` is the right one and replaces it. What the
old one actually shows is unidentified — it may belong to another exercise
that is now silently wrong too, so it is worth watching before the next batch
goes up.

As of 2026-09-28:

- **375 clips in the main folder, every one named to match an exercise id.**
  Worked through with Chris in batches of ~20 in chat: my best guess per clip,
  he replies with only the numbers that are wrong. Far faster than the
  spreadsheet, which is stale and can be deleted
  (`~/Desktop/burn-club-video-matches.csv`).
- **Uploaded and serving.** All 375 are in the public `exercise-videos` bucket
  (`supabase/11-video-bucket.sql`), pushed there by `import/upload-videos.sh`,
  which Chris runs himself with the service key in his environment. Every one
  was fetched back from its public URL to confirm. `videoUrl` in both data files
  points at them.
- **Compressed copies: `~/Desktop/burn-club-videos`, all 375, 339 MB.**
  `import/compress-videos.sh` with ffmpeg 9: 720p, CRF 26, no audio, faststart.
  11.4 GB in, 0.4 GB out, about 1.1 MB a clip, nothing failed. Chris approved
  the quality from a sample. Re-run it after any rename: it skips names already
  done, so delete outputs whose name no longer exists in the source folder.
- **Holding folders on the drive**, all Chris's to empty:
  `_duplicates/` (21, spares and second takes), `_too-long/` (29 over 45s,
  15 GB, he is re-cutting them), `_not-in-library/` (17 clips whose exercise
  doesn't exist, including `spring-ig-2.mp4`, which isn't an exercise at all).
- **`._*` files** — 429 of them, macOS sidecar files that appear when copying to
  an exFAT drive. Junk. Every script here skips them; never upload them.
- **Exercise count is now 674, up from 663.** Eleven were added from videos with
  no matching exercise: Alternating Reverse DB Lunge, Pronated to Supinated Cable
  Tricep Extension, Pulse Squat, Banded Squat, Reverse Lunge to Kick, Single Arm
  DB Snatch, Single Arm DB Upright Row w/ Front Raise, Single Arm Lat Pulldown
  Complex, Supinated DB Chest Press, Supinated DB Curl, Supinated DB Row.
  **Every one has tags copied from its nearest sibling and no technique text.
  Chris has not checked them.** Banded Squat was his `resistance-band-squat`
  file, renamed to match the library's "Banded" convention — his to veto.
- Sizes were the whole problem: the median camera clip is 14 seconds and 30 MB
  (~18 Mbps), which is why nothing can be uploaded straight off the drive.

## Programme building — changes before the migration (2026-10-14)

Chris wants a few builder changes first, which is the right order: the
migration turns this data into tables, so anything that changes the SHAPE of a
programme, workout or block is cheap now and a second migration later.

1. [x] **A note per week folder, shown to the member** — done. Written on the
       week's card in admin (on blur, no second button), read at the top of
       that week in the member's Calendar. Structured programmes only; Chris
       explicitly left on-demand folders out for now.

       **Keyed by programme + week number, NOT by folder id.** The folder ids
       are three conventions for one idea: `ff-home-week-N` for Fit &
       Functional, `tmb-week-N` for 30 Minute Burn, and `<programId>-week-N`
       from `ensureWeekFolders()`, added 2026-10-08. Keying the note on the id
       would make the member app learn all three and any future fourth.
       `memberWeekNoteKey()` in admin emits the logical key and `WEEK_NOTES` in
       data.js consumes it.
       **Unified 2026-10-14, ahead of the migration.** One convention now:
       `<programId>-week-<n>`. The seed is fixed and
       `normaliseWeekFolderIds()` repairs state already saved in a browser,
       renaming the folder and every workout citing it in the same pass —
       otherwise a workout is orphaned and vanishes from its week.
       Derived from each folder's own `program` rather than a list of known
       prefixes, so it also catches a convention nobody has invented yet.
       Idempotent, and it refuses to rename when the target id already exists:
       two folders collapsing into one would silently move workouts between
       weeks, which is worse than one odd id.

       **Chris's naming holds up.** He builds a new Fit & Functional every two
       months — "26' Nov-Dec Fit & Functional" — and asked whether folders
       keyed on the programme would collide. They will not: a new programme id
       is `slug + Date.now()`, unique even for two identically-named
       programmes, and editing a programme deliberately does not change its id,
       so a rename cannot orphan a folder.

2. [x] **The Calendar is pinned to the programme week** — done, same day.
       It ran today → today+6, so from Tuesday on it straddled two programme
       weeks: the heading said one thing and half the rows belonged to the
       next. Home's week strip had always followed the programme week, so the
       two screens disagreed about what "this week" meant.
       Past days stay in the list and stay tappable (Chris: "keep past days
       tappable") — a missed Tuesday is still openable on Thursday. They are
       receded, which says "behind you", not "locked".

3. [x] **Preview next week** — done 2026-10-16. "Week 3 ›" steps forward,
       "‹ This week" comes home. Bounded both ways: never before the member's
       own week (what is behind is in Progress) and never past the last week
       of the programme, so the forward button simply disappears at the end.
       Back is a RESET, not a shift — written as a shift first, which the
       bounds check would have refused outright, leaving a button that looked
       fine and did nothing.
       **Capped at ONE week ahead** (Chris, 2026-10-16: "I don't need them
       moving forward a bunch of weeks, just one"). A look ahead is for
       deciding whether to swap a session or book a gym slot; reading week 7
       in week 2 is browsing, not planning, and it invites "why has this
       changed?" while the programme is still being written. `calendarMaxWeek`
       is one function used by BOTH the bounds check and the button's hidden
       state — two copies of that arithmetic is how you get a Next button that
       shows and then refuses, which is the same bug as the paragraph above.
       Verified by calling `shiftCalendarWeek(1)` from the console with the
       button hidden: refused, so the cap is in the logic and not just in what
       is on screen.

       **Two bugs the preview surfaced, both older than it:**

       - `memberProgramPosition` computed `totalDays` as `template.length` —
         the number of ENTRIES, not the last day. True only while every day
         held exactly one, which stopped being the case on 2026-10-10 when
         cardio and reminders could share a day with a workout. An 8-week
         programme with 10 extra items read as **10 weeks**: "Week 2 of 10",
         a completion card that never arrived, and two weeks of empty days
         after the programme had really ended. Found because the preview
         button offered a Week 9 that does not exist.
       - A day INSIDE the programme with no entry read **"Program complete"**
         — mid-week, often with a Rest Day the day after it. There were two
         empty states where there needed to be three; a gap now says "Nothing
         scheduled", which also lets Chris spot his own while building.
6. [x] **The + moved onto each day, and the card text lightened** —
       2026-10-16, Chris. One blue + per day row instead of one for the whole
       week: the day you tapped IS the date, so the popup stops asking for one,
       which was its only question a member could answer wrongly. The heading
       says which day instead, so nothing is hidden — only settled. Not offered
       on a day already past.
       Titles dropped to normal, the line under them to light, and the
       HOME/GYM pills and the + to normal as well. The pills keep their
       uppercase and letter-spacing, which is what makes a 10px label legible
       — the weight was not doing that work.
       **"✓ Done" is still 800 and deliberately so:** it is the one mark on a
       card that reports a fact rather than describing the workout, and it is
       the thing a member scans a week for. Flag it if it now looks out of
       place against everything around it.
       **The font link had to change first:** Nunito was loaded at 600-800 and
       Inter from 400 up, so asking for 300 or 400 would have rendered as the
       nearest loaded weight and changed nothing visible. Verified with
       `document.fonts.check()` that both faces are real rather than
       synthesised.
       The week nav then moved up onto the title row, since "+ Add" leaving
       had turned the header into a title and a gap with a row of buttons
       beneath it.

7. [x] **Home's "Coming Up" shows only today** — 2026-10-16, Chris: "it looks
       a little too busy ... just show what is on the calendar for today,
       thats it." It had been the next three items from today forward, so on a
       Tuesday you read Wednesday and Thursday's sessions before knowing what
       to do now. Looking ahead belongs to the Calendar, which got a week
       preview the same day. Retitled "Today".
       Three states where there had been one: a session, a **rest day** said
       back as a rest day rather than falling through to an empty state as if
       the schedule had a hole in it, and genuinely nothing.
       **A finished session stays on the card, marked and receded**, instead of
       dropping off the way the forward-looking list dropped it — an empty
       section on a day the member has already trained reads as "nothing
       scheduled", which is the opposite of what happened.
       `upcomingScheduledItems` and `upcomingDayLabel` were left with no
       callers and have been deleted; git has them if the three-day view is
       ever wanted back.
       **Both Home and Gym now show**, as two cards tagged accordingly.
       The old list took `const [circuit] = workoutsForSlot(...)` — the first
       variant only — under a rule that one card per session was enough and
       the Home/Gym choice belonged on the Calendar. That rule existed to stop
       a three-slot list reading as six cards; a one-day list has nothing to
       crowd, and a combo member who could not see the choice on the screen
       they open first was being asked to go looking for it. Completing either
       variant still closes the day: the other card drops and what is left is
       the one that was done, marked.
       Two self-inflicted bugs on the way, both worth remembering.
       `todayScheduledItems` itself was **deleted** while clearing out those
       two dead functions above — the removal started at a comment that sat
       directly beneath it. Home would have thrown for every structured
       member. The `jsc` syntax check passed, because a function that is gone
       is valid JavaScript right up until something calls it: syntax checking
       proves a file parses, not that it works.
       And the variant tag was written by a script that failed its own
       assertion partway through and therefore saved nothing, while reporting
       the earlier steps as done. Caught by asking the rendered page whether
       the tag was there, rather than by trusting the edit had landed.

4. [x] **More than one drop set per exercise** — done 2026-10-15. There was
       only ever one because "+ Add Drop Set" lives in the combine bar, which
       only appears for a SINGLE-exercise block — and adding a drop turns that
       block into a superset, so the button that made it disappears the moment
       it is used. A "+ Drop Set" now sits in the superset's own header beside
       "+ Exercise", appending a drop that copies the LAST row rather than the
       first: a second drop drops from the first drop, which is the order
       someone building one is thinking in.
       On the block header, not the exercise row, because a per-row control
       was deliberately rejected in August — the row should not gain a
       permanent column for something used rarely.
       The member app already handled any number of drops; only the builder
       could not make them. What it did NOT handle: the workout breakdown
       listed a drop as an ordinary exercise, so a stack read as "Lat Pulldown
       (10 reps)" four times over. Marked now.

5. [x] **The block header stopped pushing its buttons off the edge** — fixed
       2026-10-15 from Chris's screenshot, where an EMOM's "+ Exercise" and
       "Split" sat past the right edge. `.inline-field` was `flex: 0 0 auto`,
       so the number boxes never gave up a pixel and the buttons absorbed the
       whole shortfall. They shrink first now, to a floor that still holds two
       digits, and the buttons do not shrink at all: a number box is readable
       at half its preferred width, a button you cannot reach is not a button.
       `flex-wrap` added as a last resort below that floor — in practice the
       builder column has a 460px minimum so it never fires, but if it ever
       does the result is ugly rather than broken.


## The workout player — the 2026-10-16 pass

Chris: "I keep coming back to this page ... it is almost there, but it has
never felt right to me." Every detail on the superset screen had already been
tuned — ticks removed, numbering circles removed, weight moved off the rows.
The problem was underneath the details, and fixing it opened up the rest.

### A superset counts SETS, not rounds

"Round is for circuits." A round is a lap of several stations; going down two
exercises back to back and resting is one set of the pair. Changed in five
places, not just the heading: the big heading, the button, the rest screen
between sets, the overview's summary line ("4 sets · rest 90s between sets")
and the Before You Start explainer. Circuits and AMRAP keep *Round*.

The fifth place is the one to remember. The superset weight-log labels are
persisted as `set_label` — "what the member saw" — so a record written before
today reads "Round 1" and one after reads "Set 1" for the same thing. Done NOW
deliberately, while the only weight history on the database is Jordan's demo
account; after six testers have a month of it, it would not have been worth it.

### The hierarchy was upside down

The 39px slot belongs to `setPlayerExerciseHeading`, built for the
single-exercise player where the exercise name IS the thing you read from
three feet away. A superset has no single name, so the code made one up:
`${length}-Exercise Superset` — a description of the block's SHAPE, which
cannot change while you are inside the block, printed in the largest type on
the screen, while the set, the one thing that does change, sat small
underneath. On a descending scheme the set number is the only way to know
which numbers apply to you. The set now takes the big slot. A one-movement
superset — reps then a hold of the same lift — keeps its name there and keeps
its separate round line.

### Space that was paying for furniture that no longer exists

Chris: "I don't like how there is so much empty space in the exercise lines."
Measured rather than guessed, and most of it was structural:

- BOTH lines were indented **32px to clear a numbering circle removed on
  2026-10-06**. 32 of the row's 306px, paying for nothing. The divider was
  inset to clear the same ghost.
- `.amrap-row-line2` reserved a 26px min-height for the weight input that can
  sit there. A plain "10 reps" is 16px, so every row carried 10px of air.
- 12px top and bottom put another 24px around two lines totalling 36px.

73px tall for 36px of text, floating 32px in from a card edge it should have
been flush with. Then reps moved to the right of the name (Chris tried it both
ways and picked one line), and the card went **150px to 84px**.

Then back the other way, deliberately: "the text is too bold, and I think we
can add 20% more space in the card." Name 700 to 400, reps 500 to 300, demo
caption 800 to 400 — the rule he set on the Calendar and Home cards, title
normal and the line under it light. Card 84px to 100px. **Inter loads a 300 and
Nunito does not**, which is why nothing here asks the heading face for a light.

### Set numbers outside the card, and the bracket

From Chris's sketch: cut the straight-sets card off before the number, so the
numbers run down the cream outside it. Dark circle, white numeral — white read
as a hole punched in the page, periwinkle was too quiet, and `--text` is the
app's own black (nothing in Burn Club uses a true #000).

Two things that came out of it:

- The number is a child of the row, so **it fades when the set is done** — you
  read your progress down the left column without looking inside the card.
  That was not designed, it fell out, and it is better than what it replaced.
- The whole row has been the button since 2026-10-05, so a tap on a number now
  sitting OUTSIDE the card still had to register. Verified: it does.

Then Chris saw it and said "this may be what I have been waiting for on the
superset ... anything that connects the two." The superset card now carries
the same marker, centred against the whole card, **plus a connector line** he
picked over the number alone. The number says which set; the line is what says
the exercises inside are one thing. Two rows in a card look identical whether
they are a superset or just two exercises listed — nothing on the screen said
otherwise except the word "Superset" in a pill.

### The button says what it does

"It marks the set complete, and triggers the rest period. So lets say that."
Two lines, no checkmark: **Mark Set Complete** / *Starts your 90s rest*. The
rest length is read off the block, and on the last set it says "Last set —
finishes this block" instead, because no rest phase is pushed there and the
old copy would have promised one that never comes.

The button had to go from `display: block` to `flex` in JS — an inline style
beats the stylesheet, so the two lines would have sat side by side whatever
the CSS said. The sub-line is Inter: Nunito has no weight below 400 to say
something quietly in.

### "Up next", anchored to the bottom

Built for the superset, then "add it everywhere **where it is applicable**".

One helper, one call site at the end of `renderPhase`, rather than a copy in
each branch — the branches already disagree about enough. `nextWorkingPhase`
skips rests and the logging screen ("up next: rest" is not news; the button
already said it), `previewLinesFor` describes whatever it finds, and the
preview hides when there is nothing after.

Where it lands:

| screen | shows |
|---|---|
| Superset | the next set, with its reps — the original case |
| Interval work | the next station and its work time |
| Last block of any kind | nothing |
| Last set / last station | nothing |
| Crossing into a new block | that block, named, with what it opens with |
| Rest, log-weights | nothing — rest already has its own Up next |
| Single-block Straight Sets, Ladder, AMRAP, EMOM, Cardio | nothing |

It reads the next PHASE, never recomputed from the block, so it cannot
disagree with the screen it is predicting. `margin-top: auto` inside the
player's flex column puts it on the floor on a tall phone and lets it follow
the button on a short one, instead of overlapping.

**Open:** on an interval circuit every work screen gets one, and the rest
screen between stations already says "Up next" 40 seconds later. Arguably the
work screen's is the useful one and the rest screen's is the echo — but if it
reads as noise, `previewLinesFor` returning `[]` for `kind === "work"` removes
it and nothing else changes.

### Tried and REVERTED: videos merged into the list rows

The first attempt replaced the demo strip with one row per exercise — small
thumbnail, name, reps — on the grounds that it removed duplication and put
both exercises on screen without a sideways scroll. Chris, same day: "not a
fan of the videos inside the lines. I liked having them up above, i think it
matched what we are doing in other spots, and i like that they are big enough
to see without having to squint."

Both reasons beat the one they overruled: the strip is the pattern used
elsewhere, and a demo you squint at is not doing its job. **Do not re-propose
shrinking these.** The duplication was real but only the reps were worth
removing — the demo caption keeps the name, since that is what says which clip
you are looking at.

### Two bugs made and caught on the way

- **A finished demo rewinds to its first frame** now, because these clips end
  dark and a played-out demo sat on a black rectangle. That rewind is a seek,
  a seek fires `canplay`, and the cold-start handler
  (`v.oncanplay = () => tryPlayDemo(v)`, there because `preload="none"` makes
  the first `play()` a no-op) started the clip again — forever. The live
  elements said `stopped: "1"` with `paused: false` and a play count past its
  limit while the screen looked fine. One-shot now, and it checks the flag.
  **A standing handler plus anything that seeks is a loop waiting to happen.**
- The local server served a **stale `app.js`** through three test runs — the
  rename looked like it had not worked. `fetch(f, {cache: 'reload'})` on each
  file before reloading is what finally cleared it. Check the running page has
  the new code before believing a negative result.

## The Progress page, and settings that finally leave the building (2026-10-18)

### Colour, and a rule that came out of it

Chris tried the Workout Mix card in green and reverted it the same hour:
"cards that have a lot of stuff going on in them don't look good with any
colors other than white." A donut, a four-row legend and four counts is a lot
of stuff. **Benchmarks is the card on this page that can take a fill** — three
tiles with a number each and nothing for a colour to compete with — so it
moved above Check-Ins and the page now alternates white, blue, white, peach
instead of running two plain cards together with all the colour at the bottom.

The quote card was `var(--yellow)` = #F1A07F, the **saturated persimmon used
for small marks and section badges**. So the one full-width panel on Progress
was shouting in a colour every other surface only whispers in. It now takes
`--card-community` (#FBEADC), exactly what Community Buzz is painted with —
which the note at the top of style.css had already said these card-like
surfaces should do, and this one never did.

It also gained a horns badge, because Chris is right that the pale fill needs
anchoring. Drawn as a line icon to match the other section badges, and
**judged at 19px rather than at full size**: a version with a thumb (closer to
his reference) collapsed into a blob at real size, and the thumbless
silhouette reads as horns far more clearly.

### The stat bubbles are a jade ramp

The palette is three hues — palette.css calls persimmon "the one warm accent"
— and the page was already carrying blue three times and persimmon twice. So
the minutes bubble took the DARK end of the hue its neighbour already used
rather than a fourth colour that does not exist. The two bubbles are one pair,
and light/dark of a single hue says they belong together.

| | fill | text | contrast |
|---|---|---|---|
| minutes | jade-700 #3F7A5E | white | 5.05:1 |
| *a third would slot here* | jade-400 #9DBFA8 | ink | 6.67:1 |
| calories | jade-100 #E3EEE6 | muted | 4.54:1 |

jade-500 was the obvious midpoint and is **not usable**: 3.59:1 with white,
which the 38px number survives and the 11px label does not. The ramp works
because jade-400 flips to dark text.

**Three bubbles do not fit on one line** — 3×132 + 2×16 = 428px against 335px
on a phone. The row now wraps at full size, giving two over one centred, which
is what Chris sketched. The alternative was shrinking the number from 38px to
28px to save a row, which is paying in the wrong currency. `justify-content:
center` was already there, so wrapping needed one property and handles four
the same way.

### Admin Settings has never reached a single member

Found while making the Progress quote editable, and it is the headline here.

Every Settings panel — tour copy, FAQs, check-in wording, habit presets,
cardio types, support details — wrote to `localStorage` in the COACH's
browser, and the member app read `localStorage` in the MEMBER's browser.
Nothing connected them. The panel has been saying "members will see this the
next time their app loads", which was only ever true if the member was Chris,
on Chris's laptop. Same shape as the messages that sat in localStorage until
16-messages.sql, and as the staff policies is_staff() never matched.

**No migration was needed**, which is the good news: `app_settings` (key text
primary key, value jsonb) has existed since 01-schema.sql, 02-policies.sql
already grants it "signed-in members read / staff write", and
03-seed-content.sql already seeded nine keys. Only the client code was
missing.

- `fetchAppSettings()` / `saveAppSettingsToServer()` in supabase-client.js.
- Admin upserts on every save, and **says so when the push fails** rather than
  claiming success — "Saved on this computer, but not sent to members".
  Written back diffed against the defaults, so a value nobody touched keeps
  tracking the code instead of freezing at whatever it said the first time
  someone opened Settings.
- The member app loads them on sign-in, caches them for offline, and
  re-renders Progress if it is open. Not awaited: a gym basement must not get
  a blank screen while the network confirms some wording.
- Demo sessions skip it — the demo shows the app as built, not as one coach
  configured it.

That fixes every panel at once, not just the quote.

**TESTED AND WORKING** (2026-10-18). Chris edited the Progress quote in admin
and it appeared in the member app — "worked". So `is_staff()` does pass for a
real admin session writing `app_settings`, and the upsert's `onConflict: "key"`
behaves. Every Settings panel is now live, not just the quote.

### The quote card's badge, and what moving it exposed

Chris, after seeing it centred: "can we make the icon appear in the upper
corner like we have in all of the other cards?" Then, with a sketch: text to
the right of the badge, all lines starting at the same x, the card growing
downward if the quote runs long.

Moving the badge left exposed a 3px misalignment. The quote card had 16px of
padding; every `.home-section-card` has 18px plus a 1px border, so its badge
sat 3px left of every other badge on the page. Invisible on its own, obvious
once you scroll past four cards whose badges line up and one that does not.
All four now measure x=39.

Text went left-aligned with it: centred text beside a left-aligned badge has a
ragged left edge that fights the badge it is meant to sit with. `min-width: 0`
on the paragraph so a long unbroken word wraps rather than shoving the badge
off the card — the failure mode a free-text field invites.

Growth verified rather than assumed: a four-line quote took the card from 72px
to 100px with the badge unmoved at top-left and the text still starting at
x=85.

Left alone: the card still uses `--radius-md` where the others use
`--radius-lg`, so its corners are slightly tighter. Not raised as a problem.

### The quote itself

`APP_SETTINGS.copy.motivation`, edited in admin → Settings → Member-Facing
Copy. Clearing it hides the card rather than leaving a coloured blank — a
coach who empties the field means "no quote". Rendered with `textContent`, not
innerHTML: it comes from a free-text field and the day it holds an ampersand
it should read as one.

## Weeks start Monday (2026-10-18)

Chris: "we default the start of the week to Monday in everything we do."

`getDay()` calls Sunday 0, so `- d.getDay()` was giving Sunday weeks
everywhere. The fix is `- ((d.getDay() + 6) % 7)`, which maps Mon 0 ... Sun 6,
so a Sunday walks back six days to the Monday that began its week instead of
starting a new one. Verified across all seven days plus both edges on a
Sunday, which was the one day of the week where the old and new answers
differ most visibly.

**THREE copies of `startOfWeek` exist and must stay identical** — app.js,
data.js, admin/data.js. The last two are not cosmetic: admin tags a workout
into a week and the member app decides whether that week is the live one, so a
one-day disagreement silently publishes the wrong circuits with nothing on
screen to show for it. The warning is written into both files.

What moved:

- Home's week strip for ROLLING members, and Progress's "This Week"
- `completionsInRange("week")` / `completionsInPreviousRange("week")` — so the
  stat bubbles, the mix donut and every weekly sum
- The month grid's leading blanks, `(getDay() + 6) % 7`
- **The content rotation.** Chris chose to move his drop day rather than run
  two different weeks in one app. **A circuit dated to a Sunday now belongs to
  the week ENDING that day**, not the one starting it — date new ones to
  Mondays. Landed deliberately before the real Burn Club content was built.
- Admin's activity chart, which needed no edit: its columns come from
  `currentWeekStartKey()` and its labels from `getDay()`, so both follow.

What deliberately did NOT move, and should not be "fixed" later:

**Structured programme weeks stay anchored to the member's start date.** A
member who starts on a Thursday has their Week 2 begin on a Thursday, and the
Calendar, the "Week 2 · Day 4" counter and the schedule template's day 1..N
all depend on that. Forcing Monday would mean start dates had to be Mondays,
with a short or delayed first week for anyone joining mid-week. Chris was
asked directly and chose to leave it (2026-10-18). Verified after the change:
the Fit & Functional demo member starts Thu 2026-10-08 and still shows a
programme week beginning Thu 2026-10-15.

Not touched: `data.js`'s seed generator still treats Sunday as the demo rest
day (`date.getDay() === 0`), which is about which day is a rest day, not about
where a week begins.

## The admin export was lossy (2026-10-18)

Found while confirming the content-migration workflow with Chris, BEFORE he
built the real Burn Club programme.

`exportAllPrograms()` carried a comment saying "an export is a snapshot of
admin's own state" and then exported five hand-picked fields per programme:
id, name, durationWeeks, workoutsPerWeek, circuitsPerWeek. It silently dropped

- `benchmarks` — The Gauntlet and friends live on the programme, and the
  member app's Progress tab reads them
- `scheduleType` — which decides whether a member gets a Calendar at all
- `status`, `color`, `description`
- the entire `EXERCISE_LIBRARY` — workouts reference exercises by NAME, so an
  export carrying circuits but not the library cannot be rebuilt anywhere the
  exercises were never typed in

Now exports whole objects plus the library. Admin is not in the service
worker's SHELL list, so admin-only changes need no cache bump.

The workflow itself, confirmed: build in admin, Programs page → Export All →
send the JSON. There is no importer on the other end; the file is read and
turned into content, not loaded back into admin. And admin's state lives in
one browser's localStorage, so export often rather than once at the end.

## Macro targets (2026-10-19)

Chris, on the brief: "I do not want to be a food tracker whatsoever. I want
the member to see targets, and if we can influence people to track, just to
help build the discipline/habit — but more importantly, when they are
tracking, they are at the same time learning more about food, serving sizes,
where calories come from. That is the goal."

So there is no food in this feature. No meals, no entries, no food database.
The logging stays in MyFitnessPal, which is where they already are and where
it belongs. **Do not propose building a diary.** Nobody logs their food twice,
and a diary screen members ignore looks worse than no diary at all.

### Why MyFitnessPal is not integrated

Its public API has been partner-only for years — there is no self-serve
developer access. The route that does exist is **Apple Health**, which MFP
writes nutrition into, but HealthKit needs a native app and that is the same
wall the wearables feature hit. Parked behind the native build, which Chris
agreed to (2026-10-19). The schema below is shaped so daily actuals can land
beside the targets later without a rewrite.

### Two tables, deliberately opposite owners

`20-nutrition.sql`, run 2026-10-19.

- **`member_nutrition`** — calories, protein, carbs, fat, and a coach's note.
  The member may READ it and has no write policy at all. These are explicitly
  NOT in `health_profile`, which is the member's own jsonb and which the
  member edits: **targets a member can change are not targets.**
- **`nutrition_log`** — one row per member per day, two booleans. The member
  owns it; staff may read it (so a coach sees adherence before a check-in)
  and may not write it, because nobody should mark someone else's day as
  tracked.

**`hit_targets` is nullable, and that is load-bearing.** null is "didn't say",
false is "said no". A member who never tracked cannot answer whether they hit
their numbers. Defaulting it to false would quietly record a failed day every
time someone forgot to open the app.

Nulls in `member_nutrition` mean "not set", and the card hides entirely rather
than showing four dashes — the right default for anyone not on the nutrition
service.

### Where it lives, and why not Profile

Chris: "everything is too easily lost in the profile section ... I do want
these numbers to be visible, with the goal to be a few times per week."

It sits on the **training tab** — the screen opened on the way into a session,
which is 3-5x a week without anyone going looking.

**It is rendered into BOTH training tabs, and that is not redundancy.** The
two are mutually exclusive per member: rolling members have Workouts and no
Calendar, structured members have Calendar and no Workouts. A card on one tab
alone would have reached exactly half the members — Fit & Functional would
never have seen their macros.

The Workouts tab is now **"Program"**, Chris's call: it stopped being a list
of circuits the moment coach content that was not training landed on it. The
section inside keeps the name "This Week's Workouts".

### The two markers

One question, and the second only appears once the first is yes:

1. "Tracked your food today?" → Yes / Not today
2. (only if yes) "Hit your targets?" → Yes / Not quite

Asking both flat invites garbage, because the second is unanswerable without
the first. Re-tapping "Yes" on the first keeps the second answer; switching to
"Not today" clears it, because the question stops applying. Both paths tested.

Ten days of dots underneath, not fourteen (Chris: "14 days is too much, lets
see 10 and go from there"). Three states that mean three different things: not
tracked, tracked but missed, tracked and hit.

**Deliberately outside the three daily habits.** Members are capped at three,
so making them spend a slot on food tracking would tax the exact behaviour
this is trying to encourage.

### Calendar order, which changed twice in a day

Chris: "I don't like how after the second day, you have to scroll down to see
your workout." By Thursday of a programme week today's session was the fourth
row down — and the targets card had just made it worse.

Final order: **the coach's note, today, the targets, then the rest of the
week.** Chris moved the note back above today after seeing today-first: the
note frames the whole week, so it reads before the day rather than
interrupting after it. Today still precedes the targets and every other day,
which was the actual complaint. Structured members only.

**Three handlers broke silently when today moved out of the day list**, and
testing found them, not reading:

- the per-day **+** button, delegated to `#calendar-day-list` — so the one day
  anybody actually adds to had a dead button
- `data-open-circuit`, `data-remove-scheduled`, `data-complete-scheduled` and
  `data-coach-cardio`, all scoped to that id

All now cover `#calendar-day-list, #calendar-today`. **Anything new bound by
that id needs both.**

A previewed week has no today in it, and neither does a programme that has not
started or has finished. The pinned block and its label simply hide and the
list is the whole week — verified on Week 3.

### Open

- **Admin's macro fields are UNTESTED against the real database.** Same
  caveat the settings wiring carried: it needs Chris signed in as staff
  saving targets, then a member account reading them back.
- HealthKit import, parked behind the native build.

## The duplicated habits (2026-10-19)

Chris: "If you check 10 push ups, all of the boxes for 10 push ups get
checked." His screenshot showed TEN rows in a list capped at three — three
"10,000 Steps", three "100oz Water", three "Outdoor Activity", one
"25 Push-ups" — and the footer underneath cheerfully reading "3 of 3".

### Root cause: LOCAL, not the server — first diagnosis was wrong

The first call was "removals never reached the server, so the pull handed
them back". Chris's own query killed it: every account had `habit_rows` equal
to `distinct_labels`, and his held four rows, not ten. **The server was
clean.** The duplication lived entirely in one browser's localStorage.

The ten entries also carried only FOUR distinct ids, which is how we know.
The push upserts on `(member_id, habit_id)`, so ten distinct ids would have
produced ten server rows; four means the same habits were appended repeatedly
under the SAME id. That also explains the reported symptom exactly — identical
ids share one checked state, so ticking one ticked all three.

The likely mechanism is the one fixed alongside it: habit handlers bound with
a document-wide `querySelectorAll`, which stacks a listener per render, so one
tap can call `addHabit` several times. Three stacked listeners on one click
gives precisely three identical entries, and `addHabit` had no duplicate
guard to stop it.

**The `replace` fix below is still correct and still shipped** — a removed
habit genuinely never deleted server-side, which is a real bug waiting to
bite. It just was not the cause of this one. Keep the two separate when
reading this back.

The all-boxes-check symptom was downstream of that: `isHabitChecked()` keys
off the habit id, so three rows carrying the same id all render checked. The
checking logic was never wrong — the list under it was.

**Same label, different id** is the second half. `readHabitRows()` in admin
computes `row.dataset.habitId || slugifyHabit(label)`, so a Habit Library row
edited without a stored id gets a NEW id for the same label. The table's
primary key is `(member_id, habit_id)`, so those are entirely different rows
as far as Postgres is concerned — which is how the same label survived three
times over despite the key.

### What hid it for so long

`"3 of 3 habits set — remove one to add another."` was a **hardcoded
string**, shown whenever the count was >= 3. Ten habits read as completely
normal. Nothing on that screen could have told anyone anything was wrong. It
now prints the real numbers — forced to a broken state it reads "5 of 3".

### The fixes

- **`myHabits` is a REPLACE store now**, and in `REPLACE_STORES` so a device
  that did not edit the list never fires a destructive push.
- **One carve-out, and it matters:** an empty server does NOT clear local
  habits for `myHabits`, the way it does for the other replacing stores. A
  brand new account has no rows yet and `loadMyHabits()` has just seeded three
  defaults — clearing those would hand a new member an empty habits card on
  day one. They are kept and marked dirty so they push up and become real.
- **`dedupeHabits()`** on load AND on pull, by LABEL as well as id. Label
  matters because the drifted-id case is invisible to an id check, and two
  rows reading the same thing are the same habit however they are filed.
- **Self-healing.** An account already carrying duplicates is repaired on the
  next load and the repair written back — no manual pruning. Tested by
  planting Chris's exact list (ten rows, drifted ids, same interleaved order):
  it collapsed to three and kept the auto-tracking flag on the steps habit.
- **`addHabit` refuses a duplicate** by id or label. It is the only line that
  can grow the list.
- **Habit handlers were bound with document-wide `querySelectorAll`.** That
  adds a listener to every habit button on the page each render, including
  ones in a container the render did not replace — so those stack and one tap
  fires several times. All three are scoped to their own container now.
- **`MAX_HABITS`** replaces four scattered literal 3s.

### Verified on a real account (2026-10-19)

Chris opened the app on the affected device. It healed to three, the
replacing push rewrote his rows, and the database came back
`steps-10k / water-100oz / pushups-25` at positions 0, 1, 2 — contiguous,
so the set was rewritten rather than patched. App and database agree.

Worth knowing for next time: **the local copy wins.** The heal marks the
store dirty and the push replaces, so editing habits directly in SQL is
pointless — whatever the app settles on overwrites it. Change them in
Profile → Manage your daily habits instead.

### Still open

The cap of 3 is enforced in the app only; nothing stops the database holding
more, which is how Chris came to have four. Chris confirmed 3 is the real
limit (2026-10-19) and deleted one by hand. If it ever needs to vary per
member it should become a setting rather than `MAX_HABITS`.

To survey everyone:

    select habit_id, label, position from member_habits
    where member_id = (select id from members where email = '...')
    order by position;

## Program tab order (2026-10-19)

Chris: targets below This Week's Workouts, Cardio Log at the very bottom.

Both training tabs now follow one rule from opposite directions — **training
first, targets after.** On the structured Calendar that is today's single
session pinned at the top with the card below it; on the rolling Program tab
the workout list IS the page, so the card sits under it.

**The Cardio Log block is MOVED between tabs at runtime, not duplicated** —
structured members have no Program tab, so the node is relocated to Home for
them (2026-08-19). It is positioned with a marker element,
`#workouts-cardio-slot`, so moving the section means moving the marker with
it. Move only the section and the next profile switch yanks it back to the
old position. Verified both ways after the change: rolling keeps it last on
the Program tab, structured still sends it to Home with its button intact.

## Deleting a programme (2026-10-19)

Chris: "I really need to be able to delete programs ... there has to be
double verification before deletion that nobody is current on the program."

**Archive stays the default.** It is reversible and destroys nothing. Delete
is the escape hatch for a programme that should never have existed.

### Half the guard already existed and nobody could see it

`members.program_id` carries **no ON DELETE clause**, so Postgres raises a
foreign key error if anyone is assigned. Correct, but it surfaced as a raw
constraint violation. The UI now says it in words instead.

### What dies, and what does not

Everything below the programme cascades: folders, workouts, schedule_slots,
benchmarks — **and `messages` for that programme, which is its group chat and
every message in it.** That one is easy to miss and irreversible, so the
confirm panel names it explicitly.

**Member history SURVIVES.** `completions.workout_id` is ON DELETE SET NULL
and the workout title is copied onto the completion when it is logged, so a
deleted programme leaves everyone's logged sessions intact. Progress does not
go blank. The panel says so, because the natural assumption is the opposite.

### The two guards

1. **A refusal, not a confirmation.** Anyone on the programme and there is no
   confirm field at all — just their names and "move them first". The check
   is **fail-closed**: if it cannot reach the server it blocks, because the
   one outcome worth being wrong about is deleting a programme out from under
   a member. Re-checked immediately before deleting, since the modal can sit
   open while someone is assigned elsewhere, and the FK error is translated if
   the database catches the race first.
2. **The programme's name, typed out**, over a panel listing what goes.

**Counted on the SERVER, not from `p.memberCount`.** That field is admin's own
local number — Burn Club's card reads 214, which is demo data, not real
members. The card's number is decorative; the guard's number is live.

### A const trap worth remembering

`PROGRAMS`, `FOLDERS` and `CIRCUITS` are declared **`const`** in
admin/data.js. The obvious `CIRCUITS = CIRCUITS.filter(...)` throws
"Assignment to constant variable" the first time anyone presses the button —
and `jsc` passes it, because that is a runtime error in code that parses
perfectly. They are spliced in place. Anything else pruning those arrays must
do the same.

**Verified end to end by Chris** (2026-10-19): refused on Burn Club, deleted
the test programme.

### Left undone

Deleting clears the server row and THIS admin browser's local state. Another
machine with admin open would still hold the programme in its own
localStorage until the content migration puts programmes on the server for
real.

## Admin deploys were invisible for ten minutes (2026-10-19)

Chris pushed the delete feature, refreshed admin twice, and saw nothing. The
code was live and correct; his browser was not being given it.

GitHub Pages serves **`cache-control: max-age=600`**, so for ten minutes a
browser answers from its own cache without asking the server at all. The
member app has been immune since 2026-10-12 because its service worker stamps
every request `?v=<CACHE>` — a bumped version is a URL no cache has ever seen.
**Admin had nothing equivalent**, so every admin deploy has been silently
delayed since the project began.

Admin now versions its own `app.js`, `data.js`, `supabase-client.js` and
`style.css` from **one string in its `<head>`**. BUMP IT whenever an admin
file changes; it only has to differ from last time.

Also bumped `sw.js`: it registers at `/burn-club/` scope, which **covers
`/burn-club/admin/` too**, so it was serving admin through a version stamp
from before the feature existed.

**A wrong turn worth not repeating:** `?v=2` on `admin/index.html` does
nothing for this. It busts index.html alone, and index.html referenced
`app.js` with no query string — so the stale app.js was still used. The
version has to be on the ASSET urls, not the page's.

## Rest as a block (2026-10-19)

Chris: "I am programing a workout with a 15 minute amrap, but I want them to
take a dedicated 2 minute rest between that and the next block. Need a button
for it, just with the option to pick time."

**This is a different thing from every other `rest` in the builder.** Those
are a NUMBER ON a block — seconds between that block's own rounds or sets.
This is a block in its own right, and it is the only way to put a gap
*between* two blocks.

Seconds, not minutes, because every other rest field in the builder is
seconds and one unit meaning two things is how 120 gets typed into a box
expecting 2. Defaults to 120.

**The player needed no new screen.** It already had a `rest` phase with a
clock and an "Up next" line, so a rest block pushes one of those. `upNext` is
resolved at build time from the NEXT block, falling back to "the end of the
workout" — a coach can legitimately finish on one.

**A rest never waits for Start.** `isNewBlockStart()` is true for a
standalone rest block, which would have put a Start button in front of a
break: pressing a button to begin resting, while the rest you are already
taking goes uncounted. Stepping back still pauses, because that is a
deliberate rewind.

### The bug this surfaced, and the fix worth keeping

Adding the type by hand threw `Cannot read properties of undefined (reading
'map')` the first time a rest block rendered — `blockExerciseList` mapped
`values.exercises`, which a rest does not have.

Four places in the builder were asking "does this block hold no exercises?"
and all four asked it as `blockIsCardioChoice(block)`. Four call sites is
four chances to forget one. They now share **`blockHoldsNoExercises()`**:
no exercise list, no "+ Add Exercise", no type dropdown, a static type label
instead. **Any future block type that holds nothing goes in there, not into
four separate conditions.**

## Burn Club Test, migrated from the export (2026-10-20)

Chris built the trial programme in admin and sent
`burn-club-programs-2026-10-20.json`. Five workouts migrated into `data.js`:
three circuits dated **Monday 2026-10-26**, plus October Warm Up and October
Cool Down with no date, so they sit in the Stretch & Core library and are
available from day one.

The other two programmes in that export (30 Minute Burn Test, Pregnancy) and
the Foundations: Week 1 orphan are **being deleted**, so nothing from them was
migrated.

### The export is missing two fields the member app cannot run without

`meta` and `color` are not in the export, and both are load-bearing on the
member side:

- `parseInt(circuit.meta)` is where the duration badge comes from, and
  `meta.split("·")[1]` is the focus line under the title.
- `color-${c.color}` is a CSS class; without it a card renders unstyled.

Admin does not store either one — it **derives** them at publish time from
the blocks. So rather than inventing values, both were produced by running
admin's own `estimateCircuitMinutes()` and `deriveWorkoutFocus()` against the
exported blocks in the live admin page. Anything migrated from a future
export has to do the same, or the numbers will not match what admin shows
Chris.

### What was checked before it went in

- 6 programmes, 56 folders, 199 circuits, 688 exercises parsed.
- All 29 exercise refs in the five workouts resolve to library ids.
- Exercise library diffed against `data.js`: **identical**, 688/688, nothing
  added, changed or removed. No exercise migration was needed.
- Rest blocks carry their seconds through (90s and 120s).
- `data.js` parses; `CIRCUITS` is 118.
- Phase queues build for all five workouts.
- Availability reads `scheduled (week of 2026-10-26)` for the three circuits
  and `always` for the warm-up and cool-down.
- With the clock faked to Mon 26 Oct, all three appear in This Week's
  Workouts with the derived meta, and the two library pieces stay in Stretch
  & Core. Before that date This Week's Workouts is correctly empty.

### The id is deliberately ugly

`burn-club-test-1791470187441` is the id admin generated and it was **not**
tidied. It is the key the workouts in `data.js` reference and the key every
member row will carry. Renaming it here would desync this from admin, which
still holds the long id and would hand it back on the next export.

### Rolling, so the date is the schedule

`scheduleType` is `rolling`, so there is no `duration_weeks` and no
`schedule_slots` — a rolling programme has no day-by-day template. Its
workouts surface from `availableFrom`, which is the only reason the three
circuits are dated to a Monday.

### `supabase/21-burn-club-test.sql`

One row in `programs`, for one reason: `members.program_id` is a foreign key,
and without it the member modal refuses every assignment with "violates
foreign key constraint members_program_id_fkey" — the error Chris hit on
2026-10-13. The workouts themselves still live in the bundled `data.js`;
this file is not content migration.

### Open: Burn Club Test has no benchmarks, and testers will see three

Found while checking this, **not introduced by it**. The programme carries no
`benchmarks` array. Two things combine badly:

- `syncBenchmarksToMemberApp()` filters to programmes that *have* benchmarks,
  so Burn Club Test is never in the bridge payload.
- `loadProgramBenchmarks()` only replaces `BENCHMARKS` on a real match, by
  design — "a bridge that was never written shouldn't wipe the seeded demo
  list". With no match it keeps `BENCHMARKS_SEED`.

So a real tester's Progress → Benchmarks shows **The Gauntlet, Sprint 500m
and Endurance Test** — three benchmarks that are not in their programme. The
*results* are demo-gated and will be empty, so it reads as three untouched
benchmarks rather than fake history, but they are still the wrong three.

It is also worth noting the bridge is `localStorage`, written by admin in
Chris's browser. It never reaches a tester's phone, so even a programme that
*does* have benchmarks gets the seed on a real device. Benchmarks are the
next thing after programmes that wants to come off the bridge and onto the
server.

## Benchmarks, and self-testing (2026-10-21)

Chris asked how a push-up test, a 1 mile run or a 500m sprint would ever work,
since none of them is a workout the builder can express: "do we need to build
a new type of workout called a 'test'?"

**No.** The gap was never a workout type. Every score type except time scores a
whole workout, and the app cannot pace a mile run at all — wrap one in the
player and you get a screen saying *go run* over a timer nobody looks at. What
was actually missing is that **a benchmark with no workout attached had no way
to be performed or scored**. That is a button.

### Tapping a benchmark card does one of two things

Decided by whether any workout in the member's own program is tagged with it,
which is data that already existed (`isBenchmark` / `benchmarkId`):

- **No workout tagged** → a small overlay: type the number, save, gone.
- **A workout tagged** → "retesting runs the full workout", then straight to
  that workout's detail screen, where Start already lives. The score is asked
  for at the end by the prompt that was already there, so there is one prompt
  rather than two that could disagree.

Chris, 2026-10-21: *"Say you click on 500 m run, I'd like to build a little pop
up screen that allows them to enter there, save and then it goes away. But if
they want to self test an amrap gauntlet for example, it wouldn't just be a
number to enter, it ask them if they want to retest then would pop up to the
actual workout where they can press start and go."*

The card says which — "Log result ›" or "Retest ›" — because a card that acts
has to say so, and the two actions are genuinely different.

`circuitForBenchmark()` is scoped to the member's own `programId`. Two programs
can tag their own workouts against their own benchmark ids, and a member must
only ever be sent to theirs.

### Benchmarks are now BUNDLED, which is a correction

They used to reach the member app only through admin's `localStorage` bridge,
with a hardcoded demo list as the fallback. **That bridge is written by admin in
Chris's browser and never reaches a member's phone**, so every real member saw
the fallback: three benchmarks that were not theirs. Burn Club Test, which has
none, would have shown all three of Burn Club's.

They now live in `PROGRAM_BENCHMARKS` in data.js, keyed by programId —
arriving the way content already arrives, costing a push to change, exactly
like `CIRCUITS`. The bridge still *overrides* where it exists, so editing a
program's benchmarks in admin previews them on that machine without a push.
A program that is absent from the map has no benchmarks, and that is a real
answer rather than a gap to fill with someone else's.

When admin content moves to the server this moves with it.

### Score types: reps added, weight deliberately refused

`rounds` and `reps` are the same number counted differently — more is better,
only the word changes, which is why admin's picker had always lumped them
together as one option. But the member's card then printed "42 rounds" on a max
push-ups test. Split, so the card can be honest.

**`weight` is in the server's check constraint and is not offered.** Three
reasons, the second being the real one:

- It is the wrong shape: every other type scores a whole workout, weight scores
  one lift.
- **It already exists.** Personal Bests track weight per exercise, and Chris
  decided on 2026-09-04 that *"this program isn't necessarily about breaking
  PRs... that shouldn't be the goal of each workout"* — which is why they are
  member-curated instead of a wall of numbers. A weight benchmark is a 1RM
  test, which is a PR with a schedule on it, and it would put the same number
  twice on one page, one of them deliberately quiet.
- It forces the unit decision the player has avoided: the field just says
  "Weight used", and only the health profile says lbs.

If a strength re-test is ever wanted, it leans on Personal Bests. It is not a
fourth score type.

**A bug this nearly caused:** `best` was computed as `scoreType === "rounds" ?
max : min`. Adding reps would have quietly taken the MINIMUM of a reps
benchmark. Direction now comes from `benchmarkLowerIsBetter()`, which asks the
question that actually decides it, and only `time` answers yes.

Score type is also editable now. It wasn't, so a benchmark created with the
wrong one could only be fixed by removing it — which untagged its workouts and,
once results live on the server, would have taken every member's history.

### The AMRAP counter counted, then asked again

The player tallies rounds behind the "+ Add Round" button for the whole block.
The benchmark prompt then **blanked the field** and asked the member to retype
it from memory — on a benchmark AMRAP, the one number the entire test is about.
It is prefilled now, and still editable, because a miscount is the member's to
correct.

Only prefilled when the workout has exactly ONE amrap block. With two, "the"
round count is ambiguous, and a guess sitting in the box is worse than an empty
one.

**And the counter was per-session, not per-block.** `amrapRounds` was reset in
`start()` and nowhere else, so a workout with two AMRAP blocks carried the first
block's count into the second and kept adding. No workout has ever had two, so
it was latent — but it is a count, and a count that silently belongs to the
wrong block is exactly the kind of thing nobody notices until a benchmark
depends on it. Now `amrapRoundsByBlock`, keyed on `blockIndex`, with +1 and −1
both routed through `bumpRounds()` so the stored number and the number on
screen cannot disagree. An in-flight resume record from the old shape is mapped
onto its only AMRAP block.

### Deleting a benchmark keeps the results

Chris: *"Keep the workout data. only thing that gets deleted should be the view
of that specific benchmark from the progress page, and likely replaced by
another one."*

`benchmark_results.benchmark_id` was `on delete cascade`, so removing a
benchmark in admin would have wiped every member's history for it — and admin's
own warning said members keep their results, which was true only by accident,
because admin never touched the server table.

`supabase/22-benchmarks.sql` changes it to ON DELETE SET NULL and copies the
benchmark's **name** onto the result at save time, so a result can still say
what it was a result for. Same decision, same shape, as
`completions.workout_id`.

### When the test took place

Chris, 2026-10-21: "can we add a button on the benchmark that tells them when
this test took place?" A score with no date behind it can't be read — "8
rounds, +2 since your first test" means something very different if the 8 was
last week or two years ago.

Done in two places rather than as a second button on the card, because the
cards are a 3-column grid about 100px wide on a phone and two tap targets in
that width is fiddly:

- **On the card**, under the score, the date the BEST was set — not the
  latest, because the best is the number printed above it.
- **In the tap overlay**, which already existed, the full history: every
  result newest first with the best marked. That answers the harder question
  too, which is whether they have been retesting at all and how long it has
  been. The list scrolls rather than growing the card, so a member two years
  into retesting gets the same shaped popup as one on their second attempt.

**The cards are denser now** — name, format, score, date, delta pill, action.
It still holds at 375px and the three columns stay aligned. If it ever needs
cutting, the delta pill is the one to go: "+2 rounds since your first test" is
derivable from the history list that is now one tap away.

### The empty state exists because of a colour decision

A program with no benchmarks rendered an empty blue card: a title and nothing
under it. Hiding the card is not the answer either — it is the blue one Chris
deliberately put between the two white ones on 2026-10-18 ("the card that can
take a colour"), and removing it leaves two plain cards butted together, which
is the exact problem that placement solved. So: an empty state inside the card.

### For the trial

Burn Club Test gets **one** benchmark, 500m Sprint, scored by time and
self-logged — the example Chris named himself. Nothing in the program is tagged
as a benchmark, so the retest path is not exercised by the trial.

**Still open:** which Burn Club Test circuit to tag, and what to call it, if
Chris wants testers to try the retest path too. That is Kelly's content call.
Tagging it is `isBenchmark: true` plus a `benchmarkId` on the circuit in
data.js, an entry in `PROGRAM_BENCHMARKS`, and a row in `benchmarks`.

## The laptop (2026-10-22)

Feedback plus competitor research: a lot of women training at home bring a
laptop into the space rather than propping a phone. Bigger screen, nothing to
balance, phone stays free. Chris: "This is mainly to be a player, and whatever
is needed to get the person from logging on, and getting to/starting the
workout. that is all i care about right now."

**The website already existed.** The app is served over HTTPS at a URL; a
laptop could always open it. What it GOT was a 402px drawing of a phone,
bezel and all, floating in the middle of the window — about four inches of app
on a fifteen inch screen.

### Not a second codebase

Two builds means every feature built twice, and the player alone has had months
of iteration. Auth, sync, Supabase, the service worker and all the content are
shared. A separate desktop app duplicates all of it to serve the same product
on a bigger screen. One codebase, one media query.

### Stretching does not work, and that is measured

With the bezel removed and nothing else changed, the superset player at 1440px
wide: videos letterboxed with the aspect ratio shot, exercise names and their
rep counts a foot apart at opposite edges, a 1400px-wide button, "Up next"
stranded at the bottom with a dead zone above it. **Nothing broke** — every
screen still worked — but "make it responsive" is not a flag to flip.

### Why 640 and not wider

The app is designed at 402x860. **A laptop viewport is roughly 650-900 tall**,
so there is no room to grow vertically — the only axis with slack is width, and
using it properly means a two-column player, which is a real design job and was
explicitly deferred. 640 is as wide as the phone-shaped layout stretches before
it reads badly.

So Phase 1 is: same layout, about 60% bigger, filling the height, no toy bezel.
**The bigger win still needs the two-column player.** Don't let anyone think
this was that.

### The two things that actually needed fixing

**Video frames were fixed heights** — 180px for the single demo above a
straight set, 170px per card in a superset pair. Right at 402 wide, letterbox
strips at 640, and `object-fit: cover` then crops the lift out of the middle of
the frame.

Now `aspect-ratio: 16/9` (the clips are 1280x720) with the cap on **width**,
not height. Capping height fights aspect-ratio: the frame stops at the cap,
keeps its full width and is a letterbox again. Capping width lets it shrink
whole, so the ratio always holds.

Two different caps, because the two sit differently: the single demo has the
column to itself (32vh), the superset pair is already half-width each (18vh).
18 is not arbitrary — at 650px tall, anything more pushes "Up next" off the
bottom, and 650 is what a 13-inch laptop with a browser toolbar actually has.

**The demo strip is a swipeable carousel on a phone** — each card 82% of the
width so one and a bit show and you flick. There is no flicking on a laptop and
there is room for the pair, so on desktop it stops scrolling and lays out side
by side, wrapping, so a superset of four becomes 2x2 rather than four cards
nobody can see.

### Verified

All eight block types, every phase kind (sets, work, superset, amrap, emom,
rest, cardio-choice, log-weights): no horizontal overflow at 1440x900. Nothing
scrolls at 1366x650. **The phone layout is byte-for-byte unchanged** — same
carousel, same 170px cards, next one peeking.

### The surround, and the frame

Chris, same day: make the unused space either side read as branding, "and
depending on how it looks, add a frame to the player so it seems the build was
more intentional than just a repurpose of the app."

**The field is deep, and that was decided rather than chosen.** The same
melting-smiley artwork is already the watermark behind the Workouts card, and
the note there records that it reads as a watermark "on a solid blue fill" and
looked like "a grey smudge" at the same opacity over a pale tint. A light
surround would have reproduced that smudge at ten times the size. It also
suits the room: a laptop a few feet away, often with a window behind it, so a
dark field throws less glare and the light panel is what the eye goes to.

**Two marks, one per side, mostly off the edge.** First pass was 112vh at 38%
off with 0.07 opacity, and you got two near-complete faces — eyes, smiles, the
lot — competing with the real logo on the login card. Bigger (150vh), pushed
further out (55%) and fainter (0.045) leaves a fragment, the drips and part of
a smile, which is texture rather than a second logo. Inverted to white because
the PNG has #172A3A baked in and would be invisible on this fill.

**The frame is conditional, and that is the whole trick.** Rounded corners and
a margin are what stop this reading as the phone build stretched to fit — but
they cost vertical space, and vertical space is the one thing a laptop has
none of. So the panel only lifts off the edges above 780px of height. Below
that it stays full bleed and keeps every pixel for the workout.

**Dark mode needed its own field.** The app goes to #1E2237 in dark, which is
darker than a surround built from --deepblue and --ink — so the panel became
the dark thing in a lighter room, which is backwards. Dark mode gets a deeper
gradient taken down past the app, and the marks come back slightly since they
have less to hide against.

`body { overflow: hidden }` on desktop is safe: every screen scrolls inside
itself, which was checked on Progress (1597px of content in a 752px screen,
scrolls internally, body does not).

### A phone turned sideways (2026-10-23)

**iPad was never the problem.** Measured on the live site: it re-centres and
re-fits its height on rotation, nothing is cut off, the button and "Up next"
stay visible in both orientations. It just does not USE the landscape width —
640px column with 270px bands either side on a 10.9", 363px on a 12.9". Since
the surround landed, that reads as deliberate rather than stranded.

**iPhone landscape was broken, and had always been.** Every iPhone on its side
is WIDER than 441px — 852 on a 15 Pro, 932 on a Pro Max, 667 on an SE — so on
width alone they all took the desktop branch and got a 640px column in a window
375-430px tall. Measured: the player overflowed by 177-222px, "Up next" fell
below the fold, and the demo videos shrank to 120x68.

It was no better before the desktop branch existed: the old fixed 402x860 frame
in a 393px-tall window just scrolled the page and showed a slice of a phone.

**The guard.** The phone layout now applies to narrow OR SHORT —
`(max-width: 440px), (max-height: 499px)`. 500 is above every iPhone landscape
height with room to spare (440 on the largest, and Apple keeps growing these)
and well below every iPad landscape height (744 on a mini, the smallest).

**The two conditions must stay mutually exclusive AND exhaustive.** Merely
excluding short-and-wide from the desktop branch would drop it through to the
base `.phone-frame` rule — the fixed 402x860 — which is the broken thing both
branches exist to replace.

Two things the guard exposed, both now fixed for that zone only:

- The demo frames' fixed 170px height is right in a 402px column and a 3.9:1
  letterbox at 852 wide (a card came out 666x170). Sized off viewport HEIGHT
  there instead, which is the dimension actually short. The strip still scrolls
  horizontally, because a sideways phone is still a phone.
- `fitPlayerHeading()` shrinks to fit the WIDTH, and a phone on its side has
  width to spare — so "Set 1 of 4" stayed at the full 39px on a 393px-tall
  screen, eating a sixth of it. The ceiling drops to 26 below 500px tall. The
  existing resize listener already re-runs the fit on rotation.

It still scrolls at 393px tall — header, heading, two videos, the exercise
list, the button and "Up next" are never going to fit — but the button is
`position: sticky; bottom: 0`, so it follows you down and stays reachable.
That is the bar this was built to: **rotation is unhelpful, not broken.**

**The real answer is to lock the phone build to portrait** when the native app
ships — one key in Info.plist, and what most fitness apps do. Nobody
deliberately trains holding a phone sideways; this is accidental rotation.

## Later: a landscape player (logged 2026-10-23)

Chris, 2026-10-23: "eventually, it is worth making just the workout player able
to go into landscape mode, if it can be done. Project for later, so log it
away, but something to think about."

Scope is **the player only** — the same instinct as the laptop: the player is
the thing worth building for a different shape, and nothing else is.

**This is the same job as the laptop's two-column player, not a second one.**
An iPad in landscape is 1180x820. A laptop is 1280x800. They are very nearly
the same viewport, and a phone on its side is the same SHAPE at a third of the
size. One landscape layout — video and clock on one side, the exercise list and
controls on the other — serves all three. That is a much better argument for
doing it properly once than any of the three cases made alone.

What would have to be decided when it is picked up:

- **The phone version is not just a smaller iPad version.** At 393px tall there
  is room for roughly one video and one row of controls. Something has to go,
  and choosing what goes is the actual design work.
- **If the phone build is locked to portrait** (above), a landscape player
  means unlocking rotation for one screen and re-locking on exit. That is
  normal on iOS — video players do it — but it is app-level behaviour, not CSS,
  so it cannot be prototyped in the web build.
- The web build can do landscape today with a media query, so the iPad and
  laptop halves are reachable without waiting for the native app.

## Keeping the screen on (2026-10-22)

The app had **no wake lock at all**. On a phone that mattered less because a
phone gets picked up; a laptop sitting untouched through a 90-second rest dims
and then locks.

Bracketed by `startHeartbeat`/`stopHeartbeat`, which already mark exactly the
span where a workout is live — `start()` turns both on, `finish()` and `exit()`
turn both off. No new lifecycle to keep in sync.

**Every call is best-effort and silent.** The API is missing in some browsers,
and where it exists the request *rejects* when the page is hidden or the
battery is low. Neither is worth a dialog mid-set, and the workout runs fine
without it.

**The browser drops the lock whenever the tab is hidden and does not give it
back.** Without re-taking it on `visibilitychange`, one tab switch during a
workout silently ends it for good. Re-taking is keyed on `Player.heartbeatId`
rather than on the player screen being visible: the heartbeat is the one flag
that means a workout is actually running, so a member reading Progress between
sets doesn't have the lock pulled out from under a live session.

**Not verified end to end.** The built-in browser pane denies the permission
outright — `NotAllowedError: Wake Lock permission request denied` — so what is
proven is that the rejection is handled and the workout runs normally without
it. That it actually holds the screen on needs a real laptop.

## The two trial weeks, migrated without schedules (2026-10-26)

From `burn-club-programs-2026-10-26.json`: FIT & FUNCTIONAL TEST WEEK (6
workouts) and 30 MINUTE BURN TEST (4). Both STRUCTURED, duration 1 week.

### They have no schedule, and that is not a migration fault

Both programmes have **seven rest days and zero workouts assigned**. The
contrast in the same export makes it unambiguous: Fit & Functional has 48
workout slots, 30 Minute Burn has 40, these two have none. Admin's own copy
says why — "every day starts as a Rest Day until you assign workouts" — so the
Schedule step was simply never done.

**A member on either programme today sees a rest day every day.** The workouts
exist and are unreachable.

Chris asked for them to be migrated anyway (2026-10-26), which is the right
call: the content lands now, and filling the schedule later is a small separate
import rather than redoing the whole thing. `SCHEDULE_TEMPLATES` holds seven
rest days for each, which is faithful to what admin actually contains.

### Structured programmes do not resolve like Burn Club Test did

Burn Club Test was **rolling** — workouts surface from a date on the circuit
(`availableFrom`). These are **structured**: workouts surface from the member's
own `start_date` plus a day offset, driven by the schedule. So:

- None of these circuits carry `availableFrom`, and none should.
- Every member needs a `start_date` as well as a `program_id`. A structured
  member with no start date hits a dead-end screen.

`workoutsForSlot()` first looks for circuits whose `slotId` matches, then falls
back to a direct id match. Fit & Functional uses the first path — its slots
hold a BASE id and the real circuits are `<base>-home` / `<base>-gym`. These
trial workouts have no variant, so they take the fallback and their slot's
`workoutId` is simply the circuit id verbatim. **Verified by simulating a
filled-in schedule: all six F&F Test workouts resolved 1:1.**

### The export is lossy in the same two ways as last time

`meta` and `color` are absent — derived by running admin's own
`estimateCircuitMinutes()` and `deriveWorkoutFocus()` against these exact
blocks in the live admin page, with colour rotating `LIVE_CARD_COLORS` the way
publishing does.

**And `programId` is absent on every structured circuit** — 187 of 203 carry
null. They are linked to a programme only through their folder.

Correction to what I first wrote here: I said the folder's programme was null
too and that I recovered it from the id prefix. **That was wrong — I queried
the wrong key.** Admin's folders carry `program`, not `programId`, and it is
populated correctly:

```
{"id": "fit-functional-test-week-1792947605130-week-1", "name": "Week 1",
 "program": "fit-functional-test-week-1792947605130"}
```

The prefix happens to agree, so the migrated result is the same either way —
but anything reading a future export should use `folder.program` rather than
trusting the id's shape, which is a convention and not a guarantee.

### Verified

All 10 build a phase queue (3-33 phases), **zero unresolved exercise
references** out of 122, `data.js` parses, CIRCUITS 118 -> 128.

### Admin can import now (2026-10-26)

Admin could always export and never import, which is what stranded content on
whichever machine built it. There is now an **Import File** button beside
Export All on the Programs page.

**Strictly additive.** It adds programmes, folders, workouts and exercises
whose id this browser does not already have, and touches nothing it does. That
is the whole design, not caution: a replacing import is precisely the operation
that would wipe the other machine's work, which is the problem it exists to
solve. An id already here is left alone even if the file's copy is newer — to
take the file's version, delete yours first and import again.

A schedule is only taken for a programme being **added**, for the same reason:
overwriting the schedule of a programme already here would silently discard
days somebody filled in.

**It does not publish.** Importing means "I now have this content"; publishing
means "members should see it". Keeping them separate stops an import quietly
pushing someone else's half-built week at live members.

Verified against Kelly's real 2026-10-26 export: +2 programmes, +2 folders,
+10 workouts, 0 exercises (all 688 already present), **193 existing workouts
untouched**. Run a second time it reports "nothing to import" and changes no
counts. `openScheduleView()` builds for an imported programme.

This does not remove the need for the content migration — two people editing
the same programme still have no merge, and last import still wins. It removes
the need to hand-carry a file through me.

### Scheduled, and imported (2026-10-26)

Chris imported Kelly's export into his own admin with the new Import File
button, scheduled both weeks there, and exported again. Those schedules are now
in `SCHEDULE_TEMPLATES` verbatim.

| | Mon 26 | Tue 27 | Wed 28 | Thu 29 | Fri 30 | Sat 31 | Sun 1 |
|---|---|---|---|---|---|---|---|
| F&F TEST WEEK | SHOULDERS/ABS | HAMSTRINGS/GLUTES | CHEST/TRICEPS | BACK/BICPES | QUADS/GLUTES | CIRCUIT | rest |
| 30 MIN BURN TEST | SHOULDERS/ABS | HAMSTRINGS/GLUTES | rest | CHEST/TRICEPS | QUADS/GLUTES | rest | rest |

Day 1 is the member's own `start_date`, not a calendar date, so a tester set to
start 2026-10-26 gets that Monday column. **Verified** by faking the clock to
Monday: every slot resolved to a real workout, and Home read "Week 1 · Day 1 /
0 of 6 Done This Week / Today SHOULDERS/ABS".

A false alarm worth recording so nobody re-chases it: Home's text appeared to
contain "You finished Fit & Functional" on day 1. The completion card is
`display: none` there — `textContent` returns hidden elements too, so the
scrape was reading stale invisible DOM left over from switching programme
in-session. Check `offsetParent` or the element's own display, not textContent.

### Archiving a programme does nothing to members

Chris archived Burn Club rather than deleting it, to get the `block-*` test
workouts out of the way: "i think that will be good enough."

**It isn't, technically.** The member app has no concept of programme status —
there is no `PROGRAMS` array in data.js and nothing reads `archived` anywhere
on that side. Archiving is an admin-only filter. The 17 `burn-club` circuits in
data.js, which are mostly the one-block demo workouts, would still show to any
member on Burn Club, and they are dated to the current week.

It does not matter for the trial, because every tester is on one of the two
structured trial weeks and nobody is on Burn Club. It will matter the moment a
real Burn Club member signs in — which today includes
chris@worthitcandy.com.

### The member modal: first/last names, and a start date that fills itself (2026-10-26)

Two things Chris hit while setting up the six testers.

**Name is two fields now.** It was one box, split on whitespace at save time.
Editing an existing member splits on the LAST space rather than the first —
"Mary Anne Clarke" is a two-word first name far more often than a two-word
surname in this membership.

**Program Start Date moved to sit directly under Program.** It was in the
Staff Only group at the bottom, separated from the thing that makes it
required by the whole of Member Since, Badge, Habits, Health Profile and Macro
Targets. Assigning a structured programme meant scrolling past all of that to
set the one field that programme now needs.

**And it fills itself.** Picking a structured programme puts the next Monday in
the box — or today, if today is Monday. Two reasons it is Monday and not
today-whatever-day-it-is: day 1 of a schedule IS the start date, and every week
in this app begins on Monday, so a Wednesday start spreads "Week 1" across two
calendar weeks and makes the week-by-week view read wrongly from then on.

**It only ever fills a BLANK field.** Someone editing an existing member has a
start date already anchoring real completions; recomputing it because the modal
was opened would silently move their whole schedule.

Forgetting this field is not a cosmetic miss — a structured member without a
start date lands on the same dead-end screen as one with no programme at all,
which is why it is now hard to leave empty rather than merely closer to hand.

### The Reps field holds words now (2026-10-26)

Chris writes "8 each leg" in Reps for single-limb work. The box saved it, and
reopening the workout showed 0.

`parseRepsField()` split on commas and did `Number(parts[0]) || 0`.
`Number("8 each leg")` is NaN, and `NaN || 0` is **0**. The straight-sets Reps
box was `type="number"` as well, so the text could not even be typed there.

**The fault was not that it rejected text — it was that it did so silently.**
Typed, saved without complaint, came back as zero. Nobody would have found it
until a member saw "0 reps" mid-workout.

The rule, Chris's: **a bare number gets the word added, anything else prints
verbatim.** "8" reads "8 reps"; "8 each leg" reads "8 each leg", because
appending the word gives "8 each leg reps". One helper, `repsLabel()`, used by
every place the member app shows reps — superset rows, straight-set rows, AMRAP
and EMOM rows, the player's reps pill, "Up next", and the block summary.

**Nothing arithmetic depended on reps.** `estimateBlockSeconds()` counts a flat
30 seconds per exercise and never reads it, so there was no duration to break.
A numeric SCHEME (10,8,8,6) is a separate field and is untouched.

It also makes rep ranges work as a side effect: "8-10" now reads "8-10" rather
than collapsing to 8.

**Still plural at one.** "1" reads "1 reps", which is what it did before — left
alone deliberately rather than quietly changed alongside a requested fix.

**Cue is still the better home for a qualifier that is not a count.** It renders
as `Name — cue` everywhere the exercise appears, including under the demo video
and in Up next. Reps-with-words is for when the count itself needs the words.

### A set is 45 seconds now, not 30 (2026-10-26)

Chris: "we have found that is closer to what the average person takes,
especially with all of the natural breaks we take." The old 30 counted the set
and nothing around it — picking the weight up, finding position, the pause
before starting.

It is `SECONDS_PER_SET` in admin now rather than two loose 30s, and it only
affects blocks with **no clock of their own**: supersets and straight sets. An
interval reads its real work and rest; an AMRAP, EMOM, cardio choice or rest
block IS a duration. None of those moved.

**The ladder's 20 was deliberately left alone.** A ladder's steps get shorter as
it climbs, so its per-step figure was never the same number as a straight set's
and is not what Chris changed. Flagged rather than moved in sympathy.

**Every migrated `meta` had to be re-derived.** Those strings are baked into
data.js at migration time, so changing the constant in admin alone would have
left the member app showing the old numbers forever while admin showed the new
ones. All 15 trial circuits were rebuilt from the 2026-10-26 (4) export with
the new rule.

### What the change actually did

The trim Chris did matters more than the constant. 30 MINUTE BURN TEST had a
55-minute session in it; he cut blocks from three of its four workouts, and
even at 45s per set the whole programme now reads **30 / 25 / 25 / 25** — a
programme called 30 Minute Burn that is finally under thirty minutes.

FIT & FUNCTIONAL TEST WEEK went the other way, as expected: 45 / 55 / 50 / 40 /
50 / 25 across its six days.

### Re-migrating is a block replacement, not a line edit

Worth recording because the first attempt failed. Splitting the CIRCUITS array
text on brace depth does not work — comments and strings carry braces and
brackets, so the depth counter desynchronises and only 5 of 15 target entries
were found. Both migrations had gone in as contiguous blocks under header
comments, so the reliable move is to replace from the first header to the
array's closing `];` wholesale. Keep future migrations in labelled contiguous
blocks for the same reason.

### The programme cards counted nothing (2026-10-26)

Chris asked whether the member counts on the programme cards were stale because
of the admin/server gap. **They were not stale — they were never connected.**
`memberCount` is a value typed into admin/data.js once (Burn Club said 214) and
nothing has ever updated it.

The live number was already loaded: `loadRealMembers()` fills `MEMBERS` from
the server with each member's `program_id`. The card simply read the wrong
field. Admin even had the right pattern already — `membersOnProgram()` queries
the server for the delete guard, with a comment saying "that field is admin's
own local number".

Counting needs no "active members only" rule, because deactivating nulls
`program_id` via the trigger in 24-deactivate-clears-program.sql, so a
deactivated member leaves the count on their own.

**A dash, not 0, before the first load**, so "nobody is on this" and "we have
not asked yet" do not look identical. Hiding that difference is what the
invented 214 was doing.

`activityPopulation()` still reads `memberCount` for its activity percentages.
Left alone deliberately — changing two things that use the same field on the
morning a trial starts is how you lose track of which one moved.

### The inbox sorts unread to the top (2026-10-26)

It rendered in whatever order `CONVERSATIONS` held, which is creation order. A
member who messaged this morning could sit below one who last wrote in August,
and the only cue was a dot you had to go looking for.

Now: **unread first, then most recent.** Recency comes from the message's
POSITION in `MESSAGES` rather than a timestamp — the array is loaded in
`created_at` order and the only time on a record is a display string like
"2:14 PM". A thread with no messages sorts last.

There is an **All / Unread** filter above the list too, with live counts, for
when the inbox is long enough that "first" still is not far enough up.

### "Is this message mine?" was asked by proxy, five times (2026-10-26)

Chris: on the member side, sent and received messages were appearing on the
same side in the same colour. His screenshot showed every bubble blue and
right-aligned, including replies he had just sent from admin.

The renderer was fine — fed a staff message and a member message with
different ids it produced grey-left and blue-right correctly. The fault was
the question being asked: `m.senderId === CURRENT_MEMBER.id`.

**That is a proxy for "did I write this", and it breaks when a coach is signed
into admin as the same account they are messaging.** The ids match, so the
coach's own reply comes back styled as the member's. Chris was testing with one
account on both ends, which is exactly that case.

Worth knowing it would NOT have hit a real tester: Kelly's uuid differs from
each member's. But the proxy is wrong on its own terms, so it was replaced
rather than explained away.

**`messageIsMine()` now answers it once.** In a DM, `isStaff` decides — there
are two participants, so "not staff" IS "me". In a group the id comparison
stays, because "not staff" there includes every other member. An unknown
conversation falls back to DM semantics, the safer default: a staff message
wrongly treated as the member's own goes unread and unseen, while the reverse
merely shows a dot.

**It was never only cosmetic.** Five places asked the same question, and three
of them were about unread state — the badge count, the per-conversation dot,
and the mark-read-on-open pass. In the same situation a coach's reply would
never have counted as unread at all.

### A comma in a selector cost the calendar every handler it had (2026-10-26)

First tester feedback of the trial: on a structured programme, tapping a future
day anywhere brought up "Log Cardio Activity", and tapping the scheduled
workout did nothing.

Both from one line:

```js
const calendarScopes = "#calendar-day-list, #calendar-today";
document.querySelectorAll(`${calendarScopes} [data-open-circuit]`)
```

That expands to `"#calendar-day-list, #calendar-today [data-open-circuit]"`.
**A comma separates a selector LIST**, so the attribute only qualifies the last
entry. The first selector is a bare `#calendar-day-list` — the container.

So each of the four bindings attached a listener to the day-list container
itself, firing with `undefined` because the container carries none of those
attributes. `openCardioLogModal(undefined)` opens the modal with no date, which
is the tester's first symptom. And the workout buttons INSIDE that container
never got a listener, which is the second.

It also leaked: the container persists across renders while its children are
replaced, so every re-render added four more listeners to it. One click was
firing 41 pairs by the time it was traced.

**The irony is that the comment above it bragged about covering both
containers**, which was the right intent — the implementation just could not
express it. They are bound by searching inside each container now, a shape
that cannot make this mistake.

Worth remembering when scoping a query to two roots: build the selector per
root, or the attribute silently applies to one of them.

### Members can move a workout to another day (2026-10-26)

From the same tester feedback. Chris gave two reasons, and they are different
shapes: a member who misses a day should not have to skip it, and "some people
can't do Mondays, so they move their Monday workout to Sunday each week."

**Only the first is built.** A one-off move is useful immediately. The standing
"never Mondays" case is really *shift my whole schedule*, which is a different
control — otherwise that member drags a workout every week for eight weeks.

**No new table.** A move is a row in `scheduled_items`, the member's own store,
with `kind = "moved-workout"` and the programme day in its free-form `payload`.
That store already syncs, so a move follows the member between devices with no
SQL to run.

**Keyed on the programme DAY, not the original date.** The day is what the
schedule template is written in; a date is derived from the member's start date
and would go stale if that were ever corrected.

Chris's rules:

- **The destination doubles up.** Nothing is displaced or swapped. A day
  already holds several items, and shuffling the rest of the week is a surprise
  nobody asked for.
- **Never onto a past day**, but a MISSED workout can come forward from one —
  which is the main case. Backdating a workout you did not do is logging, not
  scheduling.
- **This week or next**, so a session cannot be pushed into December and
  forgotten.
- Choosing the day it started on removes the override rather than storing a
  move to nowhere, which is how a member puts it back.

The day it left says "Moved to Thu, Oct 29" rather than "Nothing scheduled",
and the workout carries "Moved from Sun, Oct 25" where it lands.

**One bug this introduced and caught:** `scheduledItemsOnDate()` returned
everything in the store for a date, so a move rendered as the member's own
cardio — a green card reading "undefined · Tap to complete". It filters to
cardio explicitly now. Worth remembering when adding a third kind to that
store.

### Two things the move handle broke, and a trap worth remembering

**Spacing.** Day-item gaps were a chain of adjacent-sibling margins —
`.calendar-item-btn + .calendar-item-scheduled` and four more like it. Putting
each workout in a wrapper meant the coach's cardio no longer FOLLOWED a
`.calendar-item-btn`, so it lost its gap and sat flush against the workout
above. Replaced with one `.calendar-day-items` container that spaces its own
children, which cannot be broken by changing what one of them is wrapped in.

**Width.** The handle took its width out of the workout's own row, so workouts
stopped short while the cardio card ran full width. The day reserves a gutter
now and the handle sits in it, so every card on a day shares a right edge
whether it has a handle or not.

**And a trap: `\u2715` written as an escape in an HTML file is literal text.**
The move picker's close button showed the characters `\u2715` instead of ✕.
The move handle beside each workout survived the same mistake because it lives
in a JS template literal, where that IS an escape sequence — which is exactly
why the error was easy to miss.

**Related, same cause, worse symptom:** an HTML comment inside a template
literal cannot contain backticks. A comment added while fixing the spacing
quoted a CSS selector in backticks, which closed the literal and took the
whole file down with `SyntaxError: Unexpected token '.'`. Nothing in the
comment looked like code, which is the point.

### Still to decide after the trial: should staff see a member's moves?

Chris, 2026-10-26: "i don't necessarily think that admin needs to see it, but i
do think it is worth it eventually to have a few into each members profile.
Add this to a note for things to think about after the trial. This is a good
one to talk about further."

Nothing is surfaced in admin today. Worth thinking about before it is:

- A coach seeing "moved Monday to Sunday, every week, for six weeks" learns
  something real about that member — a programming signal, not an exception
  report.
- But a member who knows their rearranging is watched may stop rearranging,
  which would cost more than the signal is worth. The feature exists to take
  friction out of a missed day.
- The data is already there and already syncs, so this is a question about what
  to show and how it reads, not about plumbing.

Related: the recurring-shift version ("I never train Mondays") is the other
half of the same conversation.

### A tester's notebook showed up in Chris's app (2026-10-26)

Reported from the trial: notes a tester wrote appeared in Chris's notebook on
his own phone.

**Not member-to-member.** RLS on these tables is correct — the "own rows"
policy restricts an ordinary member to their own, and no tester can read
another tester. The leak needed a STAFF account, because those tables also
carry a **"staff read all"** policy, and Chris's phone account has the staff
role so he can use admin.

**The member app asked for everything and let RLS decide.** Every pull was
`SB.from(table).select("*")` with no owner filter. For a member, RLS returned
only their rows and the result looked correct. For staff it returned the whole
club, and the member app rendered it as that member's own data.

**The filter is not a second lock on the same door.** RLS answers "may this
account see this row", and for staff the answer is legitimately yes. The filter
answers a different question — "is this row THIS MEMBER'S" — which is the one
the member app always meant to ask and never did. Relying on a permission
check to do a scoping job works only while the two happen to agree.

Every member read now filters explicitly: the flat stores (completions,
check-ins, daily stats, habits, showcased PRs, benchmark results), the nested
ones (notebook notes, habit checks, session notes), lifts, preferences,
scheduled items, health profile, group memberships, and messages — which take
the member's own conversation ids rather than whatever the policy allows.

`group_members` was the quietest of them: unfiltered, a staff account appears
in every group chat in the club.

### The notebook's "For my coach" notes reach nobody (found 2026-10-26)

Chris asked where the coach is notified of a notebook note. **Nowhere.**

The member app splits the notebook into "For my coach" and "Anything else",
and the code comment says the split exists because a coach note "has a
destination". It syncs to `notebook_notes` with `kind = 'coach'`. Admin reads
that table in no place at all — no view, no badge, no notification. Admin's
member modal has a Notes field, but that is `member_private.coach_notes`, which
is the COACH's private note ABOUT the member, travelling the other way.

So a member writing "Do you get notified when I enter a note here?" — which is
what the tester wrote — gets no answer, and nothing is on fire, because nothing
is listening.

**Built 2026-10-26, the first way plus a bridge to the second.** Chris: "i want
it to be seperate from messages, somewhere it can be logged and stay there...
appear on the member page, but also the dashboard, at least until it is read",
and reading it should offer a response that opens the thread with the note
quoted.

**A coach note is a SENT ARTEFACT, not a row in the notebook.** It had to be:
`notebook_notes` is keyed `(member_id, kind, position)` with no ids, and the
member app pushes it with `pushReplace()` — delete every row for the member,
reinsert the lot. A `staff_read_at` column there would be destroyed every time
the member edited any note, and positions shift when one is deleted, so "note
2" is not a stable thing to point at or mark read.

So writing one appends to `coach_notes`, which never rewrites. The member's
notebook keeps their own copy as a living document; editing it later does not
change what the coach received, which is the promise a sent message already
makes. No delete policy for anyone — "logged and stays there" is the point.

`staff_read_at` is shared across staff, like `messages.staff_read_at`: Kelly
reading a note clears it from Chris's dashboard too.

The send is queued locally and retried, and each note carries its own
`client_id` with a unique constraint, so a retry after a timeout that actually
succeeded cannot post it twice.

**Responding quotes it into the DM thread.** One line, not a `> ` block:
admin's composer is an `<input>`, not a textarea, so a multi-line quote came
out as one run of text with the reply jammed on the end. Internal line breaks
are collapsed for the same reason, and the cursor is left after the closing
quote.

The SQL backfills what members have already written, including the trial
tester's note that prompted all this — marked unread, because nobody has
actually seen it.

### A tester could not sign in, and the button did nothing at all (2026-10-27)

Hannah, by email: "I type in my email and password and when I click login just
nothing happens... No message, no loading icon, my email doesn't disappear,
just nothing happens at all!" It worked on her computer, not her iPhone.

**"No loading icon" was the diagnosis.** The handler sets the button to
"Signing in…" as its first act, so if that never appeared, the submit handler
was never ATTACHED — the sign-in request was never even attempted.

Why it was not attached: `wireStaticControls()` ran before the login form was
wired, and one line in it did
`getElementById("move-workout-close-btn").addEventListener(...)` with no guard.
That element arrived with the move-workout feature the evening before. Her
phone had a stale `index.html` without it, the lookup returned null, the
TypeError killed the rest of the function AND everything after the call —
including login.

**37 bindings in that one function were each one missing node away from doing
this**, and the app gave no sign: no error on screen, nothing to act on, and
the member can only conclude their password is wrong.

Two changes:

- **`on(id, type, handler)`** skips a missing element with a console warning
  instead of throwing. All 37 converted.
- **Sign-in is wired FIRST**, before routing and before every other control,
  in its own `wireAuthControls()`. Everything else is now allowed to fail.
  Signing in is not.

Verified by reproducing it: with the newest overlays stripped from the DOM,
`wireStaticControls()` no longer throws and a submit still drives the real
handler — button to "Signing in…" and back, and a genuine error message.

**The shape to remember:** the app is a single page whose shell and script
ship separately and are cached separately. Any reference from one to the other
can be missing, and the cost of not guarding it is not a broken feature — it is
every feature wired after that line.

### The same tester, the same button, a different silence (2026-10-28)

The fix above worked and uncovered the next failure underneath it. Hannah again:
"It does change to the words 'signing in', however it doesn't leave the original
sign in page and the button switches back to just 'log in' within about a
second."

**This time the loading state DID appear**, which rules out everything the
2026-10-27 fix addressed — the handler is attached and the request is being
made. A button that returns to "Log In" with the page unchanged and nothing
written on it has exactly one source:

```js
btn.disabled = false;
btn.textContent = "Log In";
if (res.error) { ...show it...; return; }
await enterAsAuthedMember();   // unguarded, AFTER the button was reset
```

`signIn()` turns every failure it knows about into a message that gets
displayed. A throw in `enterAsAuthedMember()` was displayed nowhere. So the
password was almost certainly fine and she was getting in, then falling over on
the way to Home — and the app presented that as an apparently rejected login.

Two changes, and the second may be the actual cure:

- **`enterAfterAuth(err)`** wraps the entry and writes the real message into the
  login error box: "You're signed in, but the app couldn't finish loading your
  account. Send your coach this message: …". A member standing in a gym cannot
  open a console; the only diagnostic channel that exists is the screen in front
  of them. A thrown non-`Error` falls back to "unknown error" rather than
  showing them the word "undefined".
- **`hydrateMemberData()` now uses `Promise.allSettled`.** Its contract is to
  RETURN `{ok, report}`, and `enterAsAuthedMember()` is written to carry on when
  `ok` is false — a hydrate that could not finish is not grounds for refusing a
  member their own app. `Promise.all` broke that twice over: one rejection
  abandoned every other pull mid-flight, and then escaped the function entirely,
  past a caller that only reads the return value. There is real throwing code in
  there — `JSON.parse` of localStorage, and any `fromRows()` meeting an
  unexpected column — and every bit of it is per-device, which is why this
  reached one tester and nobody else.

**The pattern across both days:** a function whose declared contract is to
report failure, but which can throw instead, called by someone who only checks
the return value. Twice now that has landed on the login button, where the
member's only possible reading is "my password is wrong".

### Making a trial watchable (2026-11-03)

The first tester trial went badly. Half the invitees never finished setting up,
the ones who did could not get back in on day two or three, and Chris found out
by email days later from the two who bothered to write.

**The sign-in fix for that was written on 2026-10-28 and never pushed.** It sat
uncommitted in the working tree for six days while the trial ran on the broken
build. That is the first lesson and it is not a technical one: a fix that is not
deployed is not a fix, and "I'll push it after the next thing" lost a week.

**The second lesson is the one worth building against: the system could not
report on itself.** No `last_seen`, no log of any sign-in attempt, nothing
reading `SYNC_STATE.errors`. When four of six testers could not get in, admin
showed six ordinary-looking rows. A member who cannot sign in never sends a
message, never completes a workout, and never appears anywhere on the dashboard
— so the only channel they have is email, days later, if they bother.

Checked and ruled out in the Supabase dashboard: time-box sessions 0, inactivity
timeout 0, single-session off, refresh-token reuse detection off, access token
3600. **Nothing server-side was expiring anyone.** Worth recording, because that
kills the obvious theory and it stays killed.

Also ruled out: a missing Redirect URL. Password sign-in performs no redirect at
all, so that setting could never produce the day-two symptom. It could have
blocked invites and password resets, which may be part of why half never
finished setup — the exact URL plus a `/**` wildcard is now allowed.

**A second unguarded entry path, found while building this.** `enterAfterAuth()`
fixed the press-the-button path on 2026-10-28, but `routeOnLoad()` had the same
bare `await enterAsAuthedMember()` for a member arriving with an existing
session — the day-two path. A throw there was caught by DOMContentLoaded, logged
to a console nobody can open on a phone, and followed by `init()`, which leaves
a signed-in member on a login form with no message. They then type a correct
password and get bounced by the same throw waiting on the other side. Now
`enterFromSession()`, the twin of `enterAfterAuth()`.

What shipped:

- **`members.last_seen` + `last_seen_agent`**, written at the first line that
  only runs when a member is genuinely looking at Home. Admin gets a **Signed
  in** column, which is deliberately NOT Last active — that one comes from
  completions and only ever moves for someone already inside, so a locked-out
  member and an idle one looked identical.
- **`auth_events`**, every sign-in attempt and every way the app can fail after
  one. Insert is open to `anon` on purpose: the event most worth having is a
  failure, and there is no session at that moment. **No foreign key on
  member_id** — twice now an FK from member data has silently rejected every
  insert behind it, and a log that refuses to write looks like silence.
- **`onAuthStateChange`**, which did not exist. A dead session was previously
  discovered only by a failing query, and those surface nowhere. `SIGNING_OUT`
  distinguishes a member who left from a session that died under them.
- **"Having trouble?"** on the login screen: version, whether storage can hold a
  session, whether there is one, whether the server answers. Its first version
  probed `app_settings`, which anon cannot read — so it told every signed-out
  member the server was broken. It now asks only whether the host answers at
  all; a 401 is the server talking.

**The shape to remember:** every one of these bugs was invisible rather than
loud, and the app's answer to each was to show a member a login form with
nothing written on it. Build the thing that can see, before running the trial
that needs it.

**Addendum, same evening.** The logging's first real row showed
`app_version: unversioned`, from Chris's iPhone, within a minute of going live.
`appVersion()` had been reading the `?v=<CACHE>` stamp off app.js's
resource-timing entry — and that stamp is never visible to the page. When a
service worker answers a request, the page's timing entry keeps the URL THE
PAGE ASKED FOR; the rewritten URL exists only inside the worker. It would have
said "unversioned" on every device forever.

Now the page asks the worker outright, over a MessageChannel, and gets the
CACHE of the worker **actually controlling the page** — which on a device that
has not picked up a deploy is a different answer from the one in the source,
and that difference is the most useful line in any bug report. `no-sw` and
`sw-silent` are real answers too: an uncontrolled page explains a member seeing
something nobody else can reproduce.

Worth noting what caught it. Not a test — the instrumentation caught itself,
on a real device, on its first use.

### 48 orphaned dev servers, and a verification that lied (2026-11-05)

Admin appeared to load with no JavaScript: `index.html` served 200 while
`app.js`, `data.js` and `style.css` all 404'd from the same directory, which
Python could read perfectly well.

The server I had just started was never listening. `python3 -m http.server`
had failed with `OSError: [Errno 48] Address already in use` — into a nohup log
nobody reads — and the port was held by an orphan from an earlier session,
rooted somewhere that happened to contain an `admin/index.html` and nothing
else. **48 of these had accumulated across sessions**, several of them mine.

The lesson is the session's own lesson again, one layer down: it is not enough
to check that a page serves the new code, because the thing serving it may not
be the thing you started. A backgrounded server that fails to bind looks
exactly like one that worked.

### Three from the trial feedback (2026-11-04)

All three were reported as separate complaints and all three were one-line
causes. Worth recording because none of them was in the logic — the code did
the right thing in every case and the styling undid it.

**Cardio activity buttons gave no feedback.** A tester: they "don't change
color, or outline or anything besides changing the distance/flight climbed
field." `updateCardioActivityPicker()` has always toggled `.active` on these.
`.pill-filter` and `.pill-filter-row` **had no CSS at all** — not a wrong rule,
no rule — so they rendered as default browser buttons and the selected one
looked exactly like the other three. The field label changing underneath was
the only feedback there was. Also affects the calendar's add-activity picker,
which uses the same class.

**The note dialog opened behind the notebook.** `#text-prompt-overlay` borrows
`.cardio-log-overlay`'s shell and inherited its `z-index: 25` with it; the
notebook is 55. "+ Add" and "Edit session note" both call `askText()` WITHOUT
closing the notebook first — the notebook's other actions call `closeNotebook()`
and so never showed it. Now 80: a blocking text input that can be opened from
anywhere has to sit above everywhere.

**The Help answer was wrong twice for a structured member.** It said "Head to
Workouts — you can start any circuit any day, or build your own from the
Exercise Library." Their tab is Calendar, not Workouts, and building your own
is not a feature that exists. The FAQ is coach-editable and syncs through
`app_settings`, so the live copy is Chris's to fix in admin; the bundled default
in data.js is fixed here so a fresh install does not ship it again. One answer
has to serve both programme types, so it now names both rather than guessing
which one is reading it.

### Substitute exercises, and the equipment list that ranks them (2026-11-04)

Chris: "if there is an exercise programmed that is not comfortable for the
member, they can click a button to find a substitute that would work better."
And, the same day: "a place in the user profile that they can select the list
of equipment they have access to using the list we already have in admin."

**No new content and no new vocabulary.** All 688 library entries already carry
`bodyParts`, `modality` and `equipment`, and the member's equipment list is the
same `EQUIPMENT_TAGS` the library is tagged with in admin. That shared
vocabulary is the whole feature — it is what makes "what I have" and "what this
needs" comparable at all.

**A swap lasts for the session only** (Chris's call). Nothing to sync, nothing
to undo later, nothing for a coach to police.

**Done by cloning the circuit, not by patching the render sites.**
`applyExerciseSwaps()` returns a copy with names replaced and `Player.circuit`
points at it; `CIRCUITS` is never touched. Every render, the demo video, the
technique text, the weight field and the logged completion then read the
substitute without knowing a swap happened. Patching the half-dozen places that
resolve a name would have meant a member seeing one exercise and logging
another the first time one was missed — which is this project's recurring bug
shape, not a hypothetical.

Names do not change the SHAPE of the phase queue, so the queue is rebuilt and
the member keeps their place rather than being thrown back to the start.

**The ranking needed two corrections, both found by looking at real output:**

- Modality first, or a Stretch comes back as a substitute for a Strength lift
  because they share a muscle.
- **Count the muscles it ADDS, not just the ones it shares.** Without that, a
  glute bridge (Glutes) offered "Jump Split Squat" (Quads, Glutes) as its top
  suggestion: one shared muscle either way, tie broken alphabetically. Scoring
  the extras down puts Narrow / Single Leg / Wide Glute Bridge at the top,
  which is what a person would have said.

**Equipment lists read as ALTERNATIVES, not requirements.** Bulgarian Split
Squats are `["DB","KB"]`, meaning either will do — so one match is enough to
call something doable. Verified: a member with Bodyweight and Bands selected
turns an all-dumbbell list into an all-bodyweight one.

**An empty equipment list means "hasn't said", not "owns nothing."** A member
who has never opened the section gets no reordering based on an assumption they
never made. Someone who genuinely trains with nothing picks Bodyweight, which
is a real tag.

`pushPreferences()` also stopped using bare `JSON.parse` on localStorage while
this was going in — the same throw-from-corrupt-storage that took
`hydrateMemberData()` down the day before, in a function where it would have
cost a whole sync.

### Saved workouts, and the shelf that also holds "anytime" content (2026-11-04)

Chris asked for two things that turned out to want the same container: saving a
workout as a favourite (#4), and giving structured programmes a stretching and
mobility folder available any time (#5). Both need the same missing thing — **a
place a structured member can browse workouts that are not on their schedule**.

It went on HOME, not Calendar. Calendar is strictly about dates and this is the
opposite of dated; and a structured member has no Workouts tab at all, which is
the whole reason the gap exists.

**The mechanism for #5 already existed and was simply unreachable.**
`STRETCH_CORE_CATEGORIES = ["stretch", "core-burn"]` already marks a circuit as
evergreen — always available, never expiring — and those already render as the
"Stretch & Core Library". That section lives on the Workouts tab, so **half the
members could never see it**. No new content model was needed on the member
side; it needed somewhere else to be shown.

Rolling members deliberately do NOT get a second copy on Home: they already
reach that content on the Workouts tab, and two lists of identical cards on one
screen is not a feature.

**Saved workouts store {id, title}, not bare ids.** The title is what lets a
saved workout still be named when the content it points at is retired or
belongs to a programme the member has left — it renders as "Not available on
your programme right now" instead of silently disappearing, which is the kind
of thing a member reports as "the app lost my workout". Same reasoning as
`showcased_prs` carrying an exercise name.

`saved_workouts.workout_id` has **NO FOREIGN KEY**, and that is now the third
time this decision has had to be made on purpose. `completions.workout_id ->
workouts` rejected every completion for six testers for two days because the
trial content only ever existed in data.js. Circuit ids are bundled content,
not server rows.

**The admin half, done the next day (2026-11-05).** A structured programme
could hold nothing but scheduled workouts: `setBuilderAvailability()` hid the
availability block unless the programme was rolling, and
`setBuilderCategoryField()` locked the category to `"structured"`. So there was
no way to author the content the shelf was built to show.

A structured programme now gets a two-way choice — **On the schedule** or
**Stretch & Core, always available**. The dated option stays hidden there,
because a date means nothing on a programme published by its week plan.

Three things that made it safe rather than a one-liner:

- **"On the schedule" is PRESELECTED**, which is the opposite of the rolling
  rule. On a rolling programme an unanswered availability question means
  "invisible", so a default could publish something nobody meant to publish.
  Here every structured workout that already exists IS on the schedule and was
  made before the field existed — leaving it blank would have rejected the save
  of every one of them on the next edit. That was the regression worth slowing
  down for, and it is tested.
- **`derivedCircuitCategory()` checks `always` BEFORE the structured lock.**
  The lock used to win, which is precisely what made anytime content
  impossible.
- **`programId` is now resolved from the folder on save.** Admin reads it
  through `circuitProgramId()` either way, so this looked redundant — but the
  MEMBER app has no folders at all, only the exported circuit. An anytime
  workout whose programme lived only on its folder would have reached members
  belonging to no programme and shown up for nobody. Verified end to end: the
  saved circuit comes out `category: "stretch"`, `programId: "fit-functional"`.

**Still needs content.** Kelly creates the workouts in the structured
programme's folder with "always available" ticked, exports, and they are
migrated across like any other content change.

### "Your workouts haven't backed up for 33 days" (2026-11-05)

Chris's phone was warning him daily. His Mac, signed in as the same member,
returned a completely clean `syncStatus()` — nothing queued, zero failures, no
errors. Both were telling the truth.

**The dirty set and the stale clock are per-device**, in localStorage. A store
stuck on one phone is invisible from every other device the member owns, and
the only way to read it was a browser console — which is the one tool the
device with the problem does not have. That is the whole bug, and it is the
same shape as everything else this autumn: the app knew, and had no way to say
so to the person holding it.

**I got the first explanation wrong and had to correct it mid-answer.** I
assumed a leftover marker, because `clearUnsynced()` is called from exactly one
place — the success branch of `drainSyncQueue()`. Then: `warnIfStale()` is only
ever reached from the FAILURE branch, so the toast appearing means a push is
actively failing right now, not that an old flag was left behind.

Three changes:

- **`reconcileLocalUp()` now stops the clock when it succeeds.** It is the
  other half of the retry story — the thing that pushes a stranded store on the
  next sign-in — and it cleared the dirty flags without ever clearing the stale
  marker. A push that failed once, succeeded on the next launch and has been
  fine since would still have warned forever, with the number climbing.
- **A clean sign-in clears a clock nothing is keeping true.** The guard inside
  `warnIfStale()` cannot do this alone, for the reason above: it never runs on
  a device whose problem is already fixed. `hydrateMemberData()` runs either
  way.
- **Profile → Backup & Sync.** One line for the ordinary case ("Everything on
  this device has been backed up"), and the full report behind a tap: what is
  waiting, HOW MANY RECORDS it holds, the actual error text, when it got stuck,
  and the build. "completions is stuck" does not say whether that is one
  session or three months of them.

**And the phone answered, within the hour:**

```
Waiting to upload: checkins, scheduledItems
Backup stuck since: 10/3/2026, 10:50:13 PM
  checkins holds: 26 record(s)
Error on checkins: ON CONFLICT DO UPDATE command cannot affect row a second time
Error on scheduled_items: duplicate key value violates unique constraint "scheduled_items_pkey"
```

**Two rows in ONE statement that collide with each other are rejected by
Postgres outright — and it rejects the WHOLE STATEMENT, not the offending
row.** So a single duplicated record locally means nothing in that store ever
reaches the server again. One duplicate check-in stranded all 26.

**The part that made it permanent is the safety feature.**
`hydrateMemberData()` deliberately skips pulling a store with an unsynced local
edit, so a pull can never destroy work that has not gone up. A store stuck this
way is permanently dirty — so the pull that would have replaced the duplicates
with the server's clean copy is precisely the thing that is switched off. Push
fails, store stays dirty, pull stays disabled, repeat for 33 days. Each half is
correct on its own; together they deadlock.

`saveCheckin()` is not the culprit and never was — it has always edited the
existing entry for a date rather than stacking a second one. Where the original
duplicate came from is unknown and no longer interesting: the bug worth fixing
is that one could never clear.

Fixed in `dedupeRows()`, applied in both `pushRows()` and `pushReplace()` and
keyed on the conflict key each store already declares. Last occurrence wins —
these arrays are written in order, so the later row is the member's more recent
answer. It is self-healing: the push now succeeds, the store stops being dirty,
and the next hydrate pulls the server's clean copy over the local duplicates.

Tested against both real failures, plus the case a careless fix would break:
two different members sharing a date must both survive.

### The swap button was attached to the wrong thing (2026-11-05)

Chris: the inline swap control on a superset "sits next to the reps, and has
the chance to confuse people on what is being switched."

He was right, and the cause was one CSS rule. `.amrap-row-line1` is
`justify-content: space-between`, so a button placed at the end of that line is
pushed hard right — which on a superset card puts it directly beside the reps
pill, and directly above the reps on any row that wraps. A control that swaps
the EXERCISE was sitting with the numbers.

Moved inside `.amrap-row-left`, immediately after the name, and shrunk from
30px to 26px so it reads as attached to the name rather than competing with it.

Moved on the AMRAP rows too, though only supersets were reported: it is the
same control and the same argument, and leaving the two screens inconsistent
would have been a worse answer than the bug. It also leaves the demo button
alone on the right, which is where a play button belongs.

### The hold tag was made to look pressable on purpose (2026-11-05)

Chris: "The '30 Sec' being in a pill looks too much like a button to press, so
lets take out the pill and just leave it as text."

Removing the fill was not enough — two other rules were holding it up, and the
second one is why the complaint was fair rather than a matter of taste:

```css
.player-amrap-list .hold-tag { background: var(--pill-surface); }
/* Pressable, so it can't be mistaken for the flat DROP tag beside it. */
.hold-tag { box-shadow: 0 1px 3px rgba(23, 36, 63, 0.18); }
```

That shadow was added deliberately to make the tag look **pressable**, so it
could be told apart from the flat DROP tag next to it. It worked, which is the
problem: it distinguished a label from its neighbour by borrowing the one
signal that means "tap me", and a member mid-set reads that signal before they
read the word.

The real tell is what sits beside it. A hold is the same KIND of thing as the
rep count on the same row — a number describing the set — and the reps have
never been a pill. Now both are plain text and read as one pair.

DROP and the hold are still easy to tell apart: DROP is 9px uppercase in a
bordered outline, the hold is 12px heading-weight text.

Worth noting the straight-sets card was never affected — it builds its own
"last rep: hold 20s" line and has always rendered it as text.

### Previewing what's next, during rest (2026-11-05)

A tester suggestion Chris liked: show the next exercise's demo while the member
is resting. Rest is the one moment in a workout with nothing to look at and
time to look at it, and what is coming is exactly what they want to know.

**Built on the queue, not on `upNext`.** Every rest phase already carries an
`upNext`, but it is a display STRING — sometimes an exercise name, sometimes a
whole block's label ("Finisher") — so it can say what is coming and cannot be
looked up in the library. `upcomingExercises()` walks forward through the
phase queue instead and returns the first phase that actually has exercises.
Phases with nothing to show — another rest, the weight log, a cardio choice —
carry neither `exercises` nor `exerciseName`, so they are skipped without
having to be named.

That difference is not theoretical. On a standalone rest block the label said
"Finisher" while the preview correctly resolved both of the superset's
movements.

`renderDemoStrip()` already existed for superset screens and does the whole
job: a swipeable row of cards, only the visible one playing, muted and
`preload="none"`. Which also means a superset coming up previews ALL of its
movements — the plural case the single video above the clock could never have
covered.

Verified against all three rest shapes: between stations (interval block),
between rounds, and a standalone rest block. Also that leaving a rest clears
the strip and stops playback — `renderPhase()` already resets it at the top,
so nothing keeps streaming behind a screen it cannot be seen from.

**Not done:** the between-sets rest OVERLAY on straight sets. "Up next" there
is the same exercise the member has just been doing, so a preview would show
them what they are already looking at. The exception is the LAST set, where
the next thing IS different — worth revisiting if anyone asks.

### Technique for every exercise (2026-11-09)

Kelly reviewed the drafted technique cards and Chris approved the lot. 661
exercises that had no technique text now have one; the library is 688 entries
and the other 27 were already written by hand.

**The import only ever filled blanks, and that was checked before it ran.**
Of the 661 CSV rows, 661 landed on an entry whose technique was empty and 0
overwrote existing text — verified by comparing the file against the library
first, rather than running it and hoping. The 27 hand-written cards are
untouched.

**Both copies of the library had to be updated.** `data.js` and
`admin/data.js` each hold their own EXERCISE_LIBRARY, 688 entries apiece. They
are NOT byte-identical and never were — the member copy carries a three-line
comment about feel cues that admin does not — so "diff the files" is the wrong
check here. Comparing parsed entries is the right one: same id set, zero
technique differences, zero blanks left.

**The drafts CSV is a 16-row subset of the main one** and disagrees with it on
exactly one exercise, `db-thruster`. The all-file is the later export, so it
wins; nothing was merged by hand.

**The server migration upserts, it does not reload by delete.** Deleting and
reinserting is the obvious way to resync a content table and the one thing not
to do here: it would briefly empty a table other rows point at, and this
project has already lost two days to a content FK silently rejecting member
data. Nothing is removed. A server row whose id is no longer in data.js is
REPORTED at the end of the migration instead of deleted — which also answers
the long-standing "reload the exercises table" note, since the ten ids fixed
by hand back in September will show up in that list.

Generated from data.js rather than retyped, dollar-quoted so the three
apostrophes in exercise names need no escaping.

**The orphan list came back with 13 rows**, all of them the misspellings fixed
in data.js on 2026-09-24 and never cleaned up server-side: "Peck Deck Fly" for
Pec, "DD Reverse Crunch" for DB, "eg Extension" for Leg, "Secon" for Second,
"Wall Leaning Posts March" for Psoas, "Sumo DB DB", "RDLto" and "RDL ro". Every
one has a correctly-spelled twin already in use.

Checked before proposing anything: `lifts`, `showcased_prs` and
`block_exercises` all return ZERO references for all thirteen. That check
mattered — the `lifts` foreign key was dropped in 26-unblock-completions.sql,
so member weight history can point at an id nothing protects, and deleting
blind could have orphaned it silently.

`31-retire-renamed-exercises.sql` re-checks those three tables inside the
DELETE rather than trusting a query run minutes earlier; a member could sync a
lift in between. An id that has picked up a reference is left alone, and the
count at the end says so by coming back above 688.

It is tidying, not a fix, and the note says so: nothing reads these rows, and
admin builds its exercise list from admin/data.js rather than from the server.

### Two ways to lose work that was already done (2026-11-17, tester T-6, T-7)

**T-7 — the session note had no handler at all.** The only call to
`saveSessionNoteFromForm()` lived inside the RPE slider's `change` handler. So
typing "left knee cranky" and tapping View Progress lost it, while nudging the
slider afterwards kept it: same screen, same typing, outcome decided by an
unrelated control. Now the textarea saves on `change` (blur), on a 600ms
debounce while typing, and again on either way off the screen — a tap that
lands on a button can be handled before the field blurs. Safe at any point,
because the field and `currentCompletionEntry` are reset when the finish
screen is BUILT, not when it is left.

**T-6 — "still on phase one" is not "has not started".** `exit()` kept a
session only when `this.index > 0`. A straight-sets block is a SINGLE phase
however many sets it holds, and every Fit & Functional workout opens with one
— so three of four sets of the first exercise, several minutes of real work,
was index 0 and went in the bin on one tap of the X with no toast and no
question. Reloading at that same point kept it, so the two ways of leaving
disagreed.

It now asks what the member recorded — a ticked set, a typed weight, a counted
AMRAP round, logged cardio minutes — rather than where the phase queue got to.
Time on the clock deliberately does not count: a workout left open in a pocket
is exactly the nag the original rule was protecting against, and that rule was
right about that much.

Verified all three ways round: three sets at index 0 is kept with its ticks, a
weight typed with no ticks is kept, and a workout opened and closed untouched
is still discarded.

**Still open from T-6:** past the two-hour window, anything with less than one
whole block finished is dropped (`app.js:4087`, `4148`), which means a
single-block workout can never be offered as a partial at all. That is a
product decision rather than a bug, and it is Chris's to make.

### A member could run code in the coach's admin (2026-11-17, tester T-19)

The worst thing found so far, and it had been live.

Admin put message text, a sender's name and members' names straight into
`innerHTML`. A member can change their own name (`app.js:7735`) and can send a
message whose `sender_name` and body the database does not constrain. So a
member could write markup, and the next time Chris or Kelly opened admin it
ran **in their browser, with their staff login** — which reads and writes every
member's row. That is an escalation from "one member" to "all members".

**The member app escaped the same strings correctly all along.** Admin was
written as a prototype against browser storage and never caught up; the role
notes the tester works from still described it that way, which is itself out
of date — admin reads the real `messages`, `members`, `member_private`,
`auth_events` and `coach_notes` tables now.

Nine output sites now go through `esc()`: the members table (name and email),
the group member list, the dashboard unread list (sender and preview), the
inbox preview, the message bubble (sender, body and time) and the bulk-message
confirmation.

**Escape at OUTPUT, not where a string is composed.** `lastText` is built from
a member's first name and their message and then rendered; escaping both the
parts and the whole would have shown members `&lt;` instead of the character.
One rule, checkable: if it goes into a template literal that becomes
innerHTML, it is wrapped.

Verified the way the tester confirmed the hole: ran admin's own
`renderAdminMessageBubble` on a hostile message, put the result in a real
element ATTACHED to the document so an `onerror` could actually fire. Zero
elements created, nothing executed, and the member's text shows literally.

A first attempt at the test reported "STILL VULNERABLE" and was wrong — the
regex matched `onerror=` inside the ESCAPED text, where it is inert. Worth
remembering: a security test that greps the output string can fail in the
direction that looks alarming as easily as the direction that looks safe. Only
the DOM knows whether an element exists.

**Not done:** around a hundred other interpolations in admin render content
names — programmes, folders, exercises, labels — which Chris and Kelly control
rather than members. Lower risk, and a blanket sweep would break the handful
that emit intentional markup such as `<em>(missing)</em>`. Worth doing
deliberately, not with a regex.

### Per-set weights were destroying themselves on every second app open (2026-11-17, tester T-5)

The worst data bug this project has had, and it had already damaged every
multi-set lift on the live database.

A member logs six sets. The server gets all six, correctly. Open the app once:
the pull collapses the phone's copy to one number per exercise, last row wins,
and throws the per-set detail away. Open it again: that single number goes back
up as "set 1, no label". For the FIRST exercise that replaces the real set 1.
For every other exercise it adds a phantom extra set, because set numbers count
up across the whole completion rather than per exercise — so the second
exercise's sets are numbered 7 to 12 and a write to "set 1" collides with
nothing. Two app opens, any device, no error anywhere.

Three faults, three fixes:

**The pull threw the detail away.** `liftsOntoCompletions()` now rebuilds
`setWeights` as well as `weights`. Three things it has to get right: it sorts
by `set_number` first, because `liftsToRows()` renumbers from key ORDER and
rebuilding in the server's own order is what makes the round trip reproduce the
same rows; it puts `set_number` in the key's first slot, where the block index
used to go, because the block index is not on the server and a shared
placeholder would collide for the same exercise appearing twice under the same
label; and it takes the MAX rather than the last row.

**The top weight was the last number typed.** `weights` has always been
documented as the heaviest per exercise — personal bests read it — but nothing
computed it. A member who worked up 21, 22, 23, 26 and backed off to 24 had 24
stored as their best and was told they had beaten 24 when the number was 26.
`topWeightsFrom()` derives it at `logCompletion()`. Deliberately NOT fixed in
`noteWeight()`: `sessionWeights` is also what refills the box on a re-render,
so making it the maximum would stop a member correcting a number downwards.

**The local copy was protected, the per-set copy was not.** The hydrate merge
kept `weights` when the server had none, so a failed lifts push could not be
overwritten — `setWeights` had no such guard and was lost in exactly that case.

**A test failed, and the test was right to.** `exercise-rename` sets a
completion's `weights` and asserts the new number wins. With the detail now
surviving a pull, `liftsToRows()` rightly prefers it, and the test's stale
`setWeights` won instead. Checked before touching it: NOTHING in the app
mutates an existing completion's weights — `logCompletion()` writes both
together and the pull replaces both at once — so the test was asserting on a
state the app cannot produce. It now writes both, as the app does.

Verified by running the tester's real numbers through the actual functions:
on the code as it was, 12 rows went up and 2 destructive rows came back
(`Kettlebell Swings#1:24:NULL` over the real 21, and a phantom
`Barbell Deadlift#1:104:NULL`) — matching the live database row for row. On the
fixed code, 12 rows in and the same 12 back out.

`tests/sync/per-set-weights.test.js` now runs that sequence as a test.

**The damage already done, and what happened to it.** Two kinds. The phantoms
were removable and were removed (`33-remove-phantom-sets.sql`, run 2026-11-17
once v63 was live and confirmed — in that order, because a phone still on v62
would have recreated them two opens later). Afterwards the verify query
returned zero `STILL PHANTOM` and ten rows of `overwritten set 1`, every one
with its next set at 2. The rule separated them cleanly on real data: phantoms
at 3 or beyond, overwritten at exactly 2, nothing in between.

**The overwritten set 1s stay and cannot be recovered.** The original number is
gone from the server and from every phone that flattened it. Their labels are
left blank on purpose — that blank is now the only mark that the row is
damaged, and writing "Set 1" back would make a wrong number look deliberate.
It affects real training data for Abby, Hannah, Jordan and Chris.

### A dead invite link said nothing, to the member or to us (2026-11-18, tester T-3)

A tester taps an invite, magic or reset link that has expired — or that their
mail app or a corporate link scanner already opened once, which spends a
single-use link before a human ever sees it. They landed on the ordinary login
form with an empty error box. They have no password of their own yet, so there
was nothing on that screen they could do, and admin saw nothing either: no
message, no request, no `auth_events` row. Three of six invited testers never
finished setup and we have no idea whether this is why.

`arrivedFromEmailLink()` tests for `type=` or `access_token=`. A link that
FAILED carries an error where the token would have been, so it matched neither
and fell through to the ordinary login path.

`emailLinkError()` now reads it — the hash for the implicit flow and the query
string for PKCE, because Supabase uses both — and `routeOnLoad()` checks it
BEFORE `arrivedFromEmailLink()`. The member gets told what happened, the
address is cleaned so a reload is an ordinary login screen, and
`logAuthEvent("email_link_dead", ...)` records it.

**Why the message names "Forgot your password?"**: the account already exists
at this point (Chris creates it before the invite goes out), so a reset link
really does reach them. It is the one thing on that screen they can act on, so
it is named rather than left sitting there. **This makes T-12 load-bearing** —
that button currently claims a link is on its way whatever actually happened.
Fix T-12 before the next trial, not after.

**The logging is the other half.** The last trial could not tell "never opened
the invite" apart from "opened it and the app turned them away". Now it can.

Verified on the local server against both forms Supabase sends:
`#error=access_denied&error_code=otp_expired&...` gave the expired message;
`?error=server_error&error_description=Database+error+saving+new+user` gave the
generic one quoting the server's own words. Both: login form and "Forgot your
password?" visible, set-a-password form hidden, address cleaned, and a row in
`auth_events` — `otp_expired — Email link is invalid or has expired` and
`server_error — Database error saving new user`.

### The guard I added for T-38 was never armed by the timeout it was for (2026-11-20, tester T-47, T-48)

**T-47 is the third accumulation bug, and it is the one I was looking for in
the wrong place.** `abandonAuthLoad()` had exactly one caller: `signOut()`. The
six-second entry timeout at `routeOnLoad()` — the precise situation the guard
was written for — never called it.

`sync.js` has called `abandonHydrate()` at exactly that point since phase 4. I
modelled `AUTH_GEN` on it, copied the counter and the commit point, and did not
copy the one line that arms it.

So: the profile lookup times out at 6s, the member enters on their saved copy,
and the lookup keeps running. When it lands it reaches its commit point and
writes `cacheAuthMember()` over the copy they just opened on. If its program
lookup came back empty, that cache becomes program-less — and T-37's new rule
then refuses it, so the NEXT open with no signal says the device has nothing
saved. **The open that does the damage looks perfectly successful. The failure
arrives on a different day, as a different message, on a different screen.**

Three changes had to line up: T-13 made the damaging open look fine, T-38 left
the guard unarmed, T-37 turned the result into a lockout. None of them alone
does this.

Reproduced with the guard removed — entry at 6.0s with the programme and cache
intact, then after the late answer: `AUTH_PROGRAM` null, `OFFLINE_ENTRY` flipped
to false, programme gone from the cache, next offline open "nothing saved to
open yet". With the guard: all four unchanged.

**The trigger is narrow and I am not claiming it is happening.** It needs the
programs lookup to return no row AND no error, and `members.program_id
references programs(id)` stops a programme being deleted while anyone is on it.
The realistic route is RLS: a policy that hides the row returns zero rows, not
an error, which is exactly this shape. The mechanism is certain; the trigger is
one changed policy away.

**T-48 — hardening must not narrow what the app already accepted.** My
`dateKeyFrom()` regex demanded two digits, so `"2026-10-5"` — which parsed
perfectly well before that function existed — became null, then NaN, and Home
rendered "Week NaN · Day NaN" with the member fully inside the app and no error
anywhere. The gate meant to catch a bad start date only checks for a MISSING
one. Not reachable from the server today (every date column is `date`-typed and
every constructed string uses `padStart`), but it is a tolerance reduction in
the one function where being wrong is invisible, sitting on the same path as
the T-15 value nobody has found. Now 1-or-2 digits, padded.

**The pattern worth naming**, since this is the third time: in this codebase a
time limit comes with a guard on the late answer, AND the guard has to be armed
where the limit fires. Both halves. `hydrateForEntry()` has both. The profile
lookup now has both. Anything else that gets a `within()` needs both.

### A held push is not a failure (2026-11-26, tester T-97)

**My own regression, shipped the same evening as the fix that caused it.**
T-50 made `pushStore()` refuse a replacing store on a device that has never
pulled. It refused by returning `false` — and `drainSyncQueue()` could only
tell two things apart: it worked, or the request failed. So a deliberate hold
counted as a failed request: `SYNC_STATE.online` flipped to false,
`markUnsynced()` started the "not backing up" clock, and the fifth one showed

> Your workouts are saved on this phone but aren't backing up. Tell your coach
> if this keeps showing.

on a perfect connection, to a member whose workouts **were** backing up fine.
`preferences` is a replacing store and the "tour seen" flag queues it, so a
brand-new member met this in their first few minutes — exactly the member the
first trial lost. The tester reproduced it on the live site and captured the
toast word for word.

**Two halves.**

**1. `PUSH_HELD`, a third answer.** Not success, not failure. The store stays
dirty and queued and *nothing else happens*: no offline flag, no clock, no
five-failure warning. Both callers had to learn it — `reconcileLocalUp` would
otherwise have treated the truthy string as success and cleared the dirty
flag, which would have been a worse bug than the one being fixed.

**2. The hold is per STORE.** `deviceHasHydrated()` is only true when a whole
pull finished with no errors in any of about fourteen parallel queries, so one
slow table on gym wifi left a phone holding its lists **indefinitely** — the
other half of the finding, and the half where the member's notes really were
not backing up. What matters is whether this device has read *that* list.
`devicePulled(name)` falls back to `deviceHasHydrated()`, so a phone that
hydrated cleanly before the set existed still counts as having read
everything.

**The clock question, which I got wrong first.** My test asserted a hold
starts the staleness clock. It does not, deliberately: that clock's message is
"Your workouts haven't backed up for N days", and their workouts are fine —
it is their pins that are waiting. Starting it would be the same category
error as T-97 itself, a frightening sentence about the wrong thing. A clock
already running is left alone, because something of theirs really is still
only on the phone.

**Five places became one.** The "this device has read that list" mark was
written on every branch of both pull loops — three in one, two in the other —
and **two of the five went uncovered until a mutant walked through them**.
It is now one line per loop, the moment the fetch comes back without an
error: "no rows" is an answer about the member's list as much as "three rows"
is. There is a check that counts exactly two.

**11 of 11 mutants killed**, and three of them survived a first attempt — each
time because `devicePulled()` was answering from the whole-pull fallback
rather than the per-store set. Removing the hydrated flag before asserting is
what made those checks mean anything. **Same lesson as this morning: a check
that passes for the wrong reason is worse than no check.**

**Verified by the harness driving the real `sync.js`** against a mock server,
including the whole loop a new account actually hits: pin held → pull finds
the list empty → that counts as read → the next push lands it. Not reproduced
on the live site, because doing so means mangling Jordan's stored sync state;
the tester did that once and restored it, and can confirm next run.

### A device that had never pulled could delete the member's lists (2026-11-26, tester T-50)

Reported as **Suspected** — *"Nothing is dirty on a fresh device, so I could
not make it fire."* **It fires.** Against the real `sync.js`:

```
server after the old phone pushed:   3 rows   (w1, w2, w3)
new device hydrated?                 false
member taps Save on one workout
server after the new phone pushed:   1 row    -> ["w9"]
```

Two of the member's saved workouts, **deleted from the server** by a phone
that had never downloaded the list. Same shape for pinned PRs, habits and
notebook notes — every `replace` store.

The existing dirty flag stops a **stale** device pushing a list it never
edited. It does not stop a device pushing a list it built **in ignorance**.

**Chris's call, asked because his standing instruction says two-device
conflict work is parked: the server wins on the first pull.** The member loses
the one thing they saved before that phone had ever synced; nothing already on
the server is lost.

**Two halves, and either alone is worse than useless.**

1. A replacing store does not push while `deviceHasHydrated()` is false.
2. On a device's **first** pull, a dirty replacing store takes the server's
   copy instead of being protected.

Without (2) the two guards **deadlock**: the dirty flag makes the pull skip
the store, never-pulled makes the push refuse it, and the list is stuck on
that phone for ever. I had written (1) alone and traced it before noticing.

**The near-miss, and the test that caught it.** The empty-server branch treats
"no rows" as a real answer for a replacing store — *"the member has no pins"* —
and its comment says why that is safe: *"a replacing store with an unsynced
local edit is dirty, and dirty stores were already skipped above."* My first
version took the protection away before the fetch and walked a dirty store
straight into that branch. `offline-notes.test.js` failed instantly: **notes
written offline on a new phone, deleted by an empty server.** Far worse than
the bug being fixed. The override now applies only when the server actually
has rows.

**Three existing tests failed and were right to.** They modelled the member's
own established phone but never set the hydrated flag, so my guard treated
them as never-pulled. Setting the flag in them is a more honest model, not a
workaround — and it is now the line that says which kind of device each test
is about.

**9 of 9 mutants killed.** One survived twice before the check was right:
the registry pull and the nested pull are two copies of the same decision and
I had only covered the nested one — and then the registry check was running on
a device that had been hydrated by the *previous* check, where the ordinary
dirty rule protects it anyway. It needed a fourth fresh device to mean
anything. **A check that passes for the wrong reason is the thing mutation
testing is for.**

### The weak-signal toast stopped claiming history the phone hasn't got (2026-11-26, tester T-50)

A member let in on a copy the server has not caught up with gets a toast. It
was chosen with `hadData || OFFLINE_ENTRY` — and entering on the cache is one
of the two ways that path is reached, so `OFFLINE_ENTRY` was true whenever it
mattered and the first wording always won. **The second, written for a device
with nothing on it, could not be reached from that path at all.**

The question the message answers is *does this phone have your history on
it*, and `deviceHasHydrated()` is exactly that question: has a full pull for
this member ever finished here. `OFFLINE_ENTRY` answers a different one — did
we come in on the saved profile — and **a saved profile is a name and a
programme, not a history**.

The case it gets wrong is real and reachable: a phone whose first open loads
the profile but times out before hydrating writes the auth cache without
setting the hydrated flag. The next open, offline, enters on that cache with
nothing to show and said *"this is what's saved on your phone"*, which sets
the member looking for a history that is not there.

**Pulled out into `weakSignalMessage(deviceHasHistory)`** rather than
source-checked, same as T-49 earlier today. The wrong half of this had been
unreachable for weeks, which is precisely the thing a grep over a
10,000-line file does not catch — so the test drives both halves.

**4 of 4 mutants killed**, including OR-ing `OFFLINE_ENTRY` back in and
swapping the two branches.

**One thing the test taught me about tests.** The check that the OR is gone
first failed on my own *comment* explaining why it is gone — the phrase is in
both. It reads a comment-stripped copy now. A check that cannot tell the
explanation from the code is not a check.

### No day falls off the notebook log (2026-11-26, tester T-50)

`notebookLog()` split history with two string comparisons on the raw stored
value: `r.date >= cutoff` picked "this week", `r.date < cutoff` picked
everything older. **A date stored as a number satisfies neither**, so the day
fell into neither list and was never drawn — the session did not move or look
odd, it simply was not on the screen, with nothing anywhere saying so. And
`"2026-9-3"` is lexically **greater** than `"2026-11-14"`, so an unpadded
September date listed among the last seven days.

**Reproduced against the shipped function first**, with five completions: the
numeric one was absent from the rendered page entirely, and the unpadded
September one was in the recent section.

`dateKeyFrom()` answers both and was already being used three lines below for
the month heading — it just was not used for the comparisons. Now the rows are
built, sorted and bucketed on a normalised key, and **the two filters are
complements of one another**, so whatever a row's date turns out to be it
lands in exactly one of them. That is the property worth holding: not "numbers
work now" but **nothing can fall between**. A mutant that makes `older` a
near-miss rather than the complement is killed by it.

**A date the app cannot read is shown, not hidden.** It gets its own
**"Undated"** group — not "Invalid Date", which is what the old label code
produced for it — and `reportBadDate("notebookLog", raw)` says so, which is
exactly what the T-15 hunt for where these values come from needs. **Losing a
day quietly was the bug; the heading is the fix.**

**The same day written two ways is one day.** The map was keyed on the raw
value, so a check-in dated `2026-9-3` and a session dated `2026-09-03` were
two rows. Keyed on the normalised value, they merge.

**One correction to the finding.** It says the unpadded date's label is blank
rather than "Sep 3". It is not — `formatShortDate()` runs `dateKeyFrom()` and
renders "Sep 3" correctly. What is real is the sorting, and that half is
reproduced and fixed.

**6 of 6 mutants killed. Verified in the real app**: a completion dated
`20260903` planted on the demo profile produces an **"Undated · 1 day"**
group, collapsed like every other month, and tapping it shows the row. Before,
there was no group and no row anywhere.

### A sign-out the server forced is no longer logged as the member's choice (2026-11-26, tester T-46/T-50)

`signOut()` logged every case as `signed_out | member chose to sign out`,
including the one that is not a choice at all: a 401 on entry, where the
server has refused the session and the app signs them out on its behalf.

**That hid exactly the members the Sign-In Trouble panel exists to show.**
`signed_out` is not in admin's `AUTH_TROUBLE` set — correctly, a member
tapping Sign out is not trouble — so a member thrown out by the server
appeared nowhere at all. Unexplained failures nobody could see are what the
first six-tester trial died of.

**`session_lost`, not a new event name.** The listener at the bottom of
`supabase-client.js` already logs that for a session that dies under the
member, which is the same thing from where they are standing; admin already
counts it as trouble and labels it "Signed out unexpectedly". So the fix needs
no admin change — and there are checks that admin still lists and labels it,
because that is the assumption the choice rests on.

**And it is logged once.** The `onAuthStateChange` listener suppresses its own
`session_lost` while `SIGNING_OUT` is set, which is why this can be logged
from inside `signOut()` without producing two rows. There is a check counting
exactly one.

The detail carries the server's own words — *"the server refused this session
— ..."* plus `res.error` — because the panel's whole value is the message
beside the event. A mutant that logged a bare "forced" is killed by that.

**5 of 5 mutants killed**, including making every sign-out trouble (which
would bury the real ones) and dropping the reason from the caller.

**Not browser-checked**, deliberately: reaching it means a real 401 from the
server. The test drives the **real** `signOut()` from `supabase-client.js`
with a stub collecting what it logs, both ways round, which is the closer
thing to proof here.

### A partial workout no longer carries a rating nobody gave (2026-11-26, tester T-64)

An interrupted workout is written **for** the member when they walk away. The
finish screen, and its "How hard did that feel?" slider, never appears. But
`logCompletion` wrote `rpe: 5` regardless, so every partial put a five out of
ten on the member's record — and into the RPE median their coach reads — that
nobody ever asked them for.

The 5 is the **slider's** default, and on a finished workout that is fair
enough: the member is shown it sitting on 5 and can move it. On a screen they
never see, it is invented.

**"Not given" was always expressible and simply never used.** `01-schema.sql`
has had `rpe int check (rpe between 1 and 10)` — nullable — since the first
schema, and carries `create index on completions (workout_id) where rpe is not
null`, written for that very median. The database was built expecting this.
**A median over fabricated fives is worse than a median over fewer, honest
numbers**, and it is the one that would have been shown beside a sample count.

`logCompletion` now takes `opts.rpe`, defaulting to 5, and the partial path
passes `null`. Checked with `!== undefined`, not a falsy test — a mutant using
`||` turns the null straight back into a five.

**The admin side had to be able to print it.** Both activity feeds read
`RPE ${a.rpe}/10` straight out of the row, so the first partial to reach them
would have said **"RPE null/10"**. They go through one `rpeLabel()` now, which
says "No RPE". That wording is mine, not Chris's — easy to change.

**5 of 5 mutants killed**, including the `||` coercion and the admin label
using a falsy test instead of a null test.

**Verified in both apps.** In the member app, driving the real
`logPartialCompletion`: "Straight Sets (partial)", 6 min, `rpe: null` (and the
test completion removed afterwards). In admin: `rpeLabel(null)` → "No RPE",
`rpeLabel(8)` → "RPE 8/10".

### Told "this device has nothing saved" by a phone that was holding everything (2026-11-26, tester T-49)

When the saved copy is refused — the T-37 rule, or any open where the lookup
fails and the cached copy has no programme — the member got the login form and
**"Can't reach the server, and this device has nothing saved to open yet."**
The phone *does* have their profile. What it lacks is the programme. And the
only thing on the screen is a password box, which cannot help them: they have
no signal, which is why they are reading it.

**Two states were being told one thing, and one of them was a lie.** "Nothing
saved" is true for a phone that has never held this member. It is false, and
frightening, for one holding their whole profile and missing only the
programme — which is exactly what `usableCachedProfile()` refuses, so it is
the *common* way to land here. Read on a login form, it says "you have been
signed out and your account is gone". They have not been: `kind: "offline"`
keeps the session, which is the one thing this path must never get wrong.

So the message now says which it is, through a named `offlineEntryMessage()`
beside `usableCachedProfile()` — the function that makes the same distinction.
A phone holding the profile gets: *"Can't reach the server, so your program
can't be opened yet. You're still signed in and nothing on this phone is lost
— close the app and open it again once you have signal."*

**The reassurance is the part that matters.** The programme-unavailable screen
this replaced led with "You're signed in and nothing is wrong with your
account", and losing that is what made the newer wording worse than the older
one — the tester's point exactly. The same sentence is now on the other dead
end in `app.js`, the returning-member path, because it is the same member on
the same login form with the same fear.

**Neither message tells them to sign in again**, and there is a check for it:
with no signal they cannot, and being told to is what makes a recoverable
afternoon feel like a lost account.

**Extracted rather than source-checked.** The wording lived inside a long
async function, so the only test available would have been a grep. Pulling the
choice into `offlineEntryMessage(saved)` means the real function is driven with
both inputs — and a check ties the call site to it, because a mutant that put
the hardcoded string back at the call site survived everything else.

**7 of 7 mutants killed.** Not browser-verified in situ: reaching it wants a
dead connection and a cached profile with no programme, which is the sandbox
the tester built. What I did check in the live page is that the shipped
function returns both messages for both inputs.

**What I did not add: a "Try again" button.** The old screen had one, and the
tester noted its absence. That is a control, not wording, and it is Chris's
call whether the login form should carry one.

### The SETS heading moved back inside its card (2026-11-26, tester T-64)

`.set-card-title { margin-left: -36px; }` was written for **one** screen. The
working sets screen gives `.player-sets-list` 36px of left padding — the
gutter the set numbers hang in, outside the card, from Chris's 2026-10-16
sketch — and the heading cancels it so SETS sits at the true left edge above
those numbers.

The **end-of-block weights screen reuses `.set-card-title`** inside
`.player-weight-log`, which has no such padding. So the same −36px pulled the
heading 36px out of its card and into the page gutter, on every weights screen
in the app. It is in most of today's screenshots, half-clipped at the far left.

**Measured at 375, live boxes, before and after:**

| | heading left | card left |
|---|---|---|
| sets screen | 20 | 56 | *(unchanged by the fix)* |
| weights, unscoped | **0** | 20 | *in the page gutter* |
| weights, scoped | **36** | 20 | *the card's own content edge* |

36 is exactly the card's 20px left plus its 16px padding — where everything
else in the card starts.

One character of CSS, `>`, and the finding is that a rule written for one
screen reached a second one that shares the class. The test counts the rules
that pull, checks the gutter it cancels is still there, checks the weights
screen has no gutter to cancel, and counts the two screens that use the class
so a third would fail and ask. 3 of 3 mutants killed.

### The calendar's badge stopped sitting on the workout's name (2026-11-26, tester T-63)

The HOME / GYM pill and the "Done" tick are absolutely positioned in the
card's top-right corner; the title is in normal flow underneath, full width.
So on a narrow phone the title ran straight under the badge: "Week 7
Shoulders a**HOME**Abs", and the completed ones worst, because the tick is
wider — "Week 7 Quads and Gl**✓Done**" is not readable at all.

**Measured rather than eyeballed.** On the Fit & Functional week at 320 wide,
comparing each title's own text rectangle against its badge's:

| | overlapping |
|---|---|
| 320, rule off | **9 of 11** |
| 320, rule on | 0 of 11 |
| 375, rule off | 2 of 11 |
| 375, rule on | 0 of 11 |

Which also confirms the tester's reading exactly: at 375 only the longest
titles clash, so it is easy to miss on a bigger phone and hits every tester on
a small one.

**The fix reserves the corner on the title** rather than moving the badge —
the badge in the corner is the design. `padding-right: 68px` on
`.calendar-item-label`, and only where a badge is actually drawn
(`has-corner-tag`), or every card without one would give up the width for
nothing.

**68 is measured, not guessed, and the margin matters.** The badge sits at
`right: 12px` and the button's own padding is 12px, so what the title has to
clear is the badge's width plus its offset, less that padding: Home 50, Gym
43, "✓ Done" 41, and the widest — the CARDIO pill — **59**. I tried 58 and it
*looked* perfect on today's titles while being one pixel under what CARDIO
needs; it only passed because the words happened to wrap early. That is how
this sort of thing comes back, so 68 stays and the number is written down
beside it.

The cost is that a long title wraps to two or three lines at 320 instead of
one. That is the right trade: the member can read the whole name.

**A test that cannot lay out a page** still holds the three ways this could
quietly come undone — the rule exists, it reserves at least the 59 the widest
badge needs, and the class is on every card that draws a badge. It also counts
the badge sites, so a third kind of calendar card fails the check and asks.

### A note the member deletes is deleted (2026-11-26, tester T-20)

In the Notebook the member opens a session note, clears the box and saves —
which the app tells them is how a note is deleted. It disappears. On the next
app open it is **back**. The note never left the server, so a coach could
still read something the member chose to remove.

`sessionNotes` is an **upsert** store. Clearing the box took the note off the
phone, and the push uploaded the notes that remained. Nothing ever told the
server to remove the row, and the next pull replaced the phone's copy with the
server's. Editing a note to different words worked; only removal failed.

**A list of what was removed, not a delete-everything-then-insert.** The
notebook uses `pushReplace`, which clears every row the member has in the
table before inserting — and T-50 already flagged why that is dangerous: a
device that has never completed a pull can be inside the app with empty
stores, and would wipe notes it has never seen. The mutation run makes that
concrete: with the delete unscoped, a device with an empty local map removed
**all three** of the member's notes. Scoped, it removes exactly the one it was
told to.

**One door for writing a note.** Both callers used to do their own
`delete SESSION_NOTES[id]`, which is how removal came to be the only edit that
never reached the server. `setSessionNote(id, text)` now does both, and
records the removal; there is a check that exactly one place in app.js deletes
from the map.

**Writing it again takes it off the list**, or the delete would run after the
upsert and take the new note with it.

**The list is cleared only once the server has let the rows go.** A failed
delete returns false, so the store stays dirty and is tried again rather than
quietly becoming a note that is gone here and present there — and it is held
in localStorage, so a member who deletes a note with no signal and closes the
app still has the removal waiting when they come back.

**What keeps a pending removal safe from a pull, and a filter I deleted.** I
first added a filter in `sessionNotesFromRows` to drop ids pending removal. No
test could reach it, and a probe showed why: **hydrate pushes before it
pulls**, so a pending removal is sent first and the server no longer has the
row by the time it is asked; and if that push fails, the store is still dirty
and hydrate skips it **without even asking the server**. Both are now checked —
one by watching for the query and seeing it not happen. The filter came out
rather than being left looking like a safety net.

**The mock had to learn to tell a scoped delete from a blanket one.** Its
`delete` honoured `.eq()` and ignored `.in()`, so removing three ids and
removing everything looked identical — which is exactly the distinction this
fix turns on. Fixed in `mock-supabase.js`; same family as the T-8 hole.

**Mutation-tested, 9 of 9 killed by named checks.**

**Verified in the real app** for the recording half: write a note, clear it,
and the removal is on the list and in localStorage; a simulated restart still
has it; writing the note again takes it off. **The server round-trip is proved
against the mock Supabase, not the live backend** — that wants a tester pass
signed in as a real member, watching `session_notes` after each step the way
the original report did.

**A sharper version of the stale-cache rule, which cost me ten minutes here.**
The page was running a stale `sync.js` while `app.js` was fresh. The service
worker was already unregistered, so this was the browser's own HTTP cache —
and `fetch("sync.js?bust=123", {cache:"reload"})` **does not help**, because
that refreshes a different cache entry from the one `<script src="sync.js">`
uses. Fetch the **bare URL** with `{cache:"reload"}`, then reload. And the
check that caught it is the usual one: read the shipped function out of the
live page and look for the new code in it — here, `String(pushStore)` still
had the old line in it.

### The second tap belongs to the button you were aiming at (2026-11-26, tester T-66)

At the end of a block the member taps "Save and continue". People tap it twice
— on a phone that has just stuttered, with wet hands, or because nothing
seemed to happen. The first tap saves and renders the next screen
synchronously. The second tap is a **complete, genuine tap** on whatever is now
in that spot — and what is in that spot is the next exercise's set rows, which
are themselves buttons.

The member has not done that set. The app then rests them for it, and when that
exercise's weights screen comes round it asks for a weight for a set they never
performed, which goes to the server as work done.

**Measured, not guessed.** On the demo's Core Crusher at phone width (a weights
screen followed by nine sets of Russian Twists), I sampled fifteen points
inside the rectangle "Save and continue" occupied and asked
`document.elementFromPoint` what was there after the tap went through:
**twelve of the fifteen landed on a set-row button of the next exercise.** The
old button's centre, (188, 521), sits inside set row 1, which spans y 472–529.
Two taps in that spot left `setsChecked[0] === true`, the row struck through
and a 15-second rest running.

**A synthetic double-click did not reproduce it.** Both of its clicks go to the
element captured first, so it moved one phase and ticked nothing — which is
very likely why a later tester run recorded T-66 as "not reproduced again".
**Two separate taps a moment apart, which is what a finger does, reproduced it
first time.** Worth remembering before trusting a double-click to stand in for
a double tap.

**The fix is a dead time, because nothing else distinguishes the two taps.**
This is not a stray click that can be caught by looking at where the finger
went down: the second tap is real, complete, and aimed at a button that is no
longer there. The only thing that tells it apart from a deliberate tap is that
the control it landed on had been on screen for a few milliseconds. So that is
what is checked — `NEW_CONTROL_DEAD_MS = 400`, long enough to swallow the
second half of a double tap, short enough that seeing a new screen and deciding
to tap it takes a person longer.

**Armed wherever the app changes what is under the thumb**, which is three
places: a phase rendering, the rest popup opening, and the rest popup
**closing** — that last one is the same trap reversed, because the set rows
become tappable again exactly where "Skip Rest" just was.

**Guarded on the member's taps, not on the calls.** `advance()` and
`dismissRestOverlay()` have no guard of their own and must not: a rest that
runs out has to be able to end itself, and the code has to be able to move the
workout on. The guard sits on the two click handlers and inside
`toggleSetChecked`, which is the one way a set gets ticked. There are checks
pinning both halves of that — a mutant that guards `advance()` itself is killed.

**Mutation-tested, 11 of 11 killed by named checks**, including a zero window,
a one-second window, the comparison inverted, the guard moved below the tick,
and each of the three arming sites dropped. One of them found a real hole in
my own test: the two button handlers sit next to each other, and a
fixed-length slice of the source spilled from one into the other, so an
unguarded button borrowed its neighbour's guard and the mutant survived. The
checks now read each handler to the start of the next one.

**Verified on the real screen**: the same spot tapped twice, 5ms apart, now
leaves `setsChecked` all false with no rest running; the same tap after the
window ticks the set and starts the rest, exactly as before.

### Finishing a workout happens once (2026-11-26, tester T-77)

`Player.finish()` returned early only on `if (!this.circuit)`, and it never
cleared `this.circuit`. `advance()` calls `finish()` whenever the index runs
past the last phase; `confirmSkip()` calls `advance()`. Neither had an
"already finished" flag. Run twice, the workout is logged twice — and because
`logCompletion` builds the id from the clock in milliseconds, **both copies
carry the same id**, so afterwards they are not even distinguishable. The
member's history shows the session twice and there is nothing they can do
about it.

The tester called `advance()` three times on a player parked on the last phase
and got three completions all reading `local-1795460776740`.

**Nobody could reach it with a finger, and that is not a good enough reason to
leave it open.** The skip-confirm overlay is gone the instant the first tap
lands; the screen has already changed under a second tap. What is left is two
taps delivered in one event-loop turn, a timer tick arriving after a manual
skip, or a second tab on the same workout. This is the one action in the app
that writes a row the member can see and **cannot delete**, so it gets the
guard regardless of how narrow the door is.

**`finished` is session state, not player state.** It is raised at the top of
`finish()`, before anything writes, and cleared by `beginFresh()` and
`resume()` — not at the end of `finish()`, because everything below reads
`this.circuit` and clearing *that* instead would move the crash rather than
prevent it. Getting the clearing wrong would be far worse than the bug: the
next workout could never be finished at all. Both clears have a check, and
both were proved in the browser as well, because `beginFresh` and `resume` are
too entangled to lift into the harness.

**Proved in the real app**, driving the real `advance()` and `finish()`:
completions 252 → **253** on finishing Straight Sets; three further
`finish()` / `advance()` calls left it at **253**; starting the AMRAP put
`finished` back to false; finishing that gave **254**, two rows with different
ids. Resuming a session also clears it.

**Mutation-tested, 7 of 7 killed by named checks**, including raising the flag
only at the end of `finish()` (which looks equivalent and is not), dropping
either clear, and starting the flag true.

**The id is left as `local-${Date.now()}`.** With the guard, `finish()` can
write only once per session, and a member cannot finish two workouts in the
same millisecond. Making it unique anyway would change the shape of
`completion_client_id`, which is the server's key for a completion, and that
is not a change to make for a case that can no longer happen. Noted here
because the duplicate id is what made the tester's three rows
indistinguishable, and it is worth knowing the id carries no randomness.

### A pass over the older findings (2026-11-26)

**T-22, the weight boxes accepting any number — closed on evidence**, overtaken
by T-60, T-65, T-68 and T-92. Against shipped `app.js`: `99999` is refused with
"Over 2000 — not saved"; `1e5` cannot become 100,000 because the cleaner
strips the `e`, leaving `15` in the box and storing 15; `12,5` is 12.5;
letters clean to nothing. The second half — clearing a box leaving the old
number standing as the exercise's top weight — is what `syncExerciseWeight`
fixed for T-92.

One deliberate difference from what T-22 recorded as correct: a negative is no
longer "ignored". `-5` is stripped to `5` and stored as 5, because the minus
is not a character this box takes and what is left is what the box SHOWS. That
is the T-95 decision and it is pinned by a check. **Chris's call if he would
rather a minus be refused outright** — one line.

### Two things a weight box held and said nothing about (2026-11-25, tester T-95)

**1. A number too long to BE one.** Around 310 digits overflow to
`Number.POSITIVE_INFINITY`. `parseLoggedWeight` failed `Number.isFinite` and
returned **`blank`** — and `markWeightInput` clears the warning for anything
blank. So a box given 5,000 nines sat there holding all 5,000 characters, in
ordinary black, with no mark and nothing stored. It is over the cap by any
reading, so it is a refusal now, checked before the blank catch-all.

**What stays blank, and why I did not widen it.** A lone `0`, `0.` or `.` is
not a weight either, and my first instinct was to refuse those too. That is
wrong: **another keystroke turns each of them into a weight**, so marking them
red would flash "not saved" at a member halfway through typing `0.5`. Nothing
but deleting rescues an overflow. That is the line — *refuse what no further
typing can rescue* — and it is the same line the cap already draws, since
`2500` cannot be rescued by typing either. Checked in the browser: `0`, `0.`,
`0.5` typed one key at a time, no warning at any point.

**Worth saying plainly: a member cannot reach this by typing.** All three
weight boxes carry `maxlength="7"`, and I confirmed in the browser that a
50-character insertion is truncated to 7 — `9999999`, which is finite and was
already refused correctly. The overflow is only reachable by assigning
`.value` in code, which is what the tester did. So this is a parser that was
lying about its own answer rather than a hole a member can fall into; it is
worth closing because `parseLoggedWeight` is the one door and nothing should
have to know that `blank` sometimes means "too big".

**2. A comma decimal half-normalised on screen.** `37,5` typed into set 1 left
set 1 reading `37,5` while sets 2, 3 and 4 — which the app filled from the
parsed number — read `37.5`. All four stored 37.5, so nothing was wrong
underneath; the column just did not look like it agreed with itself. T-68
fixed the *reading* of a comma and not the box.

The cleaner now swaps the comma for the dot it is read as — **but only once
the digits after it are there**. `^(\d+),(\d{1,2})$`, anchored and limited to
one or two trailing digits:

- Rewriting `37,` would delete the comma as the member typed it, and they
  could never enter a decimal this way at all. Confirmed on the real screen:
  `37,` keeps its comma, and the key that completes it turns the whole column
  into `37.5`.
- The swap **cannot change the length**, so it cannot move the caret. On this
  box that matters more than anywhere else in the app — T-74, T-80, T-83,
  T-85, T-90 and T-91 are all the same caret.
- A comma the app reads as a *thousands* separator is left alone: `1,500`
  stays on screen and stores 1500, which is the same number to anyone reading
  it. Widening the pattern to `(\d+)` would turn `1,500` into `1.500` and
  store **1.5**; there is a check for exactly that.

**3. The minus sign, pinned rather than fixed.** `-20` is stripped to `20`.
The tester said "probably what you want" and I agree: a minus is stripped like
any other character this box does not take, and what is left is what the box
**shows**, so the member is looking at the number that gets stored. That is
the rule this screen is held to and it is not broken here. There is a check
pinning it, so that if it ever starts storing something other than what is on
screen, it fails.

**Mutation-tested, 8 of 8 killed by named checks**, including putting the
overflow back below the catch-all, refusing every non-number, refusing zero,
swapping a trailing comma, and both ways of loosening the comma pattern.

**And a caught stale-cache moment, the fourth time this has mattered.** The
browser pane came back with a `burnclub-v108` service worker still serving its
cached `app.js`, so the first thing I read off the page said the fix was not
there. The check that catches it is the one I run before every browser
verification — read the shipped function out of the live page and look for the
new code in it — and it is worth more than any screenshot.

### A round you take back takes its weights with it (2026-11-25, tester T-93)

On an AMRAP the member taps "+ Add Round", types the weight for that round,
then realises they tapped it by mistake and taps "−1". The counter went back
down. **The weight did not.** It is filed under a key carrying the round's
number — `amrap-1` while the counter said 1 — and taking the round back left
the entry sitting in `roundWeights`. `topWeightsFrom()` files the **heaviest**
round, which is the right rule (T-82) and is exactly what makes this bite: the
number from the round they cancelled usually wins.

Type `40`, add a round, type `300`, press −1, correct the box to `30`, and the
screen reads **0 rounds, 30 lb** while the session records **300** and offers
it as a 300 lb personal best. Nothing on the screen says it is there. It
survives a reload and a resume, and it reaches the server as a lift row. The
same shape as T-92: a number nobody can see being stored as if they lifted it.

**The fix.** `bumpRounds` now calls `dropRoundsAbove(next)` when the count goes
**down**, which drops every `amrap-<n>` of this phase with `n > next` and then
puts each box back to what the round it has **returned to** holds.

**Three things that each had to be right:**

1. **Strictly above, never at.** `amrap-0` is the round in progress at a count
   of zero, not a round anybody cancelled. I wrote `>=` first and the test
   caught it: the 40 of the round they *did* do went with the 300.
2. **Only downwards.** Sweeping on "+ Add Round" would re-point every box to a
   round that holds nothing, wiping the number the member is about to work up
   from. Going up is a pre-fill, the same way the end-of-block screen carries
   one down a column.
3. **Through `noteWeight`, the one door.** `topWeightsFrom` reads
   `sessionWeights` too, and the box the member types in writes both. Dropping
   the `roundWeights` entry alone leaves the cancelled 300 standing in
   `sessionWeights` — so a member who takes the round back and simply walks on,
   without correcting the box, would still have recorded 300. There is a check
   for exactly that walk-away case.

**A comment I got wrong and had to put back.** I first rewrote the note on
`weightSlotFor` to say the − button was never a way back into a round's entry.
It is: pressing +1 logs the round, and −1 un-logs it and rebinds the box to it,
which is the correction path `round-weights.test.js` has tested since T-82.
Both readings are the same act — "I have completed one fewer round than I said"
— and what T-93 adds is that the round which had been *started* above is
discarded with it.

**Mutation-tested, 10 of 10 killed by named checks**, including both off-by-ones
(`>= count` and `> count + 1`), sweeping upwards, dropping the block guard,
treating an `emom-` rotation as a round, and each half of the box reset on its
own.

**Verified on the real screen**, demo AMRAP, real taps and one key at a time:
40 → + Add Round → 300 → −1 left the counter at 0, the box at 40,
`roundWeights` holding only `amrap-0: 40`, `newPersonalBests()` returning `[]`.
Correcting to 30 recorded 30, and the persisted session has no `300` in it at
all, so nothing comes back on a resume.

**Not covered, and worth saying:** `emomSeqByMinute` has the same shape, but
there is no way for a member to remove an EMOM minute — going back on an EMOM
puts time on the clock and `emomSlotForNow()` returns to the same rotation
rather than orphaning one. The sweep's regex is anchored on `amrap-` so it
cannot touch those; there is a check for that.

### Fixing one set emptied every set below it (2026-11-25, tester T-94)

**A regression I shipped this afternoon, found by the tester a few hours
later.** T-92's fix made the carry-down one walk used in both directions, so a
box holding nothing storable carried emptiness down the untouched sets below
it. That is right when there is nothing above — type `2500` into set 1 and sets
2, 3 and 4 must not keep the `250` of the keystroke before. It is wrong when
there is. A member typed `50` into set 1, watched four boxes fill with 50,
tapped set 2 and pressed backspace once: **sets 2, 3 and 4 all went blank**,
with nothing said. The tester finished that workout and read the server back —
**one `lifts` row** for an exercise whose four boxes had read 100 a moment
earlier.

Two things make it worse than it sounds. The rows it empties are *below* the
one being edited, so on a phone with the keyboard up they are behind the
keyboard. And the button is called **"Save and continue"**.

**The rule now, in one sentence: an untouched set shows the nearest weight the
app would store at or above it.** `carryWeightDown` walks the exercise's
column, carrying `standing` — the lowest storable value seen so far — and
writes it into untouched rows *below* the edited box. Rows above are read,
never written, so a pre-filled 60 in set 1 survives typing into set 2. A
refused box passes the number above it through instead of blanking what is
underneath. Nothing a box says about itself can empty a row with a good number
above it; with nothing above it the row still empties, which is T-92.

**Reading the column instead of the keystroke is the whole fix.** The old walk
took its value from `parsed`, the thing that had just been typed. The new one
takes it from `parseLoggedWeight(other.value)` row by row — what the boxes
*show*, which is the T-18 rule this screen has had since November.

**A second loss, found while fixing the first, and in the same family.** A
resumed workout comes back with the boxes reading what was stored for each set
— 40 / 50 / 60 — and all of them untouched, because `touched` lives on the DOM
and the screen was rebuilt. One edit to set 1 flattened the 50 and the 60 into
it. The seeding pass now marks an already-stored set as touched: **a number the
member has seen and the app has kept is not a mirror.** On a block being logged
for the first time there is nothing stored yet and nothing is marked, so the
ordinary flow is untouched. Confirmed in the browser: 40 / 50 / 60 / 60,
re-rendered, set 1 changed to 42, and the other three stood.

**The other half of the finding: "Save and continue" said nothing.** The row
does say so — red, with "Over 2000 — not saved" beside it — but the member taps
a button with *Save* in its name and is taken to the next block with nothing
logged for that set. `warnRefusedWeights()` now names the sets on the way out:
"Nothing saved for Set 2". **It does not block the tap** — mid-workout, a
member must always be able to move on — and it is a toast, so it is a
reminder, not a gate. **The wording is a guess at Chris's; change it.**

**Mutation-tested, 11 of 12 killed by named checks**, including putting the
T-92 walk back verbatim (nine checks fail). The survivor is equivalent: moving
`below = true` to before the write instead of after changes nothing, because
the edited box is always already marked `touched` by the listener, so the two
guards protect the same row. The statement is not dead — it is what keeps rows
*above* from being written — so it stays.

**What the unit tests cannot reach.** The seeding pass lives inside
`renderPhase`, which is too large to lift, so the one line that marks a stored
set as touched is held by a source-shape check plus the browser run above. The
rule it feeds is tested properly.

### The end-of-programme card (2026-11-25, tester T-71)

Two things, and **Chris decided both** — the card is his wording, so I asked
rather than guessed.

**1. "Your 1 weeks are up."** The headline is `"Your {weeks} weeks are up"`,
which he chose in August over "You finished" on purpose: the card fires on the
calendar, not on effort. One-week programmes are real — Kelly's superset week
and the tester's week are both one.

Rejected: a plural syntax in the template (`{weeks|week|weeks}`), because the
verb needs agreeing too ("are" → "is") and the result is a string Chris has to
edit by hand in a text box. Rejected: changing the shared wording, because that
changes it for every member to fix one case.

**Chosen: a second editable line, `titleOne`, default "Your week is up"**, used
only when the programme is one week. Empty means "use the ordinary headline",
and `mergeAppSettings` is recursive, so a settings record saved before today
inherits the default rather than going blank. Admin has the field, help text
saying when it applies, and the live preview now shows **both** readings — the
eight-week one and the one-week one — since the second line exists precisely
for the case the first gets wrong.

**2. Three numbers counted three ways.** "Workouts" counts programme workouts
matched to their day; "Total Time" and "Longest Streak" count every completion
in the window, cardio included. A member who did 35 of 48 and walked daily read
**"35/48 Workouts · 54h 15m · 56 Longest Streak"** — 28 of those hours
walking, and the streak is walks.

The other option was to narrow the time and streak to the programme workouts.
**Chris chose to keep counting everything and fix the labels**, and the
deciding argument is one I had not expected: the Progress tab's Day Streak also
counts cardio, so narrowing this one would have had **one screen saying 56 and
another saying 3** about the same word. Hiding a third of the member's hours
would have been its own complaint.

So the labels now say what each number counts:

```
35/48               54h 15m             56
Program workouts    All training time   Longest training streak
```

**Checked by `program-complete-card.test.js` (29 checks)**, which draws the real
card with the real copy defaults read out of `data.js`. Ten mutants, all killed,
including both narrowing changes — so if someone later "makes the numbers
consistent", the checks say what was decided and why. The fake element coerces
`textContent` to a string the way a real one does; without that, the streak
arrives as a number and two checks pass for the wrong reason.

**Note for whoever sees this card first:** it is still unreachable until
**2027-01-11** for Jordan (day 56 is 2027-01-10), so no tester will meet it
during the trial. To see it today, on Home run
`renderProgramComplete({...memberProgramPosition(), totalWeeks: 1, finished: true})`
— that only draws the card, it saves nothing.

### Overlays reopened where you left them (2026-11-25, tester T-89)

**Move a workout to a day late next week, change your mind, and the row that
puts it back is clipped off the top of the picker.** Measured on the live site
at 375 wide, after moving Wednesday's CHEST/TRICEPS to the furthest day offered:

```
scrollTop 260.5 of a maximum 260      - pinned to the bottom
five rows unreachable, elementFromPoint at each centre returns something else:
  Nov 25 [Back to its own day], Nov 26, Nov 27, Nov 28, Nov 29
the hidden rows end at y 221; the visible list starts at y 268 - not even a sliver
```

"Back to its own day" is always the FIRST row, so it is always the first thing
hidden. Tapping where it belongs does nothing, which reads as a broken button.

**The cause is not what it looks like, and the finding's guess was wrong.** It
looks like the picker scrolls the "currently here" row into view. With the
workout on Nov 29 — a row that happened to fit on screen — the list opened at
0 and nothing scrolled at all. The real cause: **the list keeps the offset from
the last time the picker was open**, and a member only ever leaves it scrolled
DOWN, because scrolling down is how they reached the later day they picked. The
correlation between "moved it far away" and "list is scrolled" is real; the
causation runs the other way.

**The trap, which is the part worth keeping.** Measured step by step:

```
start: 0    after subtitle: 0    after innerHTML: 0    after .visible: 260.5
```

The jump happens on `classList.add("visible")`. A hidden overlay is
`display:none`, so the list inside it has no scroll box: reading `scrollTop`
answers 0 whatever the real offset is, and **writing it is silently ignored**.
The browser remembers the offset and restores it when the overlay is shown.

So the obvious one-line fix, written a line too early, looks right and does
nothing — and `openNotebook()` has had exactly that for months:

```js
document.getElementById("notebook-page").scrollTop = 0;   // dead
document.getElementById("notebook-overlay").classList.add("visible");
```

under a comment saying "Opening starts at the top". It never did. (None of
Jordan's notebook tabs are long enough to scroll today, so I am not claiming a
symptom there — only that the line cannot work.)

**The fix is `showOverlay()`**: add the class, then reset the scroll of the
overlay and every scrolling area inside it. **All 24 modal overlays** go through
it now, not just the move picker — the same browser behaviour applies to every
one of them, and the next list someone puts in a modal should not have to
rediscover this. Screens, tabs and the toast keep their own class toggling.

Proved general before shipping, on the same gesture, same browser, two builds:
the **swap picker** — 240 rows — scrolled to 3200 and reopened at **3200** on
the deployed build, and at **0** with the top row reachable on the fixed one.

**Checked by `move-picker-opens-at-top.test.js` (20 checks)**. The fake scroller
models the measured behaviour exactly: a write while hidden is thrown away and
the remembered offset comes back on show. That is what makes the ORDERING
checkable — the mutant that resets before showing is killed by seven checks,
and it is the version anyone would write first. Seven mutants, all killed.

Jordan's workout was moved and moved back during this; `scheduled_items` is
back to **0 rows** on the server, deleted rather than left behind.

**Still open, and Chris's call:** at the top of the list there is now nothing
hidden, but at the BOTTOM the list ends flush after the seventh row — no
half-row, no fade — so the five later days give no hint they exist. Scrolling
down in a list is the natural gesture and scrolling up in one that starts at its
top is not, so this is much better than it was; a fade on the bottom edge when
the list can scroll would finish it.

### The warning outlived the number it was about (2026-11-25, tester T-90)

**An empty box, red, with "Over 2000 — not saved" beside it, two minutes and
two rotations after the number it was about.** On an EMOM there is one weight
box; the clock hands it to the next exercise each minute and the app refills it.
Reproduced on the live site by walking the real clock a minute at a time:

```
minute 2  typed 2500      value "2500"  class "...is-bad"  warning shown
minute 3  Burpees         box hidden, still carrying both
minute 4  Goblet Squats   value ""      class "...is-bad"  warning VISIBLE
```

The member is being told an empty box was not saved, about a number they typed
two minutes ago, on a rotation they never touched.

**The cause is two things that should have been one.** The value and the red
mark beside it were written in different places: `fillWeightBox()` set the value
and re-armed the box, and `markWeightInput()` decided the mark — and nothing
made the second follow the first. Four places wrote a box's value and only some
of them marked it.

So there is now **one writer**. `setWeightBoxValue()` writes the value and marks
the row from what it just wrote, and it is the only place a weight box's value
is set: by the member's keystroke through `readWeightBox()`, by the EMOM refill
through `fillWeightBox()`, by the correction in `undoWeightSplice()`, and by the
carry-down in `carryWeightDown()`. The mark cannot fall behind the value because
it is set in the same breath.

It only assigns when the value actually differs — assigning an input's `value`
moves the caret to the end in some engines, and this runs on every keystroke.
That is a checked property, not a comment: the mutant that assigns
unconditionally is killed by a box that counts writes.

**Checked by `stale-weight-warning.test.js` (44 checks)**, which drives the real
`syncEmomWeightField()` across rotations — type, roll the minute on, roll it on
again, and look at what arrives. Ten mutants, all killed, including putting the
raw assignment back in each of the four callers one at a time.

**Left deliberately:** during the bodyweight minute the hidden box still carries
the old mark, because nothing refills it while it is hidden. It is corrected the
moment it is shown, which is the moment it can be read. Clearing it on the way
out would be a line with no observable effect.

Four older weight-box suites needed the new function lifted, and their fake
boxes grew a row and a class list so they now watch the red mark as well as the
number — `weight-box-one-door`, `weight-box-race`, `weight-box-second-tap`,
`weight-typo`, `refused-weight-leaves-nothing` and `pasted-weight-intact` all
still pass unchanged otherwise.

Verified in a real browser on both sides, and the per-set column re-checked
after the refactor: `2500` into set 1 still leaves one warning on set 1, rows
below empty and unmarked, nothing stored.

### A number put in all at once came out scrambled (2026-11-25, tester T-91)

**A box holding 35, a tap, and 50 pasted into it gave 05 — five pounds, on
every set of that exercise, under the cap, with no warning.** Reproduced on the
live site before changing anything, with real gestures: box typed to 35, tapped
again, caret moved inside with the arrow keys, then 50 put in in one go. Box
`05`, sets 2, 3 and 4 at `5`, `setWeights` all four sets at 5.

**It is not only a paste**, which is what the finding was first written as. It
is anything that puts in more than one character at once: an autofill, a
dictated number, a clipboard suggestion above the keys, a keyboard that inserts
a whole word. Typing one character at a time is clean, which is why this
survived five previous weight-box findings — every one of them was tested by
typing.

**The cause is the correction's arithmetic, not the arming.** `splicedAddition()`
worked out what had been put in by matching a common prefix and suffix. That is
exactly right for ONE character and a guess for several: for `was="35"`,
`now="3505"` the prefix match eats the original 35 and hands back `"05"`. The
same arithmetic answers `"7.53"` for a 3 with 37.5 put in front of it, and
`"205"` for the `12.5` the tester checked against the running page.

**The fix uses what the browser already knows, and I read it off the live site
before writing a line** — the T-74 lesson, where the first attempt rested on
`beforeinput` and that engine never delivered it. A real multi-character
insertion carries:

```
inputType "insertText"   data "50"   selectionEnd 3   value "3505"
```

So the caret sits immediately after whatever was just put in. `insertedIntoBox()`
takes the insertion point from the caret (`at = caret - added`), checks that
what sits in front of it and what follows it are what the old number had in
those places, and returns the slice between. `data` is a cross-check, not the
rule, because a paste reports none. **The caret is exact where the prefix match
was a guess.**

`splicedAddition()` stays, used only when an engine reports no caret at all, and
only for a single character — where it is unambiguous. Several characters with
no caret are **left alone** rather than guessed at, which keeps T-74, T-80, T-83
and T-85 fixed in that degraded case without inventing a number.

**One thing deliberately removed.** The first version had a bounds test on the
caret. Mutation testing showed it could not change an answer: a caret outside
the box fails the prefix comparison anyway, because that comparison only holds
when the two strings are the same length everywhere such a caret would put the
split. It was dead, and it implied the two comparisons did less than they do, so
it went — and the check that proves an impossible caret is refused is now killed
by removing the prefix comparison, which is the honest anchor for it.

**Checked by `pasted-weight-intact.test.js` (36 checks)**, which drives the real
lifted functions, including a **336-insertion matrix**: seven starting numbers
× seven inserted numbers × every caret position × `insertText` and
`insertFromPaste`, each asserting the box ends up holding exactly what was put
in. Most caret positions look fine under the old code, which is how this hid.
Ten mutants, all killed. `weight-box-race.test.js` (50) and
`weight-box-second-tap.test.js` (38) both still pass unchanged, which is the
regression guard for the four earlier findings sharing this function.

Verified in a real browser on both sides: before, `05` and 5 lb on four sets;
after, `50` on all four and `setWeights` agreeing — and a single key after a tap
still replaces the box (`50` + `7` → `7`), which is T-85 intact.

### "Not saved" was saving it anyway (2026-11-25, tester T-92)

**The screen said "Over 2000 — not saved" and three sets of that exercise had
just been saved.** Type 2500 into set 1 one key at a time and the app sees 2,
then 25, then 250, then 2500. The third of those is a perfectly good weight, so
it was carried down sets 2, 3 and 4 the way the pre-fill is meant to be. The
fourth is over the cap, so set 1 went red — and cleaned up after itself and
nothing else. Sets 2, 3 and 4 sat there in ordinary black holding 250, and they
were saved: to the phone, to the server as real `lifts` rows, into "last time",
and into personal bests. The tester followed it all the way: Jordan holds three
250 lb KB Swing rows from this, and 250 lb is what that device offers next week.

Reproduced on the live site before changing anything — real pointer, real
keyboard, one character per keystroke, on an `app.js` proved byte-identical to
the deployed build. And while reproducing it, **a second way in**: with set 1
holding a good 100, typing 2500 into set 2 left 250 standing as the exercise's
weight, because the old `stillSet` guard only cleared it when EVERY set of the
exercise had gone empty. `newPersonalBests()` offered that 250 as a PR over a
previous 80. Same lie on the screen, no carry-down involved.

**The shape of it, which is the part worth keeping.** A keystroke in one of
those boxes changes three things, not one: the box, the later untouched sets
that mirror it, and the exercise's own weight. That was written as two branches
in the middle of a render function — one for a number the app accepts, one for a
number it refuses — and the refusing branch did less work than the accepting
one. Not a missing line so much as two places to keep in step, in a function
too big to notice them in.

So it is now one way in, on the player rather than in the render:

- `recordSetWeight(input, inputs, parsed)` — the only thing the input listener
  does. Stores or deletes this box, then the walk, then re-reads the column.
- `carryWeightDown(input, inputs, parsed)` — **one walk, used both ways.** It
  carries the number when the app accepts it and carries emptiness when it does
  not, so the two directions cannot drift apart again. It still stops at any set
  the member set themselves: a refusal on set 1 does not reach a 200 they typed
  on set 3.
- `syncExerciseWeight(exName, inputs)` — the exercise's weight is **read off the
  boxes** rather than set by whichever keystroke happened to be last. The
  invariant: the number the app holds for an exercise is always a number the
  member can see in one of its boxes. The seeding pass goes through here too,
  so `noteWeight()` has one caller on this screen instead of three.

**Checked by `refused-weight-leaves-nothing.test.js` (39 checks)**, which drives
the real lifted methods keystroke by keystroke, including a 41-keystroke clumsy
session that re-checks the invariant after *every single key* — what T-92 left
behind was a number from a keystroke in the middle, not at the end. Twelve
mutants, all killed by named checks: reinstating the old "only carry when
accepted", dropping the re-read, reinstating the `stillSet` guard, ignoring the
touched set, ignoring the exercise boundary, leaving the stored value behind,
leaving the old text on screen, flagging the rows below as bad, skipping the one
door in the listener, and setting the weight per box while seeding.

`weight-typo.test.js` had three shape checks anchored on the old inline
carry-down, one of which asserted a property that is now deliberately false
("the carry-down only runs for a number the app accepted" — it runs for every
keystroke now). Rewritten against the new shape rather than deleted.

Verified in a real browser on both sides of the fix: before, `2500` left
`250 / 250 / 250` and a PR; after, the column empties the moment the number
goes over, nothing is stored, no PR, and correcting set 2 to 110 refills sets 3
and 4 and leaves the 100 on set 1 alone.

### Signing out takes the data off the device with it (2026-11-24, tester T-88)

**Log Out ended the session and left everything else exactly where it was.** A
tester counted 17 keys, about 32 KB, belonging to an account that had signed
out of that browser months earlier: completions, daily stats, check-ins,
habits, notebook notes, benchmarks, equipment and saved workouts. None of it
was ever SHOWN to the next member — every read goes through `memberKey()`,
scoped to whoever is signed in — so this was never a data mix-up. It is that a
shared phone, a borrowed tablet or a gym iPad kept the last person's training
history after they had signed out and believed they were gone.

**The sweep already existed.** `discardLocalMemberData()` walks exactly those
keys, including the scheduled items, which are not keyed like the rest, and the
member's entry inside the shared health-profiles object. It was written for a
server-side reset; this is the same sweep for a different reason, with one
condition on it.

**That condition: never anything that has not reached the server.** A store
still marked dirty, or a push still sitting in the in-memory queue, is work
that exists only on this device, and choosing to sign out is not choosing to
throw it away. In that case nothing is cleared and the member is told —
"Signed out. Some work hasn't backed up yet, so it was kept on this device."
A sweep that quietly skipped would be worse than no sweep, because they would
believe the device was clean.

**The sweep is the default and keeping the data is the exception, on purpose.**
A new deliberate sign-out path that forgot to ask for the sweep would bring the
privacy bug back silently; a forced one that forgets `keepLocalData` only costs
a re-download of things the server already has. The cheaper mistake is the one
left unguarded. The forced sign-out — the server rejecting a session, not the
member choosing to leave — passes `keepLocalData: true`, because T-13's
reasoning applies: signing someone out on a bad day already strands them, and
clearing their phone as well would make a recoverable situation worse.

**What this does NOT do: remove what an older sign-out already left.** Another
account's unsynced work could be in there and only that member can say whether
it matters, so it is reported rather than deleted — a new diagnostics line,
"Other accounts on this device: 17 items, about 32 KB". Counted, never read,
never named.

**The counter matches the sweep, by key and not by prefix.** It was written
first as "anything starting with `burnclub-`", which looked right and was
wrong: the equipment list is `burnClubMyEquipment-<id>`. A counter that skipped
it would report a device as cleaner than a sweep would leave it. Both now match
on the member id at the END of the key, and there is a check that the number
reported and the number taken are the same.

**Checked by:** `tests/sync/sign-out-clears-device.test.js`, 42 checks, nine
groups, driving the real `signOut()`, the real sweep and the real
`discardLocalMemberData()` on a device holding two members' data. The dirty
case is checked in both directions — with a dirty flag and with an in-memory
queue entry — and the sign-out still completes in both.

**Mutation-tested**, ten mutants, all ten killed by named checks: no sweep, the
sweep after the member is cleared, ignoring the dirty flag, ignoring the queue,
an unwrapped sweep that takes the sign-out down with it, ignoring
`keepLocalData`, sweeping the Supabase sign-in key, wiping the whole shared
health object instead of one entry, a counter that needs a `burnclub-` prefix,
and one that counts the signed-in member's own data as somebody else's.

**Not verified in a browser yet.**

### An AMRAP round is a rotation (2026-11-24, tester T-82)

**T-76, unchanged, on the AMRAP screen.** A member who works up through the
rounds — 40, then 50 — and backs off to 30 at the end had **30** recorded,
offered as "last time" next week, and used to judge personal bests. The
identical numbers on a per-set screen record 50.

T-76 was committed as covering "an EMOM or AMRAP" and `NOTES.md` said so too.
It covered the EMOM. The tester caught the documentation claiming a case it had
not closed, which was corrected the same day; this is what makes the original
claim true.

**Why it did not already work.** `weightSlotFor()` gives each weight an entry,
and the heaviest entry wins. On an EMOM the clock hands the box to the next
exercise and the app refills it, so a rotation is a MINUTE. On an AMRAP the box
is handed to its exercise once for the whole block and never re-bound, so the
fall-through gave one fixed key per exercise per block and every number typed
overwrote the last.

**There is no boundary in the box — but there is one on screen, and the member
taps it.** A rotation on an AMRAP is a ROUND:

```js
if (kind === "amrap") return `${this.index}|${name}|amrap-${this.roundsForBlock(phase.blockIndex)}`;
```

One line, and it is the same shape as T-81's fix for the EMOM: key the entry to
the thing the member moved through, so returning to it returns to the same
entry. Working up across rounds keeps the heaviest; correcting a typo inside a
round overwrites it.

**The way back is better here than on the EMOM.** T-81 left a known limitation
that nobody had written down: a typo noticed after the minute has rolled is
only reachable by pressing Back repeatedly, and once the block ends it is
permanent. On an AMRAP the way back to a round's entry is the **−** beside the
round counter — one tap, on the same screen. Mistype, log the round, notice,
step back, correct, step forward. There is a check for exactly that sequence.

**The limitation, said out loud:** a member who never touches the round counter
has one entry for the whole block, which is precisely what happened before this
change. Nothing is lost — the behaviour degrades to the old one rather than to
something worse — but nothing is gained for them either. Whether members
actually use the counter is a question about how people use the app, not about
this code, and it is worth knowing before trusting AMRAP weights in the
benchmark numbers. There is a check pinning that degraded case so it cannot
change without being noticed.

**Checked by:** `tests/sync/round-weights.test.js`, grown from 46 checks to 71.
The new ones drive the real `weightSlotFor()`, `noteWeight()`, `roundsForBlock()`
and `bumpRounds()` — the real round counter rather than a copy of it, which is
why the test now carries just enough `document` for `bumpRounds` to write the
count to. They cover the finding's own numbers, a correction inside a round, the
minus-button recovery, the degraded no-counter case, two exercises in one round,
a refused number clearing only its own round, a second AMRAP block keeping its
own count, and the per-set screen being untouched.

**Mutation-tested**, seven mutants, all seven killed by named checks: no AMRAP
slot at all, a slot that ignores the round, one that reads the count off the
wrong block, a key that puts the exercise where `topWeightsFrom` cannot find it,
a round counter that will not go back, one that counts rounds on phases that
have none, and the EMOM reading rounds instead of minutes.

**One mutant survived the first pass and the check it needed was real, not
cosmetic.** Reading the round count off block 0 instead of the current block
looked equivalent — the phase index already separates two blocks' entries — but
it freezes the count while the member is on the second block, which silently
turns that whole block back into one entry. The check now works up across rounds
inside a SECOND AMRAP block.

**Not verified in a browser yet** — the tester had the pane for run 16.

### Starting a workout no longer bins the one you are part-way through (2026-11-24, tester T-86)

**Four blocks and seven weights, gone without a word.** A member leaves a
workout with the X, Home shows "WORKOUT IN PROGRESS · Resume for 2h 0m", they
tap a workout in the Calendar and tap Start Workout — and everything they
logged is gone. No question, no warning, no way back. There is one in-progress
record per member, so the new session's first `persist()` wrote over it and
there was nowhere for the old one to go.

It was worse with the SAME workout, because the detail screen for a workout you
are half-way through said only "Start Workout". There was nothing on it to say
a session was waiting, and "Start Workout" is what a member would tap expecting
to carry on.

**The app already knew how to ask this.** `maybeOfferResume()` has asked since
August — but it is called from exactly one place, entering the app. That is one
of the two moments an unfinished session can be destroyed. This is the other.

**The guard is in `Player.start()`, not on the button that calls it.** The
detail screen's Start is the only route in today, so a guard on the button
would be a guard on today's route; anything that starts a workout tomorrow gets
this for free. That is the same lesson as the weight box, where four fixes in a
row each closed the one door in front of them.

**Three situations, three questions:**

- **The same workout, within the two hours.** "Resume" / "Start over" — the
  question `maybeOfferResume()` has always asked on the way in, now asked here
  too.
- **A different workout, within the two hours.** A real three-way question:
  go back to it, keep it, or bin it. Two buttons could only ask that by leaving
  one of those out, so the overlay gained an optional third. The workout names
  live in the body text so the buttons stay short enough to read on a phone,
  and the answer that destroys something is last.
- **Past the two hours.** Resuming is not offered, because it is not the same
  session any more — the same rule the banner follows when it stops saying
  "Resume" and starts asking to log or discard. Two answers: log it as a
  partial and start, or discard it and start.

**What counts as a session worth asking about** is `hasLoggedWork()` or a whole
block behind them — the same test the resume path and the banner already use,
so all three agree. A record with nothing in it is cleared rather than kept,
because otherwise it would raise a resume prompt later for a session the member
had abandoned.

**And the detail screen now says what the button will do:** opening a workout
you are part-way through reads "Resume workout · Block 3 of 5" instead of
"Start Workout". Past the window it goes back to "Start Workout", because
"Resume" would be a lie.

**Checked by:** `tests/sync/unfinished-not-lost.test.js`, 52 checks, nine
groups, driving the real `offerBeforeStart()`, `unfinishedWorthKeeping()` and
`renderDetailStartButton()` against the real storage helpers — and pressing
every button the overlay offers, because what each answer DOES is the half that
loses data if it is wrong. The record is checked to still exist while the
question is on screen: raising it must not itself destroy anything.

**Mutation-tested**, eleven mutants, all eleven killed by named checks: no
guard, a guard that asks without blocking, clearing the record before asking,
treating the same workout as a different one, dropping the third choice,
leaving the third button's handler bound, offering Resume past the window,
forgetting to clear after logging a partial, a detail button that never offers
to resume, one that offers it past the window, and leaving an empty record
behind.

**A check of mine was vacuous and the mutants found it.** "The third button is
unbound on the next question" passed against a build that left the handler on,
because the test reset its fake DOM between the two dialogs and the second one
got a fresh button. It now runs both questions over the SAME element and then
presses the button, which is what a member would do. Second time today that a
check has been satisfied by the wrong thing — the other was a substring match
in `request-never-answered`.

**Not verified in a browser yet.** The tester was using the pane for run 16
when this was written, and the weight-box findings were all timing races, so a
second page in the same browser was not worth the risk. The overlay's three-
button layout on a phone is the part unit tests cannot judge.

### The panel said nothing had failed while nothing was getting through (2026-11-24, tester T-87)

**The other half of T-84.** That fix made a request the server *refused* name
itself, and it works. But the failure this app actually suffers from is the one
where the server never answers at all — gym wifi behind a sign-in page, one bar
of signal. `noteFailedRequest()` was only ever reached from the branch that has
a response, and the `.catch` branch just re-threw. So a member stuck on the
login screen read:

```
Failed requests: none since this page opened
Server reachable: NO — no answer after 5s
```

The panel's most useful new line was blank in exactly the situation it was
written for, and so was the console.

**Two things were missing, not one.** The tester's fix — record in the catch
branch — is right and is here. But their screenshot was taken four seconds into
being stuck, and at four seconds nothing has timed out, so nothing has failed
*yet*. With only the catch-branch fix, that exact screenshot would still have
said "Failed requests: none" above "Server reachable: NO". Being stuck is not a
failure, so it gets its own line rather than being called one:

```
Failed requests: none since this page opened
Requests still waiting: 2, oldest 4s (GET /rest/v1/completions?select&member_id)
Server reachable: NO — no answer after 5s
```

and six seconds later, past the limit:

```
Failed requests: no answer GET /rest/v1/completions?select&member_id (no answer after 12s) | ...
Requests still waiting: none
```

Both of those are real output from `authDiagnostics()` in a browser, on a
connection that accepts requests and never answers.

**The details that are load-bearing:**

- **Status 0 is worded, not printed.** "HTTP 0" is not a thing that happened to
  anybody; "no answer" is the sentence a stuck member needs to read out.
- **A deliberate cancellation says `cancelled`** rather than being silently
  dropped or reported as a broken connection. Nothing in the app passes an
  outer signal today, so this is a dead branch — but a dead branch that stays
  silent is how T-87 happened.
- **Repeats collapse.** A dead connection fails every retry, and ten copies of
  one line is the line a member is being asked to read out. Matched anywhere in
  the list rather than against the last entry only, because a sync pass cycles
  through several endpoints and the repeats arrive interleaved. The console
  still says every one — that is what a console is for.
- **The recording is wrapped in its own try/catch.** A line written to explain a
  failure must never be able to cause one: whatever happens in there, the caller
  gets the error it would have got anyway.
- **Both lines are read BEFORE the panel's own probes start.** The probes go out
  through `timedFetch` like everything else, so after they start, the panel
  would report its own health check back to itself on every dead connection,
  whatever the member's session had been doing. There is a check on that
  ordering, because it is invisible and one line-move away.
- **The in-flight url is kept raw** and described only when the line is read.
  That set is touched on every request the app makes, and parsing a URL per
  request to build a string nobody asks for is a cost paid for nothing.

**Checked by:** `tests/sync/request-never-answered.test.js`, 50 checks, nine
groups, driving the real `timedFetch()` against a fetch that hangs, rejects or
is cancelled, with the 12-second timer under the test's control. Every case also
records what came back out of `timedFetch`, because the point is that none of
this may change what the caller sees. `tests/sync/failed-request-log.test.js`
grew from 29 checks to 38: the cap is now proved with forty DIFFERENT requests,
since identical ones collapse, and the collapsing has its own checks.

**Mutation-tested**, eleven mutants, all eleven killed by named checks: no
recording in the catch branch, not distinguishing a timeout, calling a
cancellation a failure, printing "HTTP 0", no collapsing, collapsing across
different statuses, letting the recording throw into the caller, not tracking
in-flight requests, never clearing them, dropping the waiting line, and reading
the lines after the probes start.

**One check was weak and the mutants found it.** "The console says no answer"
passed against a build that printed "HTTP 0", because the detail text
*contains* the words "no answer after 12s". It is now asked directly —
`describeRequestStatus(0) === "no answer"` — and the summary is checked for the
absence of "HTTP 0". Worth noting as a pattern: a check that looks for a
substring in a long assembled string can be satisfied by the wrong part of it.

### Tapping a box you are already in (2026-11-24, tester T-85)

**The app's rule is "tapping a weight box replaces what is in it". It held the
first time and only the first time.** A click on an input that already has
focus fires no `focus` event — but the browser still moves the caret to where
the thumb landed. So nothing re-armed, and the most ordinary correction there
is produced the worst number in the app: type `60`, tap the box, type `5`
meaning 65, and the box holds `650`. Under the 2,000 cap, so no warning;
carried down every set of that exercise; four real lift rows; offered as "last
time" next week; filed as a personal best.

**This is the fourth entry point into one bug.** The first three were each
fixed on their own — focus (T-74), the app refilling the field between EMOM
rotations (T-80), a backspace spending the arming (T-83) — and every one of
them hung the arming off a state CHANGE. A second tap changes no state, so
there was nothing to hang it on. What actually endangers the number is the
member putting the caret somewhere, and a **click** says that every time,
focused or not.

So the arming now listens for the gesture, on the document, in the capture
phase, beside the correction itself. Three things follow from that:

- **No screen has to remember.** `armWeightBoxOnTap()` is referenced exactly
  twice — the listener, and itself. A fifth weight box added tomorrow is
  covered without anyone thinking about it, which is the only answer that has
  not failed yet.
- **A weight box is recognised by the mark it already carries.** Every box gets
  `data-weight-box-wired` the first time it is armed, which is the first focus
  or the first refill — both of which necessarily happen before a second tap is
  possible. So there is nothing to add at the three places boxes are built,
  and no fourth place to forget.
- **It selects as well as arms.** That is the visible half: the number
  highlights on the second tap exactly as on the first, so the box stops
  quietly behaving differently depending on how many times it has been tapped.
  The finding's last line is that a member has no way to know the rule only
  holds the first time. The select stays best-effort — correctness rests on the
  correction, never on the select landing (T-74).

**Verified in a real browser before a single unit check was written**, with a
real pointer and real keystrokes, because the first attempt at T-74 passed 21
unit checks against a fix that did nothing: it rested on `beforeinput`, which
this engine never delivers. Three runs on one box, the app's own listeners:

| | result |
|---|---|
| fix on, select landing | `5`, and the number visibly highlighted (selection 0–2) |
| fix on, select disabled | `5` — the browser really did make `650` first, and the correction undid it |
| fix off | `650`, with `data-weight-box-was` stuck at `""` — the tester's reading, exactly |

The middle row is the one that matters: it proves the correction alone is
enough, so losing the select race cannot bring the bug back.

**Checked by:** `tests/sync/weight-box-second-tap.test.js`, 38 checks, nine
groups, driving the real arming and correction in the smallest browser that can
show it. That fake models only what the real one was observed to do — a second
tap fires `click` and no `focus`, and the caret has already moved by the time
the handler runs — and every check counts the input AND focus events it caused,
so a check cannot pass on a box nothing reached. All four numbers the tester
watched go wrong (`2555`, `350`, `450`, `650`) are in there by name, along with
the EMOM field that is never re-focused, three taps in a row, and the T-83
backspace and paste rules holding on a re-tap.

**Mutation-tested**, six mutants, all six killed by named checks: removing the
click listener (22), the handler doing nothing (21), selecting without arming
(3 — caught only by the select-disabled group, which is the whole reason that
group exists), arming without selecting (1), arming anything that is clicked
(3), and registering the listener outside the capture phase (the fake refuses
it outright).

**Not covered here:** reaching a real weights screen in the running app needs a
signed-in session and a workout in progress, which is the tester's job. What
was proved in the browser is the mechanism, against the app's own listeners, on
a box the app itself armed — not a per-screen walk-through.

### "Move this workout" only offers days you can get back to (2026-11-24, tester T-72)

**The picker had its own idea of how far ahead you can go.** The Calendar
draws the member's own programme week plus a one-week look ahead that stops at
the end of the programme — `calendarMaxWeek()`, one function, deliberately
shared with the Next button so the two cannot disagree. The move picker did
not use it. It did its own arithmetic: today through the Sunday of next week,
Monday-based. Two answers to the same question, free to drift, and they had.

Three ways it was wrong:

- **At the end of a programme.** On the last week the picker offered seven
  days past the end of it. The Calendar will not show a week past the
  programme's last, so the workout landed on a day no screen renders — and
  nothing could bring it back, because the only move handle is on the day the
  workout is currently sitting on. The day it came from just read "Moved to
  Wed, Nov 25" and offered nothing. A member moving a missed session in their
  final week lost it.
- **For anyone who did not start on a Monday.** Monday-based weeks only line
  up with the Calendar for a Monday starter. Everyone else was offered days
  out of a week their Calendar cannot show. This is the same mistake the
  Calendar itself made before 2026-10-14, when it ran today→today+6 and
  straddled two programme weeks.
- **Before a programme begins.** A member waiting to start was offered the
  days before day 1.

**The fix is to stop having a second copy.** `moveTargetDates()` now asks
`memberProgramPosition()` and `calendarMaxWeek()` what the Calendar can draw,
and offers that, from today onward. There is a check for this specifically: it
moves `calendarMaxWeek` and confirms the picker moves with it, because a
picker that happens to agree today by doing its own `week + 1` would pass
every other check and part company the moment that function changed.

Two smaller decisions inside it:

- **The end is the programme's last day, not the end of its last week.** The
  Calendar does draw a final part-week in full, so a day past the end would
  render — but Home hides its Today card once the programme is over, so such a
  day is only half a place to put a session. Every Burn Club programme today is
  a whole number of weeks, which makes the two the same; the clamp is there for
  the first one that is not, and a 52-day programme is built in the test to
  pin it.
- **A workout's own day is always on offer**, even when it is behind us.
  Putting it back where the programme had it is how a move is undone, and an
  undo you are not offered is a move you cannot take back.

**Two things in the Calendar changed with it.** The ⇄ handle is not rendered
when there is nowhere to move to — on a finished programme, or on the last day
of one, the list would have held only the day the workout is already on. That
is the dead-pencil bug again: a control that looks like it does something and
does not. And the day a workout was moved AWAY from now keeps a handle beside
its "Moved to Friday" label, so the session is always findable from its own
place in the week. That second one also rescues anything already stranded by
the old range, which is the only reason it is in this change rather than a
later one.

**Checked by:** `tests/sync/move-target-days.test.js`, 47 checks, nine groups.
They drive the real `moveTargetDates()`, `hasMoveTarget()` and
`renderCalendarDayRow()` against the real programmes. The closing group is the
member's own question asked end to end: pick every day the picker offers in
turn, store the move, and ask the shared `scheduledItemsOnDay()` what is on
that date — anything that comes back empty, or on a date the Calendar cannot
draw, is a workout gone missing. It also counts how many moves it actually
made, so the sweep cannot pass by doing nothing.

**Mutation-tested**, eight mutants, seven killed by named checks: the old
Monday-based window (21 checks), dropping the today filter (5), dropping the
own-day entry (1), rendering the handle unconditionally (1), dropping the
origin-day handle (2), ending on the week boundary instead of the last day
(2), and substituting a hand-rolled `week + 1` for `calendarMaxWeek()` (2).

**One equivalent mutant, reported rather than papered over.** Replacing the
window's lower bound with day 1 changes nothing, because the `date < today`
filter already drops every day before the member's current week — today is
inside that week by construction. The bound stays because it states the
window honestly and because it would start mattering the moment the today
filter moved, but no check can tell the two apart today, and writing one that
pretended to would be worse than saying so.

### A refused request now says which one it was (2026-11-23, tester T-84)

**The 400 did not reproduce, and that is reported rather than papered over.**
T-84 said one request came back 400 on every signed-in page load. On the
current build, signed in as Jordan on the deployed site, across four clean
loads, there was no 400 at all: 44 resources, 39×200, 2×201, 1×204, and two
cross-origin responses whose status a page cannot read. Both of those were
checked independently — the Storage avatar answers 200 with a real JPEG and
renders at 158×158, and the Google Fonts stylesheet answers 200 to curl. The
whole signed-in load sequence was then replayed through a `fetch` wrapper
installed before the app's scripts ran: 26 requests, none refused.

Two things worth knowing for the next time something like this is chased:

- **The console in these tools is cumulative, not per load.** Reloading and
  reading the console shows entries from earlier in the session. Two
  consecutive clean loads returned a byte-identical error list, stale entries
  of mine included. So "reload and a 400 appears" can be an old line. That is
  not a dismissal of the finding — it is the first thing to rule out.
- **Resource timing carries `responseStatus` for every resource**, including
  images and cross-origin ones, which is how a whole load was audited at once
  without the network panel — which shows no cross-origin requests at all.

**What was fixed is the half that is fixable, and the half T-84's title is
actually about: nothing anywhere said a word.** Every request this app makes to
Supabase — REST, auth and storage — goes through `timedFetch`, because the
client is built with `global: { fetch: timedFetch }`. That is the one place
that can see a refusal, and it was not looking. Call sites check their own
errors, but only the ones somebody remembered to check, and the two that WOULD
have reported this never fired, so whatever it was belonged to no code path
that looks.

Now a non-2xx response is named on the console with its method, path, status
and what the server said back, kept in a capped list of the last ten, and read
out in the diagnostics panel as "Refused requests" — "none since this page
opened" when there are none, which is itself the useful answer, and the one a
tester without DevTools can report.

**Query values are dropped and only the keys kept.** These strings go to a
panel a member can read out: a member filter carries their id and an auth call
can carry an email address. `/rest/v1/members?select&email&order` says
everything needed to find the request and nothing about who. The fallback for
an engine with no `URL` drops the query entirely and the host with it, so it
can never say more than the main path does.

The response is handed back untouched and the body is read off a **clone** —
verified in a browser, where a request through the wrapper still returned its
194-byte body to the caller. Ten mutations are each caught by a named check,
including one that reads the body without cloning it.

### Going back to redo an EMOM minute is the same minute (2026-11-23, tester T-81)

With the heaviest rule in place, the one way a member could reach a number they
had mistyped was to tap Back and redo the minute. That did not work: `back()`
nulls `emomWeightFor` to force the weight field to re-read, so redoing a minute
came back through `syncEmomWeightField()` and the bare `emomBindSeq++` counted
it as a **new** rotation. The slip and the correction became two entries and
the heavier one — the slip — was kept. 400 corrected to 40 recorded 400.

Rotations are now identified by the MINUTE they belong to. `emomSeqByMinute`
hands out a rotation id the first time a minute is reached and gives back the
same one every time the member returns to it, so going back to a minute returns
to its rotation and retyping overwrites it. Going forward again does not reuse
the minute behind it. The map rides the saved session, so a resumed workout
still knows which minute was which.

**Keyed by the minute, not by the minute alone.** Keying the weight slot purely
on the minute would have been simpler and would have broken the single-exercise
EMOM: there the box never changes hands, so there is one field for the whole
block and today one rotation — per-minute slots would have split it and made a
correction two minutes later unreachable, which is the very problem being
fixed. `syncEmomWeightField()`'s early return is what keeps that case whole,
and there is a check for it.

Seven of eight mutations are caught by a named check. The eighth drops the
block index from the minute map's key and is **equivalent**: `weightSlotFor()`
already puts the block in the slot key, so two blocks cannot collide either
way. It is kept because the map should be readable on its own.

Verified in a browser by driving the real `back()`: three minutes typed
40 / 55 / 400, Back returned to minute 2 and reused rotation 3 rather than
allocating a fourth, the corrected 45 replaced the 400, and the exercise
recorded **45**.

### The weight box the member never taps, and the backspace that spent the fix (2026-11-23, testers T-80 and T-83)

Two holes in the morning's T-74 fix, both found by the tester driving the real
app rather than reading the code — which is the only reason they were found,
since the unit tests were green through both.

**T-80 — the EMOM box is never re-focused, so the correction never armed.**
T-74 armed on focus. On an EMOM the member taps the box once; after that the
keyboard stays up and the app simply **refills the field** with the last weight
as the clock hands it to the next exercise. No focus event, no tap, so nothing
armed — and `15` with `20` typed over it still gave **1205**, under the cap, no
warning, stored and synced. The three per-set screens were fine the whole time,
which is exactly why this was invisible.

Arming is now its own thing, `armWeightBox()`, and the app has one door for
putting a number into a weight box — `fillWeightBox()` — which arms it. Tapping
in is not the only way a box comes to hold a number the member is about to type
over.

**T-83 — a backspace spent the one correction before it was used.** Tap a box
holding `35`, press backspace, then type `40`, and the deletion consumed the
correction; the digits that followed were spliced into what was left, giving
`405` and carrying it down the column. A backspace as the FIRST thing after
tapping in now clears the box, which is what would have happened if the select
had landed — so the member gets the same answer whether it won the race or not.

**That fix rests on `event.inputType`, which was checked before it was used.**
Telling a backspace from a replacement cannot be done from the value: deleting
a character from `25` and replacing `25` with `2` both leave `2`. The plain
`input` event turns out to be an `InputEvent` carrying `inputType` — verified in
a browser, precisely because `beforeinput` had been assumed and was never
delivered at all. An engine that reports no `inputType` gets the safe half of
the rule rather than a guess that could empty a box the member had just filled.

Seven mutations, six caught by a named check. The seventh removes the `return`
after the box is cleared and is **equivalent** — `now` is `""` by then, so the
next guard returns anyway. It is kept for clarity, not for behaviour.

Verified in a browser on the real EMOM field: the box refilled by the app with
focus never leaving it and the caret mid-number took `20` and recorded 20, not
1205; a first-keystroke backspace cleared it and `40` gave 40, not 405; and the
weight recorded across the rotations was the heaviest, 40.

### Home carried on as if the workout had never been moved (2026-11-23, tester T-75)

The Calendar's ⇄ handle moves a workout to another day and the Calendar
honours it. **Home knew about neither half of that.** On the day the member
moved a session OFF, Home still offered it as today's workout; on the day they
moved it ONTO, Home said nothing was scheduled. The two screens disagreed in
both directions — and Home is the screen members actually open, so a member who
trusts it does the wrong session, and the day they meant to clear stays open.

The ordinary case is a swap: move Monday's SHOULDERS/ABS to Tuesday and
Tuesday's HAMSTRINGS/GLUTES to Monday, and the Calendar said HAMSTRINGS/GLUTES
while Home said SHOULDERS/ABS.

**The fix is one rule in one place.** `scheduledItemsOnDay(template, programDay,
dayKey)` answers "what is actually on this day", moves included, and both
screens call it. The Calendar had the logic inline; Home selected straight off
the template with `item.day !== todayProgramDay` and never consulted the move
store at all. Copying the rule into Home would have left two copies to drift
apart, which is how this happened in the first place.

Three details that are load-bearing:

- **A moved workout keeps the programme day it belongs to**, rather than being
  re-dated to the day it landed on. That day is what the completion map from
  T-70 is keyed by, and what lets the Calendar say "Moved from Tue, Nov 24".
- **Only workouts move.** A coach's cardio or reminder stays on the day he put
  it, because it is his instruction about that day — it neither leaves with the
  session nor travels to the destination with it.
- **Home says where it went**, in the Calendar's words: "Moved to Tue, Nov 24."
  rather than "Nothing scheduled today", which reads as though the session
  vanished. The notice is something to say, not a card to offer, so it is kept
  out of the renderer's list the same way the rest-day marker is.

Seven mutations, each caught by a named check — but two of them survived the
first pass and the checks they exposed were worth having. One moved the coach's
cardio along with the workout, which nothing noticed because no day in the real
programme carries both a workout and a coach's item; that case is now built
rather than hoped for. The other let the "moved" notice reach the card
renderer, which would put a broken card where the member's rest day used to be.

Verified in a browser against Home's real renderer: no move → SHOULDERS/ABS;
moved away → "Moved to Tue, Nov 24."; moved onto today → both sessions; swapped
→ HAMSTRINGS/GLUTES, with the Calendar naming the same session for the same
day.

### The EMOM recorded the last number typed, not the heaviest (2026-11-23, tester T-76)

An EMOM gives one weight box per exercise, following the clock round by round.
Work up — 30, 35, 40 — then back off to 25 for the last rotation, and **25**
was what went into the member's history, their notebook, their "last time"
pre-fill and their personal bests. The identical numbers typed on a per-set
screen record 40, because that was deliberately fixed for T-5 and T-24. The
EMOM and AMRAP boxes were never brought in line: `topWeightsFrom()` takes the
maximum across `setWeights`, and those screens write no `setWeights` at all.

It mattered less yesterday, because those weights never reached the server.
T-69 fixed that the same morning, which is what made this live.

**The fix is not "take the maximum of everything ever typed into the box."**
That box is reused, so a member who types 400, sees it and corrects it to 40
would have the typo kept for ever with no way to reach it — the same shape as
T-74, which was the morning's other bug. Instead the player keeps
`roundWeights`, one entry per time the box is **handed to** an exercise:

- correcting a number inside a rotation overwrites that rotation;
- the next rotation is a new entry;
- emptying the box drops that rotation and leaves the earlier ones standing;
- and `topWeightsFrom()` takes the heaviest across them, exactly as it already
  did for the per-set screens.

**Correction (2026-11-23, tester T-82): this covers the EMOM, not the AMRAP.**
The commit and the title said "EMOM or AMRAP" and that was wrong. An AMRAP
hands the box to its exercise once per block, so there is no rotation boundary
to tell a work-up from a typo, and 40 → 50 → 30 still records 30 exactly as
before. The code was right and the description was not. Whether an AMRAP
should take the heaviest at all is open, and is Chris's call.

**Decision (2026-11-23, Chris): keep the heaviest.** Tester T-81 showed the
cost — a wrong number from a PAST rotation cannot be reached, because
correcting it later writes a new entry and emptying the box clears only the
current one, so 400 corrected to 40 records 400. Within a rotation it is still
correctable, which is a narrower window than the commit claimed. Chris chose
heaviest with that known. The Back half of T-81 was fixed the same day — see
below.

`emomBindSeq` counts rotations, and is bumped in the one place the box changes
hands — `syncEmomWeightField()`, past its early return. That early return
matters: `updateClock()` calls it every second, and counting the clock rather
than the change of exercise would make every tick a new rotation. Both the
rounds and the counter ride in the saved session, so a workout resumed after a
phone call still knows what was lifted before it.

A number corrected only AFTER the box has moved on is kept as that rotation's
lift. That is a decision, not an oversight — the rotation happened — and there
is a check saying so.

**Two existing checks broke on this change, and one of them was wrong before
it.** `weight-typo.test.js` anchored on the first `if (parsed.state === "ok") {`
anywhere in app.js; `noteWeight()` grew a braced branch of its own, that match
moved, and the check quietly stopped looking at the carry-down it was written
for. It now finds the right block by the code it contains — and it checks
CONTAINMENT rather than textual order, because the ordering version passed
with the carry-down lifted out of the accepted branch entirely. The other,
in `recorded-time.test.js`, pinned the whole opts literal and so failed merely
because a second field was added; it now checks the field it cares about.

Fourteen mutations of the fix are each caught by a named check. Verified in a
browser driving the real `syncEmomWeightField()` against the real DOM: the
counter advances once per rotation, repeated calls with the same exercise do
not count, and a worked-up-then-backed-off EMOM records 40 while the box still
shows what was typed last.

### Kelly's only coach note, and a typo in all eight weeks (2026-11-23, testers T-79 and T-78)

Two content faults, both invisible to any test of the code.

**T-79 — the note was filed where nobody was standing.** `WEEK_NOTES` was keyed
`"fit-functional-week-2"`. Every tester is on the test-week copy of that
programme, `fit-functional-test-week-1792947605130`. The lookup in
`renderCalendarWeekHeader()` is an exact match on
`` `${m.programId}-week-${weekNumber}` ``, so the note simply did not appear —
and a key that matches nothing looks exactly like a week with no note. They were
in week 2, the week the note is about, when it was found.

It is now one string keyed for both programmes rather than written out twice,
and `programme-content.test.js` fails if a key names a programme that does not
exist or a week outside its length. **Coach notes are authored here, in
`data.js`, not in admin** — so this is the file to add them to, and the test is
the thing that will notice when a new one is misfiled.

**T-78 — `BACK/BICPES`.** It was in week 1, and the fold-in that built weeks 2
to 8 copied it faithfully into all eight. Only the eight `title`s changed.
**The ids still say `back-bicpes-`, deliberately**: the schedule points at them
and members' completions are already stored against them, so renaming an id
would orphan history for the sake of a string nobody sees. There is a check
asserting the ids are left alone, so that stays a decision rather than
something half-finished later.

**Still to do, and it is Chris's to do:** the typo is in the admin app's own
copy of the programme, in that browser's localStorage. `data.js` is downstream
of it, so **the next export and fold-in will bring `BACK/BICPES` straight
back**. The title wants correcting in admin as well.

One thing the browser check turned up on the way: the test's week count was
reading `template.length / 7`, which counts ENTRIES, while
`memberProgramPosition()` uses the highest `day` number — a day can hold a
workout and a cardio item. That read Fit & Functional as a 10-week programme
instead of 8, and would have let a note be filed against two weeks that do not
exist. The test now counts weeks the same way the app does.

### The weight box lost a race against the member's thumb (2026-11-23, tester T-74)

T-60 stopped a tap-and-type splicing a digit into a pre-filled weight box by
selecting the box's contents on focus. That select has to be deferred a tick,
because the browser places the caret after the focus handler runs and undoes a
synchronous `select()`. The tick is a race, and on a phone it loses — from the
second box onward the keyboard is already up, so there is nothing to wait for:

| what the member does | `15` with `20` typed |
| --- | --- |
| taps and types, no pause | **1205** |
| one key lands, then the tick | **0** |
| pauses (the only case T-60 was tested on) | 20 |

1205 is under the 2,000 cap, so it was stored, carried down the column, synced
and filed as a personal best with nothing flagged. The second row is the other
half and is worse: the select arrives mid-word and the next keystroke wipes
what was already typed.

**The fix stops depending on the select landing.** What the box held when it was
tapped is remembered (`weightBoxWas`); if the first thing typed turns out to
have been spliced into that number rather than replacing it, the splice is
undone and only what was typed is kept. Both selects are now best-effort, and
the deferred one is skipped the moment anything has been typed, so it can no
longer eat a keystroke either.

Two details that are the whole fix, not decoration:

- **The correction is one listener, on the document, in the capture phase.** The
  screens' own input handlers are what carry a weight down the column, record it
  against the exercise and check it for a personal best. A correction attached
  to the box would run after all of that, with the wrong number already spread
  around. In the capture phase the value is right before any screen reads it,
  so no screen needs to know this exists — and a fourth weight screen gets it
  without being told.
- **It listens for `input`, not `beforeinput`.** The first version of this fix
  cancelled `beforeinput`, and its 21 unit checks passed — because the fake
  browser in the tests implemented `beforeinput` and the real one never
  delivered it. Caught by probing the real event in the browser before
  believing the suite. An event that may or may not arrive is no basis for a
  fix whose job is to stop a wrong weight being stored.

`weight-box-race.test.js` drives the real focus and typing path with the tick
under the test's control, so the fix is checked at every point in the race
rather than where it used to work; thirteen mutations of the fix are each
caught by a named check. Verified in a browser on the real EMOM box with real
edits: ten cases, twenty-five real input events, and the scenario named in
T-60's own comment — correcting 80 to 85, which used to give 8850 — now gives
85, with the screen's handler shown `8` then `85` and never the spliced number.

### The finish screen said 11 minutes and the app recorded 45 (2026-11-23, tester T-73)

`elapsedSec` was computed only to be printed. What got STORED was
`parseInt(circuit.meta, 10)` — the length the coach wrote on the workout — so
a session skipped to the end of in eleven and a half minutes went into the
member's history, their notebook and their totals as the full forty-five, with
the calories scaled to match. And the finish screen told them they had
completed **all four blocks**, one of which they had just skipped with the
app's own warning still on screen.

Three changes:

- **`logCompletion(circuit, weights, setWeights, opts)`** takes the real
  minutes. `logPartialCompletion` now says it the same way instead of
  fabricating a `meta` string for logCompletion to parse back out — one way of
  saying "this took N minutes", shared by both paths.
- **The elapsed clock is measured properly, now that it is recorded.** The
  player accumulates `awayMs` across resumes, so a session picked up an hour
  later is not logged as an hour longer. Pauses still count, as they always
  have; that is a separate question and nobody has asked it.
- **`blocksWorked(phases, skipped)`** counts the blocks the member did any of.
  `confirmSkip()` records the phase index before advancing off it, and both it
  and `awayMs` ride in the in-progress record so a resumed session still
  knows. A block counts as done if **any** of its real phases was not skipped:
  skipping one round of a superset is not skipping the block, and skipping a
  rest is not skipping anything.

**Checked by:** `tests/sync/recorded-time.test.js`, 33 checks, eight
mutations. One mutation — "the last phase of a block decides" — caught nothing
until a case was added where the LAST round is the skipped one; the fixture
happened to put the skip first, where either rule gives the same answer.

**And then the browser found a bug in my own guard.** I had written "a time of
zero means no time was given, fall back to the label". A scripted run finished
in 0ms and was duly recorded as 45 minutes again — the exact bug, for the one
input my unit test had asserted was correct. Both callers always know the
time; absence is signalled by leaving `opts` out. Zero is now an answer, and a
session of no measurable length records one minute. **The unit test had pinned
my intent rather than the right behaviour, and only a real run disagreed.**

With that fixed, the tester's own scenario end to end on the real workout
(SHOULDERS/ABS, "45 min", three supersets and an EMOM): screen **11:36**,
recorded **12 min**, calories **109** rather than 384, and the sentence reads
**"You finished 3 of 4 blocks of SHOULDERS/ABS."** A full run of the same
workout taking 46 minutes records 46 and still reads "You completed all 4
blocks".

### A workout done on the wrong day counted for nothing (2026-11-23, tester T-70)

The programme asked whether each scheduled workout had been completed **on
its own date**. Jordan did Monday's SHOULDERS/ABS on the Sunday: it saved, it
is in the notebook, it is on the server — and Home still read **0/6 Done This
Week, 0% Program Complete**, with the calendar showing that Monday as an
outstanding workout. There was no way to tell the app it had been done.

Every tester who trains a day late sees this, which in a real week is most of
them. And it was true of the sanctioned path too: a workout **moved** with the
app's own ⇄ handle changed where the card sat and nothing else, so doing it on
the new date counted for nothing either.

**`scheduleCompletionMap()`** now works out, once for the whole programme,
which completion satisfies which scheduled day. Two passes:

1. Exact dates — the moved date where there is one, otherwise the scheduled
   date. This runs first so that a member who trains on the day is never
   mis-assigned, and it is what lets a move land outside its own week.
2. Anything still open is filled from anywhere in that programme week.

The matching is **one-to-one in both directions**: one session cannot tick two
days, and two sessions of the same workout cannot tick one day twice. Home,
the progress percentage and the Calendar all read the same map, so they can no
longer disagree — the Calendar row and Home's counter are now literally the
same answer.

**The week is the window** because the week is the unit the member is shown
("2/6 Done This Week"). A session done the FOLLOWING week does not count
towards the week it was scheduled in — it would make the number on screen
wrong. On a programme that repeats a workout weekly it instead ticks the new
week's slot, which my own test asserted backwards until it failed and made me
look. That behaviour is now pinned deliberately rather than assumed.

**Checked by:** `tests/sync/late-workout-counts.test.js`, 22 checks, six
mutations — exact-date-only (the shipped behaviour), moves ignored, the
one-to-one guard removed, the window widened to the whole programme, the
exact-date pass dropped, and variants not matched. Three of those mutations
threw partway through the file before the map reads were guarded; the runner
caught it as THREW, which is the check added yesterday earning its place.

Then in the browser on the structured demo profile, before and after in one
page: `completionForSlotOnDate('ff-w2-hamstrings-glutes', '2026-11-21')` is
still **false** — the old rule, unchanged — while the new map ticks day 9 from
a completion dated two days later. Home went **2/6 → 3/6** and **13% → 15%**,
and the Calendar's **Sat, Nov 21** row now carries the tick for a session
logged on the 23rd.

### Every weight typed in an EMOM or an AMRAP was thrown away on save (2026-11-23, tester T-69)

`liftsToRows()` wrote the per-set rows and then **returned**, so it never
reached the branch that writes the by-exercise map — and those two screens'
weight boxes are the only writers of that map. In any workout with both kinds
of block the numbers vanished: not written to `lifts`, no column for them on
`completions`, and the next pull rebuilt the local copy from the rows that
were never written, so they left the phone too. Nothing was said at any point.
The member's notebook listed six exercises where they had lifted nine.

**Three of the six workouts on the programme the testers are now on** —
SHOULDERS/ABS, CHEST/TRICEPS and QUADS/GLUTES — put an EMOM or an AMRAP after
superset blocks. So a member on Kelly's week lost weights in half their
sessions. Reproduced against the shipped function before changing it: 6 rows
out of 9, with Devils Press, 2-Way Lateral Raise and Straight Leg DB Crunch
all LOST.

**The fix is the missing `return`**, plus the rule that makes removing it
safe: an exercise that already has per-set rows does not also get a
by-exercise row. The by-exercise map holds one number for the whole session,
so there is no honest set to hang it on — writing it would land on set 1 and
overwrite real data. Per set wins; the by-exercise branch now fills in only
the exercises with no per-set rows at all, which is exactly what an EMOM or an
AMRAP produces. No two rows can then share the upsert key
`(member_id, completion_client_id, exercise_id, set_number)`, which is checked
directly rather than argued about.

**Why the suite could not catch it, which is the part worth remembering.**
`per-set-weights.test.js` puts the same exercise names in both maps — the one
case where the early return costs nothing. 27 files passed before the fix and
27 passed after it. A fixture that is tidier than real data tests the tidy
case; Kelly's real week is the untidy one.

**Checked by:** `tests/sync/mixed-block-weights.test.js`, 20 checks, five
mutations — the early return restored, the overlap rule removed (which
collides on the upsert key), `perSet` never filled, and the `> 0` guard
dropped. Push → pull → push is checked for three shapes, because the pull
rebuilds BOTH maps from the rows and a second push must not grow the set:
that is the T-23 growth bug's shape and this change walks straight past it.

**What this does and does not repair.** A device still holding a completion
with its by-exercise map intact will write the missing rows on its next push,
the way the T-61 numbering repaired itself. A device that has already pulled
since that session has nothing left to send — those weights are gone and this
cannot bring them back.

### Three screens ask for a weight, and only one of them was checking (2026-11-22, tester T-65, T-67, T-68)

Three findings, one chain, fixed together because that is how they bite.

**T-65 — the second and third weight boxes.** T-60 gave the end-of-block "Log
your weights" screen a cap, a cleaner and select-on-focus. The AMRAP list and
the EMOM field ask for a weight too, and had none of it: they called
`noteWeight()`, which was one line — `if (val) this.sessionWeights[name] =
Number(val)`. So 5,000 lb went into a member's history as a real lift and a
personal best, and because the app keeps one heaviest-this-session figure per
exercise and takes the larger, **it also beat a properly capped weight typed
on the good screen for the same exercise in the same workout**. The markup had
no limit either, and `liftsToRows()`'s fallback branch never had the `> 0`
guard its neighbour always did, so `0` and `-50` stored as weights too.

`noteWeight()` now parses what it is handed and clears the entry rather than
keeping a number it will not store. Every box on every screen goes through one
`readWeightBox()` — clean, parse, mark — and both markups are
`type="text" inputmode="decimal" maxlength="7"` like the weights screen. The
point of the shared door is that the next screen to ask for a weight cannot
quietly become the fourth exception.

**T-67 — my own cliff, and it was silent.** `MAX_SET_ASIDE_PER_PUSH = 5` meant
six impossible weights put the member straight back in the T-59 state: nothing
set aside, store dirty for ever, retrying every 30 seconds — and with **no
toast at all**, because the message was only ever sent on the path that did
not abort. The reasoning was sound (row after row refused usually means the
statement is wrong, not the data) but the number was wrong and the silence was
indefensible. Now 20, which is past anything a member types by hand, and the
abort says so. T-65 was the only way to make six impossible weights, so the
two findings went together.

**T-68 — also mine, from the day before.** The input cleaner stripped commas,
turning `12,5` into `125` — ten times the weight, silently, on every set it
carried down to. `normaliseDecimalComma()`: one comma with one or two digits
behind it is a decimal point, anything else is a thousands separator and goes.
`12,5` → 12.5, `1,000` → 1000, `1,234.5` → 1234.5.

**Checked by:** `tests/sync/weight-box-one-door.test.js` (38 checks) plus the
extended `one-bad-row.test.js`, which stopped at a single bad row and now
covers 6, 20 and a batch that is wrong all the way through. Twelve mutations,
each caught by a named check.

**Three mutations caught nothing on the first pass**, and each one was worth
the trip: a redundant branch in the comma reader (removed — both paths gave
the same answer), a missing `> 0` guard that no test reached (a behavioural
check on `liftsToRows` now does), and **a check that passed with the code it
tested deleted**, because a fixed 500-character window ran past the end of
`readWeightBox()` into `markWeightInput`'s own definition and matched the call
there. Brace-matching, not windows — the same lesson as the comment-stripping
one, in a new disguise.

**Then both screens, by hand, at 375 and 320.** The AMRAP list: `5000`
outlines the box in red with "Over 2000 — not saved" under it and stores
nothing, `12,5` stores **12.5** and shows what was typed, `0` stores nothing,
`47.5` stores 47.5, and the row below is untouched throughout. The EMOM field:
the same, plus `99999` refused. Both boxes report `type=text`,
`inputmode=decimal`, `maxlength=7`. At 320 the warning sits on its own line
under the box, inside the viewport, with no page overflow and the whole value
visible.

Chris started the local server in a terminal tab after Bash was denied for a
background process and `preview_start` resolved the `burn-club` config to the
wrong port and attached without starting anything. Worth knowing for next
time: **a tab created by `preview_start` would not navigate to
`localhost:8441` at all** — a fresh tab from `tabs_create` went there first
try.

### The one file the app could not open without, and could not cache (2026-11-21, tester T-55)

`supabase-js` loaded from `cdn.jsdelivr.net`, and the service worker
deliberately ignores cross-origin requests — `if (url.origin !== self.location.origin) return;`
— so that single file was left to the browser's own HTTP cache, which is
empty on a first load and can be evicted. When it did not arrive, `SB` was
null and three things happened at once: `routeOnLoad()` returned at its first
line in silence, the member got an ordinary login form, and
`applyDemoEntryVisibility()` **un-hid "Continue as Guest" and "Preview as Fit
& Functional member"** underneath it. Tapping one puts them in a fake app full
of invented people, which looks a great deal like their account having been
wiped. Nothing was recorded anywhere: this was the last way into the app that
left no trace.

**The fix is to stop depending on a CDN.** `vendor/supabase-js-2.116.0.umd.js`
is the same build, byte-identical from jsdelivr and unpkg (which serve the npm
tarball independently), 218,318 bytes, sha256 `84ee9bf4…5d5ff6`, recorded in
`vendor/README.md` with the steps for moving to a newer version. `index.html`
loads it from here and `SHELL` in `sw.js` caches it like every other file the
app needs. The version stays in the filename so an upgrade shows up in a diff
rather than hiding inside a file called `supabase.js`.

**And it is handled when it still fails** — a first-ever open with no
connection has nothing cached, and a file can 404 after a bad deploy:

- `showSignInUnavailable()` writes a message on the login screen saying the
  app did not finish loading, that they are not locked out and nothing on the
  phone is lost, and to open it again. A blank login form reads like a wiped
  account, which is the thing to head off.
- It logs `library_missing`, which `logAuthEvent()` can do now: since T-53 it
  posts anonymously and does not touch the client. This entry existing at all
  is the point — it was the one state admin could never see.
- `signIn()`'s `!SB` branch logs `signin_no_library` and says the password has
  **not been checked**, instead of "Can't reach the server", which was never
  asked. The other three `!SB` guards are left alone: `changePassword` and
  `setPassword` need a screen `routeOnLoad()` no longer opens, and "Forgot
  your password?" already says something true enough.
- **The demo entries now appear only for `?demo=1`.** They used to appear
  whenever there was no client, reasoning that a copy with no config is
  otherwise a dead login form — but the config is not optional, it is two
  constants in `supabase-client.js`, so in practice that rule only ever fired
  for a member whose sign-in had just broken. Worth knowing if a config-less
  copy is ever wanted; `?demo=1` is how every demo here is actually opened.

**Checked by:** `tests/sync/sign-in-library.test.js`, 23 checks, seven
mutations — back to the CDN, out of `SHELL`, silent return, message without
the log, the old demo rule, the old `signIn` wording, and a truncated vendor
file — each caught by a named check.

Then live, in the state the tester could not isolate: a throwaway copy of the
real page with the script tag removed, served from the local server, deleted
afterwards. The library was genuinely absent, the message showed, the demo
buttons stayed hidden, and both rows went to the live `auth_events` with the
right content — `library_missing` and, after submitting the form,
`signin_no_library` with the email, HTTP 201.

**Two things that cost time and are worth remembering.** The browser pane's
network panel shows no cross-origin requests from a page on localhost, so
"no POST in the panel" was not evidence of anything; wrapping `timedFetch` and
reading what it was handed is what actually answered it. And the first run of
this check was against a **stale `supabase-client.js`** — the page had the new
`app.js` and the old client, because a cache-buster on the HTML does nothing
for its sub-resources. The check page now stamps every local script and
stylesheet it loads. Same lesson as the top of this file, again: prove the
page is running the code you think it is before believing a word of it.

**Not done:** `admin/index.html` and `staff/index.html` still load the same
file from jsdelivr. Same failure, smaller blast radius — it is Chris and Kelly
rather than a member mid-trial — and changing them means verifying three apps
rather than one. Worth doing, as its own job.

### An interrupted workout was STILL logged as "1 min" (2026-11-21, tester T-62)

T-54's fix measured the leftover work in PHASES. That works for an interval
circuit, where a phase is a station. It does nothing for the shape the finding
was actually about: `pushSetPhases()` emits **one** phase holding a block's
whole six-set checklist, so a member who did five of six sets still has
`index === 0`, a fraction of zero, and the one-minute floor. Reproduced
against the shipped function before changing it — five of six sets with 26
minutes in the player came back `1 min`, with the comment above it claiming
that case was fixed.

I verified T-54 on a workout whose phases tick along per round and generalised
from it. The case the finding named was the one I did not run.

**The record has always carried the answer.** `persist()` writes `startedAt`
and refreshes `lastSeenAt` on every heartbeat, so first-start-to-last-beat is
the time the player was actually open, to within one heartbeat. That is now
what a partial under one block is measured by, through
`partialMinutesOnTheClock()`. Not `Date.now()` — they walked away hours ago
and the clock kept no watch over an empty room, which is what the original
comment was right about.

Capped at the workout's own stated length, for two reasons: a phone left on
the weights screen all afternoon keeps the heartbeat ticking, and a member who
resumed once and left again has the gap between the two stints inside that
span. The phase fraction stays as the fallback for a record with no usable
timestamps. One whole block or more is unchanged — blocks remain the unit once
one is finished, and that decision was not this fix.

**Checked by:** `tests/sync/partial-duration.test.js`, 29 checks on the real
`logPartialCompletion` with a stubbed `logCompletion`, plus eleven mutations.
Three of those mutations caught nothing at first because the guards they
targeted were redundant — `last <= started` and an `isFinite` on the inputs
were both already covered by the check on the minutes. The function now has
two guards and each one is load-bearing: dropping either fails a named check.

**The tooling hole this opened, which is the part worth remembering.**
Lifting `logPartialCompletion` into `partial-workout-kept.test.js` no longer
worked, because it now calls a function that test did not lift. The file threw
**part way through** — and `run.sh` could not see it. It only called a file
crashed when it produced NO checks at all; one that prints twelve PASSes and
then dies reported "12 passed, 0 failed" and looked green. I compounded it by
reading the suite's output through `tail -4`, which shows the summary line and
nothing else. `run.sh` now fails any file whose output contains `Exception:`,
and that guard was proved by removing the lift again and watching it report
THREW. **Third time in this file: the thing that watches was itself
unwatched.** Read the whole suite output, not the last line of it.

**Not repaired:** completions already written as "1 min" stay as they are. The
in-progress record they were derived from is long gone, so there is nothing
left to recompute them from.

### Weights were filed against the set they were typed in (2026-11-21, tester T-61)

`lifts.set_number` recorded the order the boxes were filled, not which set the
weight belongs to. `liftsToRows()` numbered each exercise's sets from
`Object.keys(c.setWeights)`, which is insertion order — and clearing a box
**deletes** its key while retyping **re-inserts it at the end**. So going back
to correct one number sent it to the bottom, and a descending scheme entered
from the lightest set up came out exactly inverted. Reproduced against the
shipped function before touching it: four sets entered bottom-up gave
`Set 4 → 1, Set 3 → 2, Set 2 → 3, Set 1 → 4`.

The set labels were in the keys the whole time (`"<n>|Exercise|Set 3"`), and
the label is what the member saw. So the label decides, through one new
`setNumberFromLabel()` — "Set 3", "Set 3 · left side", and the pre-2026-10-16
"Round 3" all read as 3.

**Three cases, and the second is the one that needs care.**

1. **Player keys** (segment 0 is the block index, which repeats): number from
   the labels when they are all present and distinct. This is the fix.
2. **Keys pulled back from the server** (segment 0 is the server's own
   set_number): the numbers stand, *unless* the labels are a rearrangement of
   the same numbers — then they are put back where they belong. That repairs
   rows this bug has already crossed, including the ones sitting on Jordan's
   account now, **without ever writing to a slot that was not already in
   use**. Writing to new slots and leaving the old rows behind is exactly what
   T-23 cost: 6 rows to 12 to 16 to 19 to 20 over five opens.
3. **Labels that cannot decide** — a cued superset legitimately shows two
   "Set 1"s, left and right. Then the old behaviour, except ordered by the
   label first, so set 1 still comes before set 2 whoever typed what first.

**Checked by:** `tests/sync/set-number-order.test.js`, 30 checks, driving the
real `liftsToRows()` **and** the real pull (`liftsOntoCompletions`), so the
round trip is checked rather than assumed: eight different shapes each pushed,
pulled and pushed again, and the second push must agree with the first. That
is the property the growth bug broke, and it is what stops a repair rule from
becoming a drift. Nine mutations, every one caught by a named check —
including restoring the original insertion-order line (8 checks fail),
dropping the rearrangement guard, refusing to repair crossed rows, accepting
duplicate labels as authoritative, and comparing the two numberings unsorted.
One check was weak and mutation found it: the cued-superset fixture happened
to be typed in an order where insertion numbering looked right, so it now
types set 2 first.

`set-number-growth.test.js` and `per-set-weights.test.js` still pass unchanged.

**What this does not do:** labels that are not a rearrangement of the server's
numbers are left alone (a legacy row labelled "Set 2" sitting on set_number 1
stays there). Repairing those means writing to slots nothing is using, which
is the orphan case above. If Chris wants those cleaned, it is a SQL job with
eyes on it, not a rule in the sync path.

### One mistyped weight stopped every weight that member ever logged (2026-11-21, tester T-59 and T-60)

Two findings, one failure chain, fixed together because fixing either alone
leaves the member broken: the typo is how they get there, the batch push is
what makes it permanent.

**T-60, the typo.** The weight boxes are pre-filled, deliberately, so a member
can correct one number. Tapping a pre-filled box dropped the caret wherever
the thumb landed, so correcting 80 to 85 produced **8850**, carried down into
every set of that exercise. At 86px the box scrolled rather than wrapped, so
it displayed `8850` while the field held `888550`. 8850 is under the column
limit, so it saved and was announced as a personal best.

The obvious one-line fix does not work and looks like it does: on an
`<input type="number">`, `select()` silently does nothing and
`setSelectionRange()` throws `InvalidStateError`. The tester ran both against
the live element. So the box is now `type="text" inputmode="decimal"` with a
`maxlength` (which number inputs also ignore), it selects on focus, and what
is typed replaces the number instead of being spliced into it.

Everything a box holds now goes through one function, `parseLoggedWeight()`,
in all three places that ask — seeding the pre-fill, every keystroke, and the
test. It answers `ok`, `blank` or `rejected`, because "they did not lift it"
and "that number must not be stored" are different answers. A rejected number
is **not** stored, **not** carried down, and the row says so in red under the
box: "Over 2000 — not saved". The cap is `MAX_LOGGED_WEIGHT = 2000`, one
constant, far above any real lift in either unit and far below the column's
9999.99. The box went to 96px so everything it will now accept is visible.

**T-59, what made it permanent.** `lifts.weight` is `numeric(6,2)`, PostgREST
fails the **whole statement** on one unacceptable row, and `pushRows` carries
the member's entire history for a store. So one weight of 12345 meant not one
weight from any workout — past or future — ever reached the server again,
retried every 30 seconds for ever, while the finish screen said "Nice work!".
The only warning that ever fired said their workouts had not backed up, which
was false: the workouts had, the weights had not. **This is the same shape as
the duplicate-rows incident that cost 33 days**, two notes above this one.

`pushRows()` now splits the batch when the server refuses the DATA, lands
everything either side of the bad row, sets that one row aside, and names it:
"Cable Row 12345 couldn't be backed up (numeric field overflow). Everything
else did." The store then goes clean, so the next workout backs up normally
and the stale-backup warning stops shouting about work that did arrive.

Three guards on that, each one load-bearing:

- **What counts as a refusal.** Postgres class 22 (data) and 23 (integrity),
  or wording that says overflow / out of range / invalid input syntax /
  violates a named constraint. A dead connection, a timeout, an expired token
  keep the old behaviour and are retried, because those come back.
- **RLS is deliberately NOT a refusal** (code 42501, or the wording). A policy
  can be fixed server-side, and every row would fail it — treating that as
  "one bad row" would set a member's whole history aside one row at a time.
- **`MAX_SET_ASIDE_PER_PUSH = 5`.** A batch refused row after row is not one
  bad number, it is the statement being wrong. Past five, the push stops, puts
  back everything it set aside, and fails normally for a later retry.

Set-aside rows live in memory only (`REFUSED_ROWS`), so a reload tries them
once more — right, if the cause was fixed at the other end. The member is told
once per push, not once per retry.

**Checked by:** `tests/sync/weight-typo.test.js` (32 checks) and
`tests/sync/one-bad-row.test.js` (30 checks), the second driving the real
`pushRows` against a mock server that enforces numeric(6,2) statement-wide,
the way Postgres does. Sixteen mutations between them, every one caught by a
named check — including reverting the box to `type="number"`, gutting the
focus handler, removing the cap, raising it above the column, moving the
carry-down out of the accepted branch, restoring the original single-shot
`pushRows`, failing the store on a set-aside row, treating RLS as a refusal
again, and removing the five-row limit. One check was defective and found by
mutation: `input.select()` appears elsewhere in app.js, so a bare search for
it passed with this handler emptied — it is scoped to the handler now.

Then in the browser at 375 and 320, with a **real tap and real keystrokes**,
not synthetic events: tapping a box pre-filled with 80 selects the whole
value, typing 85 gives 85 and carries 85 down; typing 8850 turns the box red,
prints "Over 2000 — not saved" under it, stores nothing for that set, and
leaves the set below untouched. No page overflow at either width, and both
the cap and the longest value the app accepts fit inside the box.

**Worth knowing before T-61 is taken.** Correcting a rejected number deletes
that set's key and retypes it at the end of the object, which is exactly the
trigger for T-61 (`lifts.set_number` follows `Object.keys` insertion order,
not the set label). The fix for this makes that path slightly easier to reach.
T-61 is one sort away and it is the next thing to take.

**Not fixed here:** the warning wording in `warnIfStale()` is unchanged. It
stops lying as a consequence of the store going clean, not because the text
was edited.

### "You completed all 1 blocks" (2026-11-21, tester T-56)

The finish screen read `You completed all ${this.circuit.blocks.length} blocks
of ${this.circuit.title}. 🔥` with no singular. Not an edge case: every Fit &
Functional week schedules a Circuit day (`buildFitFunctionalSchedule()`,
`focusOrder` = the five focus areas plus `"circuit"`), and that Circuit is
built from exactly one block (`buildFitFunctionalCircuits()`, `blocks: [ {
type: "interval", … } ]`). Checked both in the running app: all 16 weekly
Circuit variants (8 weeks × 2 programme variants) have one block, and 30 of the
128 circuits in the seed do — the mobility and ab-burn sessions and every
format demo as well. So this went to every member on the programme, one
workout in six, for eight weeks.

**The wording.** A one-block workout now names the workout instead of counting
to one: "You completed Week 7 Circuit. 🔥". Not "all 1 block" — grammatical, and
still reads like a bug. Two or more blocks is unchanged.

**Why it is a function now.** `completionSentence(circuit)` is top-level rather
than inlined in `Player.finish()`, because `finish()` cannot be lifted into a
test — it is a method with DOM work all through it, and the test pattern this
repo uses (`lift("name")`, brace-match, `eval`) only reaches
`function name(`. Inline, the only thing a test could do is regex the source.
Lifted out, the sentence itself is tested, and the source check is reduced to
"and finish() still calls it".

**Two more strings had the same welded plural**, both on the resume path added
yesterday for T-54 and both reading the same block count: the prompt ("You
finished 1 of 1 blocks of Week 7 Circuit earlier") and the Home banner. Both
now pluralise off the total. The test also checks that **no** string anywhere
in `app.js` follows a raw `blocks.length` with a hardcoded "blocks" — that is
the defect signature, and it is the check that caught the two siblings.

**Checked by:** reproduced first against the shipped sentence lifted verbatim
out of `git show HEAD:app.js` ("You completed all 1 blocks of Week 7 Circuit.
🔥"); then end to end in the player on the local copy in demo mode, driving
the real `Player.advance()` to the real finish screen — one-block Week 7
Circuit reads "You completed Week 7 Circuit. 🔥", three-block Week 1 Shoulders
and Abs still reads "You completed all 3 blocks of …". `tests/sync/block-count-plural.test.js`,
19 checks, every one mutation-proved: nine mutations, including putting the
original inline sentence back, dropping the singular branch, writing "all 1
block" instead, reverting each sibling, and losing the emoji. Suite is 21
files, 310 checks.

**Not a finding, but worth recording:** driving `Player.advance()` by hand past
the end of the phase queue re-runs `finish()` and logs a completion every time
(162 of them, cleaned up afterwards). Not reachable from the app — `advance()`
calls `this.stop()`, which clears the phase interval, before it calls
`finish()`, and the player screen is gone by then, so nothing can call it
again. Demo history was restored to its original 217 rows and 10 keys.

### Five of six sets counted as nothing and was deleted without a word (2026-11-20, tester T-54)

A member does five of the six sets of the first block — or three of four
rounds of a superset — and is interrupted: a child, a phone call, the end of
their gym slot. Two hours later they open the app. **No banner, no prompt, no
toast, no mention of a workout at all.** Everything they logged, including any
weights typed on a "Log your weights" screen, is gone.

The decision to drop a session with nothing behind it is right, and it is not
what changed. The comment above the line — *"Anything with real work behind it
is worth keeping; anything else just goes"* — is a written decision. What
nobody wrote down is the **consequence of how "real work" was measured**: in
whole blocks. A Fit & Functional block is six sets, so five-sixths of a
32-minute workout crossed no block boundary and counted as zero.

`hasLoggedWork(rec)` replaces that test. The subtlety is that `setsChecked` is
rebuilt for each phase, so it cannot be summed over a session — `index` is what
carries the history, and everything else (typed per-set weights, session
weights, AMRAP rounds) is work that leaves a trace while the member is still
on phase one. Erring towards keeping is deliberate: a wrong "keep" costs one
prompt the member taps Discard on, a wrong "drop" costs them their workout.

**Both ends had to move together.** `maybeOfferResume()` dropped the record
and `renderResumeBanner()` hid itself on the same `blocksDone < 1` test. Change
one and the banner offers a session the resume path has already deleted, or
hides one it is about to ask about.

**The duration was a second, quieter loss.** `logPartialCompletion()` pro-rates
on `blocksDone / blocks.length`, which is zero below one block, so a member's
25 minutes of sets would have been written into their own history as **"1
min"** — the fix for a silent data loss would have produced a visible lie
instead. Below one block it now pro-rates on the phase queue. Measured in the
app: one of six phases of a 26-minute workout logs **4 min**, not 1; a whole
block still logs 9, unchanged. A third caller — the banner's own "Log as
partial" button — needed the phase queue passing through too, and was easy to
miss.

Verified in the app, demo mode, with the record's `lastSeenAt` rewound three
hours: partway through block one with weights typed now shows the banner
("You were partway through the first block, then left.") and the prompt, and
the record survives; a session with genuinely nothing in it is still deleted
silently with no prompt; the typed weights come through onto the logged
partial.

`tests/sync/partial-workout-kept.test.js`, 28 checks, mutation-proved four
ways.

**A test-writing note worth keeping.** The first draft reproduced the duration
arithmetic inside the test instead of calling the shipped function, so
reverting the fix in `app.js` failed **nothing** — the mutation run caught it,
not me reading it. The checks now call the real `logPartialCompletion` with a
stubbed `logCompletion`. Third time today that a check turned out to be
satisfiable by something other than the thing it was meant to check (the
deploy grep, the `indexOf("try")` comment, this).

### The log was refused in exactly the states it exists to record (2026-11-20, tester T-53)

`logAuthEvent()` wrote through `SB`, the signed-in client, which attaches the
stored access token to every request. When that token is present but unusable
— damaged, expired, revoked — PostgREST rejects the request **on the JWT,
before any policy is considered**, and the row never lands.

Which means the log failed precisely where it was needed: `entry_threw`,
`return_entry_threw`, `entry_failed`, `return_session_damaged` are all written
at moments when the session has gone wrong. The only trace was a
`console.warn` no phone can show.

The irony is in `27-login-visibility.sql`, which opened this table to `anon`
on purpose — *"the event most worth having is a sign-in that FAILED, and there
is no session at that moment"* — and then the client handed PostgREST a broken
credential it was obliged to reject before it ever reached that policy.

**Measured on the live backend**, same row, same moment, damaged token in
storage:

    through the signed-in client   REFUSED: Expected 3 parts in JWT; got 1
    as a bare anonymous POST       accepted, HTTP 201

**A bare POST, not a second Supabase client.** A second client would work, but
a plain `fetch` with the publishable key is the stronger guarantee: it cannot
pick up a session because it has no notion that one exists. It also avoids a
second GoTrue instance — which would need `detectSessionInUrl: false` set
correctly or it could consume the invite link's URL fragment before the real
client sees it. That is a sharp edge worth not having at all.

Two things fall out of it. `logAuthEvent` no longer mentions `SB` anywhere, so
it keeps working when the Supabase CDN script is blocked (ad blocker, captive
wifi) — the state where it previously wrote **nothing at all**, and which is
its own finding (T-55). And it goes through `timedFetch`, so it has the same
12-second limit as everything else.

Attribution loses nothing: `member_id` was always carried in the row, and the
policy is `with check (true)` with no comparison to `auth.uid()`, so signing
the request bought no attribution and cost the whole record.

**This also closes the caveat T-52 shipped with.** That fix showed the member
a message but could not promise the row would land, because T-52's shape has a
token present. Verified end to end on the live backend: damaged session →
message shown → `return_session_damaged`, HTTP 201.

**Honest note on one check.** I could not simulate `SB` being null by
reassignment — it is a `const`, so my first attempt at that test silently ran
with the client intact. The claim is instead proved by dependency:
`logAuthEvent` references no `SB`, and `timedFetch`, `AUTH_LOG_ENDPOINT`,
`SUPABASE_PUBLISHABLE_KEY` and `appVersion` are all declared in
`supabase-client.js` itself, which loads whether or not the CDN script did.

`tests/sync/auth-log-anonymous.test.js`, 23 checks, mutation-proved three
ways: reverting to the signed-in client fails 4, attaching a member JWT fails
2, dropping `member_id` fails 1.

### The right password, the server's yes, and a button stuck for ever (2026-11-20, tester T-51, T-52)

Two faults, one screen, same outcome: correct credentials and the member gets
nowhere.

**T-51 — a throw nobody caught.** `supabase-js` does not return `{error}` when
it cannot persist the session it has just been handed; it **throws**. The
commonest cause is a browser refusing to write to its own storage: a full
phone, Safari with "Block All Cookies", site data blocked for the origin, a
managed device, or the in-app browser an email app opens an invite link in —
which matters, because invites arrive by email. `signIn()` destructured the
call with no `try`, and the submit handler awaited `signIn()` with no `try`
either, so the throw escaped between `btn.disabled = true; btn.textContent =
"Signing in…"` and everything that would undo them. The button sat on
"Signing in…", disabled, permanently. No message. No `auth_events` row, so the
member appeared in admin as never having tried. **That is the October
complaint word for word: "I put my password in and nothing happened."**

The `try/finally` a few lines below only ever wrapped `enterAfterAuth`, which
that path never reaches. Worth noting that the **Having trouble?** button has
had exactly this belt-and-braces guard since T-11, with a comment saying it
"has to come back even if something in there breaks in a way nobody
predicted". The Log In button, which matters far more, did not.

Now: `signIn()` wraps the call, the profile load, and the accepted-but-no-user
shape; the handler wraps its `await` as well, so nothing between disabling the
button and restoring it can escape. Every exit is logged.

**The wording bug my own test caught.** The first `signInThrewError()` read
`(e.message || e.name)`. A `DOMException` carries the shape in its **name**
and prose in its **message**, so the name was never consulted — and Safari's
"Block All Cookies", the likeliest real trigger of the whole finding, is a
`SecurityError` whose message is "The operation is insecure." It would have
fallen through to generic wording and never told the member which setting to
change. Now reads name and message together. Proved end to end with the real
library and a real storage refusal: `signin_threw | SecurityError: The
operation is insecure.`, correct wording, button restored.

**T-52 — a session that cannot say who it is.** `getSession()` hands back
whatever is in storage when it carries an access token and an unexpired
`expires_at`; it does not require a `user` on it. A bare `!session` check let
that through, and three lines on `session.user.id` threw into
`DOMContentLoaded`'s catch, which warns to a console no phone has and then
shows the login screen. Blank form, nothing on it, no log — **the exact
failure T-14 was written to end, reached by the one route T-14's branch could
not see.**

The honest part: this is not a regression from the T-14 work. `a0a0bf6` never
touched the guard or the dereference; the unguarded `session.user.id` dates to
`ef40255`. What was mine is worse in a quieter way — `storedSessionState()`
*already named this shape* `damaged` ("token has no user id"), so my own model
of corruption contained a state my own branch could not reach, and I did not
notice that the guard upstream was weaker than my classifier. The fix is the
guard the tester suggested: `!session || !session.user || !session.user.id`.
It closes the crash and puts the damaged branch within reach of it at once.

**Why no in-memory storage fallback for T-51.** Tempting — let them in anyway
when storage is blocked. Rejected: there are 54 `localStorage.setItem` calls
across `sync.js` and `app.js`, so a member admitted with storage blocked is in
an app that silently keeps nothing they log. That is the same trade refused
for T-14 four hours earlier, and refusing it twice in one day is the point.
Tell them what is wrong and which setting to change.

**Still open and touching this:** T-53 — `logAuthEvent()` writes through the
authenticated client, so a present-but-unusable token gets the insert refused
("Expected 3 parts in JWT") before any policy runs. For T-51's trigger there
is no token at all, so the anon insert lands and `signin_threw` is safe. For
T-52's shape there **is** a token, so `return_session_damaged` may still be
refused. The message reaches the member either way; the log may not. Fixing
that means a second, deliberately anonymous client for that one table.

`tests/sync/stuck-signin.test.js`, 36 checks, mutation-proved four ways. One
of those mutations initially slipped past a positional check that an
`indexOf("try")` satisfied from a **comment** saying there was a try — the
checks now strip comments first, which is the same lesson as the deploy grep
earlier today: a check that can be satisfied by the wrong thing is not a
check.

### A damaged saved sign-in gave a blank login form and no log (2026-11-20, tester T-14)

The trial's signature failure, and the last one still standing on this path.
Five fixes had landed here since 2026-11-17 and none of them touched it,
because every one keys off the user id — and the whole point of this bug is
that there isn't one.

`storedSessionUserId()` answered `null` for three situations that are nothing
alike: a phone that was never signed in, a phone that was signed out, and a
phone that **is** signed in whose saved sign-in can no longer be read (cut off
mid-write, half-overwritten, evicted in pieces under storage pressure). The
first two want a quiet login form. The third is a member who is signed in, with
their profile and programme sitting in `burnclub-auth-cache` right next to the
damaged token — and they got a login form with **nothing written on it and no
`auth_events` row at all**. Invisible to the member and invisible in the data,
which is exactly what October's unexplained failures looked like.

Reproduced against the shipped function before changing anything: corrupt
token + online = no entry, no message, no log, cache present and untouched.

**The fix is one extra read.** `storedSessionState()` returns `signed-in`,
`none`, `damaged` or `unreadable`. The tell is that the key **exists** but
yields no id. `storedSessionUserId()` now delegates to it, so nothing else
changed.

**What it deliberately does NOT do: enter the app on the cache.** Two reasons.
Offline already does — the `navigator.onLine === false` branch opens on the
saved copy and I confirmed it still does, so the gym case was never the broken
one. T-14 is strictly the **online** case, and there signing in is both
possible and the actual repair: it overwrites the damaged key. Entering on the
cache instead would put the member in an app whose sync can never authenticate,
looking fine, failing quietly, every open, forever. That is the failure mode
this whole run has been about removing.

**Checked, not assumed:** `SB.auth.getSession()` runs *before* this check in
`routeOnLoad()`, so if supabase-js cleared the bad key while reading it the fix
would never fire. It does not — the key survives byte-identical and
`storedSessionState()` still reads `damaged`. And the library's own persist
path (`_saveSession`, what a successful sign-in runs) overwrites the damaged
bytes completely, leaving `state: "signed-in"`. So "sign in once and it'll be
fixed" is a claim the code actually keeps.

**The check that matters in the other direction** is that a first-time visitor
is told nothing. Reporting a damaged sign-in to someone who never had one would
be its own bug, so `none` and `unreadable` stay silent and are pinned by tests.

`tests/sync/damaged-session.test.js`, 31 checks, mutation-proved three ways:
collapsing `damaged` back into `null` fails 13, over-reporting `none` as
damaged fails 4, mis-filing blocked storage as damaged fails 2.

### One unreadable date stopped six testers getting in (2026-11-20, tester T-15)

The finding that killed the October trial. Four `entry_threw` and two
`return_entry_threw` rows on accounts that were not Chris's, all around v54,
and the two that carried a detail both read **`key.split is not a function`**.
Those members had the right password, were signed in, and were handed the
login form with "You're signed in, but the app couldn't finish loading your
account." Six sign-ins, two arrivals on Home.

`formatShortDate(key)` did `key.split("-")` on whatever it was given. It is
called on `completion.date`, `pr.date`, `r.date`, `e.date` — stored records,
rendered on Home. Render happens inside `enterAsAuthedMember()`, and a throw
there leaves a signed-in member on the login screen. **One bad date in one
member's history, and the app never opened again.**

**What the wording rules out.** Reproduced against the old body: a number, a
Date, an object or a boolean all give exactly `key.split is not a function`.
`null` and `undefined` give `Cannot read properties of null (reading 'split')`
— a different message. So the value in those members' data was NOT missing. It
was a number, a Date, an object or a boolean.

**What nobody has found is what wrote it.** Not the server: every date column
is `date`-typed, so PostgREST can only return a string. Not any write path
still in the code — every `logCardioActivity` caller, `recordWeights`,
`monthsAgo`, the sync row mappers and the v54 diff all check out. The only
non-string `.date` anywhere is `todayScheduledItems()`'s `date: today`, which
is never formatted. The tester could not find it either. Most likely a build
that no longer exists wrote it, and it is still sitting in somebody's
localStorage.

So this is fixed as a **rule, not a diagnosis**: a date this app cannot read is
a date it SHOWS badly, never a date that stops it opening. `dateKeyFrom()`
takes anything and returns `"YYYY-MM-DD"` or null; `formatShortDate`,
`parseDateKey`, `daysBetween` and the month grouping all go through it. Junk
now behaves exactly the way a malformed date STRING already behaved — a blank
label, an Invalid Date, a NaN — instead of throwing. `data.js` had wrapped its
two equivalents in `String()` since 165d25f; `app.js` never got the same
treatment.

**A blank beats a plausible lie.** The first version read `12345` as epoch
milliseconds and rendered "Dec 31" — 1969. That swaps a loud crash for a quiet
wrong answer and hides the very thing we are hunting. Numbers are now only
accepted as epoch ms landing between 2000 and 2100; anything else reads blank
and is reported. The test pins this specifically.

**And it now tells us.** `reportBadDate()` names the type and value, once per
session, to the console and to `auth_events` as `bad_date`. `throwDetail()`
appends the top three stack frames to `entry_threw`/`return_entry_threw` —
four of the trial's six rows carried no detail at all, which is where the hunt
stalled. Next time the row says which renderer died and on what.

**Still open, and worth saying plainly:** the cause is not found, only
contained. If a `bad_date` row appears, it will name the value, and that is the
thread to pull.

### The T-13 fix made the retry worse than the first try (2026-11-20, tester T-37, T-38)

Two regressions from yesterday's T-13 work, found by the tester on v72. Both
are the same mistake in different clothes: **a time limit added without a guard
on what happens afterwards.**

**T-37 — the amplifier.** On a phone that has never held this member's
programme — every new invitee's first sign-in — a failed programme lookup wrote
`{ member, program: null }` to the auth cache. That entry is TRUTHY. So the
next open believed this device had a saved profile, took the six-second path
instead of the full wait, timed out, entered on that same programme-less copy,
and dead-ended on the `program-unavailable` screen I had just added. **The
retry was strictly worse than the first attempt, and stayed worse.** The tester
measured it on Jordan's real account: 8.6s and in, then 6.0s and dead-ended
three times running, same connection, server answering correctly throughout.

I did flag `program-unavailable` as "a new way to be stopped at the door". What
I missed is that a failed open MANUFACTURES the condition for the next one.

`usableCachedProfile()` is the fix, and it is a rule rather than a patch: **a
cached profile that cannot open the app is not a saved profile.** Member
present, and either no `program_id` or a programme to go with it. Nothing is
deleted — the entry stays, it just stops counting as something to open on, so
the next attempt takes the no-copy path and waits for the real answer. Applied
at all three places that ask "do we have something saved": the no-session
branch, the returning-visit branch, and `loadAuthMember()`'s offline branch.

**T-38 — the late write.** `within()` stops WAITING for a slow answer; it does
not cancel it. So a profile lookup abandoned at six seconds is still in flight,
and when it landed it wrote the member straight back onto the phone — even if
they had signed out meanwhile, which then let the next offline open walk into
that member's app with no password.

`sync.js` has guarded this exact hazard for the data pull since phase 4
(`abandonHydrate()` / `HYDRATE_GEN`). I gave the profile lookup the timeout and
not the guard. `AUTH_GEN` / `abandonAuthLoad()` is the same pattern:
`loadAuthMember()` captures the generation on entry, holds `AUTH_MEMBER`,
`AUTH_PROGRAM`, `OFFLINE_ENTRY` and the cache write to a single commit point at
the end, and writes nothing at all if the generation moved. `signOut()` bumps
it first, before it clears anything.

**Worth keeping in mind for anything else that gets a timeout**: the pattern in
this codebase is a limit AND a guard on the late answer. Two of the three
places that have a limit now have the guard; if a third appears, it needs both.

Verified against the real `loadAuthMember`/`cacheAuthMember`, and both fixes
mutation-checked — with them removed, the programme-less copy counts as a saved
profile again and the profile is written back after sign-out. T-13's own cases
still hold: a failed lookup keeps both the programme and the saved copy.

**A testing note worth remembering.** The first mutation run reported both
fixes still working, which was false: the server had the mutated file (hashes
matched) but the PAGE was running the browser's cached copy. Checking the
server is not checking the page. The way through was a throwaway `__probe.html`
with `?cb=` on each script tag, plus asserting inside the page that the old
code really was loaded before trusting a single result.

### The diagnostics panel froze in the one situation it exists for (2026-11-20, tester T-11)

"Having trouble?" is the button a member taps when the app is already
misbehaving — it is what they send instead of "it doesn't work", and the first
trial was diagnosed over six days of email precisely because it did not exist
yet. On a connection that STALLED rather than failed, it sat on "Checking…"
forever: nothing resolved, the panel never appeared, the button stayed
disabled, and `diagnostics_opened` was never logged either. So the one screen
built to describe a broken app was broken by the same thing.

Two unbounded waits. The health check used **bare `fetch`**, not `timedFetch`,
so it had no limit of its own — the client's 12-second limit is installed on
the supabase-js client and this request went around it. And `currentSession()`
can wait on the same stalled token refresh as T-1.

Both are now time-boxed at `DIAG_STEP_MS` (5s), with `DIAG_TOTAL_MS` (12s)
around the whole thing in the click handler as a backstop. **A diagnostic that
can hang is worse than no diagnostic**, and "no answer" is one of the most
useful answers it can give — it is the signature of gym wifi behind a sign-in
page, which is exactly what the panel now says.

**The two probes run concurrently.** They ask different endpoints different
questions and neither needs the other's answer; in sequence a stalled
connection meant waiting out two budgets back to back. That was ten seconds of
"Checking…" for someone already stuck. Now five.

**A copy button.** The finding also noted there was no way to get the text out
except a screenshot — and screenshots of this panel cut off the useful half.
It tries the clipboard, and falls back to selecting the panel so a long-press
copy works, which is what people were doing anyway.

**Caught while testing, worth remembering.** Once the probes ran concurrently,
the health check reported `HTTP 200, 5002ms` on a connection where the server
had in fact answered instantly — because the latency was measured after the
`await`, which is the time until we got round to READING it, not the time the
request took. A diagnostic that misreports latency would send us hunting a slow
server that was never slow. It is now timed at the moment it answers.

**No unit test for this one, deliberately.** What broke is timing against a
connection that never settles, plus DOM state; the jsc harness has neither, and
a test with fake timers would pass while the real button hung. Verified in a
real browser instead, against four connections: stalled (panel at 5.1s, was
never), clean failure (0.2s), healthy (0.2s, 77ms to the real server), and one
of each. Button recovers in all four, copy button appears in all four, panel
fits at 375 wide.

### A half-finished backup emptied the server, and the member's other device followed (2026-12-05, tester T-100)

Filed as **Suspected** — "reasoned from code; I did not run the destructive
half", because confirming it meant deleting a real member's notes and trusting
a retry to put them back. It is **confirmed**, in
`tests/sync/half-finished-backup.test.js`, against the real `sync.js`:

| | server rows | the PC's local list |
|---|---|---|
| phone's first backup | 3 | — |
| PC pulls | 3 | w1, w2, w3 |
| phone edits, push's insert fails | **0** | w1, w2, w3 |
| PC hydrates, nothing dirty | 0 | **[]** — `"empty on server — cleared"` |

Six stores back up this way: `showcasedPRs`, `notebookNotes`,
`scheduledItems`, `preferences`, `myHabits`, `savedWorkouts`. `pushReplace()`
deleted every row the member had in the table and then inserted the list
again — two requests, no transaction, no rollback. The delete landing without
the insert left the table empty.

The pushing device was never at risk: the push returns false, the store stays
dirty, it retries. The damage lands on a **second** device, which has nothing
dirty and has pulled before, so none of the guards apply — it reads the empty
table, treats it as the member's real answer, and clears its own copy.

**The reading side is not where this could be fixed.** An empty table really
does mean "the member removed everything", and teaching `hydrateMemberData` to
doubt it would reintroduce the bug replacing stores exist to prevent — your
last unpinned PR would never disappear from your other device.

So the window is closed where it is opened. `pushReplace()` now **writes
first and tidies after**: upsert the new list, read back what the member has,
then delete only the rows the list no longer mentions, named one at a time.
The server moves from the old list to the new one and is never empty between
them. Failure degrades the right way — a failed upsert leaves the OLD list
standing instead of nothing, and a failed tidy leaves a superset (a stale pin)
with the store still dirty, so the next push clears it. One row too many until
a retry is a different order of problem from none.

The one case that still empties the table is `rows.length === 0`: the member
removed everything, which is a delete and nothing else. Pinned by a check.

**Two existing tests had to change, and neither was a product regression.**
`offline-quiet` and `never-pulled-cannot-replace` both simulated a dead
connection by breaking `Q.prototype.insert` only. `pushReplace` reaches for
`upsert` now, so those pushes started succeeding and six checks went red. No
real connection fails inserts while serving upserts; both now break the verbs
a dead connection would. The mock's `.eq()` was also made to **accumulate**
rather than overwrite — it had been keeping only the last filter, so a delete
narrowed by two columns would have matched far more rows than the real client,
which is exactly the wrong direction for a mock standing in front of a
destructive path.

### The invite form reset itself while the account was still loading (2026-11-19, tester T-17)

The T-2 fix went on the Log In button and not on the set-a-password form,
which is every invitee's FIRST screen and always a new device — so it is the
one place the first pull can take up to 30 seconds. The button went back to
"Save and continue", enabled, as soon as the password saved and before the
account had loaded. From where a new tester stands that is a form that has
quietly reset itself, which is indistinguishable from a password that did not
take.

**And a second tap made it worse.** It sent the same password again, and
Supabase refuses a new password identical to the current one — so the member
was shown an error for a password that had in fact been saved, on the only
screen standing between them and the app.

Same shape as the Log In fix: the button now reads "Loading your account…" and
stays disabled until `enterAfterAuth()` returns, in a `finally` so a throw
still puts it back. Seven rapid taps on a slow stub now produce **one**
submission; the old ordering on the identical stub produced seven, with the
button reading "Save and continue" and tappable throughout.

**The same-password error is now a way IN, not an error.** If `updateUser`
says the new password matches the current one, the password they typed is
already theirs, so `setPassword()` loads the member and continues instead of
refusing them. That is the exact state a double tap used to leave them in.

**And the wording is this form's own.** It was using `friendlyAuthError()`,
whose fallback is "Couldn't sign you in. Try again, and tell your coach if it
keeps happening." — a sentence about signing in, on a form that does not sign
anyone in, shown to someone who has not got into the app yet.
`setPasswordError()` covers short, breached, rate-limited, offline and spent-
link, and its catch-all says the password was not saved.

One regex was too greedy on the first pass and is worth remembering: matching
a bare `invalid` for the expired-link case turned "Invalid password format"
into "This link has expired", which would send a member to request a new invite
over a typo. It now matches `expired|jwt|token|session`, and
`tests/sync/set-password-errors.test.js` pins that specific trap along with
"no message on this form talks about signing in". Reverting the fallback to the
old wording fails 2 of its 11 checks.

### A server hiccup could sign a member out, or hand them somebody else's program (2026-11-19, tester T-13)

Three bugs on the entry path, all the same mistake: a failure to ASK the server
was treated as an answer FROM it.

**1. Signed out for a hiccup.** On a returning visit, a failed profile lookup
ran `if (!isOfflineError(null)) await signOut();`. The comment above that line
was right — "only an account problem signs anyone out" — and the line did not
do it. Passing `null` throws the error away, so `isOfflineError` falls through
to `navigator.onLine`, which on a phone means airplane mode and almost nothing
else. A 500, a database timeout, or a captive wifi portal all signed the member
out of an app their phone could have opened perfectly well, and handed them a
login form carrying `friendlyDbError()`'s wording — "Something went wrong
saving that. It's saved on this device and will sync when it can." — which is
written for a failed save and means nothing on a login screen.

Signing out is the worst available answer here: they cannot sign back in until
the server is reachable, and everything they have logged since is on a phone
that now shows a login form. The slow path three lines up already fell back to
the saved profile; only the error path didn't.

`entryDecision()` now makes the call, lifted out of `routeOnLoad()` so a test
can pin it: `enter-from-cache` when the server could not be asked and this
device holds a copy, `stay` when there is no copy (say so, keep the session),
`sign-out` only when the server says the account or session is no good — and
that last one ignores the cache deliberately, because work logged against a
dead session could never sync.

**2. A failed program lookup erased the saved program.** The query read `data`
and ignored `error` entirely, so "the server said no" was indistinguishable
from "this member has no program". `AUTH_PROGRAM` stayed null, and then
`cacheAuthMember(data, AUTH_PROGRAM)` wrote that null over the saved copy —
the one thing standing between the member and a blank app the next time the
signal was bad. The `catch` fallback only ever covered a THROWN error, and
supabase-js returns rather than throws for most server-side failures.

Now the error is read: failed → keep whatever this device already had; genuinely
deleted → clear it, which is correct and is the case the old code was
accidentally right about.

**3. The demo profile filled the gap.** With `AUTH_PROGRAM` null and a real
`program_id`, `applyAuthMemberToProfile()` took `scheduleType` from whichever
demo profile is first in `data.js` — the exact failure that hit the first three
real accounts, which `showUnassignedScreen` was built to prevent. It only ever
guarded the "no program at all" case. A third reason, `program-unavailable`,
now covers "assigned, but we could not load it and have nothing saved", with a
**Try again** button, because reloading is genuinely the fix.

**Also in the family: Change Password.** The current-password check is a real
sign-in, so it counts against the auth rate limit — two mistypes and a retry
trips it, and the member was then told the password they had just typed
CORRECTLY did not match. Any failure said that: no signal, rate limit, server
error. `passwordCheckError()` now separates "your password is wrong" from "I
couldn't check your password".

`tests/sync/entry-failure.test.js` lifts `entryDecision()`, `isAccountProblem()`
and `passwordCheckError()` out of the real source. Its load-bearing checks are
"NOTHING except an account problem signs a member out" and "nothing that is
merely a failed check accuses the member of typing it wrong". Reverting
`entryDecision()` to the old behaviour fails 5 of them.

Verified in the browser with `SB.from` stubbed and the real `loadAuthMember`,
`loadCachedAuthMember` and `cacheAuthMember`: a failed lookup keeps both the
program and the saved copy; a deleted program clears both; a hiccup with a
saved profile opens the app and never calls `signOut`; a refused session signs
out even with a saved profile. Old code on the identical fixture: program lost,
saved copy wiped, member signed out.

**Worth watching after this ships.** The `program-unavailable` screen is a new
way to be stopped at the door. Anyone it blocks was previously getting a
demo-shaped app, so it is the better answer — but it is on the entry path, and
`blocked_program_unavailable` in `auth_events` is the thing to check if anyone
reports being unable to get in.

### "A reset link is on its way" was said whatever had happened (2026-11-18, tester T-12)

`sendPasswordReset()` returned an error for one case only — a rate limit — and
`null` for everything else, which the handler then reported as success. So a
member with no signal, a mistyped address, or a mail server that was down was
told a link was coming and then waited for an email that was never sent. This
was the button T-3 had just started sending people to, which is what moved it
up the list.

**Two different things were being hidden and only one of them on purpose.**
Hiding WHICH ADDRESSES ARE MEMBERS is deliberate: answer that and the login
form becomes a membership check for anyone who finds it. Hiding "you are
offline" was a side effect of how that was implemented, and it is the one a
member actually needs told. Every case `resetError()` now reports describes the
REQUEST and none of them describes the ACCOUNT, so the secret is kept:

| what happened | what they see |
| --- | --- |
| tapped again inside the limit (429) | wait a minute, then try again |
| no connection / dropped request | check your connection and try again |
| address refused (422) | check it for typos |
| our mail server failed (5xx) | our end, not yours — or ask your coach |
| anything unrecognised | couldn't send it — try again or ask your coach |
| sent | if that address is a member, a link is on its way |

Offline and a malformed address are both caught before the request goes out, so
neither costs a round trip. The old code also had no `try`, so a request that
threw rather than returned took the whole handler down and the member saw
nothing at all.

**The button now disables itself while it works** and says "Sending…". It gave
no sign anything was happening, so an impatient member tapped it repeatedly —
and four taps is the quickest way to the rate limit that then locks them out
for a minute, on the one screen where they are already stuck. Four rapid taps
now produce exactly one request.

**The success message is no longer red.** It shares an element with the errors,
and being told a link is on its way in error type reads as a failure
(`.login-error--ok`).

Logged either way — `reset_sent`, `reset_failed`, `reset_rejected` — so the
next trial can tell "never asked for a reset" from "asked, and the email never
arrived". That is the same gap T-3 closed from the other side.

`tests/sync/password-reset-errors.test.js` lifts `resetError()` out of the real
`supabase-client.js` rather than copying it, so the test cannot keep passing
after the shipped version changes. Its last check is the one that matters: no
message may say whether the address belongs to a member.

Verified in the browser at phone width with `resetPasswordForEmail` stubbed, so
no real email was ever sent: all seven outcomes worded correctly, offline and
the mistyped address making zero network calls, the four-tap test making one,
and the success message rendering in ink rather than red.

### One missing element could still silence every button after it (2026-11-18, tester T-4)

The 2026-10-27 fix introduced `on()` and converted `wireStaticControls()`.
It did not convert `wireRemainingControls()`, which had 38 bare
`getElementById(...).addEventListener(...)` lines and no try/catch around its
call — so the original bug was still live, one function along.

**Triggered rather than reasoned about.** Removing a single element
(`player-pause-btn`) and re-running the wiring as boot does: TypeError, wiring
stopped at 41 elements, and **Mark Set Complete, skip rest and Log Out were
never wired**. The member starts a workout and then cannot advance a set or
log out, on a page that looks completely normal.

**The finding's list of five buttons is not quite the rule.** Which controls
die depends on which element is missing — it is everything wired *after* it in
source order. Start Workout survived the test above only because it sits
earlier in the function than the element removed.

Two more places had the same shape, both found while fixing this:

- **`wireAuthControls()`** — 3 bare bindings, and it runs FIRST inside the
  `DOMContentLoaded` handler, so a throw there means `routeOnLoad()` and
  `endBoot()` never run and the member watches the boot logo forever. If
  `forgot-btn` were the missing element, the `set-password-form` binding dies:
  that is the invite-email flow. Converted. Left UNWRAPPED by Chris's call
  (2026-11-18) — `on()` removes the realistic cause, and wrapping it would
  trade "no boot at all" for "a login form whose button does nothing", which
  the code's own comments call the worst failure this app has.
- **`bindTour()`** — 4 bare bindings, and it is the first call inside
  `wireStaticControls()`. A missing tour element threw there, the try/catch
  caught it, and every other binding in that function was skipped. The
  2026-10-27 fix was being defeated from the inside.

41 bindings converted, plus `wireRemainingControls()` now wrapped like its
sibling. Verified on the fixed file the same way: with an element removed, no
throw, all 60 bindings attached, all four named controls live, and the console
says `[wiring] no element for <id> - skipping`.

**Still bare, deliberately out of scope**: `renderChallengeCard()`,
`renderSoundSettings()`, `renderCheckinSettings()`, `showUnassignedScreen()`.
These bind as they draw rather than at boot, so a missing element takes out
that one feature rather than the rest of the app.

### The personal-best banner congratulated the wrong number (2026-11-18, tester T-24)

Left over from the T-5 fix. `logCompletion()` derives the true top weight per
exercise, so the STORED best has been right since v63 and "beat X" quotes the
real previous best - but `finish()` calls `newPersonalBests(this.sessionWeights)`
one line earlier, and `sessionWeights` holds whatever number was entered last.

A member who works up to 56 and backs off to 54 on the last set was
congratulated on 54. Worse, when the last set typed was at or below the old
best while an earlier set beat it, there was **no banner and no "Add to
Progress" offer at all** - though Progress showed the new best, so the app
disagreed with itself.

`newPersonalBests()` now receives `topWeightsFrom(sessionWeights, setWeights)`,
the same derivation `logCompletion()` uses one line below, so the number
celebrated and the number stored come from one place. The call still happens
BEFORE `logCompletion()`, which matters: "previous best" must not include the
session being written.

Verified on the deployed build against the tester's real numbers, with
`personalBestFor()` stubbed to a known 36: 51, 52, 53, 56, 55, 54 gave
"54 lbs, beat 36" before and "56 lbs, beat 36" after; a set of 30, 40, 35
against an old best of 36 gave no banner before and "40 lbs" after.

### A weight the screen showed was not a weight the app saved (2026-11-18, tester T-18)

From a member's second session with an exercise onward, "Log your weights"
opens with last time's number already in every box. A member who lifted the
same again — the common case — reads the right numbers, taps Save and
continue, and **nothing is recorded for that exercise**: no row in `lifts`,
nothing in the notebook, no personal best, and "last time" still shows the
older number. The boxes look exactly like ones they typed.

The pre-fill went in as a real `value`, not grey placeholder text, but
`setWeights` was only ever written from an `input` event, so an untouched box
existed only in the DOM. Save and continue never read it.

**The rule is now: what the box shows is what gets saved.** The pre-filled
values are seeded into `setWeights` when the screen renders, rather than read
out of the DOM on the way out, so a member who walks away mid-screen keeps
them too — the same promise the typing handler already made. Clearing a box
now also clears `sessionWeights` for that exercise once none of its boxes hold
a value: before seeding there was nothing to undo for an untouched exercise,
and without this a member who deliberately blanked one would still have it
logged.

**I was wrong about the cause before looking.** I had guessed it was the
`setWeights` key shape — the pull writes `<set_number>|Name|Label` and the
player writes `<blockIndex>|Name|Label` — and told Chris that T-18 and T-24
were probably the same root cause. They are not; the key the box carries is
the key the handler writes. Worth remembering as the third wrong-early call
this week.

**Verified on the deployed build, both directions**, by driving the real
`Player.renderPhase()` with a made-up phase (nothing written to storage or the
server). Before: three boxes reading 34, `setWeights` and `sessionWeights`
both empty. With the seeding loop: five boxes across two exercises in
different blocks, every key present and correct. It also confirmed the two
fixes compose — seeded keys carry a block index in segment 0, so T-23's
"preserve only when distinct within the exercise" rightly falls back to 1..k
rather than treating a block index as a set number.

### The same takeover was open in the STAFF app, and admin's was only half shut (2026-11-18, tester T-19)

Finishing T-19 turned up two things the tester had not looked at.

**A member's own NAME, in two admin places.** The first fix escaped message
text and sender names at nine sites, but a direct-message thread is *labelled*
with the member's name, and that label went in raw on the dashboard's unread
list — the first screen staff see — and in the inbox conversation list. Members
edit their own name on the Profile tab, so: set the name to markup, send any
message, and it runs when Kelly opens admin. Same escalation as before,
arriving by a different field.

**`staff/app.js` had no `esc()` at all.** It renders the same message text,
sender names and member names from the same tables, straight into `innerHTML`:
six sites. Admin was fixed on 2026-11-17 and the staff phone app was never
looked at, so the original attack still worked there in full. It has its own
`esc()` now and every site is wrapped. **If a hole is found in one of the three
apps, check the other two before closing it** — they share the data, not the
code.

**Verified in a real DOM, against the files over HTTP, both directions.** The
payload was an image tag with an error handler, rendered into a div attached to
the document, so a handler that fires really fires. Fixed: 0 elements created,
0 handlers run, the markup visible as text. Then the same test with the two
`esc()` calls stripped back out of the served source: 1 image created and the
handler ran. That second half is the part I skipped last time, when a regex
over escaped output told me the code was still vulnerable and I nearly
"re-fixed" something that was already correct.

### A group's unread count never actually cleared (2026-11-18, Chris)

Opening a group's chat marked its messages read **in memory only**:
`renderGroupChat()` set `m.read = true` on the mapped copies and updated the
badge, but never called `markThreadReadForStaff()`. The direct-message path
does call it, which is exactly why DMs cleared and groups did not — the count
came back on the next load and never cleared on another staff machine at all.
It now persists, and re-renders the group list, because the tree count and the
card's unread dot both read `groupSectionMeta()` at render time and otherwise
hold the stale number until something else redraws them.

**Staff got cache stamps too.** `staff/index.html` had none, so after a
security fix its assets could sit in a browser cache for GitHub Pages'
`max-age=600`. It now stamps the same way admin does.

### The fix for T-5 then multiplied the rows it was meant to protect (2026-11-17, tester T-23)

Caught by the tester on the retest of my own fix, four hours after it went
live. Worth sitting with: the fix was verified — a fresh workout's six sets
survived four reloads, the harness passed, the live rows matched. All of that
was true. It was verified on data the fix had produced, which is the one shape
it could not get wrong.

`liftsOntoCompletions()` rebuilds `setWeights` from the server's rows, keyed by
the server's set number. `liftsToRows()` then renumbered them 1, 2, 3... from
the ORDER of the keys and threw the server's numbers away. That is a no-op only
when the numbers are already exactly 1..n with no repeats. Anything else — an
old workout stored one-number-per-exercise, or a phantom row left by T-5 — got
renumbered onto its neighbours' slots on every open. Nothing was ever deleted,
so the next pull read the bigger set back and did it again. Jordan's two
workouts went 26 → 31 → 46 → 59 → 76 → 113 rows over a handful of reloads,
accelerating, and the member app showed nothing wrong the whole time, because
it only displays one top number per exercise and that number stayed right.

**The fix: number sets per exercise, not per completion.** The unique key is
`(member_id, completion_client_id, exercise_id, set_number)` — it has always
included the exercise — so a number only ever had to be unique within one
exercise. The per-completion counter was never required by the database. Per
exercise, each exercise's run of keys comes back 1, 2, 3... in the order it
already had, so `push(pull(x))` lands on `x`.

The property that was missing, and that `tests/sync/set-number-growth.test.js`
now asserts over five cycles: **opening the app twice must leave the server
exactly as it was.** On the pre-fix code that test reproduces the tester's own
numbers — 3, 5, 7, 9, 11 for an old-style workout and 13, 16, 22, 32 for a
stale device — which is how I know it tests the real thing and not my idea of
it. `per-set-weights.test.js` passed throughout; it only ever tested a clean
12-row workout.

**And then the fix was itself incomplete, which the live data showed within
the hour.** Numbering per exercise made `push(pull(x))` land on `x` only for
workouts already numbered that way. Every workout logged before 2026-11-17 is
numbered the OLD way — sets counting up across all the exercises in a
completion, so Abby's "KB Swing" is three rows whose highest number is 13 — and
on v64 those were renumbered to 1..n with the originals left behind: 6, 12, 16,
19, 20 rows over five opens. The same bug in different clothes. (It grew on v63
too, 6 → 22, so v64 did not cause this one; it just did not fix it, while I
reported T-23 as closed.)

**The real fix is to PRESERVE the numbers, not impose them.** `liftsToRows()`
now reads the number out of the key's first segment and keeps it. The thing
that makes this safe is what distinguishes the two kinds of key: a key the pull
wrote carries the server's set number, which is distinct within an exercise; a
key the player wrote carries the block index, which is the SAME for every set
of that exercise. So: keep the numbers when they are distinct within the
exercise, assign 1..k when they are not. Legacy rows come back byte for byte,
freshly logged sets get 1..k, and both are fixed points.

**The lesson for the next data fix**: a round trip needs a fixed-point test, not
an end-to-end one. "Log a workout, reload, it's still right" cannot fail on
data the new code wrote. "Open it five times and the server does not change"
can.

**Two things this does NOT fix.** A device still holding a pre-v63 flattened
copy pushes it before it pulls, so its first open on v64 still lands that one
number on set 1 of each exercise and blanks that label — bounded, once per
exercise, and the same residual T-5 damage already recorded. And the old
per-completion verify query is now wrong: under per-exercise numbering a
healthy 2-exercise, 6-set workout is 12 rows with a highest number of 6. Group
by exercise, as `supabase/34-undo-t23-growth.sql` does.

### An export is ONE browser, not the content library

Burn Club Test was missing from this export and I assumed it had been deleted.
It had not — Chris built the Burn Club circuits on his machine and Kelly built
these two on hers, so each export is a snapshot of **that browser's
localStorage** and neither is complete.

**This is a live hazard, not a curiosity.** Admin content has no shared
backend, so:

- **No single export is the whole library.** Migrating one wholesale — "replace
  CIRCUITS with what is in the export" — would silently delete whatever lives
  on the other machine. Every migration so far has been ADDITIVE, splicing in
  only the new programme's circuits, and must stay that way until content moves
  to the server.
- **Deleting a programme only clears the server row and THAT browser's local
  state.** Kelly deleting something on her machine leaves it intact on Chris's,
  and the next export from his side brings it back.
- Two people editing the same programme on different machines have no merge —
  last export to be migrated wins.

This is the sharpest argument yet for the content migration in "The next real
piece of work", and worth re-reading before anyone migrates a future export.

### Content notes for Kelly, not bugs

- **"BACK/BICPES"** is a typo in the workout title. Members see it.
- **30 MINUTE BURN TEST is copies of the F&F Test workouts** — the ids carry
  `-copy-`. One was trimmed from 5 blocks to 3; the rest are unchanged, which
  is why its HAMSTRINGS/GLUTES estimates at **55 minutes** in a programme
  called 30 Minute Burn.
- **Every description is "No description yet."** That string shows on the
  workout detail screen.
- 21 of the exercise references have no video yet, so those rows show the play
  placeholder rather than a demo.

## Settled: programmes are hand-built on purpose — do not "fix" this

I raised the absence of a "duplicate programme" feature on 2026-10-14 as a
workflow cost. It is not. Chris, same day:

> "we build all of the new programs by hand, and its for a reason. We do this
> because we promise new, unique, hand built workouts every new program. Its a
> major selling point for us that our members are not getting some cookie
> cutter, boring, repeating every 2 weeks plan."

So: 48 hand-built workouts every two months is the product, not an
inefficiency. **Do not propose programme duplication as a time-saver**, and do
not let the content migration quietly make copying the path of least
resistance — a feature that is easy to reach is a feature that gets used.

The distinction that stays open, and only this one: the SKELETON of a
programme is mechanical and repeats — its length, its variants, its week
folders, and which day of the week each session falls on. None of that is the
promise; the promise is the exercises inside. `ensureWeekFolders()` already
automates part of it. If anything else here is ever worth automating it is
that, and it has to be obvious it carries no content with it.

## The next real piece of work: admin content on the backend

Raised by a real failure 2026-10-14, not by planning. Programmes, workouts and
folders created in admin live in that browser's localStorage and never reach
Supabase. That was harmless while nothing on the server read them — and stopped
being harmless the moment a real `members` row had to point at a programme,
because `program_id` is a foreign key and the server only has the three seeded
ones.

**It does not block the trial** as long as the six testers go on Burn Club, 30
Minute Burn or Fit & Functional. It blocks everything after: every programme
Chris builds from here is invisible to the database, and the member app still
reads its workouts from the bundled `data.js`, so content changes cost a push.

Order worth considering when it starts: programmes first (smallest, and the
thing foreign keys point at), then folders, then workouts and their blocks —
which is the same order `03-seed-content.sql` writes them in, for the same
reason.

## window.prompt() is not safe to use in the member app

Found 2026-10-16 when Chris reported both profile pencils doing nothing.
`prompt()` **throws** — "prompt() is not supported" — in some contexts and
works fine in others: it worked in his normal browser and failed in the
in-app one, and an installed home-screen app is the usual place it is
blocked. That is worse than simply broken. It would have worked for some
testers and silently done nothing for others, with no pattern any of them
could have described.

All four member-app uses are gone, replaced by `askText()` — one dialog with
the same resolve-or-null contract prompt had, so call sites read the way they
did before. The profile name, the session note, a new notebook note and
editing one.

**Admin still uses prompt()** in three places (benchmark name and subtitle,
the importer's programme picker). Left deliberately: admin is used by Chris
and Kelly in a desktop browser where it works. Worth moving if admin ever
gets opened on a phone.

The email pencil was removed rather than fixed. A member cannot change their
own email: `protect_member_columns` blocks the column, and the address they
sign in with lives in auth rather than in `members`. It had been dead for its
whole life and nobody noticed, which is the real lesson here — a control whose
only failure mode is silence will sit broken for weeks.

## Final Walkthrough

- [ ] **Benchmarks are named for their workout now** (2026-10-16) — "The
      Gauntlet" rather than "Benchmark A", with the format underneath. The IDS
      stay `benchmark-a/b/c`: they are what every recorded score is filed
      under, and renaming them would orphan a member's history for a cosmetic
      change. Nothing to do here unless the three seeded names change when
      Chris writes the real ones.


- [ ] **Turn wearables back on.** Greyed out 2026-10-16 (Chris: "this feature
      will not be available for some time"). One flag — `WEARABLES_AVAILABLE`
      in app.js — set it true and both buttons come back; the notice above them
      hides itself off the same flag.
      Greyed rather than hidden on purpose: the Today card still shows steps
      and resting heart rate for a connected member, so removing the section
      would leave someone wondering where that number comes from with no way to
      ask. **Disconnect is disabled too**, which is the part worth keeping —
      Jordan Tester is connected deliberately, his watch figures are what the
      demo visuals are built on, and a live Disconnect beside a dead Connect is
      a one-way door.


Opened 2026-10-14 at Chris's request: "a few weeks before final launch." Things
that are **not** tester blockers and should not be allowed to look like them —
polish, wording and judgement calls that want fresh eyes once the product has
stopped moving. Nothing here stops a trial; everything here would be noticed by
a paying member.

The distinction that keeps this list honest: an item belongs **here** if the app
works without it and a tester would not be confused by its absence. It belongs
in *Before we go live* if launching without it causes a problem.

- [ ] **Tour copy is placeholder** (moved here 2026-10-14 — Chris: "tour copy
      is fine, let's drop it off the list for the tester priorities"). Five
      slides, editable at Admin → Settings → Member-Facing Copy, no code change
      needed. It is the first thing a member reads, which is exactly why it
      wants writing once rather than twice.

## Before we go live

Started 2026-09-18. One list of everything that must be true before real
members are let in, so none of it is remembered on the day. The detailed
reasoning for most items lives in its own section further down; this is the
checklist, not the argument.

An item is here because **launching without it causes a problem**, not because
it would be nice. Things that can follow launch belong in the sections below.

### Accounts and money — Chris's to do, not mine

- [x] **Supabase paid tier** — upgraded 2026-09-18. The free tier **pauses the project after
      a week of inactivity** — which is exactly what a quiet week before launch
      looks like, and it comes back only when someone visits the dashboard.
      It also has **no automatic backups**: today the entire content library
      exists in one free-tier database and in `data.js`, and only the second of
      those is versioned. Pro adds daily backups with 7-day retention, no
      pausing, and 100GB of file storage, which is where the 633 videos go.
- [x] **Email sending** — done 2026-09-18, ahead of plan. Resend verified on
      `mail.kellyyager.com` (DKIM plus two CNAMEs; the root SPF, MX and A
      records were never touched, so Kelly's Workspace mail is unaffected) and
      wired into Supabase SMTP. Test send landed.
      **Still before import day:** Resend's free tier is 100/day and 200
      invites in an afternoon exceeds it — upgrade to the $20 tier, or send
      across three days.
- [x] **Open signup is off** — confirmed 2026-10-13 by reading
      `/auth/v1/settings` on the live project, which reports the setting
      without attempting a signup, so nothing was created to find out.
      `disable_signup: true`, `mailer_autoconfirm: false` (so a confirmation is
      still required), and email is the only provider enabled.
      Original note: `disable_signup` was `false` on 2026-09-18:
      anyone holding the publishable key — which ships in the app's own
      JavaScript — can create an account, and the content policies grant read
      to any authenticated user. That hands a stranger the entire exercise
      library, every program and every workout. Member data stays protected by
      RLS; the content *is* the product. Burn Club is invite-only, so this
      should be off. Authentication -> Sign In / Providers -> Email.
- [x] **DMARC record — done, confirmed in DNS 2026-10-24.**
      `_dmarc.mail.kellyyager.com` returns
      `v=DMARC1; p=none; rua=mailto:dmarc@kellyyager.com`. All three
      mechanisms are live and correctly built on the sending subdomain:

      | | where | |
      |---|---|---|
      | SPF | `send.mail.kellyyager.com` | `v=spf1 ip4:52.3.252.119 ip4:44.222.39.36 ip4:199.249.231.0/24 ~all` |
      | DKIM | `resend._domainkey.mail.kellyyager.com` | key present |
      | DMARC | `_dmarc.mail.kellyyager.com` | `p=none` with rua |

      Return-Path is `send.mail.kellyyager.com` (its MX points at Resend's
      `forge.rmta.net`), which shares the org domain with the From domain, so
      **SPF aligns under relaxed alignment and DKIM `d=` matches exactly.**

      **The one thing DNS cannot answer: what the From address actually is.**
      This decides everything. From `@mail.kellyyager.com` and DMARC resolves
      on the record above. From the ROOT `@kellyyager.com` and there is **no
      `_dmarc.kellyyager.com`** — the lookup falls back to the org domain,
      which is the same missing record, so Gmail sees no DMARC policy at all
      and the bulk-sender requirement is missed. That is exactly the fault the
      original note guessed at ("most likely the From address not aligning
      with the DMARC domain"). Check it in Authentication -> Emails -> SMTP
      Settings, or read the From line on a spam copy.

      Worth adding regardless: a root `_dmarc.kellyyager.com` at `p=none`.
      It cannot cause a rejection — `p=none` asks receivers to report and take
      no action — and the subdomain keeps its own record, so Kelly's
      Workspace mail is unaffected either way.

      Original note below.
- [ ] ~~**DMARC record — required, not optional.**~~ The first real invite landed
      in Gmail's spam folder on 2026-09-18 and this is why: SPF and DKIM both
      pass, but there is no DMARC record on either the root or the `mail.`
      subdomain, and **Google has required all three from volume senders since
      early 2024**. Two out of three is not a partial pass. Resend labels DMARC
      optional because Resend does not need it; Gmail does.
      Fix: TXT at `_dmarc.mail` with
      `v=DMARC1; p=none; rua=mailto:dmarc@kellyyager.com`. Receivers check the
      subdomain first, so this satisfies Gmail while putting no policy on
      `kellyyager.com` itself and leaving Kelly's Workspace mail untouched.
- [x] **Invite deliverability — SOLVED 2026-10-25. The cause was the sender
      address, not the copy.**

      Both providers that previously put invites in spam now deliver to the
      inbox: a Google-hosted domain on 2026-10-24 (still on the *default*
      template, which is what gave the cause away) and Yahoo on 2026-10-25
      with the rewrite in.

      **What it actually was.** The sender was `kelly@kellyyager.com` — the
      bare root. Two separate faults in one field:

      1. Resend has only `mail.kellyyager.com` verified. The root has no
         `resend._domainkey` and no bounce host, so Resend **refused the send
         outright** — Supabase surfaced it as "Error sending invite email".
      2. There is no `_dmarc.kellyyager.com`, and the org-domain fallback
         resolves to that same missing record, so mail from the root carried
         **no DMARC policy at all** — precisely the bulk-sender requirement
         Gmail has enforced since 2024.

      Moving it to `kelly@mail.kellyyager.com` fixed both at once: SPF via
      `send.mail.kellyyager.com`, DKIM `d=` matching the From exactly, and
      DMARC found on the subdomain.

      **The rejection was luck.** Had Resend happened to accept root mail, it
      would have sent fine and quietly failed DMARC, and the hunt would have
      stayed on the copy for another week.

      **So the earlier diagnosis in this file was wrong** — it named the
      template as "now the main suspect" after DMARC went in. The template was
      never the problem; the From address was. The original note's own advice
      is what should have been followed first: read `Authentication-Results`
      on a spam copy before rewriting anything, because that says which.

      Still worth doing, both cheap:
      - Read the five header lines (`From`, `Return-Path`, `spf=`, `dkim=`,
        `dmarc=`) off a delivered copy. DNS implies they pass; the header
        proves it.
      - Test one consumer **gmail.com** address. Workspace-hosted Google and
        Yahoo have both passed; consumer Gmail is the strictest and is the
        one provider not yet directly confirmed.
      - Add a root `_dmarc.kellyyager.com` at `p=none` anyway. It cannot cause
        a rejection and it closes the hole for anything that ever sends as the
        root.

- [x] **Invite template rewritten and live 2026-10-25.** `supabase/invite-email.html` is ready to paste into
      Authentication -> Emails -> Invite user. Written for the six testers
      specifically rather than for members generally: it says who it is from,
      why it arrived, what the link does, and asks for a reply — which is both
      true and the single strongest "this is not bulk" signal there is.

      **No images, deliberately.** A logo is one more fetch from a domain with
      no sending history, and most clients block images by default, so the mail
      has to read without it anyway.

      **One requirement from the original note could NOT be met:** Supabase's
      template field is HTML only and it does not generate a `text/plain`
      alternative, so a multipart message is not achievable from the dashboard.
      The mitigation is that the HTML is text-forward and reads correctly as
      plain text if a client strips it. Don't record this as done.

      Original note below.
- [ ] ~~**Rewrite the invite email template — now the main suspect.**~~
      Tested 2026-09-19 after DMARC went in: invites to a Gmail address **and**
      a Yahoo address both still landed in spam. Authentication is no longer
      the problem — SPF, DKIM and a DMARC record are all in place — so what is
      left is content and reputation.

      Supabase's default is "Accept the invite" over a bare link, with no
      sender name, no product name and no explanation of why it arrived. That
      is structurally what phishing looks like, and filters score it that way
      regardless of who actually sent it.

      What a rewritten invite needs:
      - Who it is from, in words: Kelly Yager / KY Fit, and that this is Burn
        Club — the thing they paid for.
      - Why they are getting it now, referring to their purchase.
      - What the link does: sets their password. A link with no stated purpose
        is the single strongest phishing signal in a short email.
      - Real text, not one button on an empty page. A body with almost no
        content and one link scores badly on its own.
      - A plain-text alternative alongside the HTML. HTML-only mail is
        penalised by both Gmail and Yahoo.
      - A reply-to that reaches a person.

      **Next diagnostic before rewriting:** open one of the spam copies and
      read the headers (Gmail: "Show original"). `Authentication-Results` says
      plainly whether SPF, DKIM and DMARC each passed for that specific
      message. If any says fail, that is a configuration fault worth fixing
      first — most likely the From address not aligning with the DMARC domain.
      If all three pass, the cause is content and reputation and the rewrite is
      the fix. Guessing between those two is wasted work; the headers say
      which.

      Reputation is the other half and it only comes with time: a domain that
      has never sent mail gets no benefit of the doubt. Sending a few real
      messages a day for a couple of weeks before the import does more than any
      template change.
- [ ] **Point a real domain at the app.** Mail comes from
      `mail.kellyyager.com` and the invite link goes to `burnclub.github.io`.
      Different registrable domains, which filters weigh and members notice.
      `app.kellyyager.com` as a CNAME to GitHub Pages fixes both.
- [ ] **Warm the sending domain.** Don't send 200 invites in an hour from a
      domain with no history — that is the shape of a spam run. Spread the
      import across several days.

### Security — the sharpest items

- [x] **The member app authenticates.** Done 2026-09-19: real Supabase
      sign-in replaced a handler that was `e.preventDefault()` and nothing else.
      Invite-only — open signup is closed and confirmed refused by the server.
- [x] **The admin app authenticates too** — done 2026-10-08, this entry was
      stale. Real Supabase sign-in for Chris and Kelly, gated on the `staff`
      table; a member's own password is refused. Note what it does NOT do:
      admin still reads and writes its own browser storage for content, so
      signing in gates the screens, not the data.
- [~] **`admin/` and `staff/` are on the same public URL as the member app.**
      Worked through 2026-10-13. What was actually exposed, having looked:
      - **admin/** — the page is public but the gate is real (sign-in plus a
        row in `staff`), and the live member data behind it is protected by
        RLS, not by the URL. The content in `admin/data.js` is the same content
        the member app's own public `data.js` already carries, so moving admin
        to a private host would protect nothing that is not already published.
      - **staff/** — **its login was still decoration**: `preventDefault()` and
        show the app, any email, any password. Missed when admin was fixed.
        Now gated on the same `staff` table. It holds no real data — its own
        seeded MEMBERS and MESSAGES, all `@example.com` — so this was a page
        titled "BURN CLUB STAFF" full of invented people that a tester had no
        way to read as a demo, rather than a data leak.
      - Both now carry `noindex, nofollow`, which is the only thing that keeps
        a staff tool on a public host out of a search result.
      **Left open deliberately:** GitHub Pages has no server-side auth, so the
      HTML and JS of both apps remain fetchable by anyone. The protections that
      matter are the sign-in and RLS, and both hold.
- [ ] **A security pass over the auth surface** — not a read of the code, an
      attempt to break it. Started, and it has already paid for itself: on
      2026-09-21 a member could set their own `role` to `admin` from the browser
      console, because the policy letting members edit their profile covered
      every column. Closed by a trigger (`10-reset-epoch-and-lock-members.sql`)
      and **proven closed** by running that exact exploit against a real
      signed-in session: refused. Still to do: sign in as one member and try to
      read another's rows, and the same for storage once videos are there.

### Deploys reaching members

- [x] **The shell is versioned as a unit** — fixed 2026-10-12, after catching
      the real thing live. The service worker was network-first with
      `cache: "no-cache"`, which was meant to stop a member running yesterday's
      build. It was not enough: GitHub Pages serves `cache-control:
      max-age=600`, so each file revalidated on its own schedule and files
      deployed together arrived at different moments.
      What that produced was worse than stale. The live app was running a
      **NEW app.js against an OLD sync.js** — app.js calling a function that
      did not exist yet. Old code is a bug you can see; mismatched code is one
      you cannot. Two reloads did not clear it.
      Every shell request now carries `?v=<CACHE>`, so bumping `CACHE` in
      sw.js makes each one a URL the browser has never seen and no HTTP cache
      can answer. **This means CACHE must be bumped on any deploy that changes
      app.js, sync.js, data.js, style.css or index.html** — not just on changes
      to sw.js itself.
      Note: the service worker cannot be registered from the in-app browser on
      localhost ("an unknown error occurred when fetching the script"), so this
      is only testable on the live site.

### Onboarding, from the sale to the app

- [x] **A tester can be put on a program from admin** — built 2026-10-13.
      "Live accounts" at the top of Members lists the REAL `members` rows and
      sets program, start date and access on each. It is kept visually apart
      from the table below it, which is seeded demo content: merging them is
      how a coach ends up editing a fictional Priya K. and wondering why
      nothing happened.
      Each row says what is still missing — **Needs program**, **Needs start
      date**, or **Ready** — because those are exactly the two dead-end screens
      in `enterAsAuthedMember`. A rolling programme needs no start date and the
      field disables itself.
      Staff may write those columns: "staff manage members" covers the table
      and the `protect_member_columns` trigger only blocks NON-staff.
      **Proven on the live database 2026-10-14** — Chris edited Jordan Tester's
      name and internal note and both landed, which matters because they go to
      two different tables (`members` and `member_private`) and a partial
      success would have been the easy thing to miss.

      The first attempt failed, and the failure was worth having: *"violates
      foreign key constraint members_program_id_fkey"*. `members.program_id`
      points at the SERVER's `programs` table, which holds the three seeded
      programmes; admin's list is local to the browser and includes everything
      created in admin since. The modal was offering a choice the database
      would refuse. It now builds that list from the server, keeps a member's
      existing programme visible but labelled "not on the server yet" rather
      than silently reassigning them, and translates that one error into
      something actionable.
      Note it did not matter which field he changed: `saveMemberToServer` sends
      the whole record, so `program_id` rides along with every save.

- [x] **Members can change their own password** — built 2026-10-15, because
      hand-delivered invites made it necessary. A tester is handed a password
      set for them in the Supabase dashboard, and until now the only way to
      change it was the emailed reset link — the exact channel landing in spam.
      So they would have kept whatever they were given, indefinitely.
      Profile → Change Password. It asks for the current password and proves it
      by signing in with it, because Supabase will change a password on a live
      session alone — fine for a recovery link, which was itself proof, not
      fine for a phone left unlocked on a bench. Supabase's own reauthentication
      flow emails a code, which is the channel being routed around.
      Hidden for a demo session, which has no account to change.

- [x] **Invites: use the MAGIC LINK, not the invite email** (Chris,
      2026-10-16). He created a user and sent a magic link — **it arrived in
      the inbox, not spam**, and he will use that for the testers.
      Worth knowing why, because it is not luck: a magic link is a different
      Supabase template from the invite, and the invite's default is one bare
      "Accept the invite" button with no sender name, no product name and no
      reason for arriving — which is structurally what phishing looks like and
      is scored that way. See the invite-template rewrite further down; the
      magic link sidesteps it rather than solving it, and bulk sending will
      still need the real fix.
      **The actual flow, confirmed by Chris doing it 2026-10-16:**
      1. Create the user in the dashboard WITH an email and password. The
         password only has to exist; the tester never needs to know it.
      2. Send a magic link.
      3. They land in the app already signed in, on the "Choose a password to
         finish setting up your account" form — and set their own there.

      Caught by `access_token=` in `arrivedFromEmailLink()`, not by the type
      list; "magiclink" has been added to that list too so the path is
      explicit rather than incidental.

      **The trap, if a tester skips that screen:** the session persists, so
      they come back signed in — not knowing their password, and Profile →
      Change Password asks for the current one. Keep the passwords you type at
      creation; it is the fallback that always works. If someone does get
      stuck, the fix is a "send me a reset link" escape on the change-password
      screen, which should deliver like the magic link did.

- [x] **A member can change their own name and picture** — built 2026-10-16.
      Neither was possible: the name came from whatever the account was
      created with, which for an emailed invite is the part before the @, so
      "jordan.tester" rather than Jordan. `first_name`, `last_name` and the new
      `avatar_url` are exactly the columns `protect_member_columns` leaves
      alone — a member owns their own name and face.
      The picture is downscaled in the browser to a 512px square before upload
      (a phone photo is 3-5MB and 4000px wide for a circle rendered at 96), and
      one file per member, overwritten. The stored URL carries a cache-busting
      suffix, which is the reason for storing a URL rather than deriving one:
      the path never changes, so every browser and CDN would otherwise keep
      serving the old picture.
      Needs `supabase/19-avatars.sql` — the bucket, and policies scoped to
      `avatars/<auth uid>/`, so a member can only write in their own folder.

- [ ] **Plan the whole post-sale path, end to end** (Chris, 2026-10-13) —
      "from the listing on our shopify site, to the download of the app."
      Not started; it is a design conversation, not a task. Today the pieces
      exist but nothing joins them: Shopify takes the money and knows the
      buyer's email, Supabase holds the account, the invite email sets the
      password, and the app is a web page rather than a download. Nothing
      carries a buyer from one step to the next automatically, and nobody has
      decided what should.
      Worth doing properly when it comes up, because it decides several things
      at once: whether an account is created at purchase or on first sign-in,
      who sends the welcome, what a buyer sees in the gap between paying and
      being set up, what happens to a refund or a lapsed subscription, and
      whether "download" means an App Store build or an add-to-home-screen web
      app. The App Store answer in particular reaches back into the product —
      see the App Store section above.

### Members in admin — the rebuild (2026-10-13)

Chris: "now is the time when we start getting rid of the invented, demo
information." The five seeded members, their messages and the activity feed are
gone; `MEMBERS` is filled from the real table by `loadRealMembers()` and mapped
into the old shape so the eleven other things reading it keep working.

Agreed build order for the bulk actions, from his list:

1. [x] **Message each selected member individually** — done. One row per
       member into their own `dm-<id>` thread, in a single insert so a partial
       send cannot leave half the testers answering a question the other half
       never got. Group messaging dropped on his call.
2. [x] **Deactivate / reactivate** — done, and it had to be given a meaning
       first. Before today "inactive" was a label on the admin list and nothing
       else: proven 2026-10-13 that a paused member still appeared in challenge
       standings and in the group roster, and the member app has never read the
       field at all. An inactive member on a leaderboard is wrong under any
       reading of the word, so `groupMembers` and `challengeStandings` now
       exclude them, and the table carries a quiet "Paused" tag since Setup
       replaced Status as a column.
       **It deliberately does NOT revoke access.** An inactive member can still
       sign in and train. Taking away what somebody paid for is a commercial
       decision, not a checkbox, and it belongs with the refund and
       lapsed-subscription questions in the post-sale flow — Chris's call,
       not assumed. The confirm dialog says so in as many words.
3. [x] **Add to custom group** — done. Only CUSTOM groups are offered: a
       programme group is automatic (the way in is to change someone's
       programme) and teams are drawn per challenge.
4. [x] **Invite-only challenges** — done. A `programId` of `"none"` matches no
       programme, so nothing is swept in and membership is only what you add;
       `challenge.memberIds` holds those people. Both verified: an invite-only
       challenge starts empty while a programme challenge still returns
       everyone, and adding two of three Burn Club members to a private
       challenge leaves the third out.
       "Add to challenge" offers invite-only challenges ONLY. Naming someone on
       a programme challenge would write a list for people who are already in
       by derivation, and the two would disagree the moment anyone changed
       programme.

**Found while building 3, and fixed first:** `adminStateSnapshot` saved
circuits, schedules, folders and programs — **not CUSTOM_GROUPS and not
CHALLENGES**. Every custom group and every challenge ever set up existed only
until the page reloaded. The same shape of bug as `saveAdminCircuits` having
one call site: work that looks saved and is not. Both are in the snapshot now,
restored on load, and `saveGroup` / `deleteGroup` / `saveChallenge` /
"add group to challenge" all flush. Proven by reloading and reading them back.

**How membership actually works, since it decided the above:**
- **Program groups** are automatic — membership IS being on the program.
- **Custom groups** carry an explicit list, edited only from the group page.
- **Teams** are drawn by the app per challenge, not hand-managed.
- **Challenges have no member list at all.** `challengeStandings` computes it
  live from program scope plus attached groups. Proven 2026-10-13 by adding a
  member mid-challenge and watching the standings go 2 → 3 with no action.
  **That is why challenges must not simply get a member list** — a stored list
  is a snapshot, and Chris's first requirement is that a mid-program joiner is
  added automatically. The derived behaviour already does that; a list would
  break it.
  His second requirement — a private challenge between friends who are all in
  Burn Club — needs a scope matching NOBODY plus named members. So: add an
  "Invite only" scope (`programId` that matches no program, which the existing
  filter handles for free) and an explicit `memberIds` alongside the derived
  sources. Old challenges, having neither, behave exactly as now.

### The first-run experience

- [x] **The login screen showed two forms at once** — found and fixed
      2026-10-12, live on the site until then. `set-password-form` carries the
      `hidden` attribute, but `[hidden]` is only a UA default of
      `display: none` and `.login-form { display: flex }` beat it on
      specificity. So a signed-out member saw the sign-in form with "Welcome to
      Burn Club. Choose a password to finish setting up your account." stacked
      underneath it. Every `el.hidden = true` in app.js on one of those forms
      was a no-op for the same reason, which means arriving from an invite link
      showed BOTH forms, and the "not on a program yet" screen appeared below a
      live login form. One rule — `[hidden] { display: none !important; }` —
      fixes all three.
- [x] **Nothing is asked of a new member — settled 2026-10-12.** Setting a
      password still drops them straight into the app: no goal, no units, no
      height/weight, no notification permission. Chris's call is to leave the
      filling-in to the member and just make the gap visible ("we just need to
      make sure they know that it is 'incomplete' ... a red icon of sorts in
      their profile"). So: a red dot on the Profile tab, a red "N of 6 missing"
      badge on the My Health Profile row, and a small flag beside each required
      field in the form that is still empty — pointing at the field rather than
      naming it in a list at the top (Chris, same day). Each flag goes when
      that field is saved; the dot and badge go when the last one is.
      Required = height, weight, date of birth, sex, activity level, primary
      goal. Target Weight and Injuries are excluded because the form itself
      labels them optional, and a badge that can never be cleared is worse than
      no badge.
      The three dropdowns (Sex, Activity Level, Primary Goal) are now editable
      at Admin → Settings → Health Profile Options rather than written into the
      member app's HTML (2026-10-12, Chris). That also removed a second copy of
      the same three lists, which admin's member readout had been holding as
      its own label maps. An option's **id** is shown read-only and never
      follows a reworded label, because the id is what sits on every member
      profile that picked it; and an option removed after someone answered
      still shows on their form rather than silently blanking.
      **Still open:** nothing asks for a notification permission anywhere, and
      the profile is the only thing flagged — if anything else should carry a
      badge later, `renderHealthProfileFlag` is the pattern to copy.
- [ ] **No invite button in admin.** Admin's Members section creates a member
      record; the auth invite itself is sent by hand from the Supabase
      dashboard. Workable for 6–10 testers, not past that.
- [x] **The demo entries are off the login screen** — done 2026-10-12.
      "Continue as Guest" and "Preview as Fit & Functional member" run the app
      on `data.js`'s seed and never touch Supabase, so a tester tapping one
      would be reading someone else's fake workouts and logging into nothing.
      Hidden rather than deleted: `?demo=1` brings them back, so a walkthrough
      or a quick check still works without burning a real account. They also
      still show when Supabase is not configured at all, since otherwise a
      local copy with no config is a login form that cannot do anything.

### Content

- [ ] **Assign programs to the real accounts.** Partly stale as of 2026-10-12:
      Chris's account now has `program_id = burn-club` (confirmed on the live
      database), so that one is done. Re-check the other two. Previously all
      three real accounts had `program_id` null, so they hit the "not on a
      program yet" screen. Set them in SQL or through admin once the members
      table is editable there.
      (Addresses removed 2026-11-20, tester T-10: this repo is public and one
      of them was a personal mailbox. Look them up in `members` or in the
      spreadsheet — they do not belong in a tracked file.)
- [ ] **Make Chris's account `role = 'admin'`.** All three real accounts are
      `member`, which is the right default — but nothing can currently pass
      `is_staff()`, so no one can read another member's rows or write content
      through the API. Needed before the admin app moves to the backend.

- [ ] **Technique text.** 661 of 663 exercises have none. It is also what the
      app reads aloud, so an empty field is a silently missing feature rather
      than a blank line.
- [x] **Videos — 586 of 689 live, counted 2026-12-20.** The clips are in the
      public `exercise-videos` bucket and play in the app. **103 exercises
      have no footage**, and `exercise-videos-to-film.csv` in this repo lists
      102 of them. That's filming, not a task for here.

      **The old figures below were stale and I repeated them in a plan for
      Chris, who caught it.** The line said "375 clips, 299 remaining" and was
      written 2026-09-30; 211 clips have been added since and nobody updated
      it. Count it, don't quote it:

      ```
      node -e 'const fs=require("fs");const lib=new Function(fs.readFileSync("data.js","utf8")+"; return EXERCISE_LIBRARY;")();
      console.log(lib.length, lib.filter(e=>e.videoUrl&&e.videoUrl.trim()).length)'
      ```

      A checked-off item is the most dangerous kind of stale note: it reads as
      settled, so nothing prompts a re-count. Any number in these notes that
      can be derived from the data should be derived, not remembered.
- [ ] **Reload the exercises table in Supabase.** Ten misspelled ids were
      fixed in `data.js` on 2026-09-24 (`peck-deck` → `pec-deck`,
      `dd-reverse-crunch` → `db-`, `eg-extension` → `leg-`, `posts-march` →
      `psoas-march`, `sumo-db-db-squat` → one `db`, plus `rdlto`, `rdl-ro` and
      `5-secon`). The seeded table still has the old ones. Harmless today —
      nothing reads exercises from the server yet — and wrong the moment
      anything does.
- [ ] **Five placeholder stretches** I added on 2026-09-18 so the seed would
      hold together: Cat-Cow Stretch, Child's Pose, Hip Flexor Stretch,
      Shoulder & Chest Opener, Standing Hamstring Stretch. They have no
      technique and no real authoring. Either write them properly or take them
      out of the Stretch & Core circuit.
- [ ] **30 Minute Burn is still placeholder** — 80 workouts of a single timed
      interval block each, which matches none of the formats Chris actually
      uses. The importer is built and the sheet format is specified; the
      content isn't written.
- [ ] **Member import.** There's a documented CSV template and no importer.
      Members are added one at a time through a modal today.
- [x] **Benchmarks — answered and built 2026-10-21** (see the benchmarks
      section). Real members no longer inherit the demo three, results survive
      a deleted benchmark, and a benchmark with no workout can be self-tested.
      What is left is content: whether a Burn Club Test circuit gets tagged so
      testers can try the retest path. Original note below.
- [ ] ~~**Benchmarks — Chris wants a bigger conversation than the bug**~~
      (2026-10-20). Found while migrating Burn Club Test, and flagged as a
      decision rather than a fix. Full detail in the migration section; the
      short version is two separate problems that happen to show up as one
      symptom.

      **The symptom:** Burn Club Test carries no `benchmarks` array, so a
      tester's Progress -> Benchmarks shows the three seeded demo ones — The
      Gauntlet, Sprint 500m, Endurance Test. `syncBenchmarksToMemberApp()`
      filters to programmes that *have* benchmarks, so there is no bridge
      entry to match, and `loadProgramBenchmarks()` deliberately keeps the
      seed when nothing matches. Results are demo-gated, so it reads as three
      untouched benchmarks rather than invented history — still the wrong
      three.

      **The deeper half:** that bridge is `localStorage`, written by admin in
      Chris's browser. It never reaches a tester's phone. So even a programme
      that *does* have benchmarks hands a real member the seed. Benchmarks are
      the next thing after programmes that wants to come off the bridge and
      onto the server — same job as the content migration above, and probably
      the same push.

      **The question Chris is holding:** does Burn Club Test get real
      benchmarks for the trial week, does the section hide itself for a
      programme with none, or does the whole thing wait for the server move?
      Don't pick one; this is his and Kelly's call, and the answer decides how
      much of it is worth building now.

### Accessibility

- [ ] Reflow at 200% text, reduced-motion coverage, and native VoiceOver /
      TalkBack testing. The measurable contrast failures are fixed; these are
      the ones that need a device and a person.
- [x] **The brand blue — resolved by the new palette, 2026-10-01.** Buttons and
      anything carrying white text use `--color-action` (#4F6BD0) at 4.83:1. The
      lighter brand blue (#6B8AF9, 3.17:1) is now reserved for large fills like
      the Workouts card, where it clears the bar for big bold text only.

### App Store

- [ ] **A permanent demo account** for review, that never expires and always
      has data in it.
- [ ] **Nothing in the app may link to, mention, or hint at buying elsewhere.**
      Purchase happens on the website; Apple rejects apps that point at it.
- [ ] **A free-trial Burn Club program** so a reviewer can see the app work
      without a purchase.

### Known limits to close or accept

- [x] **Offline writes — done 2026-10-01 (phase 4).** The queue survives a
      reload, uploads the moment the connection returns, and the app itself
      opens with no signal. Chris confirmed it in airplane mode on his phone.
- [ ] **Admin and staff apps are still on browser storage.** Content is seeded
      into Supabase from `data.js`, so editing a workout in admin will not
      reach members until those apps move too. Acceptable for a tester trial —
      content should be stable while people hammer it — and wrong for live
      members.
- [~] **Messaging — client built 2026-10-12, waiting on the SQL.** The member
      UI was always finished (inbox, threads, bubbles, unread, compose, send);
      what it lacked was storage, so a sent message went to localStorage and
      reached admin only in the same browser on the same machine.
      `supabase/16-messages.sql` adds the table, policies and grants for two
      thread shapes: the member↔staff DM, and one group chat per PROGRAM so
      testers can talk to each other (Chris, 2026-10-12: "people often feel
      more comfortable talking to a peer, than they would Kelly").
      **Done 2026-10-12, both halves.** Migration run, and admin's inbox now
      reads the same table: DM threads rebuilt from the real `members` rows
      (admin built them from the SEEDED list, so its "dm-chris-v" never met a
      real "dm-<uuid>"), shared `staff_read_at` written on opening a thread,
      and replies sent under the coach's own name rather than "Staff".
      Verified end to end on the live site: member sends → appears in admin's
      inbox with an unread dot → opening it stamps `staff_read_at` in Postgres
      → coach replies → the reply shows in the member app.
      **Custom group chats — added 2026-10-15 (`18-group-chats.sql`).** Chris
      is putting all six testers in one group so they can talk to each other,
      which the peer-room thesis depends on: three rooms of two would not test
      it. The group and its roster now live on the server (`member_groups`,
      `group_members`), because RLS decides who may read a thread by asking the
      database and the membership was previously in admin's localStorage only.
      A policy cannot check a fact the database does not have, and filtering in
      the browser is hiding, not security.
      `messages` gained a `group_id` and a third `kind`. The one-target check
      constraint was rewritten rather than extended: the old one asserted that
      member_id and program_id were the only possibilities and would have
      refused every custom row.
      A member may read the groups they are in but **only their own row** in
      `group_members` — handing over the roster would turn a group chat into a
      member directory for anyone who opens the console.
      Team chats still have no table. They are drawn per challenge and were
      never what this was for.

      **Still open:** admin's Members section is still seeded — only the
      conversation list reads the real table, which is the smallest slice that
      makes the inbox true. Challenge team chats and custom-group chats have no
      table; they are hidden in the member app and say so in admin rather than
      swallowing a reply. Polling is a fetch a minute, paused in a background
      tab; Realtime is the answer past a handful of members.

- [ ] **`is_staff()` asks the wrong table — confirmed against the live database
      2026-10-12.** It reads `members.role`, but 15-staff-accounts.sql made
      staff their own table. Chris's account has `staff.role = 'admin'` and
      `members.role = 'member'`, so `is_staff()` returns **false** for him
      today, and every "staff read all" / "staff write" policy across all 25
      tables is dead code. Harmless so far only because admin has no backend
      code at all. `16-messages.sql` widens the function to accept either.

## Backend progress

Supabase, member-app-first. As of 2026-09-21:

- **Phase 1 — schema and content: done.** 25 tables, RLS on all of them, 663
  exercises and 185 workouts seeded from `data.js` by `supabase/generate-seed.py`.
- **Phase 2 — auth: done.** Real sign-in, invites, set-your-own-password,
  sign-out that actually ends the session.
- **Phase 3 — member data sync: done.** A member's history follows them between
  devices — proven with a weight logged on a phone appearing on a PC.
  Local-first: the device writes instantly, which matters in a gym with bad
  wifi, and syncs behind it.
- **Phase 4 — offline and states** and **phase 5 — hardening and testers** are
  next. **Phase 6 — admin onto the backend** is after testers, by Chris's call.

**Design assumption: members use one device.** Chris expects nearly everyone to
use one phone. "One device" still means a new device when the phone is lost,
replaced or the app is reinstalled, so the backend's main job is that **the
history survives the phone**. What that means for the work ahead:

- **Offline comes first.** One phone in a gym with bad wifi is the normal case,
  not the edge case. Phase 4 should be built around it.
- **The "not backing up" warning carries real weight.** A one-device member can't
  spot a sync failure by comparing devices; that warning is the only way they
  find out before the phone is gone. It must be hard to miss and must not cry wolf.
- **Two-device conflict handling is done and good enough.** It's built and
  tested (the dirty set, replace-store rules), so don't spend more on it.
  Keep testing with two devices anyway, because the second device is how we
  stand in for "the replacement phone".

**Before changing `sync.js`, run `tests/sync/run.sh`.** Sync failures are
silent by design — the work is always saved on the device — so a regression
there does not show up from using the app. Every one of the 24 tests exists
because the case it covers was broken at some point.

**Test the backend as a real signed-in member, not a demo profile.** The demo
profiles filled every gap with seeded data, which is precisely what hid most of
what was wrong: an unmapped field inherited the demo value and rendered fine.
Eight real faults in phase 3 were found only by Chris signing in and using it.

**To reset a test account:** reload every device first (so none is running old
code), then `supabase/reset-member-history.sql`. It bumps a counter that makes
each device discard its local copy rather than upload it. No clearing phones by
hand — that failed twice, and there is no way to see whether it worked.

## Security — a hard look before the real app

Chris's call (2026-08-30): before this becomes a downloadable app with real
members in it, security gets its own proper pass. Not a checklist to tick at
the end — several of these decide how things are stored, so they want deciding
before the backend is written, not after.

Nothing below is a live emergency: the prototype holds no real member data,
and every seeded record uses an @example.com address. They all become real the
day the member import runs.

**The two that matter most**

- **~~Neither app authenticates~~ — both do now** (member 2026-09-18, admin
  2026-10-08). Admin signs in against the same Supabase project and checks for
  a row in `staff`; being signed in is not enough, because a member has a valid
  account on this project and without that check their password would open the
  coach's admin. `supabase/15-staff-accounts.sql` creates the table.

  **The two apps share one session.** They are served from the same origin, so
  Supabase's stored session is shared between them. That is why `loadStaff`
  only signs a non-staff account out when they *deliberately* signed in at the
  admin URL — doing it while restoring a session would sign a member out of
  their own app just for opening `/admin/` once.

  **It gates the interface, not the content.** `data.js` is a static file in a
  public repo: the workouts and exercise library are readable by anyone who
  looks, signed in or not. Making the content itself private is phase 6.

- **The old position, superseded:** The member login form and the admin login
  form both just `preventDefault()` and reveal the app — any email, any
  password, or none. There is no session, no token, no check.
- **`admin/` is published to the same public GitHub Pages site.** Anyone with
  the URL has full coach access: every member record, every message, the
  health profiles, the lot. Today that's fake data behind an unguessable-ish
  path. On import day it is real data behind an unguessable-ish path, which is
  not a control.

**The rest of the surface**

- **Everything is client-side.** All member data lives in localStorage,
  unencrypted, readable by anything running on the origin and by anyone with
  the device. The health profile (height, weight, activity level, notes) is in
  there too.
- **Health data raises the bar.** Height/weight/activity now, and HealthKit /
  Health Connect later, need an explicit privacy disclosure and a real answer
  to where the data goes and who can read it. Apple will ask.
- **The repo is public.** Anything committed here is world-readable forever,
  including in history. No real member data, keys or tokens should ever land
  in it — worth a check of what's already there before the repo is anything
  but a prototype.
- **The import must carry no passwords** (already settled — members set their
  own on first sign-in). Worth restating here because it's a security decision
  as much as a UX one.
- **Payment stays on the website**, so the app never handles card data. That's
  a genuine security advantage and it's worth keeping deliberately rather than
  losing it by accident later.
- **The three apps trust each other completely** through same-origin
  localStorage. Whatever replaces that bridge needs to decide what the member
  app is actually allowed to ask for — right now it could ask for anything.

**Worth deciding early, because they shape storage**

Where member data lives and who can read it; whether check-in notes are
private to the member or readable by the coach (see the notes-feature
conversation below); how account recovery works; and what happens to a
member's data when they cancel.

## Accessibility — WCAG 2.1 AA before the real app

Chris's call (2026-09-04), alongside the security pass: he wants the app clear
of ADA exposure before it ships.

Worth being precise about the target. **The ADA itself specifies no technical
standard for apps.** In practice — DOJ actions, and effectively every
settlement — the standard applied is **WCAG 2.1 Level AA**, plus the platform
screen readers (VoiceOver, TalkBack) once it's a native build. Nothing in this
file is legal advice; it's engineering readiness. A real audit by someone who
does this for a living is worth buying before launch, not after a demand
letter.

**Already done (2026-09-04)**

- Every decorative SVG icon is `aria-hidden` — 30 of them were being walked by
  screen readers on top of the label the button already had.
- The Messages button had no label, so its accessible name came from the
  unread badge: it announced as "4, button" on every tab.
- Habit remove buttons announced as "✕". They name their habit now.
- A visible `:focus-visible` ring. Six input rules set `outline: none`; some
  replaced it with a focus border, but the RPE slider and the rest-overlay
  weight field replaced it with nothing, so a keyboard or switch user lost the
  caret completely. That's 2.4.7, a straight AA failure.
- Contrast has been measured rather than eyeballed throughout, and the dark
  theme was audited element-by-element in the live DOM.

**Known failures, not yet fixed**

- **White on the brand blue is 3.15:1 and white on the coral badge is 2.94:1**,
  against a 4.5:1 requirement. That's the primary button, the Profile rows and
  every unread badge, in both themes. Fixing it means moving the brand colours,
  which is Chris's decision and is pending a conversation with his partner.

**Not yet assessed — needs its own pass**

- **Exercise video alternatives — largely already satisfied** (corrected
  2026-09-05). The demo videos are filmed and silent. Captions (1.2.2) apply
  to *audio* in video, so they don't apply here at all — the relevant criterion
  is 1.2.1, which a text alternative conveying the same information satisfies.
  `EXERCISE_LIBRARY.technique` is that alternative and already exists for every
  exercise. No refilming, no voiceover, no caption tracks.
  What's left is narrower: make sure every exercise actually *has* technique
  text (the admin validation report would catch the gaps), and that the text
  genuinely describes the movement rather than just cueing it.
- **Timing** (2.2.1). The app is built out of countdowns. There is an explicit
  exception where timing is essential to the activity, which exercise timing
  plausibly meets — but that's a position worth writing down deliberately
  rather than discovering under challenge.
- **Reflow and text resize** (1.4.4, 1.4.10) — 200% text and 320px width
  without losing content. Untested; the two-line exercise rows and the fixed
  column widths in the team standings are the likely trouble spots.
- **Native screen reader support.** Everything above is the web layer. A
  wrapped app has to be walked with VoiceOver and TalkBack for real, by hand.
- **Motion.** `prefers-reduced-motion` is honoured in two places already; the
  rest of the app's transitions haven't been checked against it.

## Blocked on the native build

Everything here is a thing a web app fundamentally can't do, so it waits for
the wrapped app. Grouped because they land together, not one at a time.


**Audio cues — built on 2026-10-03, and as good as the web allows, which is
not good enough.** Timers now sound two notes ten seconds out and three when
time is up: interval work and rest, AMRAP, cardio, and every EMOM minute. The
limit is the audio session, which a web page does not own:

- Web Audio gets iOS's **ambient** category. It mixes with music — what Chris
  wants — but it is **silenced by the hardware mute switch** and cannot duck
  what is playing. Chris tested it against Pandora and could not hear it, or it
  did not play; both are this.
- An `<audio>` element gets the **playback** category. Loud, survives the mute
  switch, and **pauses the music**.
- Only a native build can have both: playback + `mixWithOthers`. That one line
  of audio-session config is the whole fix, and it is the reason this stays on
  this list.

What was done in the meantime: the tones moved to 1-2kHz with a triangle plus
its octave (a pure sine is the easiest thing there is for music to mask), the
level went up about four times, **the clock now pulses persimmon for the last
ten seconds** so the warning survives a muted phone entirely, and Profile →
Workout Sounds turns the sounds off for members they don't suit. The pulse is
not a stopgap — keep it after the native build.

Still audio-only-when-native, and the reason the cues matter:

- **Static hold finishing.** The strongest case, and now the only cue a hold
  has no way to give: as of 2026-10-03 a hold is an instruction with no clock
  at all, so the member counts it themselves. During a hip thrust the member is
  looking at the ceiling, not the phone, so a pulse is no use — it has to be a
  sound, and the honest version of that is native.
- **Anything with the screen off or the phone in a pocket**, which the web
  cannot do at all.

**Wearable / health data.** The step, calorie and resting-HR figures on Home
are currently invented. Real ones mean HealthKit on iOS and Health Connect on
Android — both native-only, both needing their own permission prompt and
privacy disclosure. Until then this is faked data shown to the member as
though it were real, which is fine for a demo and is not fine for a paying
member. Either it becomes real at the native step or it comes off the screen.

**Push notifications.** No workout reminders, no "your coach replied", no
check-in nudge unless the app is already open.

**Background timers.** A phone that locks mid-AMRAP suspends the page. The
clocks are wall-clock driven now, so nothing drifts and the time is right when
they come back — but the workout doesn't *run* while they're away.

**Offline.** A gym basement with no signal should not break a workout. Needs
the day's content cached on the device and completions queued for upload.
Worth deciding early: it shapes how the app stores things, not just how it
syncs them.

## Blocked on real content or a backend

- **Hover-to-preview exercise video** — needs real video files.
- **Back-dating members' history at conversion** — needs the export from the
  old platform.
- **Program changes reaching the member app** — the three apps share only
  same-origin localStorage. Real propagation needs a backend.
- **Check-in / journal on the staff app** — built on the member side only;
  it was always meant to exist on both.
- **"Already took the app tour" flag** — stored in localStorage, so it's per
  browser. It belongs on the member's record once there's a backend, otherwise
  a reinstall or a second device replays the tour for someone who has already
  taken it.
- **Member preferences generally** — the app-tour flag above, the daily
  check-in on/off switch, and notification toggles are all localStorage, so
  they're per browser. Same fix as everything else here: they belong on the
  member record. Until then a member who turns the check-in off and reinstalls
  gets asked again. Worth doing in one pass rather than one flag at a time.

## Agreed, not yet built

- **Member management on the STAFF PHONE APP** (Chris, 2026-10-12: "i want to
  see it on the phone staff site as well so we can make these changes when we
  are on the go"). Open a member, change their program, set or change their
  program start date, and make account changes from a phone. Explicitly **not**
  for the tester trial — Chris raised it so it would be written down, not
  scheduled.

  Build it after admin's members go onto the backend, not before. The desktop
  member modal already has every field this needs — name, email, program,
  access variant, start date, status, member-since, badge, internal notes, plus
  read-only habits and health profile — but `saveMember()` mutates the
  in-memory `MEMBERS` array from `admin/data.js` and nothing else. No
  localStorage, no database: a refresh loses it, on desktop as much as on a
  phone. Building the phone screen first just adds a second screen that
  forgets.

  The database half is already done and waiting. `02-policies.sql` ships
  `"staff read all members"` and `"staff manage members"`, both `using
  (is_staff())`. **One catch to check first:** `is_staff()` reads
  `members.role in ('staff','admin')` — the members table — *not* the `staff`
  table from `15-staff-accounts.sql`, which only gates the admin app's UI. Per
  this file's own checklist all three real accounts are still `role = 'member'`,
  so nothing passes `is_staff()` yet. That is one UPDATE away, and it unblocks
  the whole permission layer.

  Three things about the staff app itself that will need handling whenever this
  is picked up — it has had no attention since 2026-08-06:
  - **No sign-in at all.** It opens straight into Messages, on the same public
    URL. Admin got real auth on 2026-10-08; this did not.
  - **No persistence, not even localStorage** — its own header says
    "everything here is in-memory only".
  - **It predates the palette.** It loads only its own `style.css`, never
    `palette.css`, so none of Kelly's 2026-10-01 colours reach it.

- **Per-slot cues are in; a block-level note is not** (2026-10-09). Chris asked
  how to give an exercise an instruction inside one workout — his case being an
  EMOM of Bulgarian Split Squats, left leg on the first minute and right leg on
  the second. Any exercise slot now takes an optional `cue`, shown after the
  name ("Bulgarian Split Squats / Left Leg"). What was offered alongside it and
  **not** built: a **note on the block** — a sentence shown on the breakdown
  card and once as the block starts, for instructions about the structure
  rather than one movement ("rest between A and B if you need it"). Chris took
  the cue and left this; build it if he asks.

  Two things that came out of the design and are worth not rediscovering:

  - **Equipment substitutions belong in the library's `technique` field**, not
    in a cue. "No bench? Use the floor" is true every time that exercise
    appears, so it is written once and shows in every workout — the player
    already has a collapsible technique row with a read-aloud button. It is
    blank on nearly all 636 exercises, so that field is sitting unused.
  - **AMRAP cannot carry per-round cues.** The member self-paces the list and
    the app never knows which round they are in, so there is nowhere for a
    round-specific cue to appear. Sides inside an AMRAP have to go in the
    exercise name in the library, or wait for the block note.

- **~~The member app ignores the new schedule item types~~ — done 2026-10-10.**
  Admin could put `cardio` and `note` (reminder) items on a programme day since
  2026-10-08 and the member app dropped every one. Worse than invisible on a
  day of its own: the Calendar took `template.find(...)`, the FIRST item for a
  day, so a cardio-only day rendered the words **"Workout unavailable"** at the
  member. Both confirmed against the running app before the fix.

  Now: the Calendar draws every item on a day, Home's list (retitled "Coming
  Up") carries them alongside the workouts, and a coach's cardio item taps
  through to the cardio log pre-dated to its own day.

  Two decisions inside it, both reversible:

  - **A coach's cardio item is ticked by any cardio logged that date** — and
    Chris wants it that way (2026-10-10: "if a person logs a normal cardio
    session on a day with coachs cardio, it will prioritize the coaches cardio
    ... if so, i like it"). Nothing is matched and nothing is tagged: a member
    who runs and logs it from the Cardio tab clears the day's assigned cardio
    without ever opening the card. Not checked: the activity, or the duration —
    six minutes of stairs clears "20 min easy run".

    There is no per-item completion record because the item belongs to the
    programme template, the coach's, not the member's — unlike a session the
    member schedules themselves, which lives in their own store with its own
    `completedId`. The remaining trade: two cardio items on one day both read
    done off the same log. If that starts mattering, the fix is a member-owned
    record keyed by programme day.

    Minutes on the card are **summed across the day**, not read off one entry.
    Showing the first logged meant a 6-minute stair session hid the 25-minute
    run done later the same day; it now says "31 min logged across 2 sessions".
  - **Progress still counts workouts only.** `memberProgramPosition` drives
    "3/6 Done This Week", and cardio days do not add to the denominator. A
    programme with three cardio days a week would under-report how much the
    member is actually being asked to do — worth revisiting with Chris once
    he has written one.

  **Reminders cannot be ticked off.** They show on the day and on Home, and
  they go when the day passes. A check-off needs a member-owned store; nobody
  has asked for one yet.

- **Focus is derived, difficulty is off, and both are on trial** (2026-10-08).
  The builder's Focus and Difficulty are hidden inputs — hidden in August
  because "focus is carried by the workout's name" — but they were still being
  *saved*, as defaults nobody chose: focus fell back to "Full Body" and
  difficulty was hardcoded "Intermediate" in the HTML. Every workout Chris
  built reached members as "Full Body · Intermediate" with a full-body icon,
  because `circuitIconKey` reads the middle of that string.

  Focus now comes from the body-part tags of the exercises in the workout —
  his "W1 Shoulders and Abs" derives "Shoulders & Abs". Difficulty is dropped
  from display. **Both values are still stored**, so this is reversible: Chris
  wants to live with it before deciding whether derived focus is the permanent
  answer, whether difficulty comes back as a real field, or whether it belongs
  on the program rather than the workout.

  Two things to watch while it is on trial: the derived focus is computed when
  a workout is saved, so re-tagging an exercise later does not update workouts
  already synced; and the icon picks the first rule that matches, so
  "Shoulders & Abs" draws the core icon rather than the upper-body one.

- **When messaging is built, it is a SHARED STAFF INBOX** (Chris, 2026-10-08 —
  a decision to apply then, not a job for now; he knows it does not work yet).
  A member writes to "the coaches", not to a person. Both staff accounts see
  that a message is open, and either can answer it.

  That falls out of the right data model rather than needing anything extra:
  one `messages` table of member↔staff threads, RLS so a member reads only
  their own and staff read all. Both admin accounts are then looking at the
  same rows by construction. Building it any other way — per-staff copies, or
  a thread owned by whoever replied first — would take work to get wrong.

  **Read is shared too** (Chris, 2026-10-08): when one of them reads a message
  it clears for both. So "read" belongs on the message — a single `read_at`,
  and who cleared it if that turns out to be worth knowing — not on a
  per-staff join table. One of them handles it and it stops nagging the other,
  which is the whole point of a shared inbox.

  Where it stands today: no table, nothing in `sync.js`, and
  `broadcastMessage` writes to `LIVE_MESSAGES_KEY` in localStorage — its own
  comment says "same-browser only". A member messaging from a phone writes to
  that phone and nowhere else; admin's inbox is seed data. Which also means a
  tester tapping "message your coach" gets silence, so messaging wants either
  building or hiding before testers arrive.

- **~~Archiving a program is a filing action and nothing more~~ — fixed
  2026-10-08.** Archiving now means what Chris wants it to mean: whoever is on
  the program carries on, nobody new is put on it. Archived programs leave the
  pickers that *start* something (assign a member, file a folder, aim a
  challenge) and stay in the ones that *find* something (the member list
  filter, the activity filter) — which is exactly when you need them. The
  member-assign dropdown re-adds a member's own archived program, labelled, so
  that opening their record does not silently move them to whatever is first in
  the list. The member app is untouched: it never read program status, and a
  member mid-program notices nothing.

  Was, before that:
  `toggleProgramArchived` sets `status: "archived"` on admin's own copy and
  that is the whole of it. Demonstrated by archiving one: it leaves the
  Programs grid for the Library, its workouts stay in `CIRCUITS`, **and it is
  still offered in the member-assign dropdown** — `populateProgramFilters`
  lists every program regardless of status. The member app never reads program
  status at all; a member gets workouts by `programId`, so archiving changes
  nothing for anyone already on it.

  Half of that is right and half is a trap. Not pulling a program out from
  under someone mid-way is correct. Still offering it for *new* assignments is
  not what "archived" means to anyone, and nothing in the UI says otherwise.
  **Decide what archiving should mean before it is used in anger**: almost
  certainly "existing members carry on, no new assignments", which is a filter
  on the dropdown plus a line on the member modal explaining why someone is on
  a program that is not listed.

- **~~The exercise NAME is the join key everywhere~~ — done 2026-10-08 for
  member data.** `lifts` and `showcased_prs` now carry `exercise_id` and
  conflict on it, so renaming an exercise no longer orphans a member's logged
  sets or their pinned PRs; history comes back under whatever the exercise is
  called now. `supabase/14-exercise-id.sql` backfills existing rows. The id is
  *derived* from the name (slugify, with five hand-authored exceptions) rather
  than looked up, which is what makes it safe for an exercise the library has
  never heard of — a lookup could miss, a derivation cannot. `tests/sync/
  exercise-rename.test.js` fails if the name-keyed read comes back.

  Still outstanding, and much smaller: **workout blocks still name their
  exercise** (`exercise: { name }` in `data.js`). Admin cascades a rename
  through them, so nothing breaks today, but they should carry the id too.
  `personal_bests` is a dead table — in `01-schema.sql`, never read or written;
  drop it when convenient.

- **Local caches still key on the name, and that is fine.** `LAST_WEIGHTS` and
  a completion's own `weights` object are keyed by exercise name. After a
  rename the pre-fill forgets one weight and relearns it, and the completion's
  names are rewritten from the server on the next hydrate. Neither loses
  anything, so neither is worth a migration.
- **Admin only saved what the importer wrote, until 2026-10-08.** Chris asked
  whether Kelly could build a program across several sessions without losing
  it. The answer was no, and the test was one reload: a workout built in the
  builder went into memory and nowhere else, and a program created in the UI
  was dropped by the restore, which skipped any program not already in the
  seed. `saveAdminCircuits()` had exactly one call site — the end of the
  spreadsheet importer.
  Now a debounced save hangs off the four render functions that follow every
  change, rather than off the thirteen separate mutation sites, so code written
  later cannot forget it. Writes are gated on the restore having succeeded; a
  store that fails to parse is copied aside, left in place, and saving stays
  off for that session, because a corrupt value is still the only copy of
  someone's work. Also flushes on pagehide and visibilitychange, for the edit
  made inside the 400ms debounce.
  **What this still is not:** localStorage. Clearing site data takes it, a
  private window never keeps it, and Safari evicts script-writable storage
  after about 7 days without a visit. Export All is the actual backup.

- **Getting admin content to members is still a hand-carry** (2026-10-08).
  Chris builds programs in admin; admin keeps them in `localStorage`; members
  read `data.js`. So a program reaches testers by my folding the export into
  `data.js` and pushing — every content change costs a deploy, which he has
  accepted for the trial. Two things make that bearable:
  - **Export All** (Programs header) downloads everything authored as one JSON
    file. That is how the work reaches me, and it is also the only backup —
    until phase 6 his programs exist in one browser's localStorage, and a
    cleared cache takes them with it. Worth clicking after any real session.
  - **For his own testing he does not need me at all**: admin writes
    `burnClubLiveCircuits`, the member app reads it and listens for changes, so
    in the same browser a workout he just built is immediately walkable. That
    is the loop for "go through the motions and see what we want to change".

- **The importer still can't carry a superset rep scheme.** The builder can
  since 2026-10-08 — the Reps field takes "10,8,8,6" and writes `scheme`, one
  number still writes plain `reps`, and editing a workout puts the scheme back
  in the field. The spreadsheet route did not follow: its "Ladder Scheme"
  column is read only for the ladder type (`BLOCK_FORMATS`, `admin/app.js`).
  Either let superset rows use it or rename the column to cover both — it is
  the same idea in both places. Only matters once Chris imports rather than
  builds by hand.

- **The workout flow: straight sets and static holds are done** (2026-10-03).
  Supersets first — per-round rep schemes, the demo strip, weights at the end
  of each block, the overview button. Then:
  - **Straight sets.** Done-per-set is right: it's what starts the rest period.
    The four separate set tiles became **one card** on 2026-10-05 (Chris: "i
    want to try out combining all of the set cards into one large card. It
    looks to seperate right now"), drawn from his sketch — exercise name
    outside, a drop shadow a quarter darker than the old one (a 1pt outline
    was tried on 2026-10-05 and rejected the next day), SETS as a left-hand
    column header (no count), then set number, reps, dotted leader, Done. Reps stayed on the left where they have always been, and
    Done stayed a word rather than becoming a tick — both Chris's call, for
    consistency with everything else. The whole row is the tap target, not
    just the Done box. The end-of-block weight screen was rebuilt on the same
    card so the two screens read the same way round, with the input standing
    where Done stands.
    Behaviour is untouched: same Done, same rest, same weights.
  - **Static holds are instructions, not timers** (2026-10-03). The hold used
    to be a button on the row that started a countdown, and reps-then-hold was
    rewritten into a two-row superset — the same exercise listed twice. Chris
    killed both: his case is a superset of normal glute bridges with the last
    rep held at the top, where the member is under load with no free hand and
    the phone is on the floor. Now the lift and its hold are one row —
    "10 reps", with "last rep: hold 20s" as subtext beneath it rather than a
    pill beside it (2026-10-06, Chris, to differentiate the two). A hold that
    is its own superset station still reads as a "hold 30s" pill, and a
    hold-only straight set got its Done button back. Nothing
    to start, and completion is the tap that was happening anyway. A hold still
    takes no weight. `holdExercise` went with the second row — a hold can no
    longer carry its own library entry, and so its own video. Nothing in the
    data used it. The demo workout **Static Hold** shows both shapes.

- **The workout flow is the most important thing in the app** (Chris,
  2026-09-21). How a member moves through a workout must be as intuitive as
  possible, and it gets reworked before phase 5 (testers). His main concerns
  are straight sets and, above all, **supersets, which the programs use
  constantly**. Settle the workout data structure as part of this work, because
  after testers start logging, changing it means converting real history.
- **Whole-workout overview button** (Chris, 2026-09-21). A button near the top
  of every workout that opens a pop-up of the entire workout, start to finish.
  It's like the workout's opening page but more drawn out, with finished
  exercises crossed out or faded. It's for a member who gets lost, or who just
  likes seeing their progress. Build it as part of the workout-flow rework.

- **Median RPE per workout, in admin** (Chris, 2026-09-17). On every workout in
  every program, so he can see whether he's pitching them hard enough or too
  hard. Median rather than mean is the right call and his own — RPE is an
  ordinal 1-10 scale where one brutal outlier would drag an average around.

  **The display is the easy half.** RPE is already captured properly: the
  member sets it on the completion screen and `saveCompletions()` persists it,
  so it is real member-entered data, not a placeholder. Aggregating and
  rendering it is maybe an afternoon.

  **The blocker is that admin cannot see it.** Member completions live in the
  member's own `localStorage` under `burnclub-completions`, and there is no
  bridge to admin — unlike circuits, messages, teams and benchmarks, which all
  have one. This is not an oversight to patch with another bridge: a member's
  completion history is *their* device's data, and every member's has to reach
  one place for a median across a workout to mean anything. It needs the
  backend. Filed here rather than under "blocked on a backend" only because
  the aggregation and the UI can be built and tested against seeded data first.

  **What's there to test against is thin.** `ACTIVITY_FEED` carries
  `workoutTitle` and `rpe`, but it is 12 entries across 5 workouts — so
  **180 of 185 circuits have no RPE at all**, and of the five that do, the
  medians rest on 1 to 4 data points. Building it against today's seed would
  show nothing on 97% of workouts. Either seed richer demo activity first
  (and say so in the UI), or wait for the backend.

  **Show the sample count next to the median, always.** The entire point is
  deciding whether to change a workout, and "median 8, n=2" is not a reason to
  change anything while "median 8, n=40" is. A median with no n invites exactly
  the wrong call. Worth a minimum-n threshold below which it says "not enough
  data yet" rather than printing a number that looks authoritative.

  One more thing to settle when it's built: `ACTIVITY_FEED` joins to workouts
  by **title string**, not id — the same weak key as everywhere else. Renaming
  a workout would silently orphan its RPE history.

- **Workout & program import spreadsheet** (Chris, 2026-09-15). A defined
  spreadsheet format that the admin app can read to create programs and
  workouts in bulk. Two distinct jobs, and they pull the design in different
  directions:
  1. **Migration** — getting the existing programs out of the old app and into
     this one. One-way, one-time, tolerant of mess, and the volume is the
     problem (~600 workouts).
  2. **Authoring** — Chris builds programs in Excel by preference, because a
     grid shows progressions across weeks and makes it obvious which exercises
     are under-programmed. A screen full of cards does not. This one is
     ongoing, and it is the reason the feature is worth more than a migration
     script.
  Job 2 means this should not be a one-way importer. If Chris keeps authoring
  in Excel after launch, the sheet is a working surface and edits will flow
  both ways — export-current-program-to-sheet matters as much as import. Decide
  that early; retro-fitting round-trip onto a one-way importer means matching
  rows to records that have no stable ids, which is the expensive version.
  Open questions for that session: what identifies a row across a re-import
  (exercise name is not stable — a rename silently orphans the video and cues);
  how sets/reps/tempo/progressions are laid out per row; whether structured and
  rolling programs share one sheet shape or need two.
  **This and the validation report below are the same piece of work.** Bulk
  import is exactly where a typo'd exercise name fails silently, and the
  report is what makes that visible. Building the importer without it means
  importing 600 workouts and finding the breakage by hand.

- **Admin validation report** (agreed 2026-08-25, tabled 2026-08-27). One page
  listing what would break on import: every workout referencing an exercise
  name that isn't in the library, and every member record with a missing or
  malformed field. Both failure modes are known and silent — a typo'd exercise
  name loses its video, cues and weight tracking without saying so, and a blank
  `start_date` crashes `init()`. Worth having before ~600 workouts and a couple
  hundred member records land, because after the import these are found by
  hand. Deliberately tabled for its own session, not dropped.


### Next candidates for Settings (2026-08-27)

Reviewed after the first four moved out of the code (Challenge Scoring,
Support & Contact, Member-Facing Copy, Default Habits). Listed in the order
they were recommended; Chris parked all five for a later session.

- **Habit Library** (`HABIT_PRESETS`, data.js). The starting habits are
  editable now but the menu members pick *from* is not, so Chris can set what
  a member begins with and not what they can switch to. Cheap — reuses the
  Default Habits panel almost wholesale.
- **Cardio activity types** (hardcoded buttons in index.html's cardio-log
  overlay: Walk / Run / Bike / Stair Stepper). A member who rows, swims, hikes
  or uses an elliptical has nowhere to log it, so it earns no challenge points
  either. Each type wants its own unit — "Distance (mi)" is wrong for a stair
  stepper. Cheap, and the only one on this list that fixes something broken
  rather than unfreezing a constant.
- **Benchmarks** (`BENCHMARKS`, data.js). Still literally named "Benchmark A /
  B / C" on a member-visible Progress screen. Wants real names, descriptions,
  a fourth, and a per-benchmark score type. Medium: scoreType drives how
  results render, so a new benchmark with no history has to render cleanly.
- **Daily check-in questions** (the two sliders in index.html + `CHECKIN_SERIES`
  in app.js). Chris's coaching instrumentation — it decides what he can see
  about a member over time. Medium: the questions drive a two-line chart with
  fixed colours, so a third question means teaching the chart to handle N
  series.
- **Notification types and defaults** (`NOTIF_TYPES`, app.js). Five toggles,
  all defaulting to on. Cosmetic until push exists, but "all on by default" is
  the setting that decides whether an imported member's first week is helpful
  or annoying — worth choosing before the import, not after.

Left off deliberately: the referral/invite offer (offered 2026-08-26, Chris
picked the other four — still available); default team names and draw
behaviour (belongs with the team challenge conversation above); and streak
rules, which are real logic rather than config and want their own design pass.


- **Offline.** Wanted, but deliberately *not* first: the current platform has
  no offline support and no member has ever complained, which is better
  evidence than a hunch. The rule is therefore don't build it now, don't
  foreclose it — the app should store the day's content and queue completions
  in a way that offline can be switched on later without a rewrite.

- **Free-trial Burn Club program**, to hand App Review as a working demo
  account. It needs to be a real member record on a real program, not a
  special case, or it won't exercise what a reviewer is checking. Tabled for a
  later session (2026-08-27) — it's gated on the App Store submission actually
  being imminent, so there's no value in building it early.

- **Download a workout as an image** (Chris, 2026-10-16). "We have some users
  who like to do the workouts on their own, not go through the progression
  within the app ... a version of a workout that they can pull up outside of
  the app (like in their photos or similar)." Deferred the same day, once the
  shape was clear: "hold off on this build for now ... we can revisit when we
  aren't preparing for a live test." **Not for the tester trial.** The design
  below is the whole conversation, so this does not have to be re-derived.

  **Source: the workout overview screen** (`#screen-detail`), which is what
  Chris pictured and is already the one page showing the whole session at once.
  It serves structured and on-demand workouts both, so the feature covers both
  with no extra work.

  **Draw it on a canvas from the data — do NOT screenshot the DOM.** The
  obvious route is html2canvas, and it is the wrong one: a ~50KB dependency on
  a PWA that must work offline (and that already has a service-worker cache
  coherence problem), output that differs per browser engine, and known
  trouble with exactly what this app uses — custom fonts, inline SVG icons,
  CSS custom properties. It would also export the furniture: back button, week
  pill, bottom nav, Start Workout.

  Drawing it instead costs more code and buys three things. `blockHeading()`,
  `blockSummaryLine()` and `blockExerciseNames()` already produce every string
  on that screen, so the exporter reuses them and cannot drift from what
  members read. Exercise cues come along free, since they live in
  `exerciseDisplayName()`. And the sheet becomes a document rather than a photo
  of an app — wordmark (`assets/burn-club-wordmark.png`), title, programme and
  week, then the blocks. Render at 2x for a crisp image.

  **PNG, not PDF**, because Chris said Photos: on iOS a PDF goes to Files.

  **Delivery is two taps and there is no way around it.** `navigator.share({files})`
  opens the share sheet, where the member taps "Save Image"; no web API writes
  to the camera roll directly. Desktop falls back to a download.
  **Verify Web Share inside the INSTALLED home-screen app, not just Safari** —
  that standalone context is exactly where `window.prompt()` turned out to be
  unsupported (see the section on it above), and the same class of surprise is
  likely here.

  **Open question Chris had not answered when this was parked:** blank weight
  lines beside each exercise. It is the one thing a sheet can do that the
  screen cannot, and it changes the layout rather than a line of code — it
  turns the export from a picture of the workout into the thing someone
  carries round a gym. Decide this before building, not during.

  **The real product question, also unanswered.** A workout trained off a saved
  image **is not logged**: no completion, no streak, no benchmark entry,
  nothing in the Community feed, and holes in Progress on days the member
  actually trained. Chris knows these members and says some already train this
  way, so this may be acceptable — but it should be chosen, not discovered.
  Three options: accept the gap, print "log it in the app when you're done" on
  the sheet, or have the export set up a one-tap "mark as done". Related, and
  accepted: an image cannot carry the demo videos. For the experienced members
  this is aimed at, that is the point rather than a loss.

## Settled — don't revisit

- **A cue is a suffix, never the exercise name itself** (2026-10-09). Chris
  asked whether he could just type "- Left Leg" onto the end of an exercise
  name in the builder. He can have exactly that on screen, but the name in the
  data stays the library's and only the suffix is stored, because four things
  join on the name: the demo video, the technique row, the Track Weight flag,
  and — the one that cannot be undone — the member's logged history.
  `exerciseIdForName` in `sync.js` slugifies any name the library does not
  know, so "Bulgarian Split Squats - Left Leg" would log under its own id,
  giving that movement three separate histories and three separate PRs with
  nothing able to merge them afterwards. `tests/sync/exercise-cue.test.js`
  holds that line; it was checked against the free-text version and five of its
  seven checks fail there.

  A bonus of storing only the suffix: renaming an exercise in the library still
  flows through to every cue that uses it.

- **The player's big heading never runs past two lines** (2026-10-09, Chris:
  "lets shrink the type enough to make sure it is only 2 lines. Lets make this
  a rule across the board"). It started as a cue problem — "Bulgarian Split
  Squats / Left Leg" wrapped to three at 39px and pushed the clock off the
  screen — but it was never only about cues: "Single Arm Farmer Carry Cossack
  Squat" already ran to three on its own.

  `fitPlayerHeading` shrinks from 39px down to a 20px floor until the heading
  fits two lines, and every write to that element goes through
  `setPlayerExerciseHeading` so nothing can bypass it. Short names keep the
  full 39px; only a name that needs room gives any up.

  Three things the fit depends on, so don't break them casually:

  - `line-height` in `.player-exercise-name` must stay in step with
    `PLAYER_NAME_LINE_RATIO` — the measurement is "is this taller than two of
    those?".
  - It re-fits on **resize** (rotation changes the width) and on
    **`document.fonts.ready`** (a fit measured against the fallback font picks
    the wrong size on a cold load).
  - It bails when the player screen is hidden, because every measurement reads
    0 there. `Player.start` shows the screen before the first render, so this
    is a guard, not a code path.

  The 20px floor is measured: at 320px wide — an SE, the narrowest phone worth
  supporting — all 636 library names fit two lines, the worst of them
  ("Sumo DB Squat Static Hold w/ Alternating Calf Raise") needing 21px. A name
  that long *plus* a cue would need 17px, which is past readable, so it takes a
  third line instead; the answer there is a shorter cue.

- **In a superset of one movement, the rows show only the cue** (2026-10-09,
  Chris: "like the superset idea, keep that"). The heading above the list is
  already the exercise name, so "Bulgarian Split Squats" + two rows repeating
  it was three lines saying the same thing. Rows read "Left Leg" / "Right Leg"
  when the whole list shares a name, and the full cued name otherwise.

- **The completion card stays on Home until a new program is assigned**
  (Chris, 2026-08-23). Not dismissible, not a popup — it's a standing call to
  action, and it clears when `start_date` changes. Don't propose a dismiss.

- **Its CTA already opens the coach DM.** "Message your coach" goes straight
  to the staff thread with the composer ready; there's no separate link to
  add.

- **Exercise names stay as they are.** Long names were a layout problem and
  have been fixed as one; they are not a naming problem. In particular, a lot
  of exercises with "Static Hold" in the name are *standalone exercises*, not
  candidates for the hold modifier (Chris, 2026-08-23). The modifier exists
  for reps-then-hold on the same movement; an exercise that is only a hold
  keeps its own library entry and its own name. Don't propose a bulk rename.

## Decisions still open

- **What the app is actually called** (raised 2026-09-19, parked by Chris until
  it matters). Working assumption: **Burn Club by KY Fit**. Code now uses it
  consistently, so there is one name rather than four drifting variants — but
  it is provisional, not settled.

  It stops being cosmetic at two moments. It becomes the **App Store listing
  name**, which is what members search for and what has to match what they were
  sold. And it is the **email sender name**, where a mismatch between the brand
  someone bought from and the name in their inbox is part of why an invite gets
  filtered — the first one landed in spam.

  The underlying question is which name members actually say. Burn Club is the
  program, KY Fit / Kelly Yager is the brand, and they bought through
  kellyyager.com. Chris and Kelly decide; don't arrive with a preference.

- **What the notes feature could be — Chris wants a longer conversation**
  (2026-08-30). Raised straight after the daily check-in got a member-facing
  on/off switch. Deferred deliberately; he leads this one, so don't arrive
  with a design.

  Scope was not defined when he raised it, and the phrasing ("the notes app")
  could reasonably mean more than one thing — ask before building anything.
  What exists today that it would grow out of:

  - The **check-in note**: one optional free-text field per day, prompted as
    "Anything worth noting?" with the placeholder "Sleep, soreness, stress, a
    win…". Stored on the check-in record alongside the two 1–10 scales, and
    read back in Progress → Check-Ins. Both the prompt and the placeholder are
    editable in Admin → Settings → Daily Check-In.
  - A member can send a single day's entry to their coach from that section
    ("Send to coach").
  - The **staff-side check-in / journal** is listed above as still unbuilt —
    it was always meant to exist on both sides, and it's the obvious other
    half of whatever this becomes.

  Questions worth having answers to before it's built: is this the member's
  private journal, or a shared record the coach reads by default? Is it tied
  to a day like the check-in is, or free-standing? And does it want to be
  searchable, which is the thing that would decide how it's stored.


- **Team challenges — Chris wants a longer conversation about this section**
  (2026-08-26). Raised right after teams moved into Groups and challenges got
  an Individual/Teams format. Not blocked on anything; pick it up next session.
  Two things already on the table when that happens: default team names are
  still hard-coded (`DEFAULT_TEAM_NAMES`), and nothing stops two team
  challenges running at once — a member drawn into both would be on two teams,
  and the member app's `myChallengeTeam()` silently returns the first match.


- **The completion card stays open for revision** (Chris, 2026-08-23). Two
  separate things to settle on it:

  1. **The copy itself.** Chris has approved the current wording; leaving it
     open only in the sense that he may want to revise it later.

- **Does a finished program end, or re-enrol?** If members repeat a program
  or move to another, `start_date` stops being one field and becomes a
  history of enrolments. Decide before members are imported — see
  `import/README.md`.

- **Personal Bests placement.** Chris wants it somewhere other than the
  Progress tab but hasn't decided where. Its current spot is provisional.
- **Check-in feature** is paused pending partner feedback. Not a thread to
  push on unprompted.

## Left behind by the block transition screen (2026-12-04)

- ~~**The block-notes modal is now dead code.**~~ **Removed 2026-12-04**, in
  its own commit. Gone: `openBlockNotes()`, `closeBlockNotes()` and its four
  call sites, `Player.notesShownFor` (including its `persist()`/`restore()`
  fields), `#block-notes-overlay`, `#block-notes-got-it-btn` and its handler,
  and the `.block-notes-eyebrow` / `.block-notes-card` / `.block-notes-got-it`
  CSS. `BLOCK_FORMAT_NOTES` and the `LIVE_BLOCK_NOTES_KEY` override bridge are
  untouched — only the modal was dead, not the copy, and Admin → Settings →
  Workout Settings still rewords the text the transition screen prints.
  - One class was deliberately **kept**: `.block-notes-body` is also worn by
    `#skip-confirm-body`, so it is still live under a now-misleading name.
    Renaming it means touching the skip-confirm overlay, which did not belong
    in a cleanup commit. Rename it if you are next in that file.
  - A resume record written before this change still carries a
    `notesShownFor` array; `restore()` simply ignores it now, so old
    in-progress sessions resume fine.

- **`blockHeading()` keeps labels that only reword the type.** It drops a
  label that exactly matches the type or an exercise name, but not one that
  merely restates it, so the app prints "Circuit / Interval Circuit", "Rep
  Ladder / Ladder" and "Cardio — Your Choice / Cardio Choice". The transition
  screen makes this obvious because it stacks the pair, but it is not the
  transition screen's bug — `renderBlockSummaryCard()` (the workout page) and
  `openWorkoutOverview()` print the same pair. Fixing it means tightening the
  redundancy test in one place and checking all three screens.

- **Row thumbnails are BACK on the transition screen (2026-12-05).** The
  mockup's 62×35 clip thumbnail was built on 12-04, removed the same day on
  two measurements, and rebuilt on 12-05 at Chris's ask after both were
  re-taken. One of the two was wrong, and it is the one that killed it:
  `readyState 4` is HAVE_ENOUGH_DATA, **not** "fully buffered". Reading
  `video.buffered` on the 2.8 MB / 26.8s worst case, `preload="metadata"`
  alone buffers 3% (~85 KB); it is the **seek** that costs, at 36% (~1.0 MB).
  The logo was real but the logo is a *crossfade* whose length varies per
  clip — bulgarian and lat-pulldown are clean by t=1.0, barbell-bench-press
  is still showing it at t=1.0 and clean at t=2.0 — so the frame is `#t=2`.
  Rows fill lazily through an IntersectionObserver (verified: 9-row list,
  7 filled at rest, 9 after scrolling).

  Still open: a **poster image per exercise** would be ~15 KB instead of
  ~1 MB and is the right end state, but it wants the intro-trimming
  workstream plus somewhere to put ~688 stills. Until then the preview pays
  roughly a megabyte per row a member actually scrolls to — mitigated by
  the fact that `renderDemoStrip` fetches the same clips on the rest screen
  a minute later, so a thumbnail warms that cache rather than duplicating it.

- **Two-line exercise names on the preview rows are ACCEPTED, not pending**
  (Chris, 2026-12-05: "leave it as shipped"). Raised as "shrink the
  thumbnail to fix the wrapping"; measured first, and shrinking does not
  fix it. Natural one-line width of all 688 library names at 375px, against
  the name column each layout leaves:

  | layout | names fitting on one line |
  |---|---|
  | thumbnail 62px (shipped) | 20% |
  | thumbnail 48px | 27% |
  | thumbnail 40px | 33% |
  | no thumbnail at all | 67% |
  | reps figure moved down beside the subtitle, thumbnail kept at 62px | 86% |

  The median name needs **145px** and the name column tops out at 161px
  even with the thumbnail deleted, so the thumbnail is not the binding
  constraint — the 104px reps figure in its own right-hand column is.
  Shrinking 62→40 would gut the preview to move 20% → 33%.

  The lever that works is moving the figure out of its column, which costs
  the mockup's right-hand number. Chris chose to keep the mockup and live
  with the wrapping. **Do not re-open this by shrinking the thumbnail** —
  the numbers above are why it will not help.

- **The demo popup's video broke out of its card at every width, and the
  card itself was invisible in dark mode** (Chris, 2026-12-05, screenshots of an
  AMRAP block on v130). Two faults, one of them a knock-on of the 12-04
  full-bleed decision. **Both fixed the same day, in CSS only.**

  *The video.* `#exercise-video-overlay`'s card is `max-width: 300px` with
  `--radius-lg` and `--pad-panel`, so it was built to contain its contents.
  The popup reuses `.player-video`, the same class as the work screen, and
  on 12-04 that class took `width: 100vw`, `margin-left/right: calc(50% -
  50vw)` and `border-radius: 0` so the demo could go edge to edge behind
  the player. Inside a 300px card those three win: the clip spans the
  viewport, square-cornered, with the name and the technique text sitting
  in a 300px column underneath it. The only override today is
  `.exercise-video-card .player-video { margin-bottom: 0; }`, which does
  not undo the bleed.

  **Not phones only — I said that first and it was wrong.** Measured in the
  browser rather than read off the stylesheet:

  | viewport | card content box | video | overflow |
  |---|---|---|---|
  | 375 × 812 | 258px | 375 × 375 | 115px |
  | 768 × 1024 | 258px | 530 × 298 | 270px |
  | 901 × 931 | 258px | 530 × 298 | 270px |

  The landscape and desktop media queries do **not** box the popup. They put
  `margin-left/right: auto` back and swap the cap from `100vw` to
  `calc(32vh * 16 / 9)` — 530px on a 931-tall window — which still overflows
  a 258px content box, and `margin: auto` cannot centre a child wider than
  its parent. It was broken at every width, worst in absolute terms on a
  laptop.

  **Fixed** by scoping the bleed off: `width: 100%`, `max-width: 100%`,
  `margin-left/right: 0`, `border-radius: var(--radius-sm)` on
  `.exercise-video-card .player-video`. Deliberately a **two-class selector
  (0,2,0) rather than another media query** — specificity beats source
  order, so it holds whichever cap is underneath, at every width. After:
  258 × 258 at 375 wide, 258 × 145 at 768 and 901, 21px of gap both sides
  throughout.

  `aspect-ratio` is **not** re-declared in the popup rule, on purpose. Square
  on a tall phone and 16:9 on a short or wide window is the work screen's
  trade, made for the same reason — a square eats a laptop's height — and it
  belongs in one place, not two.

  The work screen is untouched and must stay that way: verified live after
  the fix that `#player-video` is still `375px` wide with
  `margin-left: calc(50% - 187.5px)` and radius 0 at 375. Full bleed is
  right edge to edge and wrong in a modal; this fix is not a reversal of
  12-04.

  *The outline.* `.exercise-video-card` has a background and no border. In
  dark mode that background is `var(--bg)` = `--night` `#1E2237`, and the
  overlay scrim is a fixed `rgba(23,36,63,0.6)` which over that same page
  composites to `#1A233C`. Card against scrim is **1.01:1** — not a faint
  edge, no edge at all, which is exactly what the screenshot shows: the
  name and the cue float on the scrim with nothing around them. In light
  mode the same card sits at 4.12:1 and reads fine, which is why this only
  shows up in dark.

  `.rest-timer-card` four rules above has the same shape and was already
  fixed this way, so this **copies it rather than inventing a second value**:
  `border: 1px solid var(--border-strong)` in the base rule, lifted to
  `rgba(255, 255, 255, 0.38)` under both the `prefers-color-scheme` and the
  `[data-theme="dark"]` selectors. On this scrim that hairline measures
  **3.45:1**, clear of the 3:1 non-text threshold. Both halves are needed —
  the app honours the OS *and* has a manual theme switch, so a fix written in
  only one of them is invisible to half the members. `box-sizing: border-box`
  is global, so the added 1px does not make the 300px card 302px.

  Pinned by `tests/sync/demo-popup-is-a-card.test.js` (15 checks), including
  the work screen keeping its bleed. Mutation-checked both ways: putting the
  bleed back fails 4, removing the outline fails 3.

## One heading rule, one swap control (2026-12-06)

Chris ruled on the three heading treatments after seeing the four work
screens side by side: **"option 2, and use the small swap everywhere."**

### The big slot holds what CHANGES

The slot under the video held three different kinds of fact depending on the
block — the exercise (straight sets, circuit station, EMOM), your position
(superset: "Set 1 of 4"), or the block's name (AMRAP). 2026-10-16 had already
settled the principle for supersets: the slot used to hold "2-Exercise
Superset", a description of the block's SHAPE which cannot change while you
are inside the block, printed in the largest type on the screen, while the
round — the one thing that does change — sat small underneath. The round took
the slot.

**AMRAP was the same fault, left standing.** Heading `phase.blockLabel`, with
"As Many Rounds As Possible" in the pill directly above it. Two biggest lines
on the screen, saying the same thing.

The heading comes **off** rather than becoming the round. The round is already
on this screen, bigger and better placed — "Rounds Completed" sits with the
`+ Add Round` / `−1` buttons that change it. Putting it in the heading too
would print the same number twice, and moving it up there would leave a member
tapping `+ Add Round` with its only feedback half a screen away. The block's
name goes to the pill, with a fallback to the type for a block the coach left
unlabelled (`block.label` is optional, and at least one seeded block has none).

After, verified live at 320 and 375 on all five block types:

| screen | pill | big heading |
|---|---|---|
| Straight sets | *(empty)* | Barbell Bench Press |
| Circuit station | Station 1 of 3 | DB Thruster |
| EMOM | Minute 1 of 10 | the exercise, per minute |
| Superset | *(empty)* | Set 1 of 4 |
| AMRAP | **AMRAP** *(the block's label)* | *(empty, 0px tall)* |

Same shape the cardio screen took on 2026-12-05. **This extends 10-16, it does
not reverse it** — the exercise name still wins wherever there is one.

### One swap control, and it is the small one

There were three: a full-width "⇄ Swap this exercise" pill on straight sets,
circuit and EMOM; a small "⇄ Swap" pill in the open superset card; a bare 26px
⇄ on AMRAP rows. Same verb, three sizes, picked by block type.

**The icon won on a measurement, not a preference.** Natural one-line width of
all 688 library names against the room an AMRAP row leaves beside the name:

| control | 375px | 320px |
|---|---|---|
| bare ⇄ icon | 85% | 64% |
| "⇄ Swap" pill | 72% | 43% |

A labelled pill would have put a second line on a third of the library at 320,
so the two bigger controls came down to the small one rather than the small one
growing a word it has no room for.

**It rides with the name.** Standing alone under the heading a 26px circle read
as a stray dot above "Technique", so it moved inside the heading paragraph,
inline after the name — the same argument as 2026-11-05 for where the row
controls sit. The heading's text needed its own `#player-exercise-text` span,
because `setPlayerExerciseHeading` writes `textContent` and would otherwise
delete the button sharing the paragraph.

**The one thing that nearly went with the label.** The button used to *say*
"⇄ Swapped · change or undo", and that was the only thing telling a member why
the name on screen is not the coach's choice (2026-11-04). A bare icon cannot
say it, so the word moved to a `swapped` tag beside the name and the icon takes
a `--periwinkle` border — the same signal `.row-seg-tag` already uses. AMRAP
rows now carry that state too; they never did, so a member who swapped on one
previously had nothing at all to go on.

The superset hides the whole **row**, not the button: `renderSupersetRows()`
calls `updateSwapButton(openEx.name)` to keep `swapTarget` on the open
movement, so the row is switched on every render there, and hiding only the
button would strand the row and its tag above the list.

Pinned by `tests/sync/one-heading-rule-one-swap.test.js` (26 checks),
mutation-checked four ways: reverting the AMRAP heading fails 4, putting the
word back fails 2, deleting the tag fails 1, hiding the button instead of the
row fails 1.

### Found while testing this, and FIXED the same day: swapping bounced you to the block preview

**Found 2026-12-06 while testing the swap control, confirmed on shipped v131
from a clean `git archive HEAD` snapshot so it was not introduced by that
day's work, and fixed the same day in `ee88f45`, shipped as v133.**

Swapping an exercise while on the first phase of a block brought that block's
preview screen back over the running clock, CTA and all.

`swapExercise()` rebuilds the queue and calls `renderPhase()`, whose tail
asked `isNewBlockStart()` — which is purely **positional**, true whenever the
current phase is the first of its block, with no record of whether the block
had already been started. **A straight-sets block is a single phase**, so it
is always the first phase of its block and every swap on one hit this.
Jordan's programme is 240 straight blocks and 16 interval blocks, so for a
real member it was the common case, not an edge case.

**The fix does not touch `isNewBlockStart()`**, deliberately — that helper
also drives the Start button, the Get Ready card and the rest exclusion, so
redefining it would have moved four behaviours at once. Instead the Player
keeps a `startedBlocks` set: `beginBlockFromTransition()` adds the block
index, and a new `shouldShowBlockTransition()` consults it *beside*
`isNewBlockStart()`.

Two details worth keeping:

- **It is persisted.** `persist()` writes `[...this.startedBlocks]` and
  `restore()` reads `rec.startedBlocks || []`, so resuming an in-progress
  session does not re-show the preview — and an in-flight record written
  before 2026-12-06 carries no `startedBlocks` and restores as empty rather
  than throwing.
- **The tail of `renderPhase()` calls the method rather than testing the
  condition inline**, and a check pins that shape. Inlined again, the
  behavioural tests still pass while the real screen breaks — which is
  exactly how this would come back.

Pinned by `tests/sync/swap-does-not-reopen-the-preview.test.js`.

## A swap wiped the sets you had already done (tester T-102) — FIXED 2026-12-07

**Pre-existing, confirmed on shipped v135, fixed and shipped as `burnclub-v136`.
Closes T-102 and T-104 together, plus a third thing found while fixing them.**

Swapping an exercise part-way through a straight-sets block wiped every set
the member had already ticked — off the screen **and** out of the saved
record, with no undo and nothing said. Measured in the browser on the demo
`block-straight-sets` circuit, driving the real controls:

```
tick set 1, tick set 2      setsChecked [t,t,f,f]   record [t,t,f,f]
swap -> Eccentric Push Up   setsChecked [f,f,f,f]   record [f,f,f,f]
```

A member who notices redoes two sets. One who does not stops two sets short of
the workout and never learns why.

**The cause.** `swapExercise()` rebuilds the queue and calls `renderPhase()`,
whose `sets` branch runs `this.setsChecked = phase.sets.map(() => false)` and
`this.tickOrder = []` unconditionally — it has to, it is the same code that
opens a fresh phase. `renderPhase()` then ends with `persist()`, which is what
carried the wipe into storage. `resume()` has always re-applied the ticks
after its own `renderPhase()`; `swapExercise()` never did.

**The fix** is the one `resume()` already uses: snapshot `setsChecked` and
`tickOrder`, call `renderPhase()`, then `restoreSetTicks()`, then `persist()`.
Order matters in both directions and both are pinned by checks — restoring
*before* the render is wiped by the very call it is guarding against, and
skipping the trailing `persist()` leaves the record holding the wipe while the
screen looks right, which a member only meets on reload.

**Why the saved array still fits the rebuilt phase.** `applyExerciseSwaps()`
rewrites `name` and nothing else, so the new queue has the same blocks, sets,
rounds and kinds. That invariant is what the restore rests on, and it has a
check of its own.

### It took T-104 with it

`exit()` keeps a half-done session by asking what the member **recorded**, not
where the queue got to (the T-6 rule). On a **bodyweight** first block the
ticks are the whole of that evidence — nothing was weighed, and `index` is
still 0. So the wipe let one tap of the ✕ bin the session with no prompt.

The tester could not drive this: Jordan's straight-sets blocks all sit at
block 4, where `index > 0` rescues it. Reached here instead on **Fit &
Functional Week 1 Chest & Tris (Home)**, which opens on Push-Ups, and measured
both ways — with the wipe the record was binned, with the ticks carried it
survives.

### Found while fixing it, and fixed here too: Back could not undo a mis-tap

Back is shown on a sets phase **because there is a tick to undo**
(`canGoBack()` → `setsBackTarget()`), but nothing re-rendered the button when
a tick was made. `back()` has always re-rendered it after changing
`tickOrder`; `toggleSetChecked()` never did.

On any block but the first, `index > 0` had already shown Back on arrival, so
this was invisible. On a workout whose **first** block is straight sets —
**Week 1 Shoulders & Abs (Home)** opens on Push Press — `canGoBack()` returned
true while the button's display stayed `none`, so a mis-tapped set could not
be taken back at all. Measured on that workout.

`renderBackBtn()` is now called from `toggleSetChecked()` and from
`restoreSetTicks()`. The second covers the resume path for free: `resumeInto()`
also renders the button while `tickOrder` is still empty, so a resume onto a
first block showed restored ticks with no way to undo them.

### Deliberately NOT changed: the weight on a swapped set

Set weights are keyed `blockIndex|exerciseName|label`, so the key moves with
the name. After a weighted→weighted swap the rows already done drop from
`185 lb` to `logged`.

**That is correct, not a gap.** The number stays in `setWeights` under the
exercise it was actually lifted on (`0|Barbell Bench Press|Set 1`),
`topWeightsFrom()` still attributes it there, and `logCompletion()` copies the
whole map — so nothing is lost from the record or from personal bests.
Printing `185 lb` against a row now headed "Alternating Neutral DB Chest
Press" would be a claim the member never made. Verified in the browser.

Pinned by `tests/sync/a-swap-is-not-an-undo.test.js` (31 checks),
mutation-checked five ways: the original bug restored fails 9, restoring
before the render fails 9, dropping the trailing `persist()` fails 3, removing
`renderBackBtn()` from `toggleSetChecked()` fails 2, removing it from
`restoreSetTicks()` fails 1.

`tests/sync/second-tap-not-a-set.test.js` gained a `renderBackBtn` stub — its
miniature player lifts the real `toggleSetChecked()`, which now calls it.

## A swap no longer breaks a timed block (tester T-103) — FIXED 2026-12-07

**Pre-existing, confirmed on shipped v136, fixed and shipped as `burnclub-v137`.
The other half of T-102's cause.**

Swapping an exercise part-way through a timed block broke the block. Measured
in the browser on the deployed site:

```
live 8-min AMRAP, 3:00 left     Pause, Skip and the round counter GONE, a
                                "Start" button up over a clock the member
                                could watch counting down
PAUSED AMRAP, 3:00 left         remaining 180 -> 480, paused -> false: the
                                whole eight minutes handed back
PAUSED mid-interval, 15s left   remaining 15 -> 40, the pause cancelled AND
                                the clock set running on its own
```

The tester found the first. The other two are worse and were found here —
**pausing before you fix an exercise is the natural order to do it in**, so
the paused path is the likelier one, not the edge.

**The cause.** The amrap, emom and cardio branches of `renderPhase()` — and
the first work phase of an interval block — choose between a Start button and
a running clock with `isNewBlockStart()`, which is purely **positional**. Each
of those blocks is a single phase, so it is for ever the first phase of its
block and every re-render took the `awaitStart()` branch. The branches also
assign `remaining = phase.duration` before deciding, and `renderPhase()`'s
reset block turns off `player-controls`, the round counter and the Resume
label on the way in.

**Why mid-block work was never hit** — worth keeping, because it explains the
paused case. That branch falls through to `beginPhaseTimer()` → `runTimer()` →
`stop()`, and `stop()`'s `syncRemaining()` quietly rescues `remaining` off the
live deadline. So a *running* mid-block interval self-heals. `stop()` is
guarded on `intervalId`, so with no interval there was nothing to rescue it and
`remaining` kept the full duration the branch had just assigned. That is the
whole of why PAUSED was the worst case of the set.

**The fix** is the one `resumeInto()` has always used — its own comment says
"renderPhase() decides the clock and the Start button for itself, so resuming
re-runs it and then overrides both". `swapExercise()` now takes a
`liveClockSnapshot()` and calls `restoreLiveClock()`, beside the set ticks it
already carries.

Three details with checks on them:

- **The snapshot refuses a block that has not been started**
  (`!intervalId && !paused` → null). That one line is what stands between
  this fix and a swap that starts a block early.
- **The restore stops a stray timer BEFORE writing `remaining`.** The other
  way round, `stop()`'s `syncRemaining()` overwrites it with `phase.duration`
  — the same trap the bug itself was built from.
- **A clock that is already right is left exactly where it is.** `keepTicking`
  compares `deadlineAt` against the snapshot, so the live AMRAP case does not
  re-anchor at all and the deadline comes out byte-identical.

**`isNewBlockStart()` is still untouched**, for the third time now. It drives
the block preview, the Start button, the Get Ready card and the rest
exclusion; redefining it would move four behaviours to fix one. The 12-06
preview pass added `startedBlocks` *beside* it; this pass overrides the clock
*after* it. Both leave every other caller of `renderPhase()` alone. A check
pins that all three positional decisions are still there and still positional
— if they ever change shape, this fix is guarding nothing.

`beginPhaseTimer()` is now `showRunningControls()` + `runTimer()`, split so a
re-render can put the controls back without restarting the clock.

Pinned by `tests/sync/a-swap-does-not-restart-the-clock.test.js` (46 checks),
mutation-checked eight ways — the original bug restored fails 13, no `stop()`
before the restore fails 2, `stop()` after `remaining` fails 2, never keeping
a good deadline fails 4, a snapshot that ignores whether the block started
fails 3, the paused state not carried fails 2, the pause label not restored
fails 1, the controls not put back fails 3.

Two existing files moved with it: `a-swap-is-not-an-undo.test.js` lifts the
new clock methods (they must return null on a sets phase — the two carries are
mutually exclusive by phase kind) and its ordering check now allows the clock
restore between the tick restore and `persist()`.

## Two tabs on the same account lost each other's completions

**Raised by the tester on 2026-12-07 as "two tabs keep two different round
counts, and whichever tab finishes wins". Mechanism traced 2026-12-08.**

**BOTH HALVES ARE FIXED in `burnclub-v141`, 2026-12-09 — see the two sections
at the end of this file. The note below about the other stores has since been
answered — see "Every other store that writes itself whole".**

The round count is a symptom. The cause is bigger and has nothing to do with
AMRAP.

**`saveCompletions()` writes the WHOLE in-memory `COMPLETIONS` array**, and
that array is snapshotted from localStorage at page load. `logCompletion()`
does `COMPLETIONS.push(entry); saveCompletions();`. So a tab's write does not
add a row — it replaces the entire list with its own idea of the list.

Driven with two real tabs on `localhost:8422`, same demo profile:

```
tab A  logCompletion(core-crusher)      stored 246 -> 247, row present
tab B  logCompletion(lower-body-blast)  stored 247 -> 247, ITS row present,
                                        tab A's core-crusher row GONE
```

Two different workouts, logged from two tabs, and only one survives. The
tester's round count is the same mechanism seen through one workout: tab A's
15-second heartbeat overwrites the shared in-progress record with its own
stale `amrapRoundsByBlock`, so a round logged in tab B disappears without
anyone touching anything. Measured — tab B logged a third round, and tab A's
next heartbeat put it back to 2.

**There is no cross-tab coordination for a workout in progress.** The two
`storage` listeners in `app.js` are scoped to `LIVE_CIRCUITS_KEY` and
`LIVE_MESSAGES_KEY` — the admin/staff bridges. Neither watches the
in-progress record or the completions list.

**`finish()`'s once-only guard does not cross tabs.** `this.finished` is
per-tab memory. Its own comment already names "a second tab on the same
workout" as a way in (T-77), and that is exactly right: tab A finished, logged
the workout and called `clearInProgress()`; tab B's heartbeat then re-created
the in-progress record, and tab B finished too. It did not produce a duplicate
row — because of the overwrite above, it produced tab A's completion being
*replaced* by tab B's, with tab B's duration and round count.

### How bad, honestly

`completions` is a MERGING store in `sync.js`, not in `REPLACE_STORES`, and
`queueSync()` drains immediately. So for a **signed-in** member tab A's row is
upserted to the server as soon as it is logged, the server keeps it, and the
next pull brings it back. The local loss is real but usually recoverable.

It is NOT recoverable in two cases:

- **The push had not landed** — offline, failed, or held — when the other tab
  overwrote localStorage. The row is then gone locally before it ever went up.
- **Demo mode.** `queueSync()` returns early on `!SB || !AUTH_MEMBER`, so
  nothing is pushed at all and the loss is permanent.

### Investigated 2026-12-09 — six more stores, see the end of this file

Whether the same whole-array overwrite affects the other stores that `saveX()`
writes the same way. **It does**, for six of them, reproduced with two tabs
each: `benchmarkResults`, `checkins`, `sessionNotes`, `habitChecks`,
`myHabits`, `notebookNotes` and `showcasedPRs` (seven, of which the last three
need a different fix). `dailyStats` does not — nothing writes it. Full table
and the reasoning in "Every other store that writes itself whole".

A `storage` listener on the completions key that re-reads before writing, or
a read-modify-write on each log, would both plausibly fix it. Not proposed as
a decision — Chris has not ruled on this, and it has no tester finding number.

## T-107: a swap onto an exercise already in the block lost the heavier lift

Shipped in `burnclub-v138`, 2026-12-09.

A member playing a superset or AMRAP could swap one row for an exercise
**already in that block**. The two rows then shared one weight slot, and the
last number typed overwrote the first.

Confirmed through to the database by the tester, as Jordan Tester on his real
programme. QUADS/GLUTES block 1 is a 4-round superset of two weighted,
cue-less movements. It swapped row 2 to row 1's exercise, logged 45 and 30,
then agreed with the pre-fill for rounds 2–4 — the designed way to use the
screen — and finished. The server kept **five `lifts` rows for nine sets of
work**, four of them at 30. The 45 lb movement appeared nowhere: not in
`lifts`, not in the completion's `weights`, not in the personal-best history.
Kelly would open that session and see half of it at the lighter weight, with
nothing marking it incomplete.

### Why

Two rows of a block that share a name AND a cue share a slot:

| screen | built by | key |
|---|---|---|
| superset | `restLogSlotsFor()` | `blockIndex\|name\|Set n` |
| AMRAP | `weightSlotFor()` | `index\|name\|amrap-n` |

Neither carries the row's position. Measured on that block with the guard
switched off, both rows resolve to the identical
`1|Dual DB Top Loaded Squat|Set 1`. `topWeightsFrom()` then takes the heaviest
of what **survived**, which is why the genuinely heaviest lift is the one
thrown away rather than kept.

The cue is what normally keeps two copies of a lift apart — `Set 1 · left`
against `Set 1 · right` — and a swap cannot set a cue.

The AMRAP screen made it visible as well as silent: each box renders
`value="sessionWeights[e.name]"`, keyed on the bare name, so both boxes showed
one number and the first changed under the member on the next redraw.

**And the picker steered members into it.** `exerciseSubstitutes()` ranks the
library on shared muscle groups — which is exactly why two movements get
supersetted together in the first place — so the other row of the block ranked
high. Counted over the content loaded on a signed-in page: **199** superset and
AMRAP blocks, **98** with two or more weighted cue-less rows, and **77 (39%)**
where the picker offered the sibling by name, in both directions. A two-tap
mistake with no searching. That 77 was arrived at independently and matches the
tester's figure from a different denominator.

### The fix, and the one that was not taken

Chris's call, of two on the table: **stop the duplicate happening**, rather
than give every box its own slot.

`Player.swapWouldCollide(fromName, toName)` is asked about every row the picker
draws. A refused row is shown, dimmed, reading "Already in this block", and
carries **no `data-swap-to`** — the delegated handler matches on that
attribute, so leaving it off is the whole of what makes the row inert. Keep
those two together.

It is asked of the circuit the swap **would produce**, not the block on screen:
a swap applies to the whole workout, so picking a substitute on block 1 can
collide two rows of block 3 the member is not even looking at. No content in
the library has that shape today, so the test builds it.

Deliberately not refused: rows separated by a cue (Kelly's left/right pairs),
holds, drop segments, bodyweight movements (none of which are asked for a
weight), two straight-sets blocks of the same lift (one exercise per phase, so
never two boxes at once), and **the undo row** — going back to the coach's pick
removes a swap rather than adding one, and refusing it would trap a member.

The key format is untouched. It round-trips through `lifts.set_label`, segment
1 is read as the exercise name by both `topWeightsFrom()` and sync.js
`liftsToRows()`, and that format has already caused one row-duplication bug —
see the T-23 comment in sync.js, "6 rows to 12 to 16 to 19 to 20 over five
opens". So nothing stored changes and there is nothing to migrate.

### OPEN: what this deliberately leaves

If a coach ever programs two identical weighted cue-less rows into one block
from Admin, **the data loss is still there and nothing catches it**. No content
does today — all 170 circuits checked, zero collisions — and the picker was the
only route a member could reach. The second fix, row position in the weight
key, stays available and is the one to reach for if Admin ever grows a way to
hit this.

Also untouched: `noteWeight()` writes `sessionWeights[name]` on the bare
exercise name, last-write-wins. That is harmless now the slots cannot collide,
because `topWeightsFrom()` starts from it and then takes the heaviest of the
per-slot maps. It would need looking at again alongside any key change.

`tests/sync/a-swap-cannot-double-a-movement.test.js` — 22 checks,
mutation-checked six ways.

## T-108: the worker handed members error pages on top of a good cache

Shipped in `burnclub-v139`, 2026-12-09.

`fetch()` only **rejects** when the network itself fails. A 404, a 502 or a
503 **resolves**, with `ok` false — so the fetch handler's `.catch()`, which is
the entire offline fallback, never ran for any of them. The error response went
straight to the page.

Confirmed against the deployed `burnclub-v138` worker rather than reasoned
about: put a good copy of a file in the cache, point the request at a URL the
origin answers 404 for, and ask for it the way the page would. The page
received GitHub's 404 HTML. For `app.js` that is a member whose working,
installed app breaks because the server had a bad minute.

Not a freak case. Pages serves the shell from a CDN that does not update
everywhere at once — v136, v137 and v138 each took two to three polls to come
round — so a file briefly 404ing or 503ing mid-deploy is the expected
behaviour, not an outlier.

### The fix

A failed **response** now falls back to the cache exactly as a failed **fetch**
already did, and both paths share one helper so they cannot drift apart.

Only when there is something cached to fall back to: a genuine 404 for a file
nobody has must still arrive as a 404 rather than be dressed up as something
else. Dropping the `|| res` at the end would turn every uncached 404 into a
broken promise and a dead page.

Everything else is deliberately untouched — a 200 still beats the cache
(network-first is the strategy, because a member stuck on an old build is a bug
nobody can see), failed responses are still never written to the cache, the
navigation fallback to `index.html` still fires, and the `?v=<CACHE>` stamp that
makes the shell move as a unit is unchanged.

`tests/sync/a-bad-response-is-not-a-good-one.test.js` — 15 checks against the
real handler lifted out of `sw.js`, mutation-checked six ways.

**A note on the harness:** the browser pane will not register a service worker
on a local origin, so the local reproduction was a dead end. Proving it against
the live deployed worker turned out to be the better test anyway.

## Every popup gets an edge in dark

Chris, 2026-12-09: *"i think all pop ups in dark mode should get an outline by
default. they all disappear."*

He is describing, for popups, the fault the 2026-11-30 sweep fixed for cards.
A popup is `background: var(--bg)` on a scrim. Light is 4.12:1 and was always
fine. Dark is **1.01:1** — not a faint edge, no edge — and the contents float
loose on the page.

It had been fixed twice already, one popup at a time: `.rest-timer-card` and
`.exercise-video-card` each grew their own pair of rules, each with its own
copy of the reasoning. Every other popup was left to disappear. **The third
time is a list**, and the two bespoke pairs fold into it, so the next popup
inherits an edge instead of waiting to be noticed by eye.

| card | covers |
|---|---|
| `.cardio-log-card` | the shared base — swap picker, check-in, health profile, skip confirm and the rest of the family ride on it |
| `.overview-card` | the one bottom sheet; three sides, since it is flush to the screen edge with only its top corners rounded |
| `.rest-timer-card` | folded in from its bespoke pair |
| `.exercise-video-card` | folded in from its bespoke pair |
| `.tour-card` | **missed on the first pass and caught by the test** |

`.tour-card` is worth calling out: the test walks `index.html` rather than a
list written by hand, and it found a popup I had not. Nobody had looked at the
welcome tour in dark.

`--border-strong` is not enough on its own — at 0.18 in dark it measures
1.78:1, a hairline you have to look for. 0.38 white puts every popup at
**3.44:1**, past the 3:1 non-text threshold. Verified in the browser on all
eight card variants, and the cards do not move: `box-sizing: border-box` is
global, so the swap picker is still exactly 320px wide with the border on.

**Light is untouched**, the same promise the 11-30 pass made. Chris asked about
dark.

Deliberately excluded, so they read as decisions rather than oversights:
`.toast` is an inverted `--chip` pill, not a `--bg` card, so it never
disappeared; `.tour-spotlight` is a cut-out ring whose whole job is to have no
fill.

`tests/sync/every-popup-has-an-edge.test.js` — 21 checks, mutation-checked six
ways. It pins both dark paths (chosen in settings, and the phone's own
preference) for every popup: covering only one would leave the edge missing for
half the members in dark.

## T-106: every phone was seeded with invented history, and nothing took it off

Shipped in `burnclub-v140`, 2026-12-09.

The tester found seven `burnclub-*-chris-v` keys on Jordan's device and read
them as leftovers from somebody running a demo there. **They are not.** Measured
here on a cleared store: a plain open of the app — no `?demo=1`, nobody signed
in — wrote all seven. Completions, check-ins, benchmark results, daily stats,
showcased PRs, a fake wearable and the habit defaults. That is what the app
wrote to everybody who ever loaded it.

### Why

Each loader guards its seed with `if (!isDemoSession()) return []`, and

```js
isDemoSession() => typeof AUTH_MEMBER === "undefined" || !AUTH_MEMBER
```

means **"nobody is signed in"** — which is equally true on the sign-in screen,
during the boot before auth resolves, and after a session expires. So the guard
let the seed through for every real member on their way in.

And sign-out could never clear it: `discardLocalMemberData()` matches keys
ending in the *signed-in member's own id*, and a demo id is not that id. So the
data went on sitting there, and if `?demo=1` was ever opened on that phone it
was shown back.

The habit defaults had no demo guard at all — deliberately, per a comment
saying three unchecked habits are a sensible starting set rather than invented
history. True, but it still wrote a `chris-v` key to every device.

### The fix, in two halves

Either half alone leaves it half-done.

1. **`persistSeed()`** — a seed is only written when somebody actually asked
   for a demo (`?demo=1`). All seven writes go through it. Returns are
   unchanged, so nothing a visitor *sees* moves; only what gets left on their
   phone.
2. **`forgetDemoProfileData()`** — sweeps demo-profile keys when a **real**
   member enters, which is the moment the device stops being a demo phone.
   Skipped when a demo was asked for: then it *is* one, and wiping what
   somebody is about to show would be the rude reading of the same rule.

`isDemoSession()` itself is **deliberately not redefined.** It also decides
whether the nutrition card shows demo numbers and whether app settings are
fetched from the server, and giving it a new meaning would move those two as
well. What was wrong is narrower than what it means.

### Two things the mutation testing corrected

- **The scheduled-items clause was dead code.** I copied
  `k === SCHEDULED_ITEMS_STORAGE_PREFIX + id` from `discardLocalMemberData()`.
  The prefix ends in a dash, so `burnclub-scheduled-chris-v` ends in
  `-chris-v` and the suffix rule had already caught it. Dropped, and the test
  now says so rather than claiming — as it first did — that the key "needs
  naming separately". The identical clause in the sibling is left alone: that
  function guards real members' data and is not what is being changed.
- **Two guards had no test exercising them.** The suffix match and the `sb-`
  skip both survived mutation because no fixture reached them. Added: a key
  that *contains* a demo id without ending in one (a substring match would eat
  it), and a key that both starts `sb-` and ends in a demo id (the session
  wins). The second cannot happen with real Supabase key names — which is the
  point of proving the guard does something.

Verified in the browser: a plain open now writes **nothing at all**; a demo
asked for with `?demo=1` still writes, survives a profile switch and survives a
reload; and the sweep removes 14 demo keys while leaving the real member's
seven and the session untouched.

`tests/sync/demo-data-stays-in-the-demo.test.js` — 19 checks, mutation-checked
eight ways.

## Two tabs: the completions half, fixed

Shipped in `burnclub-v141`, 2026-12-09. The in-progress half is **not** fixed;
see the bottom of this section for why it needs a different answer.

`COMPLETIONS` is snapshotted from localStorage at page load and
`saveCompletions()` wrote the **whole array** back, so a save did not add a
row — it replaced the list with one tab's idea of the list.

`saveCompletions()` is now read-modify-write: re-read what is on disk, lay this
tab's rows over it by id, keep the rest. **The merged list is assigned back to
`COMPLETIONS`**, which is what stops the next save undoing the merge — without
that the fix would last exactly one write.

Driven with two real tabs on `localhost:8422`, same demo profile, both holding
the same 243-row snapshot:

| | before | after |
|---|---|---|
| tab A logs Core Crusher | on disk | on disk |
| tab B logs a different workout | **tab A's row gone** | both on disk, 245 |
| tab A saves again from its old list | — | both still there |

### Deletes

Merging is additive, so the one path that removes a completion —
`removeScheduledItem()` dropping the completion a scheduled cardio created —
would have had the row handed straight back off the disk. `saveCompletions()`
takes a `removedIds` argument and that caller names the id it just removed.
Tombstones were the other option and are what `SESSION_NOTE_DELETES` does; a
parameter is enough here because there is exactly one caller.

A row missing from memory **without** being named is kept, because that is the
other tab having added it. The merge cannot tell the two apart on its own, and
that is the whole reason the argument exists.

### Held deliberately

- A row with **no id** is kept rather than guessed at. A duplicate is a
  cosmetic problem; a dropped workout is not.
- An **unreadable or non-array** stored value falls back to this tab's list
  rather than throwing. A save that throws loses the workout just finished.
- `queueSync("completions")` still fires. The server copy is what rescues a
  signed-in member, and the merge must not cost that.

`tests/sync/two-tabs-keep-both-workouts.test.js` — 17 checks, mutation-checked
eight ways.

### The in-progress record: why NOT the same fix

The tester's round count is the same overwrite seen through
`burnclub-in-progress-*`, and it is **not** fixed by merging — see the next
section for what was done instead.

The obvious merge — keep the larger round count — is wrong, because
`bumpRounds(-1)` exists: a member can take a round **off**. A tab that merged
by maximum would silently undo the minus button on the next heartbeat, which
is a worse bug than the one being fixed. The same applies to weights, which
can be edited downward. A test pins this: nothing may merge rounds by maximum.

Investigated 2026-12-09, after this was written: six more stores lose data the
same way and daily stats does not — nothing writes it, so listing it here was
wrong. See "Every other store that writes itself whole" at the end of this
file. Still only completions is fixed.

## Two tabs: one tab owns the workout

Shipped in `burnclub-v141`, 2026-12-09. **Chris's call**, of the two candidates
above: refuse the second tab.

Two tabs on one workout both heartbeat to the same in-progress record, and the
stale one's beat reverts whatever the other just did — the tester watched a
third round logged in one tab go back to 2 on the other tab's next beat.

`TAB_ID` is generated per page load and **never stored**: a tab that is gone
must not still own anything. `persist()` stamps it into the record as
`ownerTab`. `resume()` refuses when another **live** tab holds it, and offers a
takeover.

### Liveness is the part that can go wrong

Nothing clears ownership when a tab is closed, so only staleness can. A record
is held only if `lastSeenAt` is within **three heartbeats** (45s). Erring long
on purpose: the cost of waiting is one dialog the member dismisses; the cost of
being too eager is two tabs writing again. Getting this backwards locks a
member out of their own workout with no way back, which is why it carries the
loudest test in the file.

A record written **before** this change has no `ownerTab` and resumes normally.

### Three things that each had to be right

- **The takeover skips the guard** rather than re-asking. The other tab still
  owns the record at that moment, so without it the answer to the dialog raises
  the dialog again, for ever.
- **The takeover re-reads the record**, so it carries on from where the other
  tab actually got to rather than from this tab's older copy. Verified: tab B
  took over at tab A's 2 rounds and went to 3.
- **Stopping the heartbeat is not enough.** Every tap on the stale screen also
  persists, so the losing tab sets `lostToAnotherTab` and `persist()` returns
  early. Proved by pushing tab A's in-memory rounds to **100** with a marker
  weight and persisting twice: the record stayed at 2 with no marker.

The losing tab learns through a `storage` event, which fires only in the *other*
tabs — precisely the one that needs telling. A **cleared** record is not a
takeover: the other tab finishing or discarding must not make this tab stand
down, because its own `finish()` still has work to do.

And the minus button still works in the owning tab: 3 → 2, persisted as 2.

`tests/sync/one-tab-owns-the-workout.test.js` — 19 checks, mutation-checked ten
ways.

### Two existing tests had to be repaired, and one was lying

`resume()` gained an `opts` argument, and both `finish-once` and
`recorded-time` located the method by its exact signature. Re-pinning them to
the new signature would hit the same wall next time, so they now anchor on the
newline and indent.

`recorded-time` needed two more corrections, and the second is the interesting
one. It read a **fixed 900-character slice** of the method, and the new guard
pushed the line it looks for past the end of that window — a method is not a
fixed length, so it now reads to the method's end. Then, dropping the closing
paren to survive a new argument also dropped the only thing distinguishing the
**method** from the four `Player.resume(circuit, rec)` **call sites**, and it
silently started matching a call instead. Both fixed, and the check was
re-verified to still fail when the behaviour it guards is removed — which is
the only way to know a repaired test is still a test.

## Every other store that writes itself whole

Checked 2026-12-09 at Chris's request, after the completions fix. **Reproduced
with two real tabs on the same profile, not reasoned about** — both tabs holding
one snapshot, tab A writes, then tab B writes from its stale copy.

**The four merging stores were then fixed — `burnclub-v142`, 2026-12-09, see
the section after this one. The three replace stores keep last-writer-wins —
Chris's decision, 2026-12-10, see "CLOSED" below.** Six stores lose data; one
does not.

| store | tab A's entry survived? | server rescues it? |
|---|---|---|
| `benchmarkResults` | no | usually — merging upsert |
| `checkins` | no | usually — merging upsert |
| `sessionNotes` | no | usually — merging upsert |
| `habitChecks` | no | usually — merging upsert |
| `myHabits` | no | **no — the loss reaches the server** |
| `notebookNotes` | no | **no — the loss reaches the server** |
| `showcasedPRs` | no | **no — the loss reaches the server** |
| `dailyStats` | n/a — nothing writes it | n/a |

### I was wrong about daily stats

It was in the list I gave Chris. `DAILY_STATS` is assigned once by
`loadDailyStats()` at boot and never mutated by a member action — there is no
`saveDailyStats()`. Two tabs cannot lose each other's daily stats because
neither tab writes any.

### The four merging stores take the completions fix

Each has a natural key already: `id` on a benchmark result, `date` on a
check-in, the entry id on a session note, and date-then-habit on a habit check.

Two helpful details found while checking:

- **Session notes already keep tombstones** (`SESSION_NOTE_DELETES`), so the
  merge has the delete information it needs without a new parameter.
- **Unchecking a habit stores an explicit `false`** rather than deleting the
  key (`HABIT_CHECKS[key][habitId] = !isHabitChecked(habit)`), so an unchecked
  habit is distinguishable from an absent one and a per-habit merge is safe.
  `habitChecks` is nested, so the merge has to go one level deeper than the
  others: merging whole dates would still lose a habit ticked in the other tab
  on the same day.

### The three replace stores MUST NOT take it

`myHabits`, `notebookNotes` and `showcasedPRs` are in `REPLACE_STORES`, and
none of them has any delete tracking. Measured, by applying the completions
merge to a real deletion: tab A's member deletes a habit, tab B still holds it,
and **the merge brings the deleted habit back.** Same error class as merging
round counts by maximum — the fix undoes a deliberate removal.

They are also the worse group, which is the opposite of what their name
suggests. `pushReplace()` upserts the pushed list and then removes the server
rows missing from it — named one by one, not a blanket delete — so the losing
tab's row is deleted server-side too. For the four merging stores the server
usually hands the row back on the next pull; for these three it does not.

Fixing them needs tombstones per store, or a deliberate decision that
last-writer-wins is the behaviour. Not a merge.

### CLOSED: last-writer-wins stands (Chris, 2026-12-10)

Asked, with the measurement above in front of him: tombstones per store, or
accept last-writer-wins. **He chose last-writer-wins.** No code change — this
is what the three already do.

So this is a decision, not an outstanding bug, and it should not be filed as
one again. What it means in practice, for whoever reads this next:

- Two tabs open, each adding a habit, a notebook note or a showcased PR: the
  tab that saves second wins and the other entry is gone, locally and on the
  server (`pushReplace()` removes the rows missing from the pushed list).
- It takes two tabs on one account to happen at all, and these three are
  low-traffic, set-and-forget lists rather than things a member adds to during
  a session.
- The alternative was a tombstone list per store. That is real new state to
  keep, push, settle and clear — and the session-note tombstones, which are
  the one existing instance, are exactly what produced the "a union cannot
  express cleared" bug a day earlier. Three more of them to protect three
  rarely-edited lists is a poor trade.

If this ever does need fixing, the shape is `SESSION_NOTE_DELETES` plus a
`settledIds` argument, and the trap is written up under "A union cannot express
'cleared'".

### Stale comment spotted in passing

`pushStore()` says "Pushing a replacing store DELETES everything the member has
in that table first". `pushReplace()` explicitly does not do that any more —
its own comment says "never 'everything for this member', which is the shape
that caused this". The guard the stale comment justifies (`!devicePulled(name)`
holds the push) is still right for a different reason: a device that has never
pulled would compute the stale set against a list it has never seen. Comment
only; no behaviour depends on it.

## The four merging stores, fixed

Shipped in `burnclub-v142`, 2026-12-09. `benchmarkResults`, `checkins`,
`sessionNotes`, `habitChecks`. The three replace stores are untouched and a
test pins that they were left alone — which is now a settled decision rather
than pending work (Chris, 2026-12-10).

Three shapes of merge, because the stores are three shapes:

| store | key | helper |
|---|---|---|
| `benchmarkResults` | `id` | `mergeWithStoredRows` (the completions one) |
| `checkins` | `date` | `mergeWithStoredRows` |
| `sessionNotes` | entry id, a map | `mergeWithStoredMap` |
| `habitChecks` | date then habit, nested | `mergeWithStoredChecks` |

Verified with two real tabs on one profile, both holding the same snapshot:
an entry written in each tab now survives in all four, where before tab A's
was gone every time.

### Two that needed no removal list

Nothing removes a benchmark result or a check-in locally — no `filter`, no
`splice`, no `delete` anywhere — so neither merge needs one. `removeHabit()`
only touches `MY_HABITS` and leaves the habit's checks behind, so habit checks
need none either.

### Habit checks go a level deeper

`HABIT_CHECKS` is `{ date: { habitId: boolean } }`. Merging whole **dates**
would still lose a habit ticked in the other tab **on the same day**, which is
the likeliest case of all — two tabs open on one morning. So the merge is
per-habit within a date, and the test uses exactly that case.

Per-habit "mine wins" is only safe because `toggleHabit()` stores an uncheck as
an explicit `false` rather than deleting the key, so an unchecked habit is
distinguishable from one the other tab never touched. **If that ever becomes a
delete, this merge starts resurrecting unchecked habits.**

### A union cannot express "cleared" — the bug I wrote first

The session-note tombstones (`SESSION_NOTE_DELETES`) are themselves written
whole, so they have the same problem. I merged them as a plain union, and six
checks in `session-note-removal.test.js` went red: **sync.js empties that list
once the server accepts the deletes**, and a union read the stale disk copy
straight back. That is the T-20 removal failing all over again, caused by the
fix for a different bug.

`saveSessionNoteDeletes(settledIds)` now takes what was settled, the same shape
as `saveCompletions(removedIds)`:

- `sync.js` passes the ids the server accepted.
- `setSessionNote()` passes the entry id when a note is **written again**,
  because a rewrite settles that note's tombstone.

My first attempt at the rewrite case was a prune inside `saveSessionNotes()` —
"a note that exists is not a deleted one" — which was too clever, relied on the
call order of two functions, and did not actually work. Naming the id at the
one call site that un-deletes is shorter and obvious.

If the other tab is the one that deleted a note and this tab rewrites it, the
rewrite wins. Two tabs doing opposite things to one note; somebody has to.

### The test had been silently dead

`session-note-removal.test.js` lifts the real `saveSessionNotes()` out of
app.js, which now depends on the new helpers. Without lifting them too, the
first `setSessionNote()` threw a `ReferenceError` inside an async function and
**jsc exited 0 having printed nothing at all** — `run.sh` caught it as "NO
CHECKS RAN (crashed?)", which is the only reason it was noticed.

`tests/sync/two-tabs-keep-the-other-four.test.js` — 22 checks, mutation-checked
eleven ways. One of those mutations survived the first time: asserting my own
key had survived an array-where-a-map-belongs proved nothing, because
`Object.keys([1,2,3])` leaks `"0"`, `"1"`, `"2"` in **alongside** it. The
absence of the indices is the test, not the presence of the key.

## T-109: the stand-down was only half a stand-down

Shipped in `burnclub-v143`, 2026-12-10. **A bug in the v141 fix two days
earlier, found by the tester, confirmed in code and reproduced here.**

v141 gave the in-progress workout a single owning tab, and guarded the tab that
lost it — but guarded only `persist()`. `lostToAnotherTab` appeared six times in
`app.js` and exactly one of them was a check. Three holes followed:

1. **`finish()` did not check.** It calls `clearInProgress()` and then
   `logCompletion()`, and did both for a tab that owned nothing: a workout the
   member never performed written to the server, and the live tab's session
   wiped. The tester got `local-1796929172567` onto a real member's account
   this way.
2. **`exit()` did not check.** It calls `clearInProgress()` whenever the
   session looks unstarted, so the X on a stale tab threw away the workout the
   other tab was in the middle of.
3. **The tab still looked completely live.** The listener called `stop()`,
   which only kills timers and overlays — it never leaves the player. Buttons
   responded, the rest clock ticked, and the only notice was a toast that
   faded. Everything recorded after that went nowhere.

Guarding the write path says nothing about the terminal paths. That is the
lesson, and it is why the fix is a method rather than three more `if`s.

### `Player.standDown()`

One place that hands the workout over: stops the heartbeat and the clock,
closes the panels, **leaves the player**, and raises the resume overlay —
"Taken over in another tab", with *OK* and *Open it here instead*. It writes
and clears nothing, because this tab owns none of it and the tab that does is
mid-workout.

Idempotent in its state but it always explains itself, because `finish()`
routes here too and a member tapping Finish on a tab that has already stood
down must not get silence.

*Open it here instead* is the same takeover as from the resume banner, record
and all — it re-reads the stored record rather than resuming this tab's stale
copy. Verified: handed back at 3 rounds, bumped to 4, persisting again, and the
other tab stood down in its turn.

### Measured, in two tabs

| | before (v141/v142) | after |
|---|---|---|
| Finish on the abandoned tab | bogus completion logged, live session wiped | nothing logged, record intact, explained again |
| X on the abandoned tab | live session binned | nothing touched |
| The abandoned tab itself | looks live, silently discards | left the player, dialog that stays |
| Finish on the OWNING tab | logs and clears | logs and clears — unchanged |

### The test passed while this was live

`one-tab-owns-the-workout.test.js` asked only whether the stale tab could
**write**. It could not. It could still **finish**. Nineteen checks, eight
mutations, and not one of them touched `finish()` or `exit()` — the file tested
the guard I had written instead of the behaviour I wanted. It now has seven
more checks, including that the guard sits **before** the clear and the log
rather than after them, and the mutation that restores the exact v141 state is
caught.

## T-111: only what this tab wrote

Shipped in `burnclub-v144`, 2026-12-10. **A hole in the v142 session-note
merge, one day old, found by the tester and confirmed live through to the
database.**

`mergeWithStoredMap()` laid the whole of `mine` over the disk — and **a tab
cannot tell a note it wrote from one it merely loaded at boot.** So a tab
opened before the member deleted a note still held that note, and its next
save, of some unrelated note, put the deleted one back. Onto the server, where
a coach can read something the member removed. T-20 again, through the fix for
a different bug.

`SESSION_NOTES_TOUCHED` is the keys `setSessionNote()` has written in this
page's lifetime — per page load, never persisted, because a persisted set would
mean a reloaded tab claiming to have written notes it only loaded. The merge
lays over only those. With no set passed, nothing is laid over: the disk wins,
and this tab's edits are what would be lost rather than somebody's deletion.

Writing a note again still restores it. The rule is "only what this tab wrote",
not "never anything that was deleted".

### The tombstone hid the bug, and my first test with it

My first version of this test proved nothing, and the mutation that restores
the exact bug passed it.

A second tab's save unions the tombstones off the disk, so **while tab A's
tombstone is still sitting there the deleted note is excluded anyway** and the
bug does not show. The window is *after the delete has synced*: sync.js then
clears that tombstone, by design, and nothing is left to say the note ever
went. That is the state the test now sets up, and it is where the tester caught
it.

Five of six mutations survived the first draft. Rewritten, five of six are
caught, and the sixth was dead code — the `gone` check in the `mine` loop never
fires, because a removed note is deleted out of the map by `setSessionNote()`.
Made to throw if it ever ran, it did not across 74 checks, so it is gone. The
`gone` filter on the *stored* keys is the load-bearing one: remove that and 15
checks fail.

### The same hole was in the other three merges I shipped in v142

Same mechanism, measured directly against the shipped helpers:

| | scenario | result |
|---|---|---|
| `habitChecks` | tab A ticks a habit, stale tab B ticks a different one the same day | **A's tick reverted to false** |
| `checkins` | tab A edits today's check-in, stale tab B saves | **A's edit reverted** |
| rows (`completions`, `benchmarkResults`) | tab A edits a row in place, stale tab B saves | **A's edit reverted** |

`habitChecks` was the reachable one — two tabs on one morning, which is the
case the v142 nesting was written for. **Fixed in `burnclub-v145`, see below.**

`checkins` and the row stores are **still open**. `checkins` needs a same-day
edit, which the app does support. The row stores need an in-place edit of an
existing row, which is rarer: they are appended with fresh ids. The touched
unit differs per store — a date for check-ins, a row id for the rest — and each
write site has to record its own touch.

## habitChecks: only the ticks this tab made

Shipped in `burnclub-v145`, 2026-12-10. The reachable one of the three holes
left by v142, and the same shape as T-111 one store along.

Laying the whole of `mine` over the disk reverted the other tab's tick: this
tab loaded `false` for a habit, the other tab ticked it true, and this tab's
next save — of a **different** habit on the same day — wrote its stale `false`
back. Two tabs on one morning, which is exactly the case the v142 nesting was
written for.

`HABIT_CHECKS_TOUCHED` holds the (day, habit) pairs this page has ticked. One
write site, `toggleHabit()`, so one place to record it.

### The touch key is JSON, not a delimiter

`JSON.stringify([dateStr, habitId])`, not `date + "|" + habitId`. A delimiter
in a composite key is how the weight-slot format became load-bearing, and a
habit id is app-defined today but need not stay that way. This key never
leaves memory so there is no round trip to get wrong — but there is no reason
to invent an ambiguity either.

### Verified in two real tabs, through `toggleHabit()`

Both habits unticked on disk. Tab B loaded holding both `false`, having ticked
nothing. Tab A ticked water → disk water `true`. Tab B then ticked steps:

| | before | after |
|---|---|---|
| water (tab A's tick) | `true` | **`true` — held**, was reverted to `false` before |
| steps (tab B's tick) | `false` | `true` |

And a deliberate untick from either tab still unticks: the rule is "only what
this tab did", not "the disk always wins".

### My test was testing its own helper

`toggleHabit()` cannot be lifted — it reaches `MY_HABITS`, `isHabitChecked()`,
`dateKey()` and a render — so the test stands in a `tickHabit()` helper that
mirrors it. Which means gutting the real `toggleHabit()` left **every check
passing**: the mutation that removes the touch recording survived.

Two source checks now tie the fake to the real thing: that `toggleHabit()`
records the touch, and that it does so **before** `saveHabitChecks()` rather
than after — recorded after, the save merges without it and the member's own
tick is dropped on its way to the disk. Both are caught now, and so are the
other eight mutations, including a touch key that drops the date (one day's
tick claiming another's) and one that drops the habit (claiming a whole day).

## T-110: a capped message fetch kept the wrong end

Shipped in `burnclub-v146`, 2026-12-11. The tester's find, and the worst one
of Run 21: not data loss but **permanent, silent invisibility**.

Both sides ran `.order("created_at", { ascending: true }).limit(N)`. Oldest
first, then cut at N — so what comes back is the **oldest N rows**. Under the
cap nobody notices. Over it the window never moves again:

| | before | after the cap is passed |
|---|---|---|
| member, `sync.js` | newest 500 across their threads | **every new message invisible** |
| coach, `admin/app.js` | 1000 rows, **no member filter** | **every member's new message invisible** |

The coach side is the one that would have hurt. No member filter means the
1000 rows were shared across the whole club, so the cap arrives far sooner —
and a member asking a question would simply never get an answer, with nothing
on Kelly's or Chris's screen to suggest anything was missing. Neighbouring
queries in that same file already used `ascending: false`.

### Newest-first alone is not the fix

Newest-first across all of a member's threads **at once** trades the fault for
a different one: one busy group chat fills the window and a quiet thread comes
back **empty**. So the member fetch is **per thread** — 200 each, queried in
parallel. A member has two to five threads (staff DM, programme group, any
coach groups), so that is a handful of small queries, not a fan-out.

The coach cannot work that way — hundreds of members — so there the bulk load
stays one capped query, now newest-first, and `openAdminThread()` fetches the
thread being read at full depth (400). The bulk load decides what the inbox
*lists*; the per-thread fetch decides what a coach actually *reads*, and only
the second one has to be complete.

Both reverse back to oldest-first after the query, so a thread still renders
top to bottom with no sort in the render.

### The dead branch, removed

`fetchMessages()` with a non-array meant "no filter" — one unscoped query for
every message the member could see. No caller in the app ever did it; only
`messaging.test.js` did, which is how it survived. It ordered its rows its own
way, which is how the next T-110 starts, so it is refused now and the test
names its threads like the app does.

## The harness could not see this bug class at all

`mock-supabase.js` accepted `.order()` and `.limit()` and **ignored both** —
`return this`. Every row came back in insertion order, uncapped. So a query
that keeps the wrong end of a table passed every test for months, and no test
anyone could have written would have caught it.

Both are real now: ordered **before** limited, which is the order the server
applies them in and the entire point — together they decide *which* rows you
get, not just how they are arranged. A row missing the column keeps its place
(`sort` is stable, so the comparator returns 0) rather than sorting to one end.

The whole suite still passed after the change, which says no test was leaning
on the old behaviour.

**A mock that ignores a clause cannot fail a query that uses it wrongly.** That
is the third mock bug in this file's history, after filters that overwrote
instead of accumulating (T-100) and a delete that ignored `.in()` (T-20). All
three were wrong in the permissive direction.

## Four checks had been dead, and run.sh said all passing

Found while fixing the above. A throw inside a test's `(async function(){...})()`
is an **unhandled promise rejection**: jsc prints nothing and exits 0. So the
file stops part way, prints the checks it reached, and `run.sh` counts them as
a clean pass. `run.sh`'s comment claims this case was closed on 2026-11-21 — it
closed the *synchronous* half. This half was still open, and four checks in
`messaging.test.js` had been dead since v142.

Fixed in two places, because one of them is a promise and the other is a rule:

- every async test file's IIFE now ends with a `.catch()` that prints two FAIL
  lines (20 files)
- `run.sh` **refuses** a file containing `(async function` with no `).catch(`,
  so a new test cannot quietly skip it

Both proven: a throw injected mid-file now reports `10 passed 2 failed`, and a
new async file without the catch is rejected by name.

### Not verified

The **coach side is unverified in a browser.** It needs Chris's or Kelly's
coach login, which I do not have and will not use. Syntax-checked, source-
checked by test, and the member side is driven on live — the admin change is
read-only in effect (same rows, different order, plus one extra scoped query),
but nobody has watched it run.

## T-114: a reload of the only tab is not a second tab

Shipped in `burnclub-v148`, 2026-12-14 (committed as v147, which never
deployed - T-115 below went out in the same release). **A regression from my
own v141 work**, found by the tester.

`TAB_ID` is new on every page load, by design — "a tab that is gone must not
still own anything". But that makes a reload of the *only* tab look exactly
like a second tab: the record carries the previous page's id and a beat from
seconds ago. The member was told their workout was open somewhere it was not,
and had to agree to **stop a tab that did not exist** to get back in. Tapping
Cancel put them on the home screen with the banner, which raised the identical
dialog again — a loop for as long as the 45-second window lasted.

The v141 note reasoned that erring long was safe because "the cost of waiting
is one dialog the member dismisses". That is true of a genuinely abandoned
tab. What it missed is that **a reload hits the same path every time**, and on
a phone the app does not choose when that happens — iOS reclaims a
backgrounded tab and reloads it on return, which lands mid-rest constantly.

### The heartbeat cannot answer this. So ask.

`probeOwnerAlive()` writes a ping; a page genuinely running the workout
answers with the nonce. A page replaced by this one cannot answer, because it
is gone. `storage` events fire in every **other** page of the origin and never
in the writer, which is exactly what makes this work — the same mechanism the
stand-down listener already uses.

Only a page with a live heartbeat, a loaded circuit, not already stood down,
and running *that* workout answers. If every page answered, the probe would
always say "alive" and this would be the old bug with extra steps.

A frozen background tab does not answer either, and taking over from one is
**right**: a frozen page writes nothing, and when it wakes its own stand-down
listener sees the record is no longer its and leaves quietly.

If the ping cannot be written at all, the probe reports **alive** — falling
back on the heartbeat rather than taking a workout over on no evidence.

### Verified in the browser, all three cases

| | before | after |
|---|---|---|
| reload of the only tab | "Open in another tab", then a loop | **resumes straight in, no dialog** |
| a genuine second tab | refused | refused, record still tab A's |
| "Take over here" from that tab | works | works, no repeat dialog |

The reload case was reproduced exactly: heartbeat 11s old and
`inProgressHeldByAnotherTab` returning true, while the probe returned false.

### Open, same family

T-115 was the same trigger one step further on, and went out in the same
release — see below.

## T-115: the rest card was holding the member's place, and nothing wrote it down

Shipped in `burnclub-v148`, 2026-12-14. Same trigger as T-114 — a reload
mid-workout — one step further on.

A superset's rest card is an **overlay, not a phase**, and dismissing it is
what advances. `showSupersetRest()` says so itself:

> the rest is no longer a phase, so the card standing open IS the member's
> position in the block

But `persist()` recorded the phase index, the clock, the ticks and every
weight — and not the card. So a reload during the rest came back to the round
the member had **just finished** and asked them to do it again. And the rest is
exactly when a phone gets put down, which is when iOS reclaims the tab.

In a superset there is nothing else to fall back on. Finishing a round is
recorded by the index advancing and by nothing else: no tick to restore, no
weight row to count. Every block of Jordan's BACK/BICEPS is a superset, and
the tester notes most of Kelly's content is too.

### What is restored, and what deliberately is not

| card | holds | on reload |
|---|---|---|
| superset | the member's position outright | **re-opened**, clock from the deadline |
| straight sets, last set | the weight logging and the Continue that advances | **re-opened** |
| station rest (timed circuit) | nothing — `advance()` already ran | left alone |

The station rest is the one I chose not to reconstruct. Its next station is
already current and rendered awaiting Start, so a reload there loses the
countdown and nothing else; rebuilding it would mean inferring the `leaving`
phase from `index - 1`, which is a guess in service of a cosmetic clock.

### Time away is time rested

The remaining seconds come from the stored **deadline**, not the stored
`remaining` — a stored remaining would hand back the whole rest however long
the member was gone. If the rest ran out while they were away, the resume
**advances**: the clock would have done exactly that, and re-opening a dead
card would make them dismiss a rest they had already taken.

A card with no clock never expires and is simply re-opened — the last unit of
work in a block has no rest behind it, and that card is both where the weight
is logged and the only way out.

### Verified in the browser

Started a four-round superset, finished set 1, reloaded mid-rest:

- came back to **"Up next: Set 2 of 4"** with the card open, not to set 1
- clock read **1:15** of the original 1:29 — the ~15s away had been counted
- with the deadline forced into the past, the resume advanced to **set 2** and
  left no card open

Nine mutations, all caught — including storing `remaining` instead of the
deadline, re-opening an expired card, and leaving the card tag set on dismiss
(which would have persist() keep writing a card that is not on the screen).

## T-112: a deleted workout came back from the server

Shipped in `burnclub-v149`, 2026-12-14.

`completions` was **upsert-only**. sync.js had exactly four `.delete()` calls
and every one was in `pushReplace` or `pushSessionNotes`, so there was no way
at all to remove a completion from the server. A member who ticked off a
scheduled cardio session and then deleted that session watched the workout
leave their log — and get handed straight back at the next sign-in, points and
minutes included, with no card left on the calendar to explain where they came
from. Deleting it again did the same thing again.

The **local** half was fixed in v142: `saveCompletions(removedIds)` names the
id so the merge cannot read it back off the disk. This was the other half. And
it is exactly why the v142 test did not catch it — it asserts against the local
disk copy, which was right, while the server row sat there untouched.

### The cascade that looks like it covers the weights does not fire

```sql
completion_id bigint references completions(id) on delete cascade
```

That is on `lifts`, and it never does anything: **sync.js never writes
`completion_id`.** Weights are written the moment a workout ends, before any
server id exists, so lifts are linked by `completion_client_id` and
`completion_id` is always null. Deleting the completion alone would leave its
weights behind for ever — which is the orphan the tester had to clear by hand
with their own SQL. `session_notes` has no foreign key to completions at all.

So all three go, **children first**: a half-done delete should leave the
workout standing rather than leave rows pointing at nothing.

### Guards, because this one deletes real workout history

- **Never an empty `.in()` list.** An `.in()` on nothing is a query whose
  meaning depends on the client, and this is the one place that must not be
  open to interpretation.
- **Every delete scoped to `member_id`**, belt and braces over RLS — the same
  rule the pulls follow, and for the same reason: the staff-read policy makes
  "may this account see this row" legitimately true for more rows than the
  member app ever means to touch.
- **A failed delete fails the push** and leaves the tombstone, so the deletion
  is retried. Settling it on a failure would lose the member's deletion
  silently and for good.
- Capped at 50 per push. A tombstone list long enough to need batching means
  something has gone wrong elsewhere, which is not a reason to send a URL the
  server refuses.

### The `queueSync` does double duty

`keepsLocalEdit()` is `stillDirty.has(name) && (hadPulled(name) ||
!REPLACE_STORES.has(name))`, and `completions` is not a replace store — so a
**dirty** completions store is one the pull skips entirely. Without the
`queueSync("completions")` in `removeScheduledItem`, the store is clean, the
next pull runs before the push, and the deleted workout reappears in the log
until the push finally lands. Easy line to delete by accident; now pinned by a
test that says why.

### Two things my own test got wrong first

**The stub did the work.** My `saveCompletionDeletes` stand-in modelled the
real one as a plain filter, so it settled the tombstones itself and the test
could not tell whether sync.js settled anything — removing the settling line
changed nothing. Rewritten to mirror `mergeStoredIdList` (a union with the disk
minus the ids named as settled), and then the mutation that matters bites:
calling `saveCompletionDeletes()` bare instead of naming `gone`.

**And that showed one line is spare.** With the stub faithful, removing
`COMPLETION_DELETES = COMPLETION_DELETES.filter(...)` still passes every check,
because naming `gone` is what actually settles them. Kept and labelled as
redundant — `pushSessionNotes` has the same pair, and one of the two behaving
differently would be worse than one being spare.

### Not verified against the real database

The server half is proven against the mock only. Confirming it live would mean
**deleting a real completion from Jordan's history**, which is what the tester
declined to do too. What was verified in a real browser is the local half and
the tombstone: scheduled a cardio session, ticked it off through
`confirmCompleteScheduled()`, deleted it, and watched the completion count go
221 → 222 → 221 with `cardio-1797303124928` written to
`burnclub-completion-deletes`.

## T-113: one slow table was a clean load

Shipped in `burnclub-v150`, 2026-12-14. The tester filed it as **Suspected** —
"every link is confirmed in the code; I could not make the underlying request
fail on demand, so the trigger is not reproduced."

**It fires.** Reproduced against the real `sync.js` by making `scheduled_items`
the one table that errors while every other query succeeds:

```
server calendar before:          3 items  ["s1","s2","s3"]
scheduled_items pull:            failed
report.scheduledItems:           undefined
hydrate reported ok:             true
device marked hydrated:          true
devicePulled('scheduledItems'):  true
member schedules one session ->  push returned true
server calendar after:           1 item   ["s9"]
```

Two of the member's scheduled sessions gone — and any workout they had **moved
to a different day**, which lives in the same table, so a programme snaps back
to its unmoved shape. On the server, so on every device. No error, no toast,
and the backup screen reporting everything healthy. The phone's only crime was
a slow query on gym wifi.

### Why it got that far

`schedErr` was read and never written into `report`. The health profile's
error was discarded outright — `const { data: hp } = await ...`.
`SYNC_STATE.lastError` is a scan of `report` for a value starting with
`"error"`, so it found none and the hydrated flag went down. `devicePulled()`
is `deviceHasHydrated() || pulledStores().has(name)`, and `markPulled` was
never called for `scheduledItems` or `preferences` — so the flag **alone**
satisfied `pushStore`'s guard, and `pushReplace` deletes every server row
missing from the list it is handed.

Each link is defensible on its own. The flag means "the copy is whole", the
guard trusts the flag, and the replace trusts the guard. What breaks it is a
failure that never becomes a value.

### Marked pulled on an ANSWER, not on an overwrite

`markPulled("scheduledItems")` goes on `!schedErr`, outside the dirty check. A
device holding an unsynced edit still **saw** the member's list; it just
declined to overwrite itself with it. Holding its push for that is how an edit
never leaves the phone — the same deadlock T-50's fix had to untangle, where
the dirty flag makes the pull skip the store and never-pulled makes the push
refuse it.

`preferences` is marked pulled too, but **only on a row that came back**. "The
server has no preferences row" is a real answer, and it is not this device
having seen the member's — acting on it would let a reinstall's defaults
overwrite `tour_seen` for every device, which is the 2026-10-02 bug that pull
exists to prevent.

That also answers the tester's second half: an equipment change on a phone that
never had a flawless sign-in was held for ever and then overwritten. Its
preferences pull now marks the store pulled in its own right, so its push goes
even when some other table failed.

## run.sh was counting the word, not the prefix

Found by this fix. `grep -c "FAIL"` counted any line containing FAIL anywhere —
and the clearest check messages say FAILURE or FAILED, because they describe
what used to go wrong. So a check that **passed** was counted as a failure, and
`one-slow-table-is-not-a-clean-load.test.js` read `17 passed 1 failed` while
printing no failure at all.

Now anchored on `^  FAIL  ` / `^  PASS  `. Verified it still catches a real one
by forcing a check false.

A green suite reading red is worse than it sounds: it is exactly how a real red
comes to be ignored. That is the third harness bug in two days, after the mock
ignoring `.order()`/`.limit()` and `run.sh` counting a part-run file as a pass.

## And I nearly lost the fix to a stray file

Worth recording because the symptom was confusing. A mutation script ended with
`cd tests/sync` … `cd ..`, so the `cp /tmp/s113.js sync.js` that was meant to
restore the fix wrote `tests/sync.js` instead — the repo's own `sync.js` stayed
on the pre-fix version, and the next `cp sync.js /tmp/s113.js` overwrote the
only good copy with it. Every mutation then reported ANCHOR MISS, which is what
gave it away. The fix was recoverable only because the stray file WAS the good
copy.

Mutation scripts should use absolute paths, not `cd`. `git status` showing
`sync.js` unmodified when it should be modified is the tell.

# Sync switched itself off and said nothing (T-116, v151)

`SYNC_STATE.running` is the only thing stopping a second drain from starting.
`drainSyncQueue()` set it on entry and cleared it in three places — none of
which a thrown exception passes through. So any throw left it set for the life
of the page, and everything downstream of that one flag went with it:

- `queueSync()` returns at its first line, so nothing new is ever pushed
- the 30-second retry is never armed
- the `online` event calls `drainSyncQueue()`, which bounces off the flag —
  so coming back into signal, the moment a member most expects their session
  to go up, does nothing
- `warnIfStale()` is reached **only** from the failure branch of the drain, so
  the 24-hour "your workouts haven't backed up" warning can never fire again

Sync switched itself off, and the one mechanism built to notice was downstream
of the switch. A page lives for days in a PWA; only a full reload cleared it.

## What it looked like

The tester filed it as a storage-full `setItem` escaping the function. Measured,
the shape is nastier than that: the push had **already landed**. The row was on
the server. What threw was `clearDirty()` — the bookkeeping that records that it
landed — and that is what wedged sync. The member could then log a whole
session, reconnect, and watch nothing upload and nothing complain:

```
landed-then-full  rows=1  running=true  threw=QuotaExceededError
later save        1 -> 1 rows          (nothing moves)
reconnect         1 -> 1 rows          (nothing moves)
stale warning     []                   (clock set 50 hours back)
```

## The fix is in two parts, and they are not alternatives

**The bookkeeping writes no longer throw.** `setItemOrRecord()` wraps the two
that the sync machinery depends on (`saveDirty`, `markUnsynced`). The member's
OWN data still writes unguarded on purpose — there is no honest way to pretend
a workout was saved — but which store is dirty and when the backup got stuck
must never take sync down with them. Not silent: the failure is recorded where
`syncDiagnosticsText()` reads it out, because a dirty set that failed to write
means this page is now the only thing that knows there is work waiting.

**And nothing that throws can leave sync off.** A `try/finally` around the whole
body, with `SYNC_STATE.running` set on entry, cleared in the finally, and
nowhere else. One owner. The storage write was only the route in; the guarantee
has to hold for the throw nobody has found yet — a rejected await, a DOM call
that fails, a client that rejects instead of resolving. Verified with a throw
injected somewhere else entirely.

The `catch` also puts the names back. They are taken out of the queue at the
top of the pass, so without it they are dropped until the next reload — still
dirty on disk, but with nothing in the page looking at them again. It
deliberately does **not** set `online = false` or count toward the five-failure
toast: the connection is not the problem, and saying otherwise sends the member
chasing their signal. The stale clock and the diagnostics text carry it, and
after a day `warnIfStale()` says so in the member's own words.

## A regression I nearly shipped with the fix

Moving the reset into the `finally` broke the success branch's re-entry. That
branch calls `drainSyncQueue()` again for anything queued while it ran — and
with the reset in the finally, the re-entry now happens *before* it, so it
either bounces off the outer pass's own flag (nothing queued mid-drain ever
goes up, and the success path arms no timer) or, worse, the outer finally pulls
the flag down from under the inner pass and a third drain can run alongside it.

Caught by reading, not by a test. Fixed by flagging the re-entry (`again`) and
making the call after the finally, so it always runs with the flag down.

The test for it had to be reworked twice. First version sampled the flag right
after the outer pass resolved — that measured the microtask scheduler, not the
code, and passed for the wrong reason. Second version queued the second store
*before* the drain read its names, so it simply landed in the same pass and
proved nothing. What works is the invariant, order-independent: wrap
`pushStore` and assert nothing is ever pushed while the flag says no drain is
running, with the second store queued from inside the push loop.

## Mutation testing

Twelve mutations, all caught. Four of them only after the test was strengthened:

- **markUnsynced throwing again** survived until a check that five failed
  pushes *on a full disk* still warn. The drain's own catch hides it otherwise:
  sync keeps working and the member simply never hears that it isn't.
- **the catch not re-queueing** survived because the failure and hold branches
  put their own names back before reaching anything that throws. Only a throw on
  the **success** path proves it.
- **the re-entry moved back inside the try** — see above.
- **markUnsynced dropped from the catch** survived until a check that a throw
  with no clock already running starts one. Without it the 24-hour warning has
  nothing to measure from, so a phone that throws from the outset stays quiet
  for ever — the same silence as T-116, reached from the other end.

Two more mutations turned out to be **equivalent mutants** — no-ops that could
not change behaviour, so surviving meant nothing. Worth naming, because
"survived" read as a gap in the tests both times: hoisting the `names` capture
above the epoch await (the assignment inside still overwrites it), and setting
`running = true` at the top of the catch (the finally runs after the catch).

## Still only harness-verified

The full-disk path is proven in the harness and, for the guarded write and the
`finally`, in a real browser against Chrome's own `QuotaExceededError`. What is
NOT verified is a signed-in member on a genuinely full phone, because producing
that on Chris's live account means deliberately filling his storage.

# "Never" is a claim about the whole table (T-117, v151)

The member roster's "last active" column derived one date per member by
selecting **every completion row the gym has ever recorded** — no order, no
limit — and keeping the newest per member on the client.

Slow is the least of it. PostgREST applies its own max-rows cap and returns the
truncated page with **no error**, so once the table passes that cap the column
starts reading "Never" for members who trained this morning. Exactly the shape
of T-110, which kept the oldest 1000 messages for the same reason, and exactly
as quiet.

"Never" is the word a coach acts on. It means *this person has not started* —
the one thing worth seeing from across the room during a trial. Being wrong
about it is the entire harm, which is why bounding the query is only half a fix.

## Both halves

**Newest-first and bounded.** `.order("performed_on", { ascending: false })
.limit(ACTIVITY_SCAN_ROWS)`. Ordering matters as much as the cap: newest-first
means the first row seen for a member is their latest, so a full window can only
ever cost us the people who have been quiet **longest** — never the ones who
trained today. Ordered the other way, a cap hides exactly the people the column
exists to find.

**And the column stops overclaiming.** The scan records the oldest date it
actually reached, but only when the page came back full — a short page means we
read the whole table and "Never" is the truth. A member with no row inside a
truncated window now reads `Nothing since Nov 1`, with the date in the text so
the claim can be checked, instead of a word that means something stronger than
anything we know.

`member_habits` got the same treatment. One row per habit per member, so it is
small — but it is the same unbounded shape, and a truncated page there silently
drops habits off the roster. Bounded, and it says so if it ever fills.

The caps are deliberately generous (20k / 5k). They exist so that a quiet
failure becomes a loud one, not to ration rows.

# Member text in a coach's page (T-118, v151)

`<strong>${a.memberName}</strong> completed ${a.workoutTitle}` straight into
`innerHTML`. Inert today — the feed is an empty seed — but the seed's own
comment says completions are the next slice of admin to move onto the backend,
and both of those fields are member-authored. The page holding this is the one
with a **staff** session in it, so the direction of travel is member → coach.

The tester filed two sites. There were **five**, in four places: both activity
feed rows, the community list's poster and post body, and the top-circuits
title. The community pair is the same shape from the same era and the same
plan to go live.

I swept the rest of `admin/app.js` rather than trusting the filed list — 416
interpolations inside HTML, almost all literal class names, numbers and seed
content. Everything already wired to live data was correctly escaped: the
inbox, message bubbles, coach notes, auth events, the member table. `rpeLabel()`
interpolates raw, and is fine for a different reason worth writing down —
`rpe int check (rpe between 1 and 10)` means the database refuses anything else.

Because the arrays are empty, none of this is observable by running the app.
That is the argument for checking the source: the escape has to already be
there on the day someone wires these up, not be noticed afterwards.

## Verification limits on both

14 mutations, all caught — including mutating each activity-feed row separately,
so neither is covered only by the other. The behaviour side of T-117 is driven
through the real `loadRealMembers()` and `lastActiveLabel()` lifted out of
admin, against a seeded table larger than the scan.

What is **not** verified: anything past the admin login. The page boots clean
and the functions behave correctly when called directly, but the roster itself
needs Chris's or Kelly's coach credentials, which I do not have and will not
use. The habit cap is source-checked rather than behaviour-checked, because
without the limit the mock still returns every row.

# Check-ins: only what this tab wrote (v151)

The last of the four stores from the two-tabs sweep to still have it. Same
shape as session notes and habit checks, and the same one-line cause: **a tab
cannot tell a row it WROTE from one it merely LOADED at boot**, and
`mergeWithStoredRows` laid the whole in-memory list over the disk either way.

Measured:

```
disk at boot      [{"date":"2026-12-15","mental":3,"note":"rough day"}]
after tab A edit  [{"date":"2026-12-15","mental":5,"note":"actually fine"}]
after tab B logs  [{"date":"2026-12-15","mental":3,"note":"rough day"}, {today}]
```

Tab B had the page open since the morning and never opened yesterday's entry.
Logging TODAY reverted a correction tab A had made to YESTERDAY — and then
`queueSync("checkins")` carried the revert to every other device. The member
sees their own edit undo itself with no action that could explain it.

`mergeWithStoredRows` now takes an optional `touchedIds`, and `CHECKINS_TOUCHED`
is a per-page-load Set that `saveCheckin()` adds the date to **before** saving.
Three things worth keeping straight about it:

- **Optional on purpose.** `completions` and `benchmarkResults` pass nothing and
  keep whole-list-wins, so this is per-store rather than a change to every row
  store at once.
- **An empty set still gates.** A save that recorded no touch lays nothing over
  the disk; only an *absent* argument means "no gating". That distinction is the
  contract the next store to take this rule will depend on, so it is checked
  directly against the merge rather than only through today's one caller.
- **Scoped to the conflict case.** A row that exists only in `mine` is still
  appended, touched or not. Deciding that an untouched row missing from disk
  must have been deleted elsewhere is the "a union cannot express cleared"
  problem, and guessing it here would drop real work.

The rule is "only what this tab did", not "the disk always wins": a tab that
genuinely opens a day and lowers a score still rewrites it. Checked in both
directions, in the harness and in two real browser tabs.

## The existing checks had to be rewritten, again

The old check-in block set `CHECKINS` by hand and called `saveCheckins()` — a
path no member can reach, and since the touched rule landed, one that tests the
wrong answer. Rewritten to drive the **real `saveCheckin()`**, which is the only
thing that writes a check-in. Lifting it needed a better `liftFunction()`: its
parameters are destructured, so the first `{` after the name is the parameter
object and brace-matching from there returns a fragment.

This is the second time this file has gone vacuous under a touched rule. The
guard is the same as last time and it is a source check, because a mirror of
`saveCheckin()` written in the test would pass with the real one gutted: that
`saveCheckin()` records the touch, and records it BEFORE saving.

Added one more pin that was missing for all three stores: the touched sets start
empty on every page load and are never read from or written to storage. A set
that survived a reload would let a tab claim it wrote a day it opened yesterday
— the bug again with extra steps. The test supplies its own sets, so it cannot
see where the shipped ones come from; hence the source.

## A mutant that does not parse reads as "survived"

Two mutations came back SURVIVED that had simply broken the file: `&&` written
through a bash heredoc arrived as `\&\&`. A mutant that will not parse runs no
checks, prints no FAIL, and a harness counting only FAIL lines calls that a
gap in the tests. Same family as the three run.sh bugs: **the failure mode of a
checking tool is to report success.**

Mutations now go through a file rather than bash quoting, and the runner
refuses a mutant that does not parse or that produces zero passing checks.

## completions has the same hole — measured, NOT fixed

Found while mutation-testing this: gating `completions` with an always-empty
touched set breaks nothing in the whole suite, which means nothing pins its
current behaviour either way. Checked directly:

```
after the slider  rpe=9
after tab B logs  rpe=5
```

The trigger is much narrower than check-ins. The only edit to an existing
completion is the RPE slider on the finish screen, and that screen is only
reachable immediately after finishing — so a second tab has to be opened in the
window between finishing the workout and dragging the slider. Real, and it
syncs, but it needs a particular sequence rather than just two tabs left open.

Left for Chris to call, since the ask was check-ins. `benchmarkResults` has not
been measured.

# Completions: only what this tab wrote (v151)

The same rule as check-ins, one store along, with a narrower way in. Found while
mutation-testing the check-in fix: gating `completions` with an always-empty
touched set broke **nothing in the whole suite**, which meant nothing pinned its
behaviour in either direction. Checked directly:

```
after the slider  rpe=9
after tab B logs  rpe=5
```

Tab A drags the RPE slider from the default 5 to a 9. Tab B — opened after the
workout was logged, so it holds the row at 5 and has never touched it — logs a
cardio session, and puts the 5 back. Then it syncs.

Narrower than check-ins because the only edit to an existing completion is that
slider, and the finish screen it lives on is reachable only straight after
finishing. So it needs a second tab opened in the window between finishing a
workout and dragging the slider. It is fixed anyway, for two reasons: narrow is
not the same as cannot happen, and the next edit path added to a completion
widens it with no warning at all.

## What records a touch, and what deliberately does not

Three writers record: `logCompletion()`, `logCardioActivity()`, and the RPE
slider. The slider records even though the entry it edits was almost always
made in the same page load — belt and braces, but it also keeps
`currentCompletionEntry` **the object that is in COMPLETIONS**. An untouched row
is replaced in the merged list by the copy parsed off disk, so a slider holding
the old object would be writing to something no longer in the list. Checked in
the browser: `stillInList: true`.

`removeScheduledItem()` records nothing, on purpose. It calls
`saveCompletions([id])` while holding every other row it has had since boot, and
granting this tab authority over all of them because it deleted one is the bug,
not the fix. There is a check that a delete does not quietly revert the rows
around it, and a source pin that the delete path records no touch.

## The existing checks could not see any of this

`two-tabs-keep-both-workouts.test.js` passed unchanged after the gating landed,
because every case in it has memory and disk **agreeing** about the rows they
share — it was built to prove rows do not go missing, which is a different
question from whose version of a row wins. All the new cases turn on the two
sides disagreeing.

One behaviour quietly improved on the way past. With a duplicate id on disk, the
merge used to write this tab's copy twice; it now keeps both stored rows. The
existing check only asserts the count, so it passed either way.

## Mutation testing

13 mutations. All caught except the `taken.add` line, which is the same
proven-redundant line labelled during the check-in work — the second pass also
checks `out` by id.

Two were caught only by running the **whole suite** rather than the one file:
making the gate unconditional for every caller is invisible from the completions
test and fails in the check-in one, which is the file that pins the contract.
Mutation testing shared code against a single file understates what the suite
knows.

`benchmarkResults` is now the last row store passing no touched set. Not
measured — its only writer appends, so there may be nothing to find.

# benchmarkResults: measured, and the fix is a no-op (v152)

The fourth and last row store. **It does not have the bug.** Both writers
(`saveBenchmarkLog`, `saveBenchmarkScore`) push a new row with a fresh id, and
nothing anywhere mutates an existing result — no assignment to a result's
fields, no splice, no delete. So a row held in memory is always byte-identical
to its copy on disk, laying one over the other changes nothing, and there is no
revert to reproduce.

Said plainly because the alternative is writing it up as a fix, which it is not.

The touched rule is applied anyway, for the reason the completions work gave:
the trap is that the **first** edit path somebody adds opens the hole silently,
in a store that by then looks exactly like the three that were fixed.

Since no behavioural test can tell the gating on from off here, what holds the
claim up instead is a check that **nothing edits a benchmark result**. If an
edit path appears, that check fails and whoever added it is sent to this note.
Proven: injecting a `bumpBenchmark()` that writes to a result turns it red.

Both writers are pinned as recording their touch before saving. That costs
nothing today — a new row is appended whether touched or not — and everything
on the day a result becomes editable, which is exactly when nobody is reading
this file.

## Adjacent, NOT fixed: benchmark ids can collide

`id: br-${Date.now()}` in both writers. `saveBenchmarkScore` hides its save
button only AFTER the synchronous push, and `saveBenchmarkLog` closes its modal
the same way — so two taps inside one event-loop turn both run and produce two
rows with the same id, which the member can see and cannot remove. Same shape
as T-77 on completions, and the same narrow window.

Left alone: it was not in the ask, and the id is the sync `client_id`, so it is
Chris's call rather than a tidy-up to slip in.

# Tester run 22 — what came back, and what I did with it (v153)

Four areas of the five fixes shipped on 12-15 were checked and **hold**: T-116
(forced throws from four places, sync came back every time), check-ins and
completions (verified live, device and server, including the deliberate
rewrite in both directions). Two of the six findings are mine to answer and are
fixed below. Two are not fixed and are waiting on Chris.

## T-119 · "+ Log Activity" put a mouse click in the date field — FIXED

```js
on("cardio-log-btn", "click", openCardioLogModal);
```

`addEventListener` calls its handler with the Event. `openCardioLogModal`'s
first parameter is `dateStr`. So the member's click arrived as the date,
`cardioLogDate = dateStr || null` let it through because every object is
truthy, and `date: date || dateKey(new Date())` let it through again. A
PointerEvent was written into the row's date.

**Worse than a wrong date.** The row syncs to `completions.performed_on`,
Postgres refuses it, the push fails — so the member sees a raw database error
**every time they open the app**, the activity shows a blank date, and nothing
logged this way can be deleted from the app at all (T-121). One tap and the
account is stuck like that for good.

Fixed in three places, because the value crossed three: the wiring is wrapped
(`() => openCardioLogModal()`), and both the modal door and the writer check
the *type* rather than truthiness. The writer matters most — it is the line
that creates the row the member cannot get rid of.

**The check that matters is not the reproduction.** `a-click-is-not-a-date.test.js`
sweeps every handler wired to a bare named function and fails if any of them
declares a parameter. That is the whole class, not this instance: 47 handlers,
and before the fix exactly one took an argument. Mutations confirmed it catches
the same mistake on a different button and with a different function.

A note on method: my first attempt at a mutation here wired a handler to
`renderCardioActivityPicker`, which takes no parameters — so it was correct
code, and "survived" meant nothing. **An invalid mutant reads exactly like a
surviving one.** Fifth time in this project that a checking tool has reported
the opposite of the truth.

## T-118 round 2 · the escapes I called finished — FIXED

The tester read the two templates I had already "fixed" and found the fields I
had left raw inside them. I had escaped the member-*authored* text and stopped.
Still raw: the member id inside a quoted attribute, and `a.time` — which is the
field that stops being a hardcoded seed string the day the feed goes live.

My earlier claim in this session — "audited all 416 interpolations, everything
wired to live data was already escaped" — **was wrong.** Worth recording as a
claim, not just a miss: a sweep that only looks at the fields you already
suspect will always come back clean.

Reading outwards from that note rather than from the report found one the
tester did not: `renderHealthProfileReadout()` is built as a string and handed
straight to `innerHTML`, with every field interpolated raw — including
"Injuries/Limitations", which is member-typed free text. Not reachable today
(`loadHealthProfiles()` reads admin's own localStorage and nothing writes it
from the server), and reachable the day health profiles sync. Same trap as the
activity feed: inert only because its source is still a seed.

Also made uniform: `data-member-id` was escaped in 3 of 9 places. They are
database UUIDs so nothing could get through, but a defence that depends on the
shape of the data is not a defence, and a uniform rule is what makes the check
durable. Six mutations, all caught, including one that removes `"` from `esc()`
itself.

## T-117 round 2 · the fix was still in the file, and unreachable — FIXED

The truncation test compared the rows returned against **our own** limit of
20,000. PostgREST applies its own max-rows ceiling and returns a short page with
no error. So if that ceiling is lower — 1,000 is a common default — the page is
short, the code concludes it read the whole table, and "Never" comes back for
members who trained this week. **The thing T-117 was built to prevent had been
reintroduced underneath its own fix.**

Now the server is asked how many rows exist (`{ count: "exact" }`) and
truncation is `read < total`, which is correct whatever the ceiling is. Chris
no longer needs to know the setting for the code to be right, though it is
still worth knowing.

Second half: a *failed* completions query gave every member "Never" — a
confident claim produced by knowing nothing. It now reads "Unknown", and the
flag clears on the next successful load so one failure does not stick.

**The mock was lying.** `Q.prototype.select` ignored its arguments, so
`{ count: "exact" }` was silently dropped and the new code fell straight back to
the old path — the tests would have passed without ever running it. The mock
now honours `count`, and has a `MOCK_MAX_ROWS` knob standing in for a ceiling
the caller never asked for and cannot see. Its own header comment has warned
about exactly this since T-117: *a mock that ignores a clause cannot fail a
test.*

The real answer is a per-member aggregate instead of scanning rows at all.

## T-120 · a second tab resurrects a deleted completion — FIXED (v154)

Confirmed live by the tester (26 → 27 rows) and the mechanism verified here.
Tab A deletes a completion; the row goes from disk and from the server. Tab B,
open since before the delete, still holds it in memory and its own
`COMPLETION_DELETES` — loaded at page open — does not know about it. On tab B's
next save the row is absent from disk but present in memory, so the merge keeps
it, and the sync push puts it back on the server.

The merge rule that keeps it is a recorded decision in this file. **The
re-upload is not** — that part is just a consequence nobody chose.

The fix falls straight out of the touched-set work: a row in memory but absent
from disk should survive only if **this tab wrote it**. That is the exact mirror
of the rule already in place for rows present in both.

Precondition checked before proposing it: only two writers add a completion
(`logCompletion`, `logCardioActivity`) and **both record a touch immediately**,
the RPE slider records, and the delete path deliberately does not. So dropping
an untouched absent row cannot lose a row this tab made.

Fixed as described, and the fix is one line in the second pass of
`mergeWithStoredRows`: a row absent from disk and untouched is another tab's
delete, so skip it.

**It nearly shipped with something much worse than the bug.** `stored` defaults
to an empty array when the disk copy is missing or is not an array — so with
the gating applied, *every* row in memory looked deleted and a save would have
thrown the whole list away. The existing checks caught it, not me: two of them
failed the moment the rule went in. The merge now tracks whether the disk copy
was actually READ, as against defaulted to empty, and only draws the "another
tab deleted this" conclusion when it was. You can only conclude a row was
removed if you can see what the other tab left.

Four existing checks also failed, all of them building a tab by hand that
pushed a row **without** recording a touch — which no real writer does. That
models something no member can reach, and before T-120 the difference did not
show, so they read as fair tests of a tab. **Third time a test in this file has
been wrong in that exact way** (habit checks, then check-ins, now benchmark
results). Driving through the real writer is not a style preference here; by
hand, the test and the app drift apart silently.

Mutations: 7, all caught after one round. Two first came back "survived" — one
was an equivalent mutant (`JSON.parse(null)` returns `null`, so the explicit
null check changes no behaviour) and one was **a real gap**: dropping the
`hasId` guard would have gated rows with no id, throwing them away on every
save. My own comment asserted that case was handled and nothing tested it.

Verified in two real browser tabs: tab A deletes, tab B logs a cardio session,
the row does **not** come back, the row nobody deleted survives, tab B's own
row lands, and a deliberate re-add still goes through.

## T-121 · activities cannot be deleted — NOT FIXED

Nothing logged from "+ Log Activity" can be removed by the member. This is what
made T-119 permanent rather than annoying. A missing feature, not a bug, so
it is Chris's call — but it is also the reason the next bad row, from any
cause, will be just as permanent.

## benchmarkResults, for the record

My double-tap suspicion was **wrong**, and the tester dismissed it with
evidence: three taps in one turn produced one row per writer.
`saveBenchmarkLog` nulls `benchmarkLogId` before a second call can do anything,
and same-millisecond ids collapse in the save merge anyway. But
`saveBenchmarkScore` has **no logical guard** — it is protected only by its
button being 0×0 and unhittable by then. Worth knowing the next time that
markup changes.

## Found while verifying T-119: "Walk — 5 undefined" (v153)

A cardio type carries `unitLabel` — "Distance (mi)", "Flights Climbed" — and
has **never** carried a bare `unit`. Two lines in `logCardioActivity` read
`meta.unit` anyway, so every activity logged with a distance was titled
`Walk — 5 undefined` and stored `distanceUnit: undefined`. The title is pushed
to the server, so that string is what a member and a coach both read back.

Live, member-visible, and nothing to do with T-119 — found because the browser
check printed the whole row instead of only the field being fixed.

**The unit tests could not have caught it.** My own stub gave each type a
`unit` field, so the test exercised a shape the real settings never had. A stub
that invents a field cannot fail on its absence — the same failure as the mock
dropping `select()`'s options, one layer up. The stub is now shaped like
`data.js`, including a type whose label has no parenthetical.

The unit now comes from the parenthetical, which is the convention the admin
field's own placeholder teaches (`e.g. Distance (m)`). A label without one
yields **no** unit rather than a wrong one: "Stair Stepper — 12".

The clean fix is a real `unit` on the type, set in Admin → Settings. That needs
a schema change and a migration for existing rows, so it is Chris's call — and
existing rows already on the server still carry "undefined" in their titles.

## Phone scripts 3 and 4 on a real iPhone (2026-12-16)

First run of the phone scripts in real iOS Safari, on the Xcode simulator
(iPhone 17e, iOS 27.3), against `localhost:8420` as the `jordan-p` demo
profile. No sign-in, so nothing here touched a real account.

Getting in without a password: `?demo=1` reveals the DEMO block at the foot
of the login screen, and "Preview as Fit & Functional member" enters as
`jordan-p`. That is the whole route — worth remembering, because the
simulator gives no way to run JavaScript in the page.

**Script 4 — the keyboard over the check-in note. PASSES.** With the real
iOS keyboard up, the note box, "Save Check-In" and "Not now" are all fully
visible; the modal scrolls itself clear and the member never has to hunt for
Save. Safari's form accessory bar (the ^ v ✓ strip) sits below all three.

The first reading of this was WRONG and nearly got written up as a bug. A
screenshot taken a few seconds after focus showed Save behind the accessory
bar — that was the layout mid-animation, before iOS had finished scrolling
the field into view. **The simulator's screenshots lag several seconds behind
the device, so an early frame is not evidence.** Allowing ~15s to settle gave
the opposite, correct answer. Same family as the harness bugs that lied about
results: the instrument reported a state that was never real.

Also checked, because the page looked zoomed afterwards: `.field textarea`
is `--text-md`, **16px exactly**, which is the threshold at or above which
iOS does not auto-zoom on focus. The zoom came from my own repeated synthetic
taps landing as a double-tap, not from the app. Not a bug — but the 16px is
load-bearing, so don't let inputs drift to 15px.

**Script 3 — backgrounding during a rest. PASSES.** Started Week 2 Chest and
Tris, finished set 1, and left the rest card open at 0:35. Pressed HOME, stayed
away two minutes, came back:

- The rest had correctly expired. Set 1 stayed **logged**; set 2 was active.
  The round was not handed back — which is what T-115 is for.
- Reloading the page and re-entering the profile still offered "Resume
  workout?" and landed on exactly that position, so the in-progress record
  was genuinely on disk, not just alive in a warm tab.

Caveat on what this proves: `persist()` also runs on a heartbeat while the
page is visible, so a successful restore does not isolate the
`visibilitychange` → hidden handler at `app.js:10061` from the heartbeat. What
it does establish is the thing the script was for — **a real iPhone survives
being backgrounded mid-rest with the workout and the finished set intact.**

Still to do on a phone: scripts 1 and 2 (T-119, T-120) and script 5 (first
open after a deploy, home-screen install). 1 and 2 need Chris signed in.

## Measured: how long the phone keeps serving the old build (v155, 2026-12-16)

Measured for real, on the simulator against the live site, by deploying a
`sw.js` CACHE bump with no code change and watching the phone. The phone was
first brought onto v154 and confirmed there, so this is the lag a member with
the app already installed actually sees — not a first install.

Read off "Having trouble?", which reports `App version` from
`askWorkerVersion()` — a message to the **controlling** worker, so it names
the build the member is really running, not the one on the server.

| Stage | Time | Reports |
|---|---|---|
| Baseline, before the push | — | `burnclub-v154` |
| Pushed `b332a46` | 10:56:35 | — |
| `sw.js` live on the GitHub Pages CDN | 10:57:25 (**+42s**) | — |
| Page left open, ~1.5 min after it went live | 10:58 | `burnclub-v154` |
| After **one** reload | 10:59 | `burnclub-v155` |

**The lag is one navigation, and that is the whole of it.** `sw.js` calls
`skipWaiting()` on install and `clients.claim()` on activate, so the moment
the browser re-fetches the script the new worker takes over and
`controllerchange` re-asks the version. There is no waiting-worker stall and
no second reload needed — the "close every tab" folklore does not apply here.

What *is* real: **a page left open never updates by itself.** Nothing calls
`registration.update()` ([index.html:1561](index.html)), so an open tab holds
the old build until the member navigates. For a PWA kept on the home screen
and resumed rather than reopened, that can be a long time, and "Having
trouble?" will faithfully name the older build while the server has a newer
one. That is a reporting quirk to recognise, not a bug: the member really is
running what it says.

CDN propagation was 42s here, consistent with the ~24-36s seen before.

If this ever needs to be tighter, the fix is one line — a
`registration.update()` on `visibilitychange` → visible — but it is not
needed for anything currently known, and it would add a network request on
every foreground. Chris's call.

## FOUND ON A REAL ACCOUNT: a completed scheduled cardio un-completes itself (2026-12-16)

Found running phone script 1 on the live site signed in as Jordan Tester —
**not** reproducible on demo data, and not caught by any tester run so far.
This is the tenth bug that only appeared once a real account was used.

**What happens.** Schedule a cardio session on the calendar, tap it, Mark
Complete. It says "✓ Logged" and the card turns green with "30 min logged".
Reload the page. The card is back to **"Cardio · Tap to complete"** — but the
completion itself is still there and still counting.

**Verified, in this order, so the conclusion does not rest on one reading:**

1. 11:19 — marked Stairs complete, card read "Cardio · 30 min logged" with a ✓.
2. 11:21 — the tab was reloaded.
3. 11:26, 11:27 and 11:29 — three screenshots, minutes apart, all read
   "Cardio · Tap to complete" with no ✓. Not a stale frame.
4. Progress → Workout Mix reads **Cardio: 2**. Exactly two cardio things were
   created today (the 2.5 mi Walk, and this Stairs completion), so **the
   completion record survived**. The day streak also moved 0 → 2.

So the completion lives; the scheduled item's link to it does not.
`renderScheduledItems()` decides the label with `const done = !!item.completedId`
([app.js:11250](app.js:11250)), and that field came back empty after the reload.

**Why it is worse than a cosmetic slip.** `confirmCompleteScheduled()` refuses
to run twice only via `if (!item || item.completedId) return;`
([app.js:11303](app.js:11303)). With `completedId` gone that guard passes, so a
second tap calls `logCardioActivity()` again and writes a **second completion**
for the same session — double-counted cardio, inflated streak and challenge
points. The card is actively inviting the member to do it. I did not tap it a
second time, deliberately, so the account still holds only one.

**Mechanism — hypothesis, NOT verified.** `saveScheduledItems()` ends in
`queueSync("scheduledItems")` ([app.js:11197](app.js:11197)), so the store is
synced. The item was created 11:18 and completed 11:19, and the reload was
11:21. Either the `completedId` update never reached the server before the
reload and the server's older copy won the pull, or the pull merge takes the
server row wholesale and drops a field the local copy had. Worth checking
against T-120's lesson: the `mergeWithStoredRows` touched-set rule was built
for completions, benchmarkResults and check-ins — **scheduledItems is not one
of the three**, and may never have been given the equivalent protection.

Next step is to read the scheduledItems sync path, not to guess further.

### MECHANISM CONFIRMED — it is a field-name mismatch, not a race

The sync layer and the app never agreed on the field name, and nothing ever
caught it because each side is internally consistent.

The app writes ([app.js:11314](app.js:11314)):

    item.completedId = entry.id;
    item.completedMinutes = minutes;

The push serializes ([sync.js:1716](sync.js:1716)):

    payload: { activity: i.activity || null, completed: i.completed || false, ... }

`item.completed` is **never set anywhere in app.js** — the only match in the
whole file is a CSS comment. So `i.completed || false` serializes **false, every
time**, and `completedId`/`completedMinutes` are never sent to the server at
all. `scheduledItemsFromRows()` then reads back only `completed`, which the
renderer does not even look at — it checks `completedId`.

`scheduledItems` is in `REPLACE_STORES` ([sync.js:807](sync.js:807)), so a pull
overwrites the local list wholesale rather than merging. The moment the store
is no longer dirty, the server's copy — which never carried the link — wins.

**So this is deterministic, not a race: for every member, every time, a
completed scheduled cardio reverts to "Tap to complete" on the next pull,
while its completion record stays and keeps counting.** My 2-minute window
was not the cause; any sync would do it.

Shape of the fix: carry `completedId` and `completedMinutes` through the
payload in `scheduledItemsToRows()` and restore them in
`scheduledItemsFromRows()`. The vestigial `completed` boolean should go at the
same time rather than be left as a third name for the same idea. Needs a
mutation run against the whole suite, since it touches a shared sync path.

**Why no tester run caught it:** it needs a real signed-in account (demo
profiles never pull from the server), a scheduled cardio, a completion, AND a
reload — and the damage is invisible until that reload. It is the tenth bug
that only showed up once a real account was in use.

### Fixed, with a test that fails without the fix

`scheduledItemsToRows` / `scheduledItemsFromRows` now carry `completedId` and
`completedMinutes` through the payload, and the vestigial `completed` boolean
is gone — nothing read it, and it was only ever written as `false`.
`!= null` rather than a truthy test, because `completedMinutes` is legitimately
`0` when a member logs a session without entering minutes; a truthy test loses
that case and un-completes the session exactly as before.

`tests/sync/a-finished-session-stays-finished.test.js` — 12 checks. **8 of them
fail on the old code**, which is the part worth stating: the test was run
against a deliberately reverted `sync.js` before being trusted, rather than
being declared to cover the bug. It also pins the three things that could
regress with it: 0 minutes, a moved workout's `day` in the same table, and a
session the member never completed not acquiring a completion. Full suite:
all passing.

**What the fix cannot do.** Every `scheduled_items` row already on the server
was written without the link, so any session a member completed before this
deploy still shows "Tap to complete". No workout data is lost — completions are
a separate store and all of them survive — but the links are not recoverable
from the row itself; they would have to be re-derived by matching member, date
and cardio type. Only Jordan Tester has one, and the cleanup SQL deletes it, so
this is being left alone rather than migrated.

### exercise-videos-to-film.csv regenerated (2026-12-16)

The file had 236 rows and predated the video agent's Phase 2 recovery, so it
was overstating the work left by more than double. Regenerated straight from
`data.js` — the exercises whose `videoUrl` is empty — keeping the columns Kelly
films from, with the technique text that is already in the library.

**102 rows.** Cross-checked both directions against the video agent's own
`reports/final_gap_report.csv`: 102 there too, nothing in `data.js` missing
from the report, nothing in the report missing from `data.js`. Library total
688, so 586 exercises have a video. All 102 carry technique text.

### v156 verified on the live site, real account (2026-12-16, 2:07–2:13 PM)

The fix re-tested where it was found: live site, Jordan Tester signed in, the
same Stairs session that lost its link under v155.

1. Reloaded first and checked the version before trusting anything the screen
   said — an open page never self-updates, so the tab was still running v155.
   Backup & Sync then read `App version: burnclub-v156`.
2. Completed the session at **17 minutes** rather than 30, so the surviving
   record could not be confused with the one v155 wrote.
3. Card went green: "Stairs — Cardio · 17 min logged ✓".
4. Checked the push reached the server BEFORE reloading: **"Waiting to upload:
   nothing"** at 2:11:07. The first reading was stale — it still said 2:07:57,
   from before the write — so the panel was closed and reopened to force a
   fresh snapshot. Worth knowing: that panel does not live-update.
5. Reload 1 (2:11) → still "17 min logged ✓". Waited 45s (2:12) → still logged.
   **Reload 2 (2:13) → still logged.** Two independent pulls.

Under v155 this same sequence destroyed the link on the first reload.

**Observation, probably an environment artifact, recorded so it is not
rediscovered.** The diagnostics read `Online: no` throughout, seconds after
the page loaded over the network. That line is `syncDiagnosticsText()`
([sync.js:869](sync.js:869)), which tests `navigator.onLine === false`
strictly — so the value really was `false`, not undefined. The iOS Simulator's
Safari reports this unreliably and it did say `yes` at 11:16 this morning, so
this is most likely the simulator, not the app. **Do not treat it as a member
bug without seeing it on a real iPhone.**

Two things it did establish, which are worth keeping:

- **A push is attempted regardless.** `navigator.onLine === false` only
  suppresses failure *counting* and the warning toast
  ([sync.js:1016](sync.js:1016)) — deliberately, so a gym basement does not
  nag. The write above reached the server while the flag said offline.
- **So "Failed attempts: 0" is not evidence of health in that state** — it is
  suppressed by the same flag. The honest line on that screen is **"Waiting to
  upload"**, which holds the store name until a push actually succeeds. Use
  that one, not the failure count, when checking whether something landed.

Also noted, unresolved and minor: `app.js:12607` prints the same thing with a
truthy test (`navigator.onLine ? "yes" : "no"`) rather than the strict one. The
two would disagree if the value were ever `undefined`. Not worth a deploy on
its own; fold it into the next change that touches that screen.

## FOUND: the exercise video goes blank from set 2 onward, every block (2026-12-16)

Found within two minutes of starting a real workout on the live site as Jordan
Tester — Chest/Triceps, block 1, a superset. This is the #1 pre-tester
priority area and it is the instructional content itself going missing.

**What the member sees.** Set 1: the demo video plays, full width. Tap "Set
done — rest 30s", then Skip Rest. Set 2: **a flat blue panel, no video** — with
the pause icon showing, so the player believes it is playing. It never comes
back for the rest of that block. Pausing and resuming does not recover it.

**Mechanism — confirmed by prediction, not inferred.** `showDemoVideo()` only
sets the source when the exercise changes ([app.js:6194](app.js:6194)):

    if (video.dataset.url !== url) {
      video.dataset.url = url;
      video.src = url;
      video.load();
    }

The rest card hides the panel with `style.display = "none"`
(app.js:9707, 9915, 10013). Coming back to the same exercise,
`dataset.url === url`, so `src` is never re-set and `load()` never runs — and
iOS has already dropped what the element was rendering. `tryPlayDemo()` then
calls `play()` on an element with nothing to show, which is why the control
flips to the pause icon over an empty panel.

That predicts the video SHOULD come back if the exercise changes, since then
the guard does not apply. Tested on the device, both directions:

- Blank on Band Pull Aparts, set 2 → tapped the other move, **Scap Push Up
  played at once**.
- Tapped back to Band Pull Aparts → **it played again**.

So the guard is the cause, and the workaround is to tap another move and back —
which no member will ever discover.

**Scope, not yet established.** Seen on a superset, which uses the same
persistent `player-video` panel as timed circuits, straight sets, rep ladders
and EMOM ([app.js:8513](app.js:8513) calls `setPlayerVideo`). The same
hide/show happens around every rest, so this most likely affects every block
kind — but only the superset case has actually been observed. Do not write it
up as "all block kinds" without checking the others.

Also seen, smaller and probably the same family: the thumbnails in the move
list render as black rectangles once the workout is running. They are
`<video preload="metadata">` ([app.js:8479](app.js:8479)) and showed real
frames on the pre-start screen.

**Why no tester run caught it:** every finding so far has been about state,
counts and text. Nothing in the harness looks at whether a video is actually
showing pixels, and a blank panel reports no error — the DOM is intact, the
element is "playing", and the console stays quiet.

## FOUND: the finish screen's note box zooms the whole app, and it stays zoomed

Found finishing the live Chest/Triceps run as Jordan Tester (2026-12-16).

Tap "Anything worth noting?" on the end-of-workout screen and iOS zooms the
page in. That is the documented iOS behaviour for an input under 16px — and
`.session-note-input` is `font-size: var(--text-sm)`
([style.css:5227](style.css:5227)), which is **13px** ([style.css:216](style.css:216)).

**What makes it more than a nit: it does not zoom back out.** Dismissing the
keyboard does not. Navigating to another tab does not — Profile came up with
"Email" clipped to "ail" and the member's address cut off mid-domain.
**A full page reload does not either.** The member is left zoomed, with both
screen edges cut off, until they think to pinch out by hand.

The contrast is clean, and both were observed in the same run:

- `.weight-log-input`, the rest-card weight box — `--text-md` (16px) — typed
  into it, **no zoom**.
- `.session-note-input` — `--text-sm` (13px) — **zoomed**.

**The fix is the font-size, not the viewport.** `index.html:5` is
`width=device-width, initial-scale=1.0, viewport-fit=cover` with no
`maximum-scale`/`user-scalable=no`, which is correct and should stay —
suppressing pinch-zoom to dodge this would break zoom for anyone who needs it.
Raise the input to 16px instead.

**This is not a one-off.** Four other input rules use `--text-sm` and have the
same exposure. Only the first was observed zooming; the rest are read off the
CSS and need checking one by one before any claim is made about them:

    .superset-weight-input        style.css:2537
    .habit-custom-row input       style.css:3916
    .checkin-note-field textarea  style.css:4084
    .thread-input                 style.css:4421
    .session-note-input           style.css:5227   <- observed

Note `.checkin-note-field textarea` on that list. Phone script 4 drove that
exact field earlier today and was reported as passing — but it was checking
whether "Save Check-In" stayed clear of the keyboard, **not** whether the page
zoomed. That pass does not rule this out; re-run it looking for zoom.

This is what the "`--text-md: 16px` is load-bearing" note in memory was
guarding against. The guard is on `.field input, .field select, .field
textarea` ([style.css:693](style.css:693)) — every input that is styled by its
own class instead of `.field` sits outside it.

### The full workout run itself — what passed (2026-12-16, 2:15–2:40 PM)

Chest/Triceps, all 5 blocks, live site, real signed-in account. First time the
player has been driven end to end signed in on a phone.

Passed, and worth keeping as the baseline:

- All 5 blocks completed in order; block intros, "Start superset", per-set
  advance and the "finishes this block" label on the last set all correct.
- **Weights.** Typed 35 and 20 in the rest card; both carried forward
  pre-filled to every later set as confirmations, and showed as "Last set
  35 lb" on the move. A weight typed with the timer running **survived the
  rest expiring** — the card closed itself and kept the value.
- Only weight-tracked moves get a box: the bodyweight Incline Bench Push Up
  correctly had none, the Supinated Tricep Kickback did.
- Rest timers, Skip Rest, and natural expiry all behaved. EMOM ran the full
  12:00 unattended with no drift (checked at 3 and 5 minutes against the
  wall clock) and rotated the three exercises correctly, cycling back to
  Burpee at minute 4.
- "Skip" on the EMOM warns it skips **the whole block**, not one minute —
  good, that is the destructive reading and it asks first.
- Finish screen: 21:24 total time (2:15→2:36, correct), session note, RPE
  slider 5→8.
- **It saved.** "Waiting to upload: nothing" at 2:39:26, then a reload showed
  CHEST/TRICEPS as "✓ DONE", "2/6 Done This Week", "25% Program Complete",
  and Workout Mix 3→5 (Workouts 1→2, Cardio 2→3).

Smaller things seen, not written up as findings:

- The sticky "Set done" button overlaps the second move on first render in a
  3-move superset. The page scrolls and nothing is permanently hidden, but the
  member's first view of a 3-move block hides the middle one.
- Unit wording is inconsistent: the rest card says "lb", the EMOM weight box
  says "lbs".
- The EMOM intro's rotation list showed the branded "no video" placeholder for
  Burpee, but Burpee's video played fine once the minute started. The list
  thumbnails and the player disagree about what exists.
- In-workout move thumbnails render as black rectangles while the workout is
  running; they show real frames on the block intro screens. Same `<video
  preload="metadata">` family as the blank-panel bug above.

## FIXED: the demo video now survives the rest card

The blank-panel bug above, fixed 2026-12-16 at sw v157.

**The mechanism was not what I first wrote.** I said the rest card's
`display:none` left the guard believing the video was loaded. The `display:none`
is incidental. The real path:

`renderPhase`'s **reset** calls `setPlayerVideo(null)` on *every* phase render
([app.js:9701](app.js:9701)) — the reset deliberately hides everything rather
than trusting each block kind to clean up after itself. That reaches
`showDemoVideo(..., null)`, whose no-url branch does
`video.removeAttribute("src")` **but leaves `video.dataset.url` set**. The
phase handler then calls `setPlayerVideo(exerciseName)`, the guard compares the
stale `dataset.url` to the same URL, finds them equal, and skips re-setting the
src it just stripped.

Set 1 works only because `dataset.url` is unset on the very first render.

The fix is one line in the no-url branch — `delete video.dataset.url;` — which
is the same thing the `onerror` handler six lines below already does. The
memo of what is loaded has to die with the thing it describes.

### A DOM test, and why it lives somewhere new

`tests/sync/` runs in jsc with no DOM, so it could not hold this. New:
`tests/player/`, run with `./tests/player/run.sh`.

The test pulls `showDemoVideo` **out of app.js by name** and evals it against a
small DOM stub, rather than keeping a copy of the function. A copied function
would keep passing after the real one changed, which is the failure mode that
makes a test worse than no test.

Checked against the old code first: **5 passed, 2 failed**, and the two that
failed were exactly "set 2 restores the video" and "set 3 still has the video".
On the fix: **7 passed, 0 failed**.

One passing check is worth reading on its own — "set 2 marks the frame
playable" passed *before* the fix too. The frame kept `has-video` and kept
showing the ❚❚ pause icon over a panel with no src. That is why this looked
like a video that was playing and simply would not render, and it is why 22
tester runs never called it out.

### v157 verified on the live site, real account (2026-12-16, 9:51-9:54 PM)

Device confirmed on `burnclub-v157` in diagnostics **before** testing — the
service worker can serve the previous build after a reload, so the version
check is not optional.

Ran block 1 of Chest/Triceps (Band Pull Aparts / Scap Push Up, 3 sets, 30s
rest) and watched the video across both rest transitions:

- Set 1 — playing
- Set 2 — **playing**, a visibly different frame
- Set 3 — **playing**, a third distinct frame

On v156 that same sequence gave a flat blue panel from set 2 onward, with the
❚❚ icon still showing. Exited with ✕ before the finish screen, so no completion
was created — the app saved it as "WORKOUT IN PROGRESS — resume for 2h 0m",
which is correct.

### Cleaning up the test account, and the order that matters

Signing out is part of the cleanup, not an afterthought. `signOut()` calls
`forgetThisDeviceOnSignOut()` ([supabase-client.js:597](supabase-client.js:597)),
and the device confirmed it: "Signed out. Your training data was removed from
this device."

That order is forced by [sync.js:576](sync.js:576). A local completion the
server does not have is kept **and re-queued to push** — right for a push that
failed, wrong for a row deleted on purpose. Delete server-side while a device
still holds the data and the next pull puts it back. So: **clear the device
first, delete second.**

Worth remembering for any future support request that involves removing a
member's data. It is not enough to delete the rows.

## FIXED: the 16px field floor, and the message composer that was never styled

2026-12-16, sw v158. Chris asked to fix the guard rather than patch each rule.

### Every field was under 16px, not four

Checking the four unverified inputs turned up **six**, measured as computed
values on the live site rather than read off the CSS:

| field | was | note |
|---|---|---|
| `.session-note-input` | 13px | the one already seen zooming |
| `.checkin-note-field textarea` | 13px | **inside a `.field`** |
| `.superset-weight-input` | 13px | rest card, EMOM and AMRAP |
| `.habit-custom-row input` | 13px | |
| `#thread-input` | 13.33px | UA default — see below |
| `#swap-picker-search` | 13px | **was never on the list** |

Two lessons, both about how they stayed hidden:

**The old guard did not hold.** `.field input, .field select, .field textarea`
(style.css ~693) set `--text-md`, and the check-in textarea really is inside
`<label class="field checkin-note-field">` — and still rendered 13px.
`.field textarea` and `.checkin-note-field textarea` have **identical
specificity**, so source order decided, and the 13px rule sits 3,000 lines
later. Every component rule written after line 693 silently beat it.

**`#swap-picker-search` was missed by grepping.** The search was for selectors
containing "input"; that class does not say "input". Grepping selector names
does not find these. Measuring computed values does. Worth remembering: the
list was built by reading CSS, and reading CSS is what made it wrong.

### The floor

One rule at the end of `style.css`:

    input:not([type="checkbox"])…:not([type="image"]),
    textarea,
    select { font-size: max(16px, var(--field-font-size, 16px)) !important; }

- A **floor**, not a size — `max()` can only raise, so nothing can be pushed
  under 16px by accident. A field needing more sets `--field-font-size`
  on itself (verified: 22px is honoured).
- `!important`, which is otherwise absent from this file for `font-size`.
  That is the point — the previous guard lost to ordinary cascade.
- Buttons, checkboxes, radios, ranges, colours and file inputs excluded:
  none focuses a text caret, and several are deliberately button-sized.
  Confirmed untouched — the 13px text buttons are still 13px.

Of 38 text fields, 30 were already 16px and **none was above it**, so the
floor shrinks nothing. Verified on the real local build (not injected CSS):
style.css parses to 1043 rules, **zero fields under 16px**.

### The composer was never styled at all

`index.html:1039` was `<input type="text" id="thread-input">` with **no
class**. The rule is `.thread-input` — a class selector — so it had never
matched anything. The element was rendering as a raw browser input:
`flex-grow: 0`, `border-radius: 0`, `padding: 1px 2px`, UA-default font.

**The dead rule contains `flex: 1`. That missing line is Chris's "the text box
in messages is only half the screen."** It was never a design gap. Adding the
class gives `flex-grow: 1`, a 999px pill and 12×16 padding, and the floor
takes it to 16px. The Apple-Messages styling is still open and sits on top.

Not visually confirmed: guest entry is hidden on this build and I cannot sign
in, so the composer is verified by computed values only. Worth one look on the
device next time someone is signed in.

### One knock-on, caught by measuring

`.amrap-row-line2 .superset-weight-input` was 94px, sized in 2026-08 for the
"add weight" placeholder at 13px. At 16px that placeholder needs 81px against
82px of inner width — **1px of headroom**, which is none, and iOS renders text
wider than desktop. Widened to 110px (17px headroom); the row still fits on a
375px phone. The box is transparent at rest, so the extra width costs nothing.

## Profile buttons go white, and Appearance comes inline (2026-12-16, v159)

Chris: "the blue is not working for me, make the button white" and "make the
Appearance card just be a toggle switch for light/dark mode".

### Not a revert, even though white was here before

Worth knowing before anyone "restores" the blue: these rows were white with a
2px blue border on the morning of 2026-08-12, went solid blue that afternoon
("all of the cards had blue backgrounds with white text"), and are white again
now. This is **not** that August white. The bordered version is what made nine
of them in a column read as nine outlined slabs; these use the app's ordinary
card surface (`--card-white`, 1px `--border-strong`) so the list reads as a
list, with the chevron muted to `--text-muted` so the label is what the eye
lands on.

**Log Out stays uniform.** Chris tried a red border and then red text in August
and rejected both ("take the red away"), so the `danger` class on `#logout-btn`
is left deliberately unstyled rather than looking like an oversight — the CSS
now says so. It is still the one row that does something another tap cannot
undo, and that is in BACKLOG.md as its own item rather than being quietly
designed around.

### Appearance is three choices, not a toggle — Chris's call

The request was a light/dark toggle, but Appearance has **three** states:
`system` ("Match my phone", the default), `light`, `dark`. The app really does
follow the phone — 41 `data-theme="dark"` rules plus full token overrides in
`palette.css` for both the media query and the attribute. A two-state toggle
would have had to drop "Match my phone" and pin everyone currently on it.

Asked rather than guessed; Chris chose an inline three-way control. So the
overlay is gone entirely (its close button and both handlers with it) and the
control sits in `.settings-list` itself, which was the actual point of the
request — not opening a screen to change one setting.

It reuses `.pill-filter`, already on this same screen for the equipment picker,
rather than inventing a segmented control. `role="radio"` with roving
`tabindex` so a screen reader says "one of three" instead of reading three
unrelated buttons.

### A comment that had been above the wrong function

The comment "Reuses the notification toggle row so 'off' looks the same
everywhere in Profile… whether it deletes their history" sat above
`renderAppearanceSettings`. It describes `renderCheckinSettings` — which does
reuse `.notif-row`, does have an on/off state, and is the one where "off"
raises a question about history. It drifted when Appearance was inserted
between them in September. Moved to the function it actually describes.

### Verified

Measured on the real local build, both themes, after clicking the control:

| | dark | light |
|---|---|---|
| inactive pills | 6.72 | 4.55 |
| active pill | 4.83 | 4.83 |
| row label | 11.37 | 13.39 |
| row chevron | 5.52 | 5.40 |
| note | 5.52 | 5.40 |

All above the 4.5:1 AA bar. Clicking a pill re-renders, applies the theme
immediately and updates the explanatory line.

One failure, **pre-existing and not caused by this**: `.settings-badge`
("Incomplete") is 3.09:1 — white on `--danger`, 11px. It carries its own
background, so its contrast never depended on the row colour. Logged in
BACKLOG.md rather than fixed here.

## Notebook refresh: rules out, seventeen text styles down to four (v160)

Chris: "I wanted the horizontal lines in there, but I think I want them gone.
Too busy. Keep the red vertical, and the page color, but the lines gone." And:
"we need a better way to organize these pages to make it more simple to look
at and know exactly what's going on."

### The lines were load-bearing, which is why the type was a mess

Removing them is what made the type fixable. Every line had to land on a 25px
band, so `.notebook-content *` carried `line-height: 25px !important` and rows
were pinned to `height: 25px`. Spacing could not be used to group anything —
so hierarchy had to come from size, weight, colour and caps instead. That is
how four pages ended up with **seventeen distinct text styles**.

**Chris counted "4 weights"; there are only two in the entire app** (400 and
700). What he was reading was the number of styles, not weights. Worth saying
because the fix follows from the real diagnosis: not "use fewer weights" but
"stop making every line announce itself differently".

Two of the seventeen (`.nb-sub`, `.nb-sect`) differed by nothing but
letter-spacing — 0.05em vs 0.08em.

### Four roles

    TITLE   20px / 700 / heading face / --paper-head   once per page
    LABEL   11px / 400 / CAPS / --paper-label          section headings ONLY
    BODY    13px / 400                                 --paper-pen if the member
                                                       wrote it, --paper-head if
                                                       the app is reporting it
    META    11px / 400 / --paper-label                 units, dates, counts, empty

Emphasis is now weight at the **same** size, never a size jump — the size
jumps were the main source of jitter. CAPS became the single signal for "this
is a section heading", so inline labels and the log dates dropped it. The PR
badge keeps caps: two-letter abbreviation, not a phrase. Spacing does the
grouping: 22px above a heading, 5px below it, so a heading visibly belongs to
what follows.

### Three bugs found doing it, all the same cascade trap

1. **I wrote one.** The margin reset went in as `.notebook-content p, …`,
   which is (0,1,1) and silently beat every `.nb-*` margin at (0,1,0). The
   whole page flattened to zero spacing and looked almost right, which is the
   dangerous kind of wrong. Now `:where(.notebook-content) :where(p, div,
   button)` — zero specificity, so a reset that needs to beat nothing is given
   nothing to beat it with.

2. **The PR badge has never been readable.** `.nb-lift span` (0,1,1) also
   matched the `.nb-pill` nested inside it, overriding `.nb-pill`'s own colour
   (0,1,0). The badge rendered --paper-pen on dark green: **1.37:1**. Scoped
   to `.nb-lift > span`; now 5.62 light / 6.06 dark. Pre-existing, not caused
   by this refresh.

3. And the `.field input` font guard this morning was the same shape.

**Three in one day.** The pattern is always a general rule written with one
more element or class than the specific rule it is supposed to lose to. Worth
a sweep rather than waiting to trip over the fourth — logged in BACKLOG.md.

### The dark-mode PR badge needed a new colour, not just a selector fix

Once `.nb-pill` could set its own colour, dark mode still failed: on
`#2E8A5C`, `--paper` text gives 3.59 and white gives 4.28 — a mid-green with
no passing text colour. Darkening it fixed the text but dropped the badge to
2.4 against the dark page. Brightened to `#3FB77C` instead, where the existing
`color: var(--paper)` gives **6.06** and the badge reads **6.06** against the
paper. No new token: the original intent (badge text = paper colour) was right
and only the fill was wrong.

### Verified

Every notebook role measured in both themes: **lowest 5.5 light, 5.73 dark**,
nothing under the 4.5 bar. `--paper-rule` is deleted — it had no remaining
users once the lines went.

Checked with markup matching the renderers' output, since real notebook data
needs a signed-in account. The empty states were driven through the real
`openNotebook()`.

## The specificity sweep: two more live bugs (v161)

Ran the sweep logged yesterday after the notebook refresh turned up a third
instance of the same cascade trap. Two more were already shipped.

### Method, and the one that did not work

First attempt was static: parse style.css, compute specificity, report every
pair where a descendant rule outranks a single-class rule on a shared
property. That produced **82,651 candidates** — useless, because it paired
every rule with every other regardless of whether an element could plausibly
match both. `.amrap-ex-name` was reported as losing to `.streak-flame svg`.

What worked was using the DOM as the matcher: only report a conflict when an
element that actually exists matches both rules. Two problems to solve:

1. **Coverage.** All three known bugs lived in JS-generated markup, which is
   absent from the logged-out page. Fixed by extracting the HTML template
   literals out of `app.js` and injecting them into a hidden sandbox — 512
   elements of real component structure. Note the first pass MISSED `.nb-pill`
   because it stripped `${...}` interpolations wholesale, and conditional
   markup like `${isPR ? '<span class="nb-pill">' : ''}` lives inside them.
   Keeping HTML found inside interpolations is what surfaced it.

2. **Trusting the detector.** Re-introduced the pre-v160 `.nb-lift span` rule
   and confirmed the sweep flagged `.nb-pill`, then confirmed it reports clean
   against the fix. Same principle as the player tests: prove it fails on the
   old code before believing a pass.

**The high-signal filter: the winning rule's rightmost compound is a bare
tag.** All three known bugs had it — `.nb-lift span`, `.notebook-content p`,
`.field input`. An author writing `span` means "the span I have in mind" and
sweeps up every component that happens to use that tag. A rule ending in a
class (`.home-split-row .card-habits`) is deliberate scoping. That filter cut
72 raw findings to 7, in two components, and both were real.

### What it found

**`.msg-sender` lost to `.msg-bubble p`.** In a group thread the sender's
NAME rendered 13px/400 — the same size and weight as the message text beside
it, separated only by colour. Meant to be 11px/700.

There was a fossil here: `.msg-sender` carried `margin: 0 0 3px !important`.
Someone hit this exact override before, beat it on margin with `!important`,
and never noticed the font-size and weight were being lost too. The
`!important` is now removed — the reset no longer has specificity to fight.

**`.circuit-missing-title` and `.circuit-missing-note` lost to
`.circuit-card p`** (and again to the 2026-10-15 "descriptions at light"
rule). Both rendered 11px/400 in the same colour — *pixel-identical to each
other*. The "saved workout no longer on your programme" card had no title.

### The fix, and why it is a split rather than a scope

The general rules carried two kinds of intent. Structure (`position`,
`z-index` — the card's background pictogram sits behind the text) genuinely
applies to every `<p>`. Typography was only ever meant for the plain
unclassed ones. So each rule is split: structure stays general, typography
goes to `p:not([class])`, and the margin reset is `:where()`-wrapped at zero
specificity so a classed child can set its own.

### Verified

A/B of the original v160 sheet against the edited one, computed styles for
**every element on the page — 2,021 of them**, transitions and animations
frozen so nothing was sampled mid-flight. **Exactly three changed**, all
intended. An earlier run without freezing reported eleven; the extra eight
were a toast mid-fade, a pill mid-transition, and six heights reflowing from
the three real changes. Worth remembering: a computed-style diff taken
without freezing animation reports noise as a finding.

Sweep re-run after the fix: **zero remaining bare-tag conflicts.**

The parser is kept at `tools/css-specificity-parser.py`. The 48-then-72
class-scoped findings were left alone — those are deliberate overrides.

## The two "needs verifying" items, both rated (v162)

### 1. Blank video on the other block kinds — covered, no new bug

The on-device check for the v157 fix was run on a superset. The note assumed
the other kinds "use the same reset". Checking rather than assuming turned up
a detail the note had backwards: **the superset is the odd one out.** Per the
comment above `setPlayerVideo`, timed circuits, straight sets, rep ladders and
EMOM use the persistent video panel; supersets and AMRAP get per-row play
buttons. So the kind that WAS verified on a device is not the kind the others
behave like.

It is still covered, for a better reason than "same reset": **`showDemoVideo`
is the only code in the app that touches `video.dataset.url`** — all four
references live inside it — and every demo-video path reaches it, the panel
through `setPlayerVideo`, the overlay directly. There is no second reset to
go wrong. The one other place a video `src` is assigned (app.js:4876, the
transition thumbnails) builds a fresh `<video>` per thumbnail and never has a
`dataset.url` to desync.

New test: `tests/player/the-panel-video-comes-back.test.js`, driving the panel
path through the real `setPlayerVideo`. It **re-runs the same scenario with
the v157 fix line stripped out and asserts that version fails** — so it cannot
quietly go green if the fix is ever removed, and it asserts the fix line is
still present before relying on being able to strip it. 12 checks.

Residual: this is a DOM stub, so it proves the logic, not that a real clip
plays on a timed circuit. Low risk, but a phone pass on one non-superset block
would close it completely.

### 2. `Online: no` — real reading, wrong conclusion, and a worse bug behind it

My first hypothesis was that `navigator.onLine` was `undefined` on the
simulator, since two of the three diagnostics use a truthy test and would
print "no" for undefined. **That was wrong** — it is a boolean in any real
browser, so on the simulator the flag was genuinely `false`.

The actual defect is device-independent and bigger than the reading:
`navigator.onLine` describes the network **interface**, not reachability. A
captive portal, a VPN and the simulator all report false while requests
succeed. So `authDiagnostics()` could print

    Server reachable: yes (HTTP 200, 442ms)
    Online: no

— two lines that flatly contradict each other, in the one panel someone reads
when they are already confused. The flag was right about the interface and
useless about the problem.

Fixed: the Online line now defers to the probe it sits under. Flag online →
"yes". Flag offline but the server answered → says so and says which to
trust. Flag offline and the server did not answer → plain "no", agreeing with
the line above it. The `app.js` timeout fallback is relabelled "Online
(browser flag)" — nothing probed the server on that path — and switched to
strict `=== false`, matching every behavioural path in the app.

All three branches driven end-to-end through the real panel, including
spoofing the flag to false while the network stayed up. **This no longer needs
a phone.**

Worth keeping: the three diagnostics had drifted to two different tests for
the same question, while `isOfflineError` and every behavioural path used
strict `=== false` deliberately, with comments explaining why. The diagnostics
were never brought along.

## Four fixes before the v162 push

### 1. "lb lb", and "lb" vs "lbs"

Two backlog items, one cause each. The rest card's weight box carried
`placeholder="lb"` AND a `.rest-log-unit` span saying "lb", so an empty box
read **"lb lb"**. Five places print a unit; four said "lbs" and only the rest
card said "lb".

Dropped the placeholder — the span beside the box already names the unit —
and the span now says "lbs" like everywhere else. The EMOM field KEEPS its
"lbs" placeholder: it has a "Weight used" label and no unit span, so there
the placeholder is the only thing naming the unit. Checking that before
standardising is what stopped this removing the unit from that screen.

### 2. The "Incomplete" badge — and a second badge nobody had logged

White on `--danger` is 3.09:1 at 11px. The backlog named the health-profile
badge; **the unread message count badge (style.css:4330) had exactly the
same problem** and was not on the list. The third `--danger` use is a 9px
nav dot with no text, so it is unaffected.

There is a comment at the `--danger` definition saying it "carries white
text" — written on 2026-11-28, when someone measured `--danger` AS TEXT
(2.91:1) and gave the four error-message sites their own value. They never
measured white ON it. Half the question got asked.

Fixed with a new `--danger-badge: var(--persimmon-700)` — white on #A4562C is
**5.32:1**. `--danger` itself is untouched so the nav dot keeps its look. I
had said I would go dark-text-on-pale-red; measuring changed that — reaching
4.5:1 that way needs #4A1810, which is muddy on salmon and stops reading as
an alert.

### 3. The EMOM intro "disagreement" — nothing disagreed

Chased this properly and the reported cause does not exist. The intro and the
player both read `this.circuit` (the swap-applied copy — `applyExerciseSwaps`
at the source, so everything downstream sees substitutes), both call
`EXERCISE_LIBRARY.find(x => x.name === name)`, both read `.videoUrl`. They
agree by construction. The data is clean too: 688 library entries, zero
near-duplicates where one has a video and one does not, zero block references
missing from the library.

The real mechanism is in the CSS, stated outright in a comment:

    An exercise with no clip, and a clip that failed to load, land on the
    same quiet box rather than a broken-video icon or an empty hole.

So a thumbnail that fails to fetch is **indistinguishable from an exercise
with no demo**. The Burpee has a video; its intro thumbnail failed to load
(`preload="metadata"`, seeking `#t=2`), fell into the empty-box state, and
then played perfectly in the player, which loads the full clip by a different
route. Nothing disagreed — the intro had simply failed and had no way to say
so.

The conflation is deliberate and stays (Chris should not see a broken-video
icon). What it now gets is **one retry** before giving up, so a transient
fetch failure stops presenting itself as "this exercise has no demo". A real
miss looks exactly as before.

### 4. Sticky "Set done" over the superset list

The comment above the EMOM fix predicted this and called it harmless:

    The same lift applies to the superset screen's #player-complete-set-btn,
    but nothing is clipped there

True at two moves, false at three. Measured at 375x812: list 506-765, button
stuck at 735, third row clipped 21px. Same cause as the EMOM bug — a sticky
`bottom: 0` resolves against the scroll container's PADDING box, so
`.player-screen`'s 24px lifts the button up into the content — and the same
fix, so both phases now share one rule.

After: 3 moves 0px (was 21), 2 moves unchanged, EMOM unchanged.

**Residual, measured not guessed:** 6 moves still overlaps by 32px, and
`data.js` has **eight 6-move supersets** (HAMSTRINGS/GLUTES and friends). The
screen scrolls, so nothing is permanently hidden — which is what the original
report said. Closing it needs ~32px back from above the list, realistically
the 375px demo video: the same design call the EMOM residual is waiting on.

### The existing test caught me

`tests/sync/emom-weight-under-button.test.js` went 2-failing the moment the
EMOM rule gained a second selector — it regex-matched the rule's exact text.
Behaviour was unchanged, so the test was right to fire and wrong about why.
Rewritten to look declarations up BY SELECTOR (a small whole-selector-in-list
finder) instead of matching rule text, then extended to cover the superset
half. Verified by removing the superset fix and watching exactly the two new
checks fail: 16 passed / 0 failed with it, 14/2 without.

### Pre-push verification of the four fixes

Chris asked whether to test before or after pushing. Before, because three of
the four had only been verified as code and arithmetic, never seen rendered.
What that turned up:

- **Badges.** The contrast numbers came from Python hex maths; measuring the
  RENDERED elements confirmed 5.32:1 text in both themes, and badge-vs-surface
  5.32 (settings) / 3.95 (unread) — both above the 3:1 shape bar. **Dark mode
  had never been checked at all** when the colour was chosen, which is the
  same gap that made the notebook PR pill fail. It passes, but that was luck
  rather than diligence.
  First attempt measured nothing useful: I guessed the unread badge's class
  as `.msg-badge`/`.nav-badge` and got a transparent background, i.e. no rule
  matched. The real one is `.msg-unread-badge`. A measurement that returns
  "transparent" is a failed lookup, not a passing result.

- **Unit label.** Rendered from the template text pulled out of app.js rather
  than markup written here, so it tests what ships: no `placeholder`
  attribute, unit span "lbs", and the field's visible text contains "lbs"
  exactly once. The input also still computes to 16px, so the v158 floor
  holds.

- **The thumbnail retry.** This is the one worth having tested: it had never
  been fired. Driving the real `wireTransitionThumbs()` against a URL that
  cannot load gives **2 src assignments 434ms apart**, then the video removed
  and the quiet box applied — retries exactly once, then stops. Both failure
  modes that matter (never retrying, retrying forever) are excluded.
  Took two attempts: the first positioned the row `position: fixed`, which
  took it out of `#transition-body` — the IntersectionObserver's root — so
  nothing ever intersected and the fill never ran. Zero src assignments read
  like a broken retry and was a broken harness.

- **Superset overlap** was already measured in the real layout.

## Chris's test workout (2026-12-17, for 12-18)

Chris wrote a four-block workout to DO on his phone, not to look at. Loaded as
`chris-test-2026-12-18` in `data.js`, programId `burn-club`, tag `Test`.

**It is not SQL.** Worth writing down because both of us assumed otherwise at
the start: `admin/data.js` is the authoring source and `03-seed-content.sql` is
GENERATED from it, and the member app never fetches `workouts` from Supabase at
all — it reads the shipped `data.js`. The admin live-publish bridge is
localStorage and same-browser only, so it cannot reach a phone. Getting a
workout onto a phone means editing `data.js` and deploying. Visibility is
`c.programId === CURRENT_MEMBER.programId` and nothing finer, so this card is
visible to everyone on `burn-club`, Kelly and Jordan included.

`availableFrom` is `SEED_THIS_WEEK`, not a literal date: `circuitAvailability`
buckets by week, so a literal would silently fall to "last week" if the session
slipped past Sunday.

**Six of nine names Chris wrote were not library names.** Resolved: Pushups ->
`Push-Ups`; Skull Crushers -> `Neutral DB Skull Crusher`; DB Bicep Curl ->
`Supinated DB Curl`; DB Tricep Kickback -> `Neutral Tricep Kickback`; DB
Lateral Raise -> `Lateral Raise` (already DB). Two Chris chose: Shoulder Press
-> `Seated DB Shoulder Press`, and "Cable Hammer Curl", which does not exist —
`Cable Curl w/ Rope` is that movement, the rope being what makes the grip
neutral.

**Push-Ups has no demo video and is staying that way.** It is the genuine "no
clip" case, so an empty thumbnail between two that load is the control: if all
three ever fill, the retry added in v162 is masking a real failure. Verified it
creates no `<video>` element at all, so a true miss never reaches the retry.

Verified before asking to push: all 9 names resolve; availability computes
`live`; all 14 phases (1 sets + 3 superset rounds + 1 emom + 9 interval
stations) render with zero errors; the EMOM intro shows two thumbs plus the
quiet box.

Two things checked that turned out to be nothing. The card renders with a
"completed" tick on a demo profile — `buildSeedCompletions` picks RANDOMLY from
the weekly pool across 400 days, so any new circuit can draw one, and it is
guarded by `if (!isDemoSession()) return []`. It will not appear on Chris's
account. And the detail screen's sticky Start button covers mid-list content,
which looked like the overlap family fixed in v162 — the scroller has 100px of
bottom padding and the last row clears by 33px, so it is ordinary sticky
behaviour.

My own lookup was wrong a third time today: I queried completions by
`circuitId` when the field is `workoutId`, read the 0 as "no completion", and
had to go back. Wrong-field zero, wrong-class transparent, wrong-root observer
— same shape three times. A zero from a lookup I wrote is a claim about my
query first and the data second.

## The phone pass finally happened (2026-12-18)

Chris did the four-block test workout on his phone start to finish and reported
it went great — everything operated, nothing broke.

That closes a gap that had been open for **six deploys**: v158 through v163 had
all been verified by measurement, computed styles and DOM tests, and not one of
them had been looked at by a human on a real device. Specifically now
device-confirmed in normal use: the v158 input floor and composer width, v159's
profile rows and the three-way Appearance control, v160's notebook refresh,
v161's message-sender and missing-workout fixes, and v162's unit labels, badge
contrast, thumbnail retry and superset sticky spacing.

Worth being precise about what this does and does not prove. It proves the
workout flow holds up end to end on a device, which is the #1 pre-tester
priority and the thing the ship bar is actually about. It does not prove the
screens Chris did not pass through — he was doing a workout, not reading
messages, so the Apple Messages composer is still unseen by eye, and the v158
note asking someone to look at it on a device still stands.

Chris wants a second test workout covering the block types this one missed:
amrap, ladder, cardio-choice and rest. Three of the eight types remain
device-unverified.

## Composer restyled to Apple Messages (v164, 2026-12-18)

The last of the three design changes Chris raised on 12-16. The bubbles were
already close — `--bubble-in: #E9E9EB` carries a comment calling it "the actual
iMessage grey" — so the composer was the only part reading as a different app:
a 44px blue disc sitting OUTSIDE a heavy 2px periwinkle pill, the field taking
84% of the row.

Now: field spans 100%, 1px neutral outline, and the send control is a 30px disc
INSIDE the field at the right edge, 5px in, vertically centred. Field keeps 44px
of right padding so text can never run under it (30 button + 5 inset + 9 gap —
change one, change the other).

**CSS-only.** `.thread-composer` is a `<form>` holding exactly the input and the
button, so making the form the positioning context was enough; no wrapper div,
no DOM moved. A cosmetic pass should not be restructuring markup. The one HTML
change is the glyph: `➤` (which read as a play button) to `↑`, plus an
`aria-label="Send"` the button never had — a bare glyph gave it no accessible
name at all.

**Two things this turned up that were not the job.**

The field had `background` unset, so it fell to the browser default WHITE — in
*both* themes. Dark mode has been showing a white pill on a dark page. Fixed by
`--card-white` (#FFF light, night-surface dark). Note `--color-surface` would
have been wrong: it is oat #F1ECE3, and this screen is deliberately built on
Apple's neutrals, so an oat field was the only warm thing on it and read beige.

And there was no `::placeholder` rule at all, so the placeholder was the browser
default: 2.78 on the dark field. Now `--text-muted`, like every other input.

The send disc needed its own token. Neither blue works in both themes:
`--blue-600` carries white at 4.83 but is 2.65 against the dark field;
`--blue-500` is 4.05 against the field but carries white at 3.17. The arrow is a
graphical affordance rather than text, so the 3:1 bar applies to it — which
`--blue-500` clears on both counts and `--blue-600` does not. `--composer-send`
is defined in all three theme blocks, following `--bubble-in`'s pattern.

Final: light 13.39 text / 5.40 placeholder / 4.83 arrow / 4.83 disc-vs-field;
dark 11.37 / 5.52 / 3.17 / 4.05. No failures. Behaviour verified unchanged —
button click sends one, form submit sends one, field clears, and the button is
the top element at its own centre, which matters now that it sits over the field.

**A measuring lesson, the fourth this week.** My first "is the page running new
CSS?" check fetched style.css and matched the new rule — it passed, and the page
was still rendering the OLD styles from cache. Fetching the file tests what the
server has, not what the page is using. Read the CSSOM or the computed style.

**The "+" button: decided.** Chris, 2026-12-18 — leave it out until attachments
exist. The composer therefore deviates from the Apple reference by one control,
on purpose. If photo attachments are ever built, the "+" belongs to that work.
This is settled; it should not come back as a styling gap.

## The overlap residuals: nothing to fix (2026-12-18)

Chris said "do the overlap", which I'd framed as needing a design call about
reclaiming ~30px from the 375px demo video. Measured it properly first, and the
call is not needed — there is no overlap left that a member can reach.

**The eight 6-move supersets cannot be opened by anyone.** They are all on
programId `fit-functional-test-week-1792947605130`, not `burn-club`, and all are
`undated` — failing both `mine()` and `inWeek()`. I had logged "EIGHT 6-move
supersets exist" as if that made the case urgent; it made it moot, and I never
checked which program they were on. Every superset reachable from `burn-club` is
2 moves.

> **CORRECTION, 2026-12-20 — the paragraph above is WRONG and is kept only so
> the mistake stays visible.** Tester run 23 opened one. `availableFrom:
> undefined` does not mean unreachable: these sit on the **schedule template**,
> on day 2 of every week, and open from the Calendar like anything else. The
> reasoning above was about the weekly list only, and I stated it as a fact
> about the whole app. It was also wrong twice in opposite directions — I first
> closed the item calling them unreachable, then reopened it with the wrong
> mechanism ("because they're Jordan's programme"). The tester established what
> actually happens, and then measured it: the sixth row clears the button by
> **42px** at 375×812 and again at 320×568, so there was never anything to fix
> here. Correct conclusion, arrived at twice by luck rather than by checking.

**The EMOM two-line name is already fixed.** Longest reachable label
("Bulgarian Split Squats — Right Leg") clears the sticky button by 28px. The
v162 padding move did the job.

**The threshold, since someone may author something longer:** 3 lines of name
clears by 7px, 4 lines overlaps by 17px. Reaching 4 lines takes ~63 characters —
the longest library name is 51, so it needs that plus a cue. And even that
synthetic case scrolls clear by 28px, exactly like the detail screen's sticky
Start button. Ordinary sticky behaviour, not a trap.

**A note I had wrong.** I have been carrying "supersets and AMRAP get per-row
play buttons, the other kinds use the persistent panel". The superset work
screen has ZERO row play buttons and the persistent panel loaded and playing.
So shrinking the video on supersets would have removed the demo, not tidied
dead space — which is what made this worth measuring before changing.

The lesson is the same one as the 6-move count: "eight of these exist" is only
alarming until you ask whether anyone can get to them. Reach first, then
severity.

## In-workout thumbnails were the logo, not black (v164, 2026-12-18)

One missing media fragment. `renderSupersetRows` rendered
`src="${url}"` where every other thumbnail in the app renders `src="${url}#t=2"`.

Frame 0 of these clips is the logo crossfade — there is a long note above
`wireTransitionThumbs()` with per-clip frame grabs establishing exactly this,
including that bench press is still showing the logo at t=1, which is why the
chosen frame is t=2. So the intro screens, which seek, looked right, and the
running workout, which did not, looked wrong. Same move, two screens, two
different frames.

The backlog called them "black". They are the logo; black is how that reads on
the darker clips. Worth correcting because "black" suggests a decode or paint
failure and sends you looking in the wrong place.

Measured before: both rows `currentTime: 0`, no fragment. After: both at 2, real
footage on screen.

The seek is not free — ~1 MB a row against ~85 KB for bare metadata, per that
same note. Taken rather than lazy-loading because a superset list is 2-6 rows and
every reachable one is 2, so they are all on screen at once and an
IntersectionObserver would defer nothing. If a long superset ever becomes
reachable, make it lazy rather than dropping the seek.

**Third stale-code catch today.** The page kept running the old `app.js` through
a reload. No service worker, no cache storage — plain HTTP caching. What saved
it was testing `Player.renderSupersetRows.toString()` for the fragment, i.e.
asking the LIVE FUNCTION what it does, rather than fetching the file and
checking the server's bytes. Fetch tests the server; toString tests the page.

## Log Out asks first (v164, 2026-12-18)

One tap on one of nine profile rows both ended the session and wiped the
member's data off the device. Recoverable — the server keeps everything — but
recoverable is not the same as expected, and nothing warned.

Reuses the skip-confirm overlay pattern, so no new CSS.

**The dialog names the consequence, not "are you sure".** The surprising part
is not that Log Out logs you out; it is that it clears the device. And WHICH of
the two things happens depends on whether anything is still waiting to sync — so
the dialog reads that and says so: "removed from this device, it stays on the
server" when the queue is clear, "kept on this device" when it is not.

To do that honestly it had to ask the same question the sweep asks. I pulled
`pendingOnThisDevice()` out of `forgetThisDeviceOnSignOut()` rather than writing
a second copy of the test, because two copies is exactly how a dialog ends up
promising one thing while the sweep does another — consent given for a
consequence that does not happen.

`tests/sync/the-logout-dialog-tells-the-truth.test.js` pins THE AGREEMENT, not
either value: whatever `pendingOnThisDevice()` lists, the sweep must keep. Four
cases including a push in flight (queued but not yet marked dirty), which is the
realistic drift — and proven: making the sweep ignore the queue fails that exact
check, and restoring it passes.

Verified in the browser: tapping Log Out signs nobody out, Cancel leaves you on
the profile, confirm goes through to the login screen with the right toast. The
two signed-in message branches were exercised by standing in for AUTH_MEMBER,
since I cannot type a password — both globals restored afterwards.

## Chris's leg workout (2026-12-18, to be done 12-19)

Second test workout, written by Chris. Four blocks again, but the useful
difference is **block 2 is a THREE-move superset** — the first real workout to
exercise the v162 sticky fix, which until now had only ever been measured
against a test harness. It holds: all three rows clear the "Set done" button
with 42px to spare, worst clip 0.

Name resolution, which is where these keep costing time:
- "Box Step Ups"   -> `Box/Bench Step Ups`
- "Lateral Squat"  -> `Lateral DB Squat` (CHRIS'S correction, not mine — my
  search regex required "lateral squat" contiguous, so it never saw the entry
  and I wrongly reported there was no plain lateral squat. There is one.)
- "Sissy Squat"    -> did not exist. ADDED to the library today.

`Sissy Squat` was added to BOTH root `data.js` and `admin/data.js` — unlike
CIRCUITS, which have diverged by 140, the two EXERCISE_LIBRARYs are exactly in
sync (688 -> 689 each, identical ids), and that is worth keeping. videoUrl is
"" per the file's own convention, so it shows the quiet "No demo" box until a
clip is filmed. `Barbell Hip Thrusts` has no clip either — Chris chose it over
the DB version knowing that, so this workout has TWO unfilmed moves.

The EMOM is 6 minutes TOTAL (Chris's call): six intervals, three rounds of each
of the two moves — not six rounds of both.

Verified before push: all 9 names resolve, availability is
{"state":"live","weekStart":"2026-12-14"} so it lands in this week, the detail
screen reads back exactly as written, and all 17 phases render with zero
console errors.

## saveBenchmarkScore: the guard was a CSS property (v166, 2026-12-18)

The backlog called this "depends on a hidden button — fragile". Investigating
it first was worth it, because the honest finding is that **no route to a
duplicate was reachable**:

- the click handler is synchronous, so the `display:none` at the end of the
  function always lands before any second tap can be dispatched;
- the score section is only ever built by `setupBenchmarkScoreSection`, called
  from exactly one place — `finish()` — and `showScreen("screen-workout")`
  appears exactly once in app.js, so the complete screen cannot be re-entered;
- the button is not inside a `<form>` and is not `type=submit`, so Enter in the
  score field cannot reach it either.

So this was a latent fragility, not a live bug. I fixed it anyway, and the
reason is the one `finish-once` (T-77) already wrote down: a benchmark result
is a row the member sees in Progress and **cannot delete**. A guard on a
permanent, member-visible, undeletable write should not depend on a stylesheet
rule continuing to be written the way it is today. Anyone adding a keyboard
shortcut, a second Save control, or a retry-on-failed-push would get two rows
with no warning.

`benchmarkScoreSaved` resets per finish, not forever — doing the same benchmark
again later must still be scoreable, and an empty box returning early must not
burn the guard. Both are pinned in the test.

**Found in passing:** `saveBenchmarkLog` (app.js:3153, the self-logged path)
has the identical shape — its only guard is `closeBenchmarkLog()` hiding the
overlay. Same reasoning, same non-reachability. Left alone and put on the
backlog rather than widened into silently: it was not the item being worked.

Also worth noting for the next name-collision: my first edit anchor matched
BOTH benchmark write paths, because they build an identically shaped `logged`
object. The assert fired before any write, so nothing was damaged — but that
is the second time this session a "unique" anchor was not unique.

## T-125: a failed message deleted itself (v167, 2026-12-19)

Tester run 23's worst finding, and the only one that loses data. A message that
failed to send was correctly marked "Not sent" — and then **deleted itself
about fifteen seconds later**, while the member was still looking at the
thread. The composer had been cleared the instant they tapped send, so their
words were gone with no trace anywhere.

The send path already knew this was the wrong outcome. Its own comment reads
"silently removing their words is the one thing worse than not sending", and it
deliberately kept the bubble on screen. `loadMessagesFromServer()` — the
15-second poll — then did `MESSAGES.length = 0` and refilled from the server,
taking it away. **Two correct-looking pieces of code, one defeating the other.**

Messages were the ONE kind of work in the app not written down: workouts,
weights, notes, habits and check-ins all queue and drain when signal returns.
Now unsent messages persist too, per member, and survive both the poll and a
reload.

**Retry is a tap, not automatic.** If the original push reached the server and
only the reply was lost, an automatic resend would quietly deliver the same
message to Kelly twice. `restoreUnsentMessages()` catches that case anyway — it
drops any local copy whose words are already on the server — but a
member-initiated retry is the honest default. The old label said only "check
your connection", with a comment explaining that promising a retry nothing
listens for is worse than a plain failure. Something listens now, so the label
says "tap to retry".

Verified by reproducing it: the real poll lifted out of the pre-fix `app.js`
deletes the message; the same poll from the fixed file keeps it. Pinned by
`tests/sync/an-unsent-message-is-not-deleted.test.js` (13 checks), which lifts
the REAL poll rather than stubbing it — stubbing the poll and testing only the
helper would have passed while the bug lived on.

**A trap worth remembering:** my first before/after harness showed the fix
failing. It was the harness — it never stubbed the `UNSENT_MESSAGES_KEY`
const, so `saveUnsentMessages` threw a ReferenceError that its own `try/catch`
swallowed. A catch meant for a full disk will hide a programming error just as
quietly.

## The player's X (v167, 2026-12-19)

Chris: "the x on the workout player in the top left is off center on the
circle, which isnt really a circle also". Right on both counts, and about all
20 of these buttons: `.player-exit` had **no centring rule of any kind** — no
flex, no grid, no line-height, no padding — so the glyph sat wherever the
font's baseline dropped it. A round disc with an off-centre mark in it reads as
a bad circle, which is why the SHAPE looked wrong when the fault was the glyph.

The one he was looking at was the **block transition** screen. The work screen
had been de-disced on 12-04; the transition screen had not, so the two halves
of one player did not match. His call was to de-disc the transition screen and
leave the other 19 their disc, but centre them all.

Two things fell out of it:
- **A dark-mode bug shipped since 12-04.** Dark mode gives every `.player-exit`
  a 1px border to replace the shadow it removes. The bare-X rule never declared
  `border`, and an id selector only wins for properties it declares — so a
  disc-less X still took the border and, with `border-radius: 0`, drew it as a
  1px SQUARE around the X.
- **The bare X was invisible in dark mode: 1.34:1.** `.player-exit` sets
  `color: black`, which is right on a pale disc (6.66:1) and wrong without one.
  Now follows `--text`: 12.61 light, 13.90 dark. Also shipped since 12-04.

Measured after, both themes: glyph centred to (0, 0) on all three sampled
buttons, 36x36 boxes unchanged, both player X's at left: 8.

## T-126: links ran off the side of the screen (v168, 2026-12-19)

Kelly sends a member a link or an email address; the bubble does not wrap it,
the text carries past the right edge, and the rest is **unreachable** — the
page does not scroll sideways, so it cannot be read, selected or copied. The
member sees half a link and has to ask for it again. It happens in both
directions.

Cause: nothing in the stylesheet set `overflow-wrap` on member- or
coach-written text. There was exactly ONE `word-break` rule in 5,500 lines and
it was on the diagnostics box.

Message bubbles and notebook notes hold the only words in the app the app does
not choose. Everywhere else the text is ours and we know it wraps. One rule now
covers both.

`break-word`, not `break-all`: ordinary sentences still wrap at spaces exactly
as before, and only a word that would otherwise overflow is broken.

**Measured before and after, same page, same element, by toggling the new rule
through the CSSOM** — at 320px, where the bubble has 194px of usable width:

| | before | after |
|---|---|---|
| programme link | 29px over | 0 |
| Instagram link with query string | 163px over | 0 |
| notebook note, same link (254px box) | 103px over | 0 |

**One of the tester's four did not reproduce:** the email address fits at 194px
in a direct thread and never overflowed for me. The tester measured 33px of
overflow in a 204px bubble, which is narrower than the one I had — most likely
a group thread, where the sender name changes the layout. The fix covers it
either way, but I could not stand the original measurement up and should not
claim I did.

## T-127: a workout done early counted for nothing, ever (v169, 2026-12-19)

The Calendar offers a "look ahead" week whose workouts start with one tap. A
member who knows they are busy on Tuesday does Tuesday's session on Saturday.
It saved, it synced, it appeared in Progress and the notebook — and it matched
**no scheduled day, ever**. Not the week-5 slot (no week-5 day asks for that
workout) and not the week-6 slot (pass two only looks inside week 6's own
window). When Tuesday came, the Calendar still showed it outstanding. The work
was kept; the credit was lost permanently.

`scheduleCompletionMap()` had two passes — exact date, then anywhere in the
slot's own programme week. Pass three now fills a slot from **the week before**.

**Early and late are treated differently on purpose**, and it is the same
principle that rules late sessions out: *a number the member has already read
must not change underneath them.* Crediting a late session rewrites last week's
"2/6" after they have seen it. Crediting an early one fills a slot in a week
they have not reached yet — nothing they have read moves, and the overall
programme percentage rises immediately, which is honest, because they really
have done one more session. **Worth Chris confirming**, since it changes a
number members see.

**Bounded to one week back, not "any time earlier",** because a template can
schedule the same workout in several weeks — an unbounded search would let a
session from week 2 tick a week-6 slot the member never trained for. The test
pins exactly that case.

Pass three runs last so every slot that can be filled from its own week already
has been; a session only reaches back if nothing in its own week wanted it.

`tests/sync/a-workout-done-early-still-counts.test.js`, 9 checks, 3 of which
fail on the pre-fix file. The checks for late sessions, training on the day,
and a session moved with the app's own handle pass on BOTH — that is the point:
the existing behaviour had to stay exactly as it was.

## T-132: the video panel sat on the logo (v170, 2026-12-19)

The tester filed this as **suspected**, reachable only if autoplay were refused
(Low Power Mode and the like), and could not confirm it on a real phone.

It is worse than that, and confirmed. The panel rested on the logo **every time
a demo finished its plays**, on every phone, with no refusal needed:
`attachDemoControls`'s `ended` handler set `video.currentTime = 0` on purpose —
a 2026-10-16 fix, because these clips end dark and a black rectangle reads as
broken. But frame 0 is the logo crossfade, so it traded a black rectangle for a
Kelly logo. The autoplay path the tester described is the rarer half of the
same fault.

Three things fixed, and one cause removed:
- `showDemoVideo()` now loads with `#t=2`, which is what T-132 actually reported.
- The two `currentTime = 0` resets park the clip on the first worthwhile frame.
- The seek is now **named** — `DEMO_SEEK_SECONDS`, with `demoClipSrc()` and
  `resetDemoToFirstGoodFrame()`.

That last one is the real fix. v164 added `#t=2` to the superset rows and the
intro thumbnails and missed the big panel, because the fragment was a bare
literal in two places with nothing connecting them. There are now zero bare
`#t=2` literals in app.js.

`resetDemoToFirstGoodFrame` falls back to 0 for a clip shorter than the seek
point, since seeking past the end leaves it wherever the browser likes.

Measured: panel src ends `#t=2`; after being played out it rests at
`currentTime: 2`, paused, on real footage — it was 0, the logo, before.

## Chris's call on Community Buzz (2026-12-19)

Asked while T-132 was in progress: **keep the Community Buzz panel empty for
now.** What notifications belong in it is a decision to make closer to go-live.
That settles the second half of T-128; the first half — real members seeing
three invented people frozen at "12m ago", because `FEED` is still the demo
seed tagged `burn-club` — still needs removing.

## T-128: the feed invented people (v171, 2026-12-19)

Two faces of one thing. A real member on any generated programme id saw a card
headed "Activity Feed" with **nothing under it** — no explanation, reading as
broken rather than empty. A member on `burn-club` instead saw three invented
people — "Jamie R.", "Priya K.", "Marcus T." — with times that never move
("12m ago"). `burn-club` is **Chris's own programme id**, so his account, and
any pre-tester put on that programme, saw strangers presented as their
community.

This is the demo-data trap this project keeps hitting, in its purest form: the
card looks full in demo and is wrong signed in. `NOTES.md` of 2026-10-13
records Chris saying "now is the time when we start getting rid of the
invented, demo information" — that was done in **admin**, and the member app
went on shipping the seed.

`feedForCurrentMember()` now returns nothing for a real session and keeps the
seed for demo, the same `isDemoSession()` guard the seeded completions use.

**The old fallback went with it.** "No programId, so show everything" existed so
the card was "never mysteriously empty". It could only ever fire for a member
with no programme at all, and what it showed them was the invented rows — a
worse answer than empty, and the comment made it sound protective.

**Chris's call, asked at the time:** keep the panel empty for now and decide
what notifications belong there closer to go-live — but with one quiet line
rather than a blank coloured box, because the blankness was the tester's actual
complaint. "Nothing yet." in `--subtext-color`, the token the buzz rows
themselves use, so it reads as the card's own secondary text: measured 4.61:1
on the peach card, passing 4.5.

`tests/sync/the-feed-invents-nobody.test.js` — 7 checks, 4 of which fail on the
pre-fix file. The two demo checks pass on BOTH: removing the seed from the demo
would be a different kind of wrong, and that had to stay.

**Worth recording because it nearly fooled me:** a measurement in this session
showed the demo feed returning 0 rows, which would have meant I had broken the
demo. It was a stub of `AUTH_MEMBER` left behind by an earlier script that
threw halfway. The code was fine. A leaked global from a failed probe looks
exactly like a regression.

## The rough edges, run 23 (v172, 2026-12-20)

Four findings and one re-examination, all verified on screen before pushing.

**T-129 — the pill that pressed and did nothing.** Every block of every workout
opens on an intro screen with a pill reading "BLOCK 2 OF 5 ▾". It carried
`.player-block-btn` — pointer cursor, the ▾, the `:active` press — but it was a
`<span>` with no handler anywhere in `app.js`. The identical control on the
*next* screen opens the whole-workout overview, so a member learned the control
and then met a dead copy of it. The intro screen was also the one place the
overview could not be reached at all — and the overview is the feature Chris
named as the top pre-tester priority.

Now a real `<button>` wired to the same `openWorkoutOverview`. Checked on the
deployed-code path: tapping it on block 1 of 4 opens the overview with all four
blocks listed and block 1 marked current, and closing it returns to the intro
screen with "Start straight sets" still there. `Player.currentPhase()` is valid
on the transition screen — it IS a phase — which is why no new state was needed.

**T-131 — the weight error that hid the lift.** `markWeightInput()` looks for
the row with `input.closest(".weight-row, .amrap-row-line2, .player-emom-weight")`.
The rest card's row was never in that list, so it fell through to
`input.parentElement` — `.rest-log-field`, a flex row that does **not** wrap.
The warning carries `flex-basis: 100%`, so landing there forced the field to
full width and collapsed `.rest-log-main` (it is `min-width: 0`). The exercise
name vanished behind the box; on a six-move superset there was no telling which
lift had been rejected.

Named `.rest-log-row` in the list and gave that row `flex-wrap: wrap`, which is
what `.weight-log-warn`'s own comment says it was built for. Measured on a real
rest card during a real superset: name width **149 → 149**, box moved **0px**,
warning sits below the name with no overlap, other row untouched.

**T-133 — the destructive button led.** Chris's call: swap the **weight**, keep
the positions, so nothing moves under a thumb that knows the screen and a
mis-aimed tap lands on staying signed in. "Stay Signed In" is now the solid
button and "Log Out" the quiet one. Scoped to this dialog — the Skip dialog's
even split is untouched.

The wrap the tester also flagged was **4px**: the label needed 138px and the
even split gave it 136, so it broke onto two lines. `flex: 1 1 auto` on this
overlay's buttons only. Both now 56px tall, single line, no overflow.

**T-134 — a coach-typed name went in raw.** `renderCardioLog()` interpolated
`activityType` and `distanceUnit` unescaped; the picker twelve lines below has
always `esc()`'d the same value, so this was an oversight. Not exploitable by a
member — Chris is the only one who can type these — but "the only person who
can break it is the owner" is not a boundary, it is a fact about who holds the
admin login today. `minutes` and `distanceValue` are parseInt/parseFloat with a
`|| 0`, so they were never the risk.

**saveBenchmarkLog — NO fix needed, and that is the finding.** Held since v166
as the twin of the `saveBenchmarkScore` guard. It is already protected:
`closeBenchmarkLog()` sets `benchmarkLogId = null` synchronously, and the save
opens by looking the benchmark up by that id and returning when it finds
nothing. The state reset IS the guard. Adding a flag would have been dead code
dressed as caution. Instead it is written down and locked by a test — removing
the `benchmarkLogId = null` line fails **6 checks**, including the duplicate row.

## T-135: a slipped comma logged ten times the weight (v173, 2026-12-20)

Tester run 24. Type `22,5,` meaning 22.5 — one slip onto a key next to the one
you want — and the app recorded **225 lb**. Silently: no warning, box styled as
accepted, the 225 then pre-filled into every remaining set and synced to Kelly
as real coaching data. `12,,5` became 125 the same way, and `,5` became 5.

`normaliseDecimalComma()` ended `: text.replace(/,/g, "")`. Any string that was
not the decimal shape had its commas stripped and was handed on **as if it were
a number**. By the time it reached the validator it was digits, so it passed
"Numbers only"; and it passed the 2000 cap because 225 lb is an ordinary
weight. **No bound could ever have caught this** — the only defence is refusing
to reinterpret the string.

Commas are now stripped only in the two shapes where they really are
separators: a decimal comma (`\d+,\d{1,2}`) and true thousands
(`\d{1,3}(,\d{3})+`). Anything else keeps its commas, fails the caller's test,
and the member is told. One *trailing* comma is treated as someone still typing
— the same tolerance the parser already gives `22.` — so `22,5,` reads as 22.5,
which is what they meant.

**The part worth remembering.** `NOTES.md` records T-68 as having fixed "ten
times the weight, silently". It fixed the comma that IS a decimal point and
left every other comma string silently reinterpreted — and
`tests/sync/weight-box-one-door.test.js:45` **asserted the bug as correct**:

```
check(parseLoggedWeight("12,5,5").value === 1255,
  "two commas are separators, and the result is still checked");
```

That test was green for four months. "12,5,5" is not a thousands-separated
number — that would be "1,255" — it is a typo, and the test declared the typo's
reinterpretation to be the specification. A passing test is only as good as the
claim it encodes, and this one encoded the defect. It is corrected in place,
with the old expectation quoted, because the reasoning error is the useful part.

Checked on a real rest card and then through `recordRestWeight` itself: `22,5,`
stores **22.5** (was 225), `12,5,7` and `12,,5` store **nothing** and show
"Numbers only — not saved", `22,5` is 22.5 and `1,234` is 1234.
`tests/sync/a-slipped-comma-is-not-a-weight.test.js` — 16 checks, 7 failing on
the pre-fix file. All four write paths gate on `parsed.state === "ok"`, so the
parser is the single door.

## T-137 + T-138: the service worker pair (v174, 2026-12-20)

Both are about a member running the wrong code after a deploy, and both live in
the same twenty lines, so they were one piece of work.

**T-137 — a deploy did not reach the phone.** `register("sw.js")` runs once,
inside the page's `load` handler. A PWA on iOS is not reloaded for days, so
nothing ever asked again: run 24 found a real iPhone on `burnclub-v171`
**thirty-six minutes** after v172 went live, with nothing telling the member or
anyone else. One reload fixed it. For the beta group in week four of the
go-live plan that is testers filing bugs that were fixed yesterday.

`index.html` now asks again on every `visibilitychange` to visible, and reloads
once a newer worker has actually taken control. Three guards, all load-bearing
and all individually pinned by a test:

- `hadController`, read **before** registering. `clients.claim()` fires
  `controllerchange` on a member's first ever visit too, and reloading on that
  would reload the app for everyone who has just arrived.
- `inWorkout()` — `typeof Player !== "undefined" && !!Player.heartbeatId`, the
  same flag the wake lock keys on. It gates the reload **and** the check: a
  worker that installs and claims mid-session would answer the page's fetches
  out of a newer shell than the code in memory, which is the exact mismatch the
  version token exists to prevent. A reload mid-workout loses the timer, the set
  rows and any weight typed but not saved — far worse than one more workout on
  yesterday's build. The deploy is picked up the next time they come back.
- a 60s throttle, so flicking between apps between sets is not a request each
  time.

`typeof Player`, not `window.Player`: `Player` is a top-level `const` in app.js,
so it is a global **binding** and not a property of `window`. Verified in a real
page — a bare reference from the inline script resolves, `window.Player` does
not.

**T-138 — a half-built shell replaced a whole one.** Suspected from the code in
run 24, never reproduced on a device, and real. `install` swallowed every
per-file failure (`cache.add(url).catch(() => {})`) on the reasoning written
beside it: `addAll` fails the whole install if one file 404s, "which would leave
no cache at all", so a missing file should cost only itself.

That holds on a phone with nothing yet. On an **update** it is the opposite,
because `activate` deletes every cache that is not the current one — so a shell
that cached `index.html` and missed `app.js` does not cost "only app.js", it
replaces a complete working cache with a broken one. Blank page in a gym with no
signal, healing only on the next online load. And a mid-deploy 404 is the
expected case: Pages serves from a CDN that does not update everywhere at once,
which is the same fact the T-108 fix in the fetch handler exists to survive.

An update that cannot cache the whole shell now **fails the install**, and
deletes the half-built cache on the way out (`caches.match()` searches every
cache in the origin, so one left behind would quietly start answering for the
files it did manage to fetch). A worker that never activates leaves the old one
in charge of a cache that is complete and a version token that matches it:
stale, whole and honest. A **first** install still keeps whatever it got — there
is no complete cache to protect there, so the old reasoning was right for that
one case and it is kept.

The two fixes lean on each other: a failed install is retried on the next
`register()` / update check, and T-137 is what makes that minutes away instead
of days.

### The new failure mode this creates, named on purpose

If a shell file is genuinely missing from the server — renaming
`vendor/supabase-js-*.umd.js` without updating `SHELL`, say — **every** install
now fails forever and every member is frozen on the old build, silently. That is
safer than the blank page it replaces (the app keeps working), but it is silent,
which is the quality this file keeps getting burned by. The guard is the
existing pre-push step: the deploy check hashes all eight distinct shell files
against local, so a renamed or missing one is caught before anyone's phone sees
it. Do not let that step lapse.

### Verified

Both findings were written as tests that **fail on the old code first** —
`tests/sync/a-half-built-shell-is-not-a-shell.test.js` (22 checks, **12 fail**
on pre-fix) and `tests/sync/a-deploy-reaches-the-phone.test.js` (13 checks,
**5 fail** on pre-fix). Both drive the **real** source: the install and activate
listener bodies lifted out of `sw.js`, and the registration block lifted whole
out of `index.html`, against a miniature of the cache API and of the page.

Several checks pass on the old code vacuously — nothing happens at all there, so
"does not reload mid-workout" is true for the wrong reason. Each was then proved
by breaking the new guard it covers, one at a time: dropping `inWorkout()` from
the reload fails 2, dropping `hadController` fails 1, dropping the `reloading`
latch fails 1, dropping `inWorkout()` from the check fails 2, dropping the
throttle fails 1, dropping the first-install exemption fails 2, and not deleting
the half-built cache fails 1. A vacuous pass is not a check until something has
made it fail.

The browser pane refuses to register service workers, which is what produced run
24's misleading `no-sw` reading in the first place, so the live pane could only
confirm that the new block runs clean on a real page: no throw, `Player`
reachable, no reload on `controllerchange` with no prior controller, app still
rendering. The worker behaviour itself is covered by the tests, and T-137's own
proof that the worker is alive came from real iOS Safari.

## T-136: a sync error outlived the failure that caused it (v175, 2026-12-20)

Run 24 found **"Error on messages: Failed to fetch"** still sitting on Backup &
Sync long after one dropped poll, with every poll since having worked. The
screen a member opens to ask *is my data safe?* was answering with something
that had stopped being true minutes earlier.

**`recordSyncError()` had no other half.** Nothing was wrong with recording the
failure — that store exists so a member can ask why, and `console.warn` is
invisible on a phone. What was missing is that **a later success for the same
table is proof the failure is over**, and the only code acting on that was the
generic `pushRows`/`pushReplace`/`tidy` paths, each with its own inline
`delete SYNC_STATE.errors[table]`. Every hand-written push and pull in the file
recorded and never cleared.

So messages was not a special case — it is just where a member notices, because
a poll that fails once and then works is an ordinary day.

### The fix: one function, because of the exception

`clearSyncError(table)`, beside `recordSyncError`, and the five inline deletes
now call it. One function rather than six more `delete`s because there is a rule
to keep: **a table still holding a row the server set aside keeps its message.**
That message is not about the last request — it is about a record still stuck on
this phone, and it is the only place anyone can see that. The other rows in the
same table go on pushing fine, so a success says nothing about it. That
exemption used to live inline at the `pushRows` success and nowhere else.

Called on the success path of: `fetchMessages`, `pushMessage`, `pushCoachNote`
(including the `23505` duplicate, which means a previous attempt *did* land),
`pushPreferences`, `pushHealthProfile`, `clearDeletedCompletions`,
`pushSessionNotes`, and a `drainSyncQueue` pass that got all the way through.

### Two more faces of the same cause, found while fixing it

Chris asked for T-136, which is `messages`. Checking the other call sites turned
up the identical lie in two further shapes, both fixed here, both now pinned:

**`setItemOrRecord` never cleared `"device storage"`.** A phone that was full
this morning and has had its camera roll cleared out since would still be
reported as a phone with a storage problem, for ever. A write that works now
disproves the last one that did not.

**`pushStore` recorded under one key and cleared under another.** Its catch
records under `name`, the STORE name — which is right, since the dirty list on
Backup & Sync is written in store names. But the generic push paths clear under
the TABLE name, and for **five of the seven stores those differ**:
`dailyStats`/`daily_stats`, `myHabits`/`member_habits`,
`savedWorkouts`/`saved_workouts`, `showcasedPRs`/`showcased_prs`,
`benchmarkResults`/`benchmark_results`. An exception during one of those left a
message no success could ever reach — T-136 again, wearing a different key
rather than missing one. Split into a four-line `pushStore` wrapper over
`pushStoreOnce`, so one place knows the rule; `PUSH_HELD` passes through
untouched, because a push waiting to be allowed up has not succeeded.

### The harness had a blind side

`FAIL_TABLE` in `mock-supabase.js` only failed **reads** — the check sat after
the insert/delete branches in `then` and nowhere near `upsert` or
`maybeSingle`, so a test could make a poll fail but not a send. A table that is
unreachable is unreachable in both directions, and the missing half is exactly
the half T-136's push paths needed. It now fails writes too, and an insert
against a failing table no longer lands its rows and errors only on the reply.
The two existing `FAIL_TABLE` tests were re-run unchanged and still pass.

### A correct pin that broke on the rename

`a-deleted-workout-stays-deleted.test.js` slices source from
`"async function pushStore("`, which after the split stops at the end of the
four-line wrapper — a pin that would have gone on passing while looking at the
wrong function. Repointed at `pushStoreOnce`, and proved still live: removing
the `clearDeletedCompletions` call from the body fails it, along with six
behavioural checks.

### Verified

`tests/sync/an-error-that-is-over-stops-being-shown.test.js` — 21 checks,
**10 fail on pre-fix**, driving the real `sync.js` against the mock server.
Each guard then proved on its own: dropping the set-aside exemption fails 1,
making the clear global instead of per-table fails 1, `fetchMessages` not
clearing fails 4, `pushMessage` not clearing fails 1, the `pushStore` wrapper
not clearing fails 2, the wrapper clearing on `PUSH_HELD` fails 1,
`setItemOrRecord` not clearing fails 1.

One of its own checks failed first for a reason that was **the test's fault, not
the code's**: the `dailyStats` fixture was `{}` where that store holds an array,
so `toRows` threw and the push genuinely failed with a fresh exception. A real
row now, deliberately not an empty list — an empty list short-circuits inside
`pushRows` and never reaches the server, which would make the check pass with
nothing having been pushed.

Confirmed in a real browser on the real `syncDiagnosticsText()`: record →
`Error on messages: Failed to fetch`; clear → `Errors this session: none
recorded yet`; with a set-aside row present the message is kept; with it gone
the message clears.

## T-139: the overview opened on work that was already done (v176, 2026-12-21)

Tap "Block 3 of 5" mid-workout and the sheet opened at the top of the list,
which is where the blocks you have **finished** are. The one you are on was
below the fold. Measured on the live code at 320×568 on QUADS/GLUTES, a real
five-block workout: block 3 clipped by **18px**, block 4 by **165px**, block 5
by **375px**. Run 24 measured 65px at 320 and 17px at 375 on a different
workout; the exact number depends on how the exercise names wrap, which is also
why the clip shrinks faster than the card grows between the two sizes.

Not a T-129 regression — the timer-screen pill opens the same sheet through the
same function, and did before the transition pill was wired up.

The sheet exists for **"the shape of what is left"** — its own comment says so,
and opening it on what is already done is the opposite. So
`scrollOverviewToCurrent()` brings the current block to the top of the list,
with everything still to come below it and a 28px sliver of the block before it
still showing, so the sheet reads as scrollable rather than as if it starts
there. That sliver is the T-89 lesson: content clipped with nothing on screen
saying it is there reads as a broken button.

**It does nothing when the current block is already whole on screen.** Block 1
always is, and at 375×812 so were blocks 1–4 of that workout — `scrollTop`
stayed 0 and the sheet opened exactly as before. Scrolling then would push the
workout's title off the top for no gain, which is a second bug rather than half
a fix.

**After `showOverlay()`, and that is not a detail.** A card that is
`display:none` has no scroll box: the write is dropped and the browser puts its
own remembered offset back when the card is shown. The same one-line fix
written a line too early sat in `openNotebook()` for months doing nothing, and
it is what made T-89 hard to see. `showOverlay()` also ends by resetting the
scroll to 0, so this has to come after that too or it is undone.

No special case for a block taller than the card: such a block is never
"already whole on screen", so it top-aligns, which shows its first moves rather
than scrolling past them to reach its end. The browser clamps the result, so
the last block simply goes as far as the sheet goes — measured at 320: blocks 4
and 5 both stop at `scrollTop` 395 and are fully visible there.

### The player runner could not fail

Found writing this test, and it is the bigger finding. `tests/player/run.sh`
was `"$JSC" "$f" || fail=1` — jsc's exit code and nothing else. A test file
prints its own PASS/FAIL lines and then exits 0 whatever they said. **Measured:
the T-139 fix removed from app.js, nine checks failing on screen, and the suite
printed "all passing" and exited 0.**

That is the same hole the sync runner's comments describe being burned by twice,
and worse here than a plain missing check: every player test written before
today was only ever verified by a person reading the output. The sync runner's
guards were paid for once already, so they are now in this one too — count the
`^  FAIL  ` and `^  PASS  ` PREFIXES, refuse a file that threw part way, refuse
a file that ran no checks at all. Proved both ways: with the fix removed it
reports "9 failing" and exits 1; with it in place, "all passing", exit 0.

### Verified

`tests/player/the-overview-opens-where-you-are.test.js` — 13 checks, **8 fail
on pre-fix**, lifting the real `openWorkoutOverview` and `scrollOverviewToCurrent`
and running them against a small layout model. The model reproduces the two
things that make this subtle: a hidden card ignores a `scrollTop` write and is
reset to 0 when shown, and `getBoundingClientRect` answers relative to the card
after scrolling. `OVERVIEW_PEEK` is lifted from app.js rather than copied, so a
change to it shows up here instead of being absorbed by a stand-in — the
mistake `transition-thumbnails.test.js` made in T-132.

Two of my own fixtures were wrong first and had to be rebuilt: four 150px
blocks fit inside a 466 card, so the very first check passed on the UNFIXED
code. Heights are now chosen to reproduce the measured clips, with a comment
saying they are constructed rather than live.

Each guard then proved on its own: no peek fails 3, dropping the
already-on-screen guard fails 1, scrolling the minimum to uncover the block
instead of to the top fails 4, calling it a line too early (the T-89 trap)
fails 10, removing the call fails 9.

Then measured in a real browser on real content at both sizes, with
`Player.index` walked through the app's own phase list rather than stubbed —
the table above is from that run. One artifact worth knowing if the screenshot
is ever revisited: setting `Player.index` directly does not re-render the block
pill, so it read "Block 1 of 5" behind a sheet correctly showing block 3. That
is the fixture, not the app.
