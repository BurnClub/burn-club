# Burn Club — backlog

Everything known-but-not-done, in one place. `NOTES.md` is the working log and
explains *why* for each of these; this file is the index, so it stays short.

**The ship bar (Chris, 2026-12-16):** a member can use the app the way it is
meant to be used, without it breaking. Not "no bugs" — no breakage in normal
use.

Add to this the moment something is noticed, even mid-task. Capturing is not
committing to fix it.

---

## Blocks ship

_Nothing currently. The iOS zoom (six fields) was fixed at v158 by the 16px
field floor at the end of `style.css`._

- [x] **FIXED v158 — iOS zoomed on focus and never zoomed back.**
      `.session-note-input` is 13px; iOS auto-zooms any input under 16px.
      Surviving a reload is what makes it ship-blocking — the member is stuck
      with both screen edges cut off. Fix the font-size, **not** the viewport:
      `index.html:5` deliberately allows pinch-zoom and must keep allowing it.
      **Now confirmed to be six inputs, not one** (checked 2026-12-16, table
      below): the finish-screen note, the check-in note, the weight boxes on
      superset/EMOM/AMRAP rows, the custom-habit field, the message composer
      and the exercise-swap search. The check-in note and the swap search are
      the ones members hit most. Fix the token on all six in one pass, and
      deal with the guard trap described below rather than patching each.

## Design changes Chris has asked for (2026-12-16)

Raised in conversation, not yet scheduled. **Cosmetic work must not change how
the app functions** — these are all appearance, and none should alter
behaviour.

- [x] **DONE v159 — profile menu buttons are white.** Seen on the
      device 2026-12-16: **nine** full-width solid-blue bars stacked one after
      another, white text, right chevron — Appearance, Notifications, Workout
      Sounds, Daily Check-In, Change Password, My Health Profile, Invite a
      Friend, Help & Support, Log Out. That is a whole screen of blue slabs,
      which is why it reads as heavy. White rows with a divider would match
      the rest of the app and let the chevron do the work. `.settings-row`,
      `index.html:1264` and siblings. Note Log Out is one of the nine — keep
      it visually distinct from the eight benign ones once they go white, so
      it is not easier to hit by accident.
- [x] **DONE v159 — Appearance is inline.** Chris chose a three-way control
      (Light / Dark / Match my phone) over a two-state toggle, because the app
      genuinely follows the phone and a toggle would have dropped that. The
      overlay is gone entirely. Original note follows.
- [x] ~~Collapse the Appearance card to a single light/dark toggle.~~ Today it
      is a row that opens a whole overlay (`#open-appearance-btn` ->
      `#appearance-overlay`, `index.html:1264` / `1357`). Chris wants the
      switch inline on the profile page, not a screen of its own. Check what
      else that overlay currently holds before deleting it.
- [x] **FIXED v158 — message composer was half-width.** It was a bug, not a
      design gap. `index.html:1039` is
      `<input type="text" id="thread-input">` with **no class**. The styling
      rule is `.thread-input` (style.css:4415), a class selector, so it has
      never matched. Confirmed live: `el.matches(".thread-input")` is `false`,
      and the element computes `flex-grow: 0`, `border-radius: 0`,
      `padding: 1px 2px`, `font-size: 13.33px` — a raw unstyled browser input.
      Adding the class gives `flex-grow: 1`, `border-radius: 999px`,
      `padding: 12px 16px`. **The missing `flex: 1` is the half-width.**
      Fixed by adding `class="thread-input"` to the element; the 16px floor
      took the font size. **Not yet seen by eye** — guest entry is hidden and
      I cannot sign in, so it is verified by computed values only. Look at it
      on the device next time someone is signed in. The Apple-Messages
      styling below is still open and sits on top of this.
- [x] **DONE v164 — composer restyled to the Apple Messages shape.** Send
      control moved inside the field at its right edge, outline 2px
      periwinkle -> 1px neutral, field spans the full row (84% -> 100%),
      glyph is an up arrow with an aria-label it never had. CSS-only; the
      markup was left alone. **The "+" button was deliberately NOT built** —
      `messages` is `body text` with no media column anywhere in the stack,
      so it would be a control that does nothing. **Chris decided 2026-12-18:
      leave it out until attachments exist** — so if photo attachments are ever
      built, the "+" is part of that work, not a separate styling job. Do not
      re-raise this as a gap against the reference; the deviation is deliberate.
      Original note follows.
