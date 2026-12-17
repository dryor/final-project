import { useId, type ReactNode } from 'react'
import {
  DISCIPLINE,
  DISCIPLINES,
  LEVELS,
  LEVEL_LABEL,
  SITE,
  SITES,
  type Level,
  type SiteId,
} from '../domain/catalog'
import { activeFilterCount, EMPTY_FILTERS, toggleDiscipline, type Filters } from '../domain/filters'
import { Button } from './ui/Button'
import { RadioGroup, type RadioOption } from './ui/RadioGroup'

const SITE_OPTIONS: readonly RadioOption<SiteId | 'all'>[] = [
  { value: 'all', label: 'Todas las sedes' },
  ...SITES.map((id) => ({ value: id, label: SITE[id].name })),
]

const LEVEL_OPTIONS: readonly RadioOption<Level | 'all'>[] = [
  { value: 'all', label: 'Todos' },
  ...LEVELS.map((level) => ({ value: level, label: LEVEL_LABEL[level] })),
]

export type FilterSidebarProps = {
  filters: Filters
  onChange: (next: Filters) => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-b pb-6 last:border-0">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  )
}

export function FilterSidebar({ filters, onChange }: FilterSidebarProps) {
  const idPrefix = useId()
  const active = activeFilterCount(filters)

  return (
    <aside aria-label="Filtros" className="grid content-start gap-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Filtros</h2>
        <Button variant="link" size="sm" disabled={active === 0} onClick={() => onChange(EMPTY_FILTERS)}>
          Limpiar
        </Button>
      </div>

      <Section title="Sede">
        <RadioGroup
          label="Sede"
          appearance="list"
          orientation="vertical"
          value={filters.site}
          options={SITE_OPTIONS}
          onChange={(site) => onChange({ ...filters, site })}
        />
      </Section>

      <Section title="Disciplina">
        <fieldset className="grid gap-1">
          <legend className="sr-only">Disciplina</legend>
          {DISCIPLINES.map((d) => {
            const id = `${idPrefix}-${d}`
            return (
              <label key={d} htmlFor={id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-accent">
                <input
                  id={id}
                  type="checkbox"
                  checked={filters.disciplines.includes(d)}
                  onChange={() => onChange(toggleDiscipline(filters, d))}
                  className="size-4 rounded border-input accent-primary"
                />
                {DISCIPLINE[d].label}
              </label>
            )
          })}
        </fieldset>
      </Section>

      <Section title="Nivel">
        <RadioGroup
          label="Nivel"
          value={filters.level}
          options={LEVEL_OPTIONS}
          onChange={(level) => onChange({ ...filters, level })}
          className="grid w-full grid-cols-2"
          optionClassName="px-2 text-xs"
        />
      </Section>
    </aside>
  )
}
