import { parseMinuteOfDay, type Day, type Discipline, type Level } from './domain/catalog'
import { parsePlanId, type Plan, type PlanId, type Period } from './domain/plans'
import { makeSession, parseSessionId, type Schedule, type Session } from './domain/session'
import type { Result } from './domain/result'

function must<T>(result: Result<T, string>): T {
  if (result.kind === 'err') throw new Error(`Seed inválido: ${result.error}`)
  return result.value
}

type Row = [n: number, discipline: Discipline, day: Day, start: string, durationMin: number, level: Level, capacity: number, booked: number]

const ROWS: readonly Row[] = [
  [1, 'spinning', 'lun', '07:00', 45, 'intermedio', 20, 14],
  [2, 'yoga', 'lun', '08:30', 60, 'principiante', 16, 9],
  [3, 'funcional', 'lun', '19:00', 50, 'avanzado', 18, 17],
  [4, 'pilates', 'mar', '07:30', 55, 'intermedio', 12, 12],
  [5, 'stretching', 'mar', '18:00', 40, 'principiante', 14, 5],
  [6, 'spinning', 'mar', '19:30', 45, 'avanzado', 20, 18],
  [7, 'yoga', 'mie', '07:00', 60, 'intermedio', 16, 6],
  [8, 'funcional', 'mie', '18:30', 50, 'principiante', 18, 10],
  [9, 'pilates', 'jue', '19:00', 55, 'principiante', 12, 12],
  [10, 'spinning', 'jue', '07:00', 45, 'principiante', 20, 11],
  [11, 'stretching', 'vie', '08:00', 40, 'principiante', 14, 3],
  [12, 'funcional', 'vie', '19:00', 50, 'intermedio', 18, 15],
  [13, 'yoga', 'sab', '09:00', 75, 'principiante', 16, 13],
  [14, 'spinning', 'sab', '10:30', 45, 'intermedio', 20, 19],
]

const sessions: Session[] = ROWS.map(([n, discipline, day, start, durationMin, level, capacity, booked]) => {
  const id = parseSessionId(`ses-${n}`)
  if (id.kind === 'err') throw new Error(`Seed inválido: id ses-${n}`)
  const time = parseMinuteOfDay(start)
  if (time === undefined) throw new Error(`Seed inválido: hora ${start}`)
  return must(makeSession({ id: id.value, discipline, day, start: time, durationMin, level, capacity, booked }))
})

export const SEED_SCHEDULE: Schedule = { sessions }

function plan(id: string, name: string, pricePen: number, period: Period): Plan {
  const planId = parsePlanId(id)
  if (planId.kind === 'err') throw new Error(`Seed inválido: plan ${id}`)
  return { id: planId.value, name, pricePen, period }
}

export const TIER_PLANS: readonly Plan[] = [
  plan('basico', 'Básico', 129, 'month'),
  plan('plus', 'Plus', 159, 'month'),
  plan('anual', 'Anual', 1099, 'year'),
]

export const SPECIAL_PLANS: readonly Plan[] = [
  plan('pase-diario', 'Pase diario', 25, 'day'),
  plan('quincenal', 'Quincenal', 79, 'fortnight'),
  plan('estudiante', 'Estudiante', 99, 'month'),
  plan('corporativo', 'Corporativo', 119, 'month'),
]

export const ALL_PLANS: readonly Plan[] = [...TIER_PLANS, ...SPECIAL_PLANS]

export const PLAN_COPY: Record<string, { blurb: string; perks: readonly string[] }> = {
  basico: {
    blurb: 'Para empezar a entrenar con constancia.',
    perks: ['Sala de máquinas ilimitada', '8 clases grupales al mes', 'Evaluación física inicial'],
  },
  plus: {
    blurb: 'Clases ilimitadas y prioridad de reserva.',
    perks: ['Todo lo del Básico', 'Clases grupales ilimitadas', 'Reserva con 72 h de anticipación', '1 invitado al mes'],
  },
  anual: {
    blurb: 'Un solo pago y te olvidas por 12 meses.',
    perks: ['Todo lo del Plus', 'Congela hasta 30 días', 'Polo FuerzaFit de regalo'],
  },
  'pase-diario': { blurb: 'Un día completo, sin compromiso.', perks: [] },
  quincenal: { blurb: '15 días para probar todas las clases.', perks: [] },
  estudiante: { blurb: 'Con carné universitario vigente.', perks: [] },
  corporativo: { blurb: 'Desde 5 colaboradores de la misma empresa.', perks: [] },
}

export function copyOf(id: PlanId): { blurb: string; perks: readonly string[] } {
  return PLAN_COPY[id] ?? { blurb: '', perks: [] }
}

export const FEATURED_PLAN = 'plus'
