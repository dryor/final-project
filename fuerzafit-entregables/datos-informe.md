# FuerzaFit SPA · Datos para el informe, la PPT y el guion del video

Todo lo que sigue sale del código real de `fuerzafit-spa`. Las secciones marcadas "tal cual" son copias exactas de los archivos, extraídas por `tools/datos.py`.

## 1. Árbol de `src`

```
src/
├── components/
│   ├── ui/
│   │   ├── Alert.tsx
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── RadioGroup.tsx
│   ├── CapacityBar.tsx
│   ├── ClassCard.tsx
│   ├── FilterSidebar.tsx
│   ├── Header.tsx
│   ├── PlanCard.tsx
│   └── Stepper.tsx
├── domain/
│   ├── booking.test.ts
│   ├── booking.ts
│   ├── catalog.ts
│   ├── checkout.ts
│   ├── filters.test.ts
│   ├── filters.ts
│   ├── plans.test.ts
│   ├── plans.ts
│   ├── reservations.ts
│   ├── result.ts
│   ├── session.test.ts
│   └── session.ts
├── lib/
│   ├── cn.ts
│   └── present.ts
├── pages/
│   ├── ClassesPage.tsx
│   ├── HomePage.tsx
│   ├── NotFoundPage.tsx
│   ├── PlansPage.tsx
│   └── ReservePage.tsx
├── state/
│   └── store.tsx
├── App.tsx
├── data.ts
├── index.css
└── main.tsx
```

## 2. Rutas

Definidas en `src/App.tsx` con react-router 8 en modo declarativo (`<BrowserRouter useTransitions={false}>` en `src/main.tsx`). Todas cuelgan de una layout route (`Layout`: skip link, `<Header/>`, `<main><Outlet/></main>` y footer).

| Ruta | Componente | Archivo | Qué muestra |
| --- | --- | --- | --- |
| `/` (index) | `HomePage` | `src/pages/HomePage.tsx` | Hero sobre grilla tenue y bento 7/5: próximas sesiones con cupos en vivo, "desde S/ 25", sede, 3 pasos |
| `/planes` | `PlansPage` | `src/pages/PlansPage.tsx` | 3 niveles con Plus invertido, radiogroup Mensual / Larga duración, planes especiales |
| `/clases` | `ClassesPage` | `src/pages/ClassesPage.tsx` | Búsqueda facetada en la URL, tabla con CapacityBar, contador y empty state |
| `/clases/:id` | `ReservePage` → `Checkout` | `src/pages/ReservePage.tsx` | Wizard de 2 pasos con stepper y resumen lateral. Id inválido o inexistente: `NotFoundView` "Clase no encontrada" |
| `*` | `NotFoundPage` | `src/pages/NotFoundPage.tsx` | 404 "Página no encontrada" |

Otros componentes de `App.tsx`: `Layout` (layout route) y `ScrollToTopOnPathChange` (vuelve arriba al cambiar de ruta).

Código de las rutas, tal cual:

```tsx
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="planes" element={<PlansPage />} />
        <Route path="clases" element={<ClassesPage />} />
        <Route path="clases/:id" element={<ReservePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
```

## 3. Componentes reutilizables

| Componente | Archivo | Dónde se usa |
| --- | --- | --- |
| Header | `src/components/Header.tsx` | App.tsx (Layout, en todas las rutas) |
| Button / buttonVariants | `src/components/ui/Button.tsx` | `<Button>`: ClassCard, FilterSidebar, ClassesPage, ReservePage. `buttonVariants()` para `<Link>` con aspecto de botón: Header, ClassCard, PlanCard, HomePage, NotFoundPage, ReservePage |
| Badge | `src/components/ui/Badge.tsx` | ClassCard (AvailabilityBadge), PlanCard, HomePage |
| Card / CardTitle / CardDescription | `src/components/ui/Card.tsx` | `Card`: PlanCard, HomePage, PlansPage, ClassesPage, ReservePage. `CardTitle`: HomePage, ReservePage. `CardDescription`: HomePage |
| Alert | `src/components/ui/Alert.tsx` | ReservePage (sesión llena, confirmada, rechazada) |
| RadioGroup | `src/components/ui/RadioGroup.tsx` | PlansPage (periodicidad), ClassesPage (día), FilterSidebar (sede y nivel) |
| PlanCard | `src/components/PlanCard.tsx` | PlansPage |
| ClassCard (variantes `row` y `table`) | `src/components/ClassCard.tsx` | `row`: HomePage (próximas sesiones). `table`: ClassesPage (filas de la tabla) |
| AvailabilityBadge | `src/components/ClassCard.tsx` | ClassCard (ambas variantes), ReservePage (resumen lateral) |
| CapacityBar | `src/components/CapacityBar.tsx` | ClassCard (ambas variantes), ReservePage (resumen lateral) |
| FilterSidebar | `src/components/FilterSidebar.tsx` | ClassesPage |
| Stepper | `src/components/Stepper.tsx` | ReservePage |

Variantes con `cva`: Button (`variant`: primary, secondary, outline, ghost, inverted, link; `size`: sm, md, lg, icon), Badge (`variant`: default, secondary, outline, destructive, warning, success), Card (`tone`: default, muted, inverted; `padding`: none, md), Alert (`variant`: info, success, warning, destructive).

### Props, tal cual

**`src/components/Header.tsx`**

Sin props: `export function Header()`.


**`src/components/ui/Button.tsx`**

```ts
export type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonVariants>
```

**`src/components/ui/Badge.tsx`**

```ts
export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>
```

**`src/components/ui/Card.tsx`**

```ts
export type CardProps = ComponentProps<'div'> & VariantProps<typeof cardVariants>
```

**`src/components/ui/Alert.tsx`**

```ts
export type AlertProps = {
  variant: AlertVariant
  title: string
  children?: ReactNode
  className?: string
}
```

**`src/components/ui/RadioGroup.tsx`**

```ts
export type RadioOption<T extends string> = {
  readonly value: T
  readonly label: ReactNode
  readonly ariaLabel?: string
  readonly disabled?: boolean
}

export type RadioGroupProps<T extends string> = {
  label: string
  value: T
  options: readonly RadioOption<T>[]
  onChange: (value: T) => void
  appearance?: Appearance
  orientation?: 'horizontal' | 'vertical'
  className?: string
  optionClassName?: string
}
```

