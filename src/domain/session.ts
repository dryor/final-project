import {
  DAYS,
  DISCIPLINE,
  type Day,
  type Discipline,
  type InstructorId,
  type Level,
  type RoomId,
  type MinuteOfDay,
} from './catalog'
import { err, ok, type Brand, type Result } from './result'

export type SessionId = Brand<string, 'SessionId'>

const SESSION_ID = /^ses-\d{1,4}$/

export function parseSessionId(raw: string | undefined): Result<SessionId, 'invalid'> {
  if (raw === undefined || !SESSION_ID.test(raw)) return err('invalid')
  return ok(raw as SessionId)
}

export type Session = {
  readonly id: SessionId
  readonly discipline: Discipline
  readonly instructor: InstructorId
  readonly room: RoomId
  readonly day: Day
  readonly start: MinuteOfDay
  readonly durationMin: number
  readonly level: Level
  readonly capacity: number
  readonly booked: number
}

export type Schedule = { readonly sessions: readonly Session[] }

export type Availability = { readonly kind: 'open'; readonly left: number } | { readonly kind: 'full' }

export function availabilityOf(s: Pick<Session, 'capacity' | 'booked'>): Availability {
  const left = s.capacity - s.booked
  return left > 0 ? { kind: 'open', left } : { kind: 'full' }
}

export function findSession(schedule: Schedule, id: SessionId): Session | undefined {
  return schedule.sessions.find((s) => s.id === id)
}

export type ReserveError = 'not_found' | 'full'

/** La única operación que cambia cupos. Preserva booked ≤ capacity: rechaza con 'full' si no queda cupo. */
export function reserve(schedule: Schedule, id: SessionId): Result<Schedule, ReserveError> {
  const session = findSession(schedule, id)
  if (!session) return err('not_found')
  if (availabilityOf(session).kind === 'full') return err('full')
  return ok({
    sessions: schedule.sessions.map((s) => (s.id === id ? { ...s, booked: s.booked + 1 } : s)),
  })
}

export type SessionSeed = {
  readonly id: SessionId
  readonly discipline: Discipline
  readonly day: Day
  readonly start: MinuteOfDay
  readonly durationMin: number
  readonly level: Level
  readonly capacity: number
  readonly booked: number
}

export function makeSession(seed: SessionSeed): Result<Session, string> {
  if (!Number.isInteger(seed.capacity) || seed.capacity <= 0) {
    return err(`${seed.id}: aforo inválido`)
  }
  if (!Number.isInteger(seed.booked) || seed.booked < 0 || seed.booked > seed.capacity) {
    return err(`${seed.id}: reservadas fuera de 0..aforo`)
  }
  const { instructor, room } = DISCIPLINE[seed.discipline]
  return ok({ ...seed, instructor, room })
}

const WEEK_MIN = 7 * 1440

function weekMinute(day: Day, minute: number): number {
  return DAYS.indexOf(day) * 1440 + minute
}

export function compareByWeek(a: Session, b: Session): number {
  return weekMinute(a.day, a.start) - weekMinute(b.day, b.start)
}

export type WeekMoment = { readonly day: Day; readonly minute: number }

/** Ordena por cercanía a `from`; pasado el domingo continúa con el lunes siguiente. */
export function upcoming(schedule: Schedule, from: WeekMoment, limit: number): Session[] {
  const now = weekMinute(from.day, from.minute)
  const until = (s: Session) => (weekMinute(s.day, s.start) - now + WEEK_MIN) % WEEK_MIN
  return [...schedule.sessions].sort((a, b) => until(a) - until(b)).slice(0, limit)
}
