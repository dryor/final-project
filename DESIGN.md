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