**`src/components/PlanCard.tsx`**

```ts
export type PlanCardProps = {
  plan: Plan
  quote: Quote
  blurb: string
  perks: readonly string[]
  featured?: boolean
  highlight?: string
}
```

**`src/components/ClassCard.tsx`**

```ts
export type ClassCardProps = { session: Session; variant: 'row' | 'table' }
```
Props en línea de `AvailabilityBadge`: `{ session }: { session: Session }`

Props en línea de `ReserveAction`: `{ session, size = 'sm' }: { session: Session; size?: 'sm' | 'md' }`

Props en línea de `ClassRow`: `{ session }: { session: Session }`

Props en línea de `ClassTableRow`: `{ session }: { session: Session }`


**`src/components/CapacityBar.tsx`**

```ts
export type CapacityBarProps = {
  session: Pick<Session, 'capacity' | 'booked'>
  showCount?: boolean
  className?: string
}
```

**`src/components/FilterSidebar.tsx`**

```ts
export type FilterSidebarProps = {
  filters: Filters
  onChange: (next: Filters) => void
}
```
Props en línea de `Section`: `{ title, children }: { title: string; children: ReactNode }`


**`src/components/Stepper.tsx`**

```ts
export type StepperProps = {
  steps: readonly { readonly label: string; readonly description: string }[]
  current: number
  done: boolean
}
```

## 4. Dominio: tipos, interfaces y firmas, tal cual

Todo `src/domain/` es TypeScript puro, sin React. Los comentarios `/** */` son los contratos tal como están en el código.

### `src/domain/result.ts`

Tipos:

```ts
export type Result<T, E> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'err'; readonly error: E }

export type Brand<T, B extends string> = T & { readonly [brand]: B }
```

Funciones exportadas (firma):

```ts
export const ok = <T>(value: T): Result<T, never> => ({ kind: 'ok', value })
export const err = <E>(error: E): Result<never, E> => ({ kind: 'err', error })
```

### `src/domain/catalog.ts`

Constantes de las que dependen los tipos:

```ts
export const DAYS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'] as const
export const LEVELS = ['principiante', 'intermedio', 'avanzado'] as const
export const SITES = ['san-isidro'] as const
export const ROOMS = ['ciclismo', 'zen'] as const
export const DISCIPLINES = ['spinning', 'funcional', 'yoga', 'pilates', 'stretching'] as const
```

Tipos:

```ts
export type Day = (typeof DAYS)[number]

export type Level = (typeof LEVELS)[number]

export type SiteId = (typeof SITES)[number]

export type RoomId = (typeof ROOMS)[number]

export type InstructorId = 'carlos-mendoza' | 'ana-lucia-torres'

export type Discipline = (typeof DISCIPLINES)[number]

export type MinuteOfDay = Brand<number, 'MinuteOfDay'>
```

Funciones exportadas (firma):

```ts
/** Date#getDay() empieza en domingo. */
export function dayFromDate(date: Date): Day
export function parseMinuteOfDay(raw: string): MinuteOfDay | undefined
export function formatTime(t: number): string
export function isOneOf<T extends string>(values: readonly T[], raw: string | null): raw is T
```

### `src/domain/session.ts`

Tipos:

```ts
export type SessionId = Brand<string, 'SessionId'>

export type Session = {
  readonly id: SessionId
  readonly discipline: Discipline
  readonly instructor: InstructorId
  readonly room: RoomId
  readonly day: Day
  readonly start: MinuteOfDay
  readonly durationMin: number
  readonly level: Level
  readonly capacity: number
  readonly booked: number
}

export type Schedule = { readonly sessions: readonly Session[] }

export type Availability = { readonly kind: 'open'; readonly left: number } | { readonly kind: 'full' }

export type ReserveError = 'not_found' | 'full'

export type SessionSeed = {
  readonly id: SessionId
  readonly discipline: Discipline
  readonly day: Day
  readonly start: MinuteOfDay
  readonly durationMin: number
  readonly level: Level
  readonly capacity: number
  readonly booked: number
}

export type WeekMoment = { readonly day: Day; readonly minute: number }
```

Funciones exportadas (firma):

```ts
export function parseSessionId(raw: string | undefined): Result<SessionId, 'invalid'>
export function availabilityOf(s: Pick<Session, 'capacity' | 'booked'>): Availability
export function findSession(schedule: Schedule, id: SessionId): Session | undefined
/** La única operación que cambia cupos. Preserva booked ≤ capacity: rechaza con 'full' si no queda cupo. */
export function reserve(schedule: Schedule, id: SessionId): Result<Schedule, ReserveError>
export function makeSession(seed: SessionSeed): Result<Session, string>
export function compareByWeek(a: Session, b: Session): number
/** Ordena por cercanía a `from`; pasado el domingo continúa con el lunes siguiente. */
export function upcoming(schedule: Schedule, from: WeekMoment, limit: number): Session[]
```

### `src/domain/booking.ts`

Constantes de las que dependen los tipos:

```ts
export const BOOKING_FIELDS = ['firstNames', 'lastNames', 'dni', 'phone', 'email'] as const
```

Tipos:

```ts
export type PersonName = Brand<string, 'PersonName'>

export type Dni = Brand<string, 'Dni'>

export type Phone = Brand<string, 'Phone'>

export type Email = Brand<string, 'Email'>

export type Booking = {
  readonly firstNames: PersonName
  readonly lastNames: PersonName
  readonly dni: Dni
  readonly phone: Phone
  readonly email: Email
}

export type BookingField = (typeof BOOKING_FIELDS)[number]

export type BookingDraft = Readonly<Record<BookingField, string>>

export type FieldErrors = Readonly<Partial<Record<BookingField, string>>>
```

Funciones exportadas (firma):

```ts
/** Valida todos los campos y devuelve el Booking o todos los errores a la vez. */
export function parseBooking(raw: BookingDraft): Result<Booking, FieldErrors>
```

### `src/domain/reservations.ts`

Tipos:

