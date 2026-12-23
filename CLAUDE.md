# Burn Club

Static fitness PWA. Member app at the repo root, plus `admin/` and `staff/`.
Deployed to GitHub Pages, served at **https://burnclub.fit** (the `CNAME`
file). The old `https://burnclub.github.io/burn-club/` 301s there, path
preserved — but a device that still has the service worker registered on the
github.io origin stays on that origin, because the worker answers the
navigation before the redirect is ever seen. Origins are separate storage:
own cache, own session, own push subscription. Test on burnclub.fit. Backed by
Supabase. Owner: Chris. Partner: Kelly Yager. Target: ship before the
**March 2027 challenge**.

## Read these first

- **`BACKLOG.md`** — everything known-but-not-done. Check it before starting
  work, and **add to it the moment something is noticed**, even mid-task.
  Capturing an item is not committing to fix it. A thing Chris mentions in
  passing goes here rather than getting lost.
- **`NOTES.md`** — the working log, chronological and long. It holds the *why*
  behind what `BACKLOG.md` only names. Append; do not restructure it.

**The ship bar:** a member can use the app the way it is meant to be used,
without it breaking. Not "no bugs" — no breakage in normal use.

## Deploying

- **Always ask Chris before pushing.** A push publishes to GitHub Pages.
- **Bump `CACHE` in `sw.js` on every member-app deploy.** Without it members
  keep the old files.
- **Verify the deploy, not just the push.** Hash the live files against local
  (~45s for the CDN to catch up). A successful push is not a successful
  deploy.
- An open page checks for a new version when it comes back to the
  foreground (throttled to once a minute), and reloads itself once the new
  worker takes over — but **never during a workout**, and never on a first
  visit. Changed in v174; before that nothing called `registration.update()`
  and the lag for an open tab was one navigation.

## Git

- **Never `git add -A`.** Stage files explicitly, by name.
- **Never stage `My Song.band/`.**
- Check the tracked-file count after staging; it should move by exactly the
  number of files you added.
- The repo is **public**. The Desktop is iCloud-synced and has corrupted
  `.git/index` before — if that happens, look for an `index 2` file rather
  than panicking.

## Testing

- **Demo data hides the bugs that matter.** A demo profile never pulls from
  the server, so whole classes of sync bug are structurally invisible. Ten
  backend bugs so far were visible only on a real signed-in account.
- **Write the check as a test that FAILS on the old code first.** A test
  written after a fix proves only that it still passes.
- `tests/sync/run.sh` — ~80 files, jsc, no DOM.
- `tests/player/run.sh` — DOM-dependent player code. These extract the real
  function out of `app.js` by name rather than copying it, so they cannot go
  green against a function that has since changed. Keep that property.
- The local server serves stale files; confirm the page is running new code
  before trusting any result.

## Boundaries

- Never ask for or handle the service_role key, the database password, SMTP
  credentials, or Chris's account login. The publishable key and URL are
  public and fine.
- **SQL goes to Chris inline in ```sql blocks** — he runs it himself as
  postgres. RLS correctly blocks reading his rows.
- Never create accounts or make purchases. Never type a password.
- **Cosmetic work must not change how the app functions.**
- Never call `switchMemberProfile('chris-v')` on the live site while someone
  is signed in.
- "Dirty queue empty" after a live test means **already pushed**, not
  **nothing pending**.
