import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { portalRoot } from "../host"
import { IconInfo } from "../icons"

// ── Info tooltip ──────────────────────────────────────────────────────────────
// Hover to peek, click to pin it open. Esc or a click elsewhere closes it.

export function InfoTip({ children, label = "More info" }: { children: ReactNode, label?: string }) {
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number, top: number, maxHeight: number } | null>(null)
  const open = hover || pinned

  useLayoutEffect(() => {
    if (!open || !btn.current) return
    const r = btn.current.getBoundingClientRect()
    const w = tip.current?.offsetWidth ?? 280
    const h = tip.current?.offsetHeight ?? 120
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2))
    // Below by default, above when that side has more room. Never over the button's own row,
    // or the tip would sit on top of the control it explains (e.g. a toggle beside it)
    const spaceBelow = window.innerHeight - r.bottom - 16
    const spaceAbove = r.top - 16
    const below = h <= spaceBelow || spaceBelow >= spaceAbove
    const maxHeight = Math.max(60, below ? spaceBelow : spaceAbove)
    const top = below ? r.bottom + 8 : r.top - 8 - Math.min(h, maxHeight)
    setPos({ left, top, maxHeight })
  }, [open])

  useEffect(() => {
    if (!pinned) return
    const close = (e: Event) => {
      if (!btn.current?.contains(e.target as Node) && !tip.current?.contains(e.target as Node)) setPinned(false)
    }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setPinned(false) }
    window.addEventListener("mousedown", close)
    window.addEventListener("keydown", key)
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", key) }
  }, [pinned])

  return (
    <>
      <button ref={btn} type="button" className={`infotip__btn${pinned ? " is-pinned" : ""}`} aria-label={label} aria-expanded={open}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPinned((p) => !p) }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <IconInfo />
      </button>
      {open && createPortal(
        <div ref={tip} className="infotip" role="tooltip" style={pos ? { left: pos.left, top: pos.top, maxHeight: pos.maxHeight } : { visibility: "hidden" }}>
          {children}
        </div>,
        portalRoot()
      )}
    </>
  )
}
