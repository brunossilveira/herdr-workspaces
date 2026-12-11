// Folders for the spaces list, Paseo-style: folders come first, and a folder holds spaces from any
// machine. They live in one file on this computer: { list: [{ id, name, color, icon, paths, match,
// folded }], of: { spaceId: folderId }, at }. `paths` gives the folder new spaces start in on each
// machine ("" is this computer); `of` keys are space ids as Herdr gives them ("vm/sp…" for another
// machine's). While this runs, shared state holds them, so the sidebar, a folder's menu and its edit
// dialog see a change at once. A folder's color is its spaces' color too (see foldered in
// spaces.js); its icon (icons.js) takes the place of the folder glyph.

import { spaces, run, exec, shared, setShared, openOverlay, machines } from "herdr";

export const MOD = "space-folders";
export const NEW_FOLDER = "New folder";
export const URGENT = ["blocked", "done", "working"];
// The color each space in a colored folder shows, by space id, as the spaces list draws it: the
// agents list tints those spaces' agents with it.
export const FILLS = "space-folders.fills";

// The machine filter: only one machine's spaces and agents, with the machines under it (its VMs).
// Shared FILTER is null (or absent) for every machine, "" for this computer, else a machine's
// name. Shared HOSTS, kept by the spaces list from `hc machine ls`, gives each machine that runs
// under another that one's name ("" for this computer).
export const FILTER = "space-folders.filter";
export const HOSTS = "space-folders.hosts";

// The machine another runs under: the one its hop or jump host goes through
// (`hc-mirror-machines hop framework …`, `ssh -J framework …`), or this computer ("") for a VM on
// its libvirt network (192.168.122.x); undefined for a machine that stands on its own.
export function hostOf(m) {
  const t = m.target ?? "";
  const via = / hop (\S+) /.exec(t) ?? /(?:\s-J\s*|ProxyJump=)(\S+)/.exec(t);
  if (via) return via[1].replace(/^.*@/, "").replace(/:\d+$/, "");
  return m.via && /@192\.168\.122\.\d+(\s|$)/.test(t) ? "" : undefined;
}

// The machine filtered to: undefined when the filter is off, null for this computer, else its name.
export function filterMachine() {
  const f = shared(FILTER);
  return f === null || f === undefined ? undefined : f || null;
}

// Whether a machine (null: this computer) shows under the filter: the one chosen, and those under it.
export function machineShown(name) {
  const f = shared(FILTER);
  if (f === null || f === undefined) return true;
  const n = name ?? "";
  return n === f || (shared(HOSTS) ?? {})[n] === f;
}

// An agent's machine is its address's prefix ("vm-x/t3"); a bare address is this computer's.
export const agentShown = (a) => machineShown(a.address.includes("/") ? a.address.split("/")[0] : null);
const FILE = "~/.config/herdr-workspace-folders.json";
const STATE = "workspace-folders";
const NEW = "workspace-folders.new";
export const folders = () => shared(STATE) ?? { list: [], of: {} };
// A machine's key in a folder's paths: "" for this computer.
export const hostKey = (machine) => machine ?? "";

// A row's height in the open lists: a space, a folder or an agent; a worktree, a machine's header,
// a helper and an agents heading are 2 less. The spaces list and the agents list both use it.
export const ROW = 23;

// Left padding of a row: 8 at the top, a step of 18 under a folder.
const STEP = 18;
export const indent = (folder) => 8 + (folder ? STEP : 0);

// Where a space is now: its first terminal's live folder, else where it was made.
const placeOf = (s, ps) => {
  const tabs = new Set((s.tabs ?? []).map((c) => c.id));
  return ps.find((p) => tabs.has(p.tab) && p.cwd)?.cwd || s.folder;
};

// The file, read again; a newer copy here (a save on its way) wins.
export async function refreshFolders() {
  const r = await exec("sh", ["-c", `cat ${FILE} 2>/dev/null`]);
  let read;
  try {
    const d = JSON.parse(r.stdout);
    read = { list: d.list ?? [], of: d.of ?? {}, at: d.at ?? 0 };
  } catch { return; }
  const now = shared(STATE);
  if (!now || read.at > now.at) setShared(STATE, read);
}

export function saveFolders(data) {
  const next = { list: data.list, of: data.of, at: Date.now() };
  setShared(STATE, next);
  exec("sh", ["-c", `mkdir -p ~/.config && printf '%s\\n' "$1" > ${FILE}.tmp && mv ${FILE}.tmp ${FILE}`, "sh", JSON.stringify(next)])
    .catch(() => null);
}

// A machine's home, asked once, for a start folder written with "~".
const homes = {};
async function expand(machine, path) {
  if (!path?.startsWith("~")) return path;
  homes[hostKey(machine)] ??= (await exec("sh", ["-c", 'printf %s "$HOME"'], { on: machine })).stdout.trim();
  return homes[hostKey(machine)] + path.slice(1);
}

// The machines a folder's + offers: this computer, then the others Herdr can reach now, by name.
export function hostChoices() {
  return [null, ...machines().filter((m) => m.name && m.layout !== "unavailable").map((m) => m.name).sort()];
}