- [x] ~~Message composer styling; match Apple Messages.~~
      `.thread-composer` / `.thread-input` / `.thread-send-btn`
      (`style.css:4414-4423`). Target, from the reference Chris supplied:
      a full-width pill-shaped field spanning nearly the whole row; the send
      control a **small circular arrow button sitting inside the field at its
      right edge**, not a large separate button beside it; a "+" button
      outside the field on the left; generous left padding on the text.
      Note `.thread-input` is also on the sub-16px zoom list above — fix both
      in one pass.
- [x] **DONE v160 — notebook rules removed, type cut to four roles.**
      Red margin rule and paper colour kept. Seventeen text styles became
      four; the PR badge was found to have never been readable (1.37:1) and
      is fixed. Details in NOTES.md. Original note follows.
- [x] ~~Notebook: remove the horizontal rules.~~ Too busy. **Keep** the red
      vertical margin rule and the paper colour. `.notebook` and the ruled
      background around `style.css:5135-5146`.
- [x] **DONE v160 — notebook typography.** Note for the record: there are
      only TWO font weights in the app (400/700), not four. What read as four
      was seventeen distinct text styles. Original note follows.
- [x] ~~Notebook typography: fewer weights and sizes.~~ Chris counts four
      weights, several sizes and some all-caps on one page, and wants a
      simpler system where the hierarchy is obvious at a glance. **These two
      are one job:** `style.css:244` locks `.notebook-content *` to a 25px
      baseline with `!important` *because* of the ruled lines. Removing the
      rules removes the reason for the lock, which is what is currently
      forcing the type into a rigid grid. Do the lines first, then the type.
      Worth deciding the scale once and reusing it — the same four-weight
      sprawl likely exists elsewhere.

## Needs verifying before it can be rated

Severity unknown. Do not guess — these are read off the CSS, not observed.

- [x] **Four more sub-16px inputs.** CLOSED 2026-12-17 — superseded by the
      v158 global field floor, which raised every text field at once rather
      than one at a time. Measured on live: 35 text fields, none under 16px,
      none above (so the floor shrinks nothing). Six were found in the end,
      not four — `.swap-picker-search` was never on this list and was only
      caught by measuring computed values instead of grepping selector names.
      Floor re-confirmed present on live at v160.
- [x] **Blank-video fix on a real device.** DONE 2026-12-16, 9:52-9:54 PM on
      v157 (version confirmed in diagnostics first). Sets 1, 2 and 3 of the
      Band Pull Aparts superset each played, three visibly different frames.
      This is the exact sequence that showed a flat blue panel on v156.
- [x] **RATED v162 — blank video on other block kinds: covered.**
      `showDemoVideo` is the only code that touches `video.dataset.url`, and
      every path reaches it, so there is no second reset to go wrong. Note the
      original assumption was backwards: the SUPERSET is the odd one out
      (per-row buttons); the other kinds use the persistent panel. New test
      `tests/player/the-panel-video-comes-back.test.js` drives that panel path
      and fails on purpose with the fix stripped. Residual: DOM stub, so a
      phone pass on one non-superset block would close it fully.
- [x] **RATED v162 — `Online: no` was real, and the finding is a better one.**
      Not a network bug. `navigator.onLine` reports the network INTERFACE, not
      reachability, so `authDiagnostics()` could print "Online: no" directly
      under "Server reachable: yes (HTTP 200)" — self-contradicting, in the
      panel someone reads when already confused. The line now defers to the
      probe above it; the app.js fallback is relabelled "Online (browser
      flag)" and uses strict `=== false` like every behavioural path.
      All three branches verified end-to-end. **No longer needs a phone.**

## Known, not ship-blocking

- [x] **DONE v161 — specificity sweep run.** Found two more already-live
      bugs, both fixed: the group-message sender name rendered identical to
      the message text (`.msg-bubble p` beat `.msg-sender`), and the
      "workout no longer on your programme" card had no title — heading and
      note were pixel-identical (`.circuit-card p` beat both). A fossil
      `!important` on `.msg-sender` margin showed someone had hit this before
      and only beaten it on one property. Verified by diffing computed styles
      for all 2,021 elements with animations frozen: exactly three changed.
      Sweep now reports zero. Parser kept at `tools/css-specificity-parser.py`
      — worth re-running after any big CSS change. Detail in NOTES.md.
