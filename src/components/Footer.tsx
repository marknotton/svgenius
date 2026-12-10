import { useState, type ReactNode } from "react"
import { IconDownload, IconPlay, IconReport, IconChevronDown } from "@marknotton/svgenius-ui/icons"
import { ContextMenu, type MenuState } from "@marknotton/svgenius-ui/components/ContextMenu"
import { InfoTip } from "@marknotton/svgenius-ui/components/InfoTip"
import { formatBytes, formatSaving, plural, savingPercent } from "@marknotton/svgenius-core/format"
import type { SvgItem } from "@marknotton/svgenius-core/types"
import { isDesktop } from "../lib/platform"

// A folder picker follows on the desktop; the browser downloads straight away
const dots = isDesktop ? "…" : ""

// ── Footer: totals, Optimise, Export ──────────────────────────────────────────
// Export only writes finished results, so it waits until every file it would
// export has been optimised with the current settings.

interface Props {
  items: SvgItem[]
  targets: SvgItem[]
  /** How many of the targets have an up-to-date result */
  ready: number
  /** Targets that failed */
  failed: number
  selectionCount: number
  /** Filters are narrowing the list */
  filtered: boolean
  /** Live preview: re-optimise files on screen as settings change */
  live: boolean
  onLive: (on: boolean) => void
  busy: boolean
  onOptimise: () => void
  /** Make every up to date result the file's new markup */
  onApply: () => void
  onExport: (clear: boolean, zip?: boolean) => void
  onReport: () => void
  /** Logo (About), desktop link, Advanced and Settings, bottom left */
  brand: ReactNode
}

export function Footer(p: Props) {
  const done = p.items.filter((i) => i.result)
  const before = done.reduce((n, i) => n + i.size, 0)
  const after = done.reduce((n, i) => n + (i.result?.size ?? 0), 0)
  const n = p.targets.length
  const scope = p.selectionCount > 0 ? "" : p.filtered ? "filtered " : "all "
  const outstanding = n - p.ready - p.failed
  const [menu, setMenu] = useState<MenuState | null>(null)
  const count = plural(n - p.failed, "file")

  return (
    <footer className="footer">
      {p.brand}
      <div className="footer__summary">
        {done.length > 0 ? (
          <>
            <strong>{formatBytes(before - after)}</strong> saved across {plural(done.length, "file")}{" "}
            <span className={`pill ${savingPercent(before, after) > 0 ? "pill--success" : "pill--warning"}`}>{formatSaving(before, after)}</span>
          </>
        ) : <span className="text-2">{p.items.length ? "Nothing optimised yet" : "Add some SVGs to get started"}</span>}
        {/* Previews: Live keeps the files on screen up to date, Update runs them all. Saving updates them itself */}
        <div className={`run-group${p.live ? " is-live" : ""}`}>
          <label className="run-group__live" title="Live preview: files on screen re-optimise as you change settings">
            <input type="checkbox" className="toggle__input" checked={p.live} onChange={(e) => p.onLive(e.target.checked)} />
            <span className="toggle__track" aria-hidden="true"><span className="toggle__thumb" /></span>
            Live
          </label>
          <InfoTip label="About Live and previews">
            <p><strong>Live</strong> re-optimises the files on screen (and the one you're inspecting) as you change settings. Files further down catch up as you scroll near them.</p>
            <p><strong>Update previews</strong> runs every file now, including ones you haven't scrolled to. Saving brings them up to date for you, so you never have to do this first.</p>
            <p>Previews never change your files. Turn Live off for very large batches, then update when you're ready.</p>
          </InfoTip>
          <button className={`btn btn--secondary run-group__btn${outstanding > 0 ? " is-outstanding" : ""}`} onClick={p.onOptimise} disabled={n === 0 || p.busy || outstanding === 0}
            title={outstanding === 0 ? "Every preview is up to date" : "Re-run every file with its current settings now. This only updates the previews, your files aren't changed"}>
            {p.busy ? <span className="spinner spinner--sm" /> : <IconPlay />} {outstanding > 0 ? `Update ${scope}${n} preview${n === 1 ? "" : "s"}` : "Previews up to date"}
            {/* How many are done, which Live keeps climbing as you scroll */}
            {n > 0 && <span className="run-group__count" title={`${p.ready} of ${n} optimised`}>{p.ready}/{n}</span>}
          </button>
        </div>
      </div>

      {p.failed > 0 && <span className="footer__status is-pending">{plural(p.failed, "file")} with errors</span>}

      <button className="btn btn--secondary" onClick={p.onReport} disabled={p.items.length === 0}
        title="A copyable report of the work done, to log or send to a client">
        <IconReport /> <span className="footer__label">Report</span>
      </button>
      <div className="split">
        <button className="btn btn--primary" onClick={p.onApply} disabled={n === 0 || p.busy}
          title="Apply every file's optimised result to the file in SVGenius. Previews are brought up to date first">
          <IconDownload /> Save {scope}changes{dots}
        </button>
        <button className="btn btn--primary split__more" disabled={n === 0 || p.busy}
          aria-label="More save options" title="More save options"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            setMenu({
              x: r.right - 240,
              y: r.top - 8 - 5 * 30 - 9,
              items: [
                { label: `Export files${dots}`, run: () => p.onExport(false) },
                { label: `Export and clear ${count}${dots}`, run: () => p.onExport(true) },
                "-",
                // One .zip instead of loose files (folders kept inside when Keep folder structure is on)
                { label: `Export as zip${dots}`, run: () => p.onExport(false, true) },
                { label: `Export and clear as zip${dots}`, run: () => p.onExport(true, true) }
              ]
            })
          }}><IconChevronDown width={14} height={14} /></button>
      </div>
      {menu && <ContextMenu menu={menu} onClose={() => setMenu(null)} />}
    </footer>
  )
}