// The folder's + and "New space here": straight to the only machine there is, else a menu of
// machines to start it on.
export function startInFolder(id) {
  const hosts = hostChoices();
  if (hosts.length === 1) newSpaceIn(id, null);
  else openOverlay({ mod: MOD, kind: "popup", width: 280, props: { hostMenu: id } });
}

// A new space, on `machine` (null: this computer), in the folder `id` (null: none) and in the
// folder's start folder for that machine. Herdr names no id back, so the list gives the first space
// that appears on that machine its folder (see SpaceList.adopt). With no folder, machine undefined
// (the Spaces heading's +) leaves the machine to Herdr.
export async function newSpaceIn(id, machine) {
  setShared(NEW, { machine: machine ?? null, id, before: spaces().map((s) => s.id), until: Date.now() + 60000 });
  const path = id && folders().list.find((f) => f.id === id)?.paths?.[hostKey(machine)];
  const folder = path ? await expand(machine, path).catch(() => null) : null;
  run("space.new", { ...(machine === undefined ? {} : { machine: machine ?? "" }), ...(folder ? { folder } : {}) });
}

// The space a folder's + is waiting for, if any, and done waiting: see SpaceList.adopt.
export const pendingNew = () => shared(NEW);
export const clearPendingNew = () => setShared(NEW, null);

// A rule of "Collect spaces from" takes a folder and everything in it. "~" is any home, "*" any
// one folder name, and a rule starting with neither "/" nor "~" is a folder name at any depth.
export function rule(pattern) {
  const p = pattern.trim().replace(/\/+$/, "");
  if (!p) return null;
  const body = p.replace(/^~/, "\u0000").split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*")
    .replace("\u0000", "(?:/home/[^/]+|/Users/[^/]+|/root)");
  return new RegExp(`${/^[/~]/.test(p) ? "^" : "(?:^|/)"}${body}(?:/|$)`);
}

// How deep into the path a folder's rules reach: 0 when none match. A rule that takes
// ~/code/client wins over one that takes ~/code; a bare "*" reaches least but still counts.
const reach = (f, path) => !path ? 0 : Math.max(0, ...(f.match ?? "").split(",").map((p) => {
  const m = rule(p)?.exec(path);
  return m ? 1 + m.index + m[0].replace(/\/$/, "").length : 0;
}));

// The folder whose rules reach deepest; the first one on a tie.
function deepest(list, score) {
  let best = null, most = 0;
  for (const f of list) { const n = score(f); if (n > most) { best = f; most = n; } }
  return best?.id ?? null;
}

// Where a space goes: where it was dragged (or "" for out of every folder), else the folder whose
// rules reach deepest into the folder it works in, on whichever machine.
export function folderOf(s, { list, of }, ps) {
  const id = of[s.id];
  if (id !== undefined) return list.some((f) => f.id === id) ? id : null;
  return deepest(list, (f) => reach(f, placeOf(s, ps)));
}

// A new folder is made only when its dialog is saved; cancelled, nothing's left.
export function newFolder() {
  openFolderEdit(`f${Date.now().toString(36)}`, true);
}

export function openFolderEdit(id, fresh = false) {
  openOverlay({ mod: MOD, kind: "dialog", width: 480, props: { edit: id, fresh } });
}

export function reorderFolders(from, to) {
  const f = folders(), list = [...f.list], i = list.findIndex((x) => x.id === from), j = list.findIndex((x) => x.id === to);
  if (i < 0 || j < 0) return;
  list.splice(j, 0, ...list.splice(i, 1));
  saveFolders({ ...f, list });
}

// One of the spaces' colors, or null for grey.
export function paintFolder(id, color) {
  const f = folders();
  saveFolders({ ...f, list: f.list.map((x) => x.id === id ? { ...x, color } : x) });
}

export function toggleFolder(id) {
  const f = folders();
  saveFolders({ ...f, list: f.list.map((x) => x.id === id ? { ...x, folded: !x.folded } : x) });
}

export function deleteFolder(id) {
  const f = folders();
  saveFolders({ list: f.list.filter((x) => x.id !== id), of: Object.fromEntries(Object.entries(f.of).filter(([, v]) => v !== id)) });
}

// A space put in a folder (or, with null, out of one). Out of a folder its rules would put it in,
// it stays out ("").
export function fileSpace(spaceId, id, ps) {
  const s = spaces().find((x) => x.id === spaceId), f = folders();
  if (!s || (id && !f.list.some((x) => x.id === id))) return;
  const of = { ...f.of };
  if (id) of[s.id] = id;
  else if (folderOf(s, f, ps)) of[s.id] = "";
  else delete of[s.id];
  saveFolders({ ...f, of });
}

// A path's last folder name: "~/Projects/herdr/" gives "herdr"; "~" or "/" give "".
export const lastPart = (p) => {
  const part = p.trim().replace(/[\\/]+$/, "").split(/[\\/]/).pop() ?? "";
  return part === "~" ? "" : part;
};
