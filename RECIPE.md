# Herdr Workspaces

Herdr's sidebar turned Paseo-style: workspaces (colored, foldable folders) at the top, each holding its spaces from every machine, each space labelled with the machine it runs on. A workspace's + asks which machine to start a space on and opens it in that workspace's folder there. Spaces in no workspace follow under their machine's header. Every space shows its agents under its name.

![Herdr Workspaces](preview.png)

## What you see

- **The sidebar** is Herdr's own (`sheet-side`, 0.1.20): its search field and buttons on top, then Spaces and Agents, drawn by this mod (`props.part` `spaces` and `agents`), then its footer.
- **Rows** are `ROW` (23px, `folders.js`) for a space, a workspace and an agent; a worktree, a machine's header, an agent's tab under its space, a helper and an Agents heading are 2 less.
- **The Spaces header**: "Spaces" in `dim` 11.5px (with the machine filter on, the machine's name after it in `accent`), then a server button (the machine filter, `accent` while it filters), a folder-plus button (a new workspace) and a + (a new space in no workspace).
- **The list, top to bottom**: every workspace in its order, each followed by its spaces (from any machine) when unfolded; then the spaces in no workspace. With only this computer known, those follow bare; otherwise each machine (this computer first, then the others by name) gets its header with its unfiled spaces, or "New space there" when it has none.
- **A workspace's row** (indent 8px): its own icon when it has one (15px, 18px when spaces show letters), else a 15px folder icon in its color, an outline, filled (`folder-filled.svg`) while it's folded with spaces inside (one of `ansi6 ansi3 ansi4 ansi5 ansi2 ansi1`, a `#rrggbb` of its own, or grey; an 18px tile with a white folder when spaces show letters), the name in 15px semibold `foreground`, when folded the marks of its agents (needs you, done, working, idle, frozen; at most 8, then "+N"), a `dim` "+" and a chevron (down open, right folded).
- **A space's row** (indent 26px in a workspace, 8px outside): its 9px colored square (or letter or leading emoji) in its workspace's color when that has one, else its own; its name; ahead/behind arrows; in a workspace, a **host label**; then its agents:
  - The host label: a 16px-tall pill, 5px across, `rounded(4)`, its color at 18% behind 10.5px medium text in its color, holding a 10px icon (`monitor.svg` for this computer, `server.svg` for another) and the machine's name (this computer's `hostname`). The color is one of the palette's six, picked by a hash of the name (`h = h * 31 + codePoint`, mod 6), so a machine keeps it. It fades with a quiet space.
  - One agent: its name after the space's, `dim`, after a "·", and its mark at the end: a ring idle, a spinner working, a dot done, "!" needs you.
  - Two or more: a chevron that folds them away (folded, it shows their marks), and under the space a row per agent tab: the program's 13px icon (an SVG icon in the workspace's color in a colored one), the tab's label and its mark.
