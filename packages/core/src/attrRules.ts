import { parseTargets } from "./elements"
import type { AttrRule } from "./types"

// ── Attribute rules ───────────────────────────────────────────────────────────
// "When <elements> <condition> then <action>" recipes, run as an SVGO plugin
// either first (before SVGO's plugins) or last (after them).

export const CONDITIONS: Array<{ value: AttrRule["when"], label: string, needsAttr: boolean, needsValue: boolean }> = [
  { value: "always", label: "always", needsAttr: false, needsValue: false },
  { value: "has", label: "has attribute", needsAttr: true, needsValue: false },
  { value: "lacks", label: "lacks attribute", needsAttr: true, needsValue: false },
  { value: "equals", label: "attribute equals", needsAttr: true, needsValue: true },
  { value: "contains", label: "attribute contains", needsAttr: true, needsValue: true }
]

export const ACTIONS: Array<{ value: AttrRule["then"], label: string, needsAttr: boolean, valueLabel?: string }> = [
  { value: "set", label: "set attribute", needsAttr: true, valueLabel: "Value" },
  { value: "setIfMissing", label: "add if missing", needsAttr: true, valueLabel: "Value" },
  { value: "remove", label: "remove attribute", needsAttr: true },
  { value: "rename", label: "rename attribute", needsAttr: true, valueLabel: "New name" },
  { value: "removeElement", label: "remove element", needsAttr: false }
]

/** "Remove attribute" under a condition that names one ("has fill") removes that same attribute */
export function usesConditionAttr(r: AttrRule) {
  return r.then === "remove" && !!CONDITIONS.find((x) => x.value === r.when)?.needsAttr
}

/** A rule with the bits it needs filled in */
export function isRuleReady(r: AttrRule) {
  const c = CONDITIONS.find((x) => x.value === r.when)
  const a = ACTIONS.find((x) => x.value === r.then)
  if (!c || !a) return false
  if (c.needsAttr && !r.whenAttr.trim()) return false
  if (a.needsAttr && !usesConditionAttr(r) && !r.thenAttr.trim()) return false
  if (r.then === "rename" && !r.thenValue.trim()) return false
  return true
}

// ── Counting ──────────────────────────────────────────────────────────────────

/** For each rule, how many elements it would act on in this markup (same tests as the plugin below) */
export function attrRuleHits(svg: string, rules: AttrRule[]): number[] {
  const hits = rules.map(() => 0)
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml")
  if (doc.documentElement.localName !== "svg" || doc.querySelector("parsererror")) return hits
  const els = [doc.documentElement, ...doc.documentElement.querySelectorAll("*")]
  rules.forEach((r, i) => {
    if (!r.enabled || !isRuleReady(r)) return
    const fold = (s: string) => (r.caseSensitive ? s : s.toLowerCase())
    const list = parseTargets(r.targets)
    const targets = list.length === 0 || list.includes("*") ? null : new Set(list.map(fold))
    for (const el of els) {
      if (targets ? !targets.has(fold(el.localName)) : el === doc.documentElement) continue
      const key = (name: string) => el.getAttributeNames().find((k) => fold(k) === fold(name.trim()))
      const condKey = r.whenAttr ? key(r.whenAttr) : undefined
      const condVal = condKey !== undefined ? el.getAttribute(condKey) ?? "" : undefined
      const pass =
        r.when === "always" ? true
        : r.when === "has" ? condKey !== undefined
        : r.when === "lacks" ? condKey === undefined
        : r.when === "equals" ? condVal !== undefined && fold(condVal) === fold(r.whenValue)
        : condVal !== undefined && fold(condVal).includes(fold(r.whenValue))
      if (!pass) continue
      const target = (usesConditionAttr(r) ? r.whenAttr : r.thenAttr).trim()
      const existing = target ? key(target) : undefined
      const acts =
        r.then === "set" ? existing === undefined || el.getAttribute(existing) !== r.thenValue
        : r.then === "setIfMissing" ? existing === undefined
        : r.then === "remove" ? existing !== undefined
        : r.then === "rename" ? existing !== undefined && existing !== r.thenValue.trim()
        : el !== doc.documentElement
      if (acts) hits[i]++
    }
  })
  return hits
}

/** A short plain-English version of a rule, for the filter row it creates */
export function describeAttrRule(r: AttrRule) {
  const c = CONDITIONS.find((x) => x.value === r.when)
  const a = ACTIONS.find((x) => x.value === r.then)
  const targets = parseTargets(r.targets).join(", ") || "all elements"
  const cond = !c || c.value === "always" ? "" : ` ${c.label} ${r.whenAttr}${c.needsValue ? ` “${r.whenValue}”` : ""}`
  const act = !a ? "" : ` → ${a.label}${a.needsAttr ? ` ${(usesConditionAttr(r) ? r.whenAttr : r.thenAttr)}` : ""}`
  return `${targets}${cond}${act}`.trim()
}

// ── SVGO plugin ───────────────────────────────────────────────────────────────

interface XastElement { type: "element", name: string, attributes: Record<string, string>, children: XastNode[] }
type XastNode = XastElement | { type: string, children?: XastNode[] }


export function attrRulesPlugin(rules: AttrRule[], counter: { count: number }) {
  const ready = rules.filter((r) => r.enabled && isRuleReady(r)).map((r) => {
    const targets = parseTargets(r.targets)
    const fold = (s: string) => (r.caseSensitive ? s : s.toLowerCase())
    return {
      r,
      fold,
      targets: targets.length === 0 || targets.includes("*") ? null : new Set(targets.map(fold))
    }
  })

  return {
    name: "svgeniusAttrRules",
    fn: () => ({
      element: {
        enter: (node: XastElement, parent: XastElement) => {
          for (const { r, fold, targets } of ready) {
            if (targets && !targets.has(fold(node.name))) continue
            // "All elements" means the children: the root <svg> is only hit when named explicitly
            if (!targets && (parent.type as string) === "root") continue
            // Find the real attribute key, honouring case sensitivity
            const key = (name: string) => Object.keys(node.attributes).find((k) => fold(k) === fold(name.trim()))
            const condKey = r.whenAttr ? key(r.whenAttr) : undefined
            const condVal = condKey !== undefined ? node.attributes[condKey] : undefined
            const pass =
              r.when === "always" ? true
              : r.when === "has" ? condKey !== undefined
              : r.when === "lacks" ? condKey === undefined
              : r.when === "equals" ? condVal !== undefined && fold(condVal) === fold(r.whenValue)
              : condVal !== undefined && fold(condVal).includes(fold(r.whenValue))
            if (!pass) continue

            const target = (usesConditionAttr(r) ? r.whenAttr : r.thenAttr).trim()
            const existing = target ? key(target) : undefined
            switch (r.then) {
              case "set":
                if (existing !== undefined && node.attributes[existing] === r.thenValue) break
                if (existing !== undefined) delete node.attributes[existing]
                node.attributes[target] = r.thenValue
                counter.count++
                break
              case "setIfMissing":
                if (existing !== undefined) break
                node.attributes[target] = r.thenValue
                counter.count++
                break
              case "remove":
                if (existing === undefined) break
                delete node.attributes[existing]
                counter.count++
                break
              case "rename": {
                const to = r.thenValue.trim()
                if (existing === undefined || existing === to) break
                const value = node.attributes[existing]
                delete node.attributes[existing]
                node.attributes[to] = value
                counter.count++
                break
              }
              case "removeElement":
                if (parent.type === "element" || parent.type === "root") {
                  parent.children = parent.children.filter((c) => c !== node)
                  counter.count++
                }
                return
            }
          }
        }
      }
    })
  }
}
