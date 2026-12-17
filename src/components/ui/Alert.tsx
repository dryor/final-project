import { cva } from 'class-variance-authority'
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type AlertVariant = 'info' | 'success' | 'warning' | 'destructive'

const alertVariants = cva('flex gap-3 rounded-lg border p-4 text-sm [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0', {
  variants: {
    variant: {
      info: 'bg-card',
      success: 'border-success/30 bg-success/5 [&>svg]:text-success',
      warning: 'border-warning/30 bg-warning/5 [&>svg]:text-warning',
      destructive: 'border-destructive/30 bg-destructive/5 [&>svg]:text-destructive',
    },
  },
})

const ICON: Record<AlertVariant, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  destructive: CircleAlert,
}

export type AlertProps = {
  variant: AlertVariant
  title: string
  children?: ReactNode
  className?: string
}

export function Alert({ variant, title, children, className }: AlertProps) {
  const Icon = ICON[variant]
  const urgent = variant === 'destructive' || variant === 'warning'
  return (
    <div role={urgent ? 'alert' : 'status'} className={cn(alertVariants({ variant }), className)}>
      <Icon aria-hidden />
      <div className="grid gap-1">
        <p className="font-medium leading-5">{title}</p>
        {children && <div className="text-muted-foreground">{children}</div>}
      </div>
    </div>
  )
}
