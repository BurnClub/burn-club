// The Log Out confirmation (2026-12-18) promises one of two things: your data
// is removed from this device, or it is kept here because it has not reached
// the server. It decides by calling pendingOnThisDevice().
//
// The sweep that actually runs on sign-out, forgetThisDeviceOnSignOut(), makes
// the SAME decision. If those two ever disagree, the dialog is lying about the
// consequence it is asking consent for — it would tell a member their work is
// safely on the server while the sweep is about to keep it here, or promise a
// clean device and leave data on it.
//
// That is the invariant this file pins: whatever pendingOnThisDevice() says,
// the sweep must do. Not that each returns some expected value in isolation,
// which is what would let them drift apart while both still "passed".
function check(ok, msg) { print((ok ? "  PASS  " : "  FAIL  ") + msg); }

(async function () {
  onDevice("phone");

  // --- 1. Nothing outstanding: the dialog promises a clean device ---
  loadDirty().forEach(function (n) { clearDirty(n); });
  SYNC_STATE.queue.clear();
  var pendingA = pendingOnThisDevice();
  print("nothing outstanding   pending=" + JSON.stringify(pendingA));
  check(pendingA.length === 0, "pendingOnThisDevice() reports nothing outstanding");

  var sweepA = forgetThisDeviceOnSignOut();
  print("  sweep says           cleared=" + sweepA.cleared + "  kept=" + JSON.stringify(sweepA.kept));
  check(sweepA.kept.length === 0,
        "and the sweep KEEPS NOTHING — the dialog's \"removed from this device\" is true");

  // --- 2. Something still unsynced: the dialog promises it is kept ---
  onDevice("phone");
  markDirty("completions");
  var pendingB = pendingOnThisDevice();
  print("work outstanding      pending=" + JSON.stringify(pendingB));
  check(pendingB.length > 0, "pendingOnThisDevice() reports the unsynced work");

  var sweepB = forgetThisDeviceOnSignOut();
  print("  sweep says           cleared=" + sweepB.cleared + "  kept=" + JSON.stringify(sweepB.kept));
  check(sweepB.cleared === 0 && sweepB.kept.length > 0,
        "and the sweep CLEARS NOTHING — the dialog's \"kept on this device\" is true");

  // --- 3. The agreement itself, which is the thing that must not drift ---
  check(JSON.stringify(sweepB.kept.slice().sort()) === JSON.stringify(pendingB.slice().sort()),
        "the sweep keeps EXACTLY what pendingOnThisDevice() listed");

  // --- 4. Queued-but-not-yet-dirty counts too ---
  // The queue is the other half of the rule. A member who taps Log Out while a
  // push is in flight has work that is not in the dirty set yet.
  onDevice("phone");
  loadDirty().forEach(function (n) { clearDirty(n); });
  SYNC_STATE.queue.clear();
  SYNC_STATE.queue.add("lifts");
  var pendingC = pendingOnThisDevice();
  print("queued only           pending=" + JSON.stringify(pendingC));
  check(pendingC.indexOf("lifts") !== -1,
        "a queued-but-unmarked push still counts as outstanding");
  var sweepC = forgetThisDeviceOnSignOut();
  check(sweepC.cleared === 0 && sweepC.kept.indexOf("lifts") !== -1,
        "and the sweep keeps it, so a push in flight is never silently wiped");
})().catch(function (e) {
  print("  FAIL  the test file threw before it finished: " + e);
  print("  FAIL  (every check after that point never ran)");
});