```ts
export type RequestId = Brand<string, 'RequestId'>

export type BookingId = Brand<string, 'BookingId'>

export type ReservationOutcome =
  | {
      readonly kind: 'confirmed'
      readonly bookingId: BookingId
      readonly sessionId: SessionId
      readonly booking: Booking
    }
  | { readonly kind: 'rejected'; readonly sessionId: SessionId; readonly reason: ReserveError }

export type Ledger = ReadonlyMap<RequestId, ReservationOutcome>

export type StoreState = {
  readonly schedule: Schedule
  readonly ledger: Ledger
}

export type Action = {
  readonly type: 'RESERVE'
  readonly requestId: RequestId
  readonly sessionId: SessionId
  readonly booking: Booking
}
```

Funciones exportadas (firma):

```ts
export function requestIdFrom(raw: string): RequestId
export function initialState(schedule: Schedule): StoreState
/** Idempotente por requestId: una solicitud repetida no reserva un segundo cupo. */
export function reducer(state: StoreState, action: Action): StoreState
```

### `src/domain/checkout.ts`

Tipos:

```ts
export type BookingPhase =
  | { readonly kind: 'editing' }
  | { readonly kind: 'reviewing'; readonly booking: Booking }
  | { readonly kind: 'submitting'; readonly booking: Booking; readonly requestId: RequestId }

export type BookingForm =
  | { readonly kind: 'editing' }
  | { readonly kind: 'reviewing'; readonly booking: Booking }
  | { readonly kind: 'submitting'; readonly booking: Booking; readonly requestId: RequestId }
  | { readonly kind: 'confirmed'; readonly bookingId: BookingId; readonly booking: Booking }
  | { readonly kind: 'rejected'; readonly reason: ReserveError; readonly booking: Booking }
```

Funciones exportadas (firma):

```ts
export function resolveBookingForm(phase: BookingPhase, ledger: Ledger): BookingForm
export function stepOf(form: BookingForm): { readonly current: 0 | 1; readonly done: boolean }
```

### `src/domain/filters.ts`

Tipos:

```ts
export type Filters = {
  readonly site: SiteId | 'all'
  /** Vacío = todas. Sin duplicados, en el orden de DISCIPLINES. */
  readonly disciplines: readonly Discipline[]
  readonly level: Level | 'all'
  readonly day: Day | 'all'
  readonly q: string
}
```

Funciones exportadas (firma):

```ts
/** Acepta cualquier query string: lo desconocido cae al valor por defecto. */
export function parseFilters(params: URLSearchParams): Filters
/** Forma canónica: omite los valores por defecto, así parseFilters(serializeFilters(f)) equivale a f. */
export function serializeFilters(filters: Filters): URLSearchParams
export function toggleDiscipline(filters: Filters, d: Discipline): Filters
export function activeFilterCount(filters: Filters): number
export function normalize(text: string): string
export function applyFilters(sessions: readonly Session[], filters: Filters): Session[]
/** Sesiones por día con todas las facetas aplicadas salvo el día. */
export function countByDay(sessions: readonly Session[], filters: Filters): Record<Day, number>
```

### `src/domain/plans.ts`

Tipos:

```ts
export type PlanId = Brand<string, 'PlanId'>

export type Period = 'day' | 'fortnight' | 'month' | 'year'

export type Plan = {
  readonly id: PlanId
  readonly name: string
  readonly pricePen: number
  readonly period: Period
}

export type BillingView = 'monthly' | 'long'

export type Quote = {
  readonly amountPen: number
  readonly per: 'month' | 'year'
  readonly billed: { readonly amountPen: number; readonly every: Period }
}
```

Funciones exportadas (firma):

```ts
export function parsePlanId(raw: string): Result<PlanId, 'invalid'>
export function yearlyCost(plan: Plan): number
export function quote(plan: Plan, view: BillingView): Quote
/** Ahorro anual de `plan` frente a `baseline` (0 si no ahorra). */
export function yearlySavings(plan: Plan, baseline: Plan): number
export function cheapest(plans: readonly Plan[]): Plan | undefined
export function formatPen(amount: number): string
```

## 5. Estado: dueño y eventos

Regla del diseño: cada estado tiene un solo dueño y lo derivable se calcula en cada render.

### 5.1 Quién es dueño de qué

| Estado | Dueño | Dónde se declara | Tipo |
| --- | --- | --- | --- |
| Filtros de `/clases` (sede, disciplinas, nivel, día, texto) | **URL** (`?sede&disciplina&nivel&dia&q`) | `useSearchParams()` en `ClassesPage.tsx` | `Filters`, leído con `parseFilters(params)` |
| Sesión elegida | **URL** (`/clases/:id`) | `useParams()` en `ReservePage.tsx` | `SessionId` vía `parseSessionId(id)` |
| Inventario de cupos (`schedule`) | **Store** global (`useReducer` + Context) | `StoreProvider` en `src/state/store.tsx`, inicializado con `SEED_SCHEDULE` | `Schedule` |
| Resultado de cada reserva (`ledger`) | **Store** global | mismo `StoreProvider` | `Ledger = ReadonlyMap<RequestId, ReservationOutcome>` |
| Periodicidad de precios | **Local** | `useState<BillingView>('monthly')` en `PlansPage.tsx` | `'monthly' \| 'long'` |
| Fase del wizard | **Local** | `useState<BookingPhase>({ kind: 'editing' })` en `Checkout` (`ReservePage.tsx`) | `editing \| reviewing \| submitting` |
| Campos del formulario | **Local** | `useState<BookingDraft>(EMPTY_DRAFT)` en `Checkout` | 5 strings |
| Campos tocados | **Local** | `useState<ReadonlySet<BookingField>>(new Set())` en `Checkout` | conjunto de campos |
| Filtros como objeto | **Derivado** | `useMemo(() => parseFilters(params))` en `ClassesPage` | `Filters` |
| Lista filtrada | **Derivado** | `useMemo(() => applyFilters(sessions, filters))` en `ClassesPage` | `Session[]` |
| Sesiones por día (números del selector de día) | **Derivado** | `useMemo(() => countByDay(sessions, filters))` en `ClassesPage` | `Record<Day, number>` |
| Cupos restantes / llena | **Derivado** | `availabilityOf(session)` en ClassCard, CapacityBar, ReservePage | `{kind:'open', left} \| {kind:'full'}` |
| Precio mostrado y "Pagas…" | **Derivado** | `quote(plan, view)` en `PlansPage` | `Quote` |
| "Ahorra S/ 449 al año" | **Derivado** | `yearlySavings(plan, baseline)` en `PlansPage` | número |
| "desde S/ 25" | **Derivado** | `cheapest(ALL_PLANS)` en `HomePage` | `Plan` |
| Próximas sesiones y cupos libres de la semana | **Derivado** | `upcoming(schedule, moment, 4)` y suma de `availabilityOf` en `HomePage` | `Session[]`, número |
| Estado visible del wizard (incluye confirmada / rechazada) | **Derivado** | `resolveBookingForm(phase, ledger)` en `Checkout` | `BookingForm` |
| Paso del stepper | **Derivado** | `stepOf(form)` | `{ current: 0 \| 1, done }` |
| Errores de validación visibles | **Derivado** | `parseBooking(draft)` filtrado por `touched`, en `DetailsForm` | `FieldErrors` |
| Contador de filtros activos | **Derivado** | `activeFilterCount(filters)` | número |

