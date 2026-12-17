import { err, ok, type Brand, type Result } from './result'

export type PersonName = Brand<string, 'PersonName'>
export type Dni = Brand<string, 'Dni'>
export type Phone = Brand<string, 'Phone'>
export type Email = Brand<string, 'Email'>

export type Booking = {
  readonly firstNames: PersonName
  readonly lastNames: PersonName
  readonly dni: Dni
  readonly phone: Phone
  readonly email: Email
}

export const BOOKING_FIELDS = ['firstNames', 'lastNames', 'dni', 'phone', 'email'] as const
export type BookingField = (typeof BOOKING_FIELDS)[number]

export type BookingDraft = Readonly<Record<BookingField, string>>
export type FieldErrors = Readonly<Partial<Record<BookingField, string>>>

export const EMPTY_DRAFT: BookingDraft = {
  firstNames: '',
  lastNames: '',
  dni: '',
  phone: '',
  email: '',
}

const NAME = /^\p{L}[\p{L}' -]*$/u
const DNI = /^\d{8}$/
const PHONE = /^9\d{8}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function parseName(raw: string, what: string): Result<PersonName, string> {
  const value = raw.trim().replace(/\s+/g, ' ')
  if (value === '') return err(`Ingresa tus ${what}.`)
  if (value.length < 2) return err(`Tus ${what} deben tener al menos 2 letras.`)
  if (value.length > 60) return err(`Tus ${what} no pueden pasar de 60 caracteres.`)
  if (!NAME.test(value)) return err(`Usa solo letras, espacios, apóstrofos o guiones.`)
  return ok(value as PersonName)
}

const parsers: { [K in BookingField]: (raw: string) => Result<Booking[K], string> } = {
  firstNames: (raw) => parseName(raw, 'nombres'),
  lastNames: (raw) => parseName(raw, 'apellidos'),
  dni: (raw) => {
    const value = raw.trim()
    if (value === '') return err('Ingresa tu DNI.')
    if (!DNI.test(value)) return err('El DNI tiene exactamente 8 dígitos.')
    return ok(value as Dni)
  },
  phone: (raw) => {
    const value = raw.replace(/[\s-]/g, '')
    if (value === '') return err('Ingresa tu celular.')
    if (!PHONE.test(value)) return err('El celular empieza con 9 y tiene 9 dígitos.')
    return ok(value as Phone)
  },
  email: (raw) => {
    const value = raw.trim().toLowerCase()
    if (value === '') return err('Ingresa tu correo.')
    if (value.length > 254 || !EMAIL.test(value)) return err('Revisa el formato: nombre@dominio.com')
    return ok(value as Email)
  },
}

/** Valida todos los campos y devuelve el Booking o todos los errores a la vez. */
export function parseBooking(raw: BookingDraft): Result<Booking, FieldErrors> {
  const firstNames = parsers.firstNames(raw.firstNames)
  const lastNames = parsers.lastNames(raw.lastNames)
  const dni = parsers.dni(raw.dni)
  const phone = parsers.phone(raw.phone)
  const email = parsers.email(raw.email)
  if (
    firstNames.kind === 'ok' &&
    lastNames.kind === 'ok' &&
    dni.kind === 'ok' &&
    phone.kind === 'ok' &&
    email.kind === 'ok'
  ) {
    return ok({
      firstNames: firstNames.value,
      lastNames: lastNames.value,
      dni: dni.value,
      phone: phone.value,
      email: email.value,
    })
  }
  const results = { firstNames, lastNames, dni, phone, email }
  const errors: Partial<Record<BookingField, string>> = {}
  for (const field of BOOKING_FIELDS) {
    const result = results[field]
    if (result.kind === 'err') errors[field] = result.error
  }
  return err(errors)
}
