import { navigate } from './router'

/**
 * Files waiting for the tool the user picked next.
 * Held in memory only: a reload starts clean, and nothing is ever stored.
 */
let waiting: { tool: string; files: File[] } | null = null

export function give(files: File[], tool: string) {
  waiting = { tool, files }
  navigate(tool)
}

/**
 * Delivers the waiting files to the chosen tool, right after it has
 * mounted. Returns a cancel for the effect cleanup: a tool that unmounts at
 * once (React's development double mount) leaves them for the next one.
 */
export function onArrival(tool: string, receive: (files: File[]) => void): () => void {
  let cancelled = false
  queueMicrotask(() => {
    if (cancelled || waiting?.tool !== tool) return
    const { files } = waiting
    waiting = null
    receive(files)
  })
  return () => {
    cancelled = true
  }
}