### 5.2 Eventos que cambian estado

| Evento del usuario | Handler | Archivo | Estado que cambia | Efecto en pantalla |
| --- | --- | --- | --- | --- |
| Elegir sede (radio) | `onChange={(site) => onChange({ ...filters, site })}` → `update` | FilterSidebar.tsx:60 → ClassesPage.tsx:29 | URL `?sede=` | La tabla y el contador se refiltran |
| Marcar / desmarcar disciplina (checkbox) | `onChange={() => onChange(toggleDiscipline(filters, d))}` → `update` | FilterSidebar.tsx:75 → ClassesPage.tsx:29 | URL `?disciplina=` (repetido, orden de catálogo) | La tabla muestra solo esas disciplinas |
| Elegir nivel (segmented) | `onChange={(level) => onChange({ ...filters, level })}` → `update` | FilterSidebar.tsx:90 → ClassesPage.tsx:29 | URL `?nivel=` | Refiltra la tabla |
| Elegir día (day picker) | `onChange={(day) => update({ ...filters, day })}` | ClassesPage.tsx:70 | URL `?dia=` | Refiltra la tabla. Los números bajo cada día no cambian por el día elegido |
| Escribir en la búsqueda | `onChange={(e) => update({ ...filters, q: e.target.value })}` | ClassesPage.tsx:86 | URL `?q=` | Filtra por disciplina, instructor, sala o nivel, sin tildes ni mayúsculas |
| "Limpiar" (barra lateral) | `onClick={() => onChange(EMPTY_FILTERS)}` | FilterSidebar.tsx:48 | URL sin parámetros | Muestra las 14 sesiones. Deshabilitado si no hay filtros |
| "Limpiar filtros" (barra superior y empty state) | `onClick={clear}` → `update(EMPTY_FILTERS)` | ClassesPage.tsx:95, :106 y :30 | URL sin parámetros | Vuelve a la tabla completa |
| Flechas, Home y End en cualquier radiogroup | `onKeyDown` → `select(index)` → `onChange(value)` | ui/RadioGroup.tsx:49 y :42 | El dueño del radiogroup (URL o local) | Mueve foco y selección (WAI-ARIA, la selección sigue al foco) |
| Cambiar periodicidad (Mensual / Larga duración) | `onChange={setView}` | PlansPage.tsx:20 | Local `view` | Mensual: Básico S/ 129, Plus S/ 159, Anual S/ 91.58 por mes. Larga duración: S/ 1,548, S/ 1,908 y S/ 1,099 por 12 meses |
| Escribir en un campo del formulario | `onChange={(e) => onDraft({ ...draft, [field]: e.target.value })}` (`onDraft={setDraft}`) | ReservePage.tsx:260 y :107 | Local `draft` | Si el campo ya fue tocado, su error se recalcula en vivo |
| Salir de un campo (blur) | `onBlur={() => onTouch(field)}` | ReservePage.tsx:261 y :108 | Local `touched` | Aparece el error del campo con `aria-invalid` y `aria-describedby` |
| "Continuar" con datos inválidos | `submit` → `onTouchAll()` y foco en el primer campo inválido | ReservePage.tsx:218, :109 y :226 | Local `touched` (todos) | Todos los errores visibles y el foco va al primer campo con error |
| "Continuar" con datos válidos | `submit` → `onValid(parsed.value)` → `setPhase({ kind: 'reviewing', booking })` | ReservePage.tsx:218 y :110 | Local `phase` | Paso 2 "Revisa tu reserva", paso 1 del stepper con check, foco en el título |
| "Editar datos" | `onEdit` → `setPhase({ kind: 'editing' })` | ReservePage.tsx:311 y :111 | Local `phase` | Vuelve al paso 1 con los datos conservados |
| "Confirmar reserva" | `confirm()`: crea `RequestId`, pasa a `submitting` y a los 600 ms llama `reserve(...)` | ReservePage.tsx:68-74 y :314 | Local `phase`; luego **store** (`schedule` y `ledger`) | Botón deshabilitado "Reservando…". Después: Alert verde "Tu código de reserva es FF-0001", stepper completo, cupos del resumen +1 |
| (interno) despacho de la reserva | `useReserve()` → `dispatch({ type: 'RESERVE', ...command })` → `reducer` → `reserve()` | state/store.tsx:34, domain/reservations.ts, domain/session.ts | Store: `booked + 1` y outcome en el ledger | /clases e Inicio muestran el cupo descontado sin recargar. Si estaba llena: Alert rojo "La sesión se llenó" |
| Doble clic en "Confirmar reserva" | Guarda en `confirm()` (`phase.kind !== 'reviewing'`) y reducer idempotente por `requestId` | ReservePage.tsx:68, reservations.ts | Ninguno extra | Se descuenta un solo cupo (verificado: 19/20 → 20/20) |
| "Reservar otro cupo" | `restart()`: fase `editing`, `draft` vacío, `touched` vacío | ReservePage.tsx:76, :113 y :184 | Local `phase`, `draft`, `touched` | Formulario vacío para la misma clase |
| Clic en un `<Link>` o `<NavLink>` | react-router | Header.tsx, ClassCard.tsx, PlanCard.tsx, páginas | URL (ruta) | Cambia de vista sin recargar. El store se conserva. `ScrollToTopOnPathChange` (App.tsx:13) vuelve arriba |
| Recargar la página (F5) | Navegador | — | El store vuelve al seed. La URL se conserva | Se pierden las reservas. Los filtros de `/clases` se mantienen |

