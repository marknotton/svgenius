// ── "12 SVGs" beside a rule, with a button that filters the list to them ──────

export function RuleMatchCount({ ids, label, onShow }: { ids?: string[], label: string, onShow?: () => void }) {
  if (!ids) return null
  const n = ids.length
  return (
    <span className={`smart__nav${n ? " has-files" : ""}`}>
      <span className="smart__nav-count" title={`${label}: ${n} ${n === 1 ? "SVG" : "SVGs"} match right now`}>{n} {n === 1 ? "SVG" : "SVGs"}</span>
      {onShow && n > 0 && (
        <button type="button" className="btn btn--icon smart__nav-btn" title="Filter the list to these SVGs" aria-label={`${label}: show its SVGs in the list`} onClick={onShow}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 3.5h12l-4.5 5.25v4l-3-1.5v-2.5z" />
          </svg>
        </button>
      )}
    </span>
  )
}
