import { ArrowLeft, CalendarDays, Clock, Gauge, LoaderCircle, MapPin, User } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { CapacityBar } from '../components/CapacityBar'
import { AvailabilityBadge } from '../components/ClassCard'
import { Stepper } from '../components/Stepper'
import { Alert } from '../components/ui/Alert'
import { Button, buttonVariants } from '../components/ui/Button'
import { Card, CardTitle } from '../components/ui/Card'
import {
  BOOKING_FIELDS,
  EMPTY_DRAFT,
  parseBooking,
  type Booking,
  type BookingDraft,
  type BookingField,
} from '../domain/booking'
import { CHECKOUT_STEPS, resolveBookingForm, stepOf, type BookingForm, type BookingPhase } from '../domain/checkout'
import { requestIdFrom, type RequestId } from '../domain/reservations'
import { availabilityOf, findSession, parseSessionId, type Session } from '../domain/session'
import { presentSession } from '../lib/present'
import { useLedger, useReserve, useSchedule } from '../state/store'
import { NotFoundView } from './NotFoundPage'

const SIMULATED_LATENCY_MS = 600

export function ReservePage() {
  const { id } = useParams()
  const schedule = useSchedule()
  const parsed = parseSessionId(id)
  const session = parsed.kind === 'ok' ? findSession(schedule, parsed.value) : undefined

  if (!session) {
    return (
      <NotFoundView
        title="Clase no encontrada"
        message="La sesión que buscas no existe o el enlace está incompleto. Revisa el horario de la semana."
      />
    )
  }
  return <Checkout key={session.id} session={session} />
}

function newRequestId(): RequestId {
  // randomUUID solo existe en contextos seguros (https o localhost): https://developer.mozilla.org/docs/Web/API/Crypto/randomUUID
  const raw = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return requestIdFrom(raw)
}

function Checkout({ session }: { session: Session }) {
  const p = presentSession(session)
  const ledger = useLedger()
  const reserve = useReserve()
  const [phase, setPhase] = useState<BookingPhase>({ kind: 'editing' })
  const [draft, setDraft] = useState<BookingDraft>(EMPTY_DRAFT)
  const [touched, setTouched] = useState<ReadonlySet<BookingField>>(new Set())
  const form = resolveBookingForm(phase, ledger)
  const step = stepOf(form)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shownKind = useRef(form.kind)

  useEffect(() => {
    if (shownKind.current === form.kind) return
    shownKind.current = form.kind
    headingRef.current?.focus()
  }, [form.kind])

  function confirm() {
    if (phase.kind !== 'reviewing') return
    const requestId = newRequestId()
    const { booking } = phase
    setPhase({ kind: 'submitting', booking, requestId })
    window.setTimeout(() => reserve({ requestId, sessionId: session.id, booking }), SIMULATED_LATENCY_MS)
  }

  function restart() {
    setPhase({ kind: 'editing' })
    setDraft(EMPTY_DRAFT)
    setTouched(new Set())
  }

  return (
    <div className="container-page grid gap-8 py-12">
      <title>{`Reservar ${p.title} · FuerzaFit`}</title>
      <Link to="/clases" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'justify-self-start' })}>
        <ArrowLeft aria-hidden /> Volver a clases
      </Link>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 grid content-start gap-8 lg:col-span-8">
          <header className="grid gap-2">
            <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none">
              {headingOf(form, p.title)}
            </h1>
            <p className="text-muted-foreground">
              {p.dayLong} <span className="num">{p.start}</span> · {p.room}, sede {p.site}
            </p>
          </header>

          <Stepper steps={CHECKOUT_STEPS} current={step.current} done={step.done} />

          <CheckoutBody
            form={form}
            session={session}
            draft={draft}
            touched={touched}
            onDraft={setDraft}
            onTouch={(field) => setTouched((prev) => new Set(prev).add(field))}
            onTouchAll={() => setTouched(new Set(BOOKING_FIELDS))}
            onValid={(booking) => setPhase({ kind: 'reviewing', booking })}
            onEdit={() => setPhase({ kind: 'editing' })}
            onConfirm={confirm}
            onRestart={restart}
          />
        </div>

        <aside aria-label="Resumen de la clase" className="col-span-12 lg:col-span-4">
          <SessionSummary session={session} />
        </aside>
      </div>
    </div>
  )
}