## 6. Tests

| Archivo | Tests | Qué cubre |
| --- | --- | --- |
| `src/domain/session.test.ts` | 20 | reserve (descuenta uno, no muta, rechaza llena, rechaza inexistente, último cupo, invariante tras muchas reservas); parseSessionId (3 válidos, 8 inválidos); reducer RESERVE (confirma con código FF-0001, idempotencia, rechazo sin tocar inventario) |
| `src/domain/booking.test.ts` | 20 | parseBooking: formulario válido normalizado, todos los errores a la vez, 5 DNI inválidos, 4 celulares inválidos, 4 correos inválidos, 4 nombres inválidos, solo marca el campo que falla |
| `src/domain/filters.test.ts` | 13 | parseFilters (5), serializeFilters (3: omite defaults, forma canónica, ida y vuelta), applyFilters y countByDay (5) |
| `src/domain/plans.test.ts` | 4 | quote Mensual y Larga duración, ahorro del Anual (S/ 449), plan más barato (S/ 25) |

Salida resumida de `pnpm test`:

```
RUN  v5.1.2 /home/paul/Projects/cibertec/web/fuerzafit-spa
Test Files  4 passed (4)
Tests  57 passed (57)
Duration  273ms (import 35%, transform 28%, tests 24%, worker 12%)
```

<details><summary>Lista completa de los 57 tests</summary>

```
✓ src/domain/filters.test.ts > parseFilters > sin parámetros devuelve los filtros vacíos
✓ src/domain/filters.test.ts > parseFilters > lee ?disciplina=yoga como en la URL compartida
✓ src/domain/filters.test.ts > parseFilters > lee todas las facetas
✓ src/domain/filters.test.ts > parseFilters > descarta valores desconocidos en lugar de fallar
✓ src/domain/filters.test.ts > parseFilters > quita duplicados y acepta la forma separada por comas
✓ src/domain/filters.test.ts > serializeFilters > omite los valores por defecto
✓ src/domain/filters.test.ts > serializeFilters > es canónica: el orden de selección no cambia la URL
✓ src/domain/filters.test.ts > serializeFilters > ida y vuelta por la URL conserva los filtros
✓ src/domain/filters.test.ts > applyFilters > sin filtros lista todo ordenado por día y hora
✓ src/domain/filters.test.ts > applyFilters > combina disciplinas con O y facetas con Y
✓ src/domain/filters.test.ts > applyFilters > busca sin tildes ni mayúsculas por instructor y sala
✓ src/domain/filters.test.ts > applyFilters > devuelve vacío si nada coincide
✓ src/domain/filters.test.ts > applyFilters > el conteo por día ignora el día elegido pero respeta las demás facetas
✓ src/domain/booking.test.ts > parseBooking > acepta un formulario válido y normaliza espacios, celular y correo
✓ src/domain/booking.test.ts > parseBooking > devuelve todos los errores a la vez cuando todo está vacío
✓ src/domain/booking.test.ts > parseBooking > rechaza el DNI "1234567"
✓ src/domain/booking.test.ts > parseBooking > rechaza el DNI "123456789"
✓ src/domain/booking.test.ts > parseBooking > rechaza el DNI "1234567a"
✓ src/domain/booking.test.ts > parseBooking > rechaza el DNI "12 345 678"
✓ src/domain/booking.test.ts > parseBooking > rechaza el DNI ""
✓ src/domain/booking.test.ts > parseBooking > rechaza el celular "887654321"
✓ src/domain/booking.test.ts > parseBooking > rechaza el celular "98765432"
✓ src/domain/booking.test.ts > parseBooking > rechaza el celular "9876543210"
✓ src/domain/booking.test.ts > parseBooking > rechaza el celular "9a7654321"
✓ src/domain/booking.test.ts > parseBooking > rechaza el correo "sin-arroba"
✓ src/domain/booking.test.ts > parseBooking > rechaza el correo "a@b"
✓ src/domain/booking.test.ts > parseBooking > rechaza el correo "a @b.pe"
✓ src/domain/booking.test.ts > parseBooking > rechaza el correo "@correo.pe"
✓ src/domain/booking.test.ts > parseBooking > rechaza el nombre "A"
✓ src/domain/booking.test.ts > parseBooking > rechaza el nombre "Ana3"
✓ src/domain/booking.test.ts > parseBooking > rechaza el nombre "<script>"
✓ src/domain/booking.test.ts > parseBooking > rechaza el nombre " "
✓ src/domain/booking.test.ts > parseBooking > solo marca el campo que falla
✓ src/domain/plans.test.ts > quote > Mensual muestra el precio por mes, incluso del plan anual
✓ src/domain/plans.test.ts > quote > Larga duración muestra el costo de 12 meses
✓ src/domain/plans.test.ts > quote > el anual ahorra frente a pagar Básico 12 meses
✓ src/domain/plans.test.ts > quote > el plan más barato es el pase diario de S/ 25
✓ src/domain/session.test.ts > reserve > descuenta un cupo de la sesión elegida y de ninguna otra
✓ src/domain/session.test.ts > reserve > no muta el estado anterior
✓ src/domain/session.test.ts > reserve > rechaza una sesión llena: Pilates arranca sin cupos
✓ src/domain/session.test.ts > reserve > rechaza un id que no existe
✓ src/domain/session.test.ts > reserve > reserva el último cupo y luego rechaza: nunca booked > capacity
✓ src/domain/session.test.ts > reserve > mantiene el invariante tras muchas reservas
✓ src/domain/session.test.ts > parseSessionId > acepta ses-1
✓ src/domain/session.test.ts > parseSessionId > acepta ses-14
✓ src/domain/session.test.ts > parseSessionId > acepta ses-9999
✓ src/domain/session.test.ts > parseSessionId > rechaza undefined
✓ src/domain/session.test.ts > parseSessionId > rechaza
✓ src/domain/session.test.ts > parseSessionId > rechaza ses-
✓ src/domain/session.test.ts > parseSessionId > rechaza ses-abc
✓ src/domain/session.test.ts > parseSessionId > rechaza 1
✓ src/domain/session.test.ts > parseSessionId > rechaza SES-1
✓ src/domain/session.test.ts > parseSessionId > rechaza ses-1/../x
✓ src/domain/session.test.ts > parseSessionId > rechaza ses-12345
✓ src/domain/session.test.ts > reducer RESERVE > confirma, descuenta un cupo y asigna un código de reserva
✓ src/domain/session.test.ts > reducer RESERVE > es idempotente: la misma solicitud enviada dos veces reserva un solo cupo
✓ src/domain/session.test.ts > reducer RESERVE > registra el rechazo de una sesión llena sin tocar el inventario
```
</details>

