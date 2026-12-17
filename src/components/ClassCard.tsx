import { ArrowRight, Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { availabilityOf, type Session } from '../domain/session'
import { cn } from '../lib/cn'
import { presentSession } from '../lib/present'
import { CapacityBar } from './CapacityBar'
import { Badge } from './ui/Badge'
import { Button, buttonVariants } from './ui/Button'

const FEW_LEFT = 3

export function AvailabilityBadge({ session }: { session: Session }) {
  const availability = availabilityOf(session)
  if (availability.kind === 'full') return <Badge variant="destructive">Llena</Badge>
  if (availability.left <= FEW_LEFT) {
    return (
      <Badge variant="warning">
        <span className="num">{availability.left}</span> {availability.left === 1 ? 'cupo' : 'cupos'}
      </Badge>
    )
  }
  return (
    <Badge variant="outline">
      <span className="num">{availability.left}</span> cupos
    </Badge>
  )
}

function ReserveAction({ session, size = 'sm' }: { session: Session; size?: 'sm' | 'md' }) {
  const { title, dayShort, start } = presentSession(session)
  if (availabilityOf(session).kind === 'full') {
    return (
      <Button size={size} variant="secondary" disabled aria-label={`${title} ${dayShort} ${start}: sin cupos`}>
        Reservar
      </Button>
    )
  }
  return (
    <Link
      to={`/clases/${session.id}`}
      className={buttonVariants({ size })}
      aria-label={`Reservar ${title} del ${dayShort} a las ${start}`}
    >
      Reservar
    </Link>
  )
}

export type ClassCardProps = { session: Session; variant: 'row' | 'table' }

export function ClassCard({ session, variant }: ClassCardProps) {
  return variant === 'table' ? <ClassTableRow session={session} /> : <ClassRow session={session} />
}

function ClassRow({ session }: { session: Session }) {
  const p = presentSession(session)
  const full = availabilityOf(session).kind === 'full'
  return (
    <Link
      to={`/clases/${session.id}`}
      className={cn(
        'group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 rounded-md border bg-card px-4 py-3 outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring',
        full && 'opacity-70',
      )}
    >
      <div className="grid leading-tight">
        <span className="text-xs text-muted-foreground uppercase">{p.dayShort}</span>
        <span className="num text-sm font-medium">{p.start}</span>
      </div>
      <div className="grid min-w-0 gap-1.5">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{p.title}</span>
          <AvailabilityBadge session={session} />
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {p.instructor} · {p.room}
        </p>
        <CapacityBar session={session} className="max-w-56" />
      </div>
      <ArrowRight aria-hidden className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

function ClassTableRow({ session }: { session: Session }) {
  const p = presentSession(session)
  return (
    <tr className="border-b transition-colors last:border-0 hover:bg-muted/40">
      <td className="px-4 py-3">
        <div className="grid gap-1">
          <span className="font-medium">{p.title}</span>
          <span className="text-xs text-muted-foreground">{p.level}</span>
        </div>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="grid gap-1">
          <span className="text-sm">{p.dayLong}</span>
          <span className="num flex items-center gap-1 text-xs text-muted-foreground">
            <Clock aria-hidden className="size-3" />
            {p.start}–{p.end}
          </span>
        </div>
      </td>
      <td className="px-4 py-3 text-sm whitespace-nowrap">{p.instructor}</td>
      <td className="px-4 py-3 text-sm whitespace-nowrap">
        <span className="flex items-center gap-1">
          <MapPin aria-hidden className="size-3 text-muted-foreground" />
          {p.room}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="grid min-w-36 gap-1.5">
          <AvailabilityBadge session={session} />
          <CapacityBar session={session} />
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <ReserveAction session={session} />
      </td>
    </tr>
  )
}
