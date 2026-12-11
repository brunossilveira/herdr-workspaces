// A folder's menu (right-click), the dialog that edits one, and the menu its + opens to pick the
// machine a new space runs on, as overlays of this mod. The folder menu looks like a space's: the
// colors first, then its items.

import { div } from "gpui-kit";
import { h_flex, v_flex, InputState, Input } from "gpui-base";
import { closeOverlay, pickFolder, home } from "herdr";
import { PALETTE, markFill } from "./spaces.js";
import { icon } from "./menus.js";
import { folderIcon, iconColor } from "./icons.js";
import { NEW_FOLDER, folders, saveFolders, newSpaceIn, startInFolder, hostChoices, hostKey, openFolderEdit, paintFolder, deleteFolder, lastPart } from "./folders.js";

const COLORS = [[null, "Grey"], ...PALETTE];
// A color of its own, "#rrggbb" ("#rgb" grows to that), set in the edit dialog.
export const HEX = /^#[0-9a-f]{6}$/i;
const hex = (v) => {
  const s = v.trim().replace(/^#?/, "#").toLowerCase();
  return /^#[0-9a-f]{3}$/.test(s) ? "#" + [...s.slice(1)].map((c) => c + c).join("") : HEX.test(s) ? s : null;
};
const hostName = (machine) => machine ?? "This computer";

// An item's action, then the menu closes. Herdr cancels a menu's pending work when it closes, so a
// menu whose action still waits (newSpaceIn asks a machine for its home) stays until that's done.
function choose(item, close, cx) {
  const pending = item.action();
  if (!pending?.then) { close(); return; }
  cx.spawn(async () => {
    try { await pending; } finally { close(); }
  });
}

// Up, down, Enter and Escape over a list of items, for the menus here.
function menuKeys(menu, items, e, close, cx) {
  if (e.key === "escape") close();
  else if (e.key === "up" || e.key === "down") menu.at = (menu.at + (e.key === "down" ? 1 : items.length - 1 + (menu.at < 0 ? 1 : 0))) % items.length;
  else if (e.key === "enter" && menu.at >= 0) choose(items[menu.at], close, cx);
  else return false;
  return true;
}

function menuRow(t, key, item, selected, close) {
  return h_flex().id(key).h(item.detail ? 40 : 31).px(8).gap(9).rounded(7).items_center().flex_none()
    .text_color(t.foreground).when(selected, (el) => el.bg(t.selected)).hover((s) => s.bg(t.hover)).cursor_pointer()
    .on_click((_e, cx) => choose(item, close, cx))
    .child(icon(item.icon, 14).text_color(t.muted))
    .child(v_flex().flex_1().min_w(0)
      .child(div().truncate().child(item.label))
      .when(Boolean(item.detail), (el) => el.child(div().truncate().text_size(11).text_color(item.dim ? t.dim : t.muted).child(item.detail))));
}

export class FolderMenu {
  constructor(options, cx) {
    this.options = options;
    this.at = -1;
    this.colorAt = -1;
    this.focus = cx.focus_handle();
    this.focus.focus();
  }

  close() { closeOverlay(this.options.overlay); }

  items() {
    const { folderMenu: id } = this.options;
    return [
      { label: "New space here", icon: "plus", action: () => startInFolder(id) },
      { label: "Edit workspace…", icon: "square-pen", action: () => openFolderEdit(id) },
      { label: "Delete workspace", icon: "x", action: () => deleteFolder(id), separated: true },
    ];
  }

  paint(color) {
    paintFolder(this.options.folderMenu, color);
    this.close();
  }

  render(t) {
    const { folderMenu: id } = this.options;
    const items = this.items();
    const current = folders().list.find((x) => x.id === id)?.color ?? null;
    const colors = this.colors = HEX.test(current ?? "") ? [...COLORS, [current, current]] : COLORS;
    const swatch = ([token, name], j) => h_flex().id(`folder-color-${token ?? "grey"}`).size(28).items_center().justify_center().rounded(5)
      .tooltip(name).cursor_pointer().hover((s) => s.bg(t.hover))
      .when(j === this.colorAt, (el) => el.bg(t.selected))
      .on_click(() => this.paint(token))
      .child(h_flex().size(16).items_center().justify_center().rounded(4).bg(token ? markFill(t, token) : t.dim)
        .when(token === current, (el) => el.child(icon("check", 11).text_color(t.chrome))));
    return v_flex().id("folder-menu").track_focus(this.focus).w_full().min_h(0).p(5).bg(t.popover).text_size(12.8)
      .on_key_down((e, cx) => {
        if (e.key === "left" || e.key === "right") {
          this.at = -1;
          const count = this.colors.length;
          this.colorAt = this.colorAt < 0 ? (e.key === "right" ? 0 : count - 1) : (this.colorAt + (e.key === "right" ? 1 : count - 1)) % count;
        } else if (e.key === "enter" && this.colorAt >= 0) this.paint(this.colors[this.colorAt][0]);
        else {
          if (e.key === "up" || e.key === "down") this.colorAt = -1;
          if (!menuKeys(this, items, e, () => this.close(), cx)) return;
        }
        cx.stop_propagation();
        cx.notify();
      })
      .child(h_flex().h(33).px(3).gap(3).items_center().flex_none().children(colors.map(swatch)))
      .children(items.map((item, i) => {
        const row = menuRow(t, `folder-menu-${i}`, item, i === this.at, () => this.close());
        return item.separated ? v_flex().flex_none().child(div().mx(7).my(4).h(1).bg(t.border)).child(row) : row;
      }));
  }
}

// The machine a folder's new space runs on: each machine with the folder it would start in there.
export class HostMenu {
  constructor(options, cx) {
    this.options = options;
    this.at = 0;
    this.focus = cx.focus_handle();
    this.focus.focus();
  }

  close() { closeOverlay(this.options.overlay); }

  items() {
    const { hostMenu: id } = this.options;
    const paths = folders().list.find((x) => x.id === id)?.paths ?? {};
    return hostChoices().map((machine) => {
      const path = paths[hostKey(machine)];
      return { label: hostName(machine), icon: machine ? "server" : "monitor", detail: path || "no start folder set", dim: !path,
        action: () => newSpaceIn(id, machine) };
    });
  }

  render(t) {
    const items = this.items();
    const name = folders().list.find((x) => x.id === this.options.hostMenu)?.name ?? "";
    return v_flex().id("host-menu").track_focus(this.focus).w_full().min_h(0).p(5).bg(t.popover).text_size(12.8)
      .on_key_down((e, cx) => {
        if (!menuKeys(this, items, e, () => this.close(), cx)) return;
        cx.stop_propagation();
        cx.notify();
      })
      .child(div().px(8).pt(4).pb(6).text_size(11.5).text_color(t.dim).truncate().child(`New space in ${name} on…`))
      .children(items.map((item, i) => menuRow(t, `host-menu-${i}`, item, i === this.at, () => this.close())));
  }
}

export class FolderEdit {
  constructor(options, cx) {
    const { edit, fresh = false, overlay } = options;
    const f = folders().list.find((x) => x.id === edit) ?? { name: NEW_FOLDER };
    this.editing = { id: edit, fresh, overlay };
    this.name = InputState.new({ value: f.name ?? "" });
    this.icon = InputState.new({ value: f.icon ?? "", placeholder: "e.g. wbso.ai, an image URL, ~/logo.png or 🚀" });
    this.color = InputState.new({ value: HEX.test(f.color ?? "") ? f.color : "", placeholder: "e.g. #fbb734" });
    this.color.on("change", (_e, cx) => cx.notify());
    // A start folder per machine: those Herdr reaches now, and any the folder already has one for.
    const known = Object.keys(f.paths ?? {}).filter(Boolean);
    this.hosts = [...new Set([...hostChoices(), ...known])].sort((a, b) => (a === null ? -1 : b === null ? 1 : a.localeCompare(b)));
    this.paths = new Map(this.hosts.map((m) => [m, InputState.new({ value: f.paths?.[hostKey(m)] ?? "",
      placeholder: m ? "e.g. ~/code/repo" : "e.g. ~/Documents/github.com/owner/repo" })]));
    this.match = InputState.new({ value: f.match ?? "", placeholder: "e.g. wbso-ai, ~/code/client-*" });
    // The rules follow the start folders until they're given rules of their own.
    this.mirror = !f.match || f.match === this.joined();
    this.match.on("change", () => { this.mirror = this.match.value() === this.joined(); });
    // The name follows the start folder's last part while it's still the default (or already that
    // part); typing a name of its own stops that.
    const named = (n) => !n || n === NEW_FOLDER || n === lastPart(this.lead());
    this.nameMirror = named(this.name.value());
    for (const input of this.paths.values()) input.on("change", (_e, cx) => { this.followPaths(); cx.notify(); });
    this.name.on("change", () => { this.nameMirror = named(this.name.value()); });
    for (const input of [this.name, this.icon, this.color, this.match, ...this.paths.values()]) input.on("submit", () => this.save());
    this.name.set_selected_range({ start: 0, end: this.name.value().length });
    this.name.focus();
    cx.timer.after(300, () => this.name.focus());
  }

  close() { closeOverlay(this.editing.overlay); }

  // Every start folder given, for the rules that follow them.
  joined() {
    return [...new Set([...this.paths.values()].map((p) => p.value().trim()).filter(Boolean))].join(", ");
  }

  // The start folder the name follows: this computer's, else the first given.
  lead() {
    return [...this.paths.values()].map((p) => p.value().trim()).find(Boolean) ?? "";
  }

  followPaths() {
    if (this.mirror) this.match.set_value(this.joined());
    const part = lastPart(this.lead());
    if (this.nameMirror && part && part !== this.name.value()) this.name.set_value(part);
  }

  save() {
    const { id, fresh } = this.editing, f = folders();
    const name = this.name.value().trim(), match = this.match.value().trim() || null;
    const paths = Object.fromEntries([...this.paths].map(([m, input]) => [hostKey(m), input.value().trim()]).filter(([, p]) => p));
    const icon = this.icon.value().trim() || null, typed = this.color.value().trim();
    // A color typed here; left empty, the one picked in the menu stays (one of its own goes).
    const color = (x) => typed ? hex(typed) ?? x.color : HEX.test(x.color ?? "") ? null : x.color ?? null;
    // A folder deleted while its dialog was open isn't made again; a new one is made now.
    const list = fresh && !f.list.some((x) => x.id === id) ? [...f.list, { id, name: NEW_FOLDER, folded: false }] : f.list;
    saveFolders({ ...f, list: list.map((x) => x.id === id ? { ...x, name: name || x.name, icon, color: color(x), paths, match } : x) });
    this.close();
  }

  // The color most of the folder's saved icon is, into the color field.
  fromIcon(cx) {
    const icon = folders().list.find((x) => x.id === this.editing.id)?.icon;
    cx.spawn(async (cx) => {
      const found = await iconColor(icon).catch(() => null);
      if (found) { this.color.set_value(found); cx.notify(); }
    });
  }

  // The system's folder picker, for this computer: home written as "~".
  choose(cx) {
    cx.spawn(async (cx) => {
      const picked = await pickFolder({ prompt: "Start new spaces in" });
      if (!picked) return;
      this.paths.get(null).set_value(picked.startsWith(home()) ? `~${picked.slice(home().length)}` : picked);
      this.followPaths();
      cx.notify();
    });
  }

  render(t) {
    const saved = folders().list.find((x) => x.id === this.editing.id);
    const button = (key, label, primary, action) => h_flex().id(key).h(32).px(14).flex_none().items_center().rounded(8).border_1()
      .border_color(primary ? t.solid : t.input).bg(primary ? t.solid : t.raised).text_color(primary ? t.solid_foreground : t.foreground)
      .text_size(12.5).font_medium().cursor_pointer().hover((s) => s.opacity(0.88)).on_click(action).child(label);
    const box = (input) => div().flex_1().min_w(0).h(34).px(10).flex().items_center().rounded(8).border_1().border_color(t.input).bg(t.background)
      .child(Input.new(input).w_full().text_size(13).text_color(t.foreground));
    const field = (label, input, hint, extra = null) => v_flex().gap(6)
      .child(div().text_size(12).font_medium().text_color(t.muted).child(label))
      .child(h_flex().gap(8).child(box(input)).when(Boolean(extra), (el) => el.child(extra)))
      .when(Boolean(hint), (el) => el.child(div().text_size(11.5).text_color(t.dim).child(hint)));
    // One line per machine: its name, then the folder new spaces start in there.
    const hostLine = (m) => h_flex().gap(8).items_center()
      .child(h_flex().w(110).flex_none().gap(6).items_center().text_size(12).text_color(t.muted)
        .child(icon(m ? "server" : "monitor", 13)).child(div().truncate().child(hostName(m))))
      .child(box(this.paths.get(m)))
      .when(m === null, (el) => el.child(button("folder-choose", "Choose…", false, (_e, cx) => this.choose(cx))));
    return v_flex().id("folder-edit").w_full().p(20).gap(16).bg(t.popover).text_color(t.foreground)
      .on_key_down((e, cx) => { if (e.key === "escape") { this.close(); cx.stop_propagation(); } })
      .child(div().text_size(15).font_semibold().child("Edit workspace"))
      .child(field("Name", this.name, null))
      // The icon as saved: a new one shows once the dialog is saved.
      .child(field("Icon", this.icon, "A website (its favicon), an image URL or file, or an emoji. Empty: the folder glyph.",
        h_flex().size(34).flex_none().items_center().justify_center().rounded(8).border_1().border_color(t.input).bg(t.background)
          .child(folderIcon(saved?.icon, 18) ?? icon("folder", 16).text_color(t.dim))))
      .child(field("Color", this.color, "A color of its own, for the workspace, its spaces and their agents. Empty: the one picked in its menu.",
        h_flex().gap(8).flex_none()
          .child(div().size(34).flex_none().rounded(8).border_1().border_color(t.input)
            .bg(hex(this.color.value()) ?? t.background))
          .when(Boolean(saved?.icon), (el) =>
            el.child(button("folder-color-from-icon", "From icon", false, (_e, cx) => this.fromIcon(cx))))))
      .child(v_flex().gap(6)
        .child(div().text_size(12).font_medium().text_color(t.muted).child("Start new spaces in"))
        .children(this.hosts.map(hostLine))
        .child(div().text_size(11.5).text_color(t.dim).child("Its + asks which machine to use and opens the space in that machine's folder. Empty: where Herdr would start a new space there.")))
      .child(field("Collect spaces from", this.match,
        "Spaces working in these folders, on any machine, join this one. Comma-separated: a folder name like wbso-ai, or a path like ~/code/client-*."))
      .child(h_flex().pt(4).gap(8).justify_end()
        .child(button("folder-cancel", "Cancel", false, () => this.close()))
        .child(button("folder-save", "Save", true, () => this.save())));
  }
}
