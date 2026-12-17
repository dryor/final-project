import { Search, SearchX } from 'lucide-react'
import { useId, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { ClassCard } from '../components/ClassCard'
import { FilterSidebar } from '../components/FilterSidebar'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { RadioGroup, type RadioOption } from '../components/ui/RadioGroup'
import { DAYS, DAY_LABEL, type Day } from '../domain/catalog'
import {
  EMPTY_FILTERS,
  activeFilterCount,
  applyFilters,
  countByDay,
  parseFilters,
  serializeFilters,
  type Filters,
} from '../domain/filters'
import { useSchedule } from '../state/store'

export function ClassesPage() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const { sessions } = useSchedule()
  const results = useMemo(() => applyFilters(sessions, filters), [sessions, filters])
  const dayCounts = useMemo(() => countByDay(sessions, filters), [sessions, filters])
  const searchId = useId()

  const update = (next: Filters) => setParams(serializeFilters(next), { replace: true })
  const clear = () => update(EMPTY_FILTERS)

  const dayOptions: readonly RadioOption<Day | 'all'>[] = [
    { value: 'all', label: 'Todos' },
    ...DAYS.map((day) => ({
      value: day,
      ariaLabel: `${DAY_LABEL[day].long}, ${dayCounts[day]} sesiones`,
      label: (
        <span className="grid justify-items-center leading-tight">
          <span>{DAY_LABEL[day].short}</span>
          <span className="num text-[10px] opacity-60">{dayCounts[day]}</span>
        </span>
      ),
    })),
  ]

  const total = sessions.length
  const shown = results.length

  return (
    <div className="container-page grid gap-8 py-12">
      <title>Clases · FuerzaFit</title>
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Clases de la semana</h1>
        <p className="text-muted-foreground">Filtra, revisa los cupos y reserva. Los filtros quedan en la URL para compartirlos.</p>
      </header>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <FilterSidebar filters={filters} onChange={update} />
          </div>
        </div>

        <div className="col-span-12 grid content-start gap-4 lg:col-span-9">
          <div className="overflow-x-auto">
            <RadioGroup
              label="Día"
              value={filters.day}
              options={dayOptions}
              onChange={(day) => update({ ...filters, day })}
              optionClassName="min-w-12 px-2"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-60 flex-1">
              <label htmlFor={searchId} className="sr-only">
                Buscar por disciplina, instructor o sala
              </label>
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id={searchId}
                type="search"
                value={filters.q}
                maxLength={60}
                onChange={(e) => update({ ...filters, q: e.target.value })}
                placeholder="Buscar por disciplina, instructor o sala"
                className="h-9 w-full rounded-md border border-input bg-background pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <p aria-live="polite" className="text-sm text-muted-foreground">
              <span className="num font-medium text-foreground">{shown}</span> de <span className="num">{total}</span> sesiones
            </p>
            {activeFilterCount(filters) > 0 && (
              <Button variant="ghost" size="sm" onClick={clear}>
                Limpiar filtros
              </Button>
            )}
          </div>

          {shown === 0 ? (
            <Card className="grid justify-items-center gap-3 py-16 text-center">
              <SearchX aria-hidden className="size-8 text-muted-foreground" />
              <h2 className="font-semibold">Ninguna sesión coincide</h2>
              <p className="max-w-sm text-sm text-muted-foreground">Prueba con otro día, otra disciplina o quita algún filtro.</p>
              <Button variant="outline" onClick={clear}>
                Limpiar filtros
              </Button>
            </Card>
          ) : (
            <Card padding="none" className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Sesiones que coinciden con los filtros</caption>
                <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Clase</th>
                    <th scope="col" className="px-4 py-3 font-medium">Horario</th>
                    <th scope="col" className="px-4 py-3 font-medium">Instructor</th>
                    <th scope="col" className="px-4 py-3 font-medium">Sala</th>
                    <th scope="col" className="px-4 py-3 font-medium">Cupos</th>
                    <th scope="col" className="px-4 py-3">
                      <span className="sr-only">Acción</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((s) => (
                    <ClassCard key={s.id} session={s} variant="table" />
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
