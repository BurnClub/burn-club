// Burn Club admin prototype — in-memory state, no real backend.

// ---------------- Shared helpers (mirrors member app's block schema) ----------------

// dateKey / parseDateKey / weekStartKey / circuitAvailability now live in
// data.js — the seed data needs them to compute availability dates relative
// to today, and data.js loads first.

// ---------------- Icons (2026-08-19) ----------------
// Line icons, one colour, matching the member app's set: 24-grid, no fill,
// currentColor stroke. Replaces the emoji the admin was using, which rendered
// in whatever multicolour the OS felt like and never matched anything else on
// the page. Sized by CSS, coloured by whatever they sit inside.

const ICON_PATHS = {
  dashboard: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  programs: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  exercises: '<path d="M2 12h2M20 12h2M6 8v8M18 8v8M9 6v12M15 6v12M9 12h6"/>',
  library: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M8 3v18"/>',
  members: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  groups: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="7" r="2.4"/><path d="M17 14c2.8.3 4.5 2.4 4.5 6"/>',
  challenges: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a4 4 0 0 0 3 3.9M17 6h3v1a4 4 0 0 1-3 3.9"/><path d="M12 14v4M8 20h8"/>',
  community: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="9" r="2.6"/><path d="M2 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 14c3 0 5 1.9 5 5"/>',
  messages: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a4 4 0 0 0 3 3.9M17 6h3v1a4 4 0 0 1-3 3.9"/><path d="M12 14v4M8 20h8"/>',
  video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5L21.5 7v10l-6-3.5z"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/>',
  lock: '<rect x="4.5" y="10" width="15" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  flag: '<path d="M5 21V4"/><path d="M5 5h11l-1.6 3.5L16 12H5z"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8-5.3-2.9-5.3 2.9 1.1-5.8L3.5 9.7l5.9-.8z"/>',
  download: '<path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M4 19h16"/>',
  upload: '<path d="M12 18V8"/><path d="M8 11l4-4 4 4"/><path d="M4 19h16"/>',
  pencil: '<path d="M4 20h4L19 9a2.5 2.5 0 0 0-3.5-3.5L4 16z"/>',
  grip: '<path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01"/>',
};

// Same helper as the member app's (2026-08-24). Hand-duplicated, like every
// other shape these two apps share. The member side got this last night after
// a double quote in an exercise name silently broke weight tracking; the admin
// has the identical exposure and this is the start of closing it.
// EVERY piece of member-written text rendered by admin goes through this
// (2026-11-17, tester T-19). It did not, and that was a way for a member to
// run code inside the coach's browser: admin runs with a STAFF login, which
// can read and write every member's rows, so a name or a message containing
// markup was an escalation from "one member" to "all members".
//
// The member app escaped the same strings correctly all along; admin was
// written as a prototype and never caught up. The two things a member can put
// in front of a coach are their own name (app.js:7735) and the text and
// sender_name of a message - none of which the database constrains.
//
// Escape at the point of OUTPUT, not where a string is composed, so nothing
// is escaped twice and there is one rule to check: if it goes into a template
// literal that becomes innerHTML, it is wrapped.
// A completion can legitimately carry no effort rating (tester T-64). A
// partial workout is written for the member when they walk away, so they were
// never shown the slider and there is no answer of theirs to print. This read
// "RPE null/10" the moment one of those reached the feed.
function rpeLabel(rpe) {
  return rpe == null ? "No RPE" : `RPE ${rpe}/10`;
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function icon(name, cls) {
  const paths = ICON_PATHS[name];
  if (!paths) return "";
  return `<svg class="icon ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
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

// Holds no exercises at all — the member picks the activity at run time
// (2026-08-19). Distinct from the single-exercise types, which hold one, and
// the list types, which hold several: this one holds none, so it gets neither
// a combine checkbox nor an exercise list.
function blockIsCardioChoice(block) {
  return block.type === "cardio-choice";
}

// A programmed rest BETWEEN blocks (2026-10-19, Chris: "I am programing a
// workout with a 15 minute amrap, but I want them to take a dedicated 2
// minute rest between that and the next block"). Holds no exercises, same as
// cardio-choice — so no combine checkbox and no exercise list.
//
// Distinct from every other `rest` in the builder, which is a NUMBER ON a
// block: seconds between that block's own rounds or sets. This one is a block
// in its own right, and it is the only way to put a gap between two blocks.
function blockIsRest(block) {
  return block.type === "rest";
}

// "Holds no exercises at all" — the question the builder actually asks in
// four places: no exercise list, no "+ Add Exercise", no type dropdown, and a
// static type label instead. Both cardio-choice and rest answer yes.
//
// One predicate rather than `|| blockIsRest(block)` repeated: adding the rest
// type by hand missed the exercise list and threw
// "Cannot read properties of undefined (reading 'map')" the first time one
// was rendered. Four call sites is four chances to forget.
function blockHoldsNoExercises(block) {
  return blockIsCardioChoice(block) || blockIsRest(block);
}

function categoryLabel(category) {
  return {
    circuit: "Circuit",
    stretch: "Stretching",
    "core-burn": "Ab & Core Burn",
  }[category] || category;
}

function programById(id) {
  return PROGRAMS.find((p) => p.id === id);
}

function folderById(id) {
  return FOLDERS.find((f) => f.id === id);
}

// Benchmarks belong to a program (2026-09-05). A retest only means anything
// against the programming it belongs to, so Burn Club's set is Burn Club's.
// The builder is always working inside one program, so the dropdown offers
// that program's benchmarks and nothing else.
function benchmarkOptionsHtml() {
  const scopeProgram = builderProgramId
    || (currentScope && currentScope.type === "program" && currentScope.id)
    || (currentScope && currentScope.programId)
    || (folderById(currentScope && currentScope.id) || {}).program;
  const list = benchmarksForProgram(scopeProgram);
  if (!list.length) return `<option value="">No benchmarks set up for this program yet</option>`;
  return list.map((b) => `<option value="${esc(b.id)}">${esc(b.name)} — ${esc(b.subtitle)}</option>`).join("");
}

function benchmarksForProgram(programId) {
  const program = programById(programId);
  return (program && program.benchmarks) || [];
}

// Falls back to a scan across programs so an existing workout keeps showing
// its benchmark's name even if it's been moved between programs.
function benchmarkById(id, programId) {
  if (programId) {
    const own = benchmarksForProgram(programId).find((b) => b.id === id);
    if (own) return own;
  }
  return PROGRAMS.flatMap((p) => p.benchmarks || []).find((b) => b.id === id);
}

// Which program owns a workout. Rolling programs put it on the workout
// directly; structured programs still reach it through the week folder the
// workout lives in. Note this is ownership, not visibility — for a rolling
// workout, whether members can see it is circuitAvailability()'s question.
function circuitProgramId(circuit) {
  if (circuit.programId) return circuit.programId;
  const folder = folderById(circuit.folderId);
  return folder ? folder.program : null;
}

// Rolling programs group their content by the week a workout goes live,
// derived from its date — replacing the hand-made "Week of ..." folders.
// Returns groups newest-first, with any evergreen content in its own group.
const AVAILABILITY_LABELS = {
  live: "Live now",
  "last-week": "Last week",
  scheduled: "Scheduled",
  past: "Past",
  always: "Stretch & Core",
  undated: "No date set",
};

function circuitsForProgram(programId) {
  return CIRCUITS.filter((c) => circuitProgramId(c) === programId);
}

function weekGroupsForProgram(programId) {
  const circuits = circuitsForProgram(programId);
  const byWeek = new Map();
  const always = [];
  const undated = [];

  circuits.forEach((c) => {
    const { state, weekStart } = circuitAvailability(c);
    if (state === "always") return always.push(c);
    if (state === "undated") return undated.push(c);
    if (!byWeek.has(weekStart)) byWeek.set(weekStart, { weekStart, state, circuits: [] });
    byWeek.get(weekStart).circuits.push(c);
  });

  // Newest week first, so next week's content sits above this week's and the
  // back catalogue falls away below — the order staff actually work in.
  const weeks = [...byWeek.values()].sort((a, b) => (a.weekStart < b.weekStart ? 1 : -1));
  const groups = weeks.map((w) => ({
    key: w.weekStart,
    kind: "week",
    name: weekLabel(w.weekStart),
    state: w.state,
    circuits: w.circuits,
  }));

  if (always.length) {
    groups.push({ key: "always", kind: "always", name: "Stretch & Core", state: "always", circuits: always });
  }
  if (undated.length) {
    groups.push({ key: "undated", kind: "undated", name: "No date set", state: "undated", circuits: undated });
  }
  return groups;
}

// estimateBlockSeconds, estimateCircuitMinutes and deriveWorkoutFocus moved to
// admin/data.js on 2026-12-23. They are unchanged and still in scope here -
// data.js loads before this file - but they now also run under jsc inside
// supabase/dump-content.js, which loads admin/data.js and nothing else.
//
// That is the whole point: the member app is moving to reading workouts from
// the database, and a workout's `meta` line ("25 min - Glutes & Quads") is
// DERIVED by these two. The seed has to write the same string admin would, so
// the derivation has to live somewhere both can see. The alternative was a
// second copy in the member app, which is precisely the drift that put three
// workouts in data.js that admin had never heard of.

// ---------------- Nav / view switching ----------------

// Not every view has a sidebar link — Schedule never did, and a program's
// folders now live under Programs rather than their own nav item. Highlight
// `activeNavId` instead when given, and tolerate no match at all rather than
// throwing (2026-08-15; openScheduleView used to hand-roll its own view swap
// purely to dodge this).
function showView(viewId, activeNavId) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("visible"));
  document.getElementById(viewId).classList.add("visible");
  document.querySelectorAll(".side-link").forEach((b) => b.classList.remove("active"));
  const nav = document.querySelector(`.side-link[data-view="${activeNavId || viewId}"]`);
  if (nav) nav.classList.add("active");
}

// ---------------- Groups (2026-08-17) ----------------
// Program groups are computed from PROGRAMS every time rather than stored, so
// they can't drift out of step with the programs or the roster. Custom groups
// carry their own member ids. Everything downstream reads groupMembers(), so
// neither kind is a special case past this point.

function programGroups() {
  return PROGRAMS.map((p) => ({
    id: "group-" + p.id,
    type: "program",
    programId: p.id,
    name: p.name,
    description: p.description,
  }));
}

function customGroups() {
  return CUSTOM_GROUPS.map((g) => ({ ...g, type: "custom" }));
}

// A challenge team is a group too (2026-08-26, Chris: "create a new section of
// groups for Challenge teams, and have the messages stored there as well").
// Modelling it as a third group type rather than a parallel screen means the
// tree, the roster, the activity feed and the chat all work on it already.
//
// Only while the challenge runs, matching the member app: a team exists for
// the length of its challenge and next month everyone is redrawn.
const GROUP_TYPE_LABEL = { program: "Program group", custom: "Custom group", team: "Challenge team" };
const GROUP_TYPE_BADGE = {
  program: "Program group · membership follows the program",
  custom: "Custom group · hand-picked",
  team: "Challenge team · drawn for this challenge, and gone when it ends",
};

function teamGroups() {
  const out = [];
  CHALLENGES.filter((c) => c.format === "teams" && challengeStatus(c) === "active").forEach((c) => {
    teamsOf(c).forEach((t) => {
      out.push({
        id: `team-${t.id}`,
        type: "team",
        teamId: t.id,
        challengeId: c.id,
        name: t.name,
        challengeName: c.name,
        color: t.color,
        memberIds: (t.memberIds || []).slice(),
        description: `Drawn for ${c.name}`,
      });
    });
  });
  return out;
}

function allGroups() {
  return [...programGroups(), ...customGroups(), ...teamGroups()];
}

// Reverse of groupConversationId — lets the dashboard's reply queue send a
// group or team row to the Groups section instead of Messages.
function groupByConversationId(conversationId) {
  return allGroups().find((g) => groupConversationId(g) === conversationId) || null;
}

function groupById(id) {
  return allGroups().find((g) => g.id === id);
}

// Inactive members are excluded from every roster (2026-10-13). Until now
// "inactive" was a label on the admin list and nothing else: a paused member
// still sat in the group roster and still appeared in challenge standings,
// which is wrong under any reading of the word and would have put someone who
// stopped training on a leaderboard.
function isActiveMember(m) {
  return (m.status || "active") === "active";
}

function groupMembers(group) {
  if (!group) return [];
  if (group.type === "program") return MEMBERS.filter((m) => m.program === group.programId && isActiveMember(m));
  // Custom groups and teams both carry an explicit member list.
  return (group.memberIds || []).map((id) => memberById(id)).filter(Boolean).filter(isActiveMember);
}

// The group's chat thread. Program groups already had one; custom groups get
// one created alongside them, so "Message Group" never dead-ends.
function groupConversationId(group) {
  // Teams keep the id the member app already writes to, so the two sides land
  // in the same thread without a migration.
  if (group.type === "team") return `group-team-${group.teamId}`;
  return "group-" + (group.type === "program" ? group.programId : group.id);
}

let selectedGroupId = null;

// ---------------- Group tree (2026-08-19) ----------------
// Third section to get the workspace treatment, and the first where the tree's
// children aren't content — they're the three parts of a group page (chat,
// activity, roster), which used to stack and scroll. Splitting them into panes
// is what the tree buys here; being able to cross from one group to another
// without going back is what it buys everywhere.

const expandedGroups = new Set();

// Which pane is up beside the tree, and which part of a group it's showing.
let groupsPane = "list";
let selectedGroupSection = "chat";

const GROUP_SECTIONS = [
  { key: "chat", label: "Chat" },
  { key: "activity", label: "Activity" },
  { key: "members", label: "Members" },
];

function showGroupsPane(name) {
  groupsPane = name;
  document.getElementById("group-list-view").style.display = name === "list" ? "block" : "none";
  document.getElementById("group-detail-view").style.display = name === "detail" ? "block" : "none";
}

function showGroupSection(key) {
  selectedGroupSection = key;
  GROUP_SECTIONS.forEach((sec) => {
    const el = document.getElementById("group-section-" + sec.key);
    if (el) el.style.display = sec.key === key ? "block" : "none";
  });
}

// The count beside each section, so the tree says what's in a pane before you
// open it — an unread chat especially, which is the reason to come here at all.
function groupSectionMeta(group, key) {
  const members = groupMembers(group);
  if (key === "members") return { count: members.length };
  if (key === "chat") {
    const msgs = conversationMessages(groupConversationId(group));
    const unread = msgs.filter((m) => !m.isStaff && !m.read).length;
    return { count: msgs.length, unread };
  }
  const memberIds = new Set(members.map((m) => m.id));
  return { count: ACTIVITY_FEED.filter((a) => memberIds.has(a.memberId)).length };
}

function groupTreeNodeHtml(g) {
  const open = expandedGroups.has(g.id);
  const selected = groupsPane === "detail" && selectedGroupId === g.id;
  const unread = groupSectionMeta(g, "chat").unread;
  const children = GROUP_SECTIONS.map((sec) => {
    const meta = groupSectionMeta(g, sec.key);
    const active = selected && selectedGroupSection === sec.key;
    return `
      <div class="tree-row tree-child ${active ? "active" : ""}"
           data-action="open-group-section" data-group-id="${g.id}" data-section="${sec.key}">
        <span class="tree-name">${sec.label}</span>
        <span class="tree-count">${meta.unread ? `<span class="tree-unread-dot">${meta.unread}</span>` : meta.count}</span>
      </div>
    `;
  }).join("");

  return `
    <div class="tree-node">
      <div class="tree-row tree-program ${selected ? "current" : ""}" data-action="open-group" data-group-id="${g.id}">
        <span class="tree-caret" data-action="group-tree-toggle" data-group-id="${g.id}">${open ? "▾" : "▸"}</span>
        <span class="tree-name">${g.name}</span>
        <span class="tree-count">${unread ? `<span class="tree-unread-dot">${unread}</span>` : groupMembers(g).length}</span>
      </div>
      ${open ? `<div class="tree-children">${children}</div>` : ""}
    </div>
  `;
}

// Program groups and custom groups are labelled apart because they behave
// differently — a program group's membership can't be edited here, it follows
// the program — and finding that out by clicking Edit and not seeing it is worse.
function renderGroupTree() {
  const host = document.getElementById("group-tree");
  if (!host) return;
  // Labels carry the same type colour as the cards (2026-09-17), so the tree
  // and the list read as one thing rather than two views that happen to agree.
  const section = (label, list, type) => list.length
    ? `<p class="tree-section-label group-label-${type}">${label}</p>${list.map(groupTreeNodeHtml).join("")}` : "";
  const teams = teamGroups();
  const byChallenge = [...new Set(teams.map((g) => g.challengeId))].map((id) => {
    const list = teams.filter((g) => g.challengeId === id);
    return section(`Teams · ${list[0].challengeName}`, list, "team");
  }).join("");
  host.innerHTML = section("Program groups", programGroups(), "program") + section("Custom groups", customGroups(), "custom") + byChallenge
    || `<p class="tree-empty">No groups yet</p>`;
  const all = document.querySelector("#view-groups .tree-all");
  if (all) all.classList.toggle("active", groupsPane === "list");
}

// Name and member count only (2026-08-17, Chris) — the descriptions made every
// card a paragraph and the list stopped being scannable. Plus the group's chat
// state, since the chat is now part of what a group is.
function renderGroupList() {
  renderGroupTree();
  const groups = allGroups();
  document.getElementById("group-count").textContent =
    `${groups.length} group${groups.length === 1 ? "" : "s"}`;

  document.getElementById("group-list").innerHTML = groups.map((g) => {
    const members = groupMembers(g);
    const msgs = conversationMessages(groupConversationId(g));
    const unread = msgs.filter((m) => !m.isStaff && !m.read).length;
    return `
      <div class="library-program-card group-card group-type-${g.type}" data-action="open-group" data-group-id="${g.id}">
        <div class="library-program-card-main">
          <p class="eyebrow group-card-type">${g.type === "team" ? `Team · ${esc(g.challengeName)}` : (GROUP_TYPE_LABEL[g.type] || "Group")}</p>
          <h3>${g.name}</h3>
          <p class="library-program-card-count">${members.length} member${members.length === 1 ? "" : "s"}</p>
        </div>
        <span class="group-card-chat ${unread ? "has-unread" : ""}">
          <span class="group-card-chat-count">${icon("chat")} ${msgs.length}</span>
          ${unread ? `<span class="unread-row-count">${unread} new</span>` : ""}
        </span>
      </div>
    `;
  }).join("");
}

// Landing on Chat: it's the part of a group that changes without you, so it's
// the one worth seeing first.
function openGroup(groupId, section) {
  selectedGroupId = groupId;
  expandedGroups.add(groupId);
  resetGroupRosterControls();
  showGroupsPane("detail");
  showGroupSection(section || "chat");
  renderGroupDetail();
}

function backToGroups() {
  selectedGroupId = null;
  showGroupsPane("list");
  renderGroupList();
}

// Most recent thing a member did, from the activity feed. Returns null when
// they haven't shown up in it at all — which is the signal worth seeing.
function latestActivityFor(memberId) {
  return ACTIVITY_FEED.find((a) => a.memberId === memberId) || null;
}

// "Today" / "Yesterday" / "Aug 5" (2026-08-17, Chris wants the date rather
// than which workout it was). Named days for the recent end because "Today"
// answers the question faster than a date you have to compare against today's.
function activityDateLabel(dateStr) {
  if (!dateStr) return "";
  const today = dateKey(new Date());
  if (dateStr === today) return "Today";
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStr === dateKey(yesterday)) return "Yesterday";
  const d = parseDateKey(dateStr);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(undefined, sameYear
    ? { month: "short", day: "numeric" }
    : { month: "short", day: "numeric", year: "numeric" });
}

// Whole days between a date and today — the "12 days ago" under the date.
function daysSince(dateStr) {
  const then = parseDateKey(dateStr);
  const now = new Date();
  const a = new Date(then.getFullYear(), then.getMonth(), then.getDate());
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((b - a) / 86400000);
}

// Roster search/filter state. Reset whenever a different group is opened, so
// filters can't silently hide members of a group you've just arrived at.
let groupRosterQuery = "";
let groupRosterStatus = "all";
let groupRosterActivity = "all";
let groupRosterSortDesc = true;

function resetGroupRosterControls() {
  groupRosterQuery = "";
  groupRosterStatus = "all";
  groupRosterActivity = "all";
  groupRosterSortDesc = true;
  const search = document.getElementById("group-roster-search");
  if (search) search.value = "";
}

function renderGroupDetail() {
  renderGroupTree();
  const group = groupById(selectedGroupId);
  if (!group) return backToGroups();
  const members = groupMembers(group);

  document.getElementById("group-detail-title").textContent = group.name;
  document.getElementById("group-detail-badge").textContent = group.type === "team"
    ? `Challenge team · ${group.challengeName}`
    : (GROUP_TYPE_BADGE[group.type] || "Group");
  document.getElementById("group-detail-desc").textContent = group.description || "";

  // Only custom groups can be edited or deleted — a program group is a view of
  // the program, so the way to change it is to change who's on the program,
  // and a team is a view of its challenge, changed by redrawing there.
  document.getElementById("group-edit-btn").style.display = group.type === "custom" ? "" : "none";
  document.getElementById("group-delete-btn").style.display = group.type === "custom" ? "" : "none";
  // "Add to Challenge" makes no sense for a team — it already is one. The
  // button becomes a way back to the challenge it was drawn for.
  const challengeBtn = document.getElementById("group-challenge-btn");
  challengeBtn.textContent = group.type === "team" ? "Open Challenge" : "Add to Challenge";

  const active = members.filter((m) => latestActivityFor(m.id));
  document.getElementById("group-activity-summary").textContent = members.length
    ? `${active.length} of ${members.length} member${members.length === 1 ? "" : "s"} show recent activity`
    : "No members in this group yet.";

  const memberIds = new Set(members.map((m) => m.id));
  const feed = ACTIVITY_FEED.filter((a) => memberIds.has(a.memberId));
  document.getElementById("group-activity-feed").innerHTML = feed.map((a) => `
    <div class="activity-feed-row" data-action="edit-member" data-member-id="${esc(a.memberId)}">
      <div class="activity-feed-text"><strong>${esc(a.memberName)}</strong> completed ${esc(a.workoutTitle)}</div>
      <div class="activity-feed-meta">
        <span class="activity-feed-rpe">${rpeLabel(a.rpe)}</span>
        <span class="activity-feed-time">${esc(a.time)}</span>
      </div>
    </div>
  `).join("") || `<p style="color:var(--deepblue);font-weight:700;">Nothing logged by this group yet.</p>`;

  renderGroupChat();
  renderGroupRoster();
}

function renderGroupRoster() {
  const group = groupById(selectedGroupId);
  if (!group) return;
  const members = groupMembers(group);

  const statusOptions = [
    { key: "all", label: `All (${members.length})` },
    { key: "active", label: `Active (${members.filter((m) => m.status === "active").length})` },
    { key: "inactive", label: `Inactive (${members.filter((m) => m.status !== "active").length})` },
  ];
  const activityOptions = [
    { key: "all", label: "Any activity" },
    { key: "recent", label: `Trained recently (${members.filter((m) => latestActivityFor(m.id)).length})` },
    { key: "quiet", label: `No recent activity (${members.filter((m) => !latestActivityFor(m.id)).length})` },
  ];
  const pills = (opts, current, action) => opts.map((o) => `
    <button class="filter-pill ${o.key === current ? "active" : ""}" data-action="${action}" data-key="${o.key}">${o.label}</button>
  `).join("");
  document.getElementById("group-roster-status").innerHTML = pills(statusOptions, groupRosterStatus, "group-roster-status");
  document.getElementById("group-roster-activity").innerHTML = pills(activityOptions, groupRosterActivity, "group-roster-activity");

  const q = groupRosterQuery.trim().toLowerCase();
  const rows = members
    .filter((m) => {
      if (groupRosterStatus === "active" && m.status !== "active") return false;
      if (groupRosterStatus === "inactive" && m.status === "active") return false;
      if (groupRosterActivity === "recent" && !latestActivityFor(m.id)) return false;
      if (groupRosterActivity === "quiet" && latestActivityFor(m.id)) return false;
      if (!q) return true;
      return `${m.name} ${m.email}`.toLowerCase().includes(q);
    })
    .sort((a, b) => (groupRosterSortDesc ? b.streak - a.streak : a.streak - b.streak));

  document.getElementById("group-roster-count").textContent = members.length
    ? `Showing ${rows.length} of ${members.length} member${members.length === 1 ? "" : "s"}`
    : "";

  document.getElementById("group-roster-body").innerHTML = rows.map((m) => {
    const last = latestActivityFor(m.id);
    return `
      <tr data-action="edit-member" data-member-id="${esc(m.id)}" style="cursor:pointer;">
        <td><strong>${esc(m.name)}</strong><br /><span class="library-sub">${esc(m.email)}</span></td>
        <td><span class="status-pill ${m.status === "active" ? "active" : "draft"}">${m.status}</span></td>
        <td>${m.streak} day${m.streak === 1 ? "" : "s"}</td>
        <td>${last
          ? `${activityDateLabel(last.date)}${daysSince(last.date) > 1 ? `<br /><span class="library-sub">${daysSince(last.date)} days ago</span>` : ""}`
          : `<span class="library-sub">No recent activity</span>`}</td>
      </tr>
    `;
  }).join("") || `<tr><td colspan="4" style="text-align:center;color:var(--deepblue);padding:24px;">${members.length ? "No members match those filters." : "No members in this group yet."}</td></tr>`;
}

// ---------------- Group chat (inline) ----------------

function renderGroupChat() {
  const group = groupById(selectedGroupId);
  if (!group) return;
  const convId = groupConversationId(group);
  const msgs = conversationMessages(convId);

  // Opening the group counts as reading its chat, same as opening the thread
  // in Messages does — otherwise the unread badge never clears from here.
  //
  // Marking the mapped copies is not enough (Chris, 2026-11-17): it lasts
  // until the next load and never reaches another staff member's machine at
  // all. openAdminThread() persists it, and that is the whole difference
  // between DMs clearing and groups not.
  msgs.forEach((m) => { if (!m.isStaff) m.read = true; });
  markThreadReadForStaff(convId);
  updateAdminUnreadBadge();
  // The tree count and the card's unread dot both read groupSectionMeta() at
  // render time, so they hold the old number until something redraws them.
  // renderGroupList() redraws the tree too, and neither comes back here.
  renderGroupList();

  const list = document.getElementById("group-chat-messages");
  list.innerHTML = msgs.map((m) => renderAdminMessageBubble(m, true)).join("")
    || `<p style="color:var(--deepblue);font-weight:700;">No messages yet — say something to the group.</p>`;
  list.scrollTop = list.scrollHeight;
}

function sendGroupChat(text) {
  const group = groupById(selectedGroupId);
  if (!group || !text.trim()) return;
  broadcastMessage({
    id: "msg-" + Date.now(),
    conversationId: groupConversationId(group),
    senderId: "staff",
    senderName: "Staff",
    isStaff: true,
    text: text.trim(),
    time: "Just now",
    read: true,
  });
  renderGroupChat();
  renderAdminConversationList();
}

// ---------------- Group create / edit ----------------

let editingGroupId = null;
let groupModalPicked = new Set();

function renderGroupMemberPicker() {
  document.getElementById("group-modal-picked").textContent =
    groupModalPicked.size ? `(${groupModalPicked.size} selected)` : "(none selected)";
  document.getElementById("group-modal-members").innerHTML = MEMBERS.map((m) => {
    const program = programById(m.program);
    return `
      <label class="group-member-option">
        <input type="checkbox" data-action="group-pick-member" data-member-id="${esc(m.id)}" ${groupModalPicked.has(m.id) ? "checked" : ""} />
        <span class="group-member-name">${esc(m.name)}</span>
        <span class="group-member-program">${program ? program.name : "—"}</span>
      </label>
    `;
  }).join("");
}

function openGroupModal(groupId) {
  const group = groupId ? groupById(groupId) : null;
  editingGroupId = group && group.type === "custom" ? group.id : null;
  groupModalPicked = new Set(group && group.memberIds ? group.memberIds : []);

  document.getElementById("group-modal-title").textContent = editingGroupId ? "Edit Group" : "New Group";
  document.getElementById("group-modal-save-btn").textContent = editingGroupId ? "Save Changes" : "Create Group";
  document.getElementById("group-modal-name").value = group ? group.name : "";
  document.getElementById("group-modal-desc").value = group ? group.description || "" : "";
  renderGroupMemberPicker();
  document.getElementById("group-modal-overlay").classList.add("visible");
  document.getElementById("group-modal-name").focus();
}

function closeGroupModal() {
  editingGroupId = null;
  document.getElementById("group-modal-overlay").classList.remove("visible");
}

function saveGroup() {
  const name = document.getElementById("group-modal-name").value.trim();
  if (!name) {
    alert("Give the group a name.");
    return;
  }
  const description = document.getElementById("group-modal-desc").value.trim();
  const memberIds = [...groupModalPicked];

  if (editingGroupId) {
    const g = CUSTOM_GROUPS.find((x) => x.id === editingGroupId);
    Object.assign(g, { name, description, memberIds });
    // Keep the group's chat thread named after the group.
    const conv = CONVERSATIONS.find((c) => c.id === "group-" + g.id);
    if (conv) conv.name = name + " Group Chat";
    selectedGroupId = g.id;
  } else {
    const id = "custom-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
    CUSTOM_GROUPS.push({ id, name, description, memberIds });
    // A group with no thread would dead-end on "Message Group", so create it
    // alongside rather than lazily on first message.
    CONVERSATIONS.push({ id: "group-" + id, type: "group", groupId: id, name: name + " Group Chat" });
    selectedGroupId = id;
  }

  flushAdminState();
  syncGroupToServer(editingGroupId || CUSTOM_GROUPS[CUSTOM_GROUPS.length - 1]);
  closeGroupModal();
  renderGroupList();
  if (document.getElementById("group-detail-view").style.display !== "none") renderGroupDetail();
}

// A custom group and its roster live on the server as well as in admin
// (2026-10-15), because that is the only way its chat can exist: RLS decides
// who may read a thread by asking the database, and until now the membership
// was in this browser only. See 18-group-chats.sql.
//
// Pushed on save rather than continuously — a group is edited rarely and all
// at once, and a write per checkbox tick would be a lot of requests for a
// roster nobody has finished choosing yet.
async function syncGroupToServer(groupOrId) {
  if (!adminMessagingLive()) return;
  const group = typeof groupOrId === "string"
    ? CUSTOM_GROUPS.find((g) => g.id === groupOrId)
    : groupOrId;
  if (!group) return;

  const up = await SB.from("member_groups").upsert({
    id: group.id, name: group.name, description: group.description || "",
  }, { onConflict: "id" });
  if (up.error) { console.warn("[admin] group:", up.error.message); return; }

  // Only ids the server knows: admin's roster can still hold seeded members
  // who are not real accounts, and a foreign key would refuse the whole batch
  // for one of them — taking the real five down with the fake one.
  const real = new Set(REAL_MEMBERS.map((m) => m.id));
  const wanted = (group.memberIds || []).filter((id) => real.has(id));

  // Replace rather than add: removing someone from a group has to remove them
  // from its conversation, and an upsert alone would leave them reading it.
  const del = await SB.from("group_members").delete().eq("group_id", group.id);
  if (del.error) { console.warn("[admin] group roster:", del.error.message); return; }
  if (!wanted.length) return;
  const ins = await SB.from("group_members")
    .insert(wanted.map((id) => ({ group_id: group.id, member_id: id })));
  if (ins.error) console.warn("[admin] group roster:", ins.error.message);
}

function deleteGroup() {
  const group = groupById(selectedGroupId);
  if (!group || group.type !== "custom") return;
  const members = groupMembers(group);
  if (!confirm(`Delete "${group.name}"? Its ${members.length} member${members.length === 1 ? "" : "s"} stay on their programs — only the group goes.`)) return;

  CUSTOM_GROUPS.splice(CUSTOM_GROUPS.findIndex((g) => g.id === group.id), 1);
  const convIdx = CONVERSATIONS.findIndex((c) => c.id === "group-" + group.id);
  if (convIdx !== -1) CONVERSATIONS.splice(convIdx, 1);
  flushAdminState();
  // The cascade on member_groups takes group_members and its messages with it.
  if (adminMessagingLive()) {
    SB.from("member_groups").delete().eq("id", group.id)
      .then((r) => { if (r.error) console.warn("[admin] delete group:", r.error.message); });
  }
  backToGroups();
}

// ---------------- Group actions ----------------

function openGroupChallengeModal() {
  const group = groupById(selectedGroupId);
  if (!group) return;
  if (!CHALLENGES.length) {
    alert("There are no challenges yet — create one in Challenges first.");
    return;
  }
  const members = groupMembers(group);
  document.getElementById("group-challenge-desc").textContent =
    `Adding ${members.length} member${members.length === 1 ? "" : "s"} from "${group.name}".`;
  document.getElementById("group-challenge-select").innerHTML = CHALLENGES
    .map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
  updateGroupChallengeNote();
  document.getElementById("group-challenge-overlay").classList.add("visible");
}

// Says how many are genuinely being added — a challenge scoped to a program
// already includes that program's members, so adding its own program group
// changes nothing and should say so rather than looking like it worked.
function updateGroupChallengeNote() {
  const group = groupById(selectedGroupId);
  const challenge = challengeById(document.getElementById("group-challenge-select").value);
  const note = document.getElementById("group-challenge-note");
  if (!group || !challenge) return (note.textContent = "");
  const already = new Set(challengeStandings(challenge).map((s) => s.member.id));
  const adding = groupMembers(group).filter((m) => !already.has(m.id));
  note.textContent = adding.length
    ? `${adding.length} new member${adding.length === 1 ? "" : "s"} will join this challenge.`
    : "Everyone in this group is already in this challenge.";
}

function confirmGroupChallenge() {
  const group = groupById(selectedGroupId);
  const challenge = challengeById(document.getElementById("group-challenge-select").value);
  if (!group || !challenge) return;
  challenge.groupIds = [...new Set([...(challenge.groupIds || []), group.id])];
  flushAdminState();
  document.getElementById("group-challenge-overlay").classList.remove("visible");
  renderChallenges();
}

// ---------------- Dashboard ----------------

// Conversations with something waiting on a reply, longest-waiting first —
// the one at risk of being forgotten is the one that came in first, not the
// one that just arrived.
//
// Ordering follows MESSAGES order, which is chronological. In the real system
// these carry proper timestamps and this sorts on them; the demo's `time` is a
// display string ("Mon 6:47 PM") that can't be compared, so array order stands
// in for it here.
function unreadConversations() {
  return CONVERSATIONS.map((conv) => {
    const unread = conversationMessages(conv.id).filter((m) => !m.isStaff && !m.read);
    if (!unread.length) return null;
    const first = unread[0];
    const latest = unread[unread.length - 1];
    return {
      conv,
      count: unread.length,
      // Show the newest message — it's the one you're replying to — but keep
      // the oldest for ordering, so a long thread doesn't jump the queue every
      // time someone adds to it.
      text: latest.text,
      senderName: latest.senderName,
      time: latest.time,
      order: MESSAGES.indexOf(first),
    };
  }).filter(Boolean).sort((a, b) => a.order - b.order);
}

function renderDashboardUnread() {
  const rows = unreadConversations();
  const total = rows.reduce((n, r) => n + r.count, 0);

  document.getElementById("dashboard-unread-count").textContent = total
    ? `${total} message${total === 1 ? "" : "s"} across ${rows.length} conversation${rows.length === 1 ? "" : "s"}`
    : "";

  document.getElementById("dashboard-unread-list").innerHTML = rows.map((r) => `
    <div class="unread-row" data-action="open-unread" data-conversation-id="${r.conv.id}">
      <div class="conversation-icon">${r.conv.type === "group" ? icon("community") : icon("chat")}</div>
      <div class="unread-row-text">
        <p class="unread-row-name">
          ${esc(conversationDisplayName(r.conv))}
          ${r.conv.type === "group" ? `<span class="unread-row-sender">${esc(r.senderName)}</span>` : ""}
          ${r.count > 1 ? `<span class="unread-row-count">${r.count}</span>` : ""}
        </p>
        <p class="unread-row-preview">${esc(r.text)}</p>
      </div>
      <div class="unread-row-meta">
        <span class="conversation-time">${esc(r.time)}</span>
        <span class="unread-row-reply">Reply →</span>
      </div>
    </div>
  `).join("") || `<p class="unread-empty">✓ All caught up — nothing waiting on a reply.</p>`;
}

// Jump straight from the dashboard into the thread, already open and ready to
// type. Opening it marks it read, so the panel has to re-render after.
// Group and team chats aren't in Messages any more, so a group row here has to
// open the group's page instead of a thread that no longer has a list to sit in.
function openUnreadConversation(conversationId) {
  const group = groupByConversationId(conversationId);
  if (group) {
    showView("view-groups");
    openGroup(group.id, "chat");
    renderGroupList();
    return;
  }
  openUnreadDirectMessage(conversationId);
}

// ---------------- Notes from members (2026-10-26) ----------------
//
// The notebook's "For my coach" section used to reach nobody — admin read that
// table in no place at all, so a member asking a question there got silence.
// Chris: "somewhere it can be logged and stay there... appear on the member
// page, but also the dashboard, at least until it is read."
//
// Deliberately NOT the inbox. A message is a conversation and scrolls away; a
// note is a record that stays on the member's profile once read. Replying is
// the bridge between the two — it quotes the note into the thread, where a
// conversation belongs.
let COACH_NOTES = [];

// ---------------- Sign-in trouble (2026-11-03) ----------------
// Chris, after the first trial: "I want to be better prepared for this
// situation." This is the preparation. Everything else in admin reports on
// members who are already inside; this is the only thing that can see the ones
// who are not.
let AUTH_EVENTS = [];

// What counts as trouble. signin_fail is in here even though a mistyped
// password is ordinary and expected — during a trial, five of them from the
// same address in one evening is not ordinary, and that pattern is invisible
// unless the ordinary ones are recorded too.
const AUTH_TROUBLE = new Set([
  "signin_fail", "profile_fail", "entry_threw", "return_entry_threw",
  "session_lost", "blocked_no_program", "blocked_no_start_date",
  "diagnostics_opened",
]);

const AUTH_EVENT_LABELS = {
  signin_fail: "Sign-in refused",
  profile_fail: "Signed in, no profile",
  entry_threw: "Signed in, app failed to open",
  return_entry_threw: "Returning visit failed to open",
  session_lost: "Signed out unexpectedly",
  blocked_no_program: "Stuck — no programme assigned",
  blocked_no_start_date: "Stuck — no start date",
  diagnostics_opened: "Tapped \u201cHaving trouble?\u201d",
};

async function loadAuthEvents() {
  if (!SB) return;
  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const { data, error } = await SB.from("auth_events")
    .select("*").gte("created_at", since)
    .order("created_at", { ascending: false }).limit(400);
  // A table that does not exist yet must not break the dashboard: admin and
  // the migration do not deploy together, and admin is the half Chris opens.
  if (error) { console.warn("[auth events]", error.message); return; }
  AUTH_EVENTS = data || [];
  renderDashboardAuthTrouble();
}

function renderDashboardAuthTrouble() {
  const panel = document.getElementById("dashboard-auth-panel");
  if (!panel) return;
  const rows = AUTH_EVENTS.filter((e) => AUTH_TROUBLE.has(e.event)).slice(0, 12);
  panel.style.display = rows.length ? "" : "none";
  document.getElementById("dashboard-auth-count").textContent =
    rows.length ? `${rows.length} in the last 14 days` : "";
  document.getElementById("dashboard-auth-list").innerHTML = rows.map((e) => {
    const m = e.member_id ? memberById(e.member_id) : null;
    const who = m ? m.name : (e.email || "Unknown");
    const what = AUTH_EVENT_LABELS[e.event] || e.event;
    // The detail is the actual error text. It is the whole reason this exists:
    // "Sign-in refused" is a shrug, and the message beside it is a diagnosis.
    const detail = e.detail ? esc(e.detail) : "";
    return `
      <div class="unread-row"${e.user_agent ? ` title="${esc(e.user_agent)}"` : ""}>
        <div class="conversation-icon">${icon("members")}</div>
        <div class="unread-row-text">
          <p class="unread-row-name">${esc(who)} \u00b7 ${esc(what)}</p>
          <p class="unread-row-preview">${detail || esc(e.app_version || "")}</p>
        </div>
        <div class="unread-row-meta">
          <span class="conversation-time">${esc(adminMessageTime(e.created_at))}</span>
        </div>
      </div>`;
  }).join("");
}

async function loadCoachNotes() {
  if (!SB) return;
  const { data, error } = await SB.from("coach_notes")
    .select("*").order("created_at", { ascending: false }).limit(500);
  if (error) { console.warn("[coach notes]", error.message); return; }
  COACH_NOTES = data || [];
  renderDashboardCoachNotes();
}

function coachNotesFor(memberId) {
  return COACH_NOTES.filter((n) => n.member_id === memberId);
}

function unreadCoachNotes() {
  return COACH_NOTES.filter((n) => !n.staff_read_at);
}

// Shared across staff, like the inbox: Kelly reading a note clears it from
// Chris's dashboard too.
async function markCoachNoteRead(id) {
  const note = COACH_NOTES.find((n) => String(n.id) === String(id));
  if (!note || note.staff_read_at) return;
  const when = new Date().toISOString();
  note.staff_read_at = when;             // optimistic: the panel updates at once
  renderDashboardCoachNotes();
  const { error } = await SB.from("coach_notes").update({ staff_read_at: when }).eq("id", note.id);
  if (error) {
    note.staff_read_at = null;
    renderDashboardCoachNotes();
    alert("Couldn't mark that note read: " + error.message);
  }
}

function renderDashboardCoachNotes() {
  const panel = document.getElementById("dashboard-notes-panel");
  if (!panel) return;
  const rows = unreadCoachNotes();
  panel.style.display = rows.length ? "" : "none";
  document.getElementById("dashboard-notes-count").textContent =
    rows.length ? `${rows.length} note${rows.length === 1 ? "" : "s"}` : "";
  document.getElementById("dashboard-notes-list").innerHTML = rows.map((n) => {
    const m = memberById(n.member_id);
    return `
      <div class="unread-row" data-action="open-coach-note" data-note-id="${n.id}">
        <div class="conversation-icon">${icon("members")}</div>
        <div class="unread-row-text">
          <p class="unread-row-name">${esc(m ? m.name : "Member")}</p>
          <p class="unread-row-preview">${esc(n.body)}</p>
        </div>
        <div class="unread-row-meta">
          <span class="conversation-time">${esc(adminMessageTime(n.created_at))}</span>
          <span class="unread-row-reply">Respond \u2192</span>
        </div>
      </div>`;
  }).join("");
}

// On the member's own profile: every note they have ever sent, read or not.
function renderMemberCoachNotes(memberId) {
  const host = document.getElementById("member-modal-coach-notes");
  if (!host) return;
  const rows = coachNotesFor(memberId);
  if (!rows.length) {
    host.innerHTML = `<p class="modal-readonly-value">No notes yet.</p>`;
    return;
  }
  host.innerHTML = rows.map((n) => `
    <div class="coach-note ${n.staff_read_at ? "" : "is-unread"}">
      <p class="coach-note-body">${esc(n.body)}</p>
      <div class="coach-note-foot">
        <span class="coach-note-date">${esc(adminMessageTime(n.created_at))}${n.staff_read_at ? "" : " \u00b7 New"}</span>
        <button class="btn-ghost-lg small" data-action="open-coach-note" data-note-id="${n.id}">Respond</button>
      </div>
    </div>`).join("");
}

// Reading it IS responding to it: marks it read and drops the member into the
// thread with the note quoted, so the reply has its question attached rather
// than arriving as a bare line of text days later.
async function respondToCoachNote(noteId) {
  const note = COACH_NOTES.find((n) => String(n.id) === String(noteId));
  if (!note) return;
  await markCoachNoteRead(note.id);
  const m = memberById(note.member_id);
  if (m) renderMemberCoachNotes(m.id);
  closeMemberModal();

  showView("view-messages");
  renderAdminConversationList();
  openAdminThread("dm-" + note.member_id);
  const input = document.getElementById("admin-thread-input");
  // ONE LINE, because the composer is an <input> and not a textarea — a
  // "> " quote block with newlines came out as a single run of text with the
  // reply jammed onto the end of it. Internal line breaks in the note are
  // collapsed to spaces for the same reason.
  //
  // The cursor is left after the closing quote with a space in front of it,
  // so the coach types their answer and the member sees what it answers.
  const quoted = note.body.replace(/\s+/g, " ").trim();
  input.value = `Re: "${quoted}" `;
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
  renderDashboardCoachNotes();
}

function openUnreadDirectMessage(conversationId) {
  showView("view-messages");
  renderAdminConversationList();
  openAdminThread(conversationId);
  renderDashboardUnread();
  document.getElementById("admin-thread-input").focus();
}

// ---------------- Member activity chart (2026-08-17) ----------------
// Distinct members active per day for one week, filterable by program.
// Distinct members rather than total completions: someone doing two sessions
// in a day is still one member showing up, and "how many of my people trained
// on Tuesday" is the question a weekly glance is actually asking.

let activityWeekStart = null; // null until first render, then a YYYY-MM-DD Sunday
let activityProgramFilter = "all";

const ACTIVITY_DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function activityPopulation(programId) {
  if (programId === "all") return PROGRAMS.reduce((n, p) => n + (p.memberCount || 0), 0);
  const p = programById(programId);
  return p ? p.memberCount || 0 : 0;
}

// Seven counts, Sunday first. Counting into a Set per day is what makes this
// "members" and not "completions".
function activityCountsForWeek(weekStart, programId) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = parseDateKey(weekStart);
    d.setDate(d.getDate() + i);
    return dateKey(d);
  });
  const byDay = days.map(() => new Set());

  MEMBER_ACTIVITY.forEach((a) => {
    if (programId !== "all" && a.programId !== programId) return;
    const idx = days.indexOf(a.date);
    if (idx !== -1) byDay[idx].add(a.memberId);
  });

  return days.map((date, i) => ({ date, count: byDay[i].size }));
}

function renderActivityChart() {
  if (!activityWeekStart) activityWeekStart = currentWeekStartKey();

  const isCurrent = activityWeekStart === currentWeekStartKey();
  document.getElementById("activity-week-label").textContent =
    `${weekLabel(activityWeekStart)}${isCurrent ? " · this week" : ""}`;
  // Can't look at a week that hasn't happened.
  document.getElementById("activity-next-week").disabled = isCurrent;
  document.getElementById("activity-this-week").disabled = isCurrent;

  const population = activityPopulation(activityProgramFilter);
  const chart = document.getElementById("activity-chart");
  const summary = document.getElementById("activity-summary");

  if (!population) {
    chart.innerHTML = "";
    summary.textContent = "No members enrolled in this program yet — nothing to chart.";
    return;
  }

  const rows = activityCountsForWeek(activityWeekStart, activityProgramFilter);
  const today = dateKey(new Date());
  // Scale against the program's membership, not the week's own peak, so bars
  // mean the same thing week to week and a quiet week actually looks quiet.
  const peak = Math.max(...rows.map((r) => r.count), 1);
  const scaleTo = Math.max(peak, Math.round(population * 0.5)) || 1;

  chart.innerHTML = rows.map((r) => {
    const future = r.date > today;
    const pct = future ? 0 : Math.round((r.count / scaleTo) * 100);
    return `
      <div class="activity-col ${r.date === today ? "is-today" : ""} ${future ? "is-future" : ""}">
        <span class="activity-col-value">${future ? "" : r.count}</span>
        <div class="activity-col-track">
          <div class="activity-col-bar" style="height:${Math.min(pct, 100)}%"></div>
        </div>
        <span class="activity-col-label">${ACTIVITY_DAY_NAMES[parseDateKey(r.date).getDay()]}</span>
      </div>
    `;
  }).join("");

  // Distinct members across the whole week — not the sum of the daily counts,
  // since most people train more than once.
  const weekly = new Set();
  const days = rows.map((r) => r.date);
  MEMBER_ACTIVITY.forEach((a) => {
    if (activityProgramFilter !== "all" && a.programId !== activityProgramFilter) return;
    if (days.includes(a.date)) weekly.add(a.memberId);
  });
  const pct = Math.round((weekly.size / population) * 100);
  const isCurrentWeek = activityWeekStart === currentWeekStartKey();
  summary.textContent =
    `${weekly.size} of ${population} member${population === 1 ? "" : "s"} active ${isCurrentWeek ? "this week" : "that week"} (${pct}%)`;
}

function renderDashboard() {
  renderDashboardUnread();
  renderActivityChart();
  document.getElementById("stat-total-members").textContent = ANALYTICS.totalMembers;
  document.getElementById("stat-active-pct").textContent = ANALYTICS.activeThisWeekPct + "%";
  document.getElementById("stat-completion-pct").textContent = ANALYTICS.avgCompletionPct + "%";
  document.getElementById("stat-avg-streak").textContent = ANALYTICS.avgStreak;

  document.getElementById("top-circuits-list").innerHTML = ANALYTICS.topCircuits
    .map((c) => `<div class="top-circuit-row"><span>${esc(c.title)}</span><span>${c.completions} completions</span></div>`)
    .join("");

  document.getElementById("activity-feed-list").innerHTML = ACTIVITY_FEED
    .map(
      (a) => `
        <div class="activity-feed-row" data-action="edit-member" data-member-id="${esc(a.memberId)}">
          <div class="activity-feed-text"><strong>${esc(a.memberName)}</strong> completed ${esc(a.workoutTitle)}</div>
          <div class="activity-feed-meta">
            <span class="activity-feed-rpe">${rpeLabel(a.rpe)}</span>
            <span class="activity-feed-time">${esc(a.time)}</span>
          </div>
        </div>
      `
    )
    .join("");
}

// ---------------- Programs ----------------

let programStatusFilter = "active";

// Programs is the working surface — live programs, and where new content is
// made. Archived programs are excluded unconditionally, including from "All",
// because the Library is now the archive and showing them in both places is
// the clutter archiving exists to prevent (2026-08-15).
// Counted from the members actually loaded, not from p.memberCount
// (2026-10-26, Chris: the cards "are not updated with the number of members
// attached to them").
//
// `memberCount` is a seed value typed into admin/data.js once — Burn Club said
// 214 — and nothing has ever updated it. It was never a stale count; it was
// never connected to anything. The live number is already in MEMBERS, which
// loadRealMembers() fills from the server with each member's program_id.
//
// This needs no "only count active" rule: deactivating nulls program_id via
// the trigger in 24-deactivate-clears-program.sql, so someone deactivated
// drops out of the count on their own.
//
// A dash rather than 0 before the first load, so "nobody is on this" and "we
// have not asked yet" do not look the same — the made-up 214 existed to hide
// exactly that gap.
function memberCountFor(programId) {
  if (adminMessagingLive() && !MEMBERS.length) return "—";
  return MEMBERS.filter((m) => m.program === programId).length;
}

function renderPrograms() {
  persistAdminState();
  const visible = PROGRAMS.filter((p) => (p.status || "active") !== "archived")
    .filter((p) => programStatusFilter === "all" || (p.status || "active") === programStatusFilter);

  document.querySelectorAll("#program-status-filter .filter-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.programStatus === programStatusFilter);
  });

  document.getElementById("program-grid").innerHTML = visible.map((p) => {
    // scheduleType has always been the difference and has never been shown
    // (2026-10-08, Chris). It decides real things — whether the program has a
    // Schedule button at all, where its workouts live, whether "per week" is a
    // number someone set or one derived from the schedule — so a card that
    // does not say which kind it is makes those differences look arbitrary.
    const isStructured = p.scheduleType === "structured";
    const circuitCount = programWorkoutCount(p);
    // Structured programs don't collect a "workouts per week" number up front
    // (there's no fixed cadence — it's whatever the day-by-day schedule ends
    // up holding), so compute it live from the actual schedule instead of a
    // static field that a newly-created structured program would never set.
    const perWeek = isStructured
      ? Math.round(((SCHEDULE_TEMPLATES[p.id] || []).filter((d) => d.type === "workout").length / (p.durationWeeks || 1)) * 10) / 10
      : p.circuitsPerWeek;
    return `
      <div class="program-card color-${p.color}">
        <div class="program-card-top">
          <h3>${p.name}</h3>
          <span class="status-pill ${p.status}">${p.status}</span>
        </div>
        <p class="desc">${p.description}</p>
        <div class="program-card-stats">
          <div><p>${memberCountFor(p.id)}</p><p>Members</p></div>
          <div><p>${circuitCount}</p><p>Workouts</p></div>
          <div><p>${perWeek}</p><p>Per Week</p></div>
        </div>
        <div class="program-card-actions">
          <button class="btn-ghost-lg small" data-open-program="${p.id}">Open</button>
          <button class="btn-ghost-lg small" data-edit-program="${p.id}">Edit</button>
          ${isStructured ? `<button class="btn-ghost-lg small" data-manage-schedule="${p.id}">Schedule</button>` : ""}
          <button class="btn-ghost-lg small" data-archive-program="${p.id}" title="Moves this program and its folders to the Library">Archive</button>
          <button class="btn-ghost-lg small btn-danger" data-delete-program="${p.id}" title="Permanently removes this program and everything in it">Delete</button>
        </div>
        <p class="program-type-tag ${isStructured ? "structured" : "on-demand"}">${isStructured ? "Structured" : "On Demand"}</p>
      </div>
    `;
  }).join("") || `<p style="color:var(--deepblue);font-weight:700;">No ${programStatusFilter} programs.</p>`;

  document.querySelectorAll("[data-open-program]").forEach((btn) => {
    btn.addEventListener("click", () => openProgramFolders(btn.dataset.openProgram));
  });
  document.querySelectorAll("[data-manage-schedule]").forEach((btn) => {
    btn.addEventListener("click", () => openScheduleView(btn.dataset.manageSchedule));
  });
  document.querySelectorAll("[data-edit-program]").forEach((btn) => {
    btn.addEventListener("click", () => openEditProgramModal(btn.dataset.editProgram));
  });
  document.querySelectorAll("[data-archive-program]").forEach((btn) => {
    btn.addEventListener("click", () => toggleProgramArchived(btn.dataset.archiveProgram));
  });
  document.querySelectorAll("[data-delete-program]").forEach((btn) => {
    btn.addEventListener("click", () => openDeleteProgramModal(btn.dataset.deleteProgram));
  });

  // The tree lists the same programs, so it goes stale on exactly the same
  // events — archiving, creating, renaming, saving a workout.
  renderProgramTree();
}

// ---------------- Deleting a program (2026-10-19) ----------------
// Chris: "I really need to be able to delete programs ... there has to be
// double verification before deletion that nobody is current on the program."
//
// TWO GUARDS, and the first one is not a confirmation — it is a refusal.
//
// 1. Anyone assigned to the programme and there is no delete button at all.
//    This is not belt-and-braces: members.program_id carries no ON DELETE
//    clause, so Postgres raises a foreign key error and the delete fails
//    anyway. The check exists so a coach reads a sentence naming the members
//    instead of meeting a constraint violation.
//
// 2. Nobody on it, and the panel lists exactly what the cascade will take,
//    then asks for the programme's name typed out. Everything below the
//    programme goes with it — folders, workouts, schedule, benchmarks and the
//    programme's group chat — because every one of those foreign keys is
//    ON DELETE CASCADE.
//
// What SURVIVES, and it is worth knowing before anyone panics: member
// history. completions.workout_id is ON DELETE SET NULL and the title is
// copied onto the completion when it is logged, so a deleted programme leaves
// everyone's logged sessions intact and readable. Progress does not go blank.
let deleteProgramId = null;

// Counted on the SERVER, not from p.memberCount. That field is admin's own
// local number and a member assigned from another machine would not be in it
// — which is exactly the member this guard exists to catch.
async function membersOnProgram(programId) {
  if (!SB) return { ok: false, rows: [] };
  const { data, error } = await SB.from("members")
    .select("id, first_name, last_name, email")
    .eq("program_id", programId);
  if (error) return { ok: false, rows: [], error };
  return { ok: true, rows: data || [] };
}

function programContentCounts(programId) {
  const folders = FOLDERS.filter((f) => f.program === programId);
  const folderIds = new Set(folders.map((f) => f.id));
  const workouts = CIRCUITS.filter((c) => c.programId === programId || folderIds.has(c.folderId));
  const schedule = (SCHEDULE_TEMPLATES[programId] || []).length;
  const p = programById(programId);
  const benchmarks = p && Array.isArray(p.benchmarks) ? p.benchmarks.length : 0;
  return { folders: folders.length, workouts: workouts.length, schedule, benchmarks };
}

async function openDeleteProgramModal(programId) {
  const p = programById(programId);
  if (!p) return;
  deleteProgramId = programId;
  const body = document.getElementById("delete-program-body");
  const confirmBtn = document.getElementById("delete-program-confirm-btn");
  confirmBtn.disabled = true;
  body.innerHTML = `<p class="modal-desc">Checking who is on ${esc(p.name)}…</p>`;
  document.getElementById("delete-program-overlay").classList.add("visible");

  const { ok, rows, error } = await membersOnProgram(programId);

  // A failed check is NOT a pass. If we cannot tell whether anyone is on it,
  // the answer is no — the one outcome worth being wrong about is deleting a
  // programme out from under a member.
  if (!ok) {
    body.innerHTML = `
      <p class="modal-desc"><strong>Could not check who is on this program.</strong></p>
      <p class="modal-desc">${esc(error ? error.message : "No connection to the server.")}</p>
      <p class="modal-desc">Deleting is blocked until that check succeeds.</p>`;
    return;
  }

  if (rows.length) {
    const names = rows.map((m) =>
      `<li>${esc([m.first_name, m.last_name].filter(Boolean).join(" ") || m.email)}</li>`).join("");
    body.innerHTML = `
      <p class="modal-desc"><strong>${rows.length} member${rows.length === 1 ? " is" : "s are"} on ${esc(p.name)}.</strong></p>
      <ul class="delete-program-list">${names}</ul>
      <p class="modal-desc">Move ${rows.length === 1 ? "them" : "them all"} to another program first, then delete this one. Archiving instead keeps everything and takes it off the active list.</p>`;
    return;
  }

  const c = programContentCounts(programId);
  const line = (n, one, many) => (n ? `<li>${n} ${n === 1 ? one : many}</li>` : "");
  body.innerHTML = `
    <p class="modal-desc">Nobody is on <strong>${esc(p.name)}</strong>, so it can be deleted.</p>
    <p class="modal-desc">This permanently removes:</p>
    <ul class="delete-program-list">
      ${line(c.folders, "folder", "folders")}
      ${line(c.workouts, "workout", "workouts")}
      ${line(c.schedule, "scheduled day", "scheduled days")}
      ${line(c.benchmarks, "benchmark", "benchmarks")}
      <li>the program's group chat and its messages</li>
    </ul>
    <p class="modal-desc">Members' logged sessions are <strong>not</strong> affected — those keep their own copy of the workout title.</p>
    <label class="modal-field">Type <strong>${esc(p.name)}</strong> to confirm
      <input type="text" id="delete-program-confirm-input" placeholder="${esc(p.name)}" autocomplete="off" />
    </label>`;

  const input = document.getElementById("delete-program-confirm-input");
  input.addEventListener("input", () => {
    // Exact, but forgiving of a stray space either end — a name pasted from
    // the card often brings one.
    confirmBtn.disabled = input.value.trim() !== p.name.trim();
  });
  input.focus();
}

function closeDeleteProgramModal() {
  deleteProgramId = null;
  document.getElementById("delete-program-overlay").classList.remove("visible");
}

async function confirmDeleteProgram() {
  const programId = deleteProgramId;
  const p = programById(programId);
  if (!p) return closeDeleteProgramModal();
  const btn = document.getElementById("delete-program-confirm-btn");
  btn.disabled = true;
  btn.textContent = "Deleting…";

  // Re-check immediately before deleting. The modal may have been open for a
  // while, and somebody could have been assigned in another tab since.
  const check = await membersOnProgram(programId);
  if (!check.ok || check.rows.length) {
    btn.textContent = "Delete permanently";
    alert(check.ok
      ? `Not deleted — ${check.rows.length} member(s) were assigned to ${p.name} while this was open.`
      : "Not deleted — could not confirm who is on this program.");
    return;
  }

  if (SB) {
    const { error } = await SB.from("programs").delete().eq("id", programId);
    if (error) {
      btn.disabled = false; btn.textContent = "Delete permanently";
      // The race we just checked for, caught by the database instead.
      alert(/foreign key|violates/i.test(error.message)
        ? `Not deleted — the database still has something attached to ${p.name}, most likely a member assigned in the last moment.`
        : "Not deleted: " + error.message);
      return;
    }
  }

  // Local copy, which is the one admin renders from. The server cascades;
  // nothing here does, so every local list has to be cleared by hand.
  //
  // SPLICED IN PLACE, not reassigned. PROGRAMS, FOLDERS and CIRCUITS are all
  // declared `const` in admin/data.js, so `CIRCUITS = CIRCUITS.filter(...)`
  // throws "Assignment to constant variable" the first time anyone presses
  // the button — and a syntax check never sees it, because that is a runtime
  // error in code that parses perfectly.
  const folderIds = new Set(FOLDERS.filter((f) => f.program === programId).map((f) => f.id));
  const dropFrom = (arr, pred) => {
    for (let i = arr.length - 1; i >= 0; i--) if (pred(arr[i])) arr.splice(i, 1);
  };
  dropFrom(CIRCUITS, (c) => c.programId === programId || folderIds.has(c.folderId));
  // Folder notes are the week notes — they live on the folder as `note`
  // rather than in a store of their own, so they go with it.
  dropFrom(FOLDERS, (f) => f.program === programId);
  dropFrom(PROGRAMS, (x) => x.id === programId);
  delete SCHEDULE_TEMPLATES[programId];

  flushAdminState();
  // The programme dropdowns are built once at startup, so without this it
  // stays assignable in the member modal until someone reloads — the same
  // bug archiving had.
  populateProgramFilters();
  closeDeleteProgramModal();
  renderPrograms();
  renderLibrary();
  alert(`${p.name} deleted.`);
}

// Archiving is reversible and destroys nothing — the program keeps its
// folders, workouts and schedule. It moves between the two surfaces:
// archive from Programs, restore from the Library.
function toggleProgramArchived(programId) {
  const p = programById(programId);
  if (!p) return;
  p.status = p.status === "archived" ? "active" : "archived";
  // The dropdowns are built once at startup, so without this the program stays
  // assignable until the page is reloaded — which is the whole bug, just
  // delayed.
  populateProgramFilters();
  renderPrograms();
  renderLibrary();
}

// A structured program is organised by week, and its weeks were being made by
// hand (2026-10-08, Chris). The seeded programs already follow the convention —
// one library folder per week — so a new program should arrive the same way
// rather than as an empty shell with a schedule and nowhere to put anything.
//
// Only ever adds. Raising a program from 8 weeks to 12 creates Weeks 9-12;
// lowering it leaves the folders alone, because a folder nobody is looking at
// may still be holding workouts, and deleting those to tidy a number would be
// a poor trade.
function ensureWeekFolders(programId, weeks) {
  for (let week = 1; week <= weeks; week++) {
    const id = `${programId}-week-${week}`;
    if (FOLDERS.some((f) => f.id === id)) continue;
    // No `live` flag: structured programs do not use the live-folder publish
    // model. A workout reaches a member by being slotted into the schedule,
    // and these are the library it is slotted from.
    FOLDERS.push({ id, name: `Week ${week}`, program: programId });
  }
}

const PROGRAM_CARD_COLORS = ["blue", "deepblue", "yellow", "green"];

let editingProgramId = null;

// Opens the same modal pre-filled. Program *type* is deliberately locked when
// editing: switching rolling to structured would orphan the live folders, and
// the reverse would orphan the schedule (2026-08-15).
function openEditProgramModal(programId) {
  const p = programById(programId);
  if (!p) return;
  openProgramModal();
  editingProgramId = programId;

  document.getElementById("program-modal-heading").textContent = "Edit Program";
  document.getElementById("program-modal-save-btn").textContent = "Save Changes";
  document.getElementById("program-modal-name").value = p.name;
  document.getElementById("program-modal-desc").value = p.description || "";
  document.getElementById("program-modal-per-week").value = p.circuitsPerWeek || 3;
  document.getElementById("program-modal-duration").value = p.durationWeeks || 8;

  const typeInput = document.querySelector(`#program-modal-type input[value="${p.scheduleType}"]`);
  if (typeInput) typeInput.checked = true;
  document.querySelectorAll("#program-modal-type input").forEach((i) => { i.disabled = true; });
  updateProgramTypeFieldVisibility();
  // Set after updateProgramTypeFieldVisibility — that function owns this
  // element and would otherwise overwrite it with the create-flow copy.
  document.getElementById("program-modal-type-note").textContent =
    "Program type can't be changed after creation — it decides how content is published.";

  const statusInput = document.querySelector(`#program-modal-status input[value="${p.status}"]`);
  if (statusInput) statusInput.checked = true;
}

function openProgramModal() {
  editingProgramId = null;
  document.getElementById("program-modal-heading").textContent = "New Program";
  document.getElementById("program-modal-save-btn").textContent = "Create Program";
  document.getElementById("program-modal-type-note").textContent =
    "This will also set up its three live workout folders automatically.";
  document.getElementById("program-modal-name").value = "";
  document.getElementById("program-modal-desc").value = "";
  document.getElementById("program-modal-per-week").value = 3;
  document.getElementById("program-modal-duration").value = 8;
  document.getElementById("program-modal-type").innerHTML = [
    { value: "rolling", label: "On Demand" },
    { value: "structured", label: "Structured" },
  ].map((opt) => `
    <label class="tag-checkbox">
      <input type="radio" name="program-modal-type-radio" value="${opt.value}" ${opt.value === "rolling" ? "checked" : ""} />
      ${opt.label}
    </label>
  `).join("");
  document.querySelectorAll('#program-modal-type input').forEach((input) => {
    input.disabled = false;
    input.addEventListener("change", updateProgramTypeFieldVisibility);
  });
  updateProgramTypeFieldVisibility();
  document.getElementById("program-modal-status").innerHTML = ["Draft", "Active"].map((opt) => `
    <label class="tag-checkbox">
      <input type="radio" name="program-modal-status-radio" value="${opt.toLowerCase()}" ${opt === "Draft" ? "checked" : ""} />
      ${opt}
    </label>
  `).join("");
  document.getElementById("program-modal-overlay").classList.add("visible");
}

// On Demand ("rolling") programs use workouts-per-week + the 3-live-folder
// publish model; Structured programs use a day-by-day schedule instead, so
// "Workouts per week" doesn't apply to them — swap it for a Program Length
// field and update the footnote to match (2026-08-10, closing the gap Chris
// found: there was previously no way to create a Structured program at all).
function updateProgramTypeFieldVisibility() {
  const typeInput = document.querySelector("#program-modal-type input:checked");
  const isStructured = typeInput && typeInput.value === "structured";
  document.getElementById("program-modal-per-week-field").style.display = isStructured ? "none" : "";
  document.getElementById("program-modal-duration-field").style.display = isStructured ? "" : "none";
  document.getElementById("program-modal-type-note").textContent = isStructured
    ? "You'll land on its Schedule after creating it — every day starts as a Rest Day until you assign workouts."
    : "This will also set up its three live workout folders automatically.";
}

function closeProgramModal() {
  document.getElementById("program-modal-overlay").classList.remove("visible");
}

function saveProgram() {
  const name = document.getElementById("program-modal-name").value.trim();
  if (!name) {
    alert("Enter a name for the program.");
    return;
  }
  const description = document.getElementById("program-modal-desc").value.trim();
  const typeInput = document.querySelector("#program-modal-type input:checked");
  const scheduleType = typeInput ? typeInput.value : "rolling";
  const statusInput = document.querySelector("#program-modal-status input:checked");
  const status = statusInput ? statusInput.value : "draft";
  // Editing only touches the fields on this form — id, colour, folders and
  // schedule all stay exactly as they were.
  if (editingProgramId) {
    const p = programById(editingProgramId);
    if (p) {
      p.name = name;
      p.description = description;
      p.status = status;
      if (p.scheduleType === "structured") {
        p.durationWeeks = Number(document.getElementById("program-modal-duration").value) || p.durationWeeks;
        // Lengthening a program should give it the weeks it just gained.
        ensureWeekFolders(p.id, p.durationWeeks);
      }
      else p.circuitsPerWeek = Number(document.getElementById("program-modal-per-week").value) || p.circuitsPerWeek;
    }
    // Program name appears in several dropdowns that are built once at load.
    document.querySelectorAll(
      `#folder-modal-program option[value="${editingProgramId}"], #member-modal-program option[value="${editingProgramId}"], #member-program-filter option[value="${editingProgramId}"], #challenge-modal-program option[value="${editingProgramId}"]`
    ).forEach((opt) => { opt.textContent = name; });
    // The edit path returns before the create path below, so this cannot be
    // left to it. ensureWeekFolders may also have just added week folders, and
    // syncProgramToServer sends those too.
    syncProgramToServer(editingProgramId);
    closeProgramModal();
    renderPrograms();
    renderFolderGrid();
    renderLibrary();
    return;
  }

  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
  const color = PROGRAM_CARD_COLORS[PROGRAMS.length % PROGRAM_CARD_COLORS.length];

  if (scheduleType === "structured") {
    const durationWeeks = Number(document.getElementById("program-modal-duration").value) || 8;
    PROGRAMS.push({ id, name, color, status, scheduleType, memberCount: 0, durationWeeks, description });
    // Every day defaults to Rest — staff fills it in via Manage Schedule (this
    // is the same shape buildFitFunctionalSchedule() produces, just blank).
    const days = [];
    for (let day = 1; day <= durationWeeks * 7; day++) days.push({ day, type: "rest" });
    SCHEDULE_TEMPLATES[id] = days;
    ensureWeekFolders(id, durationWeeks);
  } else {
    const circuitsPerWeek = Number(document.getElementById("program-modal-per-week").value) || 1;
    PROGRAMS.push({ id, name, color, status, scheduleType, memberCount: 0, circuitsPerWeek, description });
    // Every rolling program needs its three permanent live folders to actually
    // receive published workouts — same structure as the seeded programs.
    FOLDERS.push({ id: id + "-this-week", name: "This Week's Workouts", program: id, live: true });
    FOLDERS.push({ id: id + "-stretch-core", name: "Stretch & Core Library", program: id, live: true });
    FOLDERS.push({ id: id + "-previous-week", name: "Previous Week", program: id, live: true });
  }

  // The program dropdowns elsewhere (New Folder modal, Member editor, Member
  // filter) are only populated once at load, so append the new option to each.
  // AFTER the folders are pushed, never before: syncProgramToServer sends the
  // programme and then every folder belonging to it, and a folder that does not
  // exist yet cannot be sent.
  syncProgramToServer(id);

  const newOption = `<option value="${id}">${name}</option>`;
  document.getElementById("folder-modal-program").insertAdjacentHTML("beforeend", newOption);
  document.getElementById("member-modal-program").insertAdjacentHTML("beforeend", newOption);
  document.getElementById("member-program-filter").insertAdjacentHTML("beforeend", newOption);
  document.getElementById("challenge-modal-program").insertAdjacentHTML("beforeend", newOption);

  closeProgramModal();
  renderPrograms();
  renderFolderGrid();

  // Structured programs have nothing useful to show on the folder grid (no
  // live folders) — drop staff straight into filling in the schedule instead
  // of a program card that looks empty/broken.
  if (scheduleType === "structured") openScheduleView(id);
}

// ---------------- Circuit Folders ----------------

// currentScope tracks what the shared detail table (checkboxes + bulk bar) is
// currently showing: either one folder's circuits, or every circuit belonging
// to a program (across all of that program's folders).
let currentScope = null;
let selectedCircuitIds = new Set();

// Which entry is selected in the program tree — a program id, or the literal
// string "general" for unassigned folders.
let selectedProgramScope = PROGRAMS.length ? PROGRAMS[0].id : "general";

// Which pane of the Programs workspace is showing beside the tree: every
// program as cards, one program's folders/weeks, or one folder's workouts.
// Kept separate from selectedProgramScope so that scope stays a real program
// even while the landing pane is up — renderFolderGrid() and the rolling
// builder both read it, and they can be called from a save handler at any time.
let programsPane = "landing";

const PROGRAM_PANE_IDS = { landing: "programs-landing", grid: "folder-grid-view", detail: "folder-detail-view" };

function showProgramsPane(name) {
  programsPane = name;
  Object.entries(PROGRAM_PANE_IDS).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el) el.style.display = key === name ? "block" : "none";
  });
}

function programIsArchived(p) {
  return (p.status || "active") === "archived";
}

// Archiving means "no new members on this, but whoever is on it carries on"
// (2026-10-08, Chris). So the split here is between pickers that START
// something and pickers that FIND something:
//
//   assigning a member, filing a folder, aiming a challenge — these create new
//   commitments to a program, and an archived one should not be on offer;
//
//   the member-list filter and the activity filter — these are how you find
//   the people still working through an archived program, which is exactly
//   when you need them most.
//
// Before this, archiving did nothing but move a card to the Library: the
// program stayed in every dropdown, so it could be assigned to someone new the
// day after it was archived.
function populateProgramFilters() {
  const folderModalSelect = document.getElementById("folder-modal-program");
  const memberModalSelect = document.getElementById("member-modal-program");
  const memberFilterSelect = document.getElementById("member-program-filter");
  const challengeModalSelect = document.getElementById("challenge-modal-program");
  const activityFilterSelect = document.getElementById("activity-program-filter");
  // Rebuilt from scratch, because this now runs again whenever a program is
  // archived or restored rather than only at startup — appending would double
  // every option. Each select keeps the static first entry it was authored
  // with; member-modal-program has none, which is why it gets "".
  folderModalSelect.innerHTML = `<option value="">General (Unassigned)</option>`;
  memberModalSelect.innerHTML = "";
  memberFilterSelect.innerHTML = `<option value="all">All Programs</option>`;
  challengeModalSelect.innerHTML = `<option value="all">All Programs</option>`;
  activityFilterSelect.innerHTML = `<option value="all">All Programs</option>`;
  PROGRAMS.forEach((p) => {
    const option = `<option value="${p.id}">${p.name}</option>`;
    memberFilterSelect.insertAdjacentHTML("beforeend", option);
    activityFilterSelect.insertAdjacentHTML("beforeend", option);
    if (programIsArchived(p)) return;
    folderModalSelect.insertAdjacentHTML("beforeend", option);
    memberModalSelect.insertAdjacentHTML("beforeend", option);
    challengeModalSelect.insertAdjacentHTML("beforeend", option);
  });
}

// A member already on an archived program keeps it, so their own program has
// to be in the list when their record is opened — otherwise the <select> falls
// back to the first option and saving silently moves them onto a different
// program. Added just for them, and labelled, so it is clear why it is there
// and that picking anything else is a one-way trip.
function ensureProgramOptionFor(programId) {
  const select = document.getElementById("member-modal-program");
  if (!programId || select.querySelector(`option[value="${programId}"]`)) return;
  const p = programById(programId);
  if (!p) return;
  select.insertAdjacentHTML("beforeend",
    `<option value="${p.id}">${p.name} (archived)</option>`);
}

// Program name is deliberately left off the card — the left-side program
// list already scopes what's showing, so repeating it on every card here
// was redundant clutter (Chris's call, once workout counts started growing).
// Authoring-surface only. The Library used to render these too, in a
// read-only mode, but it now has its own week menu and workout pane
// (2026-08-15) — so there's one caller and no readonly variant.
// ---------------- Program tree (2026-08-19) ----------------
// The left column of the Programs workspace. Every program stays on screen at
// all times, so moving from one to another is one click instead of a walk back
// up through two pages. The tree holds no data of its own — its children are
// the same folders and week groups the right-hand grid draws, from the same
// two functions — so the two surfaces can't disagree about what a program
// contains or what order its weeks come in.

// Several programs can be open at once: selecting one expands it, and the
// caret collapses it again without changing what the right pane is showing.
const expandedTreePrograms = new Set();

// The count on a program's row. Structured programs don't use the live-folder
// model, so a workout belongs to one just by living in one of its folders.
function programWorkoutCount(p) {
  return p.scheduleType === "structured"
    ? CIRCUITS.filter((c) => { const f = folderById(c.folderId); return f && f.program === p.id; }).length
    : CIRCUITS.filter((c) => circuitProgramId(c) === p.id).length;
}

function treeChildHtml(label, count, attrs, active, state) {
  return `
    <div class="tree-row tree-child ${active ? "active" : ""} ${state ? `state-${state}` : ""}" ${attrs}>
      <span class="tree-name">${label}</span>
      <span class="tree-count">${count}</span>
    </div>
  `;
}

function folderTreeChildrenHtml(programId) {
  const folders = orderedFoldersForScope(programId);
  if (!folders.length) return `<p class="tree-empty">No folders yet</p>`;
  return folders.map((f) => {
    const count = CIRCUITS.filter((c) => c.folderId === f.id).length;
    const active = programsPane === "detail" && currentScope && currentScope.type === "folder" && currentScope.id === f.id;
    return treeChildHtml(f.name, count, `data-action="open-folder" data-folder-id="${f.id}"`, active, f.live ? "live" : "");
  }).join("");
}

// Same bands as the week grid, and the same collapse — a rolling program is
// one week richer every week, so a year in this is a 50-row list if the back
// catalogue isn't folded away. rollingPastCollapsed is deliberately shared
// with the grid: they're two views of one decision about what's worth showing.
function rollingTreeChildrenHtml(programId) {
  const { groups, live, upcoming, evergreen, undated, previous } = orderedWeekSections(programId);
  if (!groups.length) return `<p class="tree-empty">No workouts yet</p>`;

  const rows = (list) => list.map((g) => {
    const active = programsPane === "detail" && currentScope && currentScope.type === "week"
      && currentScope.programId === programId && currentScope.weekKey === g.key;
    return treeChildHtml(g.name, g.circuits.length,
      `data-action="open-week" data-program-id="${programId}" data-week-key="${g.key}"`, active, g.state);
  }).join("");
  const section = (label, list) => list.length ? `<p class="tree-section-label">${label}</p>${rows(list)}` : "";

  return `
    ${section("Live now", live)}
    ${section("Upcoming", upcoming)}
    ${section("Stretch & Core", evergreen)}
    ${section("Needs a date", undated)}
    ${previous.length ? `
      <div class="tree-row tree-more" data-action="toggle-past-weeks">
        <span class="tree-caret">${rollingPastCollapsed ? "▸" : "▾"}</span>
        <span class="tree-name">Previous weeks</span>
        <span class="tree-count">${previous.length}</span>
      </div>
      ${rollingPastCollapsed ? "" : rows(previous)}
    ` : ""}
  `;
}

function programTreeNodeHtml(p) {
  const open = expandedTreePrograms.has(p.id);
  const selected = programsPane !== "landing" && selectedProgramScope === p.id;
  return `
    <div class="tree-node">
      <div class="tree-row tree-program ${selected ? "current" : ""} ${selected && programsPane === "grid" ? "active" : ""}"
           data-action="tree-program" data-program-id="${p.id}">
        <span class="tree-caret" data-action="tree-toggle" data-program-id="${p.id}">${open ? "▾" : "▸"}</span>
        <span class="tree-name">${p.name}</span>
        <span class="tree-count">${programWorkoutCount(p)}</span>
      </div>
      ${open ? `<div class="tree-children">${isRollingProgram(p.id) ? rollingTreeChildrenHtml(p.id) : folderTreeChildrenHtml(p.id)}</div>` : ""}
    </div>
  `;
}

// Archived programs are deliberately absent: the Library is where those live,
// and this is the working surface (2026-08-15).
function renderProgramTree() {
  const host = document.getElementById("program-tree");
  if (!host) return;
  const programs = PROGRAMS.filter((p) => (p.status || "active") !== "archived");
  host.innerHTML = programs.map(programTreeNodeHtml).join("")
    || `<p class="tree-empty">No active programs</p>`;
  const all = document.querySelector(".tree-row.tree-all");
  if (all) all.classList.toggle("active", programsPane === "landing");
}

// The tree's top row. Selecting a program no longer replaces this page, so
// this is what gets you back to the card grid of everything.
function openAllPrograms() {
  currentScope = null;
  selectedCircuitIds.clear();
  showView("view-programs");
  showProgramsPane("landing");
  renderPrograms();
}

// A note the member reads at the top of that week's Calendar (2026-10-14,
// Chris). Structured programmes only: a rolling programme has no weeks to
// attach one to, and he explicitly left on-demand folders out for now.
//
// Edited on the card rather than behind a modal, because it is one short
// field and the thing it belongs to is right there. Saved on blur, so there
// is no second button to forget — and `data-action` is deliberately absent so
// clicking into the textarea does not also open the folder.
function folderCardHtml(f) {
  const count = CIRCUITS.filter((c) => c.folderId === f.id).length;
  const isWeek = /-week-\d+$/.test(f.id);
  return `
    <div class="folder-card ${f.program ? "tagged" : ""} ${f.live ? "live" : ""}">
      ${f.live ? "" : `<button class="folder-delete-btn" data-action="delete-folder" data-folder-id="${f.id}" title="Delete folder">✕</button>`}
      <div class="folder-card-open" data-action="open-folder" data-folder-id="${f.id}">
        <div class="folder-card-top">
          <h3>${esc(f.name)}</h3>
          ${f.live ? `<span class="folder-live-badge">● LIVE</span>` : ""}
        </div>
        <p class="folder-count">${count} workout${count === 1 ? "" : "s"}</p>
      </div>
      ${isWeek ? `
        <label class="folder-note-field">
          <span>Note to members${f.note ? "" : " (optional)"}</span>
          <textarea rows="2" data-folder-note="${esc(f.id)}"
                    placeholder="Shown at the top of this week in their Calendar">${esc(f.note || "")}</textarea>
        </label>` : ""}
    </div>
  `;
}

// The key the MEMBER app looks a note up by: programme plus week number, not
// the folder's own id.
//
// That matters because the folder ids are not one convention. The seed uses
// `ff-home-week-N` for Fit & Functional and `tmb-week-N` for 30 Minute Burn,
// while ensureWeekFolders() — added 2026-10-08 for programmes created in
// admin — uses `<programId>-week-N`. Three shapes for the same idea. Keying
// the note on the id would mean the member app had to know all three and any
// future fourth; keying it on what the week IS does not.
//
// Flagged for the content migration: those ids want unifying, and that is a
// data change, not a code one.
function memberWeekNoteKey(folder) {
  const m = /-week-(\d+)$/.exec(folder.id || "");
  if (!m || !folder.program) return null;
  return `${folder.program}-week-${m[1]}`;
}

function saveFolderNote(folderId, value) {
  const folder = FOLDERS.find((f) => f.id === folderId);
  if (!folder) return;
  const next = value.trim();
  if ((folder.note || "") === next) return;      // nothing typed, nothing to save
  folder.note = next;
  flushAdminState();
}

// Folders for a program (or "general" for unassigned), live folders first,
// then library folders newest-first (newest = most recently pushed onto
// FOLDERS, so just reverse the rest).
function orderedFoldersForScope(scope) {
  const forScope = scope === "general" ? FOLDERS.filter((f) => !f.program) : FOLDERS.filter((f) => f.program === scope);
  const live = forScope.filter((f) => f.live);
  const library = forScope.filter((f) => !f.live).reverse();
  return [...live, ...library];
}

function isRollingProgram(programId) {
  const p = programById(programId);
  return !!p && p.scheduleType !== "structured";
}

const AVAILABILITY_BADGES = {
  live: "● LIVE",
  "last-week": "LAST WEEK",
  scheduled: "SCHEDULED",
  always: "ALWAYS",
  undated: "NO DATE",
};

// The rolling-program equivalent of a folder card. Deliberately the same
// `.folder-card` shape so the page reads identically to the folder grid it
// replaces — the difference is that these groups are computed from dates and
// can't be created, renamed, deleted or filed into by hand.
function weekGroupCardHtml(g, programId) {
  const count = g.circuits.length;
  const badge = AVAILABILITY_BADGES[g.state];
  return `
    <div class="folder-card tagged week-card state-${g.state}" data-action="open-week" data-program-id="${programId}" data-week-key="${g.key}">
      <div class="folder-card-top">
        <h3>${g.name}</h3>
        ${badge ? `<span class="folder-live-badge state-${g.state}">${badge}</span>` : ""}
      </div>
      <p class="folder-count">${count} workout${count === 1 ? "" : "s"}</p>
    </div>
  `;
}

function renderFolderGrid() {
  persistAdminState();
  // The tree lists the same folders and weeks this grid does, so it redraws
  // here rather than at each of the ~15 call sites that mutate one.
  renderProgramTree();
  const scope = selectedProgramScope;
  const program = programById(scope);
  const entryName = scope === "general" ? "General (Unassigned)" : (program ? program.name : "");
  document.getElementById("folder-pane-title").textContent = entryName;
  document.getElementById("folder-grid-eyebrow").textContent =
    program ? (program.scheduleType === "structured" ? `Structured · ${program.durationWeeks || 8} weeks` : "On demand") : "Content";

  // Rolling programs have no folders to make, so the header offers the thing
  // you actually came here to do instead.
  const rolling = isRollingProgram(scope);
  document.getElementById("new-folder-btn").style.display = rolling ? "none" : "";
  document.getElementById("new-rolling-workout-btn").style.display = rolling ? "" : "none";

  // Both only mean something for a real program — "General (Unassigned)" is
  // not one — and only a structured program has a schedule to lay out.
  document.getElementById("folder-edit-program-btn").style.display = program ? "" : "none";
  document.getElementById("folder-schedule-btn").style.display =
    program && program.scheduleType === "structured" ? "" : "none";

  // Rolling programs stack labelled bands, each holding its own card grid, so
  // the container itself must not be a grid — otherwise the bands become grid
  // items and sit side by side in columns.
  const grid = document.getElementById("folder-grid");
  grid.classList.toggle("week-sections", rolling);

  if (rolling) {
    grid.innerHTML = rollingWeekGridHtml(scope);
    return;
  }

  const folders = orderedFoldersForScope(scope);
  grid.innerHTML = folders.map(folderCardHtml).join("")
    || `<p style="color:var(--deepblue);font-weight:700;">No folders here yet. Click "+ New Folder" to add one.</p>`;
  grid.querySelectorAll("[data-folder-note]").forEach((el) => {
    el.addEventListener("blur", () => saveFolderNote(el.dataset.folderNote, el.value));
  });
}

// Previous weeks start collapsed (2026-08-17, Chris's layout). This is the
// authoring surface, where the useful weeks are the live one and what's coming;
// the back catalogue has the Library, so here it only needs to be reachable.
let rollingPastCollapsed = true;

// The week grid, ordered the way the work runs: what's live, what's next, the
// evergreen shelf, anything still needing a date, then history folded away.
// Deliberately different from the Library's flat oldest-first menu — that reads
// a history, this one runs a program.
// Split a rolling program's weeks into the bands the page shows them in.
// Shared by the grid and the tree so the two can't order the same weeks
// differently or disagree about which ones are folded away.
function orderedWeekSections(programId) {
  const groups = weekGroupsForProgram(programId);
  return {
    groups,
    live: groups.filter((g) => g.state === "live"),
    // Soonest first: the next week you have to fill is the one that matters.
    upcoming: groups.filter((g) => g.state === "scheduled").sort((a, b) => (a.key < b.key ? -1 : 1)),
    evergreen: groups.filter((g) => g.state === "always"),
    undated: groups.filter((g) => g.state === "undated"),
    // "Last week" belongs here by Chris's grouping, but it's still published to
    // members, so the header says so rather than letting the collapse imply it's
    // retired. Newest first — recent history is what gets reused.
    previous: groups.filter((g) => g.state === "last-week" || g.state === "past")
      .sort((a, b) => (a.key < b.key ? 1 : -1)),
  };
}

function rollingWeekGridHtml(programId) {
  const { groups, live, upcoming, evergreen, undated, previous } = orderedWeekSections(programId);
  if (!groups.length) {
    return `<p style="color:var(--deepblue);font-weight:700;">No workouts yet. Click "+ New Workout" to add one — the date you give it decides the week it lands in.</p>`;
  }

  const cards = (list) => list.map((g) => weekGroupCardHtml(g, programId)).join("");
  const section = (label, list, hint) => list.length ? `
    <div class="week-section">
      <p class="week-section-label">${label}${hint ? ` <span class="week-section-hint">${hint}</span>` : ""}</p>
      <div class="folder-grid">${cards(list)}</div>
    </div>
  ` : "";

  const stillLive = previous.some((g) => g.state === "last-week");
  const previousWorkouts = previous.reduce((n, g) => n + g.circuits.length, 0);

  return `
    ${section("Live now", live, live.length ? "" : undefined)}
    ${section("Upcoming", upcoming)}
    ${section("Stretch & Core", evergreen)}
    ${section("Needs a date", undated, "not visible to members until dated")}
    ${previous.length ? `
      <div class="week-section">
        <button class="week-collapse-toggle ${rollingPastCollapsed ? "" : "open"}" data-action="toggle-past-weeks">
          <span class="week-collapse-caret">${rollingPastCollapsed ? "▸" : "▾"}</span>
          Previous weeks
          <span class="week-section-hint">${previous.length} week${previous.length === 1 ? "" : "s"} · ${previousWorkouts} workout${previousWorkouts === 1 ? "" : "s"}${stillLive ? " · last week still shows to members" : ""}</span>
        </button>
        ${rollingPastCollapsed ? "" : `<div class="folder-grid">${cards(previous)}</div>`}
      </div>
    ` : ""}
  `;
}

// Entry point from the Programs page — content now lives inside the program
// it belongs to rather than in a separate top-level section (2026-08-15).
// The Library used to jump in here too, which is why "back" once had to
// remember where you came from; it browses its own weeks now, so this is
// the only way in and back always means the program's own grid.
function openProgramFolders(programId) {
  selectedProgramScope = programId;
  currentScope = null;
  selectedCircuitIds.clear();
  expandedTreePrograms.add(programId);
  showView("view-programs");
  showProgramsPane("grid");
  renderFolderGrid();
}

function openFolder(folderId) {
  // Reachable straight from the tree now, including from a program other than
  // the one already open, so the scope follows the folder rather than assuming
  // you drilled in from that program's own grid.
  const folder = folderById(folderId);
  if (folder) {
    selectedProgramScope = folder.program || "general";
    expandedTreePrograms.add(selectedProgramScope);
  }
  currentScope = { type: "folder", id: folderId };
  selectedCircuitIds.clear();
  showView("view-programs");
  showProgramsPane("detail");
  renderScopeDetail();
}

// A rolling program's derived week group — the folder-detail view, scoped by
// date instead of by folder id.
function openWeek(programId, weekKey) {
  selectedProgramScope = programId;
  expandedTreePrograms.add(programId);
  currentScope = { type: "week", programId, weekKey };
  selectedCircuitIds.clear();
  showView("view-programs");
  showProgramsPane("detail");
  renderScopeDetail();
}

function backToFolders() {
  currentScope = null;
  selectedCircuitIds.clear();
  showProgramsPane("grid");
  renderFolderGrid();
}

// ---------------- Schedule (structured programs) ----------------

let currentScheduleProgramId = null;

function scheduleWorkoutOptions(programId) {
  return CIRCUITS.filter((c) => {
    const f = folderById(c.folderId);
    return f && f.program === programId;
  });
}

function openScheduleView(programId) {
  currentScheduleProgramId = programId;
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("visible"));
  document.getElementById("view-schedule").classList.add("visible");
  document.querySelectorAll(".side-link").forEach((b) => b.classList.remove("active"));
  const programsLink = document.querySelector('.side-link[data-view="view-programs"]');
  if (programsLink) programsLink.classList.add("active");
  renderScheduleView();
}

// The schedule as a grid: seven columns of days, one row per week
// (2026-10-08, Chris). It replaces a column of 56 dropdowns, which was fine
// for setting one day and hopeless for seeing the shape of a programme — you
// could not tell at a glance whether rest days were spread out or bunched.
//
// No weekday headings. A member starts on day one whatever day that is, so a
// column means "the second day of your week", not Tuesday. Labelling it
// Tuesday would be a lie for six people in seven.
//
// A day holds a LIST, not one thing. The template was already a flat array of
// items each carrying its own day number, so several items on one day needed
// no change of shape — which is what lets a progress-photo reminder sit
// alongside the workout rather than instead of it.
const SCHEDULE_ITEM_KINDS = {
  workout: { label: "Workout", icon: "dumbbell" },
  cardio: { label: "Cardio", icon: "heart" },
  note: { label: "Reminder", icon: "bell" },
  rest: { label: "Rest", icon: "moon" },
};

// Adding to a day. A small modal rather than an inline menu: picking a
// workout means choosing from everything in the programme, which is a list,
// not a menu item.
let scheduleAddDay = null;

function openScheduleAdd(day) {
  scheduleAddDay = day;
  const program = programById(currentScheduleProgramId);
  const options = scheduleWorkoutOptions(program.id);
  document.getElementById("schedule-add-title").textContent = `Add to day ${day}`;
  // One option per slot, not per variant: offering "Week 1 Shoulders and Abs"
  // twice, once for Home and once for Gym, asks Chris to pick a variant the
  // schedule does not record — and whichever he picked, the other half of his
  // members would be scheduled nothing.
  const slots = [];
  options.forEach((c) => {
    const ref = c.slotId || c.id;
    if (!slots.some((x) => x.ref === ref)) slots.push({ ref, title: c.title });
  });
  document.getElementById("schedule-add-workout").innerHTML =
    slots.length
      ? slots.map((o) => `<option value="${esc(o.ref)}">${esc(o.title)}</option>`).join("")
      : `<option value="">No workouts in this program yet</option>`;
  document.getElementById("schedule-add-text").value = "";
  setScheduleAddKind("workout");
  document.getElementById("schedule-add-overlay").classList.add("visible");
}

function closeScheduleAdd() {
  document.getElementById("schedule-add-overlay").classList.remove("visible");
  scheduleAddDay = null;
}

// Which fields the chosen kind needs: a workout picks from a list, cardio and
// a reminder are free text, rest is just itself.
function setScheduleAddKind(kind) {
  document.getElementById("schedule-add-overlay").dataset.kind = kind;
  document.querySelectorAll("[data-schedule-kind]").forEach((b) => {
    b.classList.toggle("active", b.dataset.scheduleKind === kind);
  });
  document.getElementById("schedule-add-workout-field").style.display = kind === "workout" ? "" : "none";
  document.getElementById("schedule-add-text-field").style.display =
    (kind === "cardio" || kind === "note") ? "" : "none";
  const hint = document.getElementById("schedule-add-text");
  if (kind === "cardio") hint.placeholder = "e.g. 20 minutes easy, your choice";
  if (kind === "note") hint.placeholder = "e.g. Take your progress photos";
}

function confirmScheduleAdd() {
  const program = programById(currentScheduleProgramId);
  const template = SCHEDULE_TEMPLATES[program.id] || [];
  const kind = document.getElementById("schedule-add-overlay").dataset.kind;
  const day = scheduleAddDay;
  if (!day) return;

  if (kind === "rest") {
    // Rest is the absence of everything else, so it clears the day rather than
    // being added alongside a workout.
    for (let i = template.length - 1; i >= 0; i--) {
      if (template[i].day === day) template.splice(i, 1);
    }
  } else if (kind === "workout") {
    const workoutId = document.getElementById("schedule-add-workout").value;
    if (!workoutId) return;
    removeRestFor(template, day);
    template.push({ day, type: "workout", workoutId });
  } else {
    const text = document.getElementById("schedule-add-text").value.trim();
    removeRestFor(template, day);
    template.push({ day, type: kind, text });
  }
  // Kept in day order so anything walking the template in sequence — the
  // member app's upcoming list does — still reads correctly.
  template.sort((a, b) => a.day - b.day);
  SCHEDULE_TEMPLATES[program.id] = template;
  flushAdminState();
  closeScheduleAdd();
  renderScheduleView();
}

// An explicit rest item and real content on the same day would contradict each
// other, and the member app filters on type rather than asking which wins.
function removeRestFor(template, day) {
  for (let i = template.length - 1; i >= 0; i--) {
    if (template[i].day === day && template[i].type === "rest") template.splice(i, 1);
  }
}

function removeScheduleItem(index) {
  const program = programById(currentScheduleProgramId);
  const template = SCHEDULE_TEMPLATES[program.id] || [];
  if (index < 0 || index >= template.length) return;
  template.splice(index, 1);
  flushAdminState();
  renderScheduleView();
}

function scheduleItemsForDay(template, day) {
  return template.filter((it) => it.day === day);
}

// A scheduled workout names a SLOT, not a circuit. A slot holds the Home and
// Gym variants of the same session, which is what lets one schedule serve
// members on either — the variant is chosen from the member, not the calendar.
// Circuits in a program without variants have no slotId, so the id is the
// fallback rather than the other way round.
function circuitForScheduleRef(ref) {
  return CIRCUITS.find((c) => c.slotId === ref) || CIRCUITS.find((c) => c.id === ref) || null;
}

function scheduleItemLabel(item) {
  if (item.type === "workout") {
    const c = circuitForScheduleRef(item.workoutId);
    return c ? c.title : "Workout (missing)";
  }
  if (item.type === "cardio") return item.text || "Cardio";
  if (item.type === "note") return item.text || "Reminder";
  return "Rest";
}

function renderScheduleView() {
  const program = programById(currentScheduleProgramId);
  if (!program) return;
  const template = SCHEDULE_TEMPLATES[program.id] || [];

  document.getElementById("schedule-title").textContent = `${program.name} — Schedule`;
  document.getElementById("schedule-subtitle").textContent =
    `${program.durationWeeks}-week program · Day 1 starts on each member's own enrollment date, not a shared calendar date`;

  let html = '<div class="schedule-grid">';
  for (let w = 0; w < program.durationWeeks; w++) {
    html += `<div class="schedule-week-label">Week ${w + 1}</div>`;
    for (let d = 1; d <= 7; d++) {
      const day = w * 7 + d;
      const items = scheduleItemsForDay(template, day).filter((it) => it.type !== "rest");
      html += `
        <div class="schedule-cell ${items.length ? "" : "is-rest"}" data-day="${day}">
          <div class="schedule-cell-head">
            <span class="schedule-cell-day">${day}</span>
            <button class="schedule-cell-add" data-action="schedule-add" data-day="${day}" title="Add to day ${day}">+</button>
          </div>
          ${items.length
            ? items.map((it, i) => `
                <div class="schedule-chip kind-${it.type}">
                  <span>${esc(scheduleItemLabel(it))}</span>
                  <button class="schedule-chip-x" data-action="schedule-remove" data-day="${day}"
                          data-index="${template.indexOf(it)}" title="Remove">✕</button>
                </div>`).join("")
            : `<p class="schedule-cell-rest">Rest</p>`}
        </div>`;
    }
  }
  html += "</div>";
  document.getElementById("schedule-weeks").innerHTML = html;
}


function openProgramDetail(programId) {
  selectedProgramScope = programId;
  currentScope = { type: "program", id: programId };
  selectedCircuitIds.clear();
  showView("view-programs");
  showProgramsPane("detail");
  renderScopeDetail();
}

// The detail view's back button returns to wherever makes sense for how it
// was entered: a program's circuits go back to Programs, a folder's or week's
// circuits go back to the grid they came from (or the Library).
function goBackFromDetail() {
  if (currentScope && currentScope.type === "program") {
    openAllPrograms();
  } else {
    backToFolders();
  }
}

// Circuits currently visible in the open folder or program — shared by the
// table render, "select all", and the bulk action buttons.
// Which Home/Gym variant the workout table is showing. Defaults to the first
// variant rather than "all" — a week folder holds both, and listing every
// session twice with identical text is worse than useless (2026-08-15).
let circuitVariantFilter = PROGRAM_VARIANTS[0].key;

// A week scope's membership is computed, not stored — which is the point.
// "always" and "undated" are group keys rather than dates, so they match on
// the availability state instead of on a week.
function circuitInWeekScope(circuit, scope) {
  if (circuitProgramId(circuit) !== scope.programId) return false;
  const { state, weekStart } = circuitAvailability(circuit);
  if (scope.weekKey === "always") return state === "always";
  if (scope.weekKey === "undated") return state === "undated";
  return weekStart === scope.weekKey;
}

function scopeCircuitsUnfiltered() {
  return CIRCUITS.filter((c) => {
    if (!currentScope) return false;
    if (currentScope.type === "folder" && c.folderId !== currentScope.id) return false;
    if (currentScope.type === "program" && circuitProgramId(c) !== currentScope.id) return false;
    if (currentScope.type === "week" && !circuitInWeekScope(c, currentScope)) return false;
    return true;
  });
}

function scopeHasVariants() {
  return scopeCircuitsUnfiltered().some((c) => c.variant);
}

function currentScopeCircuits() {
  const all = scopeCircuitsUnfiltered();
  if (!scopeHasVariants() || circuitVariantFilter === "all") return all;
  // Workouts with no variant (a rolling program's, or one authored before
  // variants existed) always show — they aren't part of a pair to filter.
  return all.filter((c) => !c.variant || c.variant === circuitVariantFilter);
}

function renderCircuitVariantFilter() {
  const bar = document.getElementById("circuit-variant-filter");
  if (!scopeHasVariants()) {
    bar.style.display = "none";
    return;
  }
  bar.style.display = "";
  const counts = {};
  scopeCircuitsUnfiltered().forEach((c) => { if (c.variant) counts[c.variant] = (counts[c.variant] || 0) + 1; });
  const options = [...PROGRAM_VARIANTS.map((v) => ({ key: v.key, label: `${v.label} (${counts[v.key] || 0})` })), { key: "all", label: "Show both" }];
  bar.innerHTML = options.map((o) => `
    <button class="filter-pill ${o.key === circuitVariantFilter ? "active" : ""}" data-circuit-variant="${o.key}">${o.label}</button>
  `).join("");
  bar.querySelectorAll("[data-circuit-variant]").forEach((btn) => {
    btn.addEventListener("click", () => {
      circuitVariantFilter = btn.dataset.circuitVariant;
      selectedCircuitIds.clear();
      renderScopeDetail();
    });
  });
}

// The one place a rolling workout's availability is shown as raw fact — the
// exact date it goes live, plus what that currently means.
function availabilityCellHtml(circuit) {
  const { state } = circuitAvailability(circuit);
  if (state === "always") return `<span class="avail-state state-always">Always</span>`;
  if (state === "undated") return `<span class="avail-state state-undated">No date set</span>`;
  const d = parseDateKey(circuit.availableFrom);
  return `${d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
    <br /><span class="avail-state state-${state}">${AVAILABILITY_LABELS[state]}</span>`;
}

// ---------------- Program benchmarks (2026-09-05) ----------------
// Chris wanted these inside the program rather than in global settings. Doing
// that also collapsed a split I'd introduced: a standalone BENCHMARKS const
// drove the builder's dropdown while a second copy in APP_SETTINGS drove the
// member app, so renaming one didn't rename the other. The program owns them
// now, and the member app reads them over the bridge.
// `reps` split out from `rounds` on 2026-10-21. They are the same number
// counted differently — this label used to say "Rounds / reps" because they
// were one option — but the member's card printed "42 rounds" on a max
// push-ups test, which is just wrong. Same maths, different word.
//
// `weight` exists in the server's check constraint and is deliberately not
// offered: a weight benchmark is a 1RM test, which is a Personal Best with a
// date on it, and PRs are member-curated by design. See the note above
// benchmarkLowerIsBetter in the member app.
const BENCHMARK_SCORE_LABELS = {
  rounds: "Rounds — more is better",
  reps: "Reps — more is better",
  time: "Time — faster is better",
};

const BENCHMARK_SCORE_ORDER = ["rounds", "reps", "time"];

// A numbered prompt rather than a modal, to match the name/subtitle prompts
// either side of it — a modal for one field of three would be the odd one
// out. Returns null if cancelled, so a cancel part-way through an edit leaves
// the benchmark alone.
function askBenchmarkScoreType(current) {
  const menu = BENCHMARK_SCORE_ORDER.map((t, i) => `${i + 1}. ${BENCHMARK_SCORE_LABELS[t]}`).join("\n");
  const currentLine = current ? `\n\nCurrently: ${BENCHMARK_SCORE_LABELS[current]}` : "";
  while (true) {
    const answer = prompt(`How is this benchmark scored?\n\n${menu}${currentLine}\n\nEnter 1, 2 or 3:`,
      current ? String(BENCHMARK_SCORE_ORDER.indexOf(current) + 1) : "1");
    if (answer === null) return null;
    const pick = BENCHMARK_SCORE_ORDER[Number(answer.trim()) - 1];
    if (pick) return pick;
  }
}

function renderProgramBenchmarks(programId) {
  const section = document.getElementById("program-benchmarks");
  if (!section) return;
  // Only on a program scope: a folder or a week is a slice of a program's
  // workouts, not the program itself.
  section.style.display = programId ? "" : "none";
  if (!programId) return;

  const list = benchmarksForProgram(programId);
  // How many workouts are tagged into each, so it's obvious which slots are
  // actually programmed and which are sitting empty.
  const taggedCount = (id) => CIRCUITS.filter((c) => c.isBenchmark && c.benchmarkId === id).length;

  document.getElementById("program-benchmark-list").innerHTML = list.length
    ? list.map((b) => {
        const n = taggedCount(b.id);
        return `
        <div class="program-benchmark-row">
          <div class="program-benchmark-main">
            <p class="program-benchmark-name">${esc(b.name)}</p>
            <p class="program-benchmark-sub">${esc(b.subtitle) || "No description"}</p>
            <p class="program-benchmark-meta">${BENCHMARK_SCORE_LABELS[b.scoreType] || esc(b.scoreType)} · ${n} workout${n === 1 ? "" : "s"} tagged</p>
          </div>
          <div class="program-benchmark-actions">
            <button class="btn-ghost-lg small" data-action="edit-program-benchmark" data-benchmark-id="${esc(b.id)}">Edit</button>
            <button class="btn-ghost-lg small btn-danger" data-action="remove-program-benchmark" data-benchmark-id="${esc(b.id)}">Remove</button>
          </div>
        </div>`;
      }).join("")
    : `<p class="program-benchmark-empty">No benchmarks for this program yet. Add one, then tag a workout as it in the builder.</p>`;
}

function addBenchmarkToProgram(programId) {
  const program = programById(programId);
  if (!program) return;
  const name = prompt("Benchmark name (e.g. The Gauntlet)");
  if (!name || !name.trim()) return;
  const subtitle = prompt("Short description (e.g. 12-Minute AMRAP)") || "";
  const scoreType = askBenchmarkScoreType(null);
  if (scoreType === null) return;
  program.benchmarks = program.benchmarks || [];
  program.benchmarks.push({
    id: slugify("benchmark", name.trim()) + "-" + Date.now(),
    name: name.trim(),
    subtitle: subtitle.trim(),
    scoreType,
  });
  syncBenchmarksToMemberApp();
  renderProgramBenchmarks(programId);
}

function editProgramBenchmark(programId, benchmarkId) {
  const b = benchmarksForProgram(programId).find((x) => x.id === benchmarkId);
  if (!b) return;
  // The id is deliberately left alone: it's what every tagged workout and every
  // stored member result points at.
  const name = prompt("Benchmark name", b.name);
  if (name === null) return;
  if (name.trim()) b.name = name.trim();
  const subtitle = prompt("Short description", b.subtitle);
  if (subtitle !== null) b.subtitle = subtitle.trim();
  // Editable as of 2026-10-21. It wasn't before, so a benchmark created with
  // the wrong score type could only be fixed by removing it — which
  // untagged its workouts and, once results live on the server, would have
  // taken every member's history with it.
  const scoreType = askBenchmarkScoreType(b.scoreType);
  if (scoreType !== null) b.scoreType = scoreType;
  syncBenchmarksToMemberApp();
  renderScopeDetail();
}

function removeProgramBenchmark(programId, benchmarkId) {
  const program = programById(programId);
  if (!program) return;
  const tagged = CIRCUITS.filter((c) => c.isBenchmark && c.benchmarkId === benchmarkId);
  // Say what it costs before doing it: those workouts lose their tag, and
  // members keep results for a benchmark that no longer exists.
  const warning = tagged.length
    ? `${tagged.length} workout${tagged.length === 1 ? " is" : "s are"} tagged as this benchmark. Removing it leaves ${tagged.length === 1 ? "that workout" : "those workouts"} untagged, and members keep past results with nothing to compare them to.\n\nRemove anyway?`
    : "Remove this benchmark?";
  if (!confirm(warning)) return;
  program.benchmarks = (program.benchmarks || []).filter((b) => b.id !== benchmarkId);
  tagged.forEach((c) => { c.isBenchmark = false; c.benchmarkId = null; });
  syncBenchmarksToMemberApp();
  renderScopeDetail();
}

// Same localStorage bridge as circuits, messages and teams.
function syncBenchmarksToMemberApp() {
  const payload = PROGRAMS
    .filter((p) => (p.benchmarks || []).length)
    .map((p) => ({ programId: p.id, benchmarks: p.benchmarks.map((b) => ({ ...b })) }));
  localStorage.setItem(LIVE_BENCHMARKS_KEY, JSON.stringify(payload));
}

function renderScopeDetail() {
  persistAdminState();
  // Before the guard: the tree's counts move when workouts are added, deleted
  // or copied out of the open folder, and some of those paths return early.
  renderProgramTree();
  if (!currentScope) return;
  const isProgram = currentScope.type === "program";
  const isWeek = currentScope.type === "week";

  if (isWeek) {
    const program = programById(currentScope.programId);
    const group = weekGroupsForProgram(currentScope.programId).find((g) => g.key === currentScope.weekKey);
    const state = group ? group.state : "past";
    const title = group ? group.name : weekLabel(currentScope.weekKey);
    const stateLabel = AVAILABILITY_LABELS[state] || state;
    document.getElementById("folder-detail-title").textContent = title;
    // Same as the Library menu: Stretch & Core is named by its state, so
    // don't print the state again underneath its own name.
    document.getElementById("folder-detail-badge").textContent =
      [program ? program.name : "", stateLabel === title ? "" : stateLabel].filter(Boolean).join(" · ");
    document.getElementById("new-circuit-btn").style.display = "";
    // A week isn't a thing you can rename — its name is its date.
    document.getElementById("folder-detail-edit-btn").style.display = "none";
  } else if (isProgram) {
    const program = programById(currentScope.id);
    if (!program) return;
    document.getElementById("folder-detail-title").textContent = program.name;
    document.getElementById("folder-detail-badge").textContent = "All Workouts";
    document.getElementById("new-circuit-btn").style.display = "none";
    document.getElementById("folder-detail-edit-btn").style.display = "none";
  } else {
    const folder = folderById(currentScope.id);
    if (!folder) return;
    const program = programById(folder.program);
    document.getElementById("folder-detail-title").textContent = folder.name;
    document.getElementById("folder-detail-badge").textContent = program ? program.name : "General folder";
    document.getElementById("new-circuit-btn").style.display = "";
    document.getElementById("folder-detail-edit-btn").style.display = folder.live ? "none" : "";
  }

  renderProgramBenchmarks(isProgram ? currentScope.id : null);
  renderCircuitVariantFilter();
  const rows = currentScopeCircuits();

  // Inside one folder every row would print that folder's name, which is the
   // same words the page title already says (2026-08-19). The column only earns
  // its width where the value actually varies: a week shows availability, a
  // whole program spans folders.
  const showWhere = isWeek || isProgram;
  const whereCol = document.getElementById("circuit-table-where-col");
  whereCol.style.display = showWhere ? "" : "none";
  whereCol.textContent = isWeek ? "Available" : "Folder";

  document.getElementById("circuit-table-body").innerHTML = rows.map((c) => {
    const folder = folderById(c.folderId);
    return `
    <tr>
      <td><input type="checkbox" class="select-item-checkbox" data-role="select-circuit" data-circuit-id="${c.id}" ${selectedCircuitIds.has(c.id) ? "checked" : ""} /></td>
      <td><strong>${c.title}</strong>${c.variant ? ` <span class="variant-pill variant-${c.variant}">${(PROGRAM_VARIANTS.find((v) => v.key === c.variant) || {}).label || c.variant}</span>` : ""}${c.category !== "circuit" && c.category !== "structured" ? ` <span class="status-pill">${categoryLabel(c.category)}</span>` : ""}${c.isBenchmark ? ` <span class="status-pill benchmark-pill">${icon("trophy")} ${esc(benchmarkById(c.benchmarkId, circuitProgramId(c))?.name || "Benchmark")}</span>` : ""}<br /><span style="color:var(--deepblue);font-weight:700;font-size:11px;">${deriveWorkoutFocus(c.blocks)}</span></td>
      ${showWhere ? `<td>${isWeek ? availabilityCellHtml(c) : (folder ? folder.name : "—")}</td>` : ""}
      <td class="col-tight">${c.blocks.length} blocks</td>
      <td>
        <button class="table-action-btn" data-edit-circuit="${c.id}">Edit</button>
        ${isStructuredCircuit(c) ? `<button class="table-action-btn" data-duplicate-circuit="${c.id}">Duplicate</button>` : ""}
      </td>
    </tr>
  `;
  }).join("") || `<tr><td colspan="${showWhere ? 5 : 4}" style="text-align:center;color:var(--deepblue);padding:24px;">No workouts ${isProgram ? "in this program" : isWeek ? "in this week" : "in this folder"}.${isProgram ? "" : ' Click "+ New Workout" to add one.'}</td></tr>`;

  document.querySelectorAll("[data-edit-circuit]").forEach((btn) => {
    btn.addEventListener("click", () => openEditBuilder(btn.dataset.editCircuit));
  });
  document.querySelectorAll("[data-duplicate-circuit]").forEach((btn) => {
    btn.addEventListener("click", () => openDuplicateModal(btn.dataset.duplicateCircuit));
  });

  document.getElementById("circuit-select-all").checked = rows.length > 0 && rows.every((c) => selectedCircuitIds.has(c.id));
  renderBulkBar();
}

// ---------------- Duplicate a structured workout (2026-08-15) ----------------
// Rolling programs already duplicate through Copy to Date. Structured ones had
// no equivalent, which mattered because creating a workout there makes a single
// variant — so there was no way at all to produce a session's Home/Gym pair.

let duplicatingCircuitId = null;

function isStructuredCircuit(circuit) {
  const folder = folderById(circuit.folderId);
  const program = folder ? programById(folder.program) : null;
  return !!program && program.scheduleType === "structured";
}

// The whole point of the variant choice. Two workouts are the same scheduled
// session — one day on the calendar, shown to a combo member as a Home/Gym
// choice — precisely when they share a slotId, because SCHEDULE_TEMPLATES
// points at slots, not workout ids. So a duplicate either joins the source's
// slot (when that variant is still free) or becomes its own session.
// The source counts against its own slot here: duplicating a Home workout as
// Home would otherwise "pair" it with itself and put two Home versions on one
// scheduled day, which is the one outcome the slot model can't represent.
function duplicateJoinsSlot(source, variantKey) {
  if (!source.slotId) return false;
  return !CIRCUITS.some((c) => c.slotId === source.slotId && c.variant === variantKey);
}

function openDuplicateModal(circuitId) {
  const source = CIRCUITS.find((c) => c.id === circuitId);
  if (!source) return;
  duplicatingCircuitId = circuitId;

  // Default to the variant the source isn't — making the counterpart is the
  // reason this exists, so it should be one click away.
  const other = PROGRAM_VARIANTS.find((v) => v.key !== source.variant);
  const preselect = (other || PROGRAM_VARIANTS[0]).key;

  document.getElementById("duplicate-modal-desc").textContent = `Duplicating "${source.title}".`;
  document.getElementById("duplicate-modal-name").value = source.title;
  document.getElementById("duplicate-modal-variants").innerHTML = PROGRAM_VARIANTS.map((v) => `
    <label class="builder-availability-row">
      <input type="radio" name="duplicate-variant" value="${v.key}" ${v.key === preselect ? "checked" : ""} />
      <span>${v.label}</span>
    </label>
  `).join("");

  document.getElementById("duplicate-modal-variants")
    .querySelectorAll('input[name="duplicate-variant"]')
    .forEach((r) => r.addEventListener("change", renderDuplicateNote));

  renderDuplicateNote();
  document.getElementById("duplicate-modal-overlay").classList.add("visible");
  document.getElementById("duplicate-modal-name").focus();
}

// Says out loud which of the two things is about to happen, so pairing a
// session and making a separate one aren't distinguished by silence.
function renderDuplicateNote() {
  const source = CIRCUITS.find((c) => c.id === duplicatingCircuitId);
  if (!source) return;
  const variantKey = selectedDuplicateVariant();
  const label = (PROGRAM_VARIANTS.find((v) => v.key === variantKey) || {}).label || variantKey;
  document.getElementById("duplicate-modal-note").textContent = duplicateJoinsSlot(source, variantKey)
    ? `Saved as the ${label} version of this session — it lands on the same scheduled day, and members see it as the ${label} option.`
    : `This session already has a ${label} version, so the copy is saved as a separate workout. Add it to the schedule yourself.`;
}

function selectedDuplicateVariant() {
  const checked = document.querySelector('input[name="duplicate-variant"]:checked');
  return checked ? checked.value : PROGRAM_VARIANTS[0].key;
}

function closeDuplicateModal() {
  duplicatingCircuitId = null;
  document.getElementById("duplicate-modal-overlay").classList.remove("visible");
}

function confirmDuplicateModal() {
  const source = CIRCUITS.find((c) => c.id === duplicatingCircuitId);
  if (!source) return;
  const title = document.getElementById("duplicate-modal-name").value.trim();
  if (!title) {
    alert("Give the duplicate a name.");
    return;
  }

  const variantKey = selectedDuplicateVariant();
  const joinsSlot = duplicateJoinsSlot(source, variantKey);
  const slotId = joinsSlot ? source.slotId : `${source.slotId || source.id}-copy-${Date.now()}`;

  const copy = JSON.parse(JSON.stringify(source));
  copy.slotId = slotId;
  copy.variant = variantKey;
  copy.title = title;
  // Match the seeded id convention when the slot is free, so a paired variant
  // is named the same way the generator would have named it.
  const preferredId = `${slotId}-${variantKey}`;
  copy.id = CIRCUITS.some((c) => c.id === preferredId) ? `${preferredId}-${Date.now()}` : preferredId;

  // Sit the copy directly after its source rather than at the top of the
  // list — a pair reads as a pair.
  CIRCUITS.splice(CIRCUITS.indexOf(source) + 1, 0, copy);

  closeDuplicateModal();
  renderScopeDetail();
  renderFolderGrid();
  renderPrograms();
  renderLibrary();
}

let pendingBulkAction = null;

// In a week scope the destination is a date, not a folder — "move to next
// week" is now literally what re-dating does, and the three-step Sunday
// folder shuffle it replaces is gone.
function targetIsDate() {
  return !!currentScope && currentScope.type === "week";
}

function openTargetFolderModal(action) {
  if (selectedCircuitIds.size === 0) return;
  pendingBulkAction = action;
  const isCopy = action === "copy";
  const byDate = targetIsDate();
  const noun = byDate ? "Date" : "Folder";
  document.getElementById("target-folder-modal-title").textContent = `${isCopy ? "Copy" : "Move"} to ${noun}`;
  document.getElementById("target-folder-modal-confirm-btn").textContent = isCopy ? "Copy" : "Move";
  const count = selectedCircuitIds.size;
  document.getElementById("target-folder-modal-desc").textContent =
    `${count} workout${count === 1 ? "" : "s"} selected. Choose ${byDate ? "the date" : "where"} to ${isCopy ? "copy" : "move"} ${count === 1 ? "it" : "them"} to.`;

  document.getElementById("target-folder-modal-field").style.display = byDate ? "none" : "";
  document.getElementById("target-date-modal-field").style.display = byDate ? "" : "none";
  document.getElementById("target-date-modal-note").textContent = "";

  if (byDate) {
    // Default to the week after the one you're standing in — the overwhelmingly
    // common case is pushing content forward.
    const from = currentScope.weekKey === "always" || currentScope.weekKey === "undated"
      ? currentWeekStartKey()
      : currentScope.weekKey;
    document.getElementById("target-date-modal-input").value = shiftWeeks(from, 1);
    updateTargetDateNote();
  } else {
    const excludeId = currentScope && currentScope.type === "folder" ? currentScope.id : null;
    const select = document.getElementById("target-folder-modal-select");
    select.innerHTML = FOLDERS.filter((f) => f.id !== excludeId).map((f) => {
      const program = programById(f.program);
      return `<option value="${f.id}">${f.name} (${program ? program.name : "General"})</option>`;
    }).join("");
  }

  document.getElementById("target-folder-modal-overlay").classList.add("visible");
}

function updateTargetDateNote() {
  const value = document.getElementById("target-date-modal-input").value;
  const note = document.getElementById("target-date-modal-note");
  if (!value) {
    note.textContent = "";
    return;
  }
  const { state } = circuitAvailability({ availableFrom: value });
  note.textContent = `${weekLabel(weekStartKey(value))} · ${AVAILABILITY_LABELS[state]}`;
}

function closeTargetFolderModal() {
  document.getElementById("target-folder-modal-overlay").classList.remove("visible");
  pendingBulkAction = null;
}

function confirmTargetFolderModal() {
  if (!pendingBulkAction) return;
  const byDate = targetIsDate();
  const targetDate = document.getElementById("target-date-modal-input").value;
  const targetId = document.getElementById("target-folder-modal-select").value;
  if (byDate ? !targetDate : !targetId) return;

  // Re-dating a workout is how content moves between weeks now. Copying is
  // how you re-run an old session without erasing the record that it ran
  // back then — which is why reuse duplicates rather than re-dates.
  // A WORKOUT TAKES ITS DESTINATION'S CATEGORY (Chris, 2026-12-28).
  //
  // category is not decoration: it is what the member app's home feed filters
  // on. app.js:11254 shows a rolling week's workouts with
  //
  //   !isEvergreen(c) && c.category !== "structured"
  //
  // so a workout tagged "structured" is deliberately invisible in a rolling
  // programme - that tag is how a structured programme's content stays out of
  // a rolling feed it was never meant to appear in.
  //
  // Copy to moved the folder and left the tag, so copying out of 30 Minute Burn
  // into a rolling programme produced workouts that published correctly, passed
  // every check, sat in the database with the right program_id, reached the
  // member's phone - and rendered nowhere. Chris lost an evening to it, and the
  // reason it was so hard to see is that nothing failed: the pull reported
  // three workouts for the right programme and the feed showed none of them.
  //
  // Evergreen content (stretch, core-burn) is evergreen in any programme and
  // keeps its tag; isEvergreen is checked before the structured test, so those
  // show either way.
  const retagForDestination = (c) => {
    if (c.category === "stretch" || c.category === "core-burn") return;
    const prog = programById(circuitProgramId(c));
    if (!prog) return;
    c.category = prog.scheduleType === "structured" ? "structured" : "circuit";
  };

  const applyTarget = (c) => {
    if (!byDate) {
      c.folderId = targetId;
      retagForDestination(c);
      return;
    }
    c.availableFrom = targetDate;
    delete c.always;
    retagForDestination(c);
  };

  if (pendingBulkAction === "copy") {
    // Snapshot the selected circuits before mutating CIRCUITS, since unshifting
    // into it mid-iteration would shift indices out from under a live forEach.
    const toCopy = CIRCUITS.filter((c) => selectedCircuitIds.has(c.id));
    // A COPY NEEDS ITS OWN SLOT, NOT JUST ITS OWN ID (Chris, 2026-12-28).
    //
    // This gave the copy a fresh id and left slotId and variant alone, so the
    // new workout publishes as a different row claiming a session another
    // workout already owns - and `unique (slot_id, variant)` refuses it:
    //
    //   duplicate key value violates unique constraint
    //   "workouts_slot_id_variant_key"
    //
    // Every copy of a structured workout failed this way. It cost nothing while
    // copies only ever lived in this browser; the constraint only exists on the
    // server, and admin only started writing there on 12-25.
    //
    // ONE NEW SLOT PER SOURCE SLOT, not one per workout. Copying a session
    // means copying its Home AND Gym variants, and those two are a pair exactly
    // because they share a slotId. Stamping each one separately would publish
    // them fine and silently break the pairing - two half-sessions that no
    // longer know about each other, which is worse than the error it fixes.
    const stamp = Date.now();
    const newSlotFor = new Map();
    toCopy.forEach((c, i) => {
      const copy = JSON.parse(JSON.stringify(c));
      copy.id = c.id + "-copy-" + stamp + "-" + i;
      // Rolling workouts have no slot - availability is a date - so there is
      // nothing to rename and nothing to collide with.
      if (c.slotId) {
        if (!newSlotFor.has(c.slotId)) newSlotFor.set(c.slotId, c.slotId + "-copy-" + stamp);
        copy.slotId = newSlotFor.get(c.slotId);
      }
      applyTarget(copy);
      CIRCUITS.unshift(copy);
      syncCircuitToMemberApp(copy);
    });
  } else {
    CIRCUITS.forEach((c) => {
      if (!selectedCircuitIds.has(c.id)) return;
      applyTarget(c);
      syncCircuitToMemberApp(c);
    });
  }

  selectedCircuitIds.clear();
  closeTargetFolderModal();
  renderScopeDetail();
  renderFolderGrid();
  renderPrograms();
  renderLibrary();
}

// Lifted out of the folder bar's click listener (2026-12-30) so the Library's
// bar can call the same thing. Duplicating it would have been two delete paths
// to keep in step, and the server half is exactly the half that would rot.
function deleteSelectedCircuits() {
  if (selectedCircuitIds.size === 0) return;
  if (!confirm(`Delete ${selectedCircuitIds.size} workout(s)? This can't be undone.`)) return;
  // The server too, or it is not deleted. The member app treats the server as
  // authoritative for a program, so a workout removed only here comes
  // straight back on the next pull.
  const deletingIds = Array.from(selectedCircuitIds);
  for (let i = CIRCUITS.length - 1; i >= 0; i--) {
    if (selectedCircuitIds.has(CIRCUITS[i].id)) CIRCUITS.splice(i, 1);
  }
  deletingIds.forEach((id) => {
    deleteCircuitFromServer(id)
      .then((r) => reportPublish("Deleting workout " + id, id, r))
      .catch((e) => reportPublish("Deleting workout " + id, id, { ok: false, reason: String(e) }));
  });
  selectedCircuitIds.clear();
  renderScopeDetail();
  renderFolderGrid();
  renderPrograms();
  // The Library is a view of the same workouts, so it has to be told as well -
  // otherwise a deleted row stays on screen until something else redraws it.
  if (typeof libraryProgramId !== "undefined" && libraryProgramId !== null) renderLibrary();
}

function renderBulkBar() {
  const bar = document.getElementById("circuit-bulk-bar");
  bar.classList.toggle("visible", selectedCircuitIds.size > 0);
  document.getElementById("circuit-bulk-count").textContent = `${selectedCircuitIds.size} selected`;

  // The Library has its own bar, because the folder view's lives inside that
  // view's markup and is simply not on screen from the Library. Queried rather
  // than assumed: the Library pane is re-rendered, so this is absent until the
  // Library has been opened at least once.
  const libBar = document.getElementById("library-bulk-bar");
  if (libBar) {
    libBar.classList.toggle("visible", selectedCircuitIds.size > 0);
    const libCount = document.getElementById("library-bulk-count");
    if (libCount) libCount.textContent = `${selectedCircuitIds.size} selected`;
  }
  // The modal already renamed itself for week scopes; the buttons that open it
  // didn't, so a rolling program offered "Copy to Folder" and then asked for a
  // date. Label them for the destination that actually applies.
  const noun = targetIsDate() ? "Date" : "Folder";
  document.getElementById("bulk-copy-btn").textContent = `Copy to ${noun}`;
  document.getElementById("bulk-move-btn").textContent = `Move to ${noun}`;
}

let editingFolderId = null;

function openFolderModal() {
  editingFolderId = null;
  document.getElementById("folder-modal-title").textContent = "New Folder";
  document.getElementById("folder-modal-save-btn").textContent = "Create Folder";
  document.getElementById("folder-modal-name").value = "";
  document.getElementById("folder-modal-program").value = "";
  document.getElementById("folder-modal-overlay").classList.add("visible");
}

function openEditFolderModal(folderId) {
  const folder = folderById(folderId);
  if (!folder) return;
  editingFolderId = folderId;
  document.getElementById("folder-modal-title").textContent = "Rename Folder";
  document.getElementById("folder-modal-save-btn").textContent = "Save Changes";
  document.getElementById("folder-modal-name").value = folder.name;
  document.getElementById("folder-modal-program").value = folder.program || "";
  document.getElementById("folder-modal-overlay").classList.add("visible");
}

function closeFolderModal() {
  document.getElementById("folder-modal-overlay").classList.remove("visible");
  editingFolderId = null;
}

function saveNewFolder() {
  const name = document.getElementById("folder-modal-name").value.trim();
  if (!name) {
    alert("Enter a name for the folder.");
    return;
  }
  const program = document.getElementById("folder-modal-program").value || null;

  if (editingFolderId) {
    const folder = folderById(editingFolderId);
    folder.name = name;
    folder.program = program;
    syncFolderToServer(folder);
  } else {
    const folder = { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(), name, program };
    FOLDERS.push(folder);
    syncFolderToServer(folder);
  }
  closeFolderModal();
  renderFolderGrid();
  if (currentScope && currentScope.type === "folder") renderScopeDetail();
}

// ---------------- Circuit Builder ----------------

function defaultBlockValues(type) {
  switch (type) {
    case "interval":
      return { label: "New Circuit", timed: true, rounds: 2, work: 40, rest: 20, exercises: [{ name: "", reps: 12 }] };
    case "superset":
      return { label: "New Superset", rounds: 3, rest: 60, exercises: [{ name: "", reps: 12 }, { name: "", reps: 12 }] };
    case "straight":
      // 60s, not 30 (Chris, 2026-12-26). The old default was almost never
      // what got programmed - only 4 blocks in the whole library sat at 30s,
      // against 241 at 45s - so it was a number that always had to be
      // changed. Still editable per block; this is only what it opens at.
      return { label: "New Straight Sets", exerciseName: "", sets: 3, reps: 12, rest: 60 };
    case "ladder":
      return { label: "New Rep Ladder", exerciseName: "", scheme: "10,8,6,4,2,4,6,8,10", rest: 15 };
    case "cardio-choice":
      return { label: "Cardio — Your Choice", durationMin: 15 };
    // Seconds, not minutes: every other rest field in this builder is
    // seconds, and one unit that means two things is how 120 gets typed into
    // a box expecting 2. 120 is the default because the case Chris described
    // was a two-minute break after an AMRAP.
    case "rest":
      return { label: "Rest", rest: 120 };
    case "amrap":
      return { label: "New AMRAP", durationMin: 10, exercises: [{ name: "", reps: 10 }] };
    case "emom":
      return { label: "New EMOM", durationMin: 10, intervalSec: 60, exercises: [{ name: "", reps: 10 }] };
    default:
      return {};
  }
}

let builderBlocks = [];
let builderFolderId = null;
let editingCircuitId = null;
// Set when the workout being edited is one of a Home/Gym pair — see
// PROGRAM_VARIANTS. builderSlotId identifies the shared session; the pills
// switch which variant's exercises are on screen (2026-08-15).
let builderSlotId = null;
let builderVariantKey = null;

// Set when authoring into a rolling program, which has no folder to file
// into — the workout's own date decides where it lands.
let builderProgramId = null;

// Shows the availability block and preselects nothing for a new workout;
// `preset` is the existing availability when editing, or a suggested date
// when creating inside a week group.
// `structured` switches which choices are on offer. A structured programme
// publishes by its week plan, so a date means nothing there — but "always
// available" means exactly what it does anywhere else, and that is the whole
// point of showing this block to a structured programme at all (2026-11-05).
//
// Before this, the block was hidden for structured programmes and the category
// was locked to "structured", so a structured programme could hold NOTHING but
// scheduled workouts. Chris's ask was a stretching folder that "would sit in
// their calendar section, or perhaps home, and just be available to do
// whenever they want" — there was no way to author one.
function setBuilderAvailability(show, preset = {}, structured = false) {
  document.getElementById("builder-availability").style.display = show ? "" : "none";
  const schedRadio = document.getElementById("builder-availability-scheduled");
  const datedRadio = document.getElementById("builder-availability-dated");
  const alwaysRadio = document.getElementById("builder-availability-always");
  const dateInput = document.getElementById("builder-available-from");
  document.getElementById("builder-availability-scheduled-row").style.display = structured ? "" : "none";
  // A date is meaningless on a structured programme: the week plan decides.
  document.getElementById("builder-availability-dated-row").style.display = structured ? "none" : "";
  schedRadio.checked = false;
  datedRadio.checked = false;
  alwaysRadio.checked = false;
  dateInput.value = "";
  document.getElementById("builder-availability-note").textContent = "";
  if (!show) return;

  if (preset.always) {
    alwaysRadio.checked = true;
  } else if (structured) {
    // PRESELECTED, unlike the rolling case. On a rolling programme an
    // unanswered question means "invisible", so a default could publish
    // something nobody meant to publish. Here it is the opposite: every
    // structured workout that already exists is on the schedule, and this
    // field did not exist when they were made. Leaving it blank would reject
    // the save of every one of them on the next edit.
    schedRadio.checked = true;
  } else if (preset.availableFrom) {
    datedRadio.checked = true;
    dateInput.value = preset.availableFrom;
  } else if (preset.suggestedDate) {
    // Entering from a week group suggests that week's date but still makes
    // you tick the radio, so the choice is always deliberate.
    dateInput.value = preset.suggestedDate;
  }
  updateBuilderAvailabilityNote();
}

// Tells you, in plain words, what the date you just picked will actually do.
function updateBuilderAvailabilityNote() {
  const note = document.getElementById("builder-availability-note");
  if (document.getElementById("builder-availability-always").checked) {
    note.textContent = "Members will always see this workout.";
    return;
  }
  if (document.getElementById("builder-availability-scheduled").checked) {
    note.textContent = "Appears on the day the program's week plan puts it on.";
    return;
  }
  const value = document.getElementById("builder-available-from").value;
  if (!value) {
    note.textContent = "";
    return;
  }
  const { state } = circuitAvailability({ availableFrom: value });
  note.textContent = {
    live: "Goes live immediately — this date is in the current week.",
    "last-week": "Shows under Last Week's Workouts, and drops off members' app next week.",
    scheduled: `Hidden from members until ${weekLabel(weekStartKey(value))} begins.`,
    past: "Already past — this won't appear in the member app, only in the Library.",
  }[state] || "";
}

// Type is no longer a field at all (2026-08-19). Chris: "Is the type field
// necessary? Are we not answering that question by selecting available from or
// stretch and core?" He's right, and keeping both was worse than redundant —
// they could disagree. An "always available" workout still typed Circuit
// matches neither isEvergreen() nor a live week in the member app, so it would
// have shown up nowhere at all.
//
// Structured programs keep their own "structured" category; everything else is
// read off the availability choice at save time.
let builderCategoryLocked = null;
let builderPreviousCategory = null;

function setBuilderCategoryField(structured, value) {
  builderCategoryLocked = structured ? (value || "structured") : null;
  builderPreviousCategory = value || null;
}

function derivedCircuitCategory(availability) {
  // "Always available" means NOT on a schedule, and that is true whatever kind
  // of programme it belongs to. Checked BEFORE the structured lock: the lock
  // used to win, which is what made anytime content impossible to create for
  // a structured programme (2026-11-05).
  if (availability.always) {
    return builderPreviousCategory === "core-burn" ? "core-burn" : "stretch";
  }
  if (builderCategoryLocked) return builderCategoryLocked;
  if (!availability.always) return "circuit";
  // stretch vs core-burn is a split the member app never acts on — both sit in
  // STRETCH_CORE_CATEGORIES — and Chris carries the distinction in the name.
  // Preserved where it already exists so nothing silently reclassifies.
  return builderPreviousCategory === "core-burn" ? "core-burn" : "stretch";
}

function openBuilder(folderId) {
  editingCircuitId = null;
  // A brand-new workout isn't part of a variant pair yet — creating both
  // sides from scratch isn't built (see note in openEditBuilder).
  builderSlotId = null;
  builderVariantKey = null;
  builderFolderId = folderId;
  builderProgramId = null;
  const folder = folderById(folderId);
  const program = programById(folder ? folder.program : null);
  const structuredFolder = !!program && program.scheduleType === "structured";
  // Shown for a structured programme now, so a workout can be made that is
  // NOT on the schedule. Still hidden for the working folder and anything
  // without a programme, where there is nothing to choose between.
  setBuilderAvailability(structuredFolder, {}, structuredFolder);
  document.getElementById("builder-folder-label").textContent =
    `Adding to: ${folder ? folder.name : "—"}${program ? " · " + program.name : ""}`;
  document.getElementById("builder-title").value = "";
  document.getElementById("builder-tag").value = "";
  setBuilderCategoryField(!!program && program.scheduleType === "structured", null);
  document.getElementById("builder-focus").value = "";
  document.getElementById("builder-difficulty").value = "Intermediate";
  document.getElementById("builder-desc").value = "";
  document.getElementById("builder-is-benchmark").checked = false;
  document.getElementById("builder-benchmark-select").innerHTML = benchmarkOptionsHtml();
  document.getElementById("builder-benchmark-select-wrap").style.display = "none";
  builderBlocks = [];
  builderActiveSlot = null;
  clearBuilderFilters();
  document.getElementById("builder-library-search").value = "";
  renderBuilderBlocks();
  renderBuilderLibraryFilters();
  renderBuilderLibraryList();
  document.getElementById("builder-overlay").classList.add("visible");
}

// New workout in a rolling program. There's no folder to add to — the date
// picked in the availability block is what files it.
function openRollingBuilder(programId, suggestedDate) {
  openBuilder(null);
  builderProgramId = programId;
  const program = programById(programId);
  document.getElementById("builder-folder-label").textContent =
    `Adding to: ${program ? program.name : "—"} · filed by its availability date`;
  setBuilderAvailability(true, { suggestedDate });
}

// Reverses builderBlocksToSchema() for editing an existing workout — reconstructs
// builder-shape blocks from the saved schema. exerciseId isn't stored on the schema
// (see builderBlocksToSchema), so it's best-effort re-matched by name here; a
// missing match just means that slot's exerciseId is null until re-picked.
function exerciseIdByName(name) {
  const ex = EXERCISE_LIBRARY.find((x) => x.name === name);
  return ex ? ex.id : null;
}

function schemaBlockToBuilderBlock(block) {
  switch (block.type) {
    case "interval":
      return {
        type: "interval",
        values: {
          label: block.label,
          // Anything saved as rep-based before the toggle was removed opens as
          // a timed circuit, picking up the default work window (2026-08-18).
          // Nothing in the content was ever saved that way, so this is only a
          // guard against an old bridged workout.
          timed: true,
          rounds: block.rounds,
          work: block.work || 40,
          rest: block.rest,
          exercises: block.exercises.map((e) => ({ name: e.name, exerciseId: exerciseIdByName(e.name), reps: e.reps || 12, cue: e.cue })),
        },
      };
    case "superset":
      return {
        type: "superset",
        values: {
          label: block.label,
          rounds: block.rounds,
          rest: block.rest,
          exercises: block.exercises.map(exerciseToBuilderRow),
        },
      };
    case "straight":
      return {
        type: "straight",
        values: {
          label: block.label,
          exerciseName: block.exercise.name,
          exerciseId: exerciseIdByName(block.exercise.name),
          cue: block.exercise.cue,
          sets: block.sets,
          reps: block.reps,
          hold: block.hold,
          rest: block.rest,
        },
        selected: false,
      };
    case "ladder":
      return {
        type: "ladder",
        values: {
          label: block.label,
          exerciseName: block.exercise.name,
          exerciseId: exerciseIdByName(block.exercise.name),
          cue: block.exercise.cue,
          scheme: block.scheme.join(","),
          rest: block.rest,
        },
      };
    case "amrap":
      return {
        type: "amrap",
        values: {
          label: block.label,
          durationMin: Math.round(block.duration / 60),
          exercises: block.exercises.map(exerciseToBuilderRow),
        },
      };
    case "emom":
      return {
        type: "emom",
        values: {
          label: block.label,
          durationMin: Math.round(block.duration / 60),
          intervalSec: block.interval,
          exercises: block.exercises.map(exerciseToBuilderRow),
        },
      };
    default:
      return null;
  }
}

// Switching variants saves whatever's on screen into the variant you're
// leaving, so exercise picks aren't lost mid-edit.
function switchBuilderVariant(variantKey) {
  if (!builderSlotId || variantKey === builderVariantKey) return;
  stashBuilderVariantBlocks();
  builderVariantKey = variantKey;
  const sibling = CIRCUITS.find((c) => c.slotId === builderSlotId && c.variant === variantKey);
  builderBlocks = sibling ? sibling.blocks.map(schemaBlockToBuilderBlock).filter(Boolean) : [];
  builderActiveSlot = null;
  editingCircuitId = sibling ? sibling.id : null;
  renderBuilderVariantPills();
  renderBuilderBlocks();
  renderBuilderLibraryList();
}

// Writes the on-screen blocks back to the variant currently being edited,
// without going through the full save path.
function stashBuilderVariantBlocks() {
  if (!editingCircuitId) return;
  const idx = CIRCUITS.findIndex((c) => c.id === editingCircuitId);
  if (idx === -1) return;
  CIRCUITS[idx] = { ...CIRCUITS[idx], blocks: builderBlocksToSchema() };
}

function renderBuilderVariantPills() {
  const bar = document.getElementById("builder-variant-bar");
  if (!builderSlotId) {
    bar.style.display = "none";
    return;
  }
  bar.style.display = "";
  document.getElementById("builder-variant-pills").innerHTML = PROGRAM_VARIANTS.map((v) => `
    <button class="filter-pill ${v.key === builderVariantKey ? "active" : ""}" data-builder-variant="${v.key}">${v.label}</button>
  `).join("");
  document.querySelectorAll("[data-builder-variant]").forEach((btn) => {
    btn.addEventListener("click", () => switchBuilderVariant(btn.dataset.builderVariant));
  });
}

// Structure is authored once and applies to every variant — only the
// exercises in each block differ. Copies the shared fields across, keeping
// each variant's own exercise picks intact.
function syncStructureToSiblingVariants(source) {
  if (!source.slotId) return;
  CIRCUITS.forEach((c, i) => {
    if (c.slotId !== source.slotId || c.id === source.id) return;
    const blocks = source.blocks.map((sb, bi) => {
      const own = c.blocks[bi];
      // Same block type: keep this variant's exercises, take everything else.
      if (own && own.type === sb.type) {
        return own.exercise
          ? { ...sb, exercise: own.exercise }
          : { ...sb, exercises: own.exercises };
      }
      // Block added or its type changed — the variant has no matching
      // exercises to preserve, so it inherits the source's as a starting point.
      return JSON.parse(JSON.stringify(sb));
    });
    CIRCUITS[i] = {
      ...c,
      tag: source.tag,
      title: source.title,
      focus: source.focus,
      difficulty: source.difficulty,
      desc: source.desc,
      isBenchmark: source.isBenchmark,
      benchmarkId: source.benchmarkId,
      blocks,
    };
  });
}

function openEditBuilder(circuitId) {
  const circuit = CIRCUITS.find((c) => c.id === circuitId);
  if (!circuit) return;
  editingCircuitId = circuitId;
  builderFolderId = circuit.folderId || null;
  builderProgramId = circuit.programId || null;
  const folder = folderById(circuit.folderId);
  const program = programById(circuitProgramId(circuit));
  document.getElementById("builder-folder-label").textContent = builderProgramId
    ? `Editing in: ${program ? program.name : "—"} · filed by its availability date`
    : `Editing in: ${folder ? folder.name : "—"}${program ? " · " + program.name : ""}`;
  // Rolling workouts carry availability; structured ones are published by
  // the schedule template, so the field would be meaningless there.
  // isStructuredCircuit() reads the folder's programme, not the circuit's
  // category — so an ANYTIME workout inside a structured programme still
  // counts as structured here, which is what keeps its two options on offer
  // when it is edited again.
  const structuredCircuit = isStructuredCircuit(circuit);
  setBuilderAvailability(!!builderProgramId || structuredCircuit, {
    always: circuit.always,
    availableFrom: circuit.availableFrom,
  }, structuredCircuit);
  document.getElementById("builder-title").value = circuit.title;
  document.getElementById("builder-tag").value = circuit.tag;
  setBuilderCategoryField(isStructuredCircuit(circuit), circuit.category);
  document.getElementById("builder-focus").value = circuit.focus;
  document.getElementById("builder-difficulty").value = circuit.difficulty;
  document.getElementById("builder-desc").value = circuit.desc;
  document.getElementById("builder-is-benchmark").checked = !!circuit.isBenchmark;
  document.getElementById("builder-benchmark-select").innerHTML = benchmarkOptionsHtml();
  document.getElementById("builder-benchmark-select-wrap").style.display = circuit.isBenchmark ? "" : "none";
  if (circuit.isBenchmark) document.getElementById("builder-benchmark-select").value = circuit.benchmarkId;
  builderSlotId = circuit.slotId || null;
  builderVariantKey = circuit.variant || null;
  renderBuilderVariantPills();
  builderBlocks = circuit.blocks.map(schemaBlockToBuilderBlock).filter(Boolean);
  builderActiveSlot = null;
  clearBuilderFilters();
  document.getElementById("builder-library-search").value = "";
  renderBuilderBlocks();
  renderBuilderLibraryFilters();
  renderBuilderLibraryList();
  document.getElementById("builder-overlay").classList.add("visible");
}

// A block's type dropdown only offers types compatible with how many exercises
// it currently holds — single-exercise (straight/ladder) vs. multi-exercise
// (superset/interval/amrap/emom). Combining/splitting is what moves a block
// between those two families.
function compatibleTypesFor(block) {
  if (block.type === "cardio-choice") return ["cardio-choice"];
  // Nothing to convert to or from: a rest holds no exercises, so turning it
  // into a superset would invent two empty ones.
  if (block.type === "rest") return ["rest"];
  if (block.type === "straight" || block.type === "ladder") return ["straight", "ladder"];
  return ["superset", "interval", "amrap", "emom"];
}

// Note: nothing to carry over for the explainer text — it's derived from the
// new type via BLOCK_FORMAT_NOTES, so switching a block's type now swaps its
// "Before You Start" copy automatically (2026-08-12).
function convertBlockType(block, newType) {
  const fresh = defaultBlockValues(newType);
  const singleFamily = newType === "straight" || newType === "ladder";
  if (singleFamily && block.values.exerciseName) {
    fresh.exerciseName = block.values.exerciseName;
    fresh.exerciseId = block.values.exerciseId;
    fresh.cue = block.values.cue;
    fresh.label = block.values.exerciseName;
  }
  if (!singleFamily && block.values.exercises) {
    fresh.exercises = block.values.exercises.map((e) => ({ name: e.name, exerciseId: e.exerciseId, reps: e.reps || 10, cue: e.cue }));
    fresh.label = blockTypeLabel(newType);
  }
  return { type: newType, values: fresh };
}

function combineSelected(targetType) {
  const selectedIndices = builderBlocks
    .map((b, i) => (blockHasOneExercise(b) && b.selected ? i : -1))
    .filter((i) => i !== -1);
  if (selectedIndices.length < 2) return;

  const exercises = selectedIndices.map((i) => {
    const v = builderBlocks[i].values;
    // Carries the hold across. Adding one before combining is the documented
    // way to get a hold onto an exercise inside a superset, so dropping it
    // here would break the only route there is.
    return { name: v.exerciseName, exerciseId: v.exerciseId, reps: v.reps || 10, cue: v.cue, ...(v.hold ? { hold: v.hold } : {}), ...(v.drop ? { drop: true } : {}) };
  });

  const fresh = defaultBlockValues(targetType);
  fresh.exercises = targetType === "interval" ? exercises.map((e) => ({ name: e.name, exerciseId: e.exerciseId, cue: e.cue })) : exercises;
  fresh.label = blockTypeLabel(targetType);
  const newBlock = { type: targetType, values: fresh };

  const insertAt = selectedIndices[0];
  for (let k = selectedIndices.length - 1; k >= 0; k--) {
    builderBlocks.splice(selectedIndices[k], 1);
  }
  builderBlocks.splice(insertAt, 0, newBlock);
  renderBuilderBlocks();
}

// A static hold is a superset of one lift with itself: the reps, then the
// hold (2026-08-23, Chris). Building it that way means the member app has a
// single screen for "several actions, one set" instead of a bespoke one, and
// the hold row is then editable, removable and re-orderable like any other.
// 20s is the starting point because that's the length Chris quoted, not a rule.
function addSegmentToSelected(kind) {
  const i = builderBlocks.findIndex((b) => blockHasOneExercise(b) && b.selected);
  if (i === -1) return;
  const v = builderBlocks[i].values;
  const reps = Number(v.reps) || 10;
  const fresh = defaultBlockValues("superset");
  fresh.label = v.exerciseName || blockTypeLabel("superset");
  fresh.rest = v.rest;
  fresh.rounds = Number(v.sets) || 3;
  // Same exercise by default in both cases. Point the second row at a
  // dedicated library entry ("... Static Hold") if you want it to carry its
  // own video and cues — neither row logs weight, so nothing splits.
  const second = kind === "hold"
    ? { name: v.exerciseName, exerciseId: v.exerciseId, reps: 0, hold: 20 }
    // A drop is the same lift again at a lighter load. No weight field on it
    // (Chris, 2026-08-23: "it will always be less than the first set anyway"),
    // so the row carries only its rep target.
    : { name: v.exerciseName, exerciseId: v.exerciseId, reps, drop: true };
  fresh.exercises = [
    { name: v.exerciseName, exerciseId: v.exerciseId, cue: v.cue, reps },
    second,
  ];
  builderBlocks[i] = { type: "superset", values: fresh };
  renderBuilderBlocks();
}

function splitBlock(bi) {
  const block = builderBlocks[bi];
  if (!block.values.exercises) return;
  const newItems = block.values.exercises
    .filter((e) => e.name)
    .map((e) => ({
      type: "straight",
      values: { label: e.name, exerciseName: e.name, exerciseId: e.exerciseId, cue: e.cue, sets: 3, reps: e.reps || 12, rest: 60, ...(e.hold ? { hold: e.hold } : {}) },
      selected: false,
    }));
  builderBlocks.splice(bi, 1, ...newItems);
  renderBuilderBlocks();
}

function closeBuilder() {
  document.getElementById("builder-overlay").classList.remove("visible");
}

// One place decides what an exercise's video slot looks like — the library
// card, the block panel and the exercise rows all call this, so they can't
// drift apart and the hover-to-preview only has to be added once (2026-08-19).
function exerciseVideoSlotHtml(name, variantClass) {
  const ex = name ? EXERCISE_LIBRARY.find((e) => e.name === name) : null;
  const has = !!(ex && ex.videoUrl);
  const title = !name
    ? "No exercise chosen yet"
    : has ? `Video: ${name}` : `No video yet for ${name} — add one from the Exercises page`;
  // Carries the same cover frame and hover preview as the Exercises page
  // (2026-10-08, Chris: "I checked page/pop up for building a workout, and the
  // changes to not reflect there yet"). data-clip is what the preview wiring
  // looks for, so the two lists share one implementation.
  return `<span class="ex-video-slot ${variantClass} ${has ? "has-video" : ""}"
    ${has ? `data-clip="${ex.videoUrl}"` : ""} title="${title}">${
    has ? `<img class="ex-slot-cover" loading="lazy" alt="" src="${posterUrlFor(ex.videoUrl)}"
             onerror="this.style.display='none'">` : ""
  }<span class="ex-slot-icon">${icon(has ? "play" : "video")}</span></span>`;
}

// straight and ladder hold exactly one exercise; the others hold a list. Drives
// which controls a block gets — the selection checkbox, the exercise chooser vs.
// a per-row list, and where a static hold's line hangs.
// (The video thumbnails these rows used to carry came out 2026-08-22, Chris:
// once an exercise is in a workout the icon earns nothing and costs the name
// the width it needs. The library picker on the right still shows them.)
function blockHasOneExercise(block) {
  return block.type === "straight" || block.type === "ladder";
}

// The block label used to be a text field in the builder — Chris didn't want
// to name every block (2026-08-19). Members still see a label on every block,
// in the list and at the top of the player, so it's derived rather than
// dropped: a single-exercise block is named by its exercise, everything else
// by its format.
function derivedBlockLabel(b) {
  if (blockHasOneExercise(b)) return b.values.exerciseName || blockTypeLabel(b.type);
  return blockTypeLabel(b.type);
}

function chosenExercisePill(name, i, ei) {
  const active = isActiveSlot(i, ei) ? " active-slot" : "";
  // title, so a name too long for the pill is still readable on hover — the
  // single-exercise chooser has had one; these row pills hadn't. Chris has
  // real workouts with 20-30 character names, and this is a desktop tool, so
  // hover is a real answer here in a way it wouldn't be on the member app.
  return `<div class="chosen-exercise ${name ? "" : "empty"}${active}" title="${name || ""}" data-action="choose-exercise" data-block-index="${i}" data-ex-index="${ei}">${name || "+ Choose Exercise"}</div>`;
}

// Split in two (2026-08-19). The block's own fields — rounds, rest, duration,
// and for a single-exercise block its exercise and numbers — now sit in the
// header row where the name field used to be. What's left below is the
// exercise list, which only the multi-exercise formats have. A straight set
// therefore comes to exactly one line.
function blockTopFields(block, i) {
  const v = block.values;
  const num = (label, field, value, min, cls) =>
    `<label class="inline-field ${cls || ""}">${label}<input type="number" min="${min}" value="${value}" data-block-index="${i}" data-field="${field}" /></label>`;
  const repsField = (value) =>
    `<label class="inline-field">Reps<input type="text" inputmode="numeric" value="${esc(String(value == null ? "" : value))}" data-block-index="${i}" data-field="reps" title="A number, a scheme like 10,8,8,6, or words: 8 each leg" /></label>`;
  const chooser = () => `
    <label class="modal-field inline-grow">Exercise
      <div class="chosen-exercise-lg ${v.exerciseName ? "" : "empty"}${isActiveSlot(i, null) ? " active-slot" : ""}"
           title="${v.exerciseName || ""}" data-action="choose-exercise" data-block-index="${i}">${v.exerciseName || "+ Choose Exercise"}</div>
    </label>
  `;
  // Appended to the exercise name on the member's screen rather than replacing
  // it (2026-10-09) — see exerciseDisplayName in app.js for why the name itself
  // stays the library's.
  const cue = () => `
    <label class="inline-field wide">Note
      <input type="text" placeholder="e.g. Left Leg" value="${esc(v.cue || "")}"
             data-block-index="${i}" data-field="cue"
             title="Shown after the exercise name: &quot;${esc(v.exerciseName || "Exercise")} — Left Leg&quot;" />
    </label>
  `;

  switch (block.type) {
    // Circuits are always timed (2026-08-18). The rep-based variant this
    // toggle used to offer put one exercise per screen with a rest after
    // every station — but Chris programs rep work as "all the exercises,
    // then rest", which is exactly what a Superset already does.
    case "interval":
      return num("Rounds", "rounds", v.rounds, 1) + num("Work (s)", "work", v.work, 1) + num("Rest (s)", "rest", v.rest, 0);
    case "superset":
      return num("Rounds", "rounds", v.rounds, 1) + num("Rest (s)", "rest", v.rest, 0);
    case "straight":
      // Reps is TEXT, not a number input (2026-10-26): "8 each leg" has to be
      // typeable here as well as on a superset row, which already used text.
      return chooser() + cue() + num("Sets", "sets", v.sets, 1) + repsField(v.reps) + num("Rest (s)", "rest", v.rest, 0);
    case "ladder":
      return chooser() + cue()
        + `<label class="inline-field wide">Rep scheme<input type="text" value="${v.scheme}" data-block-index="${i}" data-field="scheme" /></label>`
        + num("Rest (s)", "rest", v.rest, 0);
    case "cardio-choice":
      return num("Duration (min)", "durationMin", v.durationMin, 1, "wide");
    case "rest":
      return num("Rest (s)", "rest", v.rest, 0, "wide");
    case "amrap":
      return num("Duration (min)", "durationMin", v.durationMin, 1, "wide");
    case "emom":
      return num("Duration (min)", "durationMin", v.durationMin, 1, "wide") + num("Interval (s)", "intervalSec", v.intervalSec, 10);
    default:
      return "";
  }
}

// Sits in the header beside Split, rather than on a line of its own under
// the list — that line was costing every combined block ~40px (2026-08-19).
function blockAddExerciseBtn(block, i) {
  if (blockHasOneExercise(block) || blockHoldsNoExercises(block)) return "";
  const label = block.type === "interval" ? "+ Station" : "+ Exercise";
  return `<button class="btn-ghost-lg small" data-action="add-exercise" data-block-index="${i}">${label}</button>`;
}

// A SECOND drop set, and a third (2026-10-15, Chris: "right now i can only add
// one drop set to an exercise").
//
// Why there was only ever one: "+ Add Drop Set" lives in the combine bar,
// which only appears for a SINGLE-exercise block. Adding a drop turns that
// block into a superset — so the button that made it vanishes the moment it
// is used, and there is no way back to it.
//
// Here instead of on the exercise row, because a per-row control was
// deliberately rejected once already (2026-08-19: the row should not "gain a
// permanent column" for something used rarely). This is the same kind of
// thing as "+ Exercise" and sits beside it.
//
// Only on a superset: a drop is a lighter repeat of the set you just did,
// which a timed circuit, an AMRAP and an EMOM have no notion of.
function blockAddDropBtn(block, i) {
  if (block.type !== "superset") return "";
  const rows = (block.values.exercises || []).filter((e) => e.name && e.name.trim());
  if (!rows.length) return "";
  return `<button class="btn-ghost-lg small" data-action="add-drop-row" data-block-index="${i}">+ Drop Set</button>`;
}

// Appended after the LAST real row, copying its exercise. That is what a drop
// stack is: the same lift again, lighter each time. Copying the last row
// rather than the first means a second drop drops from the first drop, which
// is the order someone building one is thinking in.
function addDropRowToBlock(i) {
  const v = builderBlocks[i] && builderBlocks[i].values;
  if (!v || !v.exercises) return;
  const rows = v.exercises.filter((e) => e.name && e.name.trim());
  const last = rows[rows.length - 1];
  if (!last) return;
  v.exercises.push({
    name: last.name,
    exerciseId: last.exerciseId,
    // Its own rep target, copied from the row above as a starting point —
    // a drop is usually the same reps at a lighter load, and it is one field
    // to change when it is not.
    reps: last.reps || 10,
    drop: true,
  });
  renderBuilderBlocks();
}

// The exercise list, for the formats that hold more than one.
function blockExerciseList(block, i) {
  const v = block.values;
  if (blockHasOneExercise(block) || blockHoldsNoExercises(block)) return "";
  const withReps = block.type !== "interval";
  return `
    <div class="builder-ex-list">
      ${v.exercises.map((e, ei) => `
        <div class="builder-ex-row" data-block-index="${i}" data-ex-index="${ei}">
          <span class="drag-handle" data-drag="exercise" data-block-index="${i}" data-ex-index="${ei}" title="Drag to reorder">${icon("grip")}</span>
          ${chosenExercisePill(e.name, i, ei)}
          ${e.drop ? `<span class="row-seg-tag">drop</span>` : ""}
          ${withReps && !e.hold ? `<input type="text" inputmode="numeric" class="reps-field" placeholder="Reps" value="${e.reps}" data-block-index="${i}" data-ex-index="${ei}" data-exfield="reps" title="One number for every round, or a number per round: 10,8,8,6" />` : ""}
          ${e.hold ? `<span class="row-seg-tag">hold</span><input type="number" min="1" placeholder="secs" title="Static hold, in seconds" value="${e.hold}" data-block-index="${i}" data-ex-index="${ei}" data-exfield="hold" />` : ""}
          <input type="text" class="cue-field" placeholder="Note" value="${esc(e.cue || "")}" data-block-index="${i}" data-ex-index="${ei}" data-exfield="cue" title="Appended to the exercise name for the member: &quot;Bulgarian Split Squats — Left Leg&quot;. Leave empty for none." />
          <button class="remove-ex-btn" data-action="remove-exercise" data-block-index="${i}" data-ex-index="${ei}">✕</button>
        </div>
      `).join("")}
    </div>
  `;
}

function renderBuilderBlocks() {
  document.getElementById("builder-blocks").innerHTML = builderBlocks.map((block, i) => {
    const compatTypes = compatibleTypesFor(block);
    const isCombined = compatTypes.includes("superset");
    return `
    <div class="builder-block-card" data-block-index="${i}">
      <div class="builder-block-top">
        <span class="drag-handle" data-drag="block" data-block-index="${i}" title="Drag to reorder">${icon("grip")}</span>
        ${blockHasOneExercise(block) ? `<input type="checkbox" class="select-item-checkbox" data-role="select-item" data-block-index="${i}" ${block.selected ? "checked" : ""} title="Select to change its format, or check two or more to combine them" />` : ""}
        ${blockHasOneExercise(block) || blockHoldsNoExercises(block) ? "" : `
          <select data-block-index="${i}" data-role="block-type">
            ${compatTypes.map((t) => `<option value="${t}" ${t === block.type ? "selected" : ""}>${blockTypeLabel(t)}</option>`).join("")}
          </select>
        `}
        ${blockHoldsNoExercises(block) ? `<span class="block-static-type">${blockTypeLabel(block.type)}</span>` : ""}
        ${blockTopFields(block, i)}
        ${blockAddExerciseBtn(block, i)}
        ${blockAddDropBtn(block, i)}
        ${isCombined ? `<button class="btn-ghost-lg small" data-action="split-block" data-block-index="${i}">Split</button>` : ""}
        <button class="remove-block-btn" data-action="remove-block" data-block-index="${i}">✕</button>
      </div>
      ${blockExerciseList(block, i)}
    </div>
  `;
  }).join("") || `<p style="color:var(--deepblue);font-weight:700;font-size:13px;">No exercises yet — click "+ Add Exercise" to start building this workout.</p>`;

  renderCombineBar();
  document.getElementById("builder-est").textContent = builderBlocks.length === 0
    ? "Estimated duration: —"
    : `Estimated duration: ~${estimateCircuitMinutes(builderBlocksToSchema())} min`;
}

// The bar is the only way to change a single-exercise block's format now
// (2026-08-19, Chris): the per-row dropdown existed almost entirely to switch
// straight sets to a rep ladder, and it cost a whole column of every row to do
// it. Selecting one block offers that swap; selecting two or more combines
// them, as before.
// ---------------- Drag to reorder (2026-08-23) ----------------
// Chris: "if i need to change the order, id rather not need to delete and
// re-add the exercise." Two levels, because in this builder an exercise
// usually *is* a block: whole blocks reorder within the workout, and rows
// reorder within a multi-exercise block.
//
// Only the handle is draggable, not the card. Making the card draggable
// breaks text selection and drag-to-select inside its own number inputs, so
// the handle flips draggable on for the duration of the gesture and off again
// after — the standard way round it.
//
// Rows only move within their own block. Dragging an exercise from one
// superset into another is a different operation with different consequences
// (rounds, rest and format all belong to the block it lands in), and silently
// allowing it would make a misplaced drop destructive.
let dragState = null;

function clearDropMarkers() {
  document.querySelectorAll(".drop-before, .drop-after").forEach((el) => {
    el.classList.remove("drop-before", "drop-after");
  });
}

function moveItem(list, from, to) {
  if (from === to || from < 0 || to < 0) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
}

document.addEventListener("mousedown", (e) => {
  // Anywhere on the row starts a drag, not just the grip (2026-08-23). The
  // grip alone was wrong: the exercise name is a plain <div>, so grabbing the
  // obvious thing — the name — started a *text selection* drag instead, which
  // looks identical to a real drag except it can never be dropped. The grip
  // stays as the visible affordance; it just isn't the only handle any more.
  //
  // Form controls are excluded because they need the press for themselves:
  // click-and-drag inside a number field is how you select its digits.
  if (e.target.closest("input, textarea, select, button")) return;
  const item = e.target.closest(".builder-ex-row, .builder-block-card");
  if (item) item.draggable = true;
});

document.addEventListener("dragstart", (e) => {
  // Dragging an exercise in from the library (2026-10-08, Chris: "I would also
  // like to be able to drag the exercise in and place it in a position within
  // the workout"). Unlike a row, a library card is draggable from the start —
  // there is nothing on it to select, so there is no text-selection drag to
  // get in the way.
  const card = e.target.closest(".builder-library-card");
  if (card) {
    dragState = { type: "library", exId: card.dataset.exId };
    card.classList.add("dragging");
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("text/plain", "");
    return;
  }
  const item = e.target.closest(".builder-block-card, .builder-ex-row");
  if (!item || !item.draggable) return;
  const isRow = item.classList.contains("builder-ex-row");
  dragState = {
    type: isRow ? "exercise" : "block",
    blockIndex: Number(item.dataset.blockIndex),
    exIndex: isRow ? Number(item.dataset.exIndex) : null,
  };
  item.classList.add("dragging");
  e.dataTransfer.effectAllowed = "move";
  // Firefox won't start a drag without data set on the transfer.
  e.dataTransfer.setData("text/plain", "");
});

// A library drag can land in two places, so it looks for the narrower target
// first: a row means "into that block, here", a block card means "a new block
// of its own, here".
function dragTargetFor(node) {
  if (!node || !node.closest) return null;
  if (dragState.type === "library") {
    return node.closest(".builder-ex-row") || node.closest(".builder-block-card");
  }
  return node.closest(dragState.type === "block" ? ".builder-block-card" : ".builder-ex-row");
}

document.addEventListener("dragover", (e) => {
  if (!dragState) return;
  const over = dragTargetFor(e.target);
  if (!over) return;
  if (dragState.type === "exercise" && Number(over.dataset.blockIndex) !== dragState.blockIndex) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = dragState.type === "library" ? "copy" : "move";
  clearDropMarkers();
  // Which half of the target you're over decides whether it lands above or
  // below it — the usual sortable-list behaviour.
  const box = over.getBoundingClientRect();
  const after = e.clientY > box.top + box.height / 2;
  over.classList.add(after ? "drop-after" : "drop-before");
});

// Returns true if it moved something.
function completeDrop(over, clientY) {
  if (!dragState || !over) return false;
  const box = over.getBoundingClientRect();
  const after = clientY > box.top + box.height / 2;

  if (dragState.type === "library") {
    const ex = EXERCISE_LIBRARY.find((x) => x.id === dragState.exId);
    if (!ex) return false;
    if (over.classList.contains("builder-ex-row")) {
      // Into an existing block, at the point it was dropped. A block with one
      // exercise becomes a superset by the same rule as checking two rows.
      const block = builderBlocks[Number(over.dataset.blockIndex)];
      if (!block || !block.values.exercises) return false;
      const at = Number(over.dataset.exIndex) + (after ? 1 : 0);
      block.values.exercises.splice(at, 0, { name: ex.name, exerciseId: ex.id, reps: 10 });
      return true;
    }
    // On a block but not a row: its own straight set, above or below.
    const at = Number(over.dataset.blockIndex) + (after ? 1 : 0);
    builderBlocks.splice(at, 0, newBlockForExercise(ex));
    return true;
  }

  if (dragState.type === "block") {
    const from = dragState.blockIndex;
    let to = Number(over.dataset.blockIndex) + (after ? 1 : 0);
    // Removing the item first shifts everything after it down one.
    if (from < to) to -= 1;
    moveItem(builderBlocks, from, to);
  } else {
    if (Number(over.dataset.blockIndex) !== dragState.blockIndex) return false;
    const list = builderBlocks[dragState.blockIndex].values.exercises;
    const from = dragState.exIndex;
    let to = Number(over.dataset.exIndex) + (after ? 1 : 0);
    if (from < to) to -= 1;
    moveItem(list, from, to);
  }
  return true;
}

let dropHandled = false;

document.addEventListener("drop", (e) => {
  if (!dragState) return;
  const over = dragTargetFor(e.target);
  clearDropMarkers();
  if (!over) return;
  e.preventDefault();
  const moved = completeDrop(over, e.clientY);
  dropHandled = true;
  dragState = null;
  if (moved) renderBuilderBlocks();
});

document.addEventListener("dragend", (e) => {
  // Fallback. A drop only fires if the browser's "drop allowed" state has
  // settled, which needs preventDefault on the *last* dragover before the
  // release — and dragover fires on a cadence, not on every pixel. A quick
  // flick can therefore end in dragend with no drop at all, which reads as
  // the drag silently doing nothing. dragend always fires, so the move is
  // finished here from the release coordinates instead.
  if (!dropHandled && dragState) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const over = dragTargetFor(el);
    // Only when released over a real target — dragging off the list and
    // letting go still means "cancel".
    if (over && completeDrop(over, e.clientY)) {
      dragState = null;
      clearDropMarkers();
      document.querySelectorAll(".dragging").forEach((x) => x.classList.remove("dragging"));
      document.querySelectorAll("[draggable=true]").forEach((x) => { x.draggable = false; });
      renderBuilderBlocks();
      dropHandled = false;
      return;
    }
  }
  dropHandled = false;
  clearDropMarkers();
  document.querySelectorAll(".dragging").forEach((el) => el.classList.remove("dragging"));
  // Handed back so the card is inert again until the next grab.
  document.querySelectorAll("[draggable=true]").forEach((el) => { el.draggable = false; });
  dragState = null;
});

function renderCombineBar() {
  const bar = document.getElementById("combine-bar");
  const selected = builderBlocks.filter((b) => blockHasOneExercise(b) && b.selected);
  const single = document.getElementById("combine-bar-single");
  const multi = document.getElementById("combine-bar-actions");

  if (!selected.length) {
    bar.style.display = "none";
    return;
  }
  bar.style.display = "flex";
  const one = selected.length === 1;
  single.style.display = one ? "flex" : "none";
  multi.style.display = one ? "none" : "flex";

  if (one) {
    const isLadder = selected[0].type === "ladder";
    document.getElementById("combine-bar-count").textContent = isLadder ? "Rep ladder" : "Straight sets";
    const btn = document.getElementById("convert-single-btn");
    btn.textContent = isLadder ? "→ Straight Sets" : "→ Rep Ladder";
    btn.dataset.targetType = isLadder ? "straight" : "ladder";

  } else {
    document.getElementById("combine-bar-count").textContent = `${selected.length} selected`;
  }
}

// One selected block, swapped in place between the two single-exercise
// formats. Keeps the exercise; the scheme and rest come from the new type's
// defaults, which is the same thing the dropdown did.
function convertSelectedSingle(targetType) {
  const i = builderBlocks.findIndex((b) => blockHasOneExercise(b) && b.selected);
  if (i === -1) return;
  const converted = convertBlockType(builderBlocks[i], targetType);
  converted.selected = true;
  builderBlocks[i] = converted;
  renderBuilderBlocks();
}

// `hold` is omitted entirely when unset rather than written as 0, so a block
// nobody touched serialises byte-identically to how it did before holds
// existed — which is what keeps this additive.
// Reps may be one number for every round, or a number per round — "10,8,8,6",
// which is how Chris actually programs a superset (2026-10-08). The member app
// has read `scheme` on a superset exercise since 2026-10-02; this is the
// authoring half, which was the only reason his real workouts could not be
// built in admin at all.
//
// A single number still writes plain `reps` and nothing else, so a block nobody
// touched serialises exactly as it did before schemes existed. Same reason
// `hold` is omitted when unset rather than written as 0.
function parseRepsField(value) {
  const parts = String(value == null ? "" : value).split(",").map((n) => n.trim()).filter(Boolean);
  if (parts.length > 1) {
    const nums = parts.map(Number).filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length > 1) return { scheme: nums };
  }
  const only = parts[0] || "";
  // A BARE NUMBER is stored as a number, as it always was. ANYTHING ELSE is
  // kept as the text it was typed as (2026-10-26, Chris) — "8 each leg" is how
  // a coach writes single-limb work, and this used to collapse it to 0 without
  // saying so. The member app's repsLabel() decides how it reads: a number
  // gets " reps" appended, a phrase is printed verbatim.
  //
  // Still "the first number, not the whole string" for the digits-and-comma
  // case: typing "10," on the way to "10,8,8,6" must not read as NaN.
  if (/^\d+$/.test(only)) return { reps: Number(only) };
  if (only) return { reps: only };
  return { reps: 0 };
}

// The inverse of parseRepsField: a stored scheme comes back into the one Reps
// field as "10,8,8,6" so editing a workout shows what was authored, rather than
// an empty box that silently flattens the scheme on the next save.
function exerciseToBuilderRow(e) {
  return {
    name: e.name,
    exerciseId: exerciseIdByName(e.name),
    reps: Array.isArray(e.scheme) ? e.scheme.join(",") : e.reps,
    hold: e.hold,
    drop: e.drop,
    cue: e.cue,
  };
}

function exerciseWithHold(e) {
  const out = { name: e.name, ...parseRepsField(e.reps) };
  if (Number(e.hold)) out.hold = Number(e.hold);
  if (e.drop) out.drop = true;
  // Only written when there is one, so an uncued slot's schema is unchanged
  // from before this existed.
  if (e.cue && e.cue.trim()) out.cue = e.cue.trim();
  return out;
}

// A hold row has no exercise name of its own to filter on when it's the same
// lift, so rows are kept if they have a name OR a hold.
function isRealExerciseRow(e) {
  return !!(e.name && e.name.trim());
}

function builderBlocksToSchema() {
  return builderBlocks.map((b) => {
    const v = b.values;
    switch (b.type) {
      case "interval": {
        const exercises = v.exercises.filter((e) => e.name.trim())
          .map((e) => ({ name: e.name, ...(e.cue && e.cue.trim() ? { cue: e.cue.trim() } : {}) }));
        return { type: "interval", label: derivedBlockLabel(b), timed: true, rounds: Number(v.rounds) || 1, work: Number(v.work) || 0, rest: Number(v.rest) || 0, exercises };
      }
      case "superset":
        return { type: "superset", label: derivedBlockLabel(b), rounds: Number(v.rounds) || 1, rest: Number(v.rest) || 0, exercises: v.exercises.filter((e) => e.name.trim()).map(exerciseWithHold) };
      case "straight":
        return { type: "straight", label: derivedBlockLabel(b), exercise: { name: v.exerciseName || "", ...(v.cue && v.cue.trim() ? { cue: v.cue.trim() } : {}) }, sets: Number(v.sets) || 1, ...parseRepsField(v.reps), rest: Number(v.rest) || 0 };
      case "ladder":
        return { type: "ladder", label: derivedBlockLabel(b), exercise: { name: v.exerciseName || "", ...(v.cue && v.cue.trim() ? { cue: v.cue.trim() } : {}) }, scheme: String(v.scheme).split(",").map((n) => Number(n.trim())).filter((n) => !isNaN(n)), rest: Number(v.rest) || 0 };
      case "cardio-choice":
        return { type: "cardio-choice", label: derivedBlockLabel(b), duration: (Number(v.durationMin) || 1) * 60 };
      case "rest":
        return { type: "rest", label: derivedBlockLabel(b), duration: Number(v.rest) || 0 };
      case "amrap":
        return { type: "amrap", label: derivedBlockLabel(b), duration: (Number(v.durationMin) || 1) * 60, exercises: v.exercises.filter((e) => e.name.trim()).map(exerciseWithHold) };
      case "emom":
        return { type: "emom", label: derivedBlockLabel(b), duration: (Number(v.durationMin) || 1) * 60, interval: Number(v.intervalSec) || 60, exercises: v.exercises.filter((e) => e.name.trim()).map(exerciseWithHold) };
      default:
        return null;
    }
  }).filter(Boolean);
}

// ---------------- Live sync bridge to the member app ----------------
// The three apps are independent static sites with no backend, but they're served
// from the same origin, so localStorage is genuinely shared browser storage between
// them. Publishing a circuit into one of a program's live folders writes it here in
// the member app's own schema; the member app picks it up on load, and — if already
// open in another tab — instantly via the "storage" event (see app.js).
const LIVE_CIRCUITS_KEY = "burnClubLiveCircuits";
const LIVE_CARD_COLORS = ["blue", "periwinkle", "deepblue", "yellow"];

// Member-submitted Health Profiles (Profile tab → My Health Profile), same
// bridge pattern, admin-side is read-only (2026-08-12, Chris: "make these
// all tie back to the back end system after they are saved, so we can see
// this info they have inputted").
const LIVE_HEALTH_PROFILES_KEY = "burnClubHealthProfiles";

function loadHealthProfiles() {
  try {
    return JSON.parse(localStorage.getItem(LIVE_HEALTH_PROFILES_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

// Read from APP_SETTINGS rather than written out here (2026-10-12). These
// were a second copy of the member app's <option> lists, so renaming an option
// in one place left this readout showing the old wording — and now that the
// lists are editable from Settings there would have been no way to keep them
// in step at all. A stored id with no matching option still reads as itself.
function healthProfileLabel(group, id) {
  if (!id) return "";
  const match = (APP_SETTINGS.healthProfileOptions[group] || []).find((o) => o.id === id);
  if (match) return match.label;
  // Removed since the member answered: its label went with it, so read the id
  // back as words rather than printing "prefer-not-to-say" at Chris.
  return String(id).replace(/^opt-/, "").split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function renderHealthProfileReadout(memberId) {
  const profile = loadHealthProfiles()[memberId];
  if (!profile) return "No health profile submitted yet.";
  // Escaped because this whole string goes into innerHTML at the call site,
  // and every field in it is typed by the MEMBER - "Injuries/Limitations" is
  // free text. Not reachable today: loadHealthProfiles() reads admin's own
  // localStorage and nothing ever writes it from the server. It becomes
  // reachable the day health profiles sync, which is the same trap T-118 was
  // (a feed that is inert only because its source is still a seed).
  // healthProfileLabel() is escaped too: an id with no matching option is
  // returned as itself, so a member-supplied value passes straight through.
  const lines = [];
  if (profile.height) lines.push(`Height: ${esc(profile.height)}`);
  if (profile.weight) lines.push(`Weight: ${esc(profile.weight)} lbs`);
  if (profile.dob) lines.push(`DOB: ${esc(profile.dob)}`);
  if (profile.sex) lines.push(`Sex: ${esc(healthProfileLabel("sex", profile.sex))}`);
  if (profile.activityLevel) lines.push(`Activity Level: ${esc(healthProfileLabel("activityLevel", profile.activityLevel))}`);
  if (profile.goal) lines.push(`Primary Goal: ${esc(healthProfileLabel("goal", profile.goal))}`);
  if (profile.targetWeight) lines.push(`Target Weight: ${esc(profile.targetWeight)} lbs`);
  if (profile.injuries) lines.push(`Injuries/Limitations: ${esc(profile.injuries)}`);
  if (lines.length === 0) return "No health profile submitted yet.";
  if (profile.updatedAt) {
    const d = new Date(profile.updatedAt);
    lines.push(`Updated ${d.toLocaleDateString()}`);
  }
  return lines.join("<br>");
}


// ---------------- Publishing to the database (2026-12-25) ------------------
// The other half of the loop. syncCircuitToMemberApp below still writes
// localStorage - that is the same-browser bridge, kept for one release so a
// failed network save is not a lost edit - but THIS is what actually reaches a
// member's phone.
//
// Rows come from circuitToRows in admin/data.js, which supabase/dump-content.js
// seeds through as well, so a workout Kelly saves here and the same workout
// coming out of the seed are the same rows by construction.
//
// NOT ATOMIC, and that is a deliberate, bounded choice. Doing this in one
// statement would mean a plpgsql function, and there is no Postgres on this
// machine to test one against - handing over server-side code that has never
// been run is exactly what cost a day on the Edge Functions. So the failure
// mode is designed for instead: blocks are cleared and rebuilt, and if the
// rebuild fails the workout is left with none. The member app SKIPS a workout
// with no blocks and keeps the copy it already had, rather than showing an
// empty one - which is why skipped ids had to stop meaning "deleted" before
// this could land. Republishing fixes it.
async function publishCircuitToServer(circuit) {
  if (typeof SB === "undefined" || !SB) return { ok: false, reason: "not connected" };

  const rows = circuitToRows(circuit);
  if (rows.unresolved.length) {
    return { ok: false, reason: "unknown exercise: " + rows.unresolved.join(", ") };
  }
  if (!rows.workout.program_id) return { ok: false, reason: "not on a program yet" };

  const { error: wErr } = await SB.from("workouts").upsert(rows.workout, { onConflict: "id" });
  if (wErr) return { ok: false, reason: "saving the workout: " + wErr.message };

  // Cleared and rebuilt rather than diffed, exactly as the seed does: it makes
  // a removed block, a reordered block and a renumbered position all the same
  // operation. block_exercises goes with them on cascade.
  const { error: dErr } = await SB.from("workout_blocks").delete().eq("workout_id", circuit.id);
  if (dErr) return { ok: false, reason: "clearing the old blocks: " + dErr.message };

  if (!rows.blocks.length) return { ok: true, blocks: 0, exercises: 0 };

  const toInsert = rows.blocks.map(function (b) {
    const copy = {};
    Object.keys(b).forEach(function (k) { if (k !== "key") copy[k] = b[k]; });
    return copy;
  });
  const { data: inserted, error: bErr } =
    await SB.from("workout_blocks").insert(toInsert).select("id,position");
  if (bErr) return { ok: false, reason: "saving the blocks: " + bErr.message };

  const idByPosition = {};
  (inserted || []).forEach(function (r) { idByPosition[r.position] = r.id; });

  const exRows = [];
  let missingId = false;
  rows.blockExercises.forEach(function (x) {
    const pos = Number(String(x.block_key).split("#")[1]);
    const blockId = idByPosition[pos];
    if (!blockId) { missingId = true; return; }
    exRows.push({ block_id: blockId, position: x.position, exercise_id: x.exercise_id,
                  sets: x.sets, reps: x.reps, cue: x.cue, hold: x.hold,
                  drop_set: x.drop_set, scheme: x.scheme });
  });
  // The insert said how many rows it wrote; if a block's id did not come back,
  // writing the exercises anyway would attach them to the wrong block.
  if (missingId) return { ok: false, reason: "the server did not return every block id" };

  if (exRows.length) {
    const { error: eErr } = await SB.from("block_exercises").insert(exRows);
    if (eErr) return { ok: false, reason: "saving the exercises: " + eErr.message };
  }
  return { ok: true, blocks: rows.blocks.length, exercises: exRows.length };
}

// Deleting has to reach the server too. Without this a workout removed here
// stays in the database and keeps being served - the member app treats the
// server as authoritative, so it would come back on the next pull. blocks and
// block_exercises go on cascade.
async function deleteCircuitFromServer(circuitId) {
  if (typeof SB === "undefined" || !SB) return { ok: false, reason: "not connected" };
  const { error } = await SB.from("workouts").delete().eq("id", circuitId);
  if (error) return { ok: false, reason: error.message };
  return { ok: true };
}

// Said out loud, every time. pushToMember logging nothing on {"ok":true,
// "sent":0} is on the backlog precisely because a save that quietly did not
// happen is the worst kind: Kelly has no reason to doubt it until a member
// says the workout never arrived.
// ---------------- Programmes and folders: the write path ---------------------
// Until today admin never wrote either to the server. It had one DELETE and two
// reads against `programs`, and not one call touching `folders` - so a
// programme or folder built in admin existed in that browser and nowhere else.
//
// That is not a tidiness problem, it is a wall. workouts.program_id and
// workouts.folder_id are both foreign keys, so publishing a workout into a
// programme the server has never heard of fails outright:
//
//   insert or update on table "workouts" violates foreign key constraint
//   "workouts_program_id_fkey"
//
// Chris hit exactly that building the trial weeks on 12-28, and the only way
// through was for me to hand him INSERT statements to run by hand. The folder
// key is the identical wall one step further along; he never reached it because
// the programme stopped him first.
//
// ORDER MATTERS AND IS THE WHOLE POINT. programs, then folders, then workouts -
// each references the one before it. These are awaited in sequence rather than
// fired together for that reason, and a failure stops the chain instead of
// publishing children of a parent that was refused.
async function publishProgramToServer(program) {
  if (typeof SB === "undefined" || !SB) return { ok: false, reason: "not connected" };
  if (!program || !program.id) return { ok: false, reason: "no program" };
  const { error } = await SB.from("programs").upsert(programToRow(program), { onConflict: "id" });
  if (error) return { ok: false, reason: "saving the program: " + error.message };
  return { ok: true };
}

async function publishFolderToServer(folder) {
  if (typeof SB === "undefined" || !SB) return { ok: false, reason: "not connected" };
  if (!folder || !folder.id) return { ok: false, reason: "no folder" };
  const { error } = await SB.from("folders").upsert(folderToRow(folder), { onConflict: "id" });
  if (error) return { ok: false, reason: "saving the folder: " + error.message };
  return { ok: true };
}

async function deleteFolderFromServer(folderId) {
  if (typeof SB === "undefined" || !SB) return { ok: false, reason: "not connected" };
  const { error } = await SB.from("folders").delete().eq("id", folderId);
  if (error) return { ok: false, reason: "deleting the folder: " + error.message };
  return { ok: true };
}

// A programme and the folders that belong to it, in the order the keys demand.
// Called from the save handlers, which are not async - fired, not awaited, the
// same way syncCircuitToMemberApp is, so a save never hangs on the network.
// Failures are reported out loud rather than swallowed.
function syncProgramToServer(programId) {
  const program = programById(programId);
  if (!program) return;
  const label = "Program \u201c" + (program.name || program.id) + "\u201d";
  publishProgramToServer(program)
    .then(async (r) => {
      reportPublish(label, program.id, r);
      // Only if the programme landed. Folders reference it, so publishing them
      // against a programme the server refused would just fail a second time
      // with a less useful message.
      if (!r.ok) return;
      const mine = FOLDERS.filter((f) => f.program === program.id);
      for (const f of mine) {
        const fr = await publishFolderToServer(f);
        reportPublish("Folder \u201c" + (f.name || f.id) + "\u201d", f.id, fr);
        if (!fr.ok) return;
      }
    })
    .catch((e) => reportPublish(label, program.id, { ok: false, reason: String(e) }));
}

function syncFolderToServer(folder) {
  if (!folder) return;
  const label = "Folder \u201c" + (folder.name || folder.id) + "\u201d";
  publishFolderToServer(folder)
    .then((r) => reportPublish(label, folder.id, r))
    .catch((e) => reportPublish(label, folder.id, { ok: false, reason: String(e) }));
}

function reportPublish(what, id, result) {
  if (result && result.ok) return;
  const why = (result && result.reason) || "unknown error";
  console.error("[publish]", what, id, why);
  alert("Saved here, but NOT sent to members.\n\n" + what + " \u2014 " + why
        + "\n\nMembers will keep the version they already have. Try saving again.");
}

function syncCircuitToMemberApp(circuit) {
  // To the database FIRST, and before the guards below, because the two answer
  // different questions. The database mirrors admin - every workout, drafts
  // included, exactly as the seed writes them - and the member app's read path
  // is what decides which of them a member actually sees. Putting this after
  // the guards would mean a draft never reaches the server, so the seed and a
  // live publish would hold different things and the next reseed would put the
  // draft back.
  //
  // Fired, not awaited: this function is called from save handlers that are not
  // async, and a save must not hang on the network. Failures are reported out
  // loud rather than swallowed.
  const toPublish = circuit;
  publishCircuitToServer(toPublish)
    .then((r) => reportPublish("Workout \u201c" + (toPublish.title || toPublish.id) + "\u201d", toPublish.id, r))
    .catch((e) => reportPublish("Workout \u201c" + (toPublish.title || toPublish.id) + "\u201d", toPublish.id, { ok: false, reason: String(e) }));

  const programId = circuitProgramId(circuit);
  const program = programById(programId);
  // Structured programs publish through SCHEDULE_TEMPLATES, not this bridge.
  if (!program || program.scheduleType === "structured") return;
  if (!circuit.always && !circuit.availableFrom) return;

  const memberCircuit = {
    id: circuit.id,
    programId,
    category: circuit.category,
    always: circuit.always || undefined,
    availableFrom: circuit.availableFrom || undefined,
    tag: circuit.tag,
    title: circuit.title,
    // circuitMeta (admin/data.js) prefers an authored subtitle and derives one
    // otherwise, so the live bridge and the seeded database say the same thing
    // about the same workout. Derived subtitles are kept to two segments
    // because circuitIconKey splits this string on the separator to find the
    // focus.
    meta: circuitMeta(circuit),
    color: LIVE_CARD_COLORS[CIRCUITS.length % LIVE_CARD_COLORS.length],
    desc: circuit.desc,
    isBenchmark: circuit.isBenchmark,
    benchmarkId: circuit.benchmarkId,
    blocks: circuit.blocks,
  };

  const stored = JSON.parse(localStorage.getItem(LIVE_CIRCUITS_KEY) || "[]");
  const next = [memberCircuit, ...stored.filter((c) => c.id !== memberCircuit.id)];
  localStorage.setItem(LIVE_CIRCUITS_KEY, JSON.stringify(next));
}

// Teams over the same same-origin localStorage bridge every other shared shape
// uses (2026-08-24). Only what the member needs to see: which team they're on,
// its name, and who else is on it. Same limitation as the rest of the bridge —
// it reaches a member app running in this browser, and a real backend is what
// makes it reach a phone.
// Benchmarks belong to a program and reach the member app the same way
// circuits do (2026-09-05).
const LIVE_BENCHMARKS_KEY = "burnClubProgramBenchmarks";

const LIVE_TEAMS_KEY = "burnClubLiveChallengeTeams";

// Every team chat shows up in admin's inbox alongside the program and custom
// group chats (2026-08-26, Chris: "make it so admin is included in each of the
// group chats so it has visibility"). CONVERSATIONS is built once at load from
// MEMBERS/PROGRAMS/CUSTOM_GROUPS, so teams — drawn, renamed and redrawn long
// after that — have to be reconciled into it whenever they change.
//
// Scoped to running challenges, the same rule the member app's inbox uses: a
// team chat arrives with its challenge and leaves when it ends, rather than
// leaving a year of dead threads behind.
function syncTeamConversations() {
  const live = new Map();
  CHALLENGES.filter((c) => c.format === "teams" && challengeStatus(c) === "active").forEach((c) => {
    teamsOf(c).forEach((t) => live.set(`group-team-${t.id}`, `${t.name} Team Chat`));
  });

  // A redraw replaces every team object, ids and all, so stale team chats have
  // to go or the inbox would grow by a full set per shuffle. Only ever removes
  // rows this function added — program and custom group chats have no teamId.
  for (let i = CONVERSATIONS.length - 1; i >= 0; i--) {
    const conv = CONVERSATIONS[i];
    if (conv.teamId && !live.has(conv.id)) CONVERSATIONS.splice(i, 1);
  }

  live.forEach((name, id) => {
    const existing = CONVERSATIONS.find((c) => c.id === id);
    // Updating rather than replacing keeps a rename from resetting the thread.
    if (existing) existing.name = name;
    else CONVERSATIONS.push({ id, type: "group", teamId: id.slice("group-team-".length), name });
  });
}

function syncChallengeTeamsToMemberApp() {
  const payload = CHALLENGES
    .filter((c) => teamsOf(c).length)
    .map((c) => ({
      challengeId: c.id,
      teamChallengeName: c.teamChallengeName || `${c.name} Teams`,
      teams: teamsOf(c).map((t) => ({
        id: t.id,
        name: t.name,
        color: t.color,
        memberIds: (t.memberIds || []).slice(),
        memberNames: (t.memberIds || []).map((id) => (memberById(id) || {}).name).filter(Boolean),
      })),
    }));
  localStorage.setItem(LIVE_TEAMS_KEY, JSON.stringify(payload));
}

// Drop a workout from the bridge — used when its date changes such that the
// stored copy would be stale, and when it's deleted outright.
function unsyncCircuitFromMemberApp(circuitId) {
  const stored = JSON.parse(localStorage.getItem(LIVE_CIRCUITS_KEY) || "[]");
  localStorage.setItem(LIVE_CIRCUITS_KEY, JSON.stringify(stored.filter((c) => c.id !== circuitId)));
}

function saveCircuit() {
  const title = document.getElementById("builder-title").value.trim() || "Untitled Workout";
  const blocks = builderBlocksToSchema();

  if (blocks.length === 0) {
    alert("Add at least one block before saving.");
    return;
  }

  const emptyBlock = blocks.find((b) => {
    if (b.exercise) return !b.exercise.name.trim();
    if (b.exercises) return b.exercises.length === 0;
    return false;
  });
  if (emptyBlock) {
    alert(`"${emptyBlock.label}" needs at least one named exercise before you can save.`);
    return;
  }

  const isBenchmark = document.getElementById("builder-is-benchmark").checked;
  const benchmarkId = isBenchmark ? document.getElementById("builder-benchmark-select").value : null;

  // Rolling workouts must say when they're available before they can be
  // saved. Blocking here rather than defaulting is the whole point: an
  // unanswered availability question used to mean "sitting in a library
  // folder, invisible", which was at least explicit. A silent default would
  // either publish something nobody meant to publish, or hide something
  // nobody meant to hide.
  let availability = {};
  const builderFolder = folderById(builderFolderId);
  const builderFolderProgram = programById(builderFolder ? builderFolder.program : null);
  const structuredBuild = !!builderFolderProgram && builderFolderProgram.scheduleType === "structured";
  const alwaysChecked = document.getElementById("builder-availability-always").checked;

  if (structuredBuild) {
    const schedChecked = document.getElementById("builder-availability-scheduled").checked;
    if (!alwaysChecked && !schedChecked) {
      alert("Choose whether this workout is on the schedule, or always available.");
      return;
    }
    // Scheduled is the absence of an availability rule, which is exactly what
    // every structured workout made before today already looks like.
    availability = alwaysChecked ? { always: true } : {};
  } else if (builderProgramId) {
    const datedChecked = document.getElementById("builder-availability-dated").checked;
    const fromDate = document.getElementById("builder-available-from").value;
    if (!alwaysChecked && !datedChecked) {
      alert("Choose when this workout is available — pick a date, or file it under Stretch & Core.");
      return;
    }
    if (datedChecked && !fromDate) {
      alert("Pick the date this workout becomes available.");
      return;
    }
    availability = alwaysChecked ? { always: true } : { availableFrom: fromDate };
  }

  const circuit = {
    id: editingCircuitId || (title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now()),
    slotId: builderSlotId,
    variant: builderVariantKey,
    folderId: builderFolderId,
    // Resolved from the folder when the builder has no programme of its own.
    // Admin reads it through circuitProgramId() either way, but the MEMBER app
    // has no folders at all — it only ever sees the exported circuit — so an
    // anytime workout whose programme lived only on its folder would reach
    // members belonging to no programme, and show up for nobody.
    programId: builderProgramId || (builderFolderProgram ? builderFolderProgram.id : null),
    ...availability,
    category: derivedCircuitCategory(availability),
    tag: document.getElementById("builder-tag").value.trim() || "New",
    title,
    focus: document.getElementById("builder-focus").value.trim() || "Full Body",
    difficulty: document.getElementById("builder-difficulty").value,
    desc: document.getElementById("builder-desc").value.trim() || "No description yet.",
    isBenchmark,
    benchmarkId,
    blocks,
  };

  if (editingCircuitId) {
    const idx = CIRCUITS.findIndex((c) => c.id === editingCircuitId);
    if (idx !== -1) CIRCUITS[idx] = circuit;
  } else {
    CIRCUITS.unshift(circuit);
  }
  syncStructureToSiblingVariants(circuit);
  syncCircuitToMemberApp(circuit);
  closeBuilder();
  renderScopeDetail();
  renderFolderGrid();
  renderPrograms();
  renderLibrary();
  // Saving used to jump to the Programs workspace no matter where the builder
  // was opened from, which meant editing an archived workout dropped you out
  // of the Library and lost your place in it. Only go there if that's where
  // you were (2026-08-19).
  if (document.getElementById("view-programs").classList.contains("visible")) {
    showView("view-programs");
  }
}

// ---------------- Exercise Library ----------------
// List-style master exercise page (2026-08-04, replaced the old card grid) —
// filterable by Body Part (specific muscle groups, not broad zones), Equipment,
// and Type (Strength/Cardio/Stretch). No usage-count field — Chris didn't want it.

let editingExerciseId = null;

// ---------------- Exercise filters — popup + multi-select (2026-08-10) ----------------
// Replaced the old always-visible ~20-pill filter rows with one "Filters" button
// that opens a popup; checkboxes are multi-select per group now (was single-select
// "All"-or-one), and nothing applies until Save is clicked. Body Part/Equipment/Type
// stay in EXERCISE_LIBRARY and drive filtering the same as before — they just moved
// off the card face per Chris's "the rest lives behind the scenes" ask.
let libraryFilterBodyParts = new Set();
let libraryFilterEquipment = new Set();
let libraryFilterModality = new Set();

function openExerciseFilterPopup() {
  renderTagCheckboxes("exercise-filter-bodyparts", BODY_PART_TAGS, [...libraryFilterBodyParts]);
  renderTagCheckboxes("exercise-filter-equipment", EQUIPMENT_TAGS, [...libraryFilterEquipment]);
  renderTagCheckboxes("exercise-filter-modality", MODALITY_TAGS, [...libraryFilterModality]);
  document.getElementById("exercise-filter-overlay").classList.add("visible");
}

function closeExerciseFilterPopup() {
  document.getElementById("exercise-filter-overlay").classList.remove("visible");
}

function clearExerciseFilterCheckboxes() {
  document.querySelectorAll("#exercise-filter-overlay input[type=checkbox]").forEach((cb) => { cb.checked = false; });
}

function saveExerciseFilters() {
  libraryFilterBodyParts = new Set(Array.from(document.querySelectorAll("#exercise-filter-bodyparts input:checked")).map((i) => i.value));
  libraryFilterEquipment = new Set(Array.from(document.querySelectorAll("#exercise-filter-equipment input:checked")).map((i) => i.value));
  libraryFilterModality = new Set(Array.from(document.querySelectorAll("#exercise-filter-modality input:checked")).map((i) => i.value));
  closeExerciseFilterPopup();
  updateExerciseFilterBadge();
  renderExerciseLibrary();
}

function updateExerciseFilterBadge() {
  const count = libraryFilterBodyParts.size + libraryFilterEquipment.size + libraryFilterModality.size;
  const badge = document.getElementById("exercise-filter-count");
  if (count > 0) {
    badge.textContent = count;
    badge.style.display = "";
  } else {
    badge.style.display = "none";
  }
}

function renderExerciseLibrary() {
  const query = document.getElementById("exercise-search").value.trim().toLowerCase();
  const filtered = EXERCISE_LIBRARY.filter((ex) => {
    if (libraryFilterBodyParts.size && !ex.bodyParts.some((bp) => libraryFilterBodyParts.has(bp))) return false;
    if (libraryFilterEquipment.size && !ex.equipment.some((eq) => libraryFilterEquipment.has(eq))) return false;
    if (libraryFilterModality.size && !libraryFilterModality.has(ex.modality)) return false;
    if (query && !ex.name.toLowerCase().includes(query)) return false;
    return true;
  });

  // Card shows only name + a video play button — body part/equipment/type/technique
  // still live on the exercise record, just surfaced via the edit form (click the
  // card) or the Filters popup, not printed on the card face.
  document.getElementById("exercise-list").innerHTML = filtered.map((ex) => `
    <div class="exercise-card" data-action="edit-exercise" data-ex-id="${ex.id}">
      <div class="exercise-card-video" ${ex.videoUrl ? `data-clip="${ex.videoUrl}"` : ""}>
        ${ex.videoUrl ? `<img class="exercise-card-cover" loading="lazy" alt=""
             src="${posterUrlFor(ex.videoUrl)}" onerror="this.style.display='none'">` : ""}
        <button class="exercise-card-play" data-action="view-exercise-video" data-ex-id="${ex.id}" title="View video">▶</button>
      </div>
      <p class="exercise-card-name">${ex.name}</p>
    </div>
  `).join("") || `<p style="color:var(--deepblue);font-weight:700;">No exercises match.</p>`;

  wireExerciseCardPreviews();
}

// The cover frame lives beside its clip in the same bucket, one derived from
// the other rather than stored twice: <id>.mp4 and <id>.jpg. A card whose
// poster is missing — or whose image request simply failed — hides it and
// falls back to the gradient tile, which is what every card looked like before
// this. Hidden rather than removed, so the next render gets to try again.
function posterUrlFor(videoUrl) {
  return videoUrl.replace(/\.mp4(\?.*)?$/i, ".jpg");
}

// Covers and hover previews on the Exercise Library (2026-10-07, Chris: "Id
// like to see a cover phote taken from 50% of the way through the video, and a
// short preview if it is hovered on for a few seconds").
//
// The first build gave every card its own <video>, seeked to its own midpoint,
// and nothing rendered: 450 of them on one page is far past the number of media
// elements a browser will keep alive, so they sat there decoded but unpainted.
// That is not a thing to work around with CSS. So:
//
//   - the cover is a plain <img loading="lazy">, which the browser pages in and
//     out by itself and will happily draw 450 of;
//   - there is exactly ONE <video> on the page, moved into whichever card is
//     being hovered. One element can never hit the limit.
//
// The 450ms wait is deliberate: the pointer crosses a lot of cards on the way
// to the one you want, and a grid that plays under the cursor is noise.
const EXERCISE_PREVIEW_DELAY_MS = 450;
let hoverClip = null;
let hoverTimer = null;

function exerciseHoverClip() {
  if (!hoverClip) {
    hoverClip = document.createElement("video");
    hoverClip.className = "exercise-card-clip";
    hoverClip.muted = true;
    hoverClip.loop = true;
    hoverClip.playsInline = true;
    hoverClip.preload = "auto";
  }
  return hoverClip;
}

function stopExerciseHoverPreview() {
  clearTimeout(hoverTimer);
  // Listeners are re-attached on every render, so a frame that is wired twice
  // would otherwise leave a second timer running against a detached element.
  if (!hoverClip) return;
  const frame = hoverClip.parentElement;
  if (frame) frame.classList.remove("previewing");
  hoverClip.pause();
  hoverClip.removeAttribute("src");
  hoverClip.load();            // drops the buffer as well as the picture
  hoverClip.remove();
}

function wireExerciseCardPreviews(root) {
  (root || document).querySelectorAll("[data-clip]").forEach((frame) => {
    frame.addEventListener("mouseenter", () => {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        const v = exerciseHoverClip();
        frame.appendChild(v);
        // Starts where the cover frame left off, so the preview carries on from
        // the still rather than jumping back to someone standing about.
        //
        // The listener goes on BEFORE the src: with the clip already in cache,
        // loadedmetadata fires the moment src is set, and attaching afterwards
        // meant the second hover onwards never started playing at all.
        v.addEventListener("loadedmetadata", () => {
          if (isFinite(v.duration)) v.currentTime = v.duration / 2;
          v.play().catch(() => {});
        }, { once: true });
        // No load() here: setting src already starts one, and a second call
        // resets the element — which threw away the seek and the play() that
        // the once-listener had just done.
        v.src = frame.dataset.clip;
        frame.classList.add("previewing");
      }, EXERCISE_PREVIEW_DELAY_MS);
    });
    frame.addEventListener("mouseleave", stopExerciseHoverPreview);
  });
}

// Was a placeholder box plus the raw URL as a link, written when no video file
// existed anywhere in the app. They exist now, so it plays one (2026-10-07).
// The URL stays underneath: this is the admin side, and when a demo looks wrong
// the first question is which file is actually attached to the exercise.
function openAdminExerciseVideo(exId) {
  const ex = EXERCISE_LIBRARY.find((x) => x.id === exId);
  if (!ex) return;
  document.getElementById("exercise-video-admin-label").textContent = `Demo Video — ${ex.name}`;
  const frame = document.getElementById("admin-player-video");
  const video = document.getElementById("exercise-video-admin-clip");
  frame.classList.toggle("has-clip", !!ex.videoUrl);
  if (ex.videoUrl) {
    video.src = ex.videoUrl;
    video.load();
  } else {
    video.removeAttribute("src");
    video.load();
  }
  const urlEl = document.getElementById("exercise-video-admin-url");
  urlEl.innerHTML = ex.videoUrl ? `<a href="${ex.videoUrl}" target="_blank" rel="noopener">${ex.videoUrl}</a>` : "No video URL set for this exercise yet.";
  document.getElementById("exercise-video-overlay-admin").classList.add("visible");
}

function closeAdminExerciseVideo() {
  // Stop the download as well as the playback — a closed popup that is still
  // pulling a video is invisible and costs the same.
  const video = document.getElementById("exercise-video-admin-clip");
  video.pause();
  video.removeAttribute("src");
  video.load();
  document.getElementById("exercise-video-overlay-admin").classList.remove("visible");
}

function renderTagCheckboxes(containerId, options, selected) {
  document.getElementById(containerId).innerHTML = options.map((opt) => `
    <label class="tag-checkbox">
      <input type="checkbox" value="${opt}" ${selected.includes(opt) ? "checked" : ""} />
      ${opt}
    </label>
  `).join("");
}

function renderModalityRadios(selected) {
  document.getElementById("exercise-modal-modality").innerHTML = MODALITY_TAGS.map((opt) => `
    <label class="tag-checkbox">
      <input type="radio" name="exercise-modal-modality-radio" value="${opt}" ${selected === opt ? "checked" : ""} />
      ${opt}
    </label>
  `).join("");
}

function openExerciseModal() {
  editingExerciseId = null;
  document.getElementById("exercise-modal-title").textContent = "Add Exercise";
  document.getElementById("exercise-modal-save-btn").textContent = "Save Exercise";
  document.getElementById("exercise-modal-name").value = "";
  document.getElementById("exercise-modal-video").value = "";
  document.getElementById("exercise-modal-technique").value = "";
  document.getElementById("exercise-modal-feel-cue").value = "";
  renderTagCheckboxes("exercise-modal-bodyparts", BODY_PART_TAGS, []);
  renderModalityRadios("Strength");
  renderTagCheckboxes("exercise-modal-equipment", EQUIPMENT_TAGS, []);
  document.getElementById("exercise-modal-track-weight").checked = false;
  document.getElementById("exercise-modal-overlay").classList.add("visible");
}

// Opened from the Exercises page, or from a card in the builder's library
// (2026-10-08). From the builder it grows an "Add to workout" button, because
// opening a card to check the demo and then having no way to use it is a dead
// end — and saving refreshes the list underneath, since the name or the video
// may have just changed.
let exerciseModalReturnsTo = null;

function openEditExerciseModal(exerciseId, opts) {
  const ex = EXERCISE_LIBRARY.find((x) => x.id === exerciseId);
  if (!ex) return;
  exerciseModalReturnsTo = (opts && opts.fromBuilder) ? exerciseId : null;
  const addBtn = document.getElementById("exercise-modal-add-btn");
  if (addBtn) addBtn.style.display = exerciseModalReturnsTo ? "" : "none";
  // The name is read-only from the builder (2026-10-08, Chris: "the main
  // reason I want this is if i need to make changes to tags, or technique").
  // Not for safety — a rename carries through workouts now — but because the
  // builder is where you are moving fast, and renaming is the one edit here
  // that reaches outside this exercise. It stays available on the Exercises
  // page, where it is a deliberate trip.
  const nameField = document.getElementById("exercise-modal-name");
  const nameNote = document.getElementById("exercise-modal-name-note");
  nameField.readOnly = !!exerciseModalReturnsTo;
  nameField.classList.toggle("is-locked", !!exerciseModalReturnsTo);
  if (nameNote) nameNote.style.display = exerciseModalReturnsTo ? "" : "none";
  editingExerciseId = exerciseId;
  document.getElementById("exercise-modal-title").textContent = "Edit Exercise";
  document.getElementById("exercise-modal-save-btn").textContent = "Save Changes";
  document.getElementById("exercise-modal-name").value = ex.name;
  document.getElementById("exercise-modal-video").value = ex.videoUrl || "";
  document.getElementById("exercise-modal-technique").value = ex.technique || "";
  document.getElementById("exercise-modal-feel-cue").value = ex.feelCue || "";
  renderTagCheckboxes("exercise-modal-bodyparts", BODY_PART_TAGS, ex.bodyParts);
  renderModalityRadios(ex.modality);
  renderTagCheckboxes("exercise-modal-equipment", EQUIPMENT_TAGS, ex.equipment);
  document.getElementById("exercise-modal-track-weight").checked = !!ex.trackWeight;
  document.getElementById("exercise-modal-overlay").classList.add("visible");
}

function closeExerciseModal() {
  document.getElementById("exercise-modal-overlay").classList.remove("visible");
  editingExerciseId = null;
  exerciseModalReturnsTo = null;
}

// A workout refers to an exercise by NAME — `exercise: { name: "Push Press" }`
// — so renaming one in the library used to orphan it everywhere it was used.
// Silently: the member app looks the old name up, finds nothing, and the demo
// video, the technique text and weight tracking all quietly stop working.
// Nothing said so, and nothing could be undone.
//
// That was survivable while editing an exercise meant a deliberate trip to the
// Exercises page. Since the builder's library cards open the same editor
// (2026-10-08), exercises get edited *while a workout is using them*, which is
// exactly when a rename is most likely and most damaging.
//
// Renaming by id instead is the real fix and a much larger one — the id is the
// join key for videos and posters too, so it cannot change. Until then the
// rename is carried through every workout that uses the old name, and Chris is
// told how many changed rather than left to find out.
function renameExerciseInWorkouts(oldName, newName) {
  const touched = [];
  CIRCUITS.forEach((circuit) => {
    let changed = false;
    (circuit.blocks || []).forEach((block) => {
      if (block.exercise && block.exercise.name === oldName) { block.exercise.name = newName; changed = true; }
      if (block.holdExercise === oldName) { block.holdExercise = newName; changed = true; }
      (block.exercises || []).forEach((e) => {
        if (e.name === oldName) { e.name = newName; changed = true; }
      });
    });
    if (changed) touched.push(circuit);
  });
  if (!touched.length) return;
  touched.forEach(syncCircuitToMemberApp);
  flushAdminState();
  alert(`Renamed "${oldName}" to "${newName}".\n\n`
      + `${touched.length} workout${touched.length === 1 ? "" : "s"} used it and ${touched.length === 1 ? "was" : "were"} updated to match, `
      + `so nothing lost its demo video or weight tracking.`);
}

function saveExercise() {
  const name = document.getElementById("exercise-modal-name").value.trim();
  if (!name) {
    alert("Enter a name for the exercise.");
    return;
  }
  const videoUrl = document.getElementById("exercise-modal-video").value.trim();
  const technique = document.getElementById("exercise-modal-technique").value.trim();
  const feelCue = document.getElementById("exercise-modal-feel-cue").value.trim();
  const bodyParts = Array.from(document.querySelectorAll("#exercise-modal-bodyparts input:checked")).map((i) => i.value);
  const modalityInput = document.querySelector("#exercise-modal-modality input:checked");
  const modality = modalityInput ? modalityInput.value : "Strength";
  const equipment = Array.from(document.querySelectorAll("#exercise-modal-equipment input:checked")).map((i) => i.value);
  const trackWeight = document.getElementById("exercise-modal-track-weight").checked;

  if (editingExerciseId) {
    const ex = EXERCISE_LIBRARY.find((x) => x.id === editingExerciseId);
    const previousName = ex.name;
    Object.assign(ex, { name, videoUrl, technique, feelCue, bodyParts, modality, equipment, trackWeight });
    if (previousName !== name) renameExerciseInWorkouts(previousName, name);
  } else {
    EXERCISE_LIBRARY.push({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(), name, videoUrl, technique, feelCue, bodyParts, modality, equipment, trackWeight });
  }
  saveExerciseLibrary();
  const wasFromBuilder = !!exerciseModalReturnsTo;
  closeExerciseModal();
  renderExerciseLibrary();
  if (wasFromBuilder) renderBuilderLibraryList();
}

// ---------------- Exercise library persistence (2026-08-10) ----------------
// Admin doesn't persist most edits (see project memory), but a bulk spreadsheet
// upload is real content work — losing it on refresh would be a bad experience.
// So EXERCISE_LIBRARY specifically is saved/restored via localStorage; every
// add/edit/upload path below calls saveExerciseLibrary() after mutating it.
const EXERCISE_LIBRARY_STORAGE_KEY = "burnclub-admin-exercises";

function saveExerciseLibrary() {
  localStorage.setItem(EXERCISE_LIBRARY_STORAGE_KEY, JSON.stringify(EXERCISE_LIBRARY));
}

function loadExerciseLibrary() {
  const raw = localStorage.getItem(EXERCISE_LIBRARY_STORAGE_KEY);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    if (Array.isArray(saved) && saved.length) {
      EXERCISE_LIBRARY.length = 0;
      EXERCISE_LIBRARY.push(...saved);
    }
  } catch (e) {
    // Corrupt localStorage value — fall back to the seeded data.js library silently.
  }
}

// ---------------- Exercise spreadsheet upload (2026-08-10) ----------------
// CSV only (no build tooling to pull in an .xlsx parsing library) — Chris can
// export any spreadsheet tool's sheet as CSV. Body Parts/Equipment are
// semicolon-separated within their cell since commas are the delimiter.
//
// Columns are matched by HEADER NAME, not position (2026-09-17). Two reasons,
// both of which used to be real problems:
//
//  1. Column order in the sheet no longer has to match the code's.
//  2. A partial sheet becomes possible. Only the columns actually present in
//     the file are written on an update, so a technique-only upload (Id +
//     Technique) fills in technique and leaves body parts, equipment, type
//     and track-weight alone. Before this, every upload overwrote every
//     field, so a partial sheet silently wiped everything it didn't carry.
//     That's exactly the shape of the bulk technique upload Chris is doing
//     once the technique column is finished.
const EXERCISE_UPLOAD_HEADERS = ["Id", "Name", "Body Parts", "Equipment", "Type", "Technique", "Feel Cue", "Track Weight", "Video URL"];

// header text -> field. Matched after lowercasing and stripping anything that
// isn't a letter or digit, so "Body Parts", "body_parts" and "BodyParts" are
// all the same column.
const EXERCISE_UPLOAD_FIELDS = {
  id: "id",
  exerciseid: "id",
  workoutid: "id", // what the sheet calls it
  bodypart: "bodyParts", // "Body Part 1/2/3" after the trailing digit is stripped
  name: "name",
  exercise: "name",
  exercisename: "name",
  bodyparts: "bodyParts",
  bodypart: "bodyParts",
  equipment: "equipment",
  type: "modality",
  modality: "modality",
  technique: "technique",
  // The "you'll know it's right when..." line (2026-10-19). Several spellings
  // because a spreadsheet round-tripped through someone else's hands comes
  // back with whichever one they typed.
  feelcue: "feelCue",
  feel: "feelCue",
  feelslike: "feelCue",
  shouldfeellike: "feelCue",
  trackweight: "trackWeight",
  videourl: "videoUrl",
  video: "videoUrl",
};

// The id is the exercise's identity, and — per import/video-spec.md — also its
// video filename (<id>.mp4). So it has to survive being a filename and a URL
// path segment: lowercase letters, digits, single hyphens between them.
//
// Chris authors these in Excel by lowercasing the name and swapping spaces for
// hyphens, which is right for clean names but passes punctuation straight
// through — "90/90 Hip Stretch" becomes "90/90-hip-stretch", and that slash
// breaks the filename. So ids are validated rather than trusted, and a bad one
// stops its row instead of importing something whose video can never be found.
// Runs of hyphens are allowed (Chris, 2026-09-17): "w/ " in a name becomes
// "w--" in the id, that's the convention going forward, and a double hyphen
// is perfectly legal in both a filename and a URL path. What stays blocked is
// what actually breaks — characters that can't be in a filename at all, and
// leading/trailing hyphens, which only ever come from a stray space.
const EXERCISE_ID_PATTERN = /^[a-z0-9]+(-+[a-z0-9]+)*$/;

function exerciseIdProblem(id) {
  if (!id) return "missing Id";
  if (EXERCISE_ID_PATTERN.test(id)) return null;
  const illegal = [...new Set(id.split("").filter((ch) => !/[a-z0-9-]/.test(ch)))];
  if (illegal.length) return `Id has characters that can't be in a filename: ${illegal.join(" ")}`;
  if (id.startsWith("-") || id.endsWith("-")) return "Id starts or ends with a hyphen";
  return "Id isn't lowercase letters, digits and single hyphens";
}

// Fallback for a sheet with no Id column at all. Derives a clean slug and
// de-duplicates against what's already taken, rather than appending a
// timestamp the way this used to — a timestamped id can't be reproduced on a
// re-import and never matches a video filename.
function deriveExerciseId(name, taken) {
  const base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "exercise";
  let id = base, n = 2;
  while (taken.has(id)) id = `${base}-${n++}`;
  return id;
}

let exerciseUploadRows = []; // parsed + validated rows, held until Confirm Upload
let exerciseUploadFields = []; // which columns the uploaded file actually carried

function downloadExerciseTemplate() {
  const sampleRow = ["bulgarian-split-squats", "Bulgarian Split Squats", "Quads;Glutes", "Dumbbells", "Strength", "Rear foot elevated behind you, lower straight down until the front thigh is parallel to the floor.", "It should feel like all the work is in the front leg, not the back one.", "Yes", ""];
  const csv = [EXERCISE_UPLOAD_HEADERS, sampleRow].map(csvEscapeRow).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "burn-club-exercise-template.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvEscapeRow(cells) {
  return cells.map((c) => {
    const s = String(c ?? "");
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(",");
}

// Minimal RFC-4180-ish CSV parser: handles quoted fields, escaped "" quotes,
// and commas/newlines inside quotes. Good enough for spreadsheet-exported CSV
// without pulling in an external library.
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field); field = "";
    } else if (c === "\n") {
      row.push(field); rows.push(row); row = []; field = "";
    } else if (c === "\r") {
      // skip — the following \n (if any) closes the row
    } else {
      field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

function matchTag(value, knownTags) {
  const wanted = value.trim().toLowerCase();
  const found = knownTags.find((t) => t.toLowerCase() === wanted);
  if (found) return found;
  // Long forms the seeded data used, singular/plural drift, and the one
  // spelling slip in the sheet — see TAG_ALIASES in data.js.
  const alias = TAG_ALIASES[wanted];
  return (alias && knownTags.includes(alias)) ? alias : null;
}

function parseBoolish(value) {
  return ["yes", "true", "1", "y"].includes(String(value).trim().toLowerCase());
}

function handleExerciseUploadFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const rows = parseCSV(String(reader.result));
    if (!rows.length) {
      alert("That file has no rows to read.");
      return;
    }

    // Map header text -> column index, so the rest of this works on field
    // names and never on position.
    // A trailing number is stripped off the header, so "Body Part 1",
    // "Body Part 2" and "Body Part 3" all resolve to the same field and are
    // merged — Chris's sheet spreads tags across numbered columns rather than
    // packing them into one semicolon-separated cell (2026-09-17). Several
    // columns can therefore feed one field, so this collects indices.
    const headerCells = rows[0] || [];
    const colOf = {};
    headerCells.forEach((cell, i) => {
      const key = String(cell || "").toLowerCase().replace(/[^a-z0-9]/g, "").replace(/[0-9]+$/, "");
      const field = EXERCISE_UPLOAD_FIELDS[key];
      if (!field) return;
      (colOf[field] = colOf[field] || []).push(i);
    });
    exerciseUploadFields = Object.keys(colOf);

    if (colOf.name === undefined && colOf.id === undefined) {
      alert("That file needs at least an Id or a Name column. Check the header row, or download the template.");
      return;
    }

    const hasCol = (field) => colOf[field] !== undefined;
    // Scalar fields read their first column; list fields read all of theirs.
    const cellAt = (cells, field) => hasCol(field) ? String(cells[colOf[field][0]] ?? "").trim() : "";
    const cellsAt = (cells, field) => !hasCol(field) ? []
      : colOf[field].map((i) => String(cells[i] ?? "").trim()).filter(Boolean);

    // Ids already taken, so a derived fallback id can't collide with the
    // library or with an earlier row in this same file.
    const taken = new Set(EXERCISE_LIBRARY.map((x) => x.id));
    const seenInFile = new Map(); // id -> first row number that used it

    const dataRows = rows.slice(1).filter((cells) => cells.some((c) => String(c ?? "").trim() !== ""));
    exerciseUploadRows = dataRows.map((cells, i) => {
      const rowNum = i + 2; // +2: 1-indexed, plus the header row
      const name = cellAt(cells, "name");
      const warnings = [];
      const errors = [];

      const rawId = cellAt(cells, "id");
      let id = rawId.toLowerCase();
      if (hasCol("id")) {
        // Lowercasing rather than rejecting, but say so: the video file has to
        // match, and while macOS filenames are case-insensitive, a URL path on
        // the server is not — "Goblet-Squats.mp4" would 404 for a member.
        if (rawId && rawId !== id) warnings.push(`Id lowercased to "${id}" — the video file must match`);
        const problem = exerciseIdProblem(id);
        if (problem) errors.push(problem);
      } else if (name) {
        id = deriveExerciseId(name, taken);
        warnings.push(`No Id column — using "${id}"`);
      }

      if (id && !errors.length) {
        if (seenInFile.has(id)) errors.push(`Duplicate Id — row ${seenInFile.get(id)} already used it`);
        else seenInFile.set(id, rowNum);
        taken.add(id);
      }

      const parsed = {};
      if (hasCol("name")) parsed.name = name;

      if (hasCol("bodyParts")) {
        const incoming = cellsAt(cells, "bodyParts").flatMap((c) => c.split(";")).map((v) => v.trim()).filter(Boolean);
        parsed.bodyParts = incoming.map((v) => matchTag(v, BODY_PART_TAGS)).filter(Boolean);
        if (incoming.length && parsed.bodyParts.length < incoming.length) warnings.push("Unrecognized body part(s) dropped");
      }

      if (hasCol("equipment")) {
        const incoming = cellsAt(cells, "equipment").flatMap((c) => c.split(";")).map((v) => v.trim()).filter(Boolean);
        parsed.equipment = incoming.map((v) => matchTag(v, EQUIPMENT_TAGS)).filter(Boolean);
        if (incoming.length && parsed.equipment.length < incoming.length) warnings.push("Unrecognized equipment dropped");
      }

      if (hasCol("modality")) {
        const raw = cellAt(cells, "modality");
        parsed.modality = matchTag(raw, MODALITY_TAGS) || "Strength";
        if (raw && !matchTag(raw, MODALITY_TAGS)) warnings.push(`Unrecognized type "${raw}" — defaulted to Strength`);
      }

      if (hasCol("technique")) parsed.technique = cellAt(cells, "technique");
      if (hasCol("feelCue")) parsed.feelCue = cellAt(cells, "feelCue");
      if (hasCol("trackWeight")) parsed.trackWeight = parseBoolish(cellAt(cells, "trackWeight"));
      if (hasCol("videoUrl")) parsed.videoUrl = cellAt(cells, "videoUrl");

      // Identity is the id. Name matching stays as a fallback for a sheet
      // that has no Id column, but it's the weaker key — it's case-insensitive
      // here while the member app matches exercise names exactly, so a sheet
      // and a workout that disagree on capitalisation would match here and
      // then show no technique in the app.
      const existing = id ? EXERCISE_LIBRARY.find((x) => x.id === id) : null;
      const byName = !existing && name ? EXERCISE_LIBRARY.find((x) => x.name.toLowerCase() === name.toLowerCase()) : null;
      if (byName) warnings.push(`Matched "${byName.name}" by name — its Id (${byName.id}) will not change`);

      const match = existing || byName;
      if (!match && !hasCol("name")) errors.push("New exercise needs a Name");
      if (!match && !name && hasCol("name")) errors.push("New exercise needs a Name");

      return {
        rowNum, id: match ? match.id : id, name: name || (match ? match.name : ""),
        parsed, warnings, errors,
        status: errors.length ? "error" : match ? "update" : "new",
        existingId: match ? match.id : null,
      };
    });
    openExerciseUploadPreview();
  };
  reader.readAsText(file);
}

function openExerciseUploadPreview() {
  const newCount = exerciseUploadRows.filter((r) => r.status === "new").length;
  const updateCount = exerciseUploadRows.filter((r) => r.status === "update").length;
  const errorCount = exerciseUploadRows.filter((r) => r.status === "error").length;

  // Say which columns the file carried, because on an update that IS the
  // behaviour — anything not listed here is left as it is.
  const FIELD_LABELS = { id: "Id", name: "Name", bodyParts: "Body Parts", equipment: "Equipment", modality: "Type", technique: "Technique", trackWeight: "Track Weight", videoUrl: "Video URL" };
  const carried = exerciseUploadFields.filter((f) => f !== "id").map((f) => FIELD_LABELS[f] || f);

  document.getElementById("exercise-upload-summary").innerHTML =
    `${exerciseUploadRows.length} row(s): ${newCount} new, ${updateCount} will update an existing exercise` +
    (errorCount ? `, <strong>${errorCount} can't be imported</strong>` : "") + ". Review below, then confirm."
    + `<br /><span class="exercise-upload-columns">This file sets: ${carried.join(", ") || "nothing"}. Any other field on an existing exercise is left untouched.</span>`;

  document.getElementById("exercise-upload-rows").innerHTML = exerciseUploadRows.map((r) => {
    const p = r.parsed;
    const cell = (field, shown) => p[field] === undefined ? `<span class="exercise-upload-untouched">—</span>` : shown;
    return `
    <tr class="${r.status === "error" ? "upload-row-error" : ""}">
      <td>${r.rowNum}</td>
      <td><code>${r.id || "—"}</code></td>
      <td>${r.name || "<em>(missing)</em>"}</td>
      <td>${cell("bodyParts", (p.bodyParts || []).join(", ") || "—")}</td>
      <td>${cell("equipment", (p.equipment || []).join(", ") || "—")}</td>
      <td>${cell("modality", p.modality)}</td>
      <td>${cell("trackWeight", p.trackWeight ? "Yes" : "No")}</td>
      <td>
        <span class="status-pill upload-${r.status}">${r.status === "new" ? "New" : r.status === "update" ? "Update" : "Blocked"}</span>
        ${r.errors.map((e) => `<span class="exercise-upload-row-error">${e}</span>`).join("")}
        ${r.warnings.map((w) => `<span class="exercise-upload-row-warning">${w}</span>`).join("")}
      </td>
    </tr>
  `;
  }).join("");

  document.getElementById("exercise-upload-overlay").classList.add("visible");
}

function closeExerciseUploadPreview() {
  document.getElementById("exercise-upload-overlay").classList.remove("visible");
  exerciseUploadRows = [];
  exerciseUploadFields = [];
  document.getElementById("exercise-upload-input").value = "";
}

function confirmExerciseUpload() {
  let added = 0, updated = 0;
  exerciseUploadRows.forEach((r) => {
    if (r.status === "error") return;
    if (r.status === "update") {
      const ex = EXERCISE_LIBRARY.find((x) => x.id === r.existingId);
      if (!ex) return;
      // Only the columns the file carried. This is the whole point of the
      // header mapping: a technique-only sheet must not blank body parts,
      // equipment, type and track-weight on its way past.
      Object.assign(ex, r.parsed);
      updated++;
    } else {
      EXERCISE_LIBRARY.push({
        id: r.id,
        name: r.name,
        bodyParts: r.parsed.bodyParts || [],
        equipment: r.parsed.equipment || [],
        modality: r.parsed.modality || "Strength",
        technique: r.parsed.technique || "",
        trackWeight: r.parsed.trackWeight || false,
        videoUrl: r.parsed.videoUrl || "",
      });
      added++;
    }
  });
  const blocked = exerciseUploadRows.filter((r) => r.status === "error").length;
  saveExerciseLibrary();
  closeExerciseUploadPreview();
  renderExerciseLibrary();
  alert(`Upload complete: ${added} exercise(s) added, ${updated} updated.`
    + (blocked ? `\n\n${blocked} row(s) were not imported — fix the Ids and upload again.` : ""));
}

// ---------------- Workout & program upload (2026-09-18) ----------------
// One row per exercise line; a workout spans several rows and a block within
// it spans one row per exercise. See import/workouts.md for the authored spec.
//
// Identity is Week + Day + Variant, not an authored id. In a structured
// program a workout IS "the Home version of week 3, day 2", so that triple is
// already its name — nothing to type or keep unique, and retitling a session
// doesn't change which workout it is. The opposite call from exercises, where
// the id had to be authored because it names a video file.
const WORKOUT_UPLOAD_FIELDS = {
  week: "week", day: "day", variant: "variant",
  title: "title", focus: "focus", difficulty: "difficulty",
  description: "description", desc: "description",
  block: "block", blocklabel: "blockLabel", blocktype: "blockType",
  // Appended to the exercise name for the member ("Left Leg"). Either header
  // works, since Chris writes "Note" and the code calls it a cue.
  cue: "cue", note: "cue",
  rounds: "rounds", worksec: "work", restsec: "rest",
  durationmin: "durationMin", emomintervalsec: "emomInterval",
  exerciseid: "exerciseId", sets: "sets", reps: "reps", ladderscheme: "scheme",
};

// Which timing columns each format needs, and whether its exercises carry reps.
// Drives both validation and the block built at the end, so the two can't drift.
const BLOCK_FORMATS = {
  straight:  { label: "Straight",  needs: [],                        reps: true,  single: true },
  superset:  { label: "Superset",  needs: ["rounds"],                reps: true },
  amrap:     { label: "AMRAP",     needs: ["durationMin"],           reps: true },
  emom:      { label: "EMOM",      needs: ["durationMin", "emomInterval"], reps: true },
  interval:  { label: "Interval",  needs: ["rounds", "work"],        reps: false },
  ladder:    { label: "Ladder",    needs: [],                        reps: false, single: true },
};

let workoutUploadRows = [];      // one per sheet row, with its parse errors
let workoutUploadWorkouts = [];  // grouped into workouts, ready to build
let workoutUploadProgramId = null;

// Everything authored in admin, as one file (2026-10-08, Chris is about to
// build real programs for the testers).
//
// Two jobs, both of which were awkward before this existed. It is how the work
// gets to me — until the backend carries content, a program reaches members by
// my folding it into data.js, and the alternative was asking Chris to run a
// console one-liner every time. And it is the only backup: everything he
// builds lives in one browser's localStorage, which a cleared cache would take
// with it.
//
// The shape matches what saveAdminCircuits persists, so an export is a
// snapshot of admin's own state rather than a format to keep in step.
function exportAllPrograms() {
  // WHOLE objects, not a hand-picked five fields (2026-10-18). The comment
  // above claims "an export is a snapshot of admin's own state", and it was
  // not: PROGRAMS entries also carry scheduleType, status, color, description
  // and their own benchmarks, and the old map dropped every one of them. A
  // programme exported and re-imported came back without the benchmark
  // definitions Progress reads, and without the scheduleType that decides
  // whether a member gets a Calendar at all.
  //
  // The exercise library goes too. A workout references exercises by name, so
  // an export carrying circuits but not the library is an export that cannot
  // be restored on a machine where those exercises were never typed in.
  //
  // Found before Chris built the real Burn Club content, not after.
  const payload = {
    exportedAt: new Date().toISOString(),
    circuits: CIRCUITS,
    schedules: SCHEDULE_TEMPLATES,
    folders: FOLDERS,
    programs: PROGRAMS,
    exercises: EXERCISE_LIBRARY,
  };
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `burn-club-programs-${stamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// ---------------- Import an export from another machine (2026-10-26) ----------------
//
// Admin has always been able to export and never to import, which is why
// content built on one machine was stuck there. Chris built the Burn Club
// circuits on his computer and Kelly built the trial weeks on hers, and
// neither export is the whole library — see NOTES, "An export is ONE browser".
//
// STRICTLY ADDITIVE. It adds programmes, folders, workouts and exercises whose
// id this browser does not already have, and touches nothing it does. That is
// not timidity: a replacing import is exactly the operation that would wipe
// the other machine's work, which is the problem this exists to solve. An id
// that already exists here is left alone even if the file's copy is newer —
// if you want the file's version, delete yours first and import again.
//
// A schedule is only taken for a programme being ADDED, for the same reason:
// overwriting the schedule of a programme already here would silently discard
// days somebody filled in.
function handleProgramImportFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try {
      data = JSON.parse(String(reader.result));
    } catch (e) {
      alert("That file isn't valid JSON, so nothing was imported.");
      return;
    }
    if (!data || typeof data !== "object" || (!Array.isArray(data.programs) && !Array.isArray(data.circuits))) {
      alert("That doesn't look like a Burn Club export — it has no programs or workouts.\n\nUse the file produced by Export All.");
      return;
    }

    const haveProgram  = new Set(PROGRAMS.map((x) => x.id));
    const haveFolder   = new Set(FOLDERS.map((x) => x.id));
    const haveCircuit  = new Set(CIRCUITS.map((x) => x.id));
    const haveExercise = new Set(EXERCISE_LIBRARY.map((x) => x.id));

    const newPrograms  = (data.programs  || []).filter((x) => x && x.id && !haveProgram.has(x.id));
    const newFolders   = (data.folders   || []).filter((x) => x && x.id && !haveFolder.has(x.id));
    const newCircuits  = (data.circuits  || []).filter((x) => x && x.id && !haveCircuit.has(x.id));
    const newExercises = (data.exercises || []).filter((x) => x && x.id && !haveExercise.has(x.id));

    const addingIds = new Set(newPrograms.map((p) => p.id));
    const newSchedules = Object.entries(data.schedules || {}).filter(([pid]) => addingIds.has(pid));

    if (!newPrograms.length && !newFolders.length && !newCircuits.length && !newExercises.length) {
      alert("Nothing to import — every programme, workout and exercise in that file is already in this browser.");
      return;
    }

    // Say what will happen before it happens, and name the programmes rather
    // than only counting them: "2 programmes" is not enough to spot that you
    // picked last week's file.
    const lines = [];
    if (newPrograms.length)  lines.push(`${newPrograms.length} programme(s): ${newPrograms.map((p) => p.name).join(", ")}`);
    if (newFolders.length)   lines.push(`${newFolders.length} folder(s)`);
    if (newCircuits.length)  lines.push(`${newCircuits.length} workout(s)`);
    if (newExercises.length) lines.push(`${newExercises.length} exercise(s)`);
    if (newSchedules.length) lines.push(`${newSchedules.length} schedule(s)`);
    const skipped = (data.circuits || []).length - newCircuits.length;
    const skipLine = skipped > 0
      ? `\n\n${skipped} workout(s) in the file are already here and will be left exactly as they are.`
      : "";
    if (!confirm(`Add to this browser:\n\n${lines.join("\n")}${skipLine}\n\nNothing already here is changed or removed. Continue?`)) return;

    // Spliced in place, never reassigned: PROGRAMS, FOLDERS and CIRCUITS are
    // `const` in data.js, and assignment throws at runtime in code that parses
    // perfectly. Same trap as the programme delete (NOTES, 2026-10-19).
    PROGRAMS.push(...newPrograms);
    FOLDERS.push(...newFolders);
    CIRCUITS.push(...newCircuits);
    if (newExercises.length) {
      EXERCISE_LIBRARY.push(...newExercises);
      saveExerciseLibrary();
    }
    newSchedules.forEach(([pid, slots]) => { SCHEDULE_TEMPLATES[pid] = slots; });

    // Folders created elsewhere may predate the one-convention rename.
    normaliseWeekFolderIds();
    saveAdminCircuits();
    // Deliberately NOT published to the member app. Importing is "I now have
    // this content"; publishing is "members should see it". Keeping them
    // separate means an import can't quietly push somebody else's half-built
    // week at live members.
    renderPrograms();
    alert(`Imported.\n\n${lines.join("\n")}\n\nThey are on the Programs page now. Structured programmes arrive with whatever schedule the file held — check it before anyone starts.`);
  };
  reader.readAsText(file);
}

function downloadWorkoutTemplate() {
  const headers = ["Week","Day","Variant","Title","Focus","Difficulty","Description",
    "Block","Block Label","Block Type","Rounds","Work (sec)","Rest (sec)",
    "Duration (min)","EMOM Interval (sec)","Exercise Id","Sets","Reps","Ladder Scheme"];
  const sample = [
    ["1","1","Home","Full Body Strength","Full Body","Intermediate","Thirty minutes: two strength blocks into a short finisher.","1","Main Strength","Straight","","","60","","","goblet-squat","4","10",""],
    ["1","1","Home","","","","","1","","Straight","","","60","","","alternating-db-forward-lunge","3","12",""],
    ["1","1","Home","","","","","2","Push / Pull Superset","Superset","3","","45","","","decline-push-up","","12",""],
    ["1","1","Home","","","","","2","","Superset","","","","","","chest-supported-incline-db-row","","12",""],
    ["1","1","Home","","","","","3","8-Minute Finisher","AMRAP","","","","8","","american-kb-swing","","15",""],
  ];
  const csv = [headers, ...sample].map(csvEscapeRow).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "burn-club-workout-template.csv";
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function handleWorkoutUploadFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const rows = parseCSV(String(reader.result));
    if (rows.length < 2) { alert("That file has no rows to read."); return; }

    const colOf = {};
    (rows[0] || []).forEach((cell, i) => {
      const key = String(cell || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      const field = WORKOUT_UPLOAD_FIELDS[key];
      if (field && colOf[field] === undefined) colOf[field] = i;
    });
    const missing = ["week", "day", "variant", "blockType", "exerciseId"].filter((f) => colOf[f] === undefined);
    if (missing.length) {
      alert(`That file is missing required column(s): ${missing.join(", ")}.\n\nDownload the template for the right headers.`);
      return;
    }

    const at = (cells, f) => colOf[f] === undefined ? "" : String(cells[colOf[f]] ?? "").trim();
    const num = (v) => v === "" ? null : (Number.isFinite(Number(v)) ? Number(v) : NaN);
    const byId = {};
    EXERCISE_LIBRARY.forEach((e) => { byId[e.id] = e; });

    workoutUploadRows = rows.slice(1)
      .filter((cells) => cells.some((c) => String(c ?? "").trim() !== ""))
      .map((cells, i) => {
        const rowNum = i + 2;
        const errors = [];
        const week = num(at(cells, "week"));
        const day = num(at(cells, "day"));
        const variantRaw = at(cells, "variant").toLowerCase();
        const variant = variantRaw === "home" ? "home" : variantRaw === "gym" ? "gym" : null;
        const typeRaw = at(cells, "blockType").toLowerCase().replace(/[^a-z]/g, "");
        const format = BLOCK_FORMATS[typeRaw] ? typeRaw : null;
        const exerciseId = at(cells, "exerciseId").toLowerCase();

        if (!Number.isInteger(week) || week < 1) errors.push(`Week "${at(cells, "week")}" isn't a whole number`);
        if (!Number.isInteger(day) || day < 1 || day > 7) errors.push(`Day "${at(cells, "day")}" must be 1-7 (within the week, not 1-56)`);
        if (!variant) errors.push(`Variant "${at(cells, "variant")}" must be Home or Gym`);
        if (!format) errors.push(`Block Type "${at(cells, "blockType")}" isn't one of ${Object.values(BLOCK_FORMATS).map((f) => f.label).join(", ")}`);
        if (!exerciseId) errors.push("Exercise Id is missing");
        else if (!byId[exerciseId]) errors.push(`Exercise Id "${exerciseId}" isn't in the library`);

        return {
          rowNum, errors, week, day, variant, format,
          exerciseId, exerciseName: byId[exerciseId] ? byId[exerciseId].name : null,
          block: num(at(cells, "block")) || 1,
          blockLabel: at(cells, "blockLabel"),
          title: at(cells, "title"), focus: at(cells, "focus"),
          difficulty: at(cells, "difficulty"), description: at(cells, "description"),
          rounds: num(at(cells, "rounds")), work: num(at(cells, "work")), rest: num(at(cells, "rest")),
          durationMin: num(at(cells, "durationMin")), emomInterval: num(at(cells, "emomInterval")),
          sets: num(at(cells, "sets")), reps: num(at(cells, "reps")), scheme: at(cells, "scheme"),
          cue: at(cells, "cue"),
        };
      });

    groupWorkoutUploadRows();
    openWorkoutUploadPreview();
  };
  reader.readAsText(file);
}

// Rows -> workouts -> blocks. Grouping is where the cross-row checks live:
// a single row can look fine and still be wrong because of what its
// neighbours say.
function groupWorkoutUploadRows() {
  const workouts = new Map();
  workoutUploadRows.forEach((r) => {
    if (r.errors.length) return; // a broken row can't be trusted to group
    const key = `${r.week}|${r.day}|${r.variant}`;
    if (!workouts.has(key)) {
      workouts.set(key, {
        key, week: r.week, day: r.day, variant: r.variant,
        rowNums: [], blocks: new Map(), errors: [], warnings: [],
        title: "", focus: "", difficulty: "", description: "",
        conflicts: new Set(),
      });
    }
    const w = workouts.get(key);
    w.rowNums.push(r.rowNum);

    // Workout-level fields may be written once on the first row or filled
    // down every row. First non-blank wins; a second, different value is a
    // contradiction rather than something to silently pick between.
    ["title", "focus", "difficulty", "description"].forEach((f) => {
      if (!r[f]) return;
      if (!w[f]) w[f] = r[f];
      else if (w[f] !== r[f]) w.conflicts.add(f);
    });

    if (!w.blocks.has(r.block)) {
      w.blocks.set(r.block, { n: r.block, format: r.format, label: r.blockLabel, rows: [] });
    }
    const b = w.blocks.get(r.block);
    if (!b.label && r.blockLabel) b.label = r.blockLabel;
    if (b.format !== r.format) w.errors.push(`Block ${r.block} has two different Block Types (row ${r.rowNum})`);
    ["rounds", "work", "rest", "durationMin", "emomInterval"].forEach((f) => {
      if (r[f] != null && !Number.isNaN(r[f]) && b[f] == null) b[f] = r[f];
    });
    b.rows.push(r);
  });

  workouts.forEach((w) => {
    w.conflicts.forEach((f) => w.errors.push(`Rows disagree on ${f} — fix the sheet or leave it blank on all but the first row`));
    if (!w.title) w.warnings.push("No Title — using the Focus, or a default");

    const nums = [...w.blocks.keys()].sort((a, b) => a - b);
    nums.forEach((n, i) => {
      if (n !== i + 1) w.errors.push(`Block numbers jump (${nums.join(", ")}) — they should run 1, 2, 3 with none skipped`);
    });

    w.blocks.forEach((b) => {
      const spec = BLOCK_FORMATS[b.format];
      if (!spec) return;
      spec.needs.forEach((need) => {
        if (b[need] == null || Number.isNaN(b[need])) {
          const human = { rounds: "Rounds", work: "Work (sec)", durationMin: "Duration (min)", emomInterval: "EMOM Interval (sec)" }[need];
          w.errors.push(`Block ${b.n} (${spec.label}) needs ${human}`);
        }
      });
    });
  });

  workoutUploadWorkouts = [...workouts.values()].sort((a, b) =>
    a.week - b.week || a.day - b.day || (a.variant === "home" ? -1 : 1));

  // Both variants or neither: a member who bought the other one would open
  // that day to nothing, and nothing in the app would say why.
  const seen = new Map();
  workoutUploadWorkouts.forEach((w) => {
    const slot = `${w.week}|${w.day}`;
    seen.set(slot, (seen.get(slot) || new Set()).add(w.variant));
  });
  workoutUploadWorkouts.forEach((w) => {
    const have = seen.get(`${w.week}|${w.day}`);
    if (have.size < 2) {
      w.warnings.push(`Only the ${w.variant === "home" ? "Home" : "Gym"} version exists for week ${w.week} day ${w.day} — members on the other one get an empty day`);
    }
  });
}

// Minutes in the sheet, seconds in the schema — nobody should be typing 720
// for a 12-minute AMRAP.
function workoutUploadBlockToSchema(b) {
  const spec = BLOCK_FORMATS[b.format];
  const label = b.label || spec.label;
  const cueOf = (r) => (r.cue && r.cue.trim() ? { cue: r.cue.trim() } : {});
  const ex = (r) => {
    const e = { name: r.exerciseName, ...cueOf(r) };
    if (spec.reps && r.reps != null && !Number.isNaN(r.reps)) e.reps = r.reps;
    return e;
  };
  if (b.format === "straight") {
    // One exercise per straight-sets block, matching the schema — so a block
    // of three exercises becomes three blocks, which is what it already is.
    return b.rows.map((r) => ({
      type: "straight", label,
      exercise: { name: r.exerciseName, ...cueOf(r) },
      sets: r.sets != null && !Number.isNaN(r.sets) ? r.sets : 3,
      reps: r.reps != null && !Number.isNaN(r.reps) ? r.reps : 10,
      rest: b.rest != null && !Number.isNaN(b.rest) ? b.rest : 60,
    }));
  }
  if (b.format === "ladder") {
    return b.rows.map((r) => ({
      type: "ladder", label,
      exercise: { name: r.exerciseName, ...cueOf(r) },
      scheme: String(r.scheme || "").split(/[;,]/).map((n) => Number(n.trim())).filter((n) => Number.isFinite(n)),
      rest: b.rest != null && !Number.isNaN(b.rest) ? b.rest : 15,
    }));
  }
  const block = { type: b.format, label, exercises: b.rows.map(ex) };
  if (b.format === "superset") { block.rounds = b.rounds; if (b.rest != null && !Number.isNaN(b.rest)) block.rest = b.rest; }
  if (b.format === "interval") { block.rounds = b.rounds; block.work = b.work; if (b.rest != null && !Number.isNaN(b.rest)) block.rest = b.rest; }
  if (b.format === "amrap") block.duration = Math.round(b.durationMin * 60);
  if (b.format === "emom") { block.duration = Math.round(b.durationMin * 60); block.interval = b.emomInterval; }
  return [block];
}

function openWorkoutUploadPreview() {
  const rowErrors = workoutUploadRows.filter((r) => r.errors.length);
  const bad = workoutUploadWorkouts.filter((w) => w.errors.length);
  const ok = workoutUploadWorkouts.filter((w) => !w.errors.length);
  const weeks = [...new Set(workoutUploadWorkouts.map((w) => w.week))].sort((a, b) => a - b);
  const slots = new Set(workoutUploadWorkouts.map((w) => `${w.week}|${w.day}`));
  const perWeek = weeks.map((wk) => [...slots].filter((s) => s.split("|")[0] === String(wk)).length);
  const spread = [...new Set(perWeek)];

  let splitCount = 0;
  workoutUploadWorkouts.forEach((w) => w.blocks.forEach((b) => {
    if (BLOCK_FORMATS[b.format] && BLOCK_FORMATS[b.format].single && b.rows.length > 1) splitCount += b.rows.length;
  }));

  const program = PROGRAMS.find((p) => p.id === workoutUploadProgramId);
  document.getElementById("workout-upload-summary").innerHTML =
    `<strong>${ok.length}</strong> workout(s) across <strong>${weeks.length}</strong> week(s), `
    + `${spread.length === 1 ? spread[0] : perWeek.join("/")} session(s) per week.`
    + (rowErrors.length ? ` <strong>${rowErrors.length} row(s) can't be read.</strong>` : "")
    + (bad.length ? ` <strong>${bad.length} workout(s) blocked.</strong>` : "")
    + (splitCount ? `<br /><span class="exercise-upload-columns">${splitCount} straight-sets exercise(s) become their own block each — that's how the format stores them, and it's what the member sees.</span>` : "")
    + `<br /><span class="exercise-upload-columns">This replaces every workout currently in `
    + `${program ? esc(program.name) : "this program"} and rebuilds its schedule from these rows. `
    + `Days with no rows become rest days.</span>`;

  const rowErrHtml = rowErrors.slice(0, 40).map((r) => `
    <tr class="upload-row-error">
      <td>row ${r.rowNum}</td><td colspan="4">${r.errors.map(esc).join(" · ")}</td>
      <td><span class="status-pill upload-error">Blocked</span></td>
    </tr>`).join("");

  document.getElementById("workout-upload-rows").innerHTML = rowErrHtml + workoutUploadWorkouts.map((w) => {
    const blockNums = [...w.blocks.keys()].sort((a, b) => a - b);
    const shape = blockNums.map((n) => {
      const b = w.blocks.get(n);
      return `${BLOCK_FORMATS[b.format].label}×${b.rows.length}`;
    }).join(" + ");
    return `
    <tr class="${w.errors.length ? "upload-row-error" : ""}">
      <td>W${w.week} D${w.day}</td>
      <td>${w.variant === "home" ? "Home" : "Gym"}</td>
      <td>${esc(w.title || "(no title)")}</td>
      <td>${shape || "—"}</td>
      <td>${w.rowNums.length}</td>
      <td>
        <span class="status-pill upload-${w.errors.length ? "error" : "new"}">${w.errors.length ? "Blocked" : "Ready"}</span>
        ${w.errors.map((e) => `<span class="exercise-upload-row-error">${esc(e)}</span>`).join("")}
        ${w.warnings.map((x) => `<span class="exercise-upload-row-warning">${esc(x)}</span>`).join("")}
      </td>
    </tr>`;
  }).join("");

  document.getElementById("workout-upload-confirm-btn").disabled = !ok.length || !!rowErrors.length || !!bad.length;
  document.getElementById("workout-upload-overlay").classList.add("visible");
}

function closeWorkoutUploadPreview() {
  document.getElementById("workout-upload-overlay").classList.remove("visible");
  workoutUploadRows = [];
  workoutUploadWorkouts = [];
  const input = document.getElementById("workout-upload-input");
  if (input) input.value = "";
}

function confirmWorkoutUpload() {
  const programId = workoutUploadProgramId;
  const program = PROGRAMS.find((p) => p.id === programId);
  if (!program) return;
  const prefix = programSlotPrefix(programId);

  // A sheet with more weeks than the program had needs folders to land in —
  // circuitProgramId() reads a structured circuit's program off its folder, so
  // a missing one would orphan the workout from its own program.
  const weeksNeeded = [...new Set(workoutUploadWorkouts.map((w) => w.week))].sort((a, b) => a - b);
  weeksNeeded.forEach((week) => {
    const id = `${prefix}-week-${week}`;
    if (!FOLDERS.some((f) => f.id === id)) {
      FOLDERS.push({ id, name: `${program.name} Week ${week}`, program: programId });
    }
  });

  const built = [];
  const template = [];
  workoutUploadWorkouts.forEach((w) => {
    const slotId = `${prefix}-w${w.week}-d${w.day}`;
    const blocks = [...w.blocks.keys()].sort((a, b) => a - b)
      .flatMap((n) => workoutUploadBlockToSchema(w.blocks.get(n)));
    built.push({
      id: `${slotId}-${w.variant}`,
      slotId, variant: w.variant,
      folderId: `${prefix}-week-${w.week}`,
      category: "structured",
      tag: `Week ${w.week}`,
      title: w.title || w.focus || `Week ${w.week} Day ${w.day}`,
      focus: w.focus || "Full Body",
      difficulty: w.difficulty || "Intermediate",
      desc: w.description || `Week ${w.week}, day ${w.day}.`,
      blocks,
    });
  });

  // The schedule is rebuilt from the sheet rather than patched: a day with no
  // rows is a rest day, so a session that moved leaves nothing behind.
  const maxWeek = Math.max(...workoutUploadWorkouts.map((w) => w.week));
  const hasSession = new Set(workoutUploadWorkouts.map((w) => `${w.week}|${w.day}`));
  for (let week = 1; week <= maxWeek; week++) {
    for (let day = 1; day <= 7; day++) {
      const absolute = (week - 1) * 7 + day;
      template.push(hasSession.has(`${week}|${day}`)
        ? { day: absolute, type: "workout", workoutId: `${prefix}-w${week}-d${day}` }
        : { day: absolute, type: "rest" });
    }
  }

  // Replace, not merge — Chris's call (2026-09-18). The placeholder seed for
  // this program is 80 single-interval workouts that match nothing in the
  // real sheet, so merging would leave orphans nobody would think to delete.
  // Which ids this import is replacing, captured before they go: the ones it
  // does NOT bring back have to be deleted from the server as well, or they
  // survive there as content nothing in admin knows about any more.
  const replacedIds = [];
  for (let i = CIRCUITS.length - 1; i >= 0; i--) {
    if (circuitProgramId(CIRCUITS[i]) === programId) {
      replacedIds.push(CIRCUITS[i].id);
      CIRCUITS.splice(i, 1);
    }
  }
  CIRCUITS.push(...built);
  SCHEDULE_TEMPLATES[programId] = template;
  program.durationWeeks = maxWeek;
  program.workoutsPerWeek = Math.round(hasSession.size / maxWeek);
  program.circuitsPerWeek = program.workoutsPerWeek;

  saveAdminCircuits();
  built.forEach(syncCircuitToMemberApp);
  // Anything the import dropped rather than replaced.
  const keptIds = new Set(built.map((c) => c.id));
  replacedIds.filter((id) => !keptIds.has(id)).forEach((id) => {
    deleteCircuitFromServer(id)
      .then((r) => reportPublish("Removing replaced workout " + id, id, r))
      .catch((e) => reportPublish("Removing replaced workout " + id, id, { ok: false, reason: String(e) }));
  });
  closeWorkoutUploadPreview();
  renderPrograms();
  renderFolderGrid();
  renderLibrary();
  alert(`Imported ${built.length} workout(s) into ${program.name}: `
    + `${maxWeek} weeks, ${program.workoutsPerWeek} sessions a week.`);
}

// "thirty-minute-burn" -> "tmb", "fit-functional" -> "ff". Matches the prefix
// the seeded slot ids and week folders already use, so an import lands on the
// same naming the rest of the program is built from rather than inventing a
// second scheme alongside it.
function programSlotPrefix(programId) {
  return String(programId).split("-").map((part) => part[0]).join("");
}

// ---------------- Admin-side persistence (2026-09-18) ----------------
// CIRCUITS was in-memory only: seeded from data.js at load and never written
// anywhere. loadExerciseLibrary() had an equivalent, circuits didn't, so a
// workout authored in the builder was gone on reload. That was survivable
// while everything was seed data and isn't once a real program is imported.
//
// Same limitation as every other bridge here: this is one browser's
// localStorage, so it survives a reload but not a different machine. A
// backend is what makes it real.
// ---------------- Who is allowed in here (2026-10-08) ----------------
// The login form used to be preventDefault and a class change: any email, any
// password, and this page is published at burnclub.github.io/burn-club/admin/.
// It is a real sign-in now, against the same Supabase project the member app
// uses, and a staff row is what grants entry.
//
// Being signed in is not enough on its own. A member has a perfectly valid
// account on this project, and without the staff check their password would
// open the coach's admin. So: authenticate, then look for a row in `staff`.
// RLS means that query can only ever return the caller's own row, so there is
// no filter to forget — a member gets nothing back and is refused.
//
// What this does NOT do, and should not be mistaken for: it does not make the
// content secret. data.js is in a public repo and served as a static file, so
// the workouts and the exercise library are readable by anyone who looks,
// signed in or not. This closes the door on the admin *interface*. Making the
// content itself private is phase 6, when it moves into the database.
let ADMIN_STAFF = null;

function adminAuthUnavailable() {
  return "Can't reach the sign-in service. Check your connection and try again.";
}

async function adminSignIn(email, password) {
  if (typeof SB === "undefined" || !SB) return { error: adminAuthUnavailable() };
  const { data, error } = await SB.auth.signInWithPassword({ email: String(email).trim(), password });
  if (error) return { error: friendlyAuthError(error) };
  return await loadStaff(data.user, { signOutIfNotStaff: true });
}

// Separated from sign-in because the session is restored on reload too, and
// both paths have to answer the same question.
//
// They differ in what to do with a valid account that is not staff, and the
// difference matters because admin and the member app are served from the SAME
// ORIGIN — burnclub.github.io — so they share one Supabase session. Signing out
// here would sign the person out of the member app as well.
//
//   Signing in deliberately at the admin URL: sign them out. They asked for
//   admin, they cannot have it, and leaving a half-session behind is worse.
//
//   Restoring a session on load: leave it alone. A member who opens the admin
//   URL out of curiosity should see the login screen, not be quietly signed out
//   of their own app on the way back.
async function loadStaff(user, opts) {
  if (!user) return { error: "Not signed in." };
  let data, error;
  try {
    ({ data, error } = await SB.from("staff").select("*").eq("id", user.id).maybeSingle());
  } catch (e) {
    error = e;
  }
  if (error) {
    // A network failure must not read as "you are not staff" — that would sign
    // Chris out of his own admin because the wifi dropped.
    if (typeof isOfflineError === "function" && isOfflineError(error)) {
      return { error: adminAuthUnavailable() };
    }
    return { error: friendlyDbError(error) };
  }
  if (!data) {
    // A valid account that is not staff. Said plainly rather than as "wrong
    // password", which would send a member round in circles trying to fix a
    // password that is perfectly correct.
    if (opts && opts.signOutIfNotStaff) await SB.auth.signOut();
    return { error: "That account isn't set up for the admin app. Members sign in at the main Burn Club address." };
  }
  ADMIN_STAFF = data;
  return { staff: data };
}

// Polled rather than pushed. Supabase Realtime is the right answer once there
// are more than a handful of members; for a tester trial a fetch on entry and
// one a minute is the same result with none of the connection handling, and it
// stops when the tab is in the background so an admin left open overnight is
// not a request every minute until morning.
let adminInboxPollId = null;

function startAdminInboxPoll() {
  if (adminInboxPollId || !adminMessagingLive()) return;
  adminInboxPollId = setInterval(() => {
    if (document.visibilityState === "visible") loadServerMessages();
  }, 60000);
}

function enterAdmin() {
  document.getElementById("admin-login").style.display = "none";
  document.getElementById("shell").classList.add("visible");
  const who = document.getElementById("admin-staff-name");
  if (who && ADMIN_STAFF) who.textContent = ADMIN_STAFF.name;
  showView("view-dashboard");
  // Members first: the DM list is built from them, so loading messages before
  // them would render an inbox of threads with no names on it.
  loadRealMembers()
    .then(loadServerMessages)
    .then(startAdminInboxPoll)
    .catch((e) => console.warn("[admin] inbox:", e));
  // Deliberately not chained onto the above: a failure fetching requests must
  // not stop messages loading, and a failure there must not hide the fact
  // that somebody asked to join.
  loadTrialRequests().catch((e) => console.warn("[admin] trial requests:", e));
}

async function adminSignOut() {
  ADMIN_STAFF = null;
  if (typeof SB !== "undefined" && SB) await SB.auth.signOut();
}

// Reload should not mean signing in again — the session persists, so the only
// question is whether it is still valid and still staff.
async function restoreAdminSession() {
  if (typeof SB === "undefined" || !SB) return;
  let session = null;
  try {
    const { data } = await SB.auth.getSession();
    session = data && data.session;
  } catch (e) { return; }
  if (!session || !session.user) return;
  const result = await loadStaff(session.user);
  if (result.staff) enterAdmin();
}

const ADMIN_PROGRAM_DATA_KEY = "burnclub-admin-programs";

// Everything admin has authored, saved on every change (2026-10-08).
//
// It used to be saved in exactly one place — the end of the spreadsheet
// importer — so anything built by hand lived in memory and nowhere else. A
// workout built in the builder was gone on reload, and so was a program
// created in the UI, because the restore skipped any program it did not
// already have in the seed. Chris asked whether Kelly could build a program
// over several days without losing it; the honest answer was no.
//
// Now every render that follows a change schedules a save. Hooking the renders
// rather than the thirteen separate mutation sites means code written later
// cannot forget to call it — and the snapshot is compared before writing, so a
// render that changed nothing costs nothing.
let adminSaveTimer = null;
let lastAdminSnapshot = null;
// Nothing is written until the restore has run. Otherwise the first render of
// a page whose load failed would overwrite good saved data with the seed.
let adminStateReady = false;

function adminStateSnapshot() {
  return JSON.stringify({
    circuits: CIRCUITS,
    schedules: SCHEDULE_TEMPLATES,
    folders: FOLDERS,
    // The whole program, not just its counts: a program created in admin is
    // not in the seed, and saving only the counts meant it came back as
    // nothing at all.
    programs: PROGRAMS,
    // Added 2026-10-14, found while building "add to group". Neither of these
    // was ever saved: a custom group created in admin, and every challenge
    // ever set up, existed only until the page reloaded. The same shape of bug
    // as saveAdminCircuits having one call site — work that looks saved and
    // is not. Found before building the bulk action that writes into them,
    // which would otherwise have written into something that evaporates.
    customGroups: CUSTOM_GROUPS,
    challenges: CHALLENGES,
  });
}

function persistAdminState() {
  if (!adminStateReady) return;
  clearTimeout(adminSaveTimer);
  adminSaveTimer = setTimeout(flushAdminState, 400);
}

function flushAdminState() {
  if (!adminStateReady) return;
  clearTimeout(adminSaveTimer);
  const snapshot = adminStateSnapshot();
  if (snapshot === lastAdminSnapshot) return;
  try {
    localStorage.setItem(ADMIN_PROGRAM_DATA_KEY, snapshot);
    lastAdminSnapshot = snapshot;
  } catch (e) {
    // Quota is the realistic failure. Say so rather than letting the next
    // reload quietly serve the seed as if the work had never happened.
    alert("Couldn't save your work to this browser — it may be out of storage. "
        + "Use Export All on the Programs page now, so this session isn't lost.");
  }
}

// Kept as the name the importer calls, now an immediate write rather than a
// debounced one: an import is a big change and worth committing at once.
function saveAdminCircuits() {
  flushAdminState();
}

// One naming convention for week folders: `<programId>-week-<n>` (2026-10-14).
//
// The seed used to carry two shapes — `ff-home-week-N` and `tmb-week-N` — and
// ensureWeekFolders() added a third. Fixing the seed is not enough: Chris's
// real content lives in this browser's saved state and still points at the old
// ids, so this repairs what is already there.
//
// Derived from each folder's own `program` rather than from a list of known
// prefixes. That way it also catches anything made under a convention nobody
// has thought of yet, and it does nothing at all to a folder already correct.
//
// Runs on every load and is idempotent. It has to be: the alternative is a
// one-shot flag, and a one-shot that runs before the data it was meant to fix
// has loaded is a migration that silently never happens.
function normaliseWeekFolderIds() {
  const renames = {};
  FOLDERS.forEach((f) => {
    const m = /-week-(\d+)$/.exec(f.id || "");
    if (!m || !f.program) return;
    const want = `${f.program}-week-${m[1]}`;
    if (f.id === want) return;
    // Refuse rather than merge if the target already exists — two folders
    // collapsing into one would silently move workouts between weeks, which is
    // worse than leaving an odd id alone.
    if (FOLDERS.some((other) => other.id === want)) {
      console.warn("[admin] week folder", f.id, "wants to become", want, "but that exists — left alone");
      return;
    }
    renames[f.id] = want;
    f.id = want;
  });

  const ids = Object.keys(renames);
  if (!ids.length) return 0;
  // Every workout citing a renamed folder has to follow in the same pass, or
  // it is orphaned: folderById() returns nothing and it vanishes from its week.
  let moved = 0;
  CIRCUITS.forEach((c) => {
    if (renames[c.folderId]) { c.folderId = renames[c.folderId]; moved++; }
  });
  console.info(`[admin] week folder ids unified: ${ids.length} folder(s), ${moved} workout(s) followed.`);
  return ids.length;
}

function loadAdminCircuits() {
  const raw = localStorage.getItem(ADMIN_PROGRAM_DATA_KEY);
  // No saved state: the seed is already correct, but run it anyway so there is
  // one code path rather than two that have to agree.
  if (!raw) { normaliseWeekFolderIds(); adminStateReady = true; return; }
  try {
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.circuits) && saved.circuits.length) {
      CIRCUITS.length = 0;
      CIRCUITS.push(...saved.circuits);
    }
    if (Array.isArray(saved.folders) && saved.folders.length) {
      FOLDERS.length = 0;
      FOLDERS.push(...saved.folders);
    }
    if (saved.schedules) Object.assign(SCHEDULE_TEMPLATES, saved.schedules);

    // Full programs since 2026-10-08; programMeta is the older shape, still
    // read so an admin saved before this keeps its counts.
    if (Array.isArray(saved.programs) && saved.programs.length) {
      PROGRAMS.length = 0;
      PROGRAMS.push(...saved.programs);
    } else {
      (saved.programMeta || []).forEach((m) => {
        const p = PROGRAMS.find((x) => x.id === m.id);
        if (!p) return;
        if (m.durationWeeks) p.durationWeeks = m.durationWeeks;
        if (m.workoutsPerWeek) p.workoutsPerWeek = m.workoutsPerWeek;
        if (m.circuitsPerWeek) p.circuitsPerWeek = m.circuitsPerWeek;
      });
    }
    // Restored only when there is something to restore, so an admin that has
    // never created a group still gets the seeded ones.
    if (Array.isArray(saved.customGroups)) {
      CUSTOM_GROUPS.length = 0;
      CUSTOM_GROUPS.push(...saved.customGroups);
    }
    if (Array.isArray(saved.challenges)) {
      CHALLENGES.length = 0;
      CHALLENGES.push(...saved.challenges);
    }
    lastAdminSnapshot = adminStateSnapshot();
    adminStateReady = true;
    // AFTER adminStateReady, not before. flushAdminState() returns early while
    // it is false, so an earlier call renamed everything in memory and wrote
    // none of it — the UI looked right and the next reload undid the lot.
    // Caught by reading the saved copy back rather than trusting the screen.
    if (normaliseWeekFolderIds()) flushAdminState();
  } catch (e) {
    // A corrupt value is still the only copy of someone's work, so it is put
    // aside rather than overwritten by the next save. Saving stays off for
    // this session: better a seeded admin than one that quietly destroys the
    // thing a recovery would need.
    try { localStorage.setItem(ADMIN_PROGRAM_DATA_KEY + "-corrupt-" + Date.now(), raw); } catch (e2) {}
    alert("Couldn't read the work saved in this browser, so Burn Club is showing the starting data instead.\n\n"
        + "Nothing has been deleted — the unreadable copy has been kept. Tell Chris before building anything else.");
  }
}

// ---------------- Exercise Library sidebar (embedded in the circuit builder) ----------------
// Always visible next to the workout form. With no slot active, clicking a card appends a new
// straight-set station; clicking an existing "+ Choose Exercise" chip on a block first arms that
// slot (setActiveSlot) so the next library click fills it instead of appending.

// Three groups, OR inside a group and AND across them (2026-10-08, Chris):
// "i will tag Chest, Back and DB/KB, BAND. i want it to show my Chest OR Back
// (both of them), AND only exercised tagged with this equipment."
//
// This was one row of body-part pills, pick one — which could not express that
// at all. The Exercises page has had grouped filters since August and behaves
// exactly this way; the builder is where they are actually wanted, because
// hunting for one more exercise mid-workout is the moment you are narrowing by
// muscle and by what is in the room.
let builderFilterBodyParts = new Set();
let builderFilterEquipment = new Set();
let builderFilterModality = new Set();

function builderFilterGroups() {
  return [
    { key: "bodypart", label: "Muscle Worked", tags: BODY_PART_TAGS, set: builderFilterBodyParts },
    { key: "equipment", label: "Equipment", tags: EQUIPMENT_TAGS, set: builderFilterEquipment },
    { key: "type", label: "Type", tags: MODALITY_TAGS, set: builderFilterModality },
  ];
}

function builderFilterCount() {
  return builderFilterBodyParts.size + builderFilterEquipment.size + builderFilterModality.size;
}

function clearBuilderFilters() {
  builderFilterBodyParts.clear();
  builderFilterEquipment.clear();
  builderFilterModality.clear();
}
let builderActiveSlot = null;

function isActiveSlot(blockIndex, exIndex) {
  const target = exIndex === undefined ? null : exIndex;
  return !!builderActiveSlot && builderActiveSlot.blockIndex === blockIndex && builderActiveSlot.exIndex === target;
}

function setActiveSlot(blockIndex, exIndex) {
  builderActiveSlot = { blockIndex, exIndex: exIndex === undefined ? null : exIndex };
  renderBuilderBlocks();
  renderBuilderLibraryList();
  document.getElementById("builder-library-search").focus();
}

function clearActiveSlot() {
  builderActiveSlot = null;
  renderBuilderBlocks();
  renderBuilderLibraryList();
}

// Collapsed by default (2026-08-19). The pills are still the same pills —
// they just don't hold a quarter of the sidebar open when nothing is filtered.
let builderFiltersOpen = false;

function renderBuilderLibraryFilters() {
  const groups = builderFilterGroups();
  const active = builderFilterCount();
  document.getElementById("builder-library-filters").innerHTML =
    groups.map((g) => `
      <div class="builder-filter-group">
        <p class="builder-filter-group-name">${g.label}</p>
        <div class="builder-filter-pills">
          ${g.tags.map((t) => `<button class="pill-filter ${g.set.has(t) ? "active" : ""}"
             data-action="builder-filter-tag" data-group="${g.key}" data-tag="${esc(t)}">${t}</button>`).join("")}
        </div>
      </div>`).join("")
    + (active ? `<button class="link-btn builder-filter-clear" data-action="builder-filter-clear">Clear ${active} filter${active === 1 ? "" : "s"}</button>` : "");
  document.getElementById("builder-library-filters").style.display = builderFiltersOpen ? "" : "none";

  // The badge is what makes hiding them safe — an active filter has to stay
  // visible, or an empty-looking list reads as a missing exercise.
  const badge = document.getElementById("builder-filter-count");
  badge.style.display = active ? "" : "none";
  badge.textContent = active ? String(active) : "";
  document.getElementById("builder-filter-btn").classList.toggle("active", builderFiltersOpen || active > 0);
}

function toggleBuilderFilters() {
  builderFiltersOpen = !builderFiltersOpen;
  renderBuilderLibraryFilters();
}

function renderBuilderLibraryList() {
  const query = document.getElementById("builder-library-search").value.trim();
  const queryLower = query.toLowerCase();
  const filtered = EXERCISE_LIBRARY.filter((ex) => {
    // OR within a group, AND across them: an exercise has to answer every
    // group you have narrowed by, but any one tag in that group will do.
    if (builderFilterBodyParts.size && !(ex.bodyParts || []).some((t) => builderFilterBodyParts.has(t))) return false;
    if (builderFilterEquipment.size && !(ex.equipment || []).some((t) => builderFilterEquipment.has(t))) return false;
    if (builderFilterModality.size && !builderFilterModality.has(ex.modality)) return false;
    if (queryLower && !ex.name.toLowerCase().includes(queryLower)) return false;
    return true;
  });

  document.getElementById("builder-library-hint").innerHTML = builderActiveSlot
    ? `Filling an exercise slot — click one below. <button class="link-btn" data-action="cancel-slot-fill">Cancel</button>`
    : "Drag an exercise where you want it, or tap + to add it at the end. Click the card to see or edit it.";

  // Three to a row, each a near-full-width thumbnail with the name underneath
  // (2026-08-19). Body-part tags are deliberately not on the card — they're
  // what the Filters button is for, and on a card this size they competed with
  // the one thing you're scanning for. The frame's videoUrl decides which state
  // it shows, and it's sized and placed for the hover-to-preview Chris wants
  // next, so adding that is a behaviour change rather than a layout one.
  let html = filtered.map((ex) => `
    <div class="builder-library-card" data-action="library-open-exercise" data-ex-id="${ex.id}" draggable="true">
      <button class="library-card-add" data-action="library-pick-exercise" data-ex-id="${ex.id}"
              title="Add ${ex.name} to this workout">+</button>
      ${exerciseVideoSlotHtml(ex.name, "ex-video-card")}
      <span class="ex-card-name">${ex.name}</span>
    </div>
  `).join("");

  if (filtered.length === 0) {
    html += `<div class="picker-empty-state">No exercises match${query ? ` "${query}"` : ""}.</div>`;
  }

  const exactMatch = EXERCISE_LIBRARY.some((ex) => ex.name.toLowerCase() === queryLower);
  if (query && !exactMatch) {
    html += `<button class="btn-primary picker-add-new" data-action="add-new-exercise-to-workout">+ Add "${query}" to library</button>`;
  }

  const list = document.getElementById("builder-library-list");
  list.innerHTML = html;
  wireExerciseCardPreviews(list);
}

// One place decides what a brand-new block looks like, so a dragged exercise
// and a clicked one land identically (2026-10-08).
function newBlockForExercise(ex) {
  return {
    type: "straight",
    values: { label: ex.name, exerciseName: ex.name, exerciseId: ex.id, sets: 3, reps: 12, rest: 60 },
    selected: false,
  };
}

function applyExerciseToWorkout(ex) {
  if (builderActiveSlot) {
    const { blockIndex, exIndex } = builderActiveSlot;
    const block = builderBlocks[blockIndex];
    if (exIndex === null) {
      block.values.exerciseName = ex.name;
      block.values.exerciseId = ex.id;
    } else {
      block.values.exercises[exIndex].name = ex.name;
      block.values.exercises[exIndex].exerciseId = ex.id;
    }
    builderActiveSlot = null;
  } else {
    builderBlocks.push(newBlockForExercise(ex));
  }
  renderBuilderBlocks();
  renderBuilderLibraryList();
}

// Delegated events inside the builder for dynamic block/exercise fields
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.type === "checkbox") return; // checkboxes are handled entirely by the "change" listener
  if (!t.closest("#builder-blocks")) return;
  const bi = Number(t.dataset.blockIndex);
  if (Number.isNaN(bi)) return;
  const block = builderBlocks[bi];
  if (!block) return;

  if (t.dataset.exfield !== undefined && t.dataset.exIndex !== undefined) {
    const ei = Number(t.dataset.exIndex);
    block.values.exercises[ei][t.dataset.exfield] = t.value;
  } else if (t.dataset.field) {
    block.values[t.dataset.field] = t.value;
    if (t.dataset.field !== "label") document.getElementById("builder-est").textContent =
      `Estimated duration: ~${estimateCircuitMinutes(builderBlocksToSchema())} min`;
  }
});

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.action === "edit-team-challenge-name") {
    const challenge = challengeById(selectedChallengeId);
    if (challenge) {
      challenge.teamChallengeName = t.value;
      syncChallengeTeamsToMemberApp();
    }
    return;
  }
  if (t.dataset.action === "edit-team-names") {
    // Deliberately not re-rendering: that would blow away what's being typed.
    // The next draw reads the saved list.
    saveTeamNames(t.value);
    return;
  }
  if (t.dataset.action !== "rename-team") return;
  const challenge = challengeById(selectedChallengeId);
  const team = challenge && teamsOf(challenge).find((x) => x.id === t.dataset.teamId);
  if (!team) return;
  // Deliberately not re-rendering here — that would blow away the input the
  // coach is typing in. The name is stored; the cards redraw on the next
  // action that needs them.
  // defaultName is left alone: a name that no longer matches it is by
  // definition hand-typed, and one typed back to the default is by definition
  // the default again.
  team.name = t.value;
  syncChallengeTeamsToMemberApp();
  // Safe to redraw the inbox here — it's a different panel from the input the
  // coach is typing in, so unlike the team cards it won't lose focus.
  syncTeamConversations();
  renderAdminConversationList();
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.action === "move-team") {
    const challenge = challengeById(selectedChallengeId);
    if (challenge) {
      // Points follow the member: their score is computed from their own
      // completions, so moving them recomputes both teams on the next render
      // rather than transferring a stored number.
      moveMemberToTeam(challenge, t.dataset.memberId, t.value);
      syncChallengeTeamsToMemberApp();
      renderChallengeStandings();
    }
    return;
  }
  if (t.dataset.role === "block-type") {
    const bi = Number(t.dataset.blockIndex);
    builderBlocks[bi] = convertBlockType(builderBlocks[bi], t.value);
    renderBuilderBlocks();
  }
  if (t.dataset.role === "select-item") {
    const bi = Number(t.dataset.blockIndex);
    builderBlocks[bi].selected = t.checked;
    renderCombineBar();
  }
  if (t.dataset.role === "select-circuit") {
    if (t.checked) selectedCircuitIds.add(t.dataset.circuitId);
    else selectedCircuitIds.delete(t.dataset.circuitId);
    renderBulkBar();
  }
  // Select-all for the Library. Only the rows CURRENTLY SHOWN: the variant
  // filter above that table means what is on screen is often a subset, and a
  // select-all that quietly took the hidden ones too would be a bulk action
  // nobody can see they have armed.
  if (t.dataset.role === "select-all-library") {
    document.querySelectorAll("#library-shelf-pane [data-role='select-circuit']").forEach((box) => {
      box.checked = t.checked;
      if (t.checked) selectedCircuitIds.add(box.dataset.circuitId);
      else selectedCircuitIds.delete(box.dataset.circuitId);
    });
    renderBulkBar();
  }
});

// Single delegated click handler for all dynamically-rendered controls.
// Uses closest() so clicks on child elements (e.g. text inside a picker row) resolve
// to the actionable ancestor rather than being silently dropped.
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  const bi = Number(el.dataset.blockIndex);

  if (action === "trial-invite") { inviteFromTrialRequest(el.dataset.id); return; }
  if (action === "trial-copy") { copyTrialRequestEmail(el.dataset.id); return; }
  if (action === "trial-invited") { setTrialRequestStatus(el.dataset.id, "invited"); return; }
  if (action === "trial-dismiss") { setTrialRequestStatus(el.dataset.id, "declined"); return; }
  if (action === "trial-reopen") { setTrialRequestStatus(el.dataset.id, "pending"); return; }
  if (action === "trial-filter") { setTrialFilter(el.dataset.status); return; }

  if (action === "add-cardio-block") {
    builderBlocks.push({ type: "cardio-choice", values: defaultBlockValues("cardio-choice") });
    renderBuilderBlocks();
  }
  if (action === "add-rest-block") {
    builderBlocks.push({ type: "rest", values: defaultBlockValues("rest") });
    renderBuilderBlocks();
  }
  if (action === "add-new-item") {
    builderActiveSlot = null;
    renderBuilderLibraryList();
    document.getElementById("builder-library-search").focus();
  }
  if (action === "open-folder") {
    openFolder(el.dataset.folderId);
  }
  if (action === "open-week") {
    openWeek(el.dataset.programId, el.dataset.weekKey);
  }
  if (action === "toggle-past-weeks") {
    rollingPastCollapsed = !rollingPastCollapsed;
    renderFolderGrid();
    renderProgramTree();
  }
  if (action === "tree-all") {
    openAllPrograms();
  }
  if (action === "tree-program") {
    openProgramFolders(el.dataset.programId);
  }
  // Collapsing a program is only about the tree — it deliberately doesn't
  // change what the right pane is showing, so you can fold away a program
  // you're still working inside.
  if (action === "tree-toggle") {
    const id = el.dataset.programId;
    if (expandedTreePrograms.has(id)) expandedTreePrograms.delete(id);
    else expandedTreePrograms.add(id);
    renderProgramTree();
  }
  if (action === "open-library-program") {
    openLibraryProgram(el.dataset.programId);
  }
  // The Library's bulk actions. They go through the SAME functions the folder
  // bar uses, so there is one copy/move path and one delete path rather than
  // two that drift. currentScope is "library" by the time these can be clicked
  // (renderLibrary sets it), so openTargetFolderModal offers folders.
  if (action === "library-bulk-copy") openTargetFolderModal("copy");
  if (action === "library-bulk-move") openTargetFolderModal("move");
  if (action === "library-bulk-delete") deleteSelectedCircuits();
  // Reachable from any program's node in the tree, not just the open one.
  if (action === "open-library-shelf") {
    clearLibrarySearch();
    const programId = el.dataset.programId;
    if (programId && programId !== libraryProgramId) {
      libraryProgramId = programId;
      expandedLibraryPrograms.add(programId);
    }
    librarySelectedShelf = el.dataset.shelfKey;
    libraryVariantFilter = "all";
    renderLibrary();
  }
  if (action === "library-tree-all") {
    backToLibraryPrograms();
  }
  if (action === "library-tree-toggle") {
    const id = el.dataset.programId;
    if (expandedLibraryPrograms.has(id)) expandedLibraryPrograms.delete(id);
    else expandedLibraryPrograms.add(id);
    renderLibraryTree();
  }
  if (action === "library-variant") {
    libraryVariantFilter = el.dataset.variant;
    renderLibraryShelfPane();
  }
  if (action === "restore-program") {
    toggleProgramArchived(el.dataset.programId);
  }
  if (action === "open-setting" && el.dataset.setting === "before-you-start") {
    openBlockNotesSettings();
  }
  if (action === "reset-block-note") {
    resetBlockNote(el.dataset.noteType);
  }
  if (action === "add-benchmark-to-program" && currentScope && currentScope.type === "program") {
    addBenchmarkToProgram(currentScope.id);
  }
  if (action === "edit-program-benchmark" && currentScope && currentScope.type === "program") {
    editProgramBenchmark(currentScope.id, el.dataset.benchmarkId);
  }
  if (action === "remove-program-benchmark" && currentScope && currentScope.type === "program") {
    removeProgramBenchmark(currentScope.id, el.dataset.benchmarkId);
  }
  if (action === "open-app-setting") {
    openAppSettingPanel(el.dataset.panel);
  }
  if (action === "settings-back") {
    showSettingsIndex();
  }
  if (action === "save-app-setting") {
    saveAppSettingPanel();
  }
  if (action === "reset-app-setting") {
    resetAppSettingPanel();
  }
  // Add/remove read the panel back first, so a row added after typing in
  // another one doesn't discard what's already on screen.
  if (action === "add-faq") {
    APP_SETTINGS.support = APP_SETTING_PANELS.support.read().support;
    APP_SETTINGS.support.faqs.push({ q: "", a: "" });
    renderAppSettingPanel();
  }
  if (action === "remove-faq") {
    const row = el.closest(".settings-faq-row");
    const rows = [...document.querySelectorAll("#settings-faq-rows .settings-faq-row")];
    const i = rows.indexOf(row);
    APP_SETTINGS.support = APP_SETTING_PANELS.support.read().support;
    APP_SETTINGS.support.faqs.splice(i, 1);
    renderAppSettingPanel();
  }
  // Every add/remove reads the panel back first, so a row added after typing
  // in another one doesn't discard what's already on screen.
  if (action === "add-habit-preset") {
    APP_SETTINGS.habitPresets = readHabitRows("#settings-preset-rows");
    APP_SETTINGS.habitPresets.push({ id: "", label: "" });
    renderAppSettingPanel();
  }
  if (action === "remove-habit-preset") {
    const i = rowIndex(el, "#settings-preset-rows .settings-habit-row");
    APP_SETTINGS.habitPresets = readHabitRows("#settings-preset-rows");
    APP_SETTINGS.habitPresets.splice(i, 1);
    renderAppSettingPanel();
  }
  if (action === "add-cardio-type") {
    APP_SETTINGS.cardioTypes = APP_SETTING_PANELS.cardioTypes.read().cardioTypes;
    APP_SETTINGS.cardioTypes.push({ id: "", unitLabel: "Distance (mi)", step: "0.1" });
    renderAppSettingPanel();
  }
  if (action === "remove-cardio-type") {
    const i = rowIndex(el, "#settings-cardio-rows .settings-cardio-row");
    APP_SETTINGS.cardioTypes = APP_SETTING_PANELS.cardioTypes.read().cardioTypes;
    APP_SETTINGS.cardioTypes.splice(i, 1);
    renderAppSettingPanel();
  }
  if (action === "add-notif-type") {
    APP_SETTINGS.notifications = APP_SETTING_PANELS.notifications.read().notifications;
    APP_SETTINGS.notifications.push({ id: "", label: "", defaultOn: true });
    renderAppSettingPanel();
  }
  if (action === "remove-notif-type") {
    const i = rowIndex(el, "#settings-notif-rows .settings-notif-row");
    APP_SETTINGS.notifications = APP_SETTING_PANELS.notifications.read().notifications;
    APP_SETTINGS.notifications.splice(i, 1);
    renderAppSettingPanel();
  }
  if (action === "add-default-habit") {
    APP_SETTINGS.habits = APP_SETTING_PANELS.habits.read().habits;
    APP_SETTINGS.habits.push({ id: "", label: "" });
    renderAppSettingPanel();
  }
  if (action === "remove-default-habit") {
    const row = el.closest(".settings-habit-row");
    const rows = [...document.querySelectorAll("#settings-habit-rows .settings-habit-row")];
    const i = rows.indexOf(row);
    APP_SETTINGS.habits = APP_SETTING_PANELS.habits.read().habits;
    APP_SETTINGS.habits.splice(i, 1);
    renderAppSettingPanel();
  }
  // Both rebuild from the DOM first, so edits typed into the other two groups
  // survive adding or removing a row in this one.
  if (action === "add-hp-option") {
    APP_SETTINGS.healthProfileOptions = readHealthProfileOptions();
    APP_SETTINGS.healthProfileOptions[el.dataset.hpGroup].push({ id: "", label: "" });
    renderAppSettingPanel();
  }
  if (action === "remove-hp-option") {
    const wrap = el.closest("[data-hp-group]");
    const rows = [...wrap.querySelectorAll(".settings-option-row")];
    const i = rows.indexOf(el.closest(".settings-option-row"));
    APP_SETTINGS.healthProfileOptions = readHealthProfileOptions();
    APP_SETTINGS.healthProfileOptions[wrap.dataset.hpGroup].splice(i, 1);
    renderAppSettingPanel();
  }
  if (action === "open-admin-thread") {
    openAdminThread(el.dataset.conversationId);
  }
  if (action === "open-unread") {
    openUnreadConversation(el.dataset.conversationId);
  }
  if (action === "group-tree-all") {
    backToGroups();
  }
  if (action === "group-tree-toggle") {
    const id = el.dataset.groupId;
    if (expandedGroups.has(id)) expandedGroups.delete(id);
    else expandedGroups.add(id);
    renderGroupTree();
  }
  if (action === "open-group-section") {
    openGroup(el.dataset.groupId, el.dataset.section);
  }
  if (action === "open-group") {
    openGroup(el.dataset.groupId);
  }
  if (action === "group-roster-status") {
    groupRosterStatus = el.dataset.key;
    renderGroupRoster();
  }
  if (action === "group-roster-activity") {
    groupRosterActivity = el.dataset.key;
    renderGroupRoster();
  }
  if (action === "group-sort") {
    groupRosterSortDesc = !groupRosterSortDesc;
    renderGroupRoster();
  }
  if (action === "group-pick-member") {
    if (el.checked) groupModalPicked.add(el.dataset.memberId);
    else groupModalPicked.delete(el.dataset.memberId);
    document.getElementById("group-modal-picked").textContent =
      groupModalPicked.size ? `(${groupModalPicked.size} selected)` : "(none selected)";
  }
  if (action === "edit-folder") {
    openEditFolderModal(el.dataset.folderId);
  }
  if (action === "edit-exercise") {
    openEditExerciseModal(el.dataset.exId);
  }
  if (action === "edit-member") {
    openEditMemberModal(el.dataset.memberId);
  }
  if (action === "select-member") {
    const id = el.dataset.memberId;
    if (el.checked) selectedMemberIds.add(id);
    else selectedMemberIds.delete(id);
    document.getElementById("member-select-all").checked = MEMBERS.length > 0 && Array.from(document.querySelectorAll('[data-action="select-member"]')).every((cb) => cb.checked);
    renderMemberBulkBar();
  }
  if (action === "member-status-filter") {
    memberStatusFilter = el.dataset.status;
    document.querySelectorAll('[data-action="member-status-filter"]').forEach((btn) => btn.classList.toggle("active", btn === el));
    renderMemberTable();
  }
  if (action === "view-challenge") {
    openChallengeDetail(el.dataset.challengeId);
  }
  if (action === "adjust-points") {
    const m = MEMBERS.find((x) => x.id === el.dataset.memberId);
    if (m) {
      m.pointAdjustment = (m.pointAdjustment || 0) + Number(el.dataset.delta);
      renderChallengeStandings();
    }
  }
  if (action === "delete-folder") {
    const folderId = el.dataset.folderId;
    const targetFolder = folderById(folderId);
    if (targetFolder && targetFolder.live) {
      alert("This is one of the program's permanent live folders and can't be deleted.");
      return;
    }
    if (CIRCUITS.some((c) => c.folderId === folderId)) {
      alert("Move or delete this folder's workouts before deleting it.");
      return;
    }
    FOLDERS.splice(FOLDERS.findIndex((f) => f.id === folderId), 1);
    // Safe on the server because the guard above refuses while any workout is
    // still in this folder, so workouts.folder_id cannot be nulled underneath a
    // workout that is still using it.
    deleteFolderFromServer(folderId)
      .then((r) => reportPublish("Deleting folder " + folderId, folderId, r))
      .catch((e) => reportPublish("Deleting folder " + folderId, folderId, { ok: false, reason: String(e) }));
    renderFolderGrid();
  }
  if (action === "remove-block") {
    builderBlocks.splice(bi, 1);
    renderBuilderBlocks();
  }
  if (action === "split-block") {
    splitBlock(bi);
  }
  if (action === "combine") {
    combineSelected(el.dataset.targetType);
  }
  if (action === "convert-single") {
    convertSelectedSingle(el.dataset.targetType);
  }
  if (action === "draw-teams") {
    const challenge = challengeById(selectedChallengeId);
    if (challenge) {
      const wanted = Number(document.getElementById("team-count").value) || 4;
      challenge.teams = drawTeams(challenge, wanted);
      syncChallengeTeamsToMemberApp();
      syncTeamConversations();
      renderAdminConversationList();
      renderChallengeStandings();
    }
  }
  if (action === "add-hold") {
    addSegmentToSelected("hold");
  }
  if (action === "add-drop-row") {
    addDropRowToBlock(Number(el.dataset.blockIndex));
  }
  if (action === "add-drop") {
    addSegmentToSelected("drop");
  }
  if (action === "add-exercise") {
    const block = builderBlocks[bi];
    block.values.exercises.push({ name: "", reps: 12 });
    renderBuilderBlocks();
  }
  if (action === "remove-exercise") {
    const ei = Number(el.dataset.exIndex);
    builderBlocks[bi].values.exercises.splice(ei, 1);
    renderBuilderBlocks();
  }
  if (action === "choose-exercise") {
    const exIndexRaw = el.dataset.exIndex;
    setActiveSlot(bi, exIndexRaw === undefined ? null : Number(exIndexRaw));
  }
  if (action === "cancel-slot-fill") {
    clearActiveSlot();
  }
  if (action === "library-open-exercise") {
    openEditExerciseModal(el.dataset.exId, { fromBuilder: true });
  }
  if (action === "add-open-exercise-to-workout") {
    const ex = EXERCISE_LIBRARY.find((x) => x.id === exerciseModalReturnsTo);
    closeExerciseModal();
    if (ex) applyExerciseToWorkout(ex);
  }
  if (action === "library-pick-exercise") {
    const ex = EXERCISE_LIBRARY.find((x) => x.id === el.dataset.exId);
    if (ex) applyExerciseToWorkout(ex);
  }
  if (action === "add-new-exercise-to-workout") {
    const query = document.getElementById("builder-library-search").value.trim();
    if (!query) return;
    const newEx = {
      id: query.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(),
      name: query,
      // Seeded from whatever muscle is being filtered by, if exactly one is —
      // otherwise there is no single right answer to guess at.
      bodyParts: [builderFilterBodyParts.size === 1 ? [...builderFilterBodyParts][0] : "Full Body"],
      modality: "Strength",
      equipment: [],
      technique: "",
      videoUrl: "",
    };
    EXERCISE_LIBRARY.push(newEx);
    applyExerciseToWorkout(newEx);
  }
  if (action === "builder-filter-tag") {
    const group = builderFilterGroups().find((g) => g.key === el.dataset.group);
    if (group) {
      const tag = el.dataset.tag;
      // The panel stays open: picking one tag is rarely the whole thought, and
      // closing it after every click made building a filter a game of reopening
      // the panel.
      if (group.set.has(tag)) group.set.delete(tag); else group.set.add(tag);
      renderBuilderLibraryFilters();
      renderBuilderLibraryList();
    }
  }
  if (action === "open-coach-note") {
    respondToCoachNote(el.dataset.noteId);
  }
  if (action === "inbox-filter") {
    inboxFilter = el.dataset.key;
    renderAdminConversationList();
  }
  if (action === "schedule-add") {
    openScheduleAdd(Number(el.dataset.day));
  }
  if (action === "schedule-remove") {
    removeScheduleItem(Number(el.dataset.index));
  }
  if (action === "builder-filter-clear") {
    clearBuilderFilters();
    renderBuilderLibraryFilters();
    renderBuilderLibraryList();
  }
  if (action === "view-exercise-video") {
    openAdminExerciseVideo(el.dataset.exId);
  }
});

// ---------------- Messaging ----------------

function memberById(id) {
  return MEMBERS.find((m) => m.id === id);
}

// ---------------- The inbox, on the real table (2026-10-12) ----------------
// Admin's messaging was the member app's problem in a mirror: a finished UI
// over localStorage, which only ever showed a message if the member app
// happened to be open in the same browser. Everything below moves it onto the
// `messages` table from 16-messages.sql.
//
// The identity mismatch is the part that bites. Admin builds DM threads from
// the SEEDED member list, so a thread is "dm-chris-v" — while a real member's
// thread is "dm-<auth uuid>". The two never meet. So when staff are signed in,
// the DM list is rebuilt from the real members table, which staff can now read
// because is_staff() finally answers true.
//
// Admin's Members section is still seeded, deliberately: this reads the real
// table only for the conversation list, which is the smallest slice that makes
// the inbox true. Moving the rest of admin is its own job.
let REAL_MEMBERS = [];
let SERVER_MESSAGES = [];
// The programmes the SERVER knows about (2026-10-14). Admin's PROGRAMS is a
// local list — seeded, plus anything created in admin, saved to this browser.
// members.program_id is a foreign key to the server's `programs` table, so
// assigning someone to a programme that exists only in admin is refused:
//   insert or update on table "members" violates foreign key constraint
//   "members_program_id_fkey"
// Chris hit that on the first real save. The member modal is therefore limited
// to what the server actually has, rather than offering a choice that cannot
// be honoured. The proper fix is admin's content moving onto the backend; this
// stops it being a wrong answer in the meantime.
let SERVER_PROGRAMS = [];

// Caps on the two roster-building scans. Generous — these exist so a quiet
// failure becomes a loud one, not to ration rows: at 20k a gym of 200 members
// would need 100 sessions each before the window closes at all, and even then
// it closes on the people who trained longest ago rather than on everybody.
const ACTIVITY_SCAN_ROWS = 20000;
const HABIT_SCAN_ROWS = 5000;
// The oldest `performed_on` the last activity scan reached, or null when the
// scan read the whole table. A member with no completion inside the window is
// "nothing since then", which is not the same claim as "Never".
let ACTIVITY_SCAN_FLOOR = null;
// Set when the completions query itself failed, so "last active" can say it
// does not know instead of reporting "Never" for everybody (tester, run 22).
let ACTIVITY_SCAN_FAILED = false;

function adminMessagingLive() {
  return typeof SB !== "undefined" && !!SB && !!ADMIN_STAFF;
}

function realMemberName(m) {
  return [m.first_name, m.last_name].filter(Boolean).join(" ") || m.email || "Member";
}

// Loads the real people and REPLACES the contents of MEMBERS with them.
//
// In place rather than swapping the array, and shaped like the seed rather
// than exposing raw rows, because MEMBERS feeds eleven other places in this
// file — the groups roster, challenge teams, the member modal, memberById.
// Mapping here means every one of them shows real people with no edits of
// their own, and nothing has to learn two shapes.
//
// What comes from where: the account and its programme from `members`, the
// coach-only fields from `member_private` (staff-only by policy, which is why
// they are a separate table at all), and "last active" from the newest
// completion. All three are staff-readable now that is_staff() answers true.
async function loadRealMembers() {
  if (!adminMessagingLive()) return;
  // Cleared on every load: a failure must not outlive the reload that fixes it.
  ACTIVITY_SCAN_FAILED = false;
  const [rows, priv, acts, habits] = await Promise.all([
    SB.from("members").select("id,email,first_name,last_name,program_id,start_date,access,role,member_since,badge,last_seen,last_seen_agent").order("first_name"),
    SB.from("member_private").select("member_id,coach_notes,status,point_adjustment"),
    // NEWEST first and bounded, both on purpose (tester T-117).
    //
    // This was `select("member_id,performed_on")` with no limit and no order,
    // to derive ONE date per member: every completion row the gym has ever
    // recorded, pulled across the wire so the newest of each could be kept.
    // Slow is the least of it. PostgREST applies its own max-rows cap and
    // returns the truncated page with NO error, so once the table passes that
    // cap the column silently starts reading "Never" for members who trained
    // this morning - and "Never" is exactly the word a coach acts on. The same
    // shape as T-110, which kept the oldest 1000 messages for the same reason.
    //
    // Newest-first means the FIRST row seen for a member is their latest, so a
    // cap can only ever cost us people who have been quiet longest - and the
    // oldest date in the window tells us how far back we actually saw, so
    // those people can be reported honestly instead of as "Never".
    SB.from("completions").select("member_id,performed_on", { count: "exact" })
      .order("performed_on", { ascending: false }).limit(ACTIVITY_SCAN_ROWS),
    // One row per habit per member, so this is small - but it is the same
    // unbounded shape, and a truncated page here silently drops habits off the
    // roster. Bounded and checked rather than trusted.
    SB.from("member_habits").select("member_id,label").limit(HABIT_SCAN_ROWS),
  ]);
  if (rows.error) { console.warn("[admin] members:", rows.error.message); return; }
  REAL_MEMBERS = rows.data || [];

  const progs = await SB.from("programs").select("id,name");
  if (!progs.error) SERVER_PROGRAMS = progs.data || [];

  const privBy = {};
  (priv.data || []).forEach((r) => { privBy[r.member_id] = r; });
  const lastBy = {};
  (acts.data || []).forEach((r) => {
    if (!lastBy[r.member_id] || r.performed_on > lastBy[r.member_id]) lastBy[r.member_id] = r.performed_on;
  });
  // How far back this scan actually saw. Only meaningful if it was truncated:
  // a short page means we read the whole table and "Never" is the truth.
  // Truncation is detected by asking the server how many rows EXIST, not by
  // comparing against our own limit (tester, run 22). PostgREST applies its own
  // max-rows ceiling and returns a short page with no error, so if that ceiling
  // is below ACTIVITY_SCAN_ROWS - 1000 is a common default - the old test could
  // never fire and "Never" came back for members who trained today. The whole
  // point of T-117 was to stop that, and it had been reintroduced underneath it.
  //
  // The real answer is a per-member aggregate rather than scanning rows at all.
  // This makes the safety net honest in the meantime.
  const actRows = (acts.data || []).length;
  const actTotal = typeof acts.count === "number" ? acts.count : null;
  const truncated = actTotal !== null ? actRows < actTotal : actRows >= ACTIVITY_SCAN_ROWS;
  ACTIVITY_SCAN_FLOOR = truncated
    ? (acts.data || []).reduce((a, r) => (!a || r.performed_on < a ? r.performed_on : a), null)
    : null;
  if (truncated) {
    console.warn(`[admin] completions: read ${actRows} of ${actTotal === null ? "?" : actTotal} rows;`
      + ' members with nothing in that window read "Nothing since <date>", not "Never"');
  }
  // A FAILED query is not an empty table. Without this every member reads
  // "Never" off a request that never answered, which looks like a fact.
  if (acts.error) {
    console.warn("[admin] completions:", acts.error.message);
    ACTIVITY_SCAN_FAILED = true;
  }
  if (habits.error) console.warn("[admin] member_habits:", habits.error.message);
  if ((habits.data || []).length >= HABIT_SCAN_ROWS) {
    console.warn("[admin] member_habits hit the scan cap; the roster may be missing habits");
  }
  const habitsBy = {};
  (habits.data || []).forEach((r) => { (habitsBy[r.member_id] = habitsBy[r.member_id] || []).push(r.label); });

  MEMBERS.length = 0;
  REAL_MEMBERS.forEach((m) => {
    const pv = privBy[m.id] || {};
    MEMBERS.push({
      id: m.id,
      name: realMemberName(m),
      email: m.email || "",
      program: m.program_id || "",
      access: m.access || null,
      startDate: m.start_date || null,
      memberSince: m.member_since || "",
      badge: m.badge || "",
      // Defaults match the column defaults, so a member whose private row has
      // not been written yet reads the same as one whose has.
      status: pv.status || "active",
      notes: pv.coach_notes || "",
      pointAdjustment: pv.point_adjustment || 0,
      habits: habitsBy[m.id] || [],
      lastActive: lastBy[m.id] || null,
      // "Has this person ever reached the app", which no amount of workout
      // data can answer. Written by the member app the moment Home renders.
      lastSeen: m.last_seen || null,
      lastSeenAgent: m.last_seen_agent || "",
      challengePoints: 0,
    });
  });
  renderMemberTable();
  // After MEMBERS, so a note shows against a name rather than a uuid.
  loadCoachNotes();
  // Same reason: these rows carry a member_id and are worth a name.
  loadAuthEvents();
}

async function loadServerMessages() {
  if (!adminMessagingLive()) return;
  // No filter: staff policies return every thread. If this ever comes back
  // with something it should not, the bug is in the policy, and a filter here
  // would only have hidden it.
  // NEWEST first, then reversed back (tester T-110). This was
  // `ascending: true` with the same limit, which keeps the OLDEST 1000 - and
  // with no member filter that is 1000 rows across every member, so once the
  // table passed it every new message any member sent became invisible here,
  // permanently and silently. Kelly and Chris would have had no idea.
  //
  // The limit still means a quiet member's thread may not be in this window at
  // all. openAdminThread() fetches the thread being read, which is the part
  // that has to be complete.
  const { data, error } = await SB.from("messages")
    .select("*").order("created_at", { ascending: false }).limit(1000);
  if (error) { console.warn("[admin] messages:", error.message); return; }
  SERVER_MESSAGES = (data || []).slice().reverse();
  MESSAGES.length = 0;
  SERVER_MESSAGES.forEach((r) => MESSAGES.push(adminMessageFromRow(r)));
  rebuildConversations();
  renderAdminConversationList();
  renderDashboardUnread();
  if (selectedConversationId) renderAdminThreadMessages();
}

// One row to one message, in one place: loadServerMessages() and the
// per-thread fetch both go through here, so they cannot drift apart.
function adminMessageFromRow(r) {
  return {
    id: "srv-" + r.id,
    serverId: r.id,
    conversationId: r.conversation_id,
    senderId: r.sender_id,
    senderName: r.sender_name,
    isStaff: !!r.is_staff,
    text: r.body,
    time: adminMessageTime(r.created_at),
    // SHARED across staff, which is the whole point: Kelly opening a thread
    // clears it from Chris's inbox too (Chris, 2026-10-08).
    read: !!r.staff_read_at,
  };
}

const ADMIN_MESSAGES_PER_THREAD = 400;

// The thread a coach is actually reading, pulled in full depth (tester T-110).
// The bulk load is capped across every member, so a member who has not written
// recently can be missing from it entirely - and a coach opening their thread
// must not be shown a blank or half a conversation.
//
// Replaces only this conversation's SERVER rows. Anything without a serverId
// is local and is left alone.
async function loadThreadMessages(conversationId) {
  if (!adminMessagingLive() || !conversationId) return;
  const { data, error } = await SB.from("messages").select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(ADMIN_MESSAGES_PER_THREAD);
  if (error) { console.warn("[admin] thread messages:", error.message); return; }
  const rows = (data || []).slice().reverse();
  const kept = MESSAGES.filter(
    (m) => m.conversationId !== conversationId || !m.serverId);
  MESSAGES.length = 0;
  kept.forEach((m) => MESSAGES.push(m));
  rows.forEach((r) => MESSAGES.push(adminMessageFromRow(r)));
  rebuildConversations();
  renderAdminConversationList();
  renderDashboardUnread();
  if (selectedConversationId === conversationId) renderAdminThreadMessages();
}

function adminMessageTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return mins + "m ago";
  if (mins < 1440) return Math.floor(mins / 60) + "h ago";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// Rebuilt in place rather than reassigned: CONVERSATIONS is a const in
// data.js, and half of admin holds a reference to it.
function rebuildConversations() {
  if (!adminMessagingLive() || !REAL_MEMBERS.length) return;
  const groups = CONVERSATIONS.filter((c) => c.type === "group");
  const dms = REAL_MEMBERS.map((m) => ({
    id: "dm-" + m.id, type: "dm", memberId: m.id, realName: realMemberName(m),
  }));
  CONVERSATIONS.length = 0;
  dms.concat(groups).forEach((c) => CONVERSATIONS.push(c));
}

// ---------------- Live accounts (2026-10-13) ----------------
// The Members table on this page is seeded demo content. These are the real
// rows — the people who can sign in — and this is where a tester gets put on a
// program, which is the one thing standing between an invite and a working
// app: `enterAsAuthedMember` sends a member with no program_id to a dead-end
// screen, and a structured member with no start_date to another one.
//
// Staff may write these columns: "staff manage members" covers the table, and
// the protect_member_columns trigger from 10-reset-epoch-and-lock-members.sql
// only blocks NON-staff from touching program_id, start_date and access.
function programById(id) {
  return PROGRAMS.find((p) => p.id === id) || null;
}

// What is still missing before this account works. Start date only matters for
// a structured program — a rolling member has no week to begin on.
function liveMemberGaps(m) {
  const gaps = [];
  if (!m.program_id) gaps.push("program");
  const prog = programById(m.program_id);
  if (prog && prog.scheduleType === "structured" && !m.start_date) gaps.push("start date");
  return gaps;
}

function conversationDisplayName(conv) {
  if (conv.type === "group") return conv.name;
  // A real member carries its own name; a seeded one is looked up as before.
  if (conv.realName) return conv.realName;
  const member = memberById(conv.memberId);
  return member ? member.name : "Unknown Member";
}

function conversationMessages(conversationId) {
  return MESSAGES.filter((m) => m.conversationId === conversationId);
}

function conversationPreview(conv) {
  const msgs = conversationMessages(conv.id);
  const last = msgs[msgs.length - 1];
  return {
    // MESSAGES is loaded in created_at order, so a message's POSITION in it is
    // its recency — there is no sortable timestamp on the record, `time` being
    // a display string like "2:14 PM". -1 for a thread with no messages, which
    // sorts it to the bottom where it belongs.
    lastIndex: last ? MESSAGES.indexOf(last) : -1,
    lastText: last ? (last.isStaff ? `Staff: ${last.text}` : `${last.senderName.split(" ")[0]}: ${last.text}`) : "No messages yet.",
    lastTime: last ? last.time : "",
    unread: msgs.some((m) => !m.isStaff && !m.read),
  };
}

let selectedConversationId = null;

// Direct messages only (2026-08-26, Chris: "I want to keep the messages
// section mainly for direct client messages"). Group, program and team chats
// all live on their group's page in Groups, where the roster and activity that
// give them context are. CONVERSATIONS still holds every thread — the split is
// about where each one is read, not what exists.
let inboxFilter = "all"; // "all" | "unread"

// Unread first, then most recent (2026-10-26, Chris). The list used to render
// in whatever order CONVERSATIONS happened to hold, which is creation order —
// so a member who messaged this morning could sit below one who last wrote in
// August, and the only cue was a dot you had to go looking for.
function renderAdminConversationList() {
  const preview = (conv) => conversationPreview(conv);
  const dms = CONVERSATIONS.filter((c) => c.type === "dm")
    .map((conv) => ({ conv, p: preview(conv) }))
    .sort((a, b) => (b.p.unread - a.p.unread) || (b.p.lastIndex - a.p.lastIndex));

  const unreadCount = dms.filter((d) => d.p.unread).length;
  document.getElementById("admin-inbox-filter").innerHTML = [
    { key: "all", label: `All (${dms.length})` },
    { key: "unread", label: `Unread (${unreadCount})` },
  ].map((o) => `
    <button class="filter-pill ${o.key === inboxFilter ? "active" : ""}" data-action="inbox-filter" data-key="${o.key}">${o.label}</button>
  `).join("");

  const shown = inboxFilter === "unread" ? dms.filter((d) => d.p.unread) : dms;
  if (!shown.length) {
    document.getElementById("admin-conversation-list").innerHTML =
      `<p class="admin-conversation-empty">${inboxFilter === "unread" ? "Nothing unread." : "No conversations yet."}</p>`;
    updateAdminUnreadBadge();
    return;
  }

  document.getElementById("admin-conversation-list").innerHTML = shown.map(({ conv, p }) => {
    return `
      <div class="admin-conversation-row ${conv.id === selectedConversationId ? "active" : ""}" data-action="open-admin-thread" data-conversation-id="${conv.id}">
        <div class="conversation-icon">${conv.type === "group" ? icon("community") : icon("chat")}</div>
        <div class="conversation-text">
          <p class="conversation-name">${esc(conversationDisplayName(conv))}</p>
          <p class="conversation-preview">${esc(p.lastText)}</p>
        </div>
        <div class="conversation-meta">
          <span class="conversation-time">${esc(p.lastTime)}</span>
          ${p.unread ? `<span class="conversation-unread-dot"></span>` : ""}
        </div>
      </div>
    `;
  }).join("");
  updateAdminUnreadBadge();
}

// One badge per place a message can be read (2026-08-26). Messages counts only
// direct messages now that groups have moved out of it, and Groups carries the
// rest — a single total on Messages would have pointed at a list the unread
// message wasn't in.
function updateAdminUnreadBadge() {
  const unread = MESSAGES.filter((m) => !m.isStaff && !m.read);
  const dmIds = new Set(CONVERSATIONS.filter((c) => c.type === "dm").map((c) => c.id));
  const dmCount = unread.filter((m) => dmIds.has(m.conversationId)).length;
  const groupCount = unread.length - dmCount;

  const set = (id, count) => {
    const badge = document.getElementById(id);
    if (!badge) return;
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-flex" : "none";
  };
  set("side-unread-badge", dmCount);
  set("side-groups-unread-badge", groupCount);
}

function renderAdminMessageBubble(m, isGroup) {
  return `
    <div class="msg-bubble-row ${m.isStaff ? "from-me" : ""}">
      <div class="msg-bubble">
        ${isGroup && !m.isStaff ? `<p class="msg-sender">${esc(m.senderName)}</p>` : ""}
        <p>${esc(m.text)}</p>
        <span class="msg-time">${esc(m.time)}</span>
      </div>
    </div>
  `;
}

function renderAdminThreadMessages() {
  const conv = CONVERSATIONS.find((c) => c.id === selectedConversationId);
  if (!conv) return;
  const list = document.getElementById("admin-thread-messages");
  list.innerHTML = conversationMessages(selectedConversationId).map((m) => renderAdminMessageBubble(m, conv.type === "group")).join("");
  list.scrollTop = list.scrollHeight;
}

function openAdminThread(conversationId) {
  selectedConversationId = conversationId;
  const conv = CONVERSATIONS.find((c) => c.id === conversationId);
  if (!conv) return;

  conversationMessages(conversationId).forEach((m) => {
    if (!m.isStaff) m.read = true;
  });
  markThreadReadForStaff(conversationId);

  document.getElementById("admin-thread-title").textContent = conversationDisplayName(conv);
  document.getElementById("admin-thread-empty").style.display = "none";
  document.getElementById("admin-thread-active").style.display = "flex";
  renderAdminThreadMessages();
  renderAdminConversationList();
  // Then the real depth, in the background: the bulk load may hold only the
  // tail of this thread, or none of it.
  loadThreadMessages(conversationId);
}

// Pushes locally AND into the shared localStorage bridge so the member/staff
// apps pick it up live (same-browser only — see LIVE_CIRCUITS_KEY's note).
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

// Writes the SHARED read state. One timestamp on the row, so a thread Kelly
// opens stops being unread for Chris too — which is what a shared inbox means,
// and what Chris asked for before any of this was built.
async function markThreadReadForStaff(conversationId) {
  if (!adminMessagingLive()) return;
  const unread = SERVER_MESSAGES.filter((r) =>
    r.conversation_id === conversationId && !r.is_staff && !r.staff_read_at);
  if (!unread.length) return;
  const now = new Date().toISOString();
  const { error } = await SB.from("messages")
    .update({ staff_read_at: now }).in("id", unread.map((r) => r.id));
  if (error) { console.warn("[admin] mark read:", error.message); return; }
  unread.forEach((r) => { r.staff_read_at = now; });
  renderAdminConversationList();
  renderDashboardUnread();
}

// What a thread id needs for RLS to place the row. Same derivation the member
// app does, from the id itself.
function adminConversationTarget(conversationId) {
  if (conversationId.startsWith("dm-")) {
    return { kind: "dm", memberId: conversationId.slice(3), programId: null };
  }
  if (conversationId.startsWith("group-")) {
    const rest = conversationId.slice("group-".length);
    // Team chats still have no table — they are drawn per challenge and were
    // never the thing Chris needed. Custom groups got one in 18-group-chats.
    if (rest.startsWith("team-")) return null;
    if (rest.startsWith("custom-")) return { kind: "custom", groupId: rest };
    return { kind: "group", memberId: null, programId: rest };
  }
  return null;
}

async function sendAdminReply(text) {
  const body = text.trim();
  if (!selectedConversationId || !body) return;

  if (!adminMessagingLive()) {
    broadcastMessage({
      id: "msg-" + Date.now(),
      conversationId: selectedConversationId,
      senderId: "staff",
      senderName: "Staff",
      isStaff: true,
      text: body,
      time: "Just now",
      read: true,
    });
    renderAdminThreadMessages();
    renderAdminConversationList();
    return;
  }

  const target = adminConversationTarget(selectedConversationId);
  if (!target) {
    alert("This thread isn't on the messaging backend yet — only member DMs and program group chats are.");
    return;
  }

  const { data: { user } } = await SB.auth.getUser();
  if (!user) {
    alert("Your session has expired — sign in again and resend.");
    return;
  }
  const { data, error } = await SB.from("messages").insert({
    conversation_id: selectedConversationId,
    kind: target.kind,
    member_id: target.kind === "dm" ? target.memberId : null,
    program_id: target.kind === "group" ? target.programId : null,
    group_id: target.kind === "custom" ? target.groupId : null,
    sender_id: user.id,
    // The coach's own name, not the word "Staff": a member reading a reply
    // should see who answered.
    sender_name: ADMIN_STAFF ? ADMIN_STAFF.name : "Staff",
    is_staff: true,
    body,
    // Staff have read what staff just wrote.
    staff_read_at: new Date().toISOString(),
  }).select().maybeSingle();

  if (error) {
    alert("Message not sent: " + error.message);
    return;
  }
  SERVER_MESSAGES.push(data);
  MESSAGES.push({
    id: "srv-" + data.id, serverId: data.id, conversationId: data.conversation_id,
    senderId: data.sender_id, senderName: data.sender_name, isStaff: true,
    text: data.body, time: "Just now", read: true,
  });

  // Not awaited: the message is already saved and on screen, and a slow or
  // failing push must not make sending look like it hung. DMs only - a group
  // message would buzz every phone in the group for one coach remark, which
  // is how people learn to turn notifications off.
  if (target.kind === "dm" && target.memberId) {
    pushToMember(
      target.memberId,
      ADMIN_STAFF ? ADMIN_STAFF.name : "Burn Club",
      String(body || "").slice(0, 140),
      "/",
      // One tag for all coach messages, so three unread replies collapse to
      // a single line on the lock screen instead of stacking.
      "coach-message"
    );
  }
  renderAdminThreadMessages();
  renderAdminConversationList();
}

// If the member or staff app sends/replies in the same browser, pick it up
// live instead of requiring a manual reload.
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
  renderAdminConversationList();
  renderDashboardUnread();
  if (selectedConversationId) renderAdminThreadMessages();
});


// ---------------- Library (2026-08-15) ----------------
// The archive. Every folder from every program, including programs that have
// been archived out of the Programs page, lives here — so Programs stays the
// working surface (what's live, where new content is made) and this stays the
// back catalogue. Content is created inside a program's folders; this is for
// finding a past session to reuse.
//
// Empty search browses folders; typing searches individual workouts. Folders
// are what make the archive browsable — a cycle adds ~200 workouts but only
// ~32 folders, so a flat workout list stops being scrollable long before the
// folder list does. Search covers the case folders can't.

let libraryQuery = "";
// null = the default screen (programs only). Set = drilled into one program.
let libraryProgramId = null;
let librarySelectedShelf = null;
// Deliberately its own state, separate from the authoring surface's
// circuitVariantFilter: browsing an archive starts by showing everything,
// whereas authoring starts scoped to one variant (Chris's call, 2026-08-15).
let libraryVariantFilter = "all";


// ---------------- Library tree (2026-08-19) ----------------
// Same idea as the Programs tree, one level shallower in effort because
// libraryProgramEntries() already flattens both program shapes into "a list of
// shelves" — a structured program's folders and a rolling program's weeks
// arrive here as the same thing, so the tree doesn't have to know which is
// which. Archived programs are included: the archive is where they live.

const expandedLibraryPrograms = new Set();

function libraryTreeNodeHtml(entry) {
  const open = expandedLibraryPrograms.has(entry.key);
  const selected = libraryProgramId === entry.key && !libraryQuery.trim();
  const workouts = entry.shelves.reduce((n, sh) => n + sh.circuits.length, 0);
  const children = entry.shelves.map((sh) => {
    const active = selected && librarySelectedShelf === sh.key;
    return `
      <div class="tree-row tree-child ${active ? "active" : ""} ${sh.state ? `state-${sh.state}` : ""}"
           data-action="open-library-shelf" data-program-id="${entry.key}" data-shelf-key="${sh.key}">
        <span class="tree-name">${sh.name}</span>
        <span class="tree-count">${sh.circuits.length}</span>
      </div>
    `;
  }).join("");

  return `
    <div class="tree-node">
      <div class="tree-row tree-program ${selected ? "current" : ""} ${entry.archived ? "archived" : ""}"
           data-action="open-library-program" data-program-id="${entry.key}">
        <span class="tree-caret" data-action="library-tree-toggle" data-program-id="${entry.key}">${open ? "▾" : "▸"}</span>
        <span class="tree-name">${entry.name}</span>
        <span class="tree-count">${workouts}</span>
      </div>
      ${open ? `<div class="tree-children">${children || `<p class="tree-empty">Empty</p>`}</div>` : ""}
    </div>
  `;
}

function renderLibraryTree() {
  const host = document.getElementById("library-tree");
  if (!host) return;
  const entries = libraryProgramEntries();
  host.innerHTML = entries.map(libraryTreeNodeHtml).join("")
    || `<p class="tree-empty">Nothing archived yet</p>`;
  const all = document.querySelector("#view-library .tree-all");
  if (all) all.classList.toggle("active", libraryProgramId === null && !libraryQuery.trim());
}

// Selecting anything in the tree while a search is running would otherwise
// land you on results rather than the shelf you clicked — the search box wins
// over the drill-down by design, so clear it.
function clearLibrarySearch() {
  if (!libraryQuery) return;
  libraryQuery = "";
  const input = document.getElementById("library-search");
  if (input) input.value = "";
}

function renderLibrary() {
  // THE LIBRARY NEEDS A SCOPE OF ITS OWN (2026-12-30).
  //
  // Nothing used to set this when you entered the Library, so it kept whatever
  // the last view left behind. targetIsDate() reads currentScope.type ===
  // "week", so arriving here from a rolling week meant Copy to offered a DATE
  // and stamped availableFrom onto whatever was selected - and the byDate
  // branch reads currentScope.weekKey directly, a value belonging to a view
  // the user had already left.
  //
  // "library" is not "week", so copying from here targets a folder, which is
  // the only thing that makes sense when the shelf spans a whole programme.
  currentScope = { type: "library", programId: libraryProgramId };
  persistAdminState();
  renderLibraryTree();
  const q = libraryQuery.trim().toLowerCase();
  const searching = q.length > 0;
  const browsing = !searching && libraryProgramId !== null;

  document.getElementById("library-programs").style.display = searching || browsing ? "none" : "";
  document.getElementById("library-browser").style.display = browsing ? "" : "none";
  document.getElementById("library-results").style.display = searching ? "" : "none";

  if (browsing) return renderLibraryBrowser();
  if (!searching) return renderLibraryPrograms();

  const rows = CIRCUITS.filter((c) => {
    const folder = folderById(c.folderId);
    const program = folder ? programById(folder.program) : null;
    return [c.title, c.focus, c.difficulty, folder && folder.name, program && program.name]
      .filter(Boolean).join(" ").toLowerCase().includes(q);
  });

  document.getElementById("library-count").textContent =
    `${rows.length} of ${CIRCUITS.length} workouts`;

  document.getElementById("library-table-body").innerHTML = rows.map((c) => {
    const folder = folderById(c.folderId);
    const program = folder ? programById(folder.program) : null;
    return `
      <tr>
        <td>
          <strong>${c.title}</strong>
          ${c.variant ? `<span class="variant-pill variant-${c.variant}">${(PROGRAM_VARIANTS.find((v) => v.key === c.variant) || {}).label || c.variant}</span>` : ""}
          <br /><span class="library-sub">${[c.focus, c.difficulty].filter(Boolean).join(" · ")}</span>
        </td>
        <td>${program ? program.name : "—"}</td>
        <td>${folder ? folder.name : "—"}</td>
        <td>${(c.blocks || []).length}</td>
        <td><button class="table-action-btn" data-edit-circuit="${c.id}">Edit</button></td>
      </tr>
    `;
  }).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--deepblue);padding:24px;">No workouts match that search.</td></tr>`;

  document.querySelectorAll("#library-table-body [data-edit-circuit]").forEach((btn) => {
    btn.addEventListener("click", () => openEditBuilder(btn.dataset.editCircuit));
  });
}

// A program's shelves, normalized so the browser doesn't care which shape it
// is looking at. Structured programs are shelved in folders, rolling programs
// in weeks derived from their workouts' dates — from the archive's point of
// view both are the same thing: a labelled bundle of workouts.
//
// Ordered low → high (oldest week first, Week 1 before Week 8) per Chris's
// spec. That's the opposite of the authoring surface, where newest-first is
// right because you work on what's next; here you're reading a history.
function libraryShelvesFor(programId) {
  const program = programById(programId);

  if (program && program.scheduleType !== "structured") {
    const groups = weekGroupsForProgram(programId);
    const weeks = groups.filter((g) => g.kind === "week").sort((a, b) => (a.key < b.key ? -1 : 1));
    const evergreen = groups.filter((g) => g.kind !== "week");
    return [...weeks, ...evergreen].map((g) => {
      // A week is named by its date and described by its state ("Week of Aug
      // 16" / "Live now"). Stretch & Core is named by its state, so the two
      // would read as the same words twice.
      const label = AVAILABILITY_LABELS[g.state] || "";
      return {
        key: g.key,
        name: g.name,
        meta: label === g.name ? "" : label,
        state: g.state,
        circuits: g.circuits,
      };
    });
  }

  const folders = programId === "general"
    ? FOLDERS.filter((f) => !f.program)
    : FOLDERS.filter((f) => f.program === programId);
  return folders.map((f) => ({
    key: f.id,
    name: f.name,
    meta: f.live ? "Live" : "",
    state: f.live ? "live" : "",
    circuits: CIRCUITS.filter((c) => c.folderId === f.id),
  }));
}

function libraryProgramEntries() {
  const active = PROGRAMS.filter((p) => (p.status || "active") !== "archived");
  const archived = PROGRAMS.filter((p) => (p.status || "active") === "archived");
  const entries = [...active, ...archived].map((p) => ({
    key: p.id,
    name: p.name,
    meta: p.scheduleType === "structured" ? `Structured · ${p.durationWeeks || 8} weeks` : "On demand",
    archived: (p.status || "active") === "archived",
    shelves: libraryShelvesFor(p.id),
  }));

  if (FOLDERS.some((f) => !f.program)) {
    entries.push({
      key: "general",
      name: "General (Unassigned)",
      meta: "Not tied to a program",
      archived: false,
      shelves: libraryShelvesFor("general"),
    });
  }

  return entries.filter((e) => e.shelves.length);
}

// Level 1 — the default screen. Programs only, nothing else, because this is
// the one list that stays short: it grows by one every couple of months,
// where weeks grow by one a week and workouts by two hundred a cycle.
function renderLibraryPrograms() {
  const entries = libraryProgramEntries();

  document.getElementById("library-count").textContent =
    `${entries.length} program${entries.length === 1 ? "" : "s"} · ${CIRCUITS.length} workouts`;

  document.getElementById("library-programs").innerHTML = entries.map((e) => {
    const workouts = e.shelves.reduce((n, s) => n + s.circuits.length, 0);
    const unit = programById(e.key) && programById(e.key).scheduleType !== "structured" ? "week" : "folder";
    return `
      <div class="library-program-card ${e.archived ? "archived" : ""}" data-action="open-library-program" data-program-id="${e.key}">
        <div class="library-program-card-main">
          <p class="eyebrow">${e.meta}</p>
          <h3>${e.name}${e.archived ? ` <span class="status-pill archived">archived</span>` : ""}</h3>
          <p class="library-program-card-count">${e.shelves.length} ${unit}${e.shelves.length === 1 ? "" : "s"} · ${workouts} workout${workouts === 1 ? "" : "s"}</p>
        </div>
        ${e.archived ? `<button class="btn-ghost-lg small" data-action="restore-program" data-program-id="${e.key}">Restore</button>` : ""}
      </div>
    `;
  }).join("") || `<p style="color:var(--deepblue);font-weight:700;">Nothing here yet — programs appear as soon as they have content.</p>`;
}

function openLibraryProgram(programId) {
  clearLibrarySearch();
  libraryProgramId = programId;
  libraryVariantFilter = "all";
  librarySelectedShelf = defaultLibraryShelf(programId);
  expandedLibraryPrograms.add(programId);
  renderLibrary();
}

// The menu reads oldest-first, but landing on the oldest week would mean
// opening Burn Club to a week from last August once the archive has a year
// in it. Start on what's live instead, and fall back to the first shelf for
// structured programs, which have no live week.
function defaultLibraryShelf(programId) {
  const shelves = libraryShelvesFor(programId);
  if (!shelves.length) return null;
  const live = shelves.find((s) => s.state === "live");
  return (live || shelves[0]).key;
}

function backToLibraryPrograms() {
  clearLibrarySearch();
  libraryProgramId = null;
  librarySelectedShelf = null;
  renderLibrary();
}

// Levels 2 and 3 — the week menu on the left, the selected week's workouts on
// the right. Only one week's worth of rows is ever in the DOM.
function renderLibraryBrowser() {
  const entry = libraryProgramEntries().find((e) => e.key === libraryProgramId);
  if (!entry) return backToLibraryPrograms();

  const shelves = entry.shelves;
  if (!shelves.some((s) => s.key === librarySelectedShelf)) {
    librarySelectedShelf = defaultLibraryShelf(libraryProgramId);
  }
  const workouts = shelves.reduce((n, s) => n + s.circuits.length, 0);

  document.getElementById("library-browser-eyebrow").textContent = entry.meta;
  document.getElementById("library-browser-title").textContent = entry.name;
  const program = programById(libraryProgramId);
  const unit = program && program.scheduleType !== "structured" ? "week" : "folder";
  document.getElementById("library-browser-count").textContent =
    `${shelves.length} ${unit}${shelves.length === 1 ? "" : "s"} · ${workouts} workout${workouts === 1 ? "" : "s"}`;
  document.getElementById("library-count").textContent =
    `${entry.name} · ${workouts} workout${workouts === 1 ? "" : "s"}`;

  renderLibraryShelfPane();
}

function renderLibraryShelfPane() {
  const pane = document.getElementById("library-shelf-pane");
  const shelf = libraryShelvesFor(libraryProgramId).find((s) => s.key === librarySelectedShelf);
  if (!shelf) {
    pane.innerHTML = `<p class="library-shelf-empty">Nothing here yet.</p>`;
    return;
  }

  // The toggle only earns its space when the shelf actually holds variants —
  // Burn Club has none, so showing Home/Gym there would be three dead pills.
  const hasVariants = shelf.circuits.some((c) => c.variant);
  if (!hasVariants) libraryVariantFilter = "all";

  const counts = {};
  shelf.circuits.forEach((c) => { if (c.variant) counts[c.variant] = (counts[c.variant] || 0) + 1; });
  const options = [
    { key: "all", label: `Show All (${shelf.circuits.length})` },
    ...PROGRAM_VARIANTS.map((v) => ({ key: v.key, label: `${v.label} (${counts[v.key] || 0})` })),
  ];

  const rows = libraryVariantFilter === "all"
    ? shelf.circuits
    : shelf.circuits.filter((c) => c.variant === libraryVariantFilter);

  pane.innerHTML = `
    <div class="library-shelf-head">
      <div>
        <p class="eyebrow">${shelf.meta || "Workouts"}</p>
        <h2>${shelf.name}</h2>
      </div>
      ${hasVariants ? `<div class="filter-pill-row">${options.map((o) => `
        <button class="filter-pill ${o.key === libraryVariantFilter ? "active" : ""}"
                data-action="library-variant" data-variant="${o.key}">${o.label}</button>
      `).join("")}</div>` : ""}
    </div>
    <!-- SELECTABLE FROM HERE TOO (Chris, 2026-12-28): "i cant do anything with
         the workouts in the library right now, there is not an option to check
         them if they are in a program. if you cant check them you cant move or
         copy them". The checkbox existed in exactly ONE place, the folder table,
         which left the one screen showing a whole programme at once as the only
         one you could not gather workouts from.
         data-role="select-circuit" is the same hook that table uses, and its
         change listener is delegated on document, so selection needs no new
         wiring here - only somewhere to act on it. -->
    <div class="bulk-bar" id="library-bulk-bar">
      <span id="library-bulk-count">0 selected</span>
      <div class="bulk-bar-actions">
        <button class="btn-ghost-lg small" data-action="library-bulk-copy">Copy to Folder</button>
        <button class="btn-ghost-lg small" data-action="library-bulk-move">Move to Folder</button>
        <button class="btn-ghost-lg small btn-danger" data-action="library-bulk-delete">Delete</button>
      </div>
    </div>
    <div class="table-card">
      <table class="admin-table">
        <thead><tr><th><input type="checkbox" data-role="select-all-library" /></th><th>Workout</th><th>Blocks</th><th></th></tr></thead>
        <tbody>
          ${rows.map((c) => `
            <tr>
              <td><input type="checkbox" class="select-item-checkbox" data-role="select-circuit" data-circuit-id="${c.id}" ${selectedCircuitIds.has(c.id) ? "checked" : ""} /></td>
              <td>
                <strong>${c.title}</strong>
                ${c.variant ? `<span class="variant-pill variant-${c.variant}">${(PROGRAM_VARIANTS.find((v) => v.key === c.variant) || {}).label || c.variant}</span>` : ""}
                <br /><span class="library-sub">${[c.focus, c.difficulty].filter(Boolean).join(" · ")}</span>
              </td>
              <td>${(c.blocks || []).length}</td>
              <td><button class="table-action-btn" data-edit-circuit="${c.id}">Edit</button></td>
            </tr>
          `).join("") || `<tr><td colspan="4" style="text-align:center;color:var(--deepblue);padding:24px;">No ${libraryVariantFilter} workouts in ${shelf.name}.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;

  pane.querySelectorAll("[data-edit-circuit]").forEach((btn) => {
    btn.addEventListener("click", () => openEditBuilder(btn.dataset.editCircuit));
  });

  const all = pane.querySelector("[data-role='select-all-library']");
  if (all) all.checked = rows.length > 0 && rows.every((c) => selectedCircuitIds.has(c.id));
  renderBulkBar();
}

// ---------------- Settings ----------------
// Config that isn't tied to one piece of content. Only Workout Settings so
// far (2026-08-12): the per-format "Before You Start" copy, which used to be
// hardcoded in data.js with no way for staff to reword it.

const SETTINGS_BLOCK_TYPE_ORDER = ["interval", "superset", "straight", "ladder", "amrap", "emom"];

function showSettingsIndex() {
  document.getElementById("settings-index-view").style.display = "";
  document.getElementById("settings-before-you-start-view").style.display = "none";
  document.getElementById("settings-panel-view").style.display = "none";
}

// ---------------- App settings panels (2026-08-27) ----------------
// Four things that were literals in the code and are now Chris's to change:
// what each point source is worth, the support address and FAQ, the tour and
// completion-card wording, and the habits a new member starts with.
//
// Every panel reads and writes APP_SETTINGS, then saves a sparse diff against
// APP_SETTINGS_DEFAULTS — so a default reworded in a later version still
// reaches members who never edited that field.

let openSettingPanel = null;

// Mirrors addHabit()'s cap in the member app. If that ever changes, change it
// in both — this is the same hand-duplicated-shape rule as the rest of the
// cross-app data.
const MAX_DEFAULT_HABITS = 3;

const APP_SETTING_PANELS = {
  scoring: {
    eyebrow: "Challenge Settings",
    title: "Challenge Scoring",
    desc: "Workout points are set per challenge. These are the sources that had no value of their own — until now all three scored at the challenge's per-workout rate, so a habit day was worth as much as a full circuit.",
    render: () => {
      const sc = APP_SETTINGS.scoring;
      const num = (key, label, help) => `
        <div class="settings-note-card">
          <label class="modal-field">${label}
            <input type="number" min="0" data-setting-field="${key}" value="${sc[key]}" />
          </label>
          <p class="settings-field-help">${help}</p>
        </div>`;
      return [
        num("cardioPoints", "Points per cardio session", "Each logged cardio activity inside the challenge window."),
        num("habitDayPoints", "Points per perfect habit day", "A day where the member ticked every habit they set."),
        num("levelSize", "Points per level", "Levels are the brackets on the member's challenge card — the heading reads “Levels (every N pts)” using this number."),
        num("defaultWorkoutPoints", "Default points per workout", "Prefilled when you create a challenge. Each challenge keeps its own value once saved."),
        num("defaultThreshold", "Default threshold to win", "Prefilled when you create a challenge."),
      ].join("");
    },
    read: () => {
      const out = {};
      document.querySelectorAll("#settings-panel-body input[data-setting-field]").forEach((el) => {
        out[el.dataset.settingField] = Math.max(0, Number(el.value) || 0);
      });
      // A level of zero would divide by nothing on the member's challenge card.
      if (!out.levelSize) out.levelSize = 1;
      return { scoring: out };
    },
  },

  support: {
    eyebrow: "Member Experience",
    title: "Support & Contact",
    desc: "What a member sees under Profile → Help & Support. Leave the address blank to hide the Email Support button entirely.",
    render: () => {
      const sp = APP_SETTINGS.support;
      return `
        <div class="settings-note-card">
          <label class="modal-field">Support email address
            <input type="email" data-setting-field="email" value="${esc(sp.email || "")}" placeholder="you@example.com" />
          </label>
          <p class="settings-field-help">Sits behind the Email Support button.</p>
        </div>
        <h3 class="settings-subhead">Frequently asked questions</h3>
        <div id="settings-faq-rows">${sp.faqs.map(faqRowHtml).join("")}</div>
        <button class="btn-ghost-lg small" data-action="add-faq">+ Add a question</button>`;
    },
    read: () => {
      const faqs = [];
      document.querySelectorAll("#settings-faq-rows .settings-faq-row").forEach((row) => {
        const q = row.querySelector("[data-faq-q]").value.trim();
        const a = row.querySelector("[data-faq-a]").value.trim();
        // A question with no answer is worse than no question.
        if (q && a) faqs.push({ q, a });
      });
      return { support: { email: document.querySelector("[data-setting-field=email]").value.trim(), faqs } };
    },
  },

  copy: {
    eyebrow: "Member Experience",
    title: "Member-Facing Copy",
    desc: "Wording only — which tour slides a member sees still follows their program shape, so a rolling member gets Workouts and a structured member gets Calendar.",
    render: () => {
      const t = APP_SETTINGS.copy.tour;
      const pc = APP_SETTINGS.copy.programComplete;
      const slide = (key, label, note) => `
        <div class="settings-note-card">
          <div class="settings-note-head">
            <span class="settings-note-type">${label}</span>
            ${note ? `<span class="settings-note-flag">${note}</span>` : ""}
          </div>
          <label class="modal-field">Heading
            <input type="text" data-tour-title="${key}" value="${esc(t[key].title)}" />
          </label>
          <label class="modal-field">Body
            <textarea data-tour-body="${key}" rows="3">${esc(t[key].body)}</textarea>
          </label>
          ${key === "contact" ? `<label class="modal-field">Button label
            <input type="text" data-tour-action="contact" value="${esc(t.contact.action)}" />
          </label>` : ""}
        </div>`;
      return `
        <h3 class="settings-subhead">First-run app tour</h3>
        ${slide("home", "Home")}
        ${slide("workouts", "Workouts", "Rolling members only")}
        ${slide("calendar", "Calendar", "Structured members only")}
        ${slide("community", "Community")}
        ${slide("progress", "Progress")}
        ${slide("contact", "Closing slide")}
        <h3 class="settings-subhead">Progress page quote</h3>
        <div class="settings-note-card">
          <p class="settings-field-help">The card at the very bottom of a member's Progress tab. Leave it empty to hide the card altogether.</p>
          <label class="modal-field">Quote
            <textarea data-motivation rows="3">${esc(APP_SETTINGS.copy.motivation || "")}</textarea>
          </label>
        </div>
        <h3 class="settings-subhead">End-of-program card</h3>
        <div class="settings-note-card">
          <p class="settings-field-help">The three stats are computed from the member's own history and aren't editable. The fraction counts program workouts; the other two count everything they did in that stretch, cardio included. In the headline and subline you can use <code>{weeks}</code>, <code>{program}</code> and <code>{date}</code> — each is filled in from the member's record.</p>
          <label class="modal-field">Eyebrow
            <input type="text" data-pc-field="eyebrow" value="${esc(pc.eyebrow)}" />
          </label>
          <label class="modal-field">Headline
            <input type="text" data-pc-field="title" value="${esc(pc.title)}" />
          </label>
          <label class="modal-field">Headline on a one-week program
            <input type="text" data-pc-field="titleOne" value="${esc(pc.titleOne || "")}" />
          </label>
          <p class="settings-field-help">Only for programs that are a single week, where the headline above would read "Your 1 weeks are up". Leave it empty to use the ordinary headline.</p>
          <label class="modal-field">Subline
            <input type="text" data-pc-field="sub" value="${esc(pc.sub)}" />
          </label>
          <p class="settings-field-help" id="pc-preview"></p>
          <label class="modal-field">Button label
            <input type="text" data-pc-field="cta" value="${esc(pc.cta)}" />
          </label>
          <label class="modal-field">Note under the button
            <textarea data-pc-field="note" rows="2">${esc(pc.note)}</textarea>
          </label>
        </div>`;
    },
    read: () => {
      const tour = {};
      document.querySelectorAll("#settings-panel-body [data-tour-title]").forEach((el) => {
        const key = el.dataset.tourTitle;
        const body = document.querySelector(`[data-tour-body="${key}"]`).value.trim();
        tour[key] = { title: el.value.trim(), body };
      });
      const actionEl = document.querySelector("[data-tour-action=contact]");
      if (actionEl && tour.contact) tour.contact.action = actionEl.value.trim();
      const programComplete = {};
      document.querySelectorAll("#settings-panel-body [data-pc-field]").forEach((el) => {
        programComplete[el.dataset.pcField] = el.value.trim();
      });
      const motivationEl = document.querySelector("#settings-panel-body [data-motivation]");
      return {
        copy: {
          tour,
          programComplete,
          // Not trimmed away to undefined when empty: an empty string is a
          // real choice here, and it is what hides the card.
          motivation: motivationEl ? motivationEl.value.trim() : APP_SETTINGS.copy.motivation,
        },
      };
    },
    afterRender: () => {
      renderProgramCompletePreview();
      document.querySelectorAll("#settings-panel-body [data-pc-field]").forEach((el) => {
        el.addEventListener("input", renderProgramCompletePreview);
      });
    },
  },

  habitPresets: {
    eyebrow: "Member Experience",
    title: "Habit Library",
    desc: "The menu a member picks from when they add a habit. \"Other (custom)\" is always offered on top of this list, so a member is never boxed in by it.",
    render: () => `
      <div id="settings-preset-rows">${APP_SETTINGS.habitPresets.map(habitRowHtml).join("")}</div>
      <button class="btn-ghost-lg small" data-action="add-habit-preset">+ Add a habit</button>`,
    read: () => ({ habitPresets: readHabitRows("#settings-preset-rows") }),
  },

  cardioTypes: {
    eyebrow: "Member Experience",
    title: "Cardio Activities",
    desc: "What a member can log under \"+ Log Activity\". Anything not on this list can't be logged at all, so it earns no challenge points either. Each activity carries its own unit — \"Distance (mi)\" is wrong for a stair stepper and meaningless for a swim.",
    render: () => `
      <div id="settings-cardio-rows">${APP_SETTINGS.cardioTypes.map(cardioRowHtml).join("")}</div>
      <button class="btn-ghost-lg small" data-action="add-cardio-type">+ Add an activity</button>`,
    read: () => {
      const cardioTypes = [];
      document.querySelectorAll("#settings-cardio-rows .settings-cardio-row").forEach((row) => {
        const id = row.querySelector("[data-cardio-id]").value.trim();
        if (!id) return;
        cardioTypes.push({
          id,
          unitLabel: row.querySelector("[data-cardio-unit]").value.trim() || "Distance (mi)",
          step: row.querySelector("[data-cardio-step]").value.trim() || "1",
        });
      });
      return { cardioTypes };
    },
  },

  checkin: {
    eyebrow: "Member Experience",
    title: "Daily Check-In",
    desc: "The prompt a member sees once a day, and the two scales they answer. The scores feed the trend chart on Progress — so these two questions are what you can actually see about someone over time.",
    render: () => {
      const ci = APP_SETTINGS.checkin;
      return `
        <div class="settings-note-card">
          <label class="modal-field">Heading
            <input type="text" data-checkin-field="title" value="${esc(ci.title)}" />
          </label>
          <label class="modal-field">Subheading
            <input type="text" data-checkin-field="sub" value="${esc(ci.sub)}" />
          </label>
        </div>
        <h3 class="settings-subhead">The two scales</h3>
        <p class="settings-field-help">Both are 1–10. The end labels are what tell a member which direction is which.</p>
        ${ci.questions.map((q, i) => `
          <div class="settings-note-card">
            <div class="settings-note-head"><span class="settings-note-type">Scale ${i + 1}</span></div>
            <label class="modal-field">Label
              <input type="text" data-checkin-q="${esc(q.key)}" data-field="label" value="${esc(q.label)}" />
            </label>
            <label class="modal-field">Low end (1)
              <input type="text" data-checkin-q="${esc(q.key)}" data-field="low" value="${esc(q.low)}" />
            </label>
            <label class="modal-field">High end (10)
              <input type="text" data-checkin-q="${esc(q.key)}" data-field="high" value="${esc(q.high)}" />
            </label>
          </div>`).join("")}
        <h3 class="settings-subhead">The optional note</h3>
        <div class="settings-note-card">
          <label class="modal-field">Prompt
            <input type="text" data-checkin-field="notePrompt" value="${esc(ci.notePrompt)}" />
          </label>
          <label class="modal-field">Placeholder text
            <input type="text" data-checkin-field="notePlaceholder" value="${esc(ci.notePlaceholder)}" />
          </label>
        </div>
        <h3 class="settings-subhead">Sleep quality</h3>
        <p class="settings-field-help">Four choices rather than a scale. The wording is yours; the values stored underneath don't change, so renaming an option keeps every past answer intact.</p>
        <div class="settings-note-card">
          <label class="modal-field">Question
            <input type="text" data-quality-field="label" value="${esc(APP_SETTINGS.checkin.sleepQuality.label)}" />
          </label>
          ${APP_SETTINGS.checkin.sleepQuality.options.map((o, i) => `
            <label class="modal-field">Option ${i + 1}
              <input type="text" data-quality-option="${esc(o.value)}" value="${esc(o.label)}" />
            </label>`).join("")}
        </div>
        <p class="settings-field-help">A further scale beyond these three isn't a settings change — each one is a stored field on every check-in and a line on the Progress chart. Ask and it can be built properly.</p>`;
    },
    read: () => {
      const checkin = { questions: [] };
      document.querySelectorAll("#settings-panel-body [data-checkin-field]").forEach((el) => {
        checkin[el.dataset.checkinField] = el.value.trim();
      });
      // Rebuilt in the order the keys already exist in, never from the DOM
      // alone — the keys are stored data and must not be reordered or renamed.
      APP_SETTINGS.checkin.questions.forEach((q) => {
        const get = (field) => {
          const el = document.querySelector(`[data-checkin-q="${q.key}"][data-field="${field}"]`);
          return el ? el.value.trim() : q[field];
        };
        // Spread q first so anything the panel doesn't edit — unit, min — survives.
        checkin.questions.push({ ...q, label: get("label"), low: get("low"), high: get("high") });
      });
      const qLabel = document.querySelector("[data-quality-field=label]");
      checkin.sleepQuality = {
        label: qLabel ? qLabel.value.trim() : APP_SETTINGS.checkin.sleepQuality.label,
        // Same rule as the questions: the stored value is fixed, only its
        // label moves, so renaming "OK" to "Fine" doesn't orphan past answers.
        options: APP_SETTINGS.checkin.sleepQuality.options.map((o) => {
          const el = document.querySelector(`[data-quality-option="${o.value}"]`);
          return { value: o.value, label: el ? el.value.trim() || o.label : o.label };
        }),
      };
      return { checkin };
    },
  },

  notifications: {
    eyebrow: "Member Experience",
    title: "Notifications",
    desc: "What a member can switch on or off, and what's already on when they arrive. Nothing sends yet — that needs the native build — but these defaults are what an imported member's first week will feel like, so they're worth choosing before the import rather than after.",
    render: () => `
      <div id="settings-notif-rows">${APP_SETTINGS.notifications.map(notifRowHtml).join("")}</div>
      <button class="btn-ghost-lg small" data-action="add-notif-type">+ Add a notification type</button>`,
    read: () => {
      const notifications = [];
      document.querySelectorAll("#settings-notif-rows .settings-notif-row").forEach((row) => {
        const label = row.querySelector("[data-notif-label]").value.trim();
        if (!label) return;
        notifications.push({
          id: row.dataset.notifId || slugify("notif", label),
          label,
          defaultOn: row.querySelector("[data-notif-default]").checked,
        });
      });
      return { notifications };
    },
  },

  healthProfileOptions: {
    eyebrow: "Member Experience",
    title: "Health Profile Options",
    desc: "The three dropdowns on a member's Health Profile. Rewording a label is safe and shows up for everyone immediately. Removing an option does not change members who already picked it — their answer stays and still reads correctly.",
    render: () => {
      const o = APP_SETTINGS.healthProfileOptions;
      const group = (key, title, help) => `
        <h3 class="settings-subhead">${title}</h3>
        <p class="settings-field-help">${help}</p>
        <div class="settings-option-rows" data-hp-group="${key}">${o[key].map(hpOptionRowHtml).join("")}</div>
        <button class="btn-ghost-lg small" data-action="add-hp-option" data-hp-group="${key}">+ Add an option</button>`;
      return [
        group("sex", "Sex", "Shown in the order listed here."),
        group("activityLevel", "Activity Level", "Shown in the order listed here."),
        group("goal", "Primary Goal", "Shown in the order listed here."),
      ].join("");
    },
    read: () => ({ healthProfileOptions: readHealthProfileOptions() }),
  },

  habits: {
    eyebrow: "Member Experience",
    title: "Default Habits",
    desc: `What a member starts with on day one. They can swap these for their own afterwards — this only sets the starting set. Changing it doesn't touch members who already have habits. Members can hold ${MAX_DEFAULT_HABITS} habits at a time, so that's the most you can set here.`,
    render: () => `
      <div id="settings-habit-rows">${APP_SETTINGS.habits.map(habitRowHtml).join("")}</div>
      ${APP_SETTINGS.habits.length >= MAX_DEFAULT_HABITS
        ? `<p class="settings-field-help">That's the ${MAX_DEFAULT_HABITS}-habit limit — remove one to add another.</p>`
        : `<button class="btn-ghost-lg small" data-action="add-default-habit">+ Add a habit</button>`}`,
    read: () => {
      // Belt and braces: the member app's habit picker stops at
      // MAX_DEFAULT_HABITS, but seeding a new member from this list bypasses
      // that check — a longer default would hand them habits they could never
      // get back once removed.
      return { habits: readHabitRows("#settings-habit-rows").slice(0, MAX_DEFAULT_HABITS) };
    },
  },
};

// Which row a Remove button sits in. Read from the DOM rather than baked into
// the button, so it stays right after rows are added or removed.
function rowIndex(el, selector) {
  return [...document.querySelectorAll(selector)].indexOf(el.closest(selector.split(" ").pop()));
}

function slugify(prefix, label) {
  return prefix + "-" + label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function slugifyHabit(label) {
  return slugify("habit", label);
}

// Habit rows are the same shape in both the Default Habits and Habit Library
// panels, so they share a reader.
function readHabitRows(scope) {
  const habits = [];
  document.querySelectorAll(`${scope} .settings-habit-row`).forEach((row) => {
    const label = row.querySelector("[data-habit-label]").value.trim();
    if (!label) return;
    const auto = row.querySelector("[data-habit-auto]").value;
    const target = Number(row.querySelector("[data-habit-target]").value) || 0;
    const habit = { id: row.dataset.habitId || slugifyHabit(label), label };
    // Only an auto habit needs a target — a hand-ticked one has nothing to
    // compare against.
    if (auto) { habit.auto = auto; habit.target = target; }
    habits.push(habit);
  });
  return habits;
}

function cardioRowHtml(t) {
  return `
    <div class="settings-note-card settings-cardio-row">
      <div class="settings-note-head">
        <span class="settings-note-type">Activity</span>
        <button class="btn-ghost-lg small btn-danger" data-action="remove-cardio-type">Remove</button>
      </div>
      <label class="modal-field">Name members see
        <input type="text" data-cardio-id value="${esc(t.id || "")}" placeholder="e.g. Row" />
      </label>
      <label class="modal-field">What's measured
        <input type="text" data-cardio-unit value="${esc(t.unitLabel || "")}" placeholder="e.g. Distance (m)" />
      </label>
      <label class="modal-field">Input step
        <input type="text" data-cardio-step value="${esc(t.step || "1")}" />
      </label>
      <p class="settings-field-help">Step is how much one tap of the up/down arrow changes the number — 0.1 for miles, 1 for whole units.</p>
    </div>`;
}


function notifRowHtml(n) {
  return `
    <div class="settings-note-card settings-notif-row" data-notif-id="${esc(n.id || "")}">
      <div class="settings-note-head">
        <span class="settings-note-type">Notification</span>
        <button class="btn-ghost-lg small btn-danger" data-action="remove-notif-type">Remove</button>
      </div>
      <label class="modal-field">Label members see
        <input type="text" data-notif-label value="${esc(n.label || "")}" />
      </label>
      <label class="settings-checkbox">
        <input type="checkbox" data-notif-default ${n.defaultOn !== false ? "checked" : ""} />
        <span>On by default for new members</span>
      </label>
    </div>`;
}

function faqRowHtml(f) {
  return `
    <div class="settings-note-card settings-faq-row">
      <div class="settings-note-head">
        <span class="settings-note-type">Question</span>
        <button class="btn-ghost-lg small btn-danger" data-action="remove-faq">Remove</button>
      </div>
      <label class="modal-field">Question
        <input type="text" data-faq-q value="${esc(f.q || "")}" />
      </label>
      <label class="modal-field">Answer
        <textarea data-faq-a rows="3">${esc(f.a || "")}</textarea>
      </label>
    </div>`;
}

const HABIT_AUTO_SOURCES = [
  { value: "", label: "Member ticks it themselves" },
  { value: "steps", label: "Steps (from wearable)" },
  { value: "activeMinutes", label: "Active minutes (from wearable)" },
  { value: "calories", label: "Calories (from wearable)" },
];

// An option's id is what sits on every member profile that picked it, so it is
// shown read-only and derived from the label only when the row is brand new.
// Letting the id follow a reworded label would orphan every answer already
// stored under the old one.
function hpOptionRowHtml(o) {
  return `
    <div class="settings-note-card settings-option-row" data-option-id="${esc(o.id || "")}">
      <div class="settings-note-head">
        <span class="settings-note-type">${o.id ? esc(o.id) : "New option"}</span>
        <button class="btn-ghost-lg small btn-danger" data-action="remove-hp-option">Remove</button>
      </div>
      <label class="modal-field">Label members see
        <input type="text" data-option-label value="${esc(o.label || "")}" />
      </label>
    </div>`;
}

function readHealthProfileOptions() {
  const out = {};
  document.querySelectorAll("#settings-panel-body [data-hp-group]").forEach((wrap) => {
    if (!wrap.classList.contains("settings-option-rows")) return;
    const rows = [];
    wrap.querySelectorAll(".settings-option-row").forEach((row) => {
      const label = row.querySelector("[data-option-label]").value.trim();
      if (!label) return;                       // a blank label is a deleted row
      rows.push({ id: row.dataset.optionId || slugify("opt", label), label });
    });
    out[wrap.dataset.hpGroup] = rows;
  });
  // A group emptied completely would leave the member a dropdown with nothing
  // in it and a required field they cannot fill, so the defaults stand back up.
  ["sex", "activityLevel", "goal"].forEach((k) => {
    if (!out[k] || !out[k].length) out[k] = APP_SETTINGS_DEFAULTS.healthProfileOptions[k];
  });
  return out;
}

function habitRowHtml(h) {
  return `
    <div class="settings-note-card settings-habit-row" data-habit-id="${esc(h.id || "")}">
      <div class="settings-note-head">
        <span class="settings-note-type">Habit</span>
        <button class="btn-ghost-lg small btn-danger" data-action="remove-default-habit">Remove</button>
      </div>
      <label class="modal-field">Label members see
        <input type="text" data-habit-label value="${esc(h.label || "")}" />
      </label>
      <label class="modal-field">Tracked by
        <select data-habit-auto>
          ${HABIT_AUTO_SOURCES.map((s) => `<option value="${s.value}" ${s.value === (h.auto || "") ? "selected" : ""}>${s.label}</option>`).join("")}
        </select>
      </label>
      <label class="modal-field">Daily target
        <input type="number" min="0" data-habit-target value="${h.target || 0}" />
      </label>
      <p class="settings-field-help">Target only applies to a habit tracked from a wearable.</p>
    </div>`;
}

function openAppSettingPanel(key) {
  const panel = APP_SETTING_PANELS[key];
  if (!panel) return;
  openSettingPanel = key;
  document.getElementById("settings-index-view").style.display = "none";
  document.getElementById("settings-before-you-start-view").style.display = "none";
  document.getElementById("settings-panel-view").style.display = "";
  document.getElementById("settings-panel-eyebrow").textContent = panel.eyebrow;
  document.getElementById("settings-panel-title").textContent = panel.title;
  document.getElementById("settings-panel-desc").textContent = panel.desc;
  document.getElementById("settings-panel-saved").style.display = "none";
  renderAppSettingPanel();
}

function renderAppSettingPanel() {
  const panel = APP_SETTING_PANELS[openSettingPanel];
  if (!panel) return;
  document.getElementById("settings-panel-body").innerHTML = panel.render();
  if (panel.afterRender) panel.afterRender();
}

// Same substitution the member app does, so what's previewed here is what
// gets rendered there. Kept in both because the two apps share shapes by hand.
function fillCopyTemplate(template, vars) {
  return String(template || "").replace(/\{(\w+)\}/g, (whole, key) => (key in vars ? vars[key] : whole));
}

// Live preview under the headline fields — placeholders are easy to typo, and
// a card that reads "Your {weks} weeks are up" is the kind of thing you only
// notice once a member has seen it.
const PC_PREVIEW_VARS = { weeks: 8, program: "Fit & Functional", date: "Aug 23, 2026" };

function renderProgramCompletePreview() {
  const host = document.getElementById("pc-preview");
  if (!host) return;
  const get = (k) => (document.querySelector(`[data-pc-field="${k}"]`) || {}).value || "";
  const unknown = [];
  [get("title"), get("sub")].forEach((t) => {
    String(t).replace(/\{(\w+)\}/g, (whole, key) => {
      if (!(key in PC_PREVIEW_VARS) && !unknown.includes(whole)) unknown.push(whole);
      return whole;
    });
  });
  // Both readings, because the second headline exists precisely for the case
  // the first one gets wrong, and a coach editing one should see the other.
  const oneWeek = (get("titleOne") || "").trim();
  const oneVars = Object.assign({}, PC_PREVIEW_VARS, { weeks: 1 });
  host.innerHTML = `A member on an 8-week Fit &amp; Functional would read:<br />
    <strong>${esc(fillCopyTemplate(get("title"), PC_PREVIEW_VARS))}</strong><br />
    ${esc(fillCopyTemplate(get("sub"), PC_PREVIEW_VARS))}
    <br /><br />On a one-week program:<br />
    <strong>${esc(fillCopyTemplate(oneWeek || get("title"), oneVars))}</strong>
    ${unknown.length ? `<br /><span style="color:var(--danger);font-weight:700;">${unknown.join(", ")} ${unknown.length === 1 ? "isn't a placeholder" : "aren't placeholders"} — it will print as written. Use {weeks}, {program} or {date}.</span>` : ""}`;
}

// Saved as a diff, not a snapshot: anything still matching the default is left
// out, so it keeps tracking the default if that changes in a later version.
// Recursive, so editing one tour slide's heading doesn't freeze the wording of
// the other five. Arrays are all-or-nothing — a list of FAQs only means
// anything whole.
function diffFromDefaults(value, base) {
  if (Array.isArray(value)) return JSON.stringify(value) === JSON.stringify(base) ? undefined : value;
  if (!value || typeof value !== "object" || !base || typeof base !== "object") {
    return JSON.stringify(value) === JSON.stringify(base) ? undefined : value;
  }
  const out = {};
  Object.keys(value).forEach((k) => {
    const d = diffFromDefaults(value[k], base[k]);
    if (d !== undefined) out[k] = d;
  });
  return Object.keys(out).length ? out : undefined;
}

function storeAppSettings() {
  localStorage.setItem(LIVE_APP_SETTINGS_KEY, JSON.stringify(diffFromDefaults(APP_SETTINGS, APP_SETTINGS_DEFAULTS) || {}));
  // AND to the server (2026-10-17). localStorage alone meant a coach's edits
  // never left their own browser, while the panel said "members will see this
  // the next time their app loads" — true only if the member was Chris, on
  // Chris's laptop. Same shape as the messages that sat in localStorage until
  // 16-messages.sql.
  //
  // Not awaited: Settings is a form, and a save that blocks on the network is
  // a save that feels broken on hotel wifi. The local copy is already written
  // above, so a failed push costs reach, not the edit.
  if (typeof saveAppSettingsToServer === "function") {
    saveAppSettingsToServer(APP_SETTINGS, APP_SETTINGS_DEFAULTS).then((res) => {
      const note = document.getElementById("settings-panel-saved");
      if (!note || res.ok) return;
      // Say which half failed. "Saved" over a push that did not land is how
      // someone finds out a week later that nobody saw their change.
      note.textContent = "Saved on this computer, but not sent to members — check your connection and save again.";
      note.style.display = "block";
    });
  }
}

function saveAppSettingPanel() {
  const panel = APP_SETTING_PANELS[openSettingPanel];
  if (!panel) return;
  const patch = panel.read();
  Object.keys(patch).forEach((section) => {
    if (Array.isArray(patch[section])) APP_SETTINGS[section] = patch[section];
    else Object.keys(patch[section]).forEach((k) => {
      const v = patch[section][k];
      if (v && typeof v === "object" && !Array.isArray(v) && APP_SETTINGS[section][k]) Object.assign(APP_SETTINGS[section][k], v);
      else APP_SETTINGS[section][k] = v;
    });
  });
  storeAppSettings();
  renderAppSettingPanel();
  const note = document.getElementById("settings-panel-saved");
  note.textContent = "✓ Saved — members will see this the next time their app loads.";
  note.style.display = "block";
}

function resetAppSettingPanel() {
  const panel = APP_SETTING_PANELS[openSettingPanel];
  if (!panel) return;
  if (!confirm(`Restore the built-in ${panel.title.toLowerCase()} and lose your edits to this panel?`)) return;
  const section = Object.keys(panel.read())[0];
  APP_SETTINGS[section] = JSON.parse(JSON.stringify(APP_SETTINGS_DEFAULTS[section]));
  storeAppSettings();
  renderAppSettingPanel();
  const note = document.getElementById("settings-panel-saved");
  note.textContent = "✓ Restored to the built-in wording.";
  note.style.display = "block";
}

function openBlockNotesSettings() {
  document.getElementById("settings-index-view").style.display = "none";
  document.getElementById("settings-before-you-start-view").style.display = "";
  document.getElementById("settings-notes-saved").style.display = "none";
  renderBlockNotesSettings();
}

function renderBlockNotesSettings() {
  document.getElementById("settings-notes-list").innerHTML = SETTINGS_BLOCK_TYPE_ORDER.map((type) => {
    const isDefault = BLOCK_FORMAT_NOTES[type] === BLOCK_FORMAT_NOTES_DEFAULTS[type];
    return `
      <div class="settings-note-card">
        <div class="settings-note-head">
          <span class="settings-note-type">${blockTypeLabel(type)}</span>
          ${isDefault
            ? `<span class="settings-note-flag">Default wording</span>`
            : `<button class="btn-ghost-lg small" data-action="reset-block-note" data-note-type="${type}">Restore default</button>`}
        </div>
        <textarea data-note-type="${type}" rows="5">${BLOCK_FORMAT_NOTES[type] || ""}</textarea>
      </div>
    `;
  }).join("");
}

function saveBlockNotesSettings() {
  const overrides = {};
  let blanks = 0;
  document.querySelectorAll("#settings-notes-list textarea[data-note-type]").forEach((ta) => {
    const type = ta.dataset.noteType;
    const text = ta.value.trim();
    // A blank note would mean members get no explainer for that format at
    // all — the very thing these are meant to guarantee. Fall back to the
    // built-in wording instead of saving nothing, and say so.
    if (!text) {
      blanks++;
      BLOCK_FORMAT_NOTES[type] = BLOCK_FORMAT_NOTES_DEFAULTS[type];
      return;
    }
    BLOCK_FORMAT_NOTES[type] = text;
    if (text !== BLOCK_FORMAT_NOTES_DEFAULTS[type]) overrides[type] = text;
  });

  localStorage.setItem(LIVE_BLOCK_NOTES_KEY, JSON.stringify(overrides));
  renderBlockNotesSettings();

  const note = document.getElementById("settings-notes-saved");
  note.textContent = blanks
    ? `✓ Saved — ${blanks} left blank, so ${blanks === 1 ? "it was" : "they were"} restored to the default wording rather than showing members nothing.`
    : "✓ Saved — members will see the updated wording.";
  note.style.display = "block";
}

function resetBlockNote(type) {
  BLOCK_FORMAT_NOTES[type] = BLOCK_FORMAT_NOTES_DEFAULTS[type];
  const stored = JSON.parse(localStorage.getItem(LIVE_BLOCK_NOTES_KEY) || "{}");
  delete stored[type];
  localStorage.setItem(LIVE_BLOCK_NOTES_KEY, JSON.stringify(stored));
  renderBlockNotesSettings();
}

// ---------------- Members ----------------

let memberStatusFilter = "all";
let editingMemberId = null;
let selectedMemberIds = new Set();

const MEMBER_ACCESS_LABELS = { home: "Home", gym: "Gym", both: "Combo" };

// "3 days ago" beats a date here: the question this column answers is whether
// someone has gone quiet, and that is a duration, not a day.
function lastActiveLabel(iso) {
  // "Never" is a claim about the whole table, and the scan behind this column
  // is capped (T-117). If it came back full, all we actually know about a
  // member with no row in it is that they have nothing since the oldest day we
  // reached — so say that, rather than the strongest statement available.
  // A coach reads "Never" as "this person has not started"; being wrong about
  // that is the reason the cap mattered in the first place.
  // A failed query is not an empty table either. Before this, a completions
  // request that errored gave EVERY member "Never" - a confident claim
  // produced by not knowing anything at all (tester, run 22).
  if (!iso && ACTIVITY_SCAN_FAILED) {
    return `<span class="last-active stale" title="The activity lookup failed, so this is unknown rather than none. Reload the roster.">Unknown</span>`;
  }
  if (!iso && ACTIVITY_SCAN_FLOOR) {
    const since = new Date(ACTIVITY_SCAN_FLOOR + "T00:00:00")
      .toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return `<span class="last-active stale" title="More completions than this view reads at once; nothing for this member in the window it scanned.">Nothing since ${esc(since)}</span>`;
  }
  if (!iso) return `<span class="last-active none">Never</span>`;
  const days = Math.floor((Date.now() - new Date(iso + "T00:00:00").getTime()) / 86400000);
  if (days <= 0) return `<span class="last-active">Today</span>`;
  if (days === 1) return `<span class="last-active">Yesterday</span>`;
  if (days < 14) return `<span class="last-active${days >= 7 ? " stale" : ""}">${days} days ago</span>`;
  return `<span class="last-active stale">${new Date(iso + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>`;
}

// Deliberately louder than lastActiveLabel's "Never". A member who has never
// signed in is not a quiet member — they are a member who is stuck, and during
// a trial that is the single thing worth seeing from across the room.
function lastSeenLabel(iso, agent) {
  if (!iso) return `<span class="last-active none">Never signed in</span>`;
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  const title = agent ? ` title="${esc(agent)}"` : "";
  let text;
  if (mins < 60) text = mins <= 1 ? "Just now" : mins + " min ago";
  else if (mins < 60 * 24) text = Math.floor(mins / 60) + "h ago";
  else {
    const days = Math.floor(mins / (60 * 24));
    text = days === 1 ? "Yesterday" : days + " days ago";
  }
  const stale = mins >= 60 * 24 * 3 ? " stale" : "";
  return `<span class="last-active${stale}"${title}>${text}</span>`;
}

// ---------------------------------------------------------------------------
// Push
//
// Best-effort by design: a notification that fails must never cost the thing
// it was announcing. Callers fire this without awaiting, and nothing here
// throws - a message that reached the member's inbox has been delivered
// whether or not their phone buzzed about it.
const PUSH_FN_URL =
  "https://nuszxjopsxwpywojbrdw.supabase.co/functions/v1/send-push";

async function pushToMember(memberId, title, body, path, tag) {
  try {
    if (!memberId || !title) return;
    const { data: sess } = await SB.auth.getSession();
    const token = sess && sess.session ? sess.session.access_token : null;
    if (!token) return;
    const res = await fetch(PUSH_FN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ memberId, title, body, path: path || "/", tag }),
    });
    if (!res.ok) console.warn("[push] send-push returned", res.status);
  } catch (e) {
    console.warn("[push] send failed:", e && e.message);
  }
}

// ---------------------------------------------------------------------------
// Inviting a member
//
// The admin page cannot create an auth user: the key it holds is not allowed
// to, and the repo is public so it never can be. The invite-member Edge
// Function can, and checks is_staff() on the CALLER before it does anything -
// so this call carries the signed-in staff member's own access token, not an
// anonymous request. See supabase/functions/invite-member/index.ts.
const INVITE_FN_URL =
  "https://nuszxjopsxwpywojbrdw.supabase.co/functions/v1/invite-member";

async function inviteMemberByEmail(email, firstName, lastName, programId) {
  const { data: s } = await SB.auth.getSession();
  const token = s && s.session ? s.session.access_token : null;
  if (!token) return { ok: false, error: "You are signed out. Sign in again." };

  let res;
  try {
    res = await fetch(INVITE_FN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({
        email: email,
        first_name: firstName || "",
        last_name: lastName || "",
        program_id: programId || "",
      }),
    });
  } catch (e) {
    // A network failure must not read as "invited" - this is the one outcome
    // where we genuinely do not know whether the mail went out.
    return { ok: false, error: "Could not reach the server. Check the connection and try again." };
  }

  let payload = {};
  try { payload = await res.json(); } catch (e) { /* non-JSON body handled below */ }
  if (res.ok) return { ok: true, userId: payload.userId || null };
  return { ok: false, error: payload.error || ("Invite failed (" + res.status + ")."), code: payload.code };
}

// ---------------------------------------------------------------------------
// The invite modal
//
// This replaced a window.prompt that asked for an email and nothing else. The
// prompt worked, but every member it invited arrived with NO PROGRAMME, because
// handle_new_user only ever set a name. A member with no programme opens the
// app to nothing: the home feed returns an empty list and the cached-profile
// path will not even open on such a copy (tester T-37). So the first thing a
// real invited member would have met is a dead end, and the only reason nobody
// hit it is that the invite gate was returning 401 for everyone until it was
// fixed on 23 December.
//
// The programme is therefore required here, and travels with the invite as user
// metadata so the member row is created already on it. See
// supabase/39-invited-members-land-on-a-programme.sql.

// SERVER programmes only, deliberately. invite-member validates program_id
// against the programs table with the service key, so an admin-only programme
// would be refused - offering it here would be offering a choice that cannot
// work.
function populateInviteModalPrograms() {
  const sel = document.getElementById("invite-modal-program");
  const known = SERVER_PROGRAMS.map((p) =>
    `<option value="${esc(p.id)}">${esc(p.name)}</option>`);
  sel.innerHTML = `<option value="">\u2014 let them choose \u2014</option>` + known.join("");
  sel.value = "";
}

// Set by openInviteModal and cleared on close. A trial request needs the same
// form - it was inviting with an email and nothing else, which stranded every
// stranger who asked for a free week on the same dead end - but it also has to
// mark the request handled afterwards, which a plain invite does not.
var INVITE_ON_SUCCESS = null;
var INVITE_ON_EXISTS = null;

function openInviteModal(prefillEmail, onSuccess, onExists) {
  if (!SERVER_PROGRAMS.length) {
    alert("No programs have been loaded from the server yet, and a member needs one.\n\n"
          + "Open the Programs section first, then try again.");
    return;
  }
  document.getElementById("invite-modal-email").value = prefillEmail || "";
  document.getElementById("invite-modal-first-name").value = "";
  document.getElementById("invite-modal-last-name").value = "";
  populateInviteModalPrograms();
  INVITE_ON_SUCCESS = onSuccess || null;
  INVITE_ON_EXISTS = onExists || null;
  document.getElementById("invite-modal-overlay").classList.add("visible");
  // With the address already filled in, the programme is the thing left to do.
  document.getElementById(prefillEmail ? "invite-modal-program" : "invite-modal-email").focus();
}

function closeInviteModal() {
  document.getElementById("invite-modal-overlay").classList.remove("visible");
  // Cleared, or the next plain invite marks whichever trial request was open
  // last time as handled.
  INVITE_ON_SUCCESS = null;
  INVITE_ON_EXISTS = null;
}

async function sendInvite() {
  const email = document.getElementById("invite-modal-email").value.trim();
  const firstName = document.getElementById("invite-modal-first-name").value.trim();
  const lastName = document.getElementById("invite-modal-last-name").value.trim();
  const programId = document.getElementById("invite-modal-program").value;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("That does not look like an email address.");
    return;
  }
  // NO LONGER REQUIRED (Chris, 2026-12-28). Blank means the member chooses for
  // themselves on first open, which is the normal case now - picking the
  // training you want is a better start than being dropped onto a guess.
  // Choosing here is for when staff already know: a marketing push for one
  // programme, or a client Kelly has placed in conversation.
  //
  // The server still refuses a blank invite when nothing is actually offered at
  // signup, because THAT would strand someone exactly as before. Checked there
  // rather than here: this page cannot know what the chooser will find.

  // Disabled while it runs. Sending the same invite twice is not harmful - the
  // second comes back already_exists - but it reads as a bug.
  const btn = document.getElementById("invite-modal-send-btn");
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Sending\u2026";

  // finally, not a plain pair of lines: if anything below the await throws, the
  // button would otherwise stay stuck on "Sending..." with no way back except a
  // reload, and the invite may well have been sent.
  let result;
  try {
    result = await inviteMemberByEmail(email, firstName, lastName, programId);
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }

  if (result.ok) {
    // Read before closing: closeInviteModal clears them.
    const after = INVITE_ON_SUCCESS;
    closeInviteModal();
    const programName = (SERVER_PROGRAMS.find((p) => p.id === programId) || {}).name || programId;
    alert("Invite sent to " + email + ".\n\nThey are on " + programName
          + " and will appear in this list as soon as they set a password.");
    loadRealMembers();
    if (after) after();
    return;
  }
  if (result.code === "already_exists") {
    const exists = INVITE_ON_EXISTS;
    closeInviteModal();
    if (exists) { exists(); return; }
    alert(email + " already has an account.");
    return;
  }
  alert("Could not invite " + email + ":\n\n" + result.error);
}

// Trial requests (from join.html)
//
// Anyone holding an invite link can ask for a free week. Those land in
// trial_requests, which anon may INSERT into and may NOT read back - the table
// is a list of email addresses and a readable one is a leak. Staff read it in
// the Requests section.
//
// One query per filter rather than one query for everything. Fetching all
// statuses together and filtering client-side would put pending rows in the
// same capped page as handled ones, so a few hundred dismissed requests could
// push a brand new request off the end - the T-117 failure again, where
// PostgREST truncates with no error and the list quietly stops being true.
// Asking for one status at a time means handled rows can never crowd out
// someone who is waiting.
const TRIAL_REQUEST_SCAN_ROWS = 200;
const SUPABASE_USERS_URL =
  "https://supabase.com/dashboard/project/nuszxjopsxwpywojbrdw/auth/users";
const TRIAL_EMPTY_COPY = {
  pending: "Nobody is waiting. New requests from the invite link show up here.",
  invited: "Nothing marked invited yet.",
  declined: "Nothing dismissed yet.",
};
let TRIAL_REQUESTS = [];
let TRIAL_REQUESTS_TRUNCATED = false;
let TRIAL_PENDING_COUNT = 0;
let TRIAL_FILTER = "pending";

async function loadTrialRequests() {
  if (!adminMessagingLive()) return;
  const [rows, waiting] = await Promise.all([
    SB.from("trial_requests")
      .select("id,email,first_name,referral_code,requested_at,status,handled_at")
      .eq("status", TRIAL_FILTER)
      .order("requested_at", { ascending: false })
      .limit(TRIAL_REQUEST_SCAN_ROWS),
    // head:true asks for the count without the rows, so the sidebar badge stays
    // right while looking at Invited or Dismissed.
    SB.from("trial_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
  ]);
  if (rows.error) { console.warn("[admin] trial requests:", rows.error.message); return; }
  TRIAL_REQUESTS = rows.data || [];
  TRIAL_REQUESTS_TRUNCATED = TRIAL_REQUESTS.length >= TRIAL_REQUEST_SCAN_ROWS;
  if (!waiting.error) TRIAL_PENDING_COUNT = waiting.count || 0;
  renderTrialRequests();
  updateTrialRequestBadge();
}

function updateTrialRequestBadge() {
  const badge = document.getElementById("side-requests-badge");
  if (!badge) return;
  badge.textContent = TRIAL_PENDING_COUNT;
  badge.style.display = TRIAL_PENDING_COUNT > 0 ? "inline-flex" : "none";
}

function trialRequestAge(iso) {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return days + " days ago";
}

function renderTrialRequests() {
  const list = document.getElementById("trial-requests-list");
  const note = document.getElementById("trial-requests-note");
  if (!list || !note) return;

  // A section cannot hide itself the way the old panel did, so an empty list
  // has to say something rather than leave a blank page.
  if (!TRIAL_REQUESTS.length) {
    note.textContent = TRIAL_EMPTY_COPY[TRIAL_FILTER] || "Nothing here.";
    list.innerHTML = "";
    return;
  }

  note.textContent = TRIAL_REQUESTS_TRUNCATED
    ? "Showing the newest " + TRIAL_REQUEST_SCAN_ROWS + " - there are older ones not listed here."
    : TRIAL_REQUESTS.length + (TRIAL_REQUESTS.length === 1 ? " request" : " requests");

  const pending = TRIAL_FILTER === "pending";
  list.innerHTML = TRIAL_REQUESTS.map((r) => {
    const who = r.first_name ? esc(r.first_name) : "(no name given)";
    const ref = r.referral_code ? " &middot; via " + esc(r.referral_code) : "";
    const when = pending
      ? esc(trialRequestAge(r.requested_at)) + ref
      : "asked " + esc(trialRequestAge(r.requested_at)) + ref;
    // Handled rows keep Copy email: the commonest reason to open Invited is to
    // find the address again for someone whose account did not get made.
    // "Invite" now sends the invite for real, so the old two-stage dance (copy
    // the address, go to the dashboard, come back and mark it) is gone. Mark
    // invited stays available for a request handled some other way.
    const actions = pending
      ? '<button class="btn-ghost-lg small" data-action="trial-invite" data-id="' + esc(r.id) + '">Invite</button>' +
        '<button class="btn-ghost-lg small" data-action="trial-copy" data-id="' + esc(r.id) + '">Copy email</button>' +
        '<button class="btn-ghost-lg small" data-action="trial-invited" data-id="' + esc(r.id) + '">Mark invited</button>' +
        '<button class="btn-ghost-lg small" data-action="trial-dismiss" data-id="' + esc(r.id) + '">Dismiss</button>'
      : '<button class="btn-ghost-lg small" data-action="trial-copy" data-id="' + esc(r.id) + '">Copy email</button>' +
        '<button class="btn-ghost-lg small" data-action="trial-reopen" data-id="' + esc(r.id) + '">Move back to waiting</button>';
    return '<div class="trial-request-row">' +
      '<div class="trial-request-who"><strong>' + who + '</strong>' +
        '<span>' + esc(r.email) + '</span></div>' +
      '<div class="trial-request-meta">' + when + '</div>' +
      '<div class="trial-request-actions">' + actions + '</div>' +
      '<span class="trial-request-flash" data-flash="' + esc(r.id) + '"></span>' +
    '</div>';
  }).join("");
}

function setTrialFilter(status) {
  if (!TRIAL_EMPTY_COPY[status]) return;
  TRIAL_FILTER = status;
  document.querySelectorAll('[data-action="trial-filter"]').forEach((b) => {
    b.classList.toggle("active", b.dataset.status === status);
  });
  loadTrialRequests();
}

function flashTrialRequest(id, msg) {
  const el = document.querySelector('[data-flash="' + id + '"]');
  if (!el) return;
  el.textContent = msg;
  setTimeout(() => { if (el) el.textContent = ""; }, 4000);
}

// Copies the address and opens the Supabase users page. It deliberately does
// NOT mark the request invited: "Mark invited" is a separate button because a
// roster that says invited for a request nobody finished is worse than one
// that says nothing.
async function copyTrialRequestEmail(id) {
  const req = TRIAL_REQUESTS.find((r) => r.id === id);
  if (!req) return;
  try {
    await navigator.clipboard.writeText(req.email);
    flashTrialRequest(id, "Copied");
  } catch (e) {
    // A blocked clipboard must not cost the address. Show it so it can be
    // copied by hand rather than failing silently.
    window.prompt("Copy this address:", req.email);
  }
  window.open(SUPABASE_USERS_URL, "_blank", "noopener");
}

// Sends the invite, then marks the request. If the invite goes out and the
// status write fails, the row stays pending - which is the safe way round: a
// second Invite on an address that now has an account comes back as
// "already has an account" rather than mailing them twice.
async function inviteFromTrialRequest(id) {
  const req = TRIAL_REQUESTS.find((r) => r.id === id);
  if (!req) return;
  // Through the same form as any other invite, because this path needs a
  // programme just as much. It used to send the address alone, which meant
  // every stranger approved from join.html arrived with no programme and opened
  // the app to nothing. The form is its own confirmation, so the old confirm()
  // would now be two in a row.
  openInviteModal(
    req.email,
    function () { setTrialRequestStatus(id, "invited"); },
    function () {
      if (confirm(req.email + " already has an account.\n\nMark this request invited?")) {
        setTrialRequestStatus(id, "invited");
      }
    });
}

async function setTrialRequestStatus(id, status) {
  const req = TRIAL_REQUESTS.find((r) => r.id === id);
  if (!req) return;
  if (status === "declined" &&
      !confirm("Dismiss the request from " + req.email + "?\n\nIt moves to Dismissed and can be moved back.")) return;

  const handled = status === "pending" ? null : new Date().toISOString();
  const { data: u } = await SB.auth.getUser();
  const { error } = await SB.from("trial_requests")
    .update({
      status: status,
      handled_at: handled,
      handled_by: handled && u && u.user ? u.user.id : null,
    })
    .eq("id", id);
  if (error) {
    console.warn("[admin] trial request update:", error.message);
    alert("Could not update that request: " + error.message);
    return;
  }
  // Re-read rather than splicing the row out locally: the list must reflect
  // what the database actually holds, not what we hoped the write did.
  await loadTrialRequests();
}

function renderMemberTable() {
  const programFilter = document.getElementById("member-program-filter").value;
  const filtered = MEMBERS.filter((m) => {
    // Status is still a real field on member_private and still set in the
    // modal — it is just no longer a column, so the filter reads the record
    // rather than the row.
    if (memberStatusFilter !== "all" && (m.status || "active") !== memberStatusFilter) return false;
    if (programFilter !== "all" && m.program !== programFilter) return false;
    return true;
  });

  document.getElementById("member-table-body").innerHTML = filtered.map((m) => {
    const program = programById(m.program);
    const gaps = liveMemberGaps({ program_id: m.program, start_date: m.startDate });
    return `
      <tr data-action="edit-member" data-member-id="${esc(m.id)}" style="cursor:pointer;">
        <td><input type="checkbox" class="select-item-checkbox" data-action="select-member" data-member-id="${esc(m.id)}" ${selectedMemberIds.has(m.id) ? "checked" : ""} /></td>
        <!-- Status stopped being a column when Setup replaced it, which left a
             paused member looking identical to an active one in the All view.
             A quiet tag rather than a column: it is the exception, not a thing
             to scan down. -->
        <td><strong>${esc(m.name)}</strong>${isActiveMember(m) ? "" : ` <span class="paused-tag">Paused</span>`}</td>
        <td>
          ${program ? esc(program.name) : "—"}
          ${m.access && programHasVariants(m.program) ? ` <span class="variant-pill variant-${m.access === "both" ? "combo" : m.access}">${MEMBER_ACCESS_LABELS[m.access] || m.access}</span>` : ""}
        </td>
        <td>${gaps.length
          ? `<span class="setup-pill needs">Needs ${esc(gaps.join(" and "))}</span>`
          : `<span class="setup-pill ready">Ready</span>`}</td>
        <td>${lastSeenLabel(m.lastSeen, m.lastSeenAgent)}</td>
        <td>${lastActiveLabel(m.lastActive)}</td>
      </tr>
    `;
  }).join("") || `<tr><td colspan="6" style="text-align:center;color:var(--deepblue);padding:24px;">No members yet. Invite someone from the Supabase dashboard and they appear here.</td></tr>`;

  document.getElementById("member-select-all").checked = filtered.length > 0 && filtered.every((m) => selectedMemberIds.has(m.id));
  renderMemberBulkBar();
}

// ---------------- Bulk: message each selected member (2026-10-13) ----------
// One row per member, into their own dm-<id> thread. Not a group thread and
// not one row fanned out: a member replying replies to a conversation that is
// theirs, which is what makes a direct question worth asking.
function openBulkMessage() {
  const ids = [...selectedMemberIds];
  if (!ids.length) return;
  if (!adminMessagingLive()) {
    alert("Sign in to send messages — this writes to the messages table.");
    return;
  }
  const names = ids.map((id) => (memberById(id) || {}).name).filter(Boolean);
  document.getElementById("bulk-message-who").textContent =
    names.length === 1
      ? `To ${names[0]} — in their own thread.`
      : `To ${names.length} members, each in their own thread: ${names.join(", ")}.`;
  document.getElementById("bulk-message-text").value = "";
  document.getElementById("bulk-message-result").textContent = "";
  document.getElementById("bulk-message-send-btn").disabled = false;
  document.getElementById("bulk-message-overlay").classList.add("visible");
}

function closeBulkMessage() {
  document.getElementById("bulk-message-overlay").classList.remove("visible");
}

async function sendBulkMessage() {
  const body = document.getElementById("bulk-message-text").value.trim();
  const result = document.getElementById("bulk-message-result");
  if (!body) { result.textContent = "Write something first."; return; }

  const ids = [...selectedMemberIds];
  const btn = document.getElementById("bulk-message-send-btn");
  btn.disabled = true;
  result.textContent = "Sending…";

  // A session can expire while the page stays open, and getUser() then returns
  // a null user. Without this the map below throws on user.id, the send dies
  // silently and the composer sits there looking ready. Caught by a test that
  // was aiming at something else entirely.
  const { data: { user } } = await SB.auth.getUser();
  if (!user) {
    btn.disabled = false;
    result.textContent = "Your session has expired — sign in again and resend.";
    return;
  }
  const rows = ids.map((id) => ({
    conversation_id: "dm-" + id,
    kind: "dm",
    member_id: id,
    program_id: null,
    sender_id: user.id,
    sender_name: ADMIN_STAFF ? ADMIN_STAFF.name : "Staff",
    is_staff: true,
    body,
    // Staff have read what staff just wrote; without this every send would
    // light up the inbox it came from.
    staff_read_at: new Date().toISOString(),
  }));

  // One insert, not one per member. A partial send is the bad outcome here —
  // half your testers answering a question the other half never got — and a
  // single statement either lands for everyone or for nobody.
  const { error } = await SB.from("messages").insert(rows);
  if (error) {
    btn.disabled = false;
    result.textContent = "Not sent: " + error.message;
    return;
  }
  result.textContent = `Sent to ${ids.length} ${ids.length === 1 ? "member" : "members"}.`;
  await loadServerMessages();
  setTimeout(closeBulkMessage, 1200);
}

// ---------------- Bulk: deactivate / reactivate (2026-10-13) ----------------
// Writes member_private.status, which is a real staff-only column.
//
// Be clear about what this does and does not do. It marks someone paused for
// YOUR benefit: they drop out of the Active filter, out of challenge standings
// and out of group rosters. It does NOT revoke access — an inactive member can
// still sign in and train, because taking away what someone paid for is a
// commercial decision, not a checkbox, and it belongs with the refund and
// lapsed-subscription questions in the post-sale flow.
async function setMemberStatus(status) {
  const ids = [...selectedMemberIds];
  if (!ids.length) return;
  if (!adminMessagingLive()) {
    alert("Sign in to change a member's status — this writes to the database.");
    return;
  }
  const names = ids.map((id) => (memberById(id) || {}).name).filter(Boolean);
  const verb = status === "inactive" ? "Deactivate" : "Reactivate";
  if (!confirm(
    `${verb} ${names.length} ${names.length === 1 ? "member" : "members"}?\n\n` +
    names.join(", ") + "\n\n" +
    (status === "inactive"
      ? "They drop out of challenge standings and group rosters. They can still sign in and train — this does not revoke access."
      : "They go back into challenge standings and group rosters.")
  )) return;

  // upsert, because member_private is created with the account but an account
  // made before that trigger existed has no row, and an update would write
  // nothing while reporting success.
  const { error } = await SB.from("member_private")
    .upsert(ids.map((id) => ({ member_id: id, status })), { onConflict: "member_id" });
  if (error) { alert("Not changed: " + error.message); return; }

  await loadRealMembers();
  selectedMemberIds.clear();
  renderMemberTable();
}

// ---------------- Bulk: add to a group or a challenge (2026-10-14) ----------
// The missing direction. Until now the only way into a custom group was from
// the group's own page — open it, tick names in a list of every member, save.
// Fine for building a group; useless for "these four, into that group".
//
// Only CUSTOM groups are offered. A programme group is automatic — membership
// is being on the programme, so the way in is to change someone's programme —
// and teams are drawn per challenge rather than hand-picked.
let bulkTargetKind = null;

function openBulkTarget(kind) {
  const ids = [...selectedMemberIds];
  if (!ids.length) return;
  bulkTargetKind = kind;

  const names = ids.map((id) => (memberById(id) || {}).name).filter(Boolean);
  document.getElementById("bulk-target-title").textContent =
    kind === "group" ? "Add to group" : "Add to challenge";
  document.getElementById("bulk-target-who").textContent =
    `${names.length} selected: ${names.join(", ")}`;
  document.getElementById("bulk-target-result").textContent = "";

  const sel = document.getElementById("bulk-target-select");
  const note = document.getElementById("bulk-target-note");

  if (kind === "group") {
    sel.innerHTML = CUSTOM_GROUPS.map((g) =>
      `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join("");
    note.textContent = CUSTOM_GROUPS.length
      ? "Only custom groups are listed. Programme groups follow the programme itself, and teams are drawn per challenge."
      : "No custom groups yet — make one on the Groups page first.";
  } else {
    // Only invite-only challenges. Adding someone by name to a programme
    // challenge would be writing a list for people who are already in it by
    // derivation, and the two would disagree the moment anyone changed
    // programme.
    const open = CHALLENGES.filter((c) => c.programId === "none");
    sel.innerHTML = open.map((c) =>
      `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
    note.textContent = open.length
      ? "Only invite-only challenges are listed. In a programme challenge everyone on the programme is already in, including anyone who joins later."
      : "No invite-only challenges yet — make one on the Challenges page and set its Program to \"Invite only\".";
  }
  document.getElementById("bulk-target-add-btn").disabled = !sel.options.length;
  document.getElementById("bulk-target-overlay").classList.add("visible");
}

function closeBulkTarget() {
  document.getElementById("bulk-target-overlay").classList.remove("visible");
}

function confirmBulkTarget() {
  const id = document.getElementById("bulk-target-select").value;
  if (!id) return;
  const ids = [...selectedMemberIds];
  const result = document.getElementById("bulk-target-result");

  // A Set because adding someone already in is a no-op, not a duplicate — and
  // a duplicate would double-count them in the standings.
  const target = bulkTargetKind === "group"
    ? CUSTOM_GROUPS.find((g) => g.id === id)
    : challengeById(id);
  if (!target) return;
  const before = (target.memberIds || []).length;
  target.memberIds = [...new Set([...(target.memberIds || []), ...ids])];
  const added = target.memberIds.length - before;

  flushAdminState();
  renderGroupList();
  renderChallenges();
  result.textContent = added
    ? `Added ${added} to ${target.name}.`
    : `They were all already in ${target.name}.`;
  setTimeout(closeBulkTarget, 1200);
}

function renderMemberBulkBar() {
  const bar = document.getElementById("member-bulk-bar");
  bar.classList.toggle("visible", selectedMemberIds.size > 0);
  document.getElementById("member-bulk-count").textContent = `${selectedMemberIds.size} selected`;
}

// Staff-only field, only required when the currently-selected program is
// structured — a start date is what anchors that member's personal Day 1
// against the program's schedule template (see SCHEDULE_TEMPLATES).
function updateMemberStartDateField() {
  const program = programById(document.getElementById("member-modal-program").value);
  const isStructured = program && program.scheduleType === "structured";
  const field = document.getElementById("member-modal-start-date");
  document.getElementById("member-modal-startdate-wrap").style.display = isStructured ? "" : "none";
  field.required = isStructured;

  // Fill it in rather than leaving it blank (2026-10-26, Chris). Assigning a
  // structured programme and forgetting the date drops the member on the same
  // dead-end screen as having no programme at all, and the field used to sit
  // far enough down the form to be easy to miss.
  //
  // The NEXT MONDAY, or today if today is Monday. Day 1 of a schedule is the
  // member's start date, and every week in this app begins on Monday — a
  // Wednesday start puts their "Week 1" across two calendar weeks and makes
  // the week-by-week view read wrongly ever after.
  //
  // Only ever fills a BLANK field. Someone editing an existing member has a
  // start date that is already anchoring real completions, and recomputing it
  // because the modal was opened would move their whole schedule.
  if (isStructured && !field.value) field.value = nextMondayKey();
}

// Today if today is Monday, otherwise the Monday coming. Matches startOfWeek()
// in data.js, which treats Monday as day 0.
function nextMondayKey() {
  const d = new Date();
  const offset = (8 - (d.getDay() || 7)) % 7;  // Sun=7 -> 1, Mon=0, Tue=6 ...
  d.setDate(d.getDate() + offset);
  return dateKey(d);
}

// Whether a program is authored in variants is a property of its content, not
// a flag on the program — so ask the content. Burn Club has no variants, so
// the access question never appears for it.
function programHasVariants(programId) {
  return CIRCUITS.some((c) => c.variant && circuitProgramId(c) === programId);
}

function updateMemberAccessField() {
  const programId = document.getElementById("member-modal-program").value;
  document.getElementById("member-modal-access-wrap").style.display =
    programHasVariants(programId) ? "" : "none";
}

function updateMemberProgramFields() {
  updateMemberStartDateField();
  updateMemberAccessField();
}

// Built from the server's programmes, not admin's, for the reason on
// SERVER_PROGRAMS. A member already on a programme the server does not have
// keeps it as an option — removing it would silently reassign them on the next
// save, which is worse than showing the truth — but it is labelled so the
// refusal is explained before it happens rather than afterwards.
function populateMemberModalPrograms(currentProgramId) {
  const sel = document.getElementById("member-modal-program");
  if (!adminMessagingLive() || !SERVER_PROGRAMS.length) return;
  const known = SERVER_PROGRAMS.map((p) =>
    `<option value="${esc(p.id)}">${esc(p.name)}</option>`);
  const onServer = SERVER_PROGRAMS.some((p) => p.id === currentProgramId);
  if (currentProgramId && !onServer) {
    const local = programById(currentProgramId);
    known.unshift(
      `<option value="${esc(currentProgramId)}">${esc(local ? local.name : currentProgramId)} — not on the server yet</option>`);
  }
  sel.innerHTML = `<option value="">— none —</option>` + known.join("");
  sel.value = currentProgramId || "";
}

function openMemberModal() {
  // This used to explain that admin could not create an account. It can now:
  // invite-member runs server-side with the service key and checks is_staff()
  // on the caller first. The local modal below is still the demo-data path and
  // is left exactly as it was.
  if (adminMessagingLive()) {
    openInviteModal();
    return;
  }
  editingMemberId = null;
  document.getElementById("member-modal-title").textContent = "Add Member";
  document.getElementById("member-modal-save-btn").textContent = "Save Member";
  document.getElementById("member-modal-first-name").value = "";
  document.getElementById("member-modal-last-name").value = "";
  document.getElementById("member-modal-email").value = "";
  document.getElementById("member-modal-program").value = PROGRAMS[0] ? PROGRAMS[0].id : "";
  document.getElementById("member-modal-member-since").value = "";
  document.getElementById("member-modal-badge").value = "";
  document.getElementById("member-modal-notes").value = "";
  document.getElementById("member-modal-habits").textContent = "None set";
  document.getElementById("member-modal-health-profile").innerHTML = "No health profile submitted yet.";
  ["member-modal-calories","member-modal-protein","member-modal-carbs","member-modal-fat","member-modal-macro-note"]
    .forEach((elId) => { const el = document.getElementById(elId); if (el) el.value = ""; });
  const emptyLog = document.getElementById("member-modal-nutrition-log");
  if (emptyLog) emptyLog.textContent = "—";
  document.getElementById("member-modal-start-date").value = "";
  // Combo is the safe default on a new record: it shows the member everything
  // the program has, so a mis-set access level can't hide content they paid
  // for. Narrowing it later is a deliberate act.
  document.getElementById("member-modal-access").value = "both";
  updateMemberProgramFields();
  document.getElementById("member-modal-status").innerHTML = ["Active", "Inactive"].map((opt) => `
    <label class="tag-checkbox">
      <input type="radio" name="member-modal-status-radio" value="${opt.toLowerCase()}" ${opt === "Active" ? "checked" : ""} />
      ${opt}
    </label>
  `).join("");
  document.getElementById("member-modal-overlay").classList.add("visible");
}

function openEditMemberModal(memberId) {
  const m = MEMBERS.find((x) => x.id === memberId);
  if (!m) return;
  editingMemberId = memberId;
  renderMemberCoachNotes(memberId);
  document.getElementById("member-modal-title").textContent = m.name;
  document.getElementById("member-modal-save-btn").textContent = "Save Changes";
  // The list keeps one display name; the columns behind it are separate, so
  // split on the LAST space — "Mary Anne Clarke" is a two-word first name far
  // more often than it is a two-word surname in this membership.
  const nameParts = String(m.name || "").trim();
  const cut = nameParts.lastIndexOf(" ");
  document.getElementById("member-modal-first-name").value = cut === -1 ? nameParts : nameParts.slice(0, cut);
  document.getElementById("member-modal-last-name").value  = cut === -1 ? "" : nameParts.slice(cut + 1);
  document.getElementById("member-modal-email").value = m.email;
  ensureProgramOptionFor(m.program);
  populateMemberModalPrograms(m.program);
  document.getElementById("member-modal-program").value = m.program;
  document.getElementById("member-modal-member-since").value = m.memberSince || "";
  document.getElementById("member-modal-badge").value = m.badge;
  document.getElementById("member-modal-notes").value = m.notes;
  document.getElementById("member-modal-habits").textContent = m.habits && m.habits.length ? m.habits.join(", ") : "None set";
  document.getElementById("member-modal-health-profile").innerHTML = renderHealthProfileReadout(m.id);
  loadMemberNutrition(m.id);
  document.getElementById("member-modal-start-date").value = m.startDate || "";
  document.getElementById("member-modal-access").value = m.access || "both";
  updateMemberProgramFields();
  document.getElementById("member-modal-status").innerHTML = ["Active", "Inactive"].map((opt) => `
    <label class="tag-checkbox">
      <input type="radio" name="member-modal-status-radio" value="${opt.toLowerCase()}" ${m.status === opt.toLowerCase() ? "checked" : ""} />
      ${opt}
    </label>
  `).join("");
  document.getElementById("member-modal-overlay").classList.add("visible");
}

function closeMemberModal() {
  document.getElementById("member-modal-overlay").classList.remove("visible");
  editingMemberId = null;
}

function saveMember() {
  const firstName = document.getElementById("member-modal-first-name").value.trim();
  const lastName = document.getElementById("member-modal-last-name").value.trim();
  if (!firstName) {
    alert("Enter a first name for the member.");
    return;
  }
  // Kept so everything downstream that wants one display string still gets it.
  const name = [firstName, lastName].filter(Boolean).join(" ");
  const email = document.getElementById("member-modal-email").value.trim();
  const program = document.getElementById("member-modal-program").value;
  // A date input yields "" or "YYYY-MM-DD"; the empty string is not a date and
  // has to reach the column as null rather than as a blank.
  const memberSince = document.getElementById("member-modal-member-since").value;
  const badge = document.getElementById("member-modal-badge").value.trim();
  const notes = document.getElementById("member-modal-notes").value.trim();
  const statusInput = document.querySelector("#member-modal-status input:checked");
  const status = statusInput ? statusInput.value : "active";

  const isStructured = programById(program) && programById(program).scheduleType === "structured";
  const startDateInput = document.getElementById("member-modal-start-date").value;
  if (isStructured && !startDateInput) {
    alert("This is a structured program — set a start date before saving.");
    return;
  }
  const startDate = isStructured ? startDateInput : null;
  // Stored only where it means something. Carrying an access level on a
  // Burn Club member would be a value nothing reads, waiting to be believed.
  const access = programHasVariants(program)
    ? document.getElementById("member-modal-access").value
    : null;

  if (adminMessagingLive()) {
      if (!editingMemberId) {
        // Reachable only if something opens this modal for creation while live;
        // openMemberModal sends that case to the invite modal instead. It used
        // to say accounts could not be created here and to use the Supabase
        // dashboard, which stopped being true once invite-member existed - and
        // that stale sentence is what the go-live plan was still repeating.
        openInviteModal();
        return;
      }
    saveMemberToServer({ name, email, program, memberSince, badge, status, notes, startDate, access });
    return;
  }

  if (editingMemberId) {
    const m = MEMBERS.find((x) => x.id === editingMemberId);
    Object.assign(m, { name, email, program, memberSince, badge, status, notes, startDate, access });
  } else {
    MEMBERS.push({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(), name, email, program, streak: 0, memberSince, badge, status, notes, habits: [], startDate, access });
  }
  closeMemberModal();
  renderMemberTable();
}

// Two tables, because the coach-only fields are deliberately not columns on
// `members`: RLS is row-level, so a policy letting a member read their own row
// would have handed back their own coach notes and status with it.
// Targets and the member's own tracking marks, read when the modal opens.
// Cleared first: the modal is reused between members and a stale 2100 left in
// a box is a target a coach could save onto the wrong person.
async function loadMemberNutrition(id) {
  const ids = ["member-modal-calories","member-modal-protein","member-modal-carbs","member-modal-fat","member-modal-macro-note"];
  ids.forEach((elId) => { const el = document.getElementById(elId); if (el) el.value = ""; });
  const out = document.getElementById("member-modal-nutrition-log");
  if (out) out.textContent = "Loading…";
  if (!SB) { if (out) out.textContent = "—"; return; }

  const [{ data: t }, { data: log }] = await Promise.all([
    SB.from("member_nutrition").select("*").eq("member_id", id).limit(1),
    SB.from("nutrition_log").select("*").eq("member_id", id)
      .order("log_date", { ascending: true }).limit(14),
  ]);

  const row = t && t[0];
  if (row) {
    const put = (elId, val) => {
      const el = document.getElementById(elId);
      if (el) el.value = val === null || val === undefined ? "" : val;
    };
    put("member-modal-calories", row.calories);
    put("member-modal-protein", row.protein_g);
    put("member-modal-carbs", row.carbs_g);
    put("member-modal-fat", row.fat_g);
    put("member-modal-macro-note", row.note || "");
  }

  if (!out) return;
  if (!log || !log.length) {
    out.textContent = "Nothing logged yet.";
    return;
  }
  const hit = log.filter((r) => r.hit_targets === true).length;
  const tracked = log.filter((r) => r.tracked).length;
  out.innerHTML = `
    <span class="nutrition-readout">${log.map((r) =>
      `<span class="${r.hit_targets ? "hit" : r.tracked ? "tracked" : ""}" title="${r.log_date}"></span>`).join("")}</span>
    <br>Tracked ${tracked} of the last ${log.length} days, hit targets on ${hit}.`;
}

async function saveMemberToServer(v) {
  const id = editingMemberId;
  const parts = String(v.name).trim().split(/\s+/);
  const patch = {
    email: v.email,
    first_name: parts[0] || v.name,
    // Rejoined rather than taking parts[1], so a two-word surname survives.
    last_name: parts.slice(1).join(" ") || null,
    program_id: v.program || null,
    start_date: v.startDate || null,
    access: v.access || null,
    member_since: v.memberSince || null,
    badge: v.badge || null,
  };
  // Deactivating takes them off their programme — the database does it, via
  // the trigger in 24-deactivate-clears-program.sql, whatever path the change
  // arrives by. Said out loud here because the alternative is a coach setting
  // a programme and a status in one save, watching the programme come back
  // blank, and concluding the save failed (2026-10-26).
  const goingInactive = (v.status || "active") !== "active";
  if (goingInactive && patch.program_id) {
    const prog = programById(patch.program_id);
    if (!confirm(
      `${v.name} is being set to ${v.status}, so they will be taken off ` +
      `${prog ? prog.name : patch.program_id}.\n\n` +
      "The programme and start date are remembered, so you can see what they were on " +
      "when they come back — but reactivating does not put them back on it.\n\nSave anyway?"
    )) return;
  }

  const btn = document.getElementById("member-modal-save-btn");
  btn.disabled = true;
  btn.textContent = "Saving…";

  const { error } = await SB.from("members").update(patch).eq("id", id);
  if (error) {
    btn.disabled = false; btn.textContent = "Save Member";
    // The one failure worth translating: the raw text names a constraint, not
    // a thing anyone can act on.
    if (/members_program_id_fkey/.test(error.message)) {
      const local = programById(patch.program_id);
      alert(
        `Not saved — "${local ? local.name : patch.program_id}" only exists in this admin, not on the server.\n\n` +
        "Members can only be put on a programme the server has: " +
        SERVER_PROGRAMS.map((p) => p.name).join(", ") + ".\n\n" +
        "Programmes created in admin do not reach the server yet — that is the content migration."
      );
      return;
    }
    alert("Not saved: " + error.message);
    return;
  }
  // upsert, not update: member_private is created alongside the account by
  // handle_new_user(), but an account made before that trigger existed has no
  // row and an update would silently write nothing.
  const { error: pErr } = await SB.from("member_private")
    .upsert({ member_id: id, coach_notes: v.notes || "", status: v.status || "active" },
            { onConflict: "member_id" });

  // Macro targets. A blank box is null, not 0 — null is "not set" and hides
  // the card, 0 would be a target of zero calories.
  const num = (elId) => {
    const raw = String(document.getElementById(elId).value).trim();
    return raw === "" ? null : Math.max(0, Number(raw) || 0);
  };
  const { error: nErr } = await SB.from("member_nutrition").upsert({
    member_id: id,
    calories: num("member-modal-calories"),
    protein_g: num("member-modal-protein"),
    carbs_g: num("member-modal-carbs"),
    fat_g: num("member-modal-fat"),
    note: document.getElementById("member-modal-macro-note").value.trim(),
    updated_at: new Date().toISOString(),
  }, { onConflict: "member_id" });

  btn.disabled = false; btn.textContent = "Save Member";
  if (pErr) { alert("Saved, but the notes and status didn't: " + pErr.message); }
  if (nErr) { alert("Saved, but the macro targets didn't: " + nErr.message); }

  await loadRealMembers();
  closeMemberModal();
}

// ---------------- Challenges ----------------

let editingChallengeId = null;
let selectedChallengeId = null;

function challengeStatus(challenge) {
  const today = dateKey(new Date());
  if (today < challenge.startDate) return "upcoming";
  if (today > challenge.endDate) return "ended";
  return "active";
}

function challengeById(id) {
  return CHALLENGES.find((c) => c.id === id);
}

// Sorted high-to-low by total points (auto challengePoints + manual adjustment).
// Membership is the program scope plus any groups added to the challenge
// (2026-08-17). Groups were bolted on rather than replacing the program scope
// so existing challenges keep working untouched — a challenge with no groupIds
// behaves exactly as before.
function challengeStandings(challenge) {
  // Three sources, deliberately kept separate (2026-10-14).
  //
  // The programme scope is DERIVED and must stay that way: Chris's first
  // requirement is that someone joining a programme mid-challenge is in it
  // automatically, and because this runs at render time they already are —
  // proven by adding a member and watching the standings go 2 to 3. A stored
  // list would be a snapshot and would break exactly that.
  //
  // memberIds is the opposite and that is the point: his second requirement is
  // a private challenge between friends who all happen to be in Burn Club.
  // That needs people named one by one, and a scope of "none" so the rest of
  // the programme does not pour in. An old challenge has neither field and
  // behaves exactly as it did.
  const byProgram = MEMBERS.filter((m) =>
    isActiveMember(m) && (challenge.programId === "all" || m.program === challenge.programId));
  const byGroup = (challenge.groupIds || []).flatMap((gid) => groupMembers(groupById(gid)));
  const byMember = (challenge.memberIds || [])
    .map((id) => memberById(id)).filter(Boolean).filter(isActiveMember);

  const seen = new Set();
  const members = [...byProgram, ...byGroup, ...byMember].filter((m) => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });

  return members
    .map((m) => ({ member: m, total: (m.challengePoints || 0) + (m.pointAdjustment || 0) }))
    .sort((a, b) => b.total - a.total);
}

// ---------------- Challenge teams (2026-08-24) ----------------
// Drawn fresh per challenge. Chris's goal is community rather than rivalry:
// "changing teams allows them to be introduced to more people". So the draw
// actively avoids repeating last challenge's pairings where it can — a plain
// shuffle will happily sit the same four people together three months running,
// which is the one outcome that defeats the point.

function teamsOf(challenge) {
  return challenge.teams || [];
}

// Falls back to the built-in list if the setting has been emptied — an
// unnamed team is one nobody can tell from its neighbours.
function teamNamePool() {
  const names = (APP_SETTINGS.teamNames || []).map((n) => String(n).trim()).filter(Boolean);
  return names.length ? names : DEFAULT_TEAM_NAMES;
}

function teamOfMember(challenge, memberId) {
  return teamsOf(challenge).find((t) => (t.memberIds || []).includes(memberId)) || null;
}

// Sum, not average (Chris): every workout adds to the pile and nothing a
// member does can drag their team down. That only stays fair while teams are
// the same size, which is what the draw and joinSmallestTeam() protect.
function teamStandings(challenge) {
  const scored = challengeStandings(challenge);
  const byMember = new Map(scored.map((s) => [s.member.id, s.total]));
  return teamsOf(challenge)
    .map((t) => {
      const members = (t.memberIds || []).map((id) => memberById(id)).filter(Boolean);
      return {
        team: t,
        members,
        total: members.reduce((sum, m) => sum + (byMember.get(m.id) || 0), 0),
      };
    })
    .sort((a, b) => b.total - a.total);
}

// How often each pair has already been teamed up, across every challenge that
// has teams. Used to bias the draw away from repeats.
function pastPairCounts(excludeChallengeId) {
  const counts = new Map();
  const key = (a, b) => [a, b].sort().join("|");
  CHALLENGES.forEach((c) => {
    if (c.id === excludeChallengeId) return;
    teamsOf(c).forEach((t) => {
      const ids = t.memberIds || [];
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const k = key(ids[i], ids[j]);
          counts.set(k, (counts.get(k) || 0) + 1);
        }
      }
    });
  });
  return { counts, key };
}

function drawTeams(challenge, teamCount) {
  const members = challengeStandings(challenge).map((s) => s.member);
  const count = Math.max(2, Math.min(teamCount || 4, MAX_TEAMS, members.length || 2));
  // A hand-typed team name survives a redraw; one that just came from the
  // default pool doesn't. Without that split, editing the default names would
  // appear to do nothing — every slot already had a name, so the new pool
  // could only ever reach teams beyond the current count. `defaultName`
  // records what the pool gave a team, so a name that still matches it is
  // known to be untouched (2026-08-27).
  const existing = teamsOf(challenge);
  const namePool = teamNamePool();
  const names = Array.from({ length: count }, (_, i) => {
    const prev = existing[i];
    const fromPool = namePool[i % namePool.length];
    const renamedByHand = prev && prev.name && prev.name !== prev.defaultName;
    return renamedByHand ? prev.name : fromPool;
  });
  const teams = names.map((name, i) => ({
    id: `t-${i}-${Date.now()}`,
    name,
    defaultName: namePool[i % namePool.length],
    color: TEAM_PALETTE[i % TEAM_PALETTE.length],
    memberIds: [],
  }));
  if (!members.length) return teams;

  const { counts, key } = pastPairCounts(challenge.id);
  const past = (a, b) => counts.get(key(a, b)) || 0;

  const teamCost = (list) => {
    let c = 0;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) c += past(list[i], list[j]);
    }
    return c;
  };

  // Shuffle into balanced teams, then swap members across teams whenever it
  // lowers the number of already-met pairs. Swapping (rather than moving)
  // keeps sizes exactly as the shuffle left them, which is what makes summed
  // scoring fair.
  const attempt = () => {
    const pool = members.map((m) => m.id);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const t = names.map((name, i) => ({
      id: `t-${i}-${Date.now()}`,
      name,
      defaultName: namePool[i % namePool.length],
      color: TEAM_PALETTE[i % TEAM_PALETTE.length],
      memberIds: [],
    }));
    pool.forEach((id, i) => t[i % count].memberIds.push(id));
    for (let pass = 0; pass < 30; pass++) {
      let improved = false;
      for (let a = 0; a < t.length; a++) {
        for (let b = a + 1; b < t.length; b++) {
          const A = t[a].memberIds;
          const B = t[b].memberIds;
          for (let i = 0; i < A.length; i++) {
            for (let j = 0; j < B.length; j++) {
              const before = teamCost(A) + teamCost(B);
              [A[i], B[j]] = [B[j], A[i]];
              if (teamCost(A) + teamCost(B) < before) improved = true;
              else [A[i], B[j]] = [B[j], A[i]];
            }
          }
        }
      }
      if (!improved) break;
    }
    return t;
  };

  // One climb is enough. Twelve restarts from different shuffles were tried
  // and returned the identical repeat rate every month at twelve times the
  // cost — because the climb isn't getting stuck, it's hitting the floor.
  //
  // The floor is real and worth knowing when reading these numbers: with four
  // teams of ten, a new team can draw at most two or three members from each
  // of last month's four teams, which forces C(3,2)+C(3,2)+C(2,2)+C(2,2) = 8
  // repeated pairs per team, 32 of 180 overall. 18% in month two is optimal,
  // not a shortfall. It climbs from there as the roster's possible pairings
  // get used up — which is the goal being reached, not the draw failing.
  return attempt();
}

// A member who joins after the draw goes to the smallest team, so sizes stay
// honest without the coach having to think about it.
function joinSmallestTeam(challenge, memberId) {
  const teams = teamsOf(challenge);
  if (!teams.length || teamOfMember(challenge, memberId)) return;
  teams.reduce((a, b) => ((a.memberIds || []).length <= (b.memberIds || []).length ? a : b))
    .memberIds.push(memberId);
}

function moveMemberToTeam(challenge, memberId, teamId) {
  teamsOf(challenge).forEach((t) => {
    t.memberIds = (t.memberIds || []).filter((id) => id !== memberId);
  });
  const target = teamsOf(challenge).find((t) => t.id === teamId);
  if (target) target.memberIds.push(memberId);
}

function renderChallenges() {
  document.getElementById("challenge-grid").innerHTML = CHALLENGES.map((c) => {
    const program = c.programId === "all" ? null : programById(c.programId);
    const status = challengeStatus(c);
    const qualifiedCount = challengeStandings(c).filter((s) => s.total >= c.thresholdPoints).length;
    return `
      <div class="program-card color-yellow">
        <div class="program-card-top">
          <h3>${c.name}</h3>
          <span class="status-pill ${status}">${status}</span>
        </div>
        <p class="desc">${program ? program.name : "All Programs"} · ${c.startDate} to ${c.endDate}</p>
        <p class="desc">${c.format === "teams" ? `Teams · ${teamsOf(c).length} side${teamsOf(c).length === 1 ? "" : "s"}` : "Individual"}</p>
        <div class="program-card-stats">
          <div><p>${c.pointsPerWorkout}</p><p>Pts / Workout</p></div>
          <div><p>${c.thresholdPoints}</p><p>Threshold</p></div>
          <div><p>${qualifiedCount}</p><p>Qualified</p></div>
        </div>
        <button class="btn-ghost-lg small" data-action="view-challenge" data-challenge-id="${c.id}">View Standings</button>
      </div>
    `;
  }).join("") || `<p style="color:var(--deepblue);">No challenges yet — create one to get started.</p>`;
}

function renderTeamStandings() {
  const challenge = challengeById(selectedChallengeId);
  const wrap = document.getElementById("team-standings");
  const note = document.getElementById("challenge-teams-note");
  if (!challenge || !wrap) return;

  // An individual challenge has no teams panel at all — the format is chosen
  // when the challenge is created, not bolted on here afterwards.
  const isTeams = challenge.format === "teams";
  document.getElementById("challenge-teams").style.display = isTeams ? "" : "none";
  if (!isTeams) return;

  const standings = teamStandings(challenge);
  syncTeamNamesField();
  if (!standings.length) {
    note.textContent = "No teams drawn yet.";
    wrap.innerHTML = `<p class="team-empty">Draw teams to split everyone in this challenge into four sides. Scoring is the same — a team's score is its members' points added up.</p>`;
    return;
  }
  const leader = standings[0].total;
  const countField = document.getElementById("team-count");
  if (countField && document.activeElement !== countField) countField.value = standings.length;
  syncTeamNamesField();
  note.textContent = `${standings.length} teams · redraw replaces the current split`;
  wrap.innerHTML = standings.map((row, i) => {
    const colour = row.team.color || "#788CE3";
    const behind = leader - row.total;
    return `
      <div class="team-card" style="--team-colour:${colour}">
        <div class="team-card-head">
          <span class="team-rank">#${i + 1}</span>
          <span class="team-dot"></span>
          <input class="team-name-input" value="${esc(row.team.name)}"
                 data-action="rename-team" data-team-id="${esc(row.team.id)}"
                 aria-label="Team name" />
          <span class="team-total">${row.total} pts</span>
        </div>
        <p class="team-gap">${i === 0 ? "Leading" : `${behind} pts behind`} · ${row.members.length} member${row.members.length === 1 ? "" : "s"}</p>
        <div class="team-members">
          ${row.members.map((m) => `
            <div class="team-member">
              <span>${esc(m.name)}</span>
              <select data-action="move-team" data-member-id="${esc(m.id)}">
                ${teamsOf(challenge).map((t) => `<option value="${esc(t.id)}" ${t.id === row.team.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}
              </select>
            </div>
          `).join("") || `<p class="team-empty">No members.</p>`}
        </div>
      </div>
    `;
  }).join("");
}

// Never clobber the field while it's being typed in — same rule the team
// count and the team-name inputs follow.
function syncTeamNamesField() {
  const field = document.getElementById("team-default-names");
  if (field && document.activeElement !== field) field.value = (APP_SETTINGS.teamNames || []).join(", ");

  const nameField = document.getElementById("team-challenge-name");
  const challenge = challengeById(selectedChallengeId);
  if (nameField && challenge && document.activeElement !== nameField) {
    nameField.value = challenge.teamChallengeName || "";
  }
}

function saveTeamNames(value) {
  APP_SETTINGS.teamNames = value.split(",").map((n) => n.trim()).filter(Boolean);
  storeAppSettings();
}

function renderChallengeStandings() {
  const challenge = challengeById(selectedChallengeId);
  if (!challenge) return;
  renderTeamStandings();
  const program = challenge.programId === "all" ? null : programById(challenge.programId);
  document.getElementById("challenge-detail-program").textContent = program ? program.name : "All Programs";
  document.getElementById("challenge-detail-title").textContent = challenge.name;
  document.getElementById("challenge-detail-meta").textContent =
    `${challenge.startDate} to ${challenge.endDate} · ${challenge.pointsPerWorkout} pts/workout · ${challenge.thresholdPoints} pts to qualify · ${challenge.reward}`;

  const standings = challengeStandings(challenge);
  document.getElementById("challenge-standings-body").innerHTML = standings.map((s, i) => `
    <tr>
      <td>#${i + 1}</td>
      <td><strong>${esc(s.member.name)}</strong></td>
      <td>${s.total} pts</td>
      <td><span class="status-pill ${s.total >= challenge.thresholdPoints ? "qualified" : "in-progress"}">${s.total >= challenge.thresholdPoints ? "Qualified" : "In Progress"}</span></td>
      <td>
        <button class="point-adjust-btn" data-action="adjust-points" data-member-id="${esc(s.member.id)}" data-delta="-5">−</button>
        <button class="point-adjust-btn" data-action="adjust-points" data-member-id="${esc(s.member.id)}" data-delta="5">+</button>
      </td>
    </tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--deepblue);padding:24px;">No members in this program yet.</td></tr>`;
}

function openChallengeDetail(challengeId) {
  selectedChallengeId = challengeId;
  document.getElementById("challenge-grid-view").style.display = "none";
  document.getElementById("challenge-detail-view").style.display = "block";
  renderChallengeStandings();
}

function closeChallengeDetail() {
  selectedChallengeId = null;
  document.getElementById("challenge-detail-view").style.display = "none";
  document.getElementById("challenge-grid-view").style.display = "block";
}

function openChallengeModal() {
  editingChallengeId = null;
  document.getElementById("challenge-modal-title").textContent = "New Challenge";
  document.getElementById("challenge-modal-save-btn").textContent = "Save Challenge";
  document.getElementById("challenge-modal-name").value = "";
  document.getElementById("challenge-modal-program").value = "all";
  document.getElementById("challenge-modal-start").value = "";
  document.getElementById("challenge-modal-end").value = "";
  document.getElementById("challenge-modal-points").value = APP_SETTINGS.scoring.defaultWorkoutPoints;
  document.getElementById("challenge-modal-threshold").value = APP_SETTINGS.scoring.defaultThreshold;
  document.getElementById("challenge-modal-reward").value = "";
  document.getElementById("challenge-modal-format").value = "individual";
  document.getElementById("challenge-modal-teamcount").value = 4;
  updateChallengeFormatFields();
  document.getElementById("challenge-modal-overlay").classList.add("visible");
}

// The team-count field and its note only mean anything for a team challenge.
function updateChallengeFormatFields() {
  const teams = document.getElementById("challenge-modal-format").value === "teams";
  document.getElementById("challenge-modal-teamcount-field").style.display = teams ? "" : "none";
  document.getElementById("challenge-modal-teams-desc").style.display = teams ? "" : "none";
}

function openEditChallengeModal(challengeId) {
  const c = challengeById(challengeId);
  if (!c) return;
  editingChallengeId = challengeId;
  document.getElementById("challenge-modal-title").textContent = c.name;
  document.getElementById("challenge-modal-save-btn").textContent = "Save Changes";
  document.getElementById("challenge-modal-name").value = c.name;
  document.getElementById("challenge-modal-program").value = c.programId;
  document.getElementById("challenge-modal-start").value = c.startDate;
  document.getElementById("challenge-modal-end").value = c.endDate;
  document.getElementById("challenge-modal-points").value = c.pointsPerWorkout;
  document.getElementById("challenge-modal-threshold").value = c.thresholdPoints;
  document.getElementById("challenge-modal-reward").value = c.reward;
  document.getElementById("challenge-modal-format").value = c.format === "teams" ? "teams" : "individual";
  document.getElementById("challenge-modal-teamcount").value = c.teamCount || teamsOf(c).length || 4;
  updateChallengeFormatFields();
  document.getElementById("challenge-modal-overlay").classList.add("visible");
}

function closeChallengeModal() {
  document.getElementById("challenge-modal-overlay").classList.remove("visible");
  editingChallengeId = null;
}

function saveChallenge() {
  const name = document.getElementById("challenge-modal-name").value.trim();
  if (!name) {
    alert("Enter a name for the challenge.");
    return;
  }
  const programId = document.getElementById("challenge-modal-program").value;
  const startDate = document.getElementById("challenge-modal-start").value;
  const endDate = document.getElementById("challenge-modal-end").value;
  if (!startDate || !endDate) {
    alert("Set a start and end date for the challenge.");
    return;
  }
  const pointsPerWorkout = Number(document.getElementById("challenge-modal-points").value) || 5;
  const thresholdPoints = Number(document.getElementById("challenge-modal-threshold").value) || 200;
  const reward = document.getElementById("challenge-modal-reward").value.trim();
  const format = document.getElementById("challenge-modal-format").value === "teams" ? "teams" : "individual";
  const teamCount = Math.max(2, Math.min(Number(document.getElementById("challenge-modal-teamcount").value) || 4, MAX_TEAMS));

  let challenge;
  if (editingChallengeId) {
    challenge = challengeById(editingChallengeId);
    Object.assign(challenge, { name, programId, startDate, endDate, pointsPerWorkout, thresholdPoints, reward, format, teamCount });
  } else {
    challenge = { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(), name, programId, startDate, endDate, pointsPerWorkout, thresholdPoints, reward, format, teamCount };
    CHALLENGES.push(challenge);
  }

  if (format === "teams") {
    // Drawn on save so a team challenge is a team challenge the moment it
    // exists — there's no half-made state where members are in it but have no
    // side. Redrawing and moving people stay available on the detail page.
    // An existing split is left alone unless the team count changed, so
    // editing the reward doesn't reshuffle everyone.
    if (teamsOf(challenge).length !== teamCount) challenge.teams = drawTeams(challenge, teamCount);
  } else {
    // Switched back to individual: the teams and their chats go with it.
    challenge.teams = [];
  }

  flushAdminState();
  closeChallengeModal();
  syncChallengeTeamsToMemberApp();
  // The format and the dates both decide whether this challenge's team chats
  // and team groups exist at all.
  syncTeamConversations();
  renderAdminConversationList();
  renderGroupList();
  renderChallenges();
}

// ---------------- Community moderation ----------------

let postFilter = "all";

function renderPosts() {
  const filtered = COMMUNITY_POSTS.filter((p) => {
    if (postFilter === "flagged") return p.flagged;
    if (postFilter === "featured") return p.featured;
    return true;
  });

  document.getElementById("post-table").innerHTML = filtered.map((p) => `
    <div class="post-row ${p.flagged ? "flagged" : ""} ${p.featured ? "featured" : ""}">
      <div class="post-main">
        <p><span class="post-member">${esc(p.member)}</span> — ${esc(p.content)}</p>
        <p class="post-meta">${esc(p.time)} · ${p.likes} likes ${p.flagged ? `· ${icon("flag")} Flagged` : ""} ${p.featured ? `· ${icon("star")} Featured` : ""}</p>
      </div>
      <div class="post-actions">
        <button class="btn-feature" data-post-action="feature" data-post-id="${p.id}">${p.featured ? "Unfeature" : "Feature"}</button>
        <button class="btn-remove" data-post-action="remove" data-post-id="${p.id}">Remove</button>
      </div>
    </div>
  `).join("") || `<p style="color:var(--deepblue);font-weight:700;">No posts match this filter.</p>`;

  document.querySelectorAll("[data-post-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.postId;
      const post = COMMUNITY_POSTS.find((p) => p.id === id);
      if (!post) return;
      if (btn.dataset.postAction === "feature") post.featured = !post.featured;
      if (btn.dataset.postAction === "remove") {
        const idx = COMMUNITY_POSTS.indexOf(post);
        COMMUNITY_POSTS.splice(idx, 1);
      }
      renderPosts();
    });
  });
}

// ---------------- Init ----------------

document.addEventListener("DOMContentLoaded", () => {
  loadExerciseLibrary();
  loadAdminCircuits();
  restoreAdminSession();
  // The debounce is 400ms; closing a tab inside that window would otherwise
  // drop the last edit. pagehide fires where beforeunload is unreliable on
  // mobile Safari, and visibilitychange covers switching away without closing.
  window.addEventListener("pagehide", flushAdminState);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushAdminState();
  });

  populateProgramFilters();
  // Before anything that reads CONVERSATIONS — the dashboard's reply queue is
  // built from it, and team chats aren't in it until this has run.
  syncTeamConversations();
  renderDashboard();
  renderPrograms();
  renderFolderGrid();
  renderPosts();
  renderAdminConversationList();

  renderExerciseLibrary();
  renderMemberTable();
  renderChallenges();

  document.getElementById("admin-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("admin-login-submit");
    const err = document.getElementById("admin-login-error");
    err.hidden = true;
    btn.disabled = true;
    btn.textContent = "Signing in…";
    const result = await adminSignIn(
      document.getElementById("admin-login-email").value,
      document.getElementById("admin-login-password").value
    );
    btn.disabled = false;
    btn.textContent = "Log In";
    if (result.error) {
      err.textContent = result.error;
      err.hidden = false;
      return;
    }
    enterAdmin();
  });

  document.getElementById("admin-logout-btn").addEventListener("click", async () => {
    await adminSignOut();
    document.getElementById("shell").classList.remove("visible");
    document.getElementById("admin-login").style.display = "flex";
    document.getElementById("admin-login-password").value = "";
  });

  document.querySelectorAll(".side-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      showView(btn.dataset.view);
      if (btn.dataset.view === "view-library") renderLibrary();
      if (btn.dataset.view === "view-programs") renderPrograms();
      if (btn.dataset.view === "view-dashboard") renderDashboardUnread();
      // Preserves which group/section you were on, the way Programs and
      // Library do — the tree makes where you are obvious, so being thrown
      // back to the list on every nav click is just lost work.
      if (btn.dataset.view === "view-groups") {
        if (groupsPane === "detail" && groupById(selectedGroupId)) renderGroupDetail();
        else backToGroups();
      }
      if (btn.dataset.view === "view-messages") renderAdminConversationList();
      if (btn.dataset.view === "view-challenges") closeChallengeDetail();
      if (btn.dataset.view === "view-settings") showSettingsIndex();
    });
  });

  document.querySelectorAll("#program-status-filter .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      programStatusFilter = btn.dataset.programStatus;
      renderPrograms();
    });
  });

  document.getElementById("library-search").addEventListener("input", (e) => {
    libraryQuery = e.target.value;
    renderLibrary();
  });

  document.getElementById("new-group-btn").addEventListener("click", () => openGroupModal(null));
  document.getElementById("group-edit-btn").addEventListener("click", () => openGroupModal(selectedGroupId));
  document.getElementById("group-delete-btn").addEventListener("click", deleteGroup);
  document.getElementById("group-challenge-btn").addEventListener("click", () => {
    const group = groupById(selectedGroupId);
    if (group && group.type === "team") {
      showView("view-challenges");
      openChallengeDetail(group.challengeId);
      return;
    }
    openGroupChallengeModal();
  });
  document.getElementById("group-chat-composer").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("group-chat-input");
    sendGroupChat(input.value);
    input.value = "";
  });
  document.getElementById("group-roster-search").addEventListener("input", (e) => {
    groupRosterQuery = e.target.value;
    renderGroupRoster();
  });
  document.getElementById("group-modal-close-btn").addEventListener("click", closeGroupModal);
  document.getElementById("group-modal-cancel-btn").addEventListener("click", closeGroupModal);
  document.getElementById("group-modal-save-btn").addEventListener("click", saveGroup);
  document.getElementById("group-challenge-close-btn").addEventListener("click", () => document.getElementById("group-challenge-overlay").classList.remove("visible"));
  document.getElementById("group-challenge-cancel-btn").addEventListener("click", () => document.getElementById("group-challenge-overlay").classList.remove("visible"));
  document.getElementById("group-challenge-select").addEventListener("change", updateGroupChallengeNote);
  document.getElementById("group-challenge-confirm-btn").addEventListener("click", confirmGroupChallenge);

  document.getElementById("activity-program-filter").addEventListener("change", (e) => {
    activityProgramFilter = e.target.value;
    renderActivityChart();
  });
  document.getElementById("activity-prev-week").addEventListener("click", () => {
    activityWeekStart = shiftWeeks(activityWeekStart || currentWeekStartKey(), -1);
    renderActivityChart();
  });
  document.getElementById("activity-next-week").addEventListener("click", () => {
    const next = shiftWeeks(activityWeekStart || currentWeekStartKey(), 1);
    if (next > currentWeekStartKey()) return;
    activityWeekStart = next;
    renderActivityChart();
  });
  document.getElementById("activity-this-week").addEventListener("click", () => {
    activityWeekStart = currentWeekStartKey();
    renderActivityChart();
  });

  document.getElementById("settings-back-btn").addEventListener("click", showSettingsIndex);
  document.getElementById("settings-notes-save-btn").addEventListener("click", saveBlockNotesSettings);

  document.getElementById("challenge-modal-format").addEventListener("change", updateChallengeFormatFields);

  document.getElementById("admin-thread-composer").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("admin-thread-input");
    sendAdminReply(input.value);
    input.value = "";
  });

  document.getElementById("new-circuit-btn").addEventListener("click", () => {
    if (!currentScope) return;
    if (currentScope.type === "folder") return openBuilder(currentScope.id);
    if (currentScope.type === "week") {
      // Suggest the week you're standing in, so adding to next week from
      // inside next week doesn't make you retype the date.
      const suggested = currentScope.weekKey === "always" || currentScope.weekKey === "undated"
        ? currentWeekStartKey()
        : currentScope.weekKey;
      openRollingBuilder(currentScope.programId, suggested);
    }
  });
  document.getElementById("new-rolling-workout-btn").addEventListener("click", () => {
    openRollingBuilder(selectedProgramScope, currentWeekStartKey());
  });
  document.getElementById("builder-available-from").addEventListener("input", () => {
    document.getElementById("builder-availability-dated").checked = true;
    updateBuilderAvailabilityNote();
  });
  document.getElementById("builder-availability-always").addEventListener("change", updateBuilderAvailabilityNote);
  document.getElementById("builder-availability-dated").addEventListener("change", updateBuilderAvailabilityNote);
  // Both events: typing a date fires `input`, but some native date-picker
  // interactions only fire `change`, and a stale week preview beside a changed
  // date is worse than none.
  document.getElementById("target-date-modal-input").addEventListener("input", updateTargetDateNote);
  document.getElementById("target-date-modal-input").addEventListener("change", updateTargetDateNote);
  document.getElementById("new-folder-btn").addEventListener("click", openFolderModal);
  document.getElementById("folder-edit-program-btn").addEventListener("click", () => {
    if (selectedProgramScope) openEditProgramModal(selectedProgramScope);
  });
  document.getElementById("folder-schedule-btn").addEventListener("click", () => {
    if (selectedProgramScope) openScheduleView(selectedProgramScope);
  });
  document.getElementById("folder-modal-close-btn").addEventListener("click", closeFolderModal);
  document.getElementById("folder-modal-cancel-btn").addEventListener("click", closeFolderModal);
  document.getElementById("folder-modal-save-btn").addEventListener("click", saveNewFolder);
  document.getElementById("schedule-back-btn").addEventListener("click", () => {
    if (currentScheduleProgramId) openProgramFolders(currentScheduleProgramId);
    else openAllPrograms();
  });
  document.getElementById("folder-detail-edit-btn").addEventListener("click", () => {
    if (currentScope && currentScope.type === "folder") openEditFolderModal(currentScope.id);
  });

  document.getElementById("circuit-select-all").addEventListener("change", (e) => {
    renderCircuitVariantFilter();
  const rows = currentScopeCircuits();
    if (e.target.checked) rows.forEach((c) => selectedCircuitIds.add(c.id));
    else rows.forEach((c) => selectedCircuitIds.delete(c.id));
    renderScopeDetail();
  });

  document.getElementById("bulk-copy-btn").addEventListener("click", () => openTargetFolderModal("copy"));
  document.getElementById("bulk-move-btn").addEventListener("click", () => openTargetFolderModal("move"));
  document.getElementById("target-folder-modal-close-btn").addEventListener("click", closeTargetFolderModal);
  document.getElementById("target-folder-modal-cancel-btn").addEventListener("click", closeTargetFolderModal);
  document.getElementById("target-folder-modal-confirm-btn").addEventListener("click", confirmTargetFolderModal);

  document.getElementById("duplicate-modal-close-btn").addEventListener("click", closeDuplicateModal);
  document.getElementById("duplicate-modal-cancel-btn").addEventListener("click", closeDuplicateModal);
  document.getElementById("duplicate-modal-confirm-btn").addEventListener("click", confirmDuplicateModal);
  document.getElementById("duplicate-modal-name").addEventListener("keydown", (e) => {
    if (e.key === "Enter") confirmDuplicateModal();
  });

  document.getElementById("bulk-delete-btn").addEventListener("click", deleteSelectedCircuits);

  document.getElementById("new-program-btn").addEventListener("click", openProgramModal);
  document.getElementById("program-modal-close-btn").addEventListener("click", closeProgramModal);
  document.getElementById("delete-program-close-btn").addEventListener("click", closeDeleteProgramModal);
  document.getElementById("delete-program-cancel-btn").addEventListener("click", closeDeleteProgramModal);
  document.getElementById("delete-program-confirm-btn").addEventListener("click", confirmDeleteProgram);
  document.getElementById("program-modal-cancel-btn").addEventListener("click", closeProgramModal);
  document.getElementById("program-modal-save-btn").addEventListener("click", saveProgram);
  document.getElementById("builder-filter-btn").addEventListener("click", toggleBuilderFilters);
  document.getElementById("builder-close-btn").addEventListener("click", closeBuilder);
  document.getElementById("builder-cancel-btn").addEventListener("click", closeBuilder);
  document.getElementById("builder-save-btn").addEventListener("click", saveCircuit);
  document.getElementById("builder-is-benchmark").addEventListener("change", (e) => {
    document.getElementById("builder-benchmark-select-wrap").style.display = e.target.checked ? "" : "none";
  });

  document.getElementById("exercise-search").addEventListener("input", renderExerciseLibrary);
  document.getElementById("new-exercise-btn").addEventListener("click", openExerciseModal);
  document.getElementById("exercise-modal-close-btn").addEventListener("click", closeExerciseModal);
  document.getElementById("exercise-modal-cancel-btn").addEventListener("click", closeExerciseModal);
  document.getElementById("exercise-modal-save-btn").addEventListener("click", saveExercise);
  document.getElementById("workout-template-btn").addEventListener("click", downloadWorkoutTemplate);
  document.getElementById("export-programs-btn").addEventListener("click", exportAllPrograms);
  document.getElementById("import-programs-btn").addEventListener("click", () => {
    document.getElementById("import-programs-input").click();
  });
  document.getElementById("import-programs-input").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    // Cleared so picking the same file twice in a row still fires `change`.
    e.target.value = "";
    if (file) handleProgramImportFile(file);
  });
  document.getElementById("schedule-add-close-btn").addEventListener("click", closeScheduleAdd);
  document.getElementById("schedule-add-cancel-btn").addEventListener("click", closeScheduleAdd);
  document.getElementById("schedule-add-save-btn").addEventListener("click", confirmScheduleAdd);
  document.querySelectorAll("[data-schedule-kind]").forEach((btn) => {
    btn.addEventListener("click", () => setScheduleAddKind(btn.dataset.scheduleKind));
  });
  document.getElementById("workout-upload-btn").addEventListener("click", () => {
    // Structured only: the sheet is Week/Day/Variant, which a rolling program
    // has no use for — its workouts carry dates instead.
    const structured = PROGRAMS.filter((p) => p.scheduleType === "structured");
    if (!structured.length) { alert("No structured programs to import into."); return; }
    const names = structured.map((p, i) => `${i + 1}. ${p.name}`).join("\n");
    const pick = structured.length === 1 ? "1"
      : prompt(`Import workouts into which program?\n\n${names}\n\nEnter a number:`, "1");
    if (pick === null) return;
    const chosen = structured[Number(pick) - 1];
    if (!chosen) { alert("That wasn't one of the listed numbers."); return; }
    workoutUploadProgramId = chosen.id;
    document.getElementById("workout-upload-input").click();
  });
  document.getElementById("workout-upload-input").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleWorkoutUploadFile(file);
  });
  document.getElementById("workout-upload-close-btn").addEventListener("click", closeWorkoutUploadPreview);
  document.getElementById("workout-upload-cancel-btn").addEventListener("click", closeWorkoutUploadPreview);
  document.getElementById("workout-upload-confirm-btn").addEventListener("click", confirmWorkoutUpload);
  document.getElementById("exercise-template-btn").addEventListener("click", downloadExerciseTemplate);
  document.getElementById("exercise-upload-btn").addEventListener("click", () => document.getElementById("exercise-upload-input").click());
  document.getElementById("exercise-upload-input").addEventListener("change", (e) => {
    if (e.target.files[0]) handleExerciseUploadFile(e.target.files[0]);
  });
  document.getElementById("exercise-upload-close-btn").addEventListener("click", closeExerciseUploadPreview);
  document.getElementById("exercise-upload-cancel-btn").addEventListener("click", closeExerciseUploadPreview);
  document.getElementById("exercise-upload-confirm-btn").addEventListener("click", confirmExerciseUpload);

  document.getElementById("exercise-filter-btn").addEventListener("click", openExerciseFilterPopup);
  document.getElementById("exercise-filter-close-btn").addEventListener("click", closeExerciseFilterPopup);
  document.getElementById("exercise-filter-clear-btn").addEventListener("click", clearExerciseFilterCheckboxes);
  document.getElementById("exercise-filter-save-btn").addEventListener("click", saveExerciseFilters);
  document.getElementById("exercise-video-admin-close-btn").addEventListener("click", closeAdminExerciseVideo);

  document.getElementById("new-member-btn").addEventListener("click", openMemberModal);
  document.getElementById("member-modal-close-btn").addEventListener("click", closeMemberModal);
  document.getElementById("member-modal-cancel-btn").addEventListener("click", closeMemberModal);
  document.getElementById("member-modal-save-btn").addEventListener("click", saveMember);
  document.getElementById("invite-modal-send-btn").addEventListener("click", sendInvite);
  document.getElementById("invite-modal-close-btn").addEventListener("click", closeInviteModal);
  document.getElementById("invite-modal-cancel-btn").addEventListener("click", closeInviteModal);
  document.getElementById("member-modal-program").addEventListener("change", updateMemberProgramFields);

  document.getElementById("new-challenge-btn").addEventListener("click", openChallengeModal);
  document.getElementById("challenge-modal-close-btn").addEventListener("click", closeChallengeModal);
  document.getElementById("challenge-modal-cancel-btn").addEventListener("click", closeChallengeModal);
  document.getElementById("challenge-modal-save-btn").addEventListener("click", saveChallenge);
  document.getElementById("challenge-back-btn").addEventListener("click", closeChallengeDetail);
  document.getElementById("challenge-edit-btn").addEventListener("click", () => {
    if (selectedChallengeId) openEditChallengeModal(selectedChallengeId);
  });
  document.getElementById("member-bulk-message-btn").addEventListener("click", openBulkMessage);
  document.getElementById("member-bulk-group-btn").addEventListener("click", () => openBulkTarget("group"));
  document.getElementById("member-bulk-challenge-btn").addEventListener("click", () => openBulkTarget("challenge"));
  document.getElementById("bulk-target-close-btn").addEventListener("click", closeBulkTarget);
  document.getElementById("bulk-target-cancel-btn").addEventListener("click", closeBulkTarget);
  document.getElementById("bulk-target-add-btn").addEventListener("click", confirmBulkTarget);
  document.getElementById("member-bulk-deactivate-btn").addEventListener("click", () => setMemberStatus("inactive"));
  document.getElementById("member-bulk-reactivate-btn").addEventListener("click", () => setMemberStatus("active"));
  document.getElementById("bulk-message-close-btn").addEventListener("click", closeBulkMessage);
  document.getElementById("bulk-message-cancel-btn").addEventListener("click", closeBulkMessage);
  document.getElementById("bulk-message-send-btn").addEventListener("click", sendBulkMessage);
  document.getElementById("member-program-filter").addEventListener("change", renderMemberTable);
  document.getElementById("member-select-all").addEventListener("change", (e) => {
    document.querySelectorAll('[data-action="select-member"]').forEach((cb) => {
      if (e.target.checked) selectedMemberIds.add(cb.dataset.memberId);
      else selectedMemberIds.delete(cb.dataset.memberId);
    });
    renderMemberTable();
  });
  document.getElementById("member-bulk-clear-btn").addEventListener("click", () => {
    selectedMemberIds.clear();
    renderMemberTable();
  });

  document.getElementById("builder-library-search").addEventListener("input", renderBuilderLibraryList);

  document.querySelectorAll("[data-post-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      postFilter = btn.dataset.postFilter;
      document.querySelectorAll("[data-post-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderPosts();
    });
  });
});
