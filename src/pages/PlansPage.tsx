import { useState } from 'react'
import { PlanCard } from '../components/PlanCard'
import { Card } from '../components/ui/Card'
import { RadioGroup } from '../components/ui/RadioGroup'
import { FEATURED_PLAN, SPECIAL_PLANS, TIER_PLANS, copyOf } from '../data'
import { BILLING_VIEWS, PERIOD_LABEL, formatPen, quote, yearlySavings, type BillingView } from '../domain/plans'

export function PlansPage() {
  const [view, setView] = useState<BillingView>('monthly')
  const baseline = TIER_PLANS[0]

  return (
    <div className="container-page grid gap-16 py-16">
      <title>Planes · FuerzaFit</title>
      <header className="grid justify-items-center gap-4 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Planes simples, sin matrícula</h1>
        <p className="max-w-xl text-muted-foreground">
          Todos incluyen acceso a la sede San Isidro. Cambia la periodicidad para comparar cuánto pagas.
        </p>
        <RadioGroup label="Periodicidad" value={view} options={BILLING_VIEWS} onChange={setView} />
      </header>

      <section aria-label="Planes principales" className="grid grid-cols-12 items-stretch gap-6">
        {TIER_PLANS.map((plan) => {
          const copy = copyOf(plan.id)
          const savings = baseline ? yearlySavings(plan, baseline) : 0
          return (
            <div key={plan.id} className="col-span-12 md:col-span-4">
              <PlanCard
                plan={plan}
                quote={quote(plan, view)}
                blurb={copy.blurb}
                perks={copy.perks}
                featured={plan.id === FEATURED_PLAN}
                {...(savings > 0 ? { highlight: `Ahorra ${formatPen(savings)} al año` } : {})}
              />
            </div>
          )
        })}
      </section>

      <section aria-labelledby="special-title" className="grid grid-cols-12 gap-6">
        <div className="col-span-12 grid content-start gap-2 md:col-span-4">
          <h2 id="special-title" className="text-xl font-semibold tracking-tight">
            Planes especiales
          </h2>
          <p className="text-sm text-muted-foreground">Para probar, para estudiar o para tu equipo de trabajo.</p>
        </div>
        <Card padding="none" className="col-span-12 md:col-span-8">
          <ul className="divide-y">
            {SPECIAL_PLANS.map((plan) => (
              <li key={plan.id} className="flex items-center justify-between gap-4 px-6 py-4">
                <div className="grid gap-0.5">
                  <p className="font-medium">{plan.name}</p>
                  <p className="text-sm text-muted-foreground">{copyOf(plan.id).blurb}</p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="num text-lg font-semibold">{formatPen(plan.pricePen)}</span>
                  <span className="text-sm text-muted-foreground"> /{PERIOD_LABEL[plan.period].per}</span>
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  )
}