function headingOf(form: BookingForm, title: string): string {
  switch (form.kind) {
    case 'editing':
      return `Reservar ${title}`
    case 'reviewing':
    case 'submitting':
      return 'Revisa tu reserva'
    case 'confirmed':
      return '¡Reserva confirmada!'
    case 'rejected':
      return 'No pudimos reservar'
  }
}

type CheckoutBodyProps = {
  form: BookingForm
  session: Session
  draft: BookingDraft
  touched: ReadonlySet<BookingField>
  onDraft: (draft: BookingDraft) => void
  onTouch: (field: BookingField) => void
  onTouchAll: () => void
  onValid: (booking: Booking) => void
  onEdit: () => void
  onConfirm: () => void
  onRestart: () => void
}

function CheckoutBody(props: CheckoutBodyProps) {
  const { form, session } = props
  const p = presentSession(session)

  switch (form.kind) {
    case 'editing':
      if (availabilityOf(session).kind === 'full') {
        return (
          <Alert variant="warning" title="Esta sesión está llena">
            <p>No quedan cupos para {p.title} del {p.dayLong.toLowerCase()} a las <span className="num">{p.start}</span>. Elige otro horario.</p>
            <Link to="/clases" className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-3' })}>
              Ver otros horarios
            </Link>
          </Alert>
        )
      }
      return <DetailsForm {...props} />
    case 'reviewing':
    case 'submitting':
      return <Review booking={form.booking} submitting={form.kind === 'submitting'} onEdit={props.onEdit} onConfirm={props.onConfirm} />
    case 'confirmed':
      return (
        <Alert variant="success" title={`Tu código de reserva es ${form.bookingId}`}>
          <p>
            Te esperamos el {p.dayLong.toLowerCase()} a las <span className="num">{p.start}</span> en {p.room}. Llega 10 minutos antes y
            muestra tu DNI <span className="num">{form.booking.dni}</span> en recepción.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/clases" className={buttonVariants({ size: 'sm' })}>
              Ver más clases
            </Link>
            <Button variant="outline" size="sm" onClick={props.onRestart}>
              Reservar otro cupo
            </Button>
          </div>
        </Alert>
      )
    case 'rejected':
      return (
        <Alert variant="destructive" title={form.reason === 'full' ? 'La sesión se llenó' : 'La sesión ya no existe'}>
          <p>No se descontó ningún cupo. Elige otro horario.</p>
          <Link to="/clases" className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-3' })}>
            Ver otros horarios
          </Link>
        </Alert>
      )
  }
}

const FIELD_META: Record<
  BookingField,
  { label: string; autoComplete: string; type: 'text' | 'email' | 'tel'; inputMode?: 'numeric' | 'tel' | 'email'; maxLength: number; hint?: string }
> = {
  firstNames: { label: 'Nombres', autoComplete: 'given-name', type: 'text', maxLength: 60 },
  lastNames: { label: 'Apellidos', autoComplete: 'family-name', type: 'text', maxLength: 60 },
  dni: { label: 'DNI', autoComplete: 'off', type: 'text', inputMode: 'numeric', maxLength: 8, hint: '8 dígitos' },
  phone: { label: 'Celular', autoComplete: 'tel-national', type: 'tel', inputMode: 'tel', maxLength: 11, hint: '9 dígitos, empieza con 9' },
  email: { label: 'Correo', autoComplete: 'email', type: 'email', inputMode: 'email', maxLength: 254 },
}

