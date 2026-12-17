import type { Brand } from './result'

export const DAYS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'] as const
export type Day = (typeof DAYS)[number]

export const DAY_LABEL: Record<Day, { short: string; long: string }> = {
  lun: { short: 'Lun', long: 'Lunes' },
  mar: { short: 'Mar', long: 'Martes' },
  mie: { short: 'Mié', long: 'Miércoles' },
  jue: { short: 'Jue', long: 'Jueves' },
  vie: { short: 'Vie', long: 'Viernes' },
  sab: { short: 'Sáb', long: 'Sábado' },
  dom: { short: 'Dom', long: 'Domingo' },
}

/** Date#getDay() empieza en domingo. */
export function dayFromDate(date: Date): Day {
  const index = (date.getDay() + 6) % 7
  return DAYS[index] ?? 'lun'
}

export const LEVELS = ['principiante', 'intermedio', 'avanzado'] as const
export type Level = (typeof LEVELS)[number]

export const LEVEL_LABEL: Record<Level, string> = {
  principiante: 'Principiante',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
}

export const SITES = ['san-isidro'] as const
export type SiteId = (typeof SITES)[number]

export const SITE: Record<SiteId, { name: string; address: string; hours: string }> = {
  'san-isidro': {
    name: 'San Isidro',
    address: 'Av. Javier Prado Este 1250, San Isidro',
    hours: 'Lun a Sáb · 6:00 a 22:00',
  },
}

export const ROOMS = ['ciclismo', 'zen'] as const
export type RoomId = (typeof ROOMS)[number]
export const ROOM: Record<RoomId, { name: string; site: SiteId }> = {
  ciclismo: { name: 'Sala Ciclismo', site: 'san-isidro' },
  zen: { name: 'Sala Zen', site: 'san-isidro' },
}

export type InstructorId = 'carlos-mendoza' | 'ana-lucia-torres'
export const INSTRUCTOR: Record<InstructorId, { name: string }> = {
  'carlos-mendoza': { name: 'Carlos Mendoza' },
  'ana-lucia-torres': { name: 'Ana Lucía Torres' },
}

export const DISCIPLINES = ['spinning', 'funcional', 'yoga', 'pilates', 'stretching'] as const
export type Discipline = (typeof DISCIPLINES)[number]

export const DISCIPLINE: Record<
  Discipline,
  { label: string; instructor: InstructorId; room: RoomId }
> = {
  spinning: { label: 'Spinning', instructor: 'carlos-mendoza', room: 'ciclismo' },
  funcional: { label: 'Funcional', instructor: 'carlos-mendoza', room: 'ciclismo' },
  yoga: { label: 'Yoga', instructor: 'ana-lucia-torres', room: 'zen' },
  pilates: { label: 'Pilates', instructor: 'ana-lucia-torres', room: 'zen' },
  stretching: { label: 'Stretching', instructor: 'ana-lucia-torres', room: 'zen' },
}

export type MinuteOfDay = Brand<number, 'MinuteOfDay'>

export function parseMinuteOfDay(raw: string): MinuteOfDay | undefined {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(raw)
  if (!match) return undefined
  return (Number(match[1]) * 60 + Number(match[2])) as MinuteOfDay
}

export function formatTime(t: number): string {
  const minutes = ((t % 1440) + 1440) % 1440
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0')
  const mm = String(minutes % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

export function isOneOf<T extends string>(values: readonly T[], raw: string | null): raw is T {
  return raw !== null && (values as readonly string[]).includes(raw)
}
