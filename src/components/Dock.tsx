import { createContext, forwardRef, useContext, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react"
import { DockviewReact, type DockviewApi, type DockviewReadyEvent, type IDockviewHeaderActionsProps, type IDockviewPanelHeaderProps, type IDockviewPanelProps } from "dockview-react"
import "dockview-react/dist/styles/dockview.css"
import { addFolders, findLayout, fixList, REQUIRED, SIDEBAR_PANELS, type LayoutId, type PanelId } from "../lib/dockLayouts"

// ── The dock ──────────────────────────────────────────────────────────────────
// Hosts the app's panels (dockview). The panels draw from App's own state, which
// reaches them through a context, so they stay live however they're arranged.

export interface DockContent {
  render: Record<PanelId, () => ReactNode>
  /** Nothing loaded yet: the settings panels are there to look at only */
  idle: boolean
  /** Sits at the right of the header holding Config */
  configActions: ReactNode
}

const DockContext = createContext<DockContent | null>(null)

const panel = (id: PanelId) => function DockPanel(_: IDockviewPanelProps) {
  const c = useContext(DockContext)
  const idle = c?.idle && SIDEBAR_PANELS.includes(id)
  return <div className={`dock-panel dock-panel--${id}${idle ? " is-idle" : ""}`}>{c?.render[id]()}</div>
}
const COMPONENTS = { list: panel("list"), config: panel("config"), names: panel("names"), file: panel("file"), folders: panel("folders") }

/** A tab that can't be closed */
function FixedTab({ api }: IDockviewPanelHeaderProps) {
  const [title, setTitle] = useState(api.title ?? "")
  useEffect(() => {
    setTitle(api.title ?? "")
    const d = api.onDidTitleChange((e) => setTitle(e.title))
    return () => d.dispose()
  }, [api])
  return <div className="dock-tab"><span className="dock-tab__label" title={title}>{title}</span></div>
}
const TABS = { fixed: FixedTab }

function HeaderActions({ group }: IDockviewHeaderActionsProps) {
  const c = useContext(DockContext)
  const [has, setHas] = useState(() => group.panels.some((p) => p.id === "config"))
  useEffect(() => {
    const check = () => setHas(group.panels.some((p) => p.id === "config"))
    check()
    const a = group.api.onDidActivePanelChange(check)
    const b = group.api.onDidLocationChange?.(check)
    return () => { a.dispose(); b?.dispose() }
  }, [group])
  return has ? <div className="dock-actions">{c?.configActions}</div> : null
}

export interface DockHandle {
  apply: (id: LayoutId) => void
}

interface Props {
  content: DockContent
  /** Wide enough to host the dock, in px */
  sidebarWidth: number
  showFolders: boolean
  /** The folder tree's own tab was closed */
  onFoldersClosed: () => void
  /** The sidebar tab in front, in the app's own words */
  tab: "preset" | "names" | "file"
  onTab: (tab: "preset" | "names" | "file") => void
  /** The open file's name, for the SVG data tab */
  fileName: string | null
  /** A layout was chosen: its editor tools side, if it has one */
  onLayout?: (id: LayoutId) => void
}

const KEY = "svgenius:dock"
const TAB_OF: Record<string, "preset" | "names" | "file"> = { config: "preset", names: "names", file: "file" }
const PANEL_OF = { preset: "config", names: "names", file: "file" } as const

export const Dock = forwardRef<DockHandle, Props>(function Dock(p, ref) {
  const api = useRef<DockviewApi | null>(null)
  // Panels being added or taken away by the app itself, not the user
  const quiet = useRef(0)
  const latest = useRef(p)
  latest.current = p

  const build = (id: LayoutId) => {
    const a = api.current
    const def = findLayout(id)
    if (!a || !def) return
    quiet.current++
    try { def.build(a, { width: Math.max(300, latest.current.sidebarWidth), folders: latest.current.showFolders }) }
    finally { quiet.current-- }
    a.getPanel("file")?.api.setTitle(latest.current.fileName ?? "SVG data")
    p.onLayout?.(id)
  }
  useImperativeHandle(ref, () => ({ apply: build }))

  const onReady = (e: DockviewReadyEvent) => {
    const a = e.api
    api.current = a
    let restored = false
    try {
      const saved = localStorage.getItem(KEY)
      if (saved) {
        quiet.current++
        try { a.fromJSON(JSON.parse(saved)) } finally { quiet.current-- }
        restored = REQUIRED.every((id) => a.getPanel(id))
      }
    } catch { restored = false }
    if (restored) fixList(a)
    else build("default")

    a.onDidActivePanelChange((ev) => {
      const tab = ev?.panel ? TAB_OF[ev.panel.id] : undefined
      if (tab && !quiet.current && tab !== latest.current.tab) latest.current.onTab(tab)
    })
    a.onDidRemovePanel((panel) => { if (panel.id === "folders" && !quiet.current) latest.current.onFoldersClosed() })
    let timer: ReturnType<typeof setTimeout> | undefined
    a.onDidLayoutChange(() => {
      clearTimeout(timer)
      timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(a.toJSON())) } catch { /* unavailable */ } }, 300)
    })
  }

  // The folder tree comes and goes with its toggle
  useEffect(() => {
    const a = api.current
    if (!a) return
    quiet.current++
    try {
      const there = a.getPanel("folders")
      if (p.showFolders && !there) addFolders(a)
      else if (!p.showFolders && there) a.removePanel(there)
    } finally { quiet.current-- }
  }, [p.showFolders])

  // Clicking a file or "Exports as" brings its panel forward
  useEffect(() => {
    const target = api.current?.getPanel(PANEL_OF[p.tab])
    if (target && api.current?.activePanel?.id !== target.id) {
      quiet.current++
      try { target.api.setActive() } finally { quiet.current-- }
    }
  }, [p.tab])

  useEffect(() => { api.current?.getPanel("file")?.api.setTitle(p.fileName ?? "SVG data") }, [p.fileName])

  return (
    <DockContext.Provider value={p.content}>
      <DockviewReact
        className="dockview-theme-dark dockview-theme-svgenius"
        components={COMPONENTS}
        tabComponents={TABS}
        rightHeaderActionsComponent={HeaderActions}
        disableFloatingGroups
        // Pointer events, not the browser's own drag and drop: the desktop window's native file-drop
        // handler swallows that inside the page
        dndStrategy="pointer"
        onReady={onReady}
      />
    </DockContext.Provider>
  )
})
