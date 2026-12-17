import { describe, expect, it } from 'vitest'
import { parseBooking, type BookingDraft } from './booking'

const valid: BookingDraft = {
  firstNames: '  María   José ',
  lastNames: "D'Angelo Quispe",
  dni: '45678912',
  phone: '987 654 321',
  email: '  Maria.Jose@Correo.PE ',
}

describe('parseBooking', () => {
  it('acepta un formulario válido y normaliza espacios, celular y correo', () => {
    expect(parseBooking(valid)).toEqual({
      kind: 'ok',
      value: {
        firstNames: 'María José',
        lastNames: "D'Angelo Quispe",
        dni: '45678912',
        phone: '987654321',
        email: 'maria.jose@correo.pe',
      },
    })
  })

  it('devuelve todos los errores a la vez cuando todo está vacío', () => {
    const result = parseBooking({ firstNames: '', lastNames: '', dni: '', phone: '', email: '' })
    expect(result.kind).toBe('err')
    if (result.kind !== 'err') return
    expect(Object.keys(result.error).sort()).toEqual(['dni', 'email', 'firstNames', 'lastNames', 'phone'])
  })

  it.each(['1234567', '123456789', '1234567a', '12 345 678', ''])('rechaza el DNI %j', (dni) => {
    const result = parseBooking({ ...valid, dni })
    expect(result.kind === 'err' && result.error.dni).toBeTruthy()
  })

  it.each(['887654321', '98765432', '9876543210', '9a7654321'])('rechaza el celular %j', (phone) => {
    const result = parseBooking({ ...valid, phone })
    expect(result.kind === 'err' && result.error.phone).toBeTruthy()
  })

  it.each(['sin-arroba', 'a@b', 'a @b.pe', '@correo.pe'])('rechaza el correo %j', (email) => {
    const result = parseBooking({ ...valid, email })
    expect(result.kind === 'err' && result.error.email).toBeTruthy()
  })

  it.each(['A', 'Ana3', '<script>', ' '])('rechaza el nombre %j', (firstNames) => {
    const result = parseBooking({ ...valid, firstNames })
    expect(result.kind === 'err' && result.error.firstNames).toBeTruthy()
  })

  it('solo marca el campo que falla', () => {
    const result = parseBooking({ ...valid, dni: '123' })
    expect(result.kind === 'err' && Object.keys(result.error)).toEqual(['dni'])
  })
})
