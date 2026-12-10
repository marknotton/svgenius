import type { SvgItem } from "@marknotton/svgenius-core/types"

// ── Folders ───────────────────────────────────────────────────────────────────
// The folder tree is worked out from each file's relative path. A folder is
// named by its path ("icons/arrows"); hiding one hides everything beneath it.

export interface FolderNode {
  /** Full path, "icons/arrows" */
  path: string
  name: string
  depth: number
  /** Files directly in this folder */
  own: number
  /** Files in this folder and every folder beneath it */
  total: number
  children: FolderNode[]
}

export function dirOf(item: Pick<SvgItem, "relPath">) {
  const i = item.relPath.lastIndexOf("/")
  return i < 0 ? "" : item.relPath.slice(0, i)
}

/** Is `dir` the folder, or somewhere inside it? */
export function inFolder(dir: string, folder: string) {
  return dir === folder || dir.startsWith(`${folder}/`)
}

/**
 * Folders the user has hidden (true) or shown again (false). The closest
 * setting above a folder wins, so a hidden parent can have one child shown
 */
export type HiddenDirs = ReadonlyMap<string, boolean>

/** The path of the closest folder with a setting, at or above this one */
function nearest(dir: string, hidden: HiddenDirs) {
  for (let d = dir; d; d = d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : "") {
    if (hidden.has(d)) return d
  }
  return null
}

export function isHiddenDir(dir: string, hidden: HiddenDirs) {
  if (!dir || hidden.size === 0) return false
  const at = nearest(dir, hidden)
  return at !== null && hidden.get(at) === true
}

export function parentDir(dir: string) {
  return dir.includes("/") ? dir.slice(0, dir.lastIndexOf("/")) : ""
}

export function buildTree(items: readonly Pick<SvgItem, "relPath">[]): FolderNode[] {
  const roots: FolderNode[] = []
  const byPath = new Map<string, FolderNode>()
  for (const item of items) {
    const dir = dirOf(item)
    if (!dir) continue
    const parts = dir.split("/")
    let siblings = roots
    let path = ""
    parts.forEach((name, depth) => {
      path = path ? `${path}/${name}` : name
      let node = byPath.get(path)
      if (!node) {
        node = { path, name, depth, own: 0, total: 0, children: [] }
        byPath.set(path, node)
        siblings.push(node)
      }
      node.total++
      if (depth === parts.length - 1) node.own++
      siblings = node.children
    })
  }
  const sort = (list: FolderNode[]) => {
    list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }))
    list.forEach((n) => sort(n.children))
  }
  sort(roots)
  return roots
}
