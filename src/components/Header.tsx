import { Dumbbell } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { cn } from '../lib/cn'
import { buttonVariants } from './ui/Button'

const NAV = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/planes', label: 'Planes', end: false },
  { to: '/clases', label: 'Clases', end: false },
] as const

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-6">
        <Link to="/" className="flex items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
            <Dumbbell aria-hidden className="size-4" />
          </span>
          FuerzaFit
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isActive ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/clases" className={cn(buttonVariants({ size: 'sm' }), 'ml-auto hidden sm:inline-flex')}>
          Reservar clase
        </Link>
      </div>
    </header>
  )
}
