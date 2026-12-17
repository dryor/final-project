import { describe, expect, it } from 'vitest'
import { ALL_PLANS, TIER_PLANS } from '../data'
import { cheapest, formatPen, quote, yearlySavings } from './plans'

const [basico, plus, anual] = TIER_PLANS

describe('quote', () => {
  it('Mensual muestra el precio por mes, incluso del plan anual', () => {
    expect(quote(basico!, 'monthly')).toMatchObject({ amountPen: 129, per: 'month' })
    expect(quote(plus!, 'monthly')).toMatchObject({ amountPen: 159, per: 'month' })
    expect(quote(anual!, 'monthly')).toMatchObject({ amountPen: 91.58, per: 'month', billed: { amountPen: 1099, every: 'year' } })
  })

  it('Larga duración muestra el costo de 12 meses', () => {
    expect(quote(basico!, 'long')).toMatchObject({ amountPen: 1548, per: 'year', billed: { amountPen: 129, every: 'month' } })
    expect(quote(anual!, 'long')).toMatchObject({ amountPen: 1099, per: 'year' })
  })

  it('el anual ahorra frente a pagar Básico 12 meses', () => {
    expect(yearlySavings(anual!, basico!)).toBe(449)
    expect(yearlySavings(plus!, basico!)).toBe(0)
  })

  it('el plan más barato es el pase diario de S/ 25', () => {
    expect(cheapest(ALL_PLANS)?.pricePen).toBe(25)
    expect(formatPen(25)).toBe('S/ 25')
  })
})
