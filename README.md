# Herdr Space Folders

![Herdr Space Folders: folders in the sidebar, and what every agent in them is doing](social.png)

> **This branch (`paseo-folders`) puts folders above machines, as Paseo does.** There is one set of folders for the whole sidebar, kept on this computer in `~/.config/herdr-workspace-folders.json`. A folder holds spaces from every machine; one on another machine shows that machine's name on its row. Each folder has a start folder per machine, and its **+** asks which machine to run the new space on. Spaces in no folder follow under their machine's header. A machine no longer goes inside a folder. The upstream file `~/.config/herdr-space-folders.json` isn't read.

Folders for the sidebar of the [Herdr](https://herdr.dev) desktop app. Drag spaces into colored folders, fold the ones you're not working on, start new spaces right inside a folder, and let folders collect the spaces of a project by themselves. Every space shows what its agents are doing, right under its name.

![Space folders in the sidebar, with the agents of each space](preview.png)

- **Folders in the sidebar.** A folder has a name, a color and an icon, and folds away. A folded folder still shows when an agent in it is done or needs you.
- **Icons and colors that carry.** A folder's icon can be a website's favicon (`wbso.ai`), an image URL or file, or an emoji. Its color is one of the six, or a hex color of its own (**From icon** takes the one most of its icon is). Every space in a colored folder takes that color, and so do the icons of their agents, under the space and in the Agents list: Claude's mark turns the folder's yellow. A grey folder leaves its spaces their own colors.
- **Agents under their space.** A space with one agent shows that agent's name after its own, and its status at the end of the row: a ring while it works, a dot when it's done, a `!` when it needs you. A space with more agents lists them under its name, each with its own name and status, and a chevron folds them away. A tab named after its program (`claude`, as scripts often name it) counts as unnamed, so it shows what the agent is working on.
- **Quiet spaces fall away.** A space where nothing happened for a day goes grey, and its idle agent shows a snowflake instead of a ring. The space you're in stands out a step lighter. **Quiet spaces** under Settings › Look turns the greying off; a layout of your own gets that switch by copying the `quiet_spaces` option from `main-folders.json`.
- **Drag and drop.** Drop a space on a folder to file it, on a space to put it there and in that space's folder, or below the list to take it out. Drag folders to put them in order.
- **New spaces in a folder.** A folder's **+** (or **New space here**) opens a space in the folder's start folder, already in the folder. A space you make with Herdr's new-space keys (or the palette) goes right under the space you're in, in its folder, instead of at the bottom. The **+** at the top of the list and on a machine's header still make one in no folder.
- **Smart folders.** A folder collects the spaces working in folders that match its rules: `wbso-ai` (a folder name anywhere), `~/code/client-*` (a path, `*` for one folder name). When several folders match, the most specific rule wins: with `~/projects` on one folder and `~/projects/client` on another, spaces in `~/projects/client` go to the second. What you drag yourself goes first.
- **Machines in a folder.** A folder on this computer can take in another machine as well, with its header and its spaces: a rule that matches the machine's name (`vm-*`) or the folder one of its spaces works in puts it there, so throwaway VMs for a project land in that project's folder by themselves. A machine's header sits on a band of its own, so you see where its spaces start.
- **One machine at a time.** The server button next to the folder button shows just one machine: this computer or another, with the machines under it (the VMs it reaches through `hc-mirror-machines hop`, an ssh jump host, or on its own libvirt network). The Agents list follows it, and the Spaces heading says which machine it shows. **All machines** shows everything again; the `space-folders.machines` command steps through the choices for a key of your own.
- **Keys that follow the list.** Option up and down (and Herdr's other next/previous space keys) go to the space above or below in the list as it shows, folders and all, past folded folders. Close the space you're in and you land on the one above it in the list.
- **The same everywhere.** Folders are saved in the home of the machine the spaces run on (`~/.config/herdr-space-folders.json`), so every screen that connects to that machine shows the same folders.
- **Everything Herdr's sidebar already does.** It's Herdr's own sidebar with folders added: worktrees under their repo, ahead/behind, a group per machine, colors, the right-click menus, and the Agents list, with rows as tall as the spaces' and ages that survive a restart of Herdr.

![Editing a folder](edit.png)

Right-click a folder to color it, open a new space in it, edit it or delete it. **Edit folder…** sets its name, its icon, a color of its own, the folder new spaces start in (**Choose…** opens the system's folder picker) and the rules it collects spaces with.

An image icon is fetched once with `curl` and kept in `~/.config/herdr-app/data/space-folders/icons/`. A favicon.ico (or any other image but an SVG or a PNG) is turned into a PNG by ImageMagick (`magick`), which also finds the color for **From icon**.

## Install

Clone this repository and link the mod into Herdr's home:

```sh
git clone https://github.com/jankeesvw/herdr-space-folders.git ~/Documents/github.com/jankeesvw/herdr-space-folders
ln -s ~/Documents/github.com/jankeesvw/herdr-space-folders/mods/space-folders ~/.config/herdr-app/mods/space-folders
cp ~/Documents/github.com/jankeesvw/herdr-space-folders/layouts/main-folders.json ~/.config/herdr-app/layouts/
herdr-app do layout.switch --name main-folders
```

`main-folders` is Herdr's own `main` layout (0.1.20) with its Spaces and Agents pointed at this mod. `ctrl-shift-l` switches back to any other layout.

Then add the `layout:main-folders` section of this repository's `keys.json` to `~/.config/herdr-app/keys.json`. Without it, `alt-up` and `alt-down` stay Herdr's own `space.prev` and `space.next`, which go by the order Herdr keeps the spaces in, not the order of the folders.

Herdr doesn't notice changes inside a symlinked mod folder, so after a `git pull` restart Herdr (or make the link again) to load the new version.

### Your own layout

In a layout of your own built on Herdr's `main`, point the Spaces and Agents blocks of the sidebar at this mod:

```json
{ "id": "spaces", "type": "block", "size": { "weight": 1 }, "min": 90, "content": { "mod": "space-folders", "props": { "part": "spaces" } } },
{ "id": "agents", "type": "block", "size": { "weight": 1 }, "min": 90, "content": { "mod": "space-folders", "props": { "part": "agents" } } }
```

and give `keys.json` the same keys in a section named after that layout, `layout:<name>`.

## How folders are kept

Each machine's folders live in `~/.config/herdr-space-folders.json` in that machine's home: the folders in order (name, color, start folder, rules, folded) and which space went in which folder, by the id that machine knows the space by. A change shows at once and is written to the machine right away; changes from another screen come in within 15 seconds.

When each agent last changed what it was doing is kept in the mod's own storage, so the ages in the Agents list, and which spaces have gone quiet, survive a restart of Herdr.

## License

MIT (`LICENSE`). The mod started as a copy of the sidebar (`sheet-side`) that ships with [Herdr](https://herdr.dev); that code keeps Herdr's Apache License 2.0 (`LICENSE-APACHE`).
