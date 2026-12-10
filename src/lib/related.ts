import type { SvgItem } from "@marknotton/svgenius-core/types"

// ── Related-word search ───────────────────────────────────────────────────────
// Searching "garden" also finds lawn, flower, park, tree… using a small table of
// word vectors (GloVe, see scripts/build-word-vectors.py): words used in similar
// places sit close together. The table loads the first time it's needed, then stays.

export interface Vectors {
  words: string[]
  index: Map<string, number>
  data: Int8Array
  /** Numbers per word */
  dims: number
}

let loading: Promise<Vectors> | null = null

export function loadVectors(): Promise<Vectors> {
  loading ??= (async () => {
    const base = import.meta.env.BASE_URL
    const [text, bin] = await Promise.all([
      fetch(`${base}words/words.txt`).then((r) => { if (!r.ok) throw new Error("words.txt"); return r.text() }),
      fetch(`${base}words/vectors.bin`).then((r) => { if (!r.ok) throw new Error("vectors.bin"); return r.arrayBuffer() })
    ])
    const words = text.split("\n")
    const data = new Int8Array(bin)
    return { words, index: new Map(words.map((w, i) => [w, i])), data, dims: data.length / words.length }
  })().catch((e) => { loading = null; throw e })
  return loading
}

/** "sunFlower_2.svg" → sun, flower */
export function tokens(text: string): string[] {
  return text.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((t) => t.length > 1)
}

const singular = (t: string) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t)

/** Words that sit close to this one, with a weight under 1 (closer is higher) */
export function neighbours(v: Vectors, word: string, count = 30, floor = 0.6): Map<string, number> {
  const out = new Map<string, number>()
  const at = v.index.get(word) ?? v.index.get(singular(word))
  if (at === undefined) return out
  const { data, words, dims } = v
  const best: Array<[number, number]> = []
  for (let j = 0; j < words.length; j++) {
    if (j === at) continue
    let dot = 0
    for (let d = 0; d < dims; d++) dot += data[at * dims + d] * data[j * dims + d]
    const sim = dot / (127 * 127)
    if (sim < floor) continue
    best.push([sim, j])
  }
  best.sort((a, b) => b[0] - a[0])
  for (const [sim, j] of best.slice(0, count)) out.set(words[j], 0.9 * (sim - floor) / (1 - floor) + 0.05)
  return out
}

// What each file is about: its name and folders, plus any <title> and <desc> in the markup
const metaCache = new WeakMap<SvgItem, string[]>()
function metaTokens(item: SvgItem) {
  let t = metaCache.get(item)
  if (!t) {
    t = []
    for (const m of (item.source ?? "").matchAll(/<(?:title|desc)[^>]*>([^<]*)</gi)) t.push(...tokens(m[1]))
    metaCache.set(item, t)
  }
  return t
}

/**
 * How well a file matches the words searched for, or 0. Names that contain the word
 * score highest, then related words in the name, then in the title and description.
 */
export function relevance(item: SvgItem, words: string[], expansions: Array<Map<string, number>>): number {
  const name = tokens(`${item.relPath.replace(/\.svg$/i, "").replace(/\//g, " ")}`)
  const meta = metaTokens(item)
  let total = 0
  words.forEach((word, n) => {
    let best = 0
    if (item.relPath.toLowerCase().includes(word)) best = 2
    else if (meta.some((t) => t.includes(word))) best = 1.5
    else {
      const near = expansions[n]
      for (const t of name) best = Math.max(best, near.get(t) ?? near.get(singular(t)) ?? 0)
      for (const t of meta) best = Math.max(best, 0.85 * (near.get(t) ?? near.get(singular(t)) ?? 0))
    }
    total += best
  })
  return total / words.length
}
