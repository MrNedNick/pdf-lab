import { useLayoutEffect, useRef } from 'react'
import { give } from '../lib/handoff'
import type { ToolSlug } from '../tools'
import { MAX_PDF_BYTES } from './open'
import { download } from './write'

/** Export the PDF or hand it to the next tool while the current tool is still open. */
export function usePdfOutput() {
  const active = useRef(false)
  useLayoutEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])

  return (bytes: Uint8Array, name: string, next?: ToolSlug) => {
    if (!next) return download(bytes, name)
    if (!active.current) return
    if (bytes.length > MAX_PDF_BYTES) return 'This PDF exceeds the 200 MB limit for opening in another tool. Download it to keep a copy.'
    give([new File([bytes as Uint8Array<ArrayBuffer>], name, { type: 'application/pdf' })], next)
  }
}
