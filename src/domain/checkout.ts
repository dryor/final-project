import type { Booking } from './booking'
import type { BookingId, Ledger, RequestId } from './reservations'
import type { ReserveError } from './session'

export type BookingPhase =
  | { readonly kind: 'editing' }
  | { readonly kind: 'reviewing'; readonly booking: Booking }
  | { readonly kind: 'submitting'; readonly booking: Booking; readonly requestId: RequestId }

export type BookingForm =
  | { readonly kind: 'editing' }
  | { readonly kind: 'reviewing'; readonly booking: Booking }
  | { readonly kind: 'submitting'; readonly booking: Booking; readonly requestId: RequestId }
  | { readonly kind: 'confirmed'; readonly bookingId: BookingId; readonly booking: Booking }
  | { readonly kind: 'rejected'; readonly reason: ReserveError; readonly booking: Booking }

export function resolveBookingForm(phase: BookingPhase, ledger: Ledger): BookingForm {
  if (phase.kind !== 'submitting') return phase
  const outcome = ledger.get(phase.requestId)
  if (!outcome) return phase
  return outcome.kind === 'confirmed'
    ? { kind: 'confirmed', bookingId: outcome.bookingId, booking: outcome.booking }
    : { kind: 'rejected', reason: outcome.reason, booking: phase.booking }
}

export const CHECKOUT_STEPS = [
  { label: 'Tus datos', description: 'Nombres, DNI y contacto' },
  { label: 'Confirmación', description: 'Revisa y reserva tu cupo' },
] as const

export function stepOf(form: BookingForm): { readonly current: 0 | 1; readonly done: boolean } {
  switch (form.kind) {
    case 'editing':
      return { current: 0, done: false }
    case 'reviewing':
    case 'submitting':
    case 'rejected':
      return { current: 1, done: false }
    case 'confirmed':
      return { current: 1, done: true }
  }
}
