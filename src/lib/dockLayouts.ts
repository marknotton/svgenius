import type { DockviewApi } from "dockview-react"

// ── Panel layouts ─────────────────────────────────────────────────────────────
// The wide window is a dock: the file list in the middle and the settings panels
// around it, which can be dragged to any edge, tabbed together or split.

export type PanelId = "list" | "config" | "names" | "file" | "folders"
export const SIDEBAR_PANELS: PanelId[] = ["config", "names", "file"]
/** A saved layout missing any of these is thrown away */
export const REQUIRED: PanelId[] = ["list", "config", "names", "file"]

export type LayoutId = "default" | "side-by-side" | "left" | "bottom" | "stacked"

export interface LayoutOptions {
  /** Width for a side panel, px */
  width: number
  /** The folder tree is on */
  folders: boolean
}

export interface LayoutDef {
  id: LayoutId
  label: string
  /** The editor's tool buttons go with it, when the layout cares */
  editorToolbar?: "top" | "left"
  build: (api: DockviewApi, o: LayoutOptions) => void
}

const TITLES: Record<PanelId, string> = { list: "Files", config: "Config", names: "File names", file: "SVG data", folders: "Folders" }

// Sizes asked for while building, applied once the dock has been measured
const sizes: Array<{ id: PanelId, width?: number, height?: number }> = []

function add(api: DockviewApi, id: PanelId, position?: object, size?: { width?: number, height?: number }) {
  if (size) sizes.push({ id, ...size })
  return api.addPanel({
    id,
    component: id,
    title: TITLES[id],
    // The folder tree can be closed; the rest are always there
    tabComponent: id === "folders" ? undefined : "fixed",
    renderer: "always",
    initialWidth: size?.width,
    initialHeight: size?.height,
    // Side panels keep room to be read; the list gives way first
    ...(id === "list" ? { minimumWidth: 300 } : id === "folders" ? { minimumWidth: 160 } : { minimumWidth: 260, minimumHeight: 120 }),
    ...(position ? { position } : {})
  } as Parameters<DockviewApi["addPanel"]>[0])
}

const within = (id: PanelId) => ({ referencePanel: id, direction: "within" })
const beside = (id: PanelId, direction: "left" | "right" | "above" | "below") => ({ referencePanel: id, direction })

function start(api: DockviewApi) {
  sizes.length = 0
  api.clear()
  return add(api, "list")
}

/** The middle of the dock is the list: no tab strip, nothing dropped into it */
export function fixList(api: DockviewApi) {
  const group = api.getPanel("list")?.group
  if (!group) return
  group.header.hidden = true
  group.locked = "no-drop-target"
}

function finish(api: DockviewApi, o: LayoutOptions, foldersAt?: object) {
  if (o.folders) add(api, "folders", foldersAt ?? beside("list", "left"), { width: 240 })
  fixList(api)
  api.getPanel("config")?.api.setActive()
  const wanted = [...sizes]
  const apply = () => {
    for (const { id, width, height } of wanted) {
      const group = api.getPanel(id)?.group
      if (group) group.api.setSize({ width, height })
    }
  }
  apply()
  // The first pass can run before the dock has a size, so once more after it has
  requestAnimationFrame(() => { apply(); setTimeout(apply, 60) })
}

export const LAYOUTS: LayoutDef[] = [
  {
    id: "default",
    label: "Default: panels on the right",
    editorToolbar: "top",
    build(api, o) {
      start(api)
      add(api, "config", beside("list", "right"), { width: o.width })
      add(api, "names", within("config"))
      add(api, "file", within("config"))
      finish(api, o)
    }
  },
  {
    id: "side-by-side",
    label: "SVG data beside Config",
    editorToolbar: "top",
    build(api, o) {
      start(api)
      add(api, "config", beside("list", "right"), { width: o.width })
      add(api, "names", within("config"))
      add(api, "file", beside("config", "left"), { width: o.width })
      finish(api, o)
    }
  },
  {
    id: "left",
    label: "Panels on the left",
    editorToolbar: "top",
    build(api, o) {
      start(api)
      add(api, "config", beside("list", "left"), { width: o.width })
      add(api, "names", within("config"))
      add(api, "file", within("config"))
      finish(api, o, beside("config", "below"))
    }
  },
  {
    id: "bottom",
    label: "Panels along the bottom, editor tools on the left",
    editorToolbar: "left",
    build(api, o) {
      start(api)
      add(api, "config", beside("list", "below"), { height: 320 })
      add(api, "names", within("config"))
      add(api, "file", beside("config", "right"), { width: o.width })
      finish(api, o)
    }
  },
  {
    id: "stacked",
    label: "Config above, SVG data below",
    editorToolbar: "left",
    build(api, o) {
      start(api)
      add(api, "config", beside("list", "right"), { width: o.width })
      add(api, "names", within("config"))
      add(api, "file", beside("config", "below"), { height: 360 })
      finish(api, o)
    }
  }
]

export const findLayout = (id: string) => LAYOUTS.find((l) => l.id === id)

/** Adds the folder tree back, to the left of the list */
export function addFolders(api: DockviewApi) {
  if (!api.getPanel("folders")) add(api, "folders", beside("list", "left"), { width: 240 })
}
