import {
  DAYS,
  DISCIPLINE,
  DISCIPLINES,
  INSTRUCTOR,
  LEVELS,
  LEVEL_LABEL,
  ROOM,
  SITES,
  isOneOf,
  type Day,
  type Discipline,
  type Level,
  type SiteId,
} from './catalog'
import { compareByWeek, type Session } from './session'

export type Filters = {
  readonly site: SiteId | 'all'
  /** Vacío = todas. Sin duplicados, en el orden de DISCIPLINES. */
  readonly disciplines: readonly Discipline[]
  readonly level: Level | 'all'
  readonly day: Day | 'all'
  readonly q: string
}

export const EMPTY_FILTERS: Filters = {
  site: 'all',
  disciplines: [],
  level: 'all',
  day: 'all',
  q: '',
}

const PARAM = { site: 'sede', discipline: 'disciplina', level: 'nivel', day: 'dia', q: 'q' } as const
const MAX_QUERY = 60

/** Acepta cualquier query string: lo desconocido cae al valor por defecto. */
export function parseFilters(params: URLSearchParams): Filters {
  const site = params.get(PARAM.site)
  const level = params.get(PARAM.level)
  const day = params.get(PARAM.day)
  const wanted = new Set(params.getAll(PARAM.discipline).flatMap((v) => v.split(',')))
  return {
    site: isOneOf(SITES, site) ? site : 'all',
    disciplines: DISCIPLINES.filter((d) => wanted.has(d)),
    level: isOneOf(LEVELS, level) ? level : 'all',
    day: isOneOf(DAYS, day) ? day : 'all',
    q: (params.get(PARAM.q) ?? '').slice(0, MAX_QUERY),
  }
}

/** Forma canónica: omite los valores por defecto, así parseFilters(serializeFilters(f)) equivale a f. */
export function serializeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.site !== 'all') params.set(PARAM.site, filters.site)
  for (const d of DISCIPLINES) {
    if (filters.disciplines.includes(d)) params.append(PARAM.discipline, d)
  }
  if (filters.level !== 'all') params.set(PARAM.level, filters.level)
  if (filters.day !== 'all') params.set(PARAM.day, filters.day)
  if (filters.q.trim() !== '') params.set(PARAM.q, filters.q.slice(0, MAX_QUERY))
  return params
}

export function toggleDiscipline(filters: Filters, d: Discipline): Filters {
  const has = filters.disciplines.includes(d)
  return {
    ...filters,
    disciplines: DISCIPLINES.filter((x) => (x === d ? !has : filters.disciplines.includes(x))),
  }
}

export function activeFilterCount(filters: Filters): number {
  return (
    (filters.site !== 'all' ? 1 : 0) +
    filters.disciplines.length +
    (filters.level !== 'all' ? 1 : 0) +
    (filters.day !== 'all' ? 1 : 0) +
    (filters.q.trim() !== '' ? 1 : 0)
  )
}

export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

function searchableText(s: Session): string {
  return normalize(
    [DISCIPLINE[s.discipline].label, INSTRUCTOR[s.instructor].name, ROOM[s.room].name, LEVEL_LABEL[s.level]].join(' '),
  )
}

function matches(s: Session, f: Filters, ignoreDay: boolean): boolean {
  if (f.site !== 'all' && ROOM[s.room].site !== f.site) return false
  if (f.disciplines.length > 0 && !f.disciplines.includes(s.discipline)) return false
  if (f.level !== 'all' && s.level !== f.level) return false
  if (!ignoreDay && f.day !== 'all' && s.day !== f.day) return false
  const terms = normalize(f.q).split(/\s+/).filter(Boolean)
  if (terms.length > 0) {
    const haystack = searchableText(s)
    if (!terms.every((t) => haystack.includes(t))) return false
  }
  return true
}

export function applyFilters(sessions: readonly Session[], filters: Filters): Session[] {
  return sessions.filter((s) => matches(s, filters, false)).sort(compareByWeek)
}

/** Sesiones por día con todas las facetas aplicadas salvo el día. */
export function countByDay(sessions: readonly Session[], filters: Filters): Record<Day, number> {
  const counts: Record<Day, number> = { lun: 0, mar: 0, mie: 0, jue: 0, vie: 0, sab: 0, dom: 0 }
  for (const s of sessions) if (matches(s, filters, true)) counts[s.day]++
  return counts
}