- [ ] **A deleted completion comes back.** `sync.js:576` keeps any local
      completion the server lacks and re-queues it to push. Correct for a
      failed push, wrong for a deliberate delete — so a row deleted in SQL
      returns on that device's next pull. Members cannot delete completions
      today, so this bites support and cleanup, not members. Clear the device
      (sign out) before deleting server-side.
- [x] **DONE v162 — "lb lb" fixed.** The rest card had both a `placeholder="lb"`
      and a `.rest-log-unit` span. Placeholder dropped; the span names the unit.
- [x] **DONE v162 — units standardised on "lbs".** Four of the five places
      already said "lbs"; only the rest card said "lb". The EMOM field keeps
      its "lbs" PLACEHOLDER on purpose — it has a "Weight used" label and no
      unit span, so there the placeholder is the only unit label.
- [x] **DONE v164 — in-workout thumbnails show real frames.** Cause was a
      single missing media fragment: the superset row rendered
      `src="...mp4"` while every other thumbnail renders `src="...mp4#t=2"`.
      Frame 0 on these clips is the LOGO CROSSFADE, not footage, which is why
      the intro screens (which seek) looked right and the running workout did
      not. Strictly it renders the logo rather than black — black is just how
      it reads on the darker clips. Measured before: both rows at
      `currentTime: 0`; after: both at 2. Bench press is the worst clip, still
      the logo at t=1, which is why the established fragment is t=2.
      Bandwidth: the seek costs ~1 MB a row against ~85 KB for bare metadata.
      Accepted rather than lazy-loaded, because a superset list is 2-6 rows and
      every REACHABLE one is 2 — all on screen at once, so an observer would
      defer nothing. Make it lazy if a long superset ever becomes reachable.
- [x] **RATED + FIXED v162 — the EMOM intro never disagreed.** Both paths read
      the same object and the same library field; the data has no duplicate or
      missing entries. The real cause: a thumbnail that FAILS TO LOAD renders
      the identical quiet box to an exercise with no clip (deliberate, per the
      CSS note) — so a transient fetch failure read as "no demo", then the
      player loaded the clip fine. The look stays; the thumbnail now retries
      once before giving up. Detail in NOTES.md.
- [x] **DONE v162 — superset sticky overlap.** Same cause as the EMOM weight
      field (sticky `bottom:0` resolves against the padding box); the old
      comment predicted it and called it harmless, which held at 2 moves and
      failed at 3. Both phases now share the fix. 3 moves: 21px -> 0.
- [x] **CLOSED 2026-12-18 — no overlap left to fix, and no design call needed.**
      Chased both residuals properly instead of reclaiming height from the
      375px video. Findings:
      * ~~**The eight 6-move supersets are unreachable.**~~ **WRONG — see the
        reopened item below.** They are unreachable *from Chris's account*,
        which is what I actually measured, but I wrote it as if it were true
        of everyone.
      * **The EMOM two-line name is fixed.** With the longest label reachable
        today ("Bulgarian Split Squats — Right Leg") the weight field clears
        the sticky button by 28px. The v162 padding move handled it.
      * **Threshold, for when someone authors something longer:** the name
        fits at 3 lines with 7px to spare and overlaps by 17px at 4. Four
        lines needs ~63 characters — the longest library name (51) plus a
        cue. Nothing today reaches it.
      * Even that synthetic 4-line case **scrolls clear by 28px**, which is
        the same ordinary sticky-footer behaviour as the workout detail
        screen. Not a trap.
      Do not reopen this by shrinking the demo video; it would cost the demo
      on exactly the screens that rely on the persistent panel (and the
      superset screen does use it — the "supersets get per-row play buttons"
      note elsewhere is wrong, measured 2026-12-18: zero row play buttons,
      panel loaded and playing).
