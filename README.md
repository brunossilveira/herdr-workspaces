# Herdr Workspaces

Paseo-style workspaces for the sidebar of the [Herdr](https://herdr.dev) desktop app. Your projects come first; the machine is something you pick when you start a session. Each workspace is a folder in the sidebar that holds its spaces from every machine you work on, and its **+** asks which machine to run the new space on, in that project's folder there.

![Herdr Workspaces: projects first, each space labelled with the machine it runs on](preview.png)

## How it differs from Space Folders

Herdr Workspaces is built on [Herdr Space Folders](https://github.com/jankeesvw/herdr-space-folders) by Jankees van Woezik, and keeps most of its sidebar. The model is turned around:

| | Space Folders | Herdr Workspaces |
|---|---|---|
| Top of the sidebar | Machines, with folders inside each | Workspaces, with spaces from every machine inside |
| A folder is | A way to file one machine's spaces | A project, with a start folder on each machine |
| Where a new space runs | The machine whose section you're in | The machine you pick from the workspace's **+** |
| Where folders are kept | In each machine's home, shared by every screen | On this computer, one list for all your work |

Pick the one that matches how you work: they use the same place in the sidebar and keep separate data.

## What you get

- **Workspaces first.** Every workspace (a colored, foldable folder) comes at the top of the sidebar, with its spaces under it, whichever machine they run on. Spaces in no workspace follow under their machine's header, which still shows whether the machine is connected and offers its login or reconnect.
- **Pick the machine when you start.** A workspace's **+** (or **New space here** in its menu) lists this computer and every machine Herdr reaches, each with the folder the space will start in there. With only this computer, it starts the space right away.
- **A start folder per machine.** **Edit workspace…** has one start folder for each machine: the same project can live in `~/Projects/api` here and `~/code/api` on a server. A machine without one starts the space where Herdr would start any new space there.
- **The host on every space.** Each space in a workspace shows the machine it runs on on a colored label: this computer's hostname with a screen icon, another machine's name with a server icon. A machine always gets the same color.
- **Smart workspaces.** A workspace collects the spaces working in folders that match its rules, on any machine: `api` (a folder name anywhere), `~/code/client-*` (a path, `*` for one folder name). When several match, the most specific rule wins. What you drag yourself goes first.
- **Drag and drop.** Drop a space on a workspace to file it, on a space to put it in that space's workspace, or below the list to take it out. Drag workspaces to put them in order.
- **Icons and colors.** A workspace's icon can be a website's favicon, an image URL or file, or an emoji. Its color (one of six, or a hex color of its own) colors its spaces and their agents' icons.
- **Agents under their space.** A space with one agent shows its name and status on the row; with more, they list under the space and fold away. A folded workspace still shows when an agent in it is done or needs you.
- **Quiet spaces fall away.** A space where nothing happened for a day goes grey, and its idle agent shows a snowflake. **Quiet spaces** under Settings › Look turns this off.
- **One machine at a time.** The server button in the Spaces heading shows only one machine's spaces (with the VMs under it); the workspaces stay, with that machine's spaces in them.
- **Keys that follow the list.** `alt-up` and `alt-down` go to the space above or below in the list as it shows, past folded workspaces.

## Install

```sh
git clone https://github.com/brunossilveira/herdr-workspaces.git ~/code/herdr-workspaces
ln -s ~/code/herdr-workspaces/mods/herdr-workspaces ~/.config/herdr-app/mods/herdr-workspaces
cp ~/code/herdr-workspaces/layouts/herdr-workspaces.json ~/.config/herdr-app/layouts/
herdr-app do layout.switch --name herdr-workspaces
```

`herdr-workspaces` is Herdr's own `main` layout (0.1.20) with its Spaces and Agents pointed at this mod; it shows as **Workspaces** in Settings. `ctrl-shift-l` switches back to any other layout.

Then add the `layout:herdr-workspaces` section of this repository's `keys.json` to `~/.config/herdr-app/keys.json`, so `alt-up`/`alt-down` and `ctrl-shift-pageup`/`pagedown` follow the list instead of Herdr's own order.

Herdr doesn't notice changes inside a symlinked mod folder: after a `git pull`, restart Herdr (or make the link again).

### Your own layout

In a layout of your own built on Herdr's `main`, point the sidebar's Spaces and Agents blocks at this mod, and give `keys.json` the same keys in a `layout:<name>` section:

```json
{ "id": "spaces", "type": "block", "size": { "weight": 1 }, "min": 90, "content": { "mod": "herdr-workspaces", "props": { "part": "spaces" } } },
{ "id": "agents", "type": "block", "size": { "weight": 1 }, "min": 90, "content": { "mod": "herdr-workspaces", "props": { "part": "agents" } } }
```

## What it runs and where it keeps things

- Workspaces are kept in `~/.config/herdr-workspaces.json` on the computer running Herdr: the workspaces in order (name, color, icon, start folder per machine, rules, folded) and which space went where. Another screen connected to the same machines doesn't see them.
- Starting a space on another machine runs `sh` there once (through herdr-core) to read its home folder, for start folders written with `~`.
- The sidebar runs `git` in each space's folder, on its machine, for worktrees and ahead/behind; `hostname` once, for this computer's label; `hc machine ls` for the machines.
- An image icon is fetched once with `curl` into `~/.config/herdr-app/data/herdr-workspaces/icons/`; ImageMagick (`magick`) turns a favicon.ico into a PNG and finds the color for **From icon**.

## Credits and license

Built on [Herdr Space Folders](https://github.com/jankeesvw/herdr-space-folders) by Jankees van Woezik (MIT, `LICENSE`), which started as a copy of the sidebar (`sheet-side`) that ships with Herdr; that code keeps Herdr's Apache License 2.0 (`LICENSE-APACHE`).
