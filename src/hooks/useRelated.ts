import { useEffect, useState } from "react"
import { loadVectors, type Vectors } from "../lib/related"

/** The word table, fetched the first time it's wanted. status "error" when it can't load */
export function useRelated(wanted: boolean) {
  const [state, setState] = useState<{ vectors: Vectors | null, status: "idle" | "loading" | "ready" | "error" }>({ vectors: null, status: "idle" })
  useEffect(() => {
    if (!wanted || state.status !== "idle") return
    setState({ vectors: null, status: "loading" })
    loadVectors().then((vectors) => setState({ vectors, status: "ready" }), () => setState({ vectors: null, status: "error" }))
  }, [wanted, state.status])
  return state
}
