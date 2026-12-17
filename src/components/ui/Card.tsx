import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

export const cardVariants = cva('rounded-lg border', {
  variants: {
    tone: {
      default: 'bg-card text-card-foreground',
      muted: 'bg-muted/60 text-card-foreground',
      inverted: 'border-primary bg-primary text-primary-foreground',
    },
    padding: {
      none: '',
      md: 'p-6',
    },
  },
  defaultVariants: { tone: 'default', padding: 'md' },
})

export type CardProps = ComponentProps<'div'> & VariantProps<typeof cardVariants>

export function Card({ className, tone, padding, ...props }: CardProps) {
  return <div className={cn(cardVariants({ tone, padding }), className)} {...props} />
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 className={cn('text-base font-semibold tracking-tight', className)} {...props} />
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />
}
