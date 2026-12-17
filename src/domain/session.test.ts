import { describe, expect, it } from 'vitest'
import { SEED_SCHEDULE } from '../data'
import { parseBooking } from './booking'
import { initialState, reducer, requestIdFrom } from './reservations'
import { availabilityOf, findSession, parseSessionId, reserve, type Schedule, type SessionId } from './session'

function id(raw: string): SessionId {
  const parsed = parseSessionId(raw)
  if (parsed.kind === 'err') throw new Error(`id inválido en el test: ${raw}`)
  return parsed.value
}

function bookedOf(schedule: Schedule, raw: string): number | undefined {
  return findSession(schedule, id(raw))?.booked
}

const spinning = id('ses-1')
const pilates = id('ses-4')
const lastSeat = id('ses-14')

describe('reserve', () => {
  it('descuenta un cupo de la sesión elegida y de ninguna otra', () => {
    const result = reserve(SEED_SCHEDULE, spinning)
    expect(result.kind).toBe('ok')
    if (result.kind !== 'ok') return
    expect(bookedOf(result.value, 'ses-1')).toBe(15)
    expect(bookedOf(result.value, 'ses-2')).toBe(bookedOf(SEED_SCHEDULE, 'ses-2'))
  })

  it('no muta el estado anterior', () => {
    reserve(SEED_SCHEDULE, spinning)
    expect(bookedOf(SEED_SCHEDULE, 'ses-1')).toBe(14)
  })

  it('rechaza una sesión llena: Pilates arranca sin cupos', () => {
    expect(availabilityOf(findSession(SEED_SCHEDULE, pilates)!)).toEqual({ kind: 'full' })
    expect(reserve(SEED_SCHEDULE, pilates)).toEqual({ kind: 'err', error: 'full' })
  })

  it('rechaza un id que no existe', () => {
    expect(reserve(SEED_SCHEDULE, id('ses-999'))).toEqual({ kind: 'err', error: 'not_found' })
  })

  it('reserva el último cupo y luego rechaza: nunca booked > capacity', () => {
    const first = reserve(SEED_SCHEDULE, lastSeat)
    expect(first.kind).toBe('ok')
    if (first.kind !== 'ok') return
    expect(availabilityOf(findSession(first.value, lastSeat)!)).toEqual({ kind: 'full' })
    expect(reserve(first.value, lastSeat)).toEqual({ kind: 'err', error: 'full' })
  })

  it('mantiene el invariante tras muchas reservas', () => {
    let schedule = SEED_SCHEDULE
    for (let i = 0; i < 50; i++) {
      for (const s of schedule.sessions) {
        const r = reserve(schedule, s.id)
        if (r.kind === 'ok') schedule = r.value
      }
    }
    for (const s of schedule.sessions) expect(s.booked).toBe(s.capacity)
  })
})

describe('parseSessionId', () => {
  it.each(['ses-1', 'ses-14', 'ses-9999'])('acepta %s', (raw) => {
    expect(parseSessionId(raw).kind).toBe('ok')
  })
  it.each([undefined, '', 'ses-', 'ses-abc', '1', 'SES-1', 'ses-1/../x', 'ses-12345'])('rechaza %s', (raw) => {
    expect(parseSessionId(raw)).toEqual({ kind: 'err', error: 'invalid' })
  })
})

describe('reducer RESERVE', () => {
  const booking = parseBooking({
    firstNames: 'Ana',
    lastNames: 'Pérez',
    dni: '12345678',
    phone: '987654321',
    email: 'ana@correo.pe',
  })
  if (booking.kind !== 'ok') throw new Error('booking de prueba inválido')

  it('confirma, descuenta un cupo y asigna un código de reserva', () => {
    const rq = requestIdFrom('rq-1')
    const next = reducer(initialState(SEED_SCHEDULE), {
      type: 'RESERVE',
      requestId: rq,
      sessionId: spinning,
      booking: booking.value,
    })
    expect(bookedOf(next.schedule, 'ses-1')).toBe(15)
    expect(next.ledger.get(rq)).toMatchObject({ kind: 'confirmed', bookingId: 'FF-0001' })
  })

  it('es idempotente: la misma solicitud enviada dos veces reserva un solo cupo', () => {
    const action = { type: 'RESERVE', requestId: requestIdFrom('rq-2'), sessionId: spinning, booking: booking.value } as const
    const once = reducer(initialState(SEED_SCHEDULE), action)
    const twice = reducer(once, action)
    expect(twice).toBe(once)
    expect(bookedOf(twice.schedule, 'ses-1')).toBe(15)
  })

  it('registra el rechazo de una sesión llena sin tocar el inventario', () => {
    const rq = requestIdFrom('rq-3')
    const start = initialState(SEED_SCHEDULE)
    const next = reducer(start, { type: 'RESERVE', requestId: rq, sessionId: pilates, booking: booking.value })
    expect(next.schedule).toBe(start.schedule)
    expect(next.ledger.get(rq)).toMatchObject({ kind: 'rejected', reason: 'full' })
  })
})