## 7. Versiones

`package.json`, tal cual:

```json
{
  "name": "fuerzafit-spa",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "packageManager": "pnpm@12.29.0",
  "scripts": {
    "dev": "vite",
    "typecheck": "tsc",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@fontsource-variable/geist": "5.3.1",
    "@fontsource-variable/geist-mono": "5.3.1",
    "class-variance-authority": "0.7.1",
    "clsx": "2.1.1",
    "lucide-react": "1.94.0",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "react-router": "8.5.5",
    "tailwind-merge": "3.7.3"
  },
  "devDependencies": {
    "@tailwindcss/vite": "4.3.5",
    "@types/react": "19.3.4",
    "@types/react-dom": "19.3.0",
    "@vitejs/plugin-react": "6.3.1",
    "tailwindcss": "4.3.5",
    "typescript": "7.1.2",
    "vite": "8.4.4",
    "vitest": "5.1.2"
  }
}
```

| Paquete | Versión |
| --- | --- |
| Gestor de paquetes | pnpm@12.29.0 |
| Node.js usado en el desarrollo | v24.14.0 |
| @fontsource-variable/geist (dep) | 5.3.1 |
| @fontsource-variable/geist-mono (dep) | 5.3.1 |
| class-variance-authority (dep) | 0.7.1 |
| clsx (dep) | 2.1.1 |
| lucide-react (dep) | 1.94.0 |
| react (dep) | 19.3.1 |
| react-dom (dep) | 19.3.1 |
| react-router (dep) | 8.5.5 |
| tailwind-merge (dep) | 3.7.3 |
| @tailwindcss/vite (dev) | 4.3.5 |
| @types/react (dev) | 19.3.4 |
| @types/react-dom (dev) | 19.3.0 |
| @vitejs/plugin-react (dev) | 6.3.1 |
| tailwindcss (dev) | 4.3.5 |
| typescript (dev) | 7.1.2 |
| vite (dev) | 8.4.4 |
| vitest (dev) | 5.1.2 |

## 8. Datos de muestra (seed `src/data.ts`)

### Planes

| Plan | Id | Precio | Periodicidad | Grupo |
| --- | --- | --- | --- | --- |
| Básico | `basico` | S/ 129 | mes | Nivel principal |
| Plus | `plus` | S/ 159 | mes | Nivel principal (destacado, invertido en oscuro) |
| Anual | `anual` | S/ 1099 | año | Nivel principal |
| Pase diario | `pase-diario` | S/ 25 | día | Plan especial |
| Quincenal | `quincenal` | S/ 79 | 15 días | Plan especial |
| Estudiante | `estudiante` | S/ 99 | mes | Plan especial |
| Corporativo | `corporativo` | S/ 119 | mes | Plan especial |

Derivados: Anual equivale a S/ 91.58 por mes y ahorra S/ 449 al año frente a Básico (S/ 1,548). El más barato es Pase diario, S/ 25, que alimenta el "desde S/ 25" de Inicio.

### Sede y salas

- Sede: **San Isidro**, Av. Javier Prado Este 1250, San Isidro. Horario: Lun a Sáb · 6:00 a 22:00.
- Sala Ciclismo: Spinning y Funcional con **Carlos Mendoza**.
- Sala Zen: Yoga, Pilates y Stretching con **Ana Lucía Torres**.

### Disciplinas y clases (14 sesiones semanales)

| Disciplina | Sesiones |
| --- | --- |
| Spinning | 4 |
| Yoga | 3 |
| Funcional | 3 |
| Pilates | 2 |
| Stretching | 2 |

| Id | Disciplina | Día | Hora | Duración | Nivel | Aforo | Reservadas | Libres |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ses-1 | Spinning | Lunes | 07:00 | 45 min | intermedio | 20 | 14 | 6 |
| ses-2 | Yoga | Lunes | 08:30 | 60 min | principiante | 16 | 9 | 7 |
| ses-3 | Funcional | Lunes | 19:00 | 50 min | avanzado | 18 | 17 | 1 |
| ses-4 | Pilates | Martes | 07:30 | 55 min | intermedio | 12 | 12 | llena |
| ses-5 | Stretching | Martes | 18:00 | 40 min | principiante | 14 | 5 | 9 |
| ses-6 | Spinning | Martes | 19:30 | 45 min | avanzado | 20 | 18 | 2 |
| ses-7 | Yoga | Miércoles | 07:00 | 60 min | intermedio | 16 | 6 | 10 |
| ses-8 | Funcional | Miércoles | 18:30 | 50 min | principiante | 18 | 10 | 8 |
| ses-9 | Pilates | Jueves | 19:00 | 55 min | principiante | 12 | 12 | llena |
| ses-10 | Spinning | Jueves | 07:00 | 45 min | principiante | 20 | 11 | 9 |
| ses-11 | Stretching | Viernes | 08:00 | 40 min | principiante | 14 | 3 | 11 |
| ses-12 | Funcional | Viernes | 19:00 | 50 min | intermedio | 18 | 15 | 3 |
| ses-13 | Yoga | Sábado | 09:00 | 75 min | principiante | 16 | 13 | 3 |
| ses-14 | Spinning | Sábado | 10:30 | 45 min | intermedio | 20 | 19 | 1 |

Aforo total semanal: 234. Cupos libres al cargar: 70. Sesiones llenas al arrancar: Pilates ses-4 (martes 07:30) y ses-9 (jueves 19:00).

## 9. Capturas

