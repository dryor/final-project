import { ArrowRight, CalendarDays, ClipboardCheck, MapPin, Ticket } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { ClassCard } from '../components/ClassCard'
import { Badge } from '../components/ui/Badge'
import { buttonVariants } from '../components/ui/Button'
import { Card, CardDescription, CardTitle } from '../components/ui/Card'
import { ALL_PLANS } from '../data'
import { ROOM, ROOMS, SITE, dayFromDate } from '../domain/catalog'
import { cheapest, formatPen } from '../domain/plans'
import { availabilityOf, upcoming, type WeekMoment } from '../domain/session'
import { cn } from '../lib/cn'
import { useSchedule } from '../state/store'

const UPCOMING_LIMIT = 4

const STEPS = [
  { icon: CalendarDays, title: 'Elige tu clase', text: 'Filtra por disciplina, nivel o día y mira los cupos en vivo.' },
  { icon: ClipboardCheck, title: 'Completa tus datos', text: 'Nombres, DNI, celular y correo. Sin crear cuenta.' },
  { icon: Ticket, title: 'Recibe tu código', text: 'Tu cupo queda separado y te damos un código de reserva.' },
] as const

function currentMoment(): WeekMoment {
  const now = new Date()
  return { day: dayFromDate(now), minute: now.getHours() * 60 + now.getMinutes() }
}

export function HomePage() {
  const schedule = useSchedule()
  const moment = useMemo(currentMoment, [])
  const next = useMemo(() => upcoming(schedule, moment, UPCOMING_LIMIT), [schedule, moment])
  const fromPlan = cheapest(ALL_PLANS)

  const site = SITE['san-isidro']
  const openSeats = schedule.sessions.reduce((sum, s) => {
    const a = availabilityOf(s)
    return sum + (a.kind === 'open' ? a.left : 0)
  }, 0)

  return (
    <>
      <title>FuerzaFit · Reserva tu clase</title>
      <section className="relative overflow-hidden border-b">
        <div aria-hidden className="bg-grid absolute inset-0" />
        <div className="container-page relative grid justify-items-center gap-6 py-24 text-center md:py-32">
          <Badge variant="outline" className="bg-background">
            <MapPin aria-hidden /> Sede {site.name}
          </Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            Entrena a tu ritmo. Reserva tu clase en segundos.
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            Spinning, funcional, yoga, pilates y stretching con cupos en tiempo real. Eliges, reservas y llegas.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/clases" className={buttonVariants({ size: 'lg' })}>
              Ver clases <ArrowRight aria-hidden />
            </Link>
            <Link to="/planes" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
              Ver planes
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="bento-title" className="container-page py-16">
        <h2 id="bento-title" className="sr-only">
          Resumen
        </h2>
        <div className="grid grid-cols-12 gap-4">
          <Card className="col-span-12 grid content-start gap-4 md:col-span-7 md:row-span-2">
            <div className="flex items-start justify-between gap-4">
              <div className="grid gap-1">
                <CardTitle>Próximas sesiones</CardTitle>
                <CardDescription>
                  <span className="num">{openSeats}</span> cupos libres esta semana
                </CardDescription>
              </div>
              <Link to="/clases" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                Ver todas <ArrowRight aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-2">
              {next.map((s) => (
                <li key={s.id}>
                  <ClassCard session={s} variant="row" />
                </li>
              ))}
            </ul>
          </Card>

          <Card tone="inverted" className="col-span-12 flex flex-col justify-between gap-6 md:col-span-5">
            <div className="grid gap-1">
              <p className="text-sm text-zinc-400">Planes</p>
              <p className="flex items-baseline gap-2">
                <span className="text-sm text-zinc-400">desde</span>
                <span className="num text-5xl font-semibold tracking-tight">{fromPlan ? formatPen(fromPlan.pricePen) : '—'}</span>
              </p>
              <p className="text-sm text-zinc-400">{fromPlan?.name} · sin matrícula</p>
            </div>
            <Link to="/planes" className={cn(buttonVariants({ variant: 'inverted' }), 'self-start')}>
              Comparar planes <ArrowRight aria-hidden />
            </Link>
          </Card>

          <Card className="col-span-12 grid gap-4 md:col-span-5">
            <div className="grid gap-1">
              <CardTitle className="flex items-center gap-2">
                <MapPin aria-hidden className="size-4" /> Sede {site.name}
              </CardTitle>
              <CardDescription>{site.address}</CardDescription>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {ROOMS.map((room) => (
                <div key={room} className="rounded-md bg-muted px-3 py-2">
                  <dt className="font-medium">{ROOM[room].name}</dt>
                  <dd className="text-xs text-muted-foreground">
                    <span className="num">{schedule.sessions.filter((s) => s.room === room).length}</span> sesiones por semana
                  </dd>
                </div>
              ))}
            </dl>
            <p className="num text-xs text-muted-foreground">{site.hours}</p>
          </Card>

          <Card tone="muted" className="col-span-12">
            <h3 className="mb-6 text-base font-semibold">Reserva en 3 pasos</h3>
            <ol className="grid gap-6 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="flex gap-4">
                  <span className="num grid size-8 shrink-0 place-items-center rounded-md border bg-background text-sm font-medium">
                    {index + 1}
                  </span>
                  <div className="grid gap-1">
                    <p className="flex items-center gap-2 font-medium">
                      <Icon aria-hidden className="size-4 text-muted-foreground" /> {title}
                    </p>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </section>
    </>
  )
}