- **A quiet space** (no agent in it changed state for a day): its square grey at 0.6, its name `between(dim, chrome, 0.3)`, an idle agent's mark a snowflake. Only while the layout option `quiet_spaces` isn't off.
- **The space in front** has a lighter selection: Herdr's `selected` veil 1.8 times as thick, or a solid `selected` 8% toward `foreground`.
- **A machine's header** lies on a band, `accent` at 7%, its icon on a 16px tile of `accent` at 22%, with a + (a new space there, in no workspace), a connection dot and a chevron.
- **The host picker** (popup, 280px wide): "New space in <workspace> on…" in `dim` 11.5px, then a 40px row per machine: its icon (monitor or server), its name, and under it in 11px the start folder it will use there, or "no start folder set" in `dim`.
- **A workspace's menu** (right-click): seven color dots (the current one checked; an eighth for a color of its own), "New space here", "Edit workspace…", "Delete workspace".
- **Edit workspace**, a dialog 480px wide: Name; Icon with the saved icon beside it; Color with a swatch and "From icon"; "Start new spaces in" with a line per machine (110px label with its icon, then its field; "Choose…" on this computer's); "Collect spaces from"; Cancel and Save.
- **Agents**: Herdr's Agents list with rows `ROW` tall, grouped Needs you, Done, Working, Idle, each with how long since the agent last changed state, tinted with its space's workspace color.

## How it behaves

- A workspace's + and "New space here": with only this computer reachable, start the space right away; otherwise open the host picker. The machines offered are this computer and every machine in `machines()` whose layout isn't `unavailable`. Picking one runs `space.new {machine, folder}` with the workspace's start folder for that machine (`~` made that machine's `$HOME` with one `sh` there), and the first space that then appears on that machine goes in the workspace (Herdr returns no id).
- The picker and the workspace menu stay open until `space.new` has been sent, then close: Herdr cancels a popup's pending work when it closes, which would drop the `$HOME` lookup.
- A space's workspace: the one it was dragged into (by its id as Herdr gives it, `machine/id` for a remote space); "" (dragged out) keeps it out; otherwise the workspace whose rules match deepest into the folder its first terminal works in, on whichever machine (`~/code/client` beats `~/code`; on a tie the first wins). A worktree goes with its checkout's space.
- Rules, comma-separated, each take a folder and everything in it: starting with `/` or `~` they're paths (`~` is any home: `/home/x`, `/Users/x`, `/root`), otherwise a folder name at any depth; `*` is any one folder name. While the rules are empty or the same as the start folders, they follow the start folders, all of them, joined with ", ".
- The name follows the first start folder's last part while it's "New workspace", empty or already that part; typing a name stops that.
- Click a workspace to fold it. Press on a space and release on a workspace to file it there; on another space to put it in that space's workspace (and, on the same machine, at its place with `space.move`: Herdr keeps each machine's spaces in their own order); anywhere else in the list to take it out. Press on a workspace and release on another to reorder.
- `alt-down` / `alt-up` and `ctrl-shift-pagedown` / `pageup` show the space below or above in the order the list draws them, skipping folded ones, wrapping round.
- When the space in front closes, the space shown above it in the list comes in front.
- A space made any other way (Herdr's keys, the palette, a script) that comes up in front within 3 seconds, on the same machine as the space in front before it and the only new one then, goes in that space's workspace and right after it in Herdr's order.
- The machine filter (shared `herdr-workspaces.filter`) leaves only the chosen machine's spaces (and the VMs under it) in the list and the Agents list; the workspaces stay, with only those spaces in them. Filtered to a connected machine, its own header goes (the Spaces heading names it).
- Every change is shown at once (shared `herdr-workspaces`) and written to `~/.config/herdr-workspaces.json` on this computer through a temp file; it's read again every 15 seconds while the window is visible, and a file whose `at` is newer than what's shown wins.
- When each agent last changed state is kept in the Agents part's localStorage and shared with the Spaces part (`herdr-workspaces.changed`), which greys a space where nothing changed for a day.

## Built from

- **Mod** `mods/herdr-workspaces/`, from Herdr Space Folders (itself a `mod.clone` of Herdr's `sheet-side` 0.1.20):
  - `folders.js`: the one workspace list (`{ list: [{ id, name, color, icon, paths, match, folded }], of: { spaceId: workspaceId }, at }`, `paths` keyed by machine, `""` for this computer), `folderOf`, rules, `newSpaceIn(id, machine)`, `startInFolder`, `hostChoices`, `fileSpace`, the machine filter.
  - `spaces.js`: `grouped` (workspaces, then `loose`), `show`, `folderHead`, `machineSection`, `row`, `hostTag`, `hostColor`; worktrees, git and machine code from `sheet-side`.
  - `folder-views.js`: `FolderMenu`, `HostMenu` and `FolderEdit`, overlays of the same mod (props `folderMenu`, `hostMenu`, `edit` / `fresh`); `choose` closes a menu only after its action's promise.
  - `main.js` (parts and overlays), `agents.js`, `menus.js`, `machine-filter.js`, `sidebar.js`, `icons.js` and `fetch-icon` (folder icons: `curl`, `file`, ImageMagick), `snowflake.svg`, `folder-filled.svg`.
- **Layout** `layouts/herdr-workspaces.json`, title "Workspaces": Herdr's `main` 0.1.20 with the `spaces` and `agents` blocks' mod set to `herdr-workspaces` (props `part`), and a `quiet_spaces` switch.
- **Keys** `keys.json`: a `layout:herdr-workspaces` section binding the next/previous space keys to `herdr-workspaces.next` and `.prev`, which the mod's `nextCommand()` loop turns into `space.select {id}`.
- **herdr**: `spaces`, `panes`, `agents`, `machines`, `run` (`space.new`, `space.move`, `space.select`, `tab.select`), `openOverlay`, `closeOverlay`, `props`, `shared` / `setShared`, `exec` (with `on`), `hc` (`machine ls`), `pickFolder`, `home`, `appHome`, `nextCommand`, `layoutOptions`.
- **Programs**: `sh`, `git`, `hostname` (once), `curl` and `magick` for icons.
- **Icons**: Herdr's own in `mods/workspace-chrome/` (folder, folder-plus, server, monitor, chevrons, plus, spinner).

## Watch out

- Herdr cancels a popup's pending work when it closes. A menu that closes first and then awaits (the `$HOME` lookup for a `~` start folder on another machine) never starts the space. Close after the action.
- `space.new` doesn't expand `~` in `folder`: it fails with "cannot start /bin/bash". Expand it on the target machine first.
- `space.new` with no folder starts in the focused terminal's folder when that terminal is on the same machine, else in the machine's home: "no start folder" doesn't mean home.
- The 15-second refresh and the git checks only run while `window().visible`; on Wayland that's false while Herdr is on another workspace. A file edited from outside shows once the window is back, or after the mod restarts (a layout switch).
- `space.move` stays inside a machine's block: dropping a space on another machine's space files it but can't move it there.
- Herdr doesn't reload a mod from a symlinked folder when a file changes; recreate the link (or restart Herdr).
- Space ids are per machine: remote spaces show as `machine/id`, and `of` keeps them that way.
- Workspaces live on the computer running Herdr; a second screen connected to the same machines has its own.
- Herdr's own `space.next` and `space.prev` follow Herdr's order, not the list's: the keys must name the mod's commands, and those reach only a shown copy.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/herdr-workspaces` passes and `herdr-app status` shows no errors on the `herdr-workspaces` layout.
- The sidebar starts with the workspaces; a space on another machine in a workspace shows that machine's name on a colored label, a space on this computer its hostname.
- With another machine connected, a workspace's + opens the host picker listing this computer and that machine with each one's start folder; picking the other machine starts a space there in that folder, and it shows in the workspace.
- A workspace whose rules match `~/code/api` collects a space working in `~/code/api` on any machine.
- Edit workspace shows a start-folder line per reachable machine; saving writes `paths` to `~/.config/herdr-workspaces.json`.
- Dragging a space onto a workspace files it; dragging it out puts it under its machine's header; dragging a workspace reorders them.
- `herdr-app do herdr-workspaces.next` from the last space of a workspace shows the first space of the next one.
- Filtering to one machine leaves the workspaces with only that machine's spaces in them.
- Closing the space in front shows the space above it in the list.
