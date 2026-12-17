import { Check } from 'lucide-react'
import { cn } from '../lib/cn'

export type StepperProps = {
  steps: readonly { readonly label: string; readonly description: string }[]
  current: number
  done: boolean
}

export function Stepper({ steps, current, done }: StepperProps) {
  return (
    <ol aria-label="Pasos de la reserva" className="grid grid-cols-2 gap-4">
      {steps.map((step, index) => {
        const complete = done || index < current
        const active = !done && index === current
        return (
          <li
            key={step.label}
            aria-current={active ? 'step' : undefined}
            className={cn('flex items-start gap-3 border-t-2 pt-3', complete || active ? 'border-primary' : 'border-border')}
          >
            <span
              aria-hidden
              className={cn(
                'num grid size-6 shrink-0 place-items-center rounded-full border text-xs font-medium',
                complete && 'border-primary bg-primary text-primary-foreground',
                active && 'border-primary text-foreground',
                !complete && !active && 'text-muted-foreground',
              )}
            >
              {complete ? <Check className="size-3.5" /> : index + 1}
            </span>
            <span className="grid gap-0.5">
              <span className={cn('text-sm font-medium', !complete && !active && 'text-muted-foreground')}>
                {step.label}
                <span className="sr-only">{complete ? ' (completado)' : active ? ' (paso actual)' : ''}</span>
              </span>
              <span className="text-xs text-muted-foreground">{step.description}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