function DetailsForm({ draft, touched, onDraft, onTouch, onTouchAll, onValid }: CheckoutBodyProps) {
  const parsed = useMemo(() => parseBooking(draft), [draft])
  const errors = parsed.kind === 'err' ? parsed.error : {}
  const refs = useRef<Partial<Record<BookingField, HTMLInputElement | null>>>({})

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (parsed.kind === 'ok') {
      onValid(parsed.value)
      return
    }
    onTouchAll()
    const first = BOOKING_FIELDS.find((f) => parsed.error[f])
    if (first) refs.current[first]?.focus()
  }

  return (
    <Card>
      <form noValidate onSubmit={submit} className="grid gap-6">
        <div className="grid gap-1">
          <CardTitle>Tus datos</CardTitle>
          <p className="text-sm text-muted-foreground">Los usamos solo para identificarte en recepción.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {BOOKING_FIELDS.map((field) => {
            const meta = FIELD_META[field]
            const error = touched.has(field) ? errors[field] : undefined
            const errorId = `${field}-error`
            const hintId = `${field}-hint`
            const describedBy = error ? errorId : meta.hint ? hintId : undefined
            return (
              <div key={field} className={field === 'email' ? 'grid gap-1.5 sm:col-span-2' : 'grid gap-1.5'}>
                <label htmlFor={field} className="text-sm font-medium">
                  {meta.label}
                </label>
                <input
                  id={field}
                  ref={(el) => {
                    refs.current[field] = el
                  }}
                  name={field}
                  type={meta.type}
                  inputMode={meta.inputMode}
                  autoComplete={meta.autoComplete}
                  maxLength={meta.maxLength}
                  required
                  value={draft[field]}
                  onChange={(e) => onDraft({ ...draft, [field]: e.target.value })}
                  onBlur={() => onTouch(field)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={describedBy}
                  className={[
                    'h-9 rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    field === 'dni' || field === 'phone' ? 'num' : '',
                    error ? 'border-destructive focus-visible:ring-destructive/40' : 'border-input',
                  ].join(' ')}
                />
                {meta.hint && !error && (
                  <p id={hintId} className="text-xs text-muted-foreground">
                    {meta.hint}
                  </p>
                )}
                {error && (
                  <p id={errorId} className="text-xs text-destructive">
                    {error}
                  </p>
                )}
              </div>
            )
          })}
        </div>
        <div className="flex justify-end">
          <Button type="submit">Continuar</Button>
        </div>
      </form>
    </Card>
  )
}

function Review({ booking, submitting, onEdit, onConfirm }: { booking: Booking; submitting: boolean; onEdit: () => void; onConfirm: () => void }) {
  const rows: readonly [string, ReactNode][] = [
    ['Nombre', `${booking.firstNames} ${booking.lastNames}`],
    ['DNI', <span className="num">{booking.dni}</span>],
    ['Celular', <span className="num">{booking.phone}</span>],
    ['Correo', booking.email],
  ]
  return (
    <Card className="grid gap-6">
      <CardTitle>Confirma tus datos</CardTitle>
      <dl className="grid gap-3 text-sm sm:grid-cols-[8rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium break-all">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={onEdit} disabled={submitting}>
          Editar datos
        </Button>
        <Button onClick={onConfirm} disabled={submitting} aria-busy={submitting}>
          {submitting ? (
            <>
              <LoaderCircle aria-hidden className="animate-spin" /> Reservando…
            </>
          ) : (
            'Confirmar reserva'
          )}
        </Button>
      </div>
    </Card>
  )
}

function SessionSummary({ session }: { session: Session }) {
  const p = presentSession(session)
  const items: readonly [typeof CalendarDays, string, ReactNode][] = [
    [CalendarDays, 'Día', p.dayLong],
    [Clock, 'Horario', <span className="num">{p.start}–{p.end} ({session.durationMin} min)</span>],
    [User, 'Instructor', p.instructor],
    [MapPin, 'Sala', `${p.room} · ${p.site}`],
    [Gauge, 'Nivel', p.level],
  ]
  return (
    <Card className="grid gap-5 lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-2">
        <CardTitle className="text-lg">{p.title}</CardTitle>
        <AvailabilityBadge session={session} />
      </div>
      <dl className="grid gap-3 text-sm">
        {items.map(([Icon, label, value]) => (
          <div key={label} className="flex items-start gap-3">
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <dt className="sr-only">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-2 border-t pt-4">
        <p className="text-xs font-medium text-muted-foreground uppercase">Aforo</p>
        <CapacityBar session={session} />
      </div>
    </Card>
  )
}