- [ ] **REOPENED 2026-12-19 — the 6-move superset work screen, on a device.**
      I closed this on 12-18 saying the eight 6-move supersets were
      unreachable. That was measured against `burn-club` (Chris's program) and
      stated as though it were general. It is not: `programId
      fit-functional-test-week-1792947605130` is **Jordan Tester's** program,
      so all eight are fully reachable by the tester account, and by anyone
      else put on that program. Jordan's 48 circuits hold 96 two-move
      supersets, 48 three-move and 8 six-move.
      What is actually known: 3-move clears the sticky "Set done" button by
      42px at 375x812 (measured 12-18 on Chris's Leg Day). 6-move has never
      been measured or looked at. Handed to tester run 23 on a real device —
      do not re-close this on my own reasoning a second time.
- [x] **DONE v162 — badge contrast, and there were TWO.** The backlog named
      the health-profile badge; the unread message count badge had the same
      white-on---danger 3.09:1. New `--danger-badge: var(--persimmon-700)`,
      white on it = 5.32:1. `--danger` is unchanged so the 9px nav dot (no
      text) keeps its look. The 2026-11-28 pass had measured --danger AS text
      and never white ON it.
- [x] **DONE v164 — Log Out asks first.** Reuses the existing skip-confirm
      overlay pattern, so no new CSS. The question names the CONSEQUENCE
      rather than saying "are you sure", because the consequence is the part
      nobody expects: the tap takes the member's data off the device as well
      as ending the session. Which of the two happens is read from
      `pendingOnThisDevice()` (extracted from `forgetThisDeviceOnSignOut` so
      the dialog and the sweep cannot drift) — "removed from this device, it
      stays on the server" when nothing is outstanding, "kept on this device"
      when something has not synced. Covered by
      `tests/sync/the-logout-dialog-tells-the-truth.test.js`, which pins the
      agreement rather than either value, and was verified to fail when the
      sweep is made to ignore the queue.
      Nit left alone: "Stay Signed In" wraps to two lines on the ghost button.
- [x] **DONE v166 — `saveBenchmarkScore` no longer depends on a hidden
      button.** Investigated first: NO route to a duplicate was reachable.
      The handler is synchronous so the `display:none` always lands before a
      second tap; the score section is only ever built by `finish()`, which
      is the one and only way onto that screen; and the button is not in a
      form, so Enter cannot reach it. So this was a latent fragility, not a
      live bug — a CSS property doing the job of a flag.
      Fixed anyway, on the finish-once (T-77) precedent: a benchmark result
      is a row the member sees in Progress and CANNOT delete, so its guard
      should not rest on a stylesheet rule staying written the way it is.
      `benchmarkScoreSaved` is reset per finish, so a later attempt at the
      same benchmark still scores. Covered by
      `tests/sync/benchmark-score-saves-once.test.js` — 8 of its 10 checks
      fail against the pre-fix app.js.
- [x] **CLOSED v172 — `saveBenchmarkLog` needed no fix, and that is the
      finding.** It is already protected, just not by a flag:
      `closeBenchmarkLog()` nulls `benchmarkLogId` synchronously, and the save
      opens by looking the benchmark up by that id and returning when it finds
      nothing. The state reset IS the guard. Adding a second one would have
      been dead code dressed as caution. Written down and locked instead by
      `tests/sync/benchmark-log-saves-once.test.js` — deleting the
      `benchmarkLogId = null` line fails 6 of its 8 checks, duplicate row
      included.

- [x] **DONE v167 — T-125, a failed message no longer deletes itself.** Unsent
      messages now persist per member and survive both the 15-second poll and a
      reload; a failed bubble is tappable and resends. Retry is a tap, not
      automatic, so a push that actually landed cannot be delivered twice.
      Pinned by `tests/sync/an-unsent-message-is-not-deleted.test.js`.
- [x] **DONE v167 — the player's X.** Centred the glyph on all 20
      `.player-exit` buttons (there was no centring rule at all), de-disced the
      block transition screen to match the work screen, and fixed two things
      shipped since 12-04: a 1px SQUARE border on the bare X in dark mode, and
      the bare X being black-on-dark at 1.34:1.

- [x] **DONE v168 — T-126, links and emails no longer run off the screen.**
      `overflow-wrap: break-word` on `.msg-bubble p` and `.nb-note`, the only
      two places the app displays words it did not write. Measured at 320px by
      toggling the rule through the CSSOM: programme link 29px over -> 0,
      Instagram link 163 -> 0, notebook note 103 -> 0. The tester's email-
      address case did not reproduce at the width I had; the fix covers it but
      that measurement is unconfirmed.

- [x] **DONE v169 — T-127, a workout done early now counts.** Third pass in
      `scheduleCompletionMap()` fills a slot from the week before. Late
      sessions still do not count, deliberately and unchanged: a number the
      member has already read must not move. Bounded to one week back so a
      repeat of the same workout from an earlier block cannot tick a future
      slot. **Chris may want to confirm the early/late asymmetry** — it changes
      a number members see.

- [x] **DONE v170 — T-132, the demo panel no longer sits on the logo.** The
      tester filed it as "suspected, needs autoplay to be refused". It was
      confirmed and more common than that: the `ended` handler set
      `currentTime = 0` deliberately (2026-10-16, to avoid resting on a dark
      final frame) and frame 0 IS the logo, so the panel showed it every time a
      demo played out. Panel now loads at `#t=2` and both resets park on the
      first worthwhile frame. The seek is named (`DEMO_SEEK_SECONDS`,
      `demoClipSrc()`, `resetDemoToFirstGoodFrame()`) because a bare literal in
      two places with nothing connecting them is how v164 missed the panel.
- [x] **DONE v173 — T-135, a slipped comma no longer logs ten times the
      weight.** `22,5,` stored 225 silently and pre-filled it into every
      remaining set. Commas are now stripped only in the two shapes that really
      are separators; anything else is refused. The 2000 cap could never have
      caught it — 225 lb is an ordinary weight. Also corrects
      `weight-box-one-door.test.js:45`, which had **asserted the bug as
      correct** since T-68 and was green the whole time.

- [x] **DONE v172 — the rough edges, run 23.** Four findings, all verified on
      screen. **T-129:** the block intro pill was a `<span>` styled as a button
      with no handler — it pressed and did nothing on every block of every
      workout, and the intro screen was the one place the whole-workout
      overview could not be reached. Now a real button wired to the same
      `openWorkoutOverview`. **T-131:** a rejected weight hid the exercise name
      because the warning landed in the non-wrapping `.rest-log-field`; the row
      is named now and wraps (name width 149 → 149, box moved 0px).
      **T-133:** "Stay Signed In" is the solid button and "Log Out" the quiet
      one, positions kept — Chris's call — and the 4px shortfall that wrapped
      the label is gone. **T-134:** `activityType` and `distanceUnit` are
      `esc()`'d in the cardio log.

- [x] **DONE v171 — T-128, the feed invents nobody.** `feedForCurrentMember()`
      returns nothing for a real session and keeps the seed for demo. The "no
      programId, so show everything" fallback went too — it could only fire for
      a member with no programme and showed them the invented rows. Chris's
      call: panel stays empty until closer to go-live, but with one quiet
      line ("Nothing yet.", 4.61:1 on the peach card) rather than a blank box.
      **Still open for go-live: decide what notifications belong in Community
      Buzz and the Activity Feed.**

## Waiting on a real coach login (cannot test from here)

- [ ] T-112 server half, T-110 coach side, T-122 / T-123 / T-124 — all
      harness-verified only, never exercised against a real admin session.

## Chris's decisions — parked, need a call

- [ ] **T-121: activities cannot be deleted.** Intended, or a gap?
- [ ] **A real `unit` field + migration.** Server rows carry "undefined" in
      titles today; the display patch hides it rather than fixing the data.
- [ ] **AMRAP / EMOM demo video and poster images** — commission or skip?
- [ ] **The whole-workout overview button.** Note that a "BLOCK n OF 5 ▾"
      picker and a pre-start breakdown screen already exist — decide whether
      this is still wanted on top of those.

## Housekeeping

- [ ] Phone script 5 — first open after a deploy, and home-screen install.
- [ ] Leftover test rows:
      `delete from lifts where completion_client_id = 'local-1796929172567';`
      `delete from completions where client_id = 'local-1796929172567';`
- [ ] Two `pg_policies` RLS queries still unrun.
- [ ] **Optional:** call `registration.update()` on `visibilitychange` so an
      open tab picks up a new build. Today an open page never self-updates;
      the lag is one navigation.

- [ ] **`data.js` and `admin/data.js` have diverged by 140 circuits** (59 only
      in root, 81 only in admin; noticed 2026-12-17 while loading Chris's test
      workout). **NO LONGER HARMLESS (2026-12-23):** the member app now reads
      workouts from the database, which is generated from `admin/data.js`, so
      the two files disagreeing is a live question rather than a tidiness one.
      The 19 PUBLISHABLE circuits on `burn-club` were reconciled and are all
      seeded; the rest of the divergence is drafts, `-copy-` duplicates and
      `tmb-*` structured workouts. Was: harmless because the member app reads
      root `data.js` and never fetches workouts from the server. But `supabase/README.md` says the
      seed is generated from `admin/data.js` so "the database can't disagree
      with the app" — which is no longer true for those 140. Decide whether the
      two are meant to be one file, or whether admin is simply a superset and
      the README should say so.
- [ ] **Delete the test workouts from `data.js`** once Chris has done them
      and we have what we need: `chris-test-2026-12-18` (upper, done
      12-18) and `chris-test-2026-12-19` (legs). Both are visible to
      everyone on `burn-club`.
- [ ] **Film clips for `sissy-squat` and `barbell-hip-thrusts`.** Both are
      in the 12-19 leg workout and both show the quiet "No demo" box.
      `sissy-squat` was added to the library 2026-12-18 and has never had
      one; `barbell-hip-thrusts` predates it. The filename IS the id, so
      they want to be `sissy-squat.mp4` and `barbell-hip-thrusts.mp4`.

- [ ] **Link the privacy policy and terms from the app.** `privacy.html` and
      `terms.html` now exist at the repo root and are served from Pages, but
      nothing in the app points at them. They want a line on the login screen
      and a row in Profile. Touches `index.html`, so it needs a `CACHE` bump.
- [ ] **Replace the Payment section of `terms.html` when pricing is decided.**
      It currently says, truthfully, that Burn Club is free to invited
      members while in testing and that terms will be published here before
      anyone is asked to pay. That is publishable as it stands, but it stops
      being true the day a price exists.
- [ ] **The join page does not say who invited you.** `join.html` shows a
      neutral "You've been invited" badge because the referral code is just
      the member's name with the spaces stripped (`referralCodeFor` in
      `app.js`), so `KELLYYAGER-BURN` cannot be turned back into "Kelly
      Yager". Naming the referrer is the single biggest conversion lever on
      a referral page. Fix by changing the code format to carry a display
      name, or by adding a `security definer` function that maps a code to
      one first name. The code is also guessable and not unique, so it is
      an identifier for admin's benefit, not a token.
- [ ] **Publishing a workout is not atomic.** `publishCircuitToServer` in
      `admin/app.js` writes the workout, clears its blocks, then writes blocks
      and exercises - four round trips, so a save interrupted part way leaves a
      workout with no blocks. Chris's call 2026-12-25: cope with it rather than
      fix the root, because the fix is a plpgsql function and there is no
      Postgres on this machine to test one against. The coping is real and
      tested - the member app skips a blockless workout and keeps the copy it
      already has, and admin alerts that the save did not reach members - but it
      is coping. Doing this in ONE statement (a `publish_workout(jsonb)` RPC)
      removes the failure mode entirely. Wants a throwaway Supabase project to
      test against first; handing over server-side code that has never been run
      is what cost a day on the Edge Functions.

- [ ] **Two Edge Functions now share a copy-pasted staff gate.** `invite-member`
      and `send-push` each carry their own copy of the CORS + `is_staff()`
      check, because a function deployed through the dashboard is standalone
      and there is no shared module to import. A hole fixed in one would
      remain in the other. Both files say so in a comment. **Before a third
      function is written, extract the gate to a shared import rather than
      copying it a third time.**
      Still waiting on this pattern: the **Garmin webhook** (Starter access is
      push-only — Garmin POSTs to a URL we own) and the **Shopify checkout**.
      Done so far: admin invites (2026-12-22) and push notifications
      (2026-12-22).
- [ ] **Trial mechanics are a project, blocked on the purchase destination.**
      `join.html` captures a request and Kelly creates the account by hand.
      Automating it means self-signup, trial state on the member record,
      access gating and expiry behaviour — and all of those encode decisions
      that depend on where someone buys. Do not build it before that is
      settled. One decision to hold to regardless: **never hard-delete a
      lapsed trial account**, because people convert on the sunk cost of
      what they already logged.
- [ ] **A real invite has still never been sent.** `invite-member` carried the
      same `getUser()` bug as `send-push` (fixed and redeployed 2026-12-23), so
      admin invites could never have worked - every probe against that gate was
      a negative one, which is exactly how the bug survived. The fix is live but
      unproven: nothing has gone through it. Send one real invite and watch it
      land. It also exercises the `is_staff()` read path on `trial_requests`,
      unverified since the day it was built.
- [ ] **`push_subscriptions` has no migration file.** Every other table in this
      project has a numbered file in `supabase/`. This one was handed to Chris
      inline in chat on 2026-12-22 and run, so the live schema exists only in a
      conversation transcript — nothing in the repo records what the table is.
      Write `supabase/36-push-subscriptions.sql` from the live schema, to match
      what is actually there rather than what was intended.
- [ ] **`pushToMember` swallows the one failure worth seeing.** It warns only on
      a non-OK status (`admin/app.js:8181`), so `{"ok":true,"sent":0}` — a 200
      meaning "sent to nobody, no device registered" — logs absolutely nothing.
      That is the single most likely push failure and it is invisible in the
      admin console. Log the response body, not just the status.
      Proven on 2026-12-23: getting push working meant reading the body on every
      attempt, and the only way to see it was a hand-pasted console snippet.
      Five distinct failures hid behind an identical silent 500.
- [x] **DONE 2026-12-23.** **The committed `03-seed-content.sql` is stale, and the README describes a
      different seed again.** Regenerating from today's `admin/data.js` changes
      923 lines: the README says 663 exercises / 185 workouts, the committed
      file is something else, and the generator now emits 689 / 193. So the
      repo has three different ideas of what the content seed is, and nobody
      knows which of them the live database holds. Regenerate and record the
      counts whenever `admin/data.js` changes - the generator is cheap and
      deterministic, so a stale output is pure risk.
- [ ] **The seed upserts but never deletes.** `03-seed-content.sql` is
      idempotent by upsert, which keeps re-running safe, but a row that stops
      being generated is never removed - comparing the old and new seeds shows
      ~19 ids (folders like `ff-home-week-1`..`8`, `tmb-week-1`) that the
      generator no longer emits and which would survive in the database
      forever. **THE MEMBER APP NOW READS THOSE TABLES (2026-12-23)**, so this
      has gone from theoretical to live: an orphan folder or workout the
      generator stopped emitting is still sitting in the database the member
      app queries. The read path only pulls a member's own program and skips
      anything unpublishable, which contains it for now - but that is a
      coincidence of the filters, not a guarantee. Needs either a delete pass scoped
      to generated ids, or an explicit decision to leave orphans.
- [x] **DONE 2026-12-23** - `circuitMeta()` prefers an authored subtitle and
      derives only as a fallback; 115 carried into `AUTHORED_META`. The rounding
      was a real bug and was fixed separately (78 workouts now state their true
      length). Original note below.
- [x] **Derived `meta` will relabel some workouts when the database drives it.**
      `estimateCircuitMinutes` rounds to the nearest 5 minutes, which is right
      for a workout built from sets but wrong for a block that IS a duration.
      The Gauntlet is a 12-minute AMRAP (720s, exact) and derives as **"10 min
      - Glutes & Hamstrings"** against its authored **"12 min - Full Body -
      Benchmark"**. Both halves move: the rounding loses the exact 12, and
      deriveWorkoutFocus reads the body-part tags rather than the authored
      "Full Body".
      This inconsistency already exists - anything Kelly publishes through
      admin gets the derived string today, and only hand-authored entries in
      data.js carry an authored one. Moving to the database makes everything
      consistent, but it does change what a member reads on that card.
      Options: round up when every block carries its own clock; or store the
      authored meta and derive only when absent. Decide before Phase 1 ships,
      not after a member notices a 12-minute workout calling itself 10.

## The player reads block.exercise.name with no guard (2026-12-26)

`app.js:6080` does `exerciseName: block.exercise.name` with nothing checking
that `block.exercise` exists. When the database round trip dropped the singular
shape, this threw and the Start button did nothing at all - no message, no log
a member could report, just a dead button mid-session at the gym.

The data bug is fixed and the round trip is now exact, so this cannot currently
fire. Left open because the FAILURE MODE is the problem: any future shape
mismatch kills the player silently again. A guard that logs what it got would
turn an hour of diagnosis into one line.

Not fixed now because it changes player behaviour and the player was mid-use.

## Confirm what actually broke the invite (2026-12-26)

`invite-member` returned "Could not check the programme" for every programme in
the dropdown. Fixed-by-assumption with `40-service-role-grants.sql`, but the
privilege listing afterwards showed `service_role` already holding grants nobody
had written, so that migration may have changed nothing.

The function log for that attempt names the real error:
`invite-member: programme lookup failed: <reason>`

Until that is read, the cause is unknown and the migration is belt-and-braces.

## Finish the invite round trip (2026-12-26)

Never completed end to end. `chris@kellyyager.com` was deleted from auth.users
to retest and the retest never ran.

What is still unproven: that `program_id` travels from the admin form through
the function into `members`, and that a brand-new account with no completions,
no history and no cached profile opens onto a programme with workouts. That
last state has never been tested by anyone.

No redeploy needed: the "No program was sent with this invite" message Chris
saw on 12-26 can only come from the guarded build, so the deployed function is
current. The blocker is the programme lookup failing, above.

## Library workouts cannot be selected, so they cannot be moved or copied (2026-12-28)

**FIXED 2026-12-30 (c-next): checkbox + select-all + its own bulk bar, and the Library now sets its own scope so Copy to offers folders instead of inheriting a stale week.**

Chris, mid-way through building the test trial weeks: a workout that lives in a
program cannot be checked from the Library, and without a checkbox there is no
Move to or Copy to.

Confirmed in the code rather than guessed. The select checkbox is rendered in
exactly one place - `admin/app.js:2649`, the circuit table used by the folder,
week and program scopes. The Library shelf pane (`library-shelf-pane`,
`admin/app.js:7429`) renders its rows with no checkbox at all, so
`selectedCircuitIds` is always empty there and the bulk bar has nothing to act
on.

So the Library is browse-only today. Everything needed already exists - the
bulk bar, `confirmTargetFolderModal`, the copy fix from 12-28 - and none of it
is reachable from the one screen that shows every workout at once, which is
exactly the screen you want when gathering workouts from several programs.

Worth doing together with the programme/folder publish gap below: both are
"admin can do it locally but not where it counts".

## Admin cannot create a programme or folder on the server (2026-12-28)

**FIXED 2026-12-30 (c-next): saveProgram and the folder modal publish to `programs` and `folders`, in key order, and deleting a folder deletes it there too.**

Found when every Copy to into a new test programme failed with
`workouts_program_id_fkey`. A programme or folder created in admin exists in
that browser and nowhere else: `admin/app.js` has exactly one write to
`programs` (a DELETE, line 1471) and one read, and **no** `from("folders")` call
at all.

So the publishing loop closed on 12-25 covers workouts but not the two things
every workout points at. Chris had to be handed INSERT statements by hand to get
past it.

This only bites when someone makes a NEW programme, which is rare - which is why
it went unnoticed through the whole of Phase 2. Kelly will hit it the first time
she builds a programme herself, and the error she gets names a foreign key
constraint, which tells her nothing.

The fix is the same shape as `publishCircuitToServer`: upsert the programme and
its folders before the workouts that reference them, and report a failure rather
than swallowing it.

## Deleting a scheduled workout leaves it in the schedule (2026-12-28)

Chris, building the test trial weeks. Deleting a workout from a week folder
removes it from CIRCUITS and from the server `workouts` table, and touches
neither `SCHEDULE_TEMPLATES` nor `schedule_slots`. The scheduled day keeps
pointing at a workout that no longer exists.

`admin/app.js:9893` (bulk delete) deletes the circuit and calls
`deleteCircuitFromServer`, and that is all it does. The database cannot help:
`schedule_slots.workout_slot_id` is plain text with NO foreign key to workouts
(`01-schema.sql`), so there is no cascade to fall back on.

Member-side it degrades rather than crashes - `workoutsForSlot` returns an empty
list and the move-workout sheet falls back to the words "this workout" - but a
scheduled day with nothing behind it is a day the member cannot train.

Fix alongside the publish gap: a delete should clear the slot in both places,
the same way a save now writes to both.

## Structured programmes cannot publish to a member at all (2026-12-28)

Not new, but its cost only became visible today. `pullPublishedWorkouts`
(`sync.js:2180`) returns early for any structured program - "a different shape
and deliberately out of scope" - and the member app reads SCHEDULE_TEMPLATES
from the BUNDLED data.js, never from the server.

So a structured programme created after the last deploy has no schedule the
member app can see, and its workouts are never pulled. Two of Chris's three test
trial weeks are structured, and both would open empty for a member no matter how
many workouts sit correctly in the database.

Only ROLLING programmes work end to end today. That is a planning constraint,
not just a backlog item: the trial weeks have to be rolling, or structured
publishing has to be built before they can ship.

## Admin cannot tell you a workout will be invisible (2026-12-28)

The category bug above was expensive for one reason: nothing failed. Admin said
saved, the server took the rows, the pull fetched them, the diagnostics panel
said "3 for test-week-burn-club" - and the feed showed none of them, because
`category` said structured and the rolling feed excludes that on purpose.

Admin knows both halves at publish time: the workout's category and the
destination programme's schedule_type. It could say "this will not appear in
this programme" at the moment of saving, instead of leaving it to be found on a
phone at midnight.

Worth doing as a general check rather than for this one field - the same silence
would cover a workout with no date in a rolling programme, or no slot in a
structured one.
