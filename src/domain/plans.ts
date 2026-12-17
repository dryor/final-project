import { err, ok, type Brand, type Result } from './result'

export type PlanId = Brand<string, 'PlanId'>

export function parsePlanId(raw: string): Result<PlanId, 'invalid'> {
  return /^[a-z][a-z-]{1,30}$/.test(raw) ? ok(raw as PlanId) : err('invalid')
}

export type Period = 'day' | 'fortnight' | 'month' | 'year'

export type Plan = {
  readonly id: PlanId
  readonly name: string
  readonly pricePen: number
  readonly period: Period
}

export type BillingView = 'monthly' | 'long'

export const BILLING_VIEWS: readonly { value: BillingView; label: string }[] = [
  { value: 'monthly', label: 'Mensual' },
  { value: 'long', label: 'Larga duración' },
]

export type Quote = {
  readonly amountPen: number
  readonly per: 'month' | 'year'
  readonly billed: { readonly amountPen: number; readonly every: Period }
}

const DAYS_PER: Record<Period, number> = { day: 1, fortnight: 15, month: 365 / 12, year: 365 }

const round2 = (n: number) => Math.round(n * 100) / 100

export function yearlyCost(plan: Plan): number {
  if (plan.period === 'year') return plan.pricePen
  if (plan.period === 'month') return plan.pricePen * 12
  return round2((plan.pricePen * DAYS_PER.year) / DAYS_PER[plan.period])
}

/**
 * Precio según la periodicidad elegida.
 * Mensual: cuánto cuesta por mes (Anual = 1099 / 12).
 * Larga duración: cuánto cuesta por 12 meses (Básico = 129 × 12).
 */
export function quote(plan: Plan, view: BillingView): Quote {
  const billed = { amountPen: plan.pricePen, every: plan.period }
  return view === 'monthly'
    ? { amountPen: round2(yearlyCost(plan) / 12), per: 'month', billed }
    : { amountPen: yearlyCost(plan), per: 'year', billed }
}

/** Ahorro anual de `plan` frente a `baseline` (0 si no ahorra). */
export function yearlySavings(plan: Plan, baseline: Plan): number {
  return Math.max(0, round2(yearlyCost(baseline) - yearlyCost(plan)))
}

export function cheapest(plans: readonly Plan[]): Plan | undefined {
  return plans.reduce<Plan | undefined>((min, p) => (!min || p.pricePen < min.pricePen ? p : min), undefined)
}

export const PERIOD_LABEL: Record<Period, { per: string; every: string }> = {
  day: { per: 'día', every: 'por día' },
  fortnight: { per: '15 días', every: 'cada 15 días' },
  month: { per: 'mes', every: 'cada mes' },
  year: { per: 'año', every: 'una vez al año' },
}

export function formatPen(amount: number): string {
  const decimals = Number.isInteger(amount) ? 0 : 2
  const n = amount.toLocaleString('es-PE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return `S/ ${n}`
}
