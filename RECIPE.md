# Herdr Space Folders

Herdr's sidebar with folders: colored, foldable folders above the loose spaces, filled by dragging or by rules on the folder a space works in, kept in a file in the home of the machine the spaces run on. Every space shows its agents under its name.

![Herdr Space Folders](preview.png)

## What you see

- **The sidebar** is Herdr's own (`sheet-side`, 0.1.20): its search field and buttons on top, then Spaces and Agents, drawn by this mod (`props.part` `spaces` and `agents`), then its footer.
- **Rows** are `ROW` (23px, `folders.js`) for a space, a folder and an agent; a worktree, a machine's header, an agent's tab under its space, a helper and an Agents heading are 2 less.
- **The Spaces header**: "Spaces" in `dim` 11.5px (with the machine filter on, the machine's name after it in `accent`), then a server button (the machine filter, `accent` while it filters), a folder-plus button and Herdr's + (a new space).
- **The machine filter's popup**: "All machines" (layers icon) over a line, "This computer" (monitor), then every machine that runs under no other (server), each with "N VMs" for the machines under it and a check on the one chosen. Up, down and Enter choose; Esc closes.
- **Per machine** (a header per machine once another one is known, as in Herdr's list; each header outside a folder gets a folder-plus next to its +): the machine's folders in their order, each followed by its spaces when unfolded, then the spaces in no folder.
- **A folder's row**: its own icon when it has one (15px, 18px when spaces show letters; an image, or text such as an emoji), else a 15px folder icon in the folder's color (one of the space avatars' six theme colors, `ansi6 ansi3 ansi4 ansi5 ansi2 ansi1`, a `#rrggbb` of its own, or grey; an 18px tile with a white folder when spaces show letters), the name, when folded the marks of its agents side by side (needs you, done, working, idle, frozen; at most 8, then "+N"), a `dim` "+" and a chevron (down open, right folded).
- **A space's row**: its 9px colored square (or its letter or leading emoji) in its folder's color when the folder has one (also for the spaces of a machine a colored folder takes in), else its own, its name, and its agents:
  - one agent: the agent's name after the space's, `dim`, after a "·" (the space's name then keeps its own width, up to 200px, instead of the 48px minimum), and the agent's mark at the end of the row: a ring idle, a spinner working, a dot done, "!" needs you;
  - two or more: a chevron that folds them away (folded, it shows their marks), and under the space a row per agent tab: the program's 13px icon (an SVG icon in the folder's color in a colored folder), the tab's label and its mark.
  - A tab's label is its agent's live title unless a person named the tab; a tab named after its program (`claude`, the program's key, or "Claude Code") counts as unnamed. A label that says no more than the space's name, the program's or a tab number isn't shown after the space.
- **A quiet space** (no agent in it changed state for a day): its square grey at 0.6, its name `between(dim, chrome, 0.3)`, and an idle agent's mark a snowflake (`snowflake.svg`, status "frozen"). Only while the layout option `quiet_spaces` isn't off: a switch in `main-folders.json`, on by default, and a layout that doesn't declare it keeps quiet spaces.
- **The space in front** has a lighter selection: Herdr's `selected` veil 1.8 times as thick, or a solid `selected` 8% toward `foreground`.
- **A machine's header** lies on a band, `accent` at 7%, its icon on a 16px tile of `accent` at 22%, in medium weight.
- **A machine in a folder** (a folder on this computer whose rules take it in): the machine's header, indented to 26px like the folder's spaces and without a folder-plus, then its folders and spaces a step further in like under a folder, at 44px. It no longer has a group of its own below, and once every other machine is in a folder the "This computer" header goes too.
- **While dragging**: a space over a folder gives the folder an `accent` border on `selected`; a dragged folder goes half transparent and a 2px `accent` line shows where it lands; a space dragged out of a folder shows a drop zone under the list.
- **A folder's menu** (right-click): seven color dots (the current one checked; an eighth for a color of its own), "New space here", "Edit folder…", "Delete folder".
- **Edit folder**, a dialog: Name; Icon, with the saved icon beside it; Color, a `#rrggbb`, with a swatch and, when the folder has an icon, "From icon"; "Start new spaces in" with "Choose…" on this computer; "Collect spaces from" with a hint; Cancel and Save.
- **Agents**: Herdr's Agents list with rows `ROW` tall, grouped Needs you, Done, Working, Idle, each with how long since the agent last changed state. An agent whose space is in a colored folder has its SVG icon in that color.

## How it behaves

- Click a folder to fold or unfold it. Press on a space and release on a folder to file it there; on another space to move it to that place (`space.move`) and into that space's folder; anywhere else in the list to take it out of its folder. Press on a folder and release on another to reorder: down puts it after, up before. Only within a machine.
- Click an agent's tab under a space to show that tab (and its space); right-click opens Herdr's tab menu. The chevron on a space folds its agents' tabs; which spaces are folded is kept (`tabs.folded`).
- `alt-down` / `alt-up` (and `ctrl-shift-pagedown` / `pageup`, `ctrl-space shift-n` / `shift-p`) show the space below or above the one in front, in the order the list draws them: through each folder and the machines in it, then the loose spaces, then the next machine. Spaces in a folded folder or machine are skipped; past the last space it goes round to the first. When the space in front is folded away, it steps from where that space would be.
- When the space in front closes, the space shown above it in the list comes in front (the one below when it was at the top), instead of the one Herdr picks by its own order. Spaces in folded folders are skipped.
- A space's folder: the one it was dragged into; "" (dragged out) keeps it out; otherwise the folder whose rules match deepest into the folder its first terminal works in (`~/code/client` beats `~/code`; on a tie the first folder wins). A worktree goes with its checkout's space.
- A machine goes in the first folder on this computer whose rules match its name or the folder one of its spaces works in; a rule like `vm-*` matches a name the way it matches a folder name.
- Rules, comma-separated, each take a folder and everything in it: starting with `/` or `~` they're paths (`~` any home: `/home/x`, `/Users/x`, `/root`), otherwise a folder name at any depth; `*` is any one folder name.
- A folder's + and "New space here" run `space.new` with the start folder (`~` made the machine's `$HOME`) and the machine; the first space that then appears on that machine goes in the folder (Herdr returns no id).
- A space made any other way (Herdr's `space.new` keys, the palette, a script) that comes up in front within 3 seconds goes right under the space in front before it, when it's on the same machine and the only new space then: in the folder that space showed in, and after it in Herdr's order (`space.move`), which the list keeps inside a folder. Spaces of a machine coming in don't count. The list's own + and a machine's + make one in no folder: the first new space after them is left alone.
- Choosing a start folder while the rules are empty (or the same as it) sets the rules to it too.
- The machine filter (shared `space-folders.filter`: null every machine, "" this computer, else a machine's name) leaves the chosen machine and the machines under it, in the spaces list and the Agents list (and its count). A machine runs under another when its hc target hops or jumps through it (` hop framework `, `-J host`, `ProxyJump=host`), and under this computer when it's a `--via` machine on 192.168.122.x (libvirt's network); the spaces list keeps that in shared `space-folders.hosts` from `hc machine ls`. The chosen machine shows without its header (the Spaces heading names it): its folders and spaces at the top level, the machines under it in its folders whose rules take them, the rest after with their headers; not connected (or being reconnected), it keeps its header. With this computer filtered away, its folders go too. While filtering, the header's folder-plus and + make a folder and a space on the chosen machine. Agents' ages are still kept for every agent. A filter that leaves nothing shows "Nothing on … · Show all". `space-folders.machines` (a mod command) steps All, This computer, then each machine.
- A folder's icon: a URL, a website (`wbso.ai`: its apple-touch-icon, else its rel=icon, else `/favicon.ico`) or a file (`~`, `/`) is an image; anything else is drawn as text. `fetch-icon` gets an image once into `~/.config/herdr-app/data/space-folders/icons/<hash>.png` (or `.svg`), the largest picture of an .ico, and shared `space-folders.icons` maps each source to its file. Until then, or when it fails (tried again after a minute), the folder glyph shows.
- A folder's color is typed as `#rrggbb` (or `#rgb`) in its dialog; left empty, the menu's color stays. "From icon" fills in the color most of its icon is (`fetch-icon --color`: the pixels at least half opaque, brought down to six colors, the most common).
- While drawing, the list puts the color each space takes from a folder in shared `space-folders.fills` (space id to color, written only when it changes); the Agents part tints those spaces' agents with it.
- While a folder's name is still "New folder" (or empty, or the start folder's last part), it follows the start folder's last part, typed or chosen: `~/Projects/herdr/` names it `herdr`. Typing a name of its own stops that.
- Every change is shown at once (shared `space-folders`, per machine, `""` for this computer) and written to `~/.config/herdr-space-folders.json` on that machine (`exec sh` with `on`, through a temp file). Every 15 seconds each connected machine's file is read again; a file whose `at` is newer than what's shown wins.
- When each agent last changed state is kept in the Agents part's localStorage (`agents.changed`, address to state and time) and shared with the Spaces part (`space-folders.changed`), which greys a space where nothing changed for a day. Herdr's own times start again at every restart; this record doesn't. The first time, it takes the ages Herdr's own `sheet-side` kept.

## Built from

- **Mod** `mods/space-folders/`: `mod.clone` of Herdr's `sheet-side` (0.1.20), so its sidebar, menus, git, worktree, machine and drag-to-reorder code is Herdr's. Added: folders (`folders.js`, `folder-views.js`, `foldered` and `folderHead` in `spaces.js`), the menu (overlay props `folderMenu, machine`) and the edit dialog (overlay props `edit, machine, fresh`) as modes of the same mod, a space's agents (`agentTabs`, `tabRows`, `soloName`), quiet spaces (`STALE`, `asShown`), machine bands, and in `agents.js` the kept ages and `programTab`.
- **Layout** `layouts/main-folders.json`: Herdr's `main` 0.1.20 with the `spaces` and `agents` blocks' mod set to `space-folders` (props `part`).
- **Keys** `keys.json`: a `layout:main-folders` section binding Herdr's next/previous space keys to `space-folders.next` and `space-folders.prev`. Drawing the list fills the spaces' order (shown or folded away) as it goes; the mod's `nextCommand()` loop steps through it and runs `space.select {id}`.
- **Machine filter** `machine-filter.js` (the popup, `cycleFilter`), `hostOf`, `machineShown` and `agentShown` in `folders.js`, and the filter in `grouped` (`spaces.js`) and `rows` (`agents.js`).
- **Folder icons** `icons.js` (drawing, the source-to-file map) and `fetch-icon` (sh: `curl`, `file`, ImageMagick's `magick`).
- **herdr**: `spaces`, `panes`, `agents`, `terminals`, `machines`, `run` (`space.new`, `space.move`, `space.select`, `tab.select`, `pane.focus`), `openOverlay`, `closeOverlay`, `props`, `shared` / `setShared` (`space-folders`, `space-folders.new`, `space-folders.changed`, `space-folders.icons`, `space-folders.fills`), `exec` (with `on`), `pickFolder`, `home`, `nextCommand`, `appHome`.
- **Icons**: Herdr's own, from `mods/workspace-chrome/` (folder, folder-plus, chevrons, plus, spinner), and `snowflake.svg` in the mod.

## Watch out

- There's no drag and drop between elements in mods: it's press on one, release on another, as Herdr's own tabs and spaces do.
- Herdr doesn't reload a mod from a symlinked folder when a file changes; recreating the link (or a restart) does.
- Herdr writes its own mods (`sheet-side`) again at every start: change the clone, never them.
- The Spaces and Agents parts are two copies of the mod with different props, so each has its own localStorage; what both need goes through shared state.
- An overlay opened while its mod reloads can come up late or not at all.
- Space ids are per machine: remote spaces show as `machine/id` here and are stored by their own id in that machine's file.
- Herdr's right-click menu on a space can't be extended without cloning it, so there's no "Move to folder" there: drag instead.
- Herdr's own `space.next` and `space.prev` go by the order it keeps the spaces in, which folders don't change, so they jump around the list: the keys have to name the mod's commands instead. Those reach only a copy that shows, so with the sidebar hidden they do nothing. The section is per layout: a layout of another name needs its own `layout:<name>` section.
- A theme's `selected` is usually a veil (`#rrggbbaa`): mixing it as an opaque color makes it white.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/space-folders` passes.
- The folder-plus button opens Edit folder for a new folder, which is made only on Save; Cancel leaves nothing behind.
- Dragging a space onto a folder files it; dragging it out puts it back; dragging a folder reorders the folders.
- A folder with a start folder opens its new spaces there, in the folder.
- Closing the space in front (`space.close`) shows the space above it in the list.
- `herdr-app do space.new` while a space in a folder is in front puts the new space right under it, in that folder; the list's + puts it in none.
- A rule such as `herdr-*` collects the spaces working in matching folders.
- `herdr-app do space-folders.next` from the last space of a folder shows the first space of the next folder, and from the last space in the list the first one.
- A space with one agent shows the agent's name and mark on its row; with two, both tabs show under it and fold with its chevron.
- A space whose agents last changed more than a day ago is grey, with a snowflake for its idle agent, also after a restart of Herdr.
- With **Quiet spaces** off under Settings › Look, that space shows like any other, with a ring for its idle agent; on again, it's grey at once.
- `~/.config/herdr-space-folders.json` changes with every edit, and another Herdr on the same machine shows the same folders.
- A folder with icon `wbso.ai` shows that site's favicon; with `🚀`, the rocket.
- The server button's popup lists this computer and the machines on their own; choosing one leaves only it and its VMs in Spaces and Agents, with its name in the Spaces heading; "All machines" brings everything back.
- A yellow folder makes its spaces' squares yellow and the Claude icons of their agents, under the space and in the Agents list; "From icon" on a folder with the wbso.ai icon fills in `#fbb734`.
