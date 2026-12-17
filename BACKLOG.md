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
- [ ] ~~Collapse the Appearance card to a single light/dark toggle.~~ Today it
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
- [ ] **Message composer styling; match Apple Messages.**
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
- [ ] ~~Notebook: remove the horizontal rules.~~ Too busy. **Keep** the red
      vertical margin rule and the paper colour. `.notebook` and the ruled
      background around `style.css:5135-5146`.
- [x] **DONE v160 — notebook typography.** Note for the record: there are
      only TWO font weights in the app (400/700), not four. What read as four
      was seventeen distinct text styles. Original note follows.
- [ ] ~~Notebook typography: fewer weights and sizes.~~ Chris counts four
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
- [ ] **Blank video on other block kinds.** Only the superset path was
      observed. Timed circuit, straight sets and rep ladder use the same
      reset, so the fix should cover them — unconfirmed.
- [ ] **Is `Online: no` real?** Diagnostics reported it on the simulator while
      the network plainly worked. Probably the simulator; needs one look on a
      real iPhone before it is treated as a finding.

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
- [ ] **Duplicated unit label.** An empty rest-card weight box reads "lb lb" —
      the placeholder and the `.rest-log-unit` span both say it (app.js:8208).
      Resolves once a number is typed.
- [ ] **"lb" vs "lbs".** Rest card says one, EMOM weight box the other.
- [ ] **Black in-workout thumbnails.** Move thumbnails render black once the
      workout is running; they show real frames on the block intro screens.
      Same `<video preload="metadata">` family as the fixed bug (app.js:8479).
- [ ] **EMOM intro disagrees with the player** about which exercises have
      video — intro showed the "no video" placeholder for a Burpee whose
      video then played fine.
- [ ] **Sticky "Set done" overlaps the middle move** on first render of a
      3-move superset. Scrolls clear; nothing is permanently hidden.
- [ ] **The "Incomplete" health-profile badge fails contrast.** 3.09:1
      measured 2026-12-16 (needs 4.5:1 for 11px text). `.settings-badge` is
      white on `--danger`; it has its own background, so this never depended
      on the row colour and was NOT introduced by the white-rows change.
      Pre-existing. Darkening `--danger` for this one use, or going to dark
      text on a pale red, would both fix it.
- [ ] **Log Out has no confirmation.** One tap signs out and wipes the
      device ("Your training data was removed from this device"). Recoverable
      — the server keeps everything and signing back in restores it — so this
      is not data loss, but it is one of nine identical blue bars with no
      "are you sure". Observed 2026-12-16.
- [ ] **`saveBenchmarkScore` depends on a hidden button** — fragile, noted
      earlier, not yet reworked.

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
