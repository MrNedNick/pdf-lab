import { useId } from 'react'
import { toolFor, type ToolSlug } from '../../tools'
import { Button } from '../button/button'

const destinations = ['sign', 'compress', 'organize', 'edit'] as const

interface Props {
  from: ToolSlug
  busy?: boolean
  onContinue: (tool: ToolSlug) => void
}

export function ContinuePdf({ from, busy, onContinue }: Props) {
  const label = useId()
  return (
    <div role="group" aria-labelledby={label} className="flex flex-wrap items-center gap-2">
      <span id={label} className="basis-full text-sm text-text-muted sm:basis-auto">Continue with this file in</span>
      {destinations.filter((tool) => tool !== from).slice(0, 3).map((tool) => (
        <Button key={tool} size="sm" variant="outline" disabled={busy} onClick={() => onContinue(tool)}>
          {toolFor(tool)!.title}
        </Button>
      ))}
    </div>
  )
}
