# Herdr Space Folders

![Herdr Space Folders: folders in the sidebar, and what every agent in them is doing](social.png)

Folders for the sidebar of the [Herdr](https://herdr.dev) desktop app. Drag spaces into colored folders, fold the ones you're not working on, start new spaces right inside a folder, and let folders collect the spaces of a project by themselves. Every space shows what its agents are doing, right under its name.

![Space folders in the sidebar, with the agents of each space](preview.png)

- **Folders in the sidebar.** A folder has a name and a color, and folds away. A folded folder still shows when an agent in it is done or needs you.
- **Agents under their space.** A space with one agent shows that agent's name after its own, and its status at the end of the row: a ring while it works, a dot when it's done, a `!` when it needs you. A space with more agents lists them under its name, each with its own name and status, and a chevron folds them away. A tab named after its program (`claude`, as scripts often name it) counts as unnamed, so it shows what the agent is working on.
- **Quiet spaces fall away.** A space where nothing happened for a day goes grey, and its idle agent shows a snowflake instead of a ring. The space you're in stands out a step lighter.
- **Drag and drop.** Drop a space on a folder to file it, on a space to put it there and in that space's folder, or below the list to take it out. Drag folders to put them in order.
- **New spaces in a folder.** A folder's **+** (or **New space here**) opens a space in the folder's start folder, already in the folder. A space you make with Herdr's new-space keys (or the palette) goes right under the space you're in, in its folder, instead of at the bottom. The **+** at the top of the list and on a machine's header still make one in no folder.
- **Smart folders.** A folder collects the spaces working in folders that match its rules: `wbso-ai` (a folder name anywhere), `~/code/client-*` (a path, `*` for one folder name). When several folders match, the most specific rule wins: with `~/projects` on one folder and `~/projects/client` on another, spaces in `~/projects/client` go to the second. What you drag yourself goes first.
- **Machines in a folder.** A folder on this computer can take in another machine as well, with its header and its spaces: a rule that matches the machine's name (`vm-*`) or the folder one of its spaces works in puts it there, so throwaway VMs for a project land in that project's folder by themselves. A machine's header sits on a band of its own, so you see where its spaces start.
- **Keys that follow the list.** Option up and down (and Herdr's other next/previous space keys) go to the space above or below in the list as it shows, folders and all, past folded folders. Close the space you're in and you land on the one above it in the list.
- **The same everywhere.** Folders are saved in the home of the machine the spaces run on (`~/.config/herdr-space-folders.json`), so every screen that connects to that machine shows the same folders.
- **Everything Herdr's sidebar already does.** It's Herdr's own sidebar with folders added: worktrees under their repo, ahead/behind, a group per machine, colors, the right-click menus, and the Agents list, with rows as tall as the spaces' and ages that survive a restart of Herdr.

![Editing a folder](edit.png)

Right-click a folder to color it, open a new space in it, edit it or delete it. **Edit folder…** sets its name, the folder new spaces start in (**Choose…** opens the system's folder picker) and the rules it collects spaces with.

## Install

Clone this repository and link the mod into Herdr's home:

```sh
git clone https://github.com/jankeesvw/herdr-space-folders.git ~/Documents/github.com/jankeesvw/herdr-space-folders
ln -s ~/Documents/github.com/jankeesvw/herdr-space-folders/mods/sheet-folders ~/.config/herdr-app/mods/sheet-folders
cp ~/Documents/github.com/jankeesvw/herdr-space-folders/layouts/main-folders.json ~/.config/herdr-app/layouts/
herdr-app do layout.switch --name main-folders
```

`main-folders` is Herdr's own `main` layout (0.1.20) with its Spaces and Agents pointed at this mod. `ctrl-shift-l` switches back to any other layout.

Then add the `layout:main-folders` section of this repository's `keys.json` to `~/.config/herdr-app/keys.json`. Without it, `alt-up` and `alt-down` stay Herdr's own `space.prev` and `space.next`, which go by the order Herdr keeps the spaces in, not the order of the folders.

Herdr doesn't notice changes inside a symlinked mod folder, so after a `git pull` restart Herdr (or make the link again) to load the new version.

### Your own layout

In a layout of your own built on Herdr's `main`, point the Spaces and Agents blocks of the sidebar at this mod:

```json
{ "id": "spaces", "type": "block", "size": { "weight": 1 }, "min": 90, "content": { "mod": "sheet-folders", "props": { "part": "spaces" } } },
{ "id": "agents", "type": "block", "size": { "weight": 1 }, "min": 90, "content": { "mod": "sheet-folders", "props": { "part": "agents" } } }
```

and give `keys.json` the same keys in a section named after that layout, `layout:<name>`.

### Herdr's older layouts

For a layout with a spaces list of its own instead of the sidebar, link `mods/space-folders` and point its spaces block at it. It shows the same folders, without the agents under their space:

```json
{ "id": "spaces", "type": "block", "size": { "weight": 1 }, "min": 90, "content": { "mod": "space-folders" } }
```

Its keys are `space-folders.next` and `space-folders.prev`.

## How folders are kept

Each machine's folders live in `~/.config/herdr-space-folders.json` in that machine's home: the folders in order (name, color, start folder, rules, folded) and which space went in which folder, by the id that machine knows the space by. A change shows at once and is written to the machine right away; changes from another screen come in within 15 seconds.

When each agent last changed what it was doing is kept in the mod's own storage, so the ages in the Agents list, and which spaces have gone quiet, survive a restart of Herdr.

## License

MIT (`LICENSE`). The mods started as copies of the sidebar (`sheet-side`) and the spaces list (`spaces`) that ship with [Herdr](https://herdr.dev); that code keeps Herdr's Apache License 2.0 (`LICENSE-APACHE`).
