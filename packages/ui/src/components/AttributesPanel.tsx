import { useState } from "react"
import { useDragSort } from "../hooks/useDragSort"
import { IconGrip, IconPlus, IconTrash } from "../icons"

// ── Attributes of the selected element ────────────────────────────────────────
// Edit a value, rename an attribute, reorder them (drag the grip), delete one or add one.
// Names and values apply on Enter or when the field loses focus.

interface Props {
  /** The element's name, for the heading */
  tag: string
  attrs: Array<[string, string]>
  /** Editing is only allowed on the source markup */
  readOnly: boolean
  /** Set (or with null remove) one attribute */
  onSet: (name: string, value: string | null) => void
  onRename: (from: string, to: string) => void
  /** The full list in its new order */
  onReorder: (next: Array<[string, string]>) => void
}

const COMMON = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "fill-opacity", "fill-rule", "clip-rule", "transform", "class", "id", "style", "d", "viewBox", "width", "height", "x", "y", "cx", "cy", "r", "data-name"]

export function AttributesPanel({ tag, attrs, readOnly, onSet, onRename, onReorder }: Props) {
  const rows = attrs.map(([name, value]) => ({ id: name, name, value }))
  const sort = useDragSort(rows, (next) => onReorder(next.map((r) => [r.name, r.value] as [string, string])))
  const [newName, setNewName] = useState("")
  const [newValue, setNewValue] = useState("")
  const taken = (name: string, except?: string) => attrs.some(([k]) => k === name && k !== except)
  const addable = newName.trim() !== "" && !/\s/.test(newName.trim()) && !taken(newName.trim())
  const add = () => {
    if (!addable) return
    onSet(newName.trim(), newValue)
    setNewName(""); setNewValue("")
  }

  return (
    <div className="attrs">
      <div className="path-panel__head">
        <span className="panel__label">Attributes</span>
        <span className="text-3">&lt;{tag}&gt; · {attrs.length}</span>
      </div>
      <datalist id="attr-names">{COMMON.map((n) => <option key={n} value={n} />)}</datalist>
      <ul className="attrs__list">
        {rows.map((r) => (
          <li key={r.id} className="attrs__row" {...(readOnly ? {} : sort.rowProps(r.id))}>
            {!readOnly && attrs.length > 1 && <span className="rule__grip" title="Drag to reorder" {...sort.handleProps(r.id)}><IconGrip /></span>}
            <Field className="attrs__name" value={r.name} label={`Name of ${r.name}`} readOnly={readOnly} list="attr-names"
              invalid={(v) => v.trim() === "" || /\s/.test(v.trim()) || taken(v.trim(), r.name)}
              onCommit={(v) => { if (v.trim() !== r.name) onRename(r.name, v.trim()) }} />
            <Field className="attrs__value" value={r.value} label={`Value of ${r.name}`} readOnly={readOnly}
              onCommit={(v) => { if (v !== r.value) onSet(r.name, v) }} />
            {!readOnly && <button className="btn btn--icon" title={`Delete ${r.name}`} aria-label={`Delete ${r.name}`} onClick={() => onSet(r.name, null)}><IconTrash /></button>}
          </li>
        ))}
        {attrs.length === 0 && <li className="attrs__none text-3">No attributes yet.</li>}
      </ul>
      {!readOnly && (
        <div className="attrs__add">
          <input className="input input--sm input--mono attrs__name" value={newName} placeholder="name" list="attr-names" spellCheck={false}
            aria-label="New attribute name" onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") add() }} />
          <input className="input input--sm input--mono attrs__value" value={newValue} placeholder="value" spellCheck={false}
            aria-label="New attribute value" onChange={(e) => setNewValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") add() }} />
          <button className="btn btn--secondary btn--sm" disabled={!addable} onClick={add}
            title={newName.trim() && taken(newName.trim()) ? "It already has that attribute" : "Add the attribute"}><IconPlus width={11} height={11} /> Add</button>
        </div>
      )}
    </div>
  )
}

/** A text field that applies on Enter or blur, and goes back on Escape */
function Field({ value, label, readOnly, className, list, invalid, onCommit }: {
  value: string, label: string, readOnly: boolean, className: string, list?: string,
  invalid?: (v: string) => boolean, onCommit: (v: string) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? value
  const bad = draft !== null && !!invalid?.(draft)
  const finish = () => {
    if (draft !== null && !invalid?.(draft)) onCommit(draft)
    setDraft(null)
  }
  return (
    <input className={`input input--sm input--mono ${className}${bad ? " is-invalid" : ""}`} value={shown} readOnly={readOnly} list={list} spellCheck={false}
      aria-label={label} aria-invalid={bad || undefined} title={bad ? "Needs a name that isn't used yet" : undefined}
      onChange={(e) => setDraft(e.target.value)} onBlur={finish}
      onKeyDown={(e) => {
        if (e.key === "Enter") { e.currentTarget.blur() }
        else if (e.key === "Escape") { setDraft(null); e.currentTarget.blur() }
        e.stopPropagation()
      }} />
  )
}
