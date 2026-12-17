import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { PERIOD_LABEL, formatPen, type Plan, type Quote } from '../domain/plans'
import { cn } from '../lib/cn'
import { Badge } from './ui/Badge'
import { buttonVariants } from './ui/Button'
import { Card } from './ui/Card'

export type PlanCardProps = {
  plan: Plan
  quote: Quote
  blurb: string
  perks: readonly string[]
  featured?: boolean
  highlight?: string
}

export function PlanCard({ plan, quote, blurb, perks, featured = false, highlight }: PlanCardProps) {
  const unit = quote.per === 'month' ? 'mes' : '12 meses'
  return (
    <Card
      tone={featured ? 'inverted' : 'default'}
      className={cn('relative flex h-full flex-col gap-6', featured && 'shadow-xl md:-my-4 md:py-10')}
      aria-label={`Plan ${plan.name}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">{plan.name}</h3>
        {featured && <Badge className="bg-primary-foreground text-primary">Más elegido</Badge>}
        {!featured && highlight && <Badge variant="success">{highlight}</Badge>}
      </div>
      <p className={cn('text-sm', featured ? 'text-zinc-400' : 'text-muted-foreground')}>{blurb}</p>
      <div aria-live="polite">
        <p className="flex items-baseline gap-1">
          <span className="num text-4xl font-semibold tracking-tight">{formatPen(quote.amountPen)}</span>
          <span className={cn('text-sm', featured ? 'text-zinc-400' : 'text-muted-foreground')}>/{unit}</span>
        </p>
        <p className={cn('mt-1 text-xs', featured ? 'text-zinc-400' : 'text-muted-foreground')}>
          Pagas <span className="num">{formatPen(quote.billed.amountPen)}</span> {PERIOD_LABEL[quote.billed.every].every}
        </p>
      </div>
      <ul className="grid gap-2 text-sm">
        {perks.map((perk) => (
          <li key={perk} className="flex items-start gap-2">
            <Check aria-hidden className={cn('mt-0.5 size-4 shrink-0', featured ? 'text-zinc-300' : 'text-success')} />
            {perk}
          </li>
        ))}
      </ul>
      <Link
        to="/clases"
        className={cn(buttonVariants({ variant: featured ? 'inverted' : 'outline' }), 'mt-auto w-full')}
      >
        Elegir {plan.name}
      </Link>
    </Card>
  )
}
