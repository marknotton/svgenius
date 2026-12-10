import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react"
import type { SvgItem } from "@marknotton/svgenius-core/types"
import { IconChevronDown, IconChevronRight, IconEye, IconEyeOff, IconFolder, IconX } from "../icons"
import { buildTree, dirOf, isHiddenDir, type FolderNode, type HiddenDirs } from "../lib/folders"

// ── Folder tree ───────────────────────────────────────────────────────────────
// A sidebar of the folders the files came from. The checkbox selects a folder's
// files, the eye hides them from the list, and right-click offers the rest.

interface Props {
  items: SvgItem[]
  selection: ReadonlySet<string>
  hidden: HiddenDirs
  onToggleHidden: (path: string) => void
  /** Select (or clear) every visible file in the folder and its sub-folders */
  onSelectFolder: (path: string, ids: string[], on: boolean) => void
  onFolderMenu: (path: string, e: MouseEvent) => void
  /** The file open in the sidebar, shown highlighted and revealed in the tree */
  focusId: string | null
  /** A click on a file: opens it in the sidebar. ⌘/Shift-click toggles its selection */
  onFile: (id: string, e: MouseEvent) => void
  onToggleFile: (id: string, e: MouseEvent) => void
  onShowAll: () => void
  onClose: () => void
}

export function FolderTree({ items, selection, hidden, onToggleHidden, onSelectFolder, onFolderMenu, focusId, onFile, onToggleFile, onShowAll, onClose }: Props) {
  const tree = useMemo(() => buildTree(items), [items])
  // Files under each folder, hidden ones left out so the checkboxes match the list
  const ids = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const item of items) {
      const dir = dirOf(item)
      if (!dir || isHiddenDir(dir, hidden)) continue
      let path = ""
      for (const part of dir.split("/")) {
        path = path ? `${path}/${part}` : part
        const list = map.get(path)
        if (list) list.push(item.id)
        else map.set(path, [item.id])
      }
    }
    return map
  }, [items, hidden])

  // The files in each folder, by name
  const files = useMemo(() => {
    const map = new Map<string, SvgItem[]>()
    for (const item of items) {
      const dir = dirOf(item)
      if (!dir) continue
      const list = map.get(dir)
      if (list) list.push(item)
      else map.set(dir, [item])
    }
    for (const list of map.values()) list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }))
    return map
  }, [items])

  // Folders start shut. Opening one shows its folders and its files
  const [opened, setOpened] = useState<Set<string>>(new Set())
  const toggleOpen = (path: string) => setOpened((o) => {
    const next = new Set(o)
    if (!next.delete(path)) next.add(path)
    return next
  })
  // The open file's folders open to show it
  const focusDir = useMemo(() => {
    const item = focusId ? items.find((i) => i.id === focusId) : null
    return item ? dirOf(item) : ""
  }, [focusId, items])
  useEffect(() => {
    if (!focusDir) return
    setOpened((o) => {
      const parts = focusDir.split("/")
      const paths = parts.map((_, n) => parts.slice(0, n + 1).join("/"))
      if (paths.every((p) => o.has(p))) return o
      return new Set([...o, ...paths])
    })
  }, [focusDir, focusId])

  const file = (item: SvgItem, depth: number): ReactNode => {
    const picked = selection.has(item.id)
    return (
      <li key={item.id} role="treeitem" aria-selected={picked}>
        <div className={`ftree__row ftree__file${item.id === focusId ? " is-focused" : ""}${picked ? " is-selected" : ""}`} style={{ paddingLeft: 6 + depth * 10 }}
          onClick={(e) => onFile(item.id, e)}>
          <span className="ftree__twist" aria-hidden="true" />
          <input type="checkbox" className="checkbox" aria-label={`Select ${item.name}`} checked={picked}
            onClick={(e) => { e.stopPropagation(); onToggleFile(item.id, e) }} onChange={() => {}} />
          <span className="ftree__name" title={item.relPath}><span>{item.name}</span></span>
        </div>
      </li>
    )
  }

  const row = (node: FolderNode): ReactNode => {
    const off = isHiddenDir(node.path, hidden)
    const list = ids.get(node.path) ?? []
    const picked = list.reduce((n, id) => n + (selection.has(id) ? 1 : 0), 0)
    const all = list.length > 0 && picked === list.length
    const open = opened.has(node.path)
    const own = off ? [] : files.get(node.path) ?? []
    const hasKids = node.children.length > 0 || own.length > 0
    return (
      <li key={node.path} role="treeitem" aria-expanded={hasKids ? open : undefined} aria-level={node.depth + 1}>
        <div className={`ftree__row${off ? " is-hidden" : ""}`} style={{ paddingLeft: 6 + node.depth * 10 }}
          onContextMenu={(e) => { e.preventDefault(); onFolderMenu(node.path, e) }}>
          <button type="button" className="ftree__twist" aria-label={open ? `Collapse ${node.name}` : `Expand ${node.name}`}
            style={hasKids ? undefined : { visibility: "hidden" }} onClick={() => toggleOpen(node.path)}>
            {open ? <IconChevronDown /> : <IconChevronRight />}
          </button>
          <input type="checkbox" className="checkbox" aria-label={`Select the files in ${node.name}`}
            checked={all} disabled={list.length === 0}
            ref={(el) => { if (el) el.indeterminate = picked > 0 && !all }}
            onChange={() => onSelectFolder(node.path, list, !all)} />
          <span className="ftree__name" title={node.path}><IconFolder /> <span>{node.name}</span></span>
          <span className="ftree__count text-3">{node.total}</span>
          <button type="button" className={`ftree__eye${off ? " is-on" : ""}`}
            aria-pressed={off}
            title={off ? "Show this folder's files, and the folders inside it" : "Hide this folder's files, and any folders inside it"}
            aria-label={off ? `Show ${node.name}` : `Hide ${node.name}`}
            onClick={() => onToggleHidden(node.path)}>
            {off ? <IconEyeOff /> : <IconEye />}
          </button>
        </div>
        {hasKids && open && (
          <ul role="group" className="ftree__list">
            {node.children.map(row)}
            {own.map((item) => file(item, node.depth + 1))}
          </ul>
        )}
      </li>
    )
  }

  return (
    <aside className="ftree" aria-label="Folders" onKeyDown={(e) => { if (e.key === "Escape") onClose() }}>
      <div className="ftree__head">
        <span className="panel__label">Folders</span>
        {hidden.size > 0 && <button type="button" className="link ftree__showall" onClick={onShowAll}>Show all</button>}
        <button type="button" className="btn btn--icon btn--sm" onClick={onClose} title="Close the folder tree" aria-label="Close the folder tree"><IconX /></button>
      </div>
      <ul role="tree" className="ftree__list ftree__list--root">{tree.map(row)}</ul>
    </aside>
  )
}