Tomadas con `playwright-core` 1.66.0 (instalado en `fuerzafit-entregables/tools`) usando el Google Chrome del sistema en modo headless. Viewport 1440x900, `deviceScaleFactor` 1, contra `pnpm preview` (build de producción) en `http://localhost:4179`. Script: `fuerzafit-entregables/tools/capturas.mjs`.

| Archivo | Estado | URL | Nota |
| --- | --- | --- | --- |
| `capturas/01-inicio.png` | Lograda | `http://localhost:4179/` | Hero y comienzo del bento |
| `capturas/02-planes-mensual.png` | Lograda | `http://localhost:4179/planes` | Toggle en Mensual |
| `capturas/03-planes-larga.png` | Lograda | `http://localhost:4179/planes` | Toggle en Larga duración (clic en el radio) |
| `capturas/04-clases.png` | Lograda | `http://localhost:4179/clases` | Tabla sin filtros; 14 filas |
| `capturas/05-clases-filtrado.png` | Lograda | `http://localhost:4179/clases?disciplina=yoga&disciplina=pilates&nivel=principiante` | Filtros aplicados con clics: Yoga + Pilates + Principiante; 3 filas |
| `capturas/06-reserva-form.png` | Lograda | `http://localhost:4179/clases/ses-1` | Spinning lunes 07:00 (14/20), paso 1 vacío |
| `capturas/07-reserva-error.png` | Lograda | `http://localhost:4179/clases/ses-1` | Envío vacío: errores en los campos; 5 campos con error |
| `capturas/08-reserva-ok.png` | Lograda | `http://localhost:4179/clases/ses-1` | Datos de prueba ficticios; confirmada; aforo pasa a 15/20; Tu código de reserva es FF-0001 |
| `capturas/09-clase-llena.png` | Lograda | `http://localhost:4179/clases/ses-4` | Pilates martes 07:30 (12/12): aviso, sin formulario |
| `capturas/10-404.png` | Lograda | `http://localhost:4179/no-existe` | Ruta inexistente /no-existe |

Resultado final: 10 de 10 logradas. Errores de consola durante las capturas: 0.

URL de la captura filtrada (05): `http://localhost:4179/clases?disciplina=yoga&disciplina=pilates&nivel=principiante`. Muestra 3 filas: Yoga lunes 08:30, Pilates jueves 19:00 (llena) y Yoga sábado 09:00.

Incidencia: en el primer intento la captura 05 falló porque el selector del script, `getByLabel('Yoga')`, también coincidía con los enlaces "Reservar Yoga…" (strict mode violation de Playwright). Se acotó a `getByRole('checkbox', { name: 'Yoga', exact: true })` y en el segundo intento salieron las 10. No fue un fallo de la app.

Datos usados en el formulario de la captura 08 (ficticios): Lucía Ramírez Soto, DNI 45678912, celular 987654321, lucia.ramirez@example.com.

## 10. DESIGN.md completo

````markdown
# FuerzaFit · Diseño

## Problema

Un catálogo de sesiones con aforo y un flujo de reserva. La regla que no se puede romper: **reservadas ≤ aforo** en toda sesión. El resto (cupos restantes, lista filtrada, precio por periodicidad) se deriva y no se guarda.

## Dos formas que consideré

### A. Store central de comandos

Un único `useReducer` global con todo: inventario, filtros, campos del formulario, paso del wizard y precio elegido. Acciones `SET_FILTER`, `SET_FIELD`, `NEXT_STEP`, `RESERVE`, `SET_BILLING`…

- A favor: un solo lugar para mirar.
- En contra:
  - Los filtros tendrían dos dueños, el store y la URL, y habría que sincronizarlos para cumplir "recargar `/clases?disciplina=yoga` conserva filtros".
  - El formulario guardaría `step: 2` y `confirmed: true` como booleanos sueltos que pueden contradecir al inventario.
  - Cada vista necesitaría conocer todo el `State` y todas las acciones.

### B. Núcleo de dominio puro y un dueño por estado (elegida)

| Estado | Único dueño | Cómo se cambia |
| --- | --- | --- |
| Inventario de cupos | Store (`useReducer` + Context) | Solo la acción `RESERVE`, que llama a `reserve()` |
| Desenlace de cada reserva | Store, en el `ledger` indexado por `RequestId` | El mismo `RESERVE` |
| Filtros | La URL (`?sede&disciplina&nivel&dia&q`) | `serializeFilters()` y `setSearchParams` |
| Periodicidad de precios | `useState` local de `/planes` | `RadioGroup` |
| Campos y campos tocados del formulario | `useState` local del checkout | `onChange` y `onBlur` |
| Fase del wizard | `useState` local: `editing | reviewing | submitting` | Botones del wizard |

Lo derivado se calcula en cada render: `availabilityOf()`, `applyFilters()`, `countByDay()`, `quote()`, `parseBooking()` para los errores visibles y `resolveBookingForm(phase, ledger)` para saber si la reserva quedó confirmada.

**Por qué B:**

1. **Un dueño por estado.** Los filtros solo existen en la URL, así que recargar o compartir el enlace conserva los filtros sin sincronizar nada. El inventario solo existe en el store.
2. **Una sola forma de cada tarea.** Cambiar cupos solo pasa por `reserve()`. Validar un DNI solo pasa por `parseBooking()`. Leer filtros solo pasa por `parseFilters()`.
3. **Los llamadores saben lo mínimo.** Una vista usa `useSchedule()`, `useLedger()` o `useReserve()`, nunca `dispatch` ni la forma del estado. `ClassesPage` no sabe cómo se codifica la URL.
4. **Estados inválidos irrepresentables.** "Confirmada" no se guarda en el componente: se deriva del ledger. No existe un `confirmed: true` que contradiga al inventario.

## Tipos

- Uniones discriminadas por `kind`, sin booleanos sincronizados:
  - `Result<T, E> = {kind:'ok', value} | {kind:'err', error}`
  - `Availability = {kind:'open', left} | {kind:'full'}`
  - `BookingForm = editing | reviewing | submitting | confirmed | rejected`
  - `ReservationOutcome = confirmed | rejected`
