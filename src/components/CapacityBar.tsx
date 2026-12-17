import { availabilityOf, type Session } from '../domain/session'
import { cn } from '../lib/cn'

type Tone = 'calm' | 'busy' | 'full'

const BAR: Record<Tone, string> = {
  calm: 'bg-primary',
  busy: 'bg-warning',
  full: 'bg-destructive',
}

const BUSY_RATIO = 0.8

export type CapacityBarProps = {
  session: Pick<Session, 'capacity' | 'booked'>
  showCount?: boolean
  className?: string
}

export function CapacityBar({ session, showCount = true, className }: CapacityBarProps) {
  const { capacity, booked } = session
  const ratio = booked / capacity
  const availability = availabilityOf(session)
  const tone: Tone = availability.kind === 'full' ? 'full' : ratio >= BUSY_RATIO ? 'busy' : 'calm'
  const label =
    availability.kind === 'full'
      ? `Sin cupos: ${booked} de ${capacity} ocupados`
      : `${availability.left} cupos libres de ${capacity}`

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={booked}
        aria-valuetext={label}
        className="h-1.5 w-full min-w-16 overflow-hidden rounded-full bg-muted"
      >
        <div className={cn('h-full rounded-full transition-[width] duration-500', BAR[tone])} style={{ width: `${ratio * 100}%` }} />
      </div>
      {showCount && (
        <span className="num shrink-0 text-xs text-muted-foreground">
          {booked}/{capacity}
        </span>
      )}
    </div>
  )
}
