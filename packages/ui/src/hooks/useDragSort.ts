import { useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"

// ── Drag to reorder ───────────────────────────────────────────────────────────
// Grab the grip and drag. This uses pointer events rather than the browser's own
// drag and drop, which the desktop window's file-drop handling swallows. Rows
// that are switched off reorder just the same.

export function useDragSort<T extends { id: string }>(list: T[], onChange: (next: T[]) => void) {
  const group = useId()
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<{ id: string, after: boolean } | null>(null)
  const latest = useRef({ list, onChange })
  latest.current = { list, onChange }

  /** Spread onto each row */
  const rowProps = (id: string) => ({
    "data-sortid": id,
    "data-sortgroup": group,
    "data-drag": dragId === id ? "self" : over?.id === id ? (over.after ? "after" : "before") : undefined
  })

  /** Spread onto the grip handle */
  const handleProps = (id: string) => ({
    style: { touchAction: "none" as const },
    onPointerDown: (e: ReactPointerEvent) => {
      if (e.button !== 0) return
      e.preventDefault()
      let target: { id: string, after: boolean } | null = null
      setDragId(id)
      document.body.classList.add("is-sorting")
      const aim = (ev: PointerEvent) => {
        const row = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest(`[data-sortgroup="${CSS.escape(group)}"]`) as HTMLElement | null
        if (!row) return
        const rid = row.dataset.sortid as string
        if (rid === id) { target = null; setOver(null); return }
        const r = row.getBoundingClientRect()
        const after = ev.clientY > r.top + r.height / 2
        if (target?.id !== rid || target.after !== after) { target = { id: rid, after }; setOver(target) }
      }
      const finish = (ev: Event) => {
        window.removeEventListener("pointermove", aim)
        window.removeEventListener("pointerup", finish)
        window.removeEventListener("pointercancel", finish)
        document.body.classList.remove("is-sorting")
        const t = target
        setDragId(null); setOver(null)
        if (ev.type !== "pointerup" || !t) return
        const { list: cur, onChange: set } = latest.current
        const moving = cur.find((x) => x.id === id)
        if (!moving) return
        const rest = cur.filter((x) => x.id !== id)
        let at = rest.findIndex((x) => x.id === t.id)
        if (at < 0) return
        if (t.after) at++
        set([...rest.slice(0, at), moving, ...rest.slice(at)])
      }
      window.addEventListener("pointermove", aim)
      window.addEventListener("pointerup", finish)
      window.addEventListener("pointercancel", finish)
    }
  })

  return { rowProps, handleProps, dragging: dragId !== null }
}