- Branded types (`SessionId`, `PlanId`, `Dni`, `Phone`, `Email`, `PersonName`, `MinuteOfDay`, `RequestId`, `BookingId`). Solo los fabrica su `parse*` en el borde:
  - `:id` de la URL → `parseSessionId`
  - Query string → `parseFilters`
  - Formulario → `parseBooking`
  - Seed → los mismos parsers; si un dato es inválido, la app falla al cargar

  Dentro del dominio nadie vuelve a validar.
- Catálogo cerrado (`Day`, `Level`, `Discipline`, `RoomId`, `InstructorId`, `SiteId`) como uniones de literales. Los `Record<Day, …>` son totales, así que buscar una etiqueta nunca da `undefined`.
- El instructor y la sala salen de la disciplina (`DISCIPLINE[d]`). No se puede sembrar "Yoga en Sala Ciclismo".

## Módulos

```
src/domain/            puro, sin React; probado con Vitest
  result.ts            Result, ok, err, Brand
  catalog.ts           días, niveles, sedes, salas, instructores, disciplinas, MinuteOfDay
  session.ts           Session, Schedule, availabilityOf, reserve, upcoming, parseSessionId
  booking.ts           Booking, BookingDraft, FieldErrors, parseBooking
  reservations.ts      StoreState, Action (RESERVE), reducer idempotente, ledger
  checkout.ts          BookingPhase, BookingForm, resolveBookingForm, stepOf
  filters.ts           Filters, parseFilters, serializeFilters, applyFilters, countByDay
  plans.ts             Plan, BillingView, quote, yearlySavings, cheapest, formatPen
src/data.ts            seed: sede, salas, 14 sesiones y 7 planes, construidos con los parsers del dominio
src/state/store.tsx    capa delgada: useReducer(reducer) + Context y hooks
src/components/        Header, Button, Badge, Card, Alert, RadioGroup, PlanCard, ClassCard, CapacityBar, FilterSidebar, Stepper
src/pages/             Inicio, Planes, Clases, Reservar, 404
```

Las dependencias van en una sola dirección: `pages → components → state → domain`. `domain` no importa nada de React.

## Reserva sin doble envío

1. El paso 2 genera un `RequestId` al confirmar y pasa a `submitting`. El botón queda deshabilitado.
2. Tras una latencia simulada de 600 ms se despacha `RESERVE {requestId, sessionId, booking}`.
3. El reducer es idempotente por `requestId`: si la misma solicitud llega dos veces (doble clic o el doble render de StrictMode), la segunda devuelve el mismo estado.
4. Si la sesión está llena, `reserve()` devuelve `err('full')`, el ledger registra el rechazo y el inventario no cambia.
````

## 11. README.md completo

````markdown
# FuerzaFit · Reserva de clases

SPA client-side para reservar clases en la sede San Isidro de FuerzaFit. Es el proyecto final de Desarrollo de Entornos Web.

**Stack:** React 19.3, Vite 8.4, TypeScript 7.1 (strict), Tailwind CSS 4.3 (configuración CSS-first con `@theme`), react-router 8.5 en modo declarativo, Vitest 5, class-variance-authority y lucide-react. Fuentes Geist y Geist Mono.

## Requisitos

- Node.js 20.19 o superior (probado con Node 24)
- pnpm 12.29.0. Si no lo tienes: `corepack enable`; corepack descarga la versión fijada en `packageManager` de `package.json`.

## Pasos

```bash
pnpm install      # instala dependencias
pnpm dev          # servidor de desarrollo en http://localhost:5173
```

Otros scripts:

| Comando | Qué hace |
| --- | --- |
| `pnpm typecheck` | `tsc` en modo strict, sin emitir archivos |
| `pnpm test` | Tests de comportamiento con Vitest: `reserve`, reducer, `parseBooking`, `parseFilters` y precios |
| `pnpm build` | Typecheck y build de producción en `dist/` |
| `pnpm preview` | Sirve `dist/` para revisarlo |

## Rutas

| Ruta | Vista |
| --- | --- |
| `/` | Inicio: hero, próximas sesiones con cupos en vivo, "desde S/ 25", sede y 3 pasos |
| `/planes` | Pricing de 3 niveles (Plus en oscuro), toggle Mensual / Larga duración y planes especiales |
| `/clases` | Búsqueda facetada: sede, disciplinas, nivel, día y texto. Los filtros van en la URL, p. ej. `/clases?disciplina=yoga&dia=lun` |
| `/clases/:id` | Reserva en 2 pasos con resumen de la clase. Si el id no es válido o no existe, muestra "Clase no encontrada" |
| `*` | 404 |

## Estado en memoria

No hay backend. El inventario de cupos vive en un store de React (`useReducer` + Context) que arranca con los datos de `src/data.ts`.

- Las reservas se reflejan al instante en `/clases` y en Inicio mientras navegas, porque la navegación es client-side.
- **Al recargar la página, o al abrir una URL directamente, el estado vuelve al seed.** Se pierden las reservas hechas y las dos sesiones de Pilates vuelven a estar llenas.
- Los filtros de `/clases` sí sobreviven a la recarga, porque viven en la URL y no en el store.

## Nota sobre BrowserRouter y HashRouter

La app usa `BrowserRouter`, con URLs limpias como `/clases/ses-3`. Para eso el servidor tiene que responder `index.html` en cualquier ruta:

- `pnpm dev` y `pnpm preview` ya lo hacen.
- Algunos hostings estáticos no lo hacen, como GitHub Pages o abrir `dist/index.html` desde el disco. Ahí, recargar `/clases` da 404 del servidor.

En ese caso tienes dos opciones:

1. Configurar el fallback del hosting: `_redirects` en Netlify, `rewrites` en Vercel o `404.html` en Pages.
2. Cambiar a `HashRouter` en `src/main.tsx`:

   ```tsx
   import { HashRouter } from 'react-router'
   // …
   <HashRouter useTransitions={false}>
     <StoreProvider>
       <App />
     </StoreProvider>
   </HashRouter>
   ```

   Las URLs pasan a ser `/#/clases?disciplina=yoga` y funcionan en cualquier hosting sin configurar nada. Para servir desde una subcarpeta, agrega también `base: './'` en `vite.config.ts`.

## Diseño

`DESIGN.md` explica el modelo de dominio, las dos alternativas que consideré y por qué elegí la actual.
````

