import { describe, expect, it } from 'vitest'
import { SEED_SCHEDULE } from '../data'
import {
  EMPTY_FILTERS,
  applyFilters,
  countByDay,
  parseFilters,
  serializeFilters,
  toggleDiscipline,
  type Filters,
} from './filters'

const parse = (qs: string) => parseFilters(new URLSearchParams(qs))

describe('parseFilters', () => {
  it('sin parámetros devuelve los filtros vacíos', () => {
    expect(parse('')).toEqual(EMPTY_FILTERS)
  })

  it('lee ?disciplina=yoga como en la URL compartida', () => {
    expect(parse('disciplina=yoga')).toEqual({ ...EMPTY_FILTERS, disciplines: ['yoga'] })
  })

  it('lee todas las facetas', () => {
    expect(parse('sede=san-isidro&disciplina=pilates&disciplina=yoga&nivel=intermedio&dia=mar&q=ana')).toEqual({
      site: 'san-isidro',
      disciplines: ['yoga', 'pilates'],
      level: 'intermedio',
      day: 'mar',
      q: 'ana',
    })
  })

  it('descarta valores desconocidos en lugar de fallar', () => {
    expect(parse('sede=lima&disciplina=boxeo&disciplina=yoga&nivel=pro&dia=xyz')).toEqual({
      ...EMPTY_FILTERS,
      disciplines: ['yoga'],
    })
  })

  it('quita duplicados y acepta la forma separada por comas', () => {
    expect(parse('disciplina=yoga,spinning&disciplina=yoga').disciplines).toEqual(['spinning', 'yoga'])
  })
})

describe('serializeFilters', () => {
  it('omite los valores por defecto', () => {
    expect(serializeFilters(EMPTY_FILTERS).toString()).toBe('')
  })

  it('es canónica: el orden de selección no cambia la URL', () => {
    const a = toggleDiscipline(toggleDiscipline(EMPTY_FILTERS, 'yoga'), 'spinning')
    const b = toggleDiscipline(toggleDiscipline(EMPTY_FILTERS, 'spinning'), 'yoga')
    expect(serializeFilters(a).toString()).toBe(serializeFilters(b).toString())
    expect(serializeFilters(a).toString()).toBe('disciplina=spinning&disciplina=yoga')
  })

  it('ida y vuelta por la URL conserva los filtros', () => {
    const filters: Filters = {
      site: 'san-isidro',
      disciplines: ['funcional', 'stretching'],
      level: 'principiante',
      day: 'vie',
      q: 'carlos m',
    }
    expect(parseFilters(serializeFilters(filters))).toEqual(filters)
  })
})

describe('applyFilters', () => {
  const run = (qs: string) => applyFilters(SEED_SCHEDULE.sessions, parse(qs))

  it('sin filtros lista todo ordenado por día y hora', () => {
    const result = run('')
    expect(result).toHaveLength(SEED_SCHEDULE.sessions.length)
    expect(result.map((s) => s.id).slice(0, 3)).toEqual(['ses-1', 'ses-2', 'ses-3'])
  })

  it('combina disciplinas con O y facetas con Y', () => {
    const result = run('disciplina=yoga&disciplina=pilates&nivel=principiante')
    expect(result.every((s) => ['yoga', 'pilates'].includes(s.discipline) && s.level === 'principiante')).toBe(true)
    expect(result.map((s) => s.id)).toEqual(['ses-2', 'ses-9', 'ses-13'])
  })

  it('busca sin tildes ni mayúsculas por instructor y sala', () => {
    expect(run('q=ANA LUCIA').every((s) => s.instructor === 'ana-lucia-torres')).toBe(true)
    expect(run('q=ciclismo').every((s) => s.room === 'ciclismo')).toBe(true)
  })

  it('devuelve vacío si nada coincide', () => {
    expect(run('q=boxeo')).toEqual([])
  })

  it('el conteo por día ignora el día elegido pero respeta las demás facetas', () => {
    const counts = countByDay(SEED_SCHEDULE.sessions, parse('disciplina=spinning&dia=lun'))
    expect(counts).toEqual({ lun: 1, mar: 1, mie: 0, jue: 1, vie: 0, sab: 1, dom: 0 })
  })
})
