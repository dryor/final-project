import type { Booking } from './booking'
import type { Brand } from './result'
import { reserve, type ReserveError, type Schedule, type SessionId } from './session'

export type RequestId = Brand<string, 'RequestId'>
export type BookingId = Brand<string, 'BookingId'>

export function requestIdFrom(raw: string): RequestId {
  return raw as RequestId
}

export type ReservationOutcome =
  | {
      readonly kind: 'confirmed'
      readonly bookingId: BookingId
      readonly sessionId: SessionId
      readonly booking: Booking
    }
  | { readonly kind: 'rejected'; readonly sessionId: SessionId; readonly reason: ReserveError }

export type Ledger = ReadonlyMap<RequestId, ReservationOutcome>

export type StoreState = {
  readonly schedule: Schedule
  readonly ledger: Ledger
}

export type Action = {
  readonly type: 'RESERVE'
  readonly requestId: RequestId
  readonly sessionId: SessionId
  readonly booking: Booking
}

export function initialState(schedule: Schedule): StoreState {
  return { schedule, ledger: new Map() }
}

function nextBookingId(ledger: Ledger): BookingId {
  let confirmed = 0
  for (const outcome of ledger.values()) if (outcome.kind === 'confirmed') confirmed++
  return `FF-${String(confirmed + 1).padStart(4, '0')}` as BookingId
}

function record(ledger: Ledger, id: RequestId, outcome: ReservationOutcome): Ledger {
  const next = new Map(ledger)
  next.set(id, outcome)
  return next
}

/** Idempotente por requestId: una solicitud repetida no reserva un segundo cupo. */
export function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'RESERVE': {
      if (state.ledger.has(action.requestId)) return state
      const result = reserve(state.schedule, action.sessionId)
      if (result.kind === 'err') {
        return {
          ...state,
          ledger: record(state.ledger, action.requestId, {
            kind: 'rejected',
            sessionId: action.sessionId,
            reason: result.error,
          }),
        }
      }
      return {
        schedule: result.value,
        ledger: record(state.ledger, action.requestId, {
          kind: 'confirmed',
          bookingId: nextBookingId(state.ledger),
          sessionId: action.sessionId,
          booking: action.booking,
        }),
      }
    }
  }
}
