import json
import re
import subprocess
import sys
from pathlib import Path

PROJECT = Path(sys.argv[1]).resolve()
OUT = Path(sys.argv[2]).resolve()
SRC = PROJECT / 'src'
CAPTURAS = OUT.parent / 'capturas'


def read(rel):
    return (PROJECT / rel).read_text()


def tree(root):
    lines = [root.name + '/']

    def walk(d, prefix):
        entries = sorted(d.iterdir(), key=lambda p: (p.is_file(), p.name))
        for i, p in enumerate(entries):
            last = i == len(entries) - 1
            lines.append(prefix + ('└── ' if last else '├── ') + p.name + ('/' if p.is_dir() else ''))
            if p.is_dir():
                walk(p, prefix + ('    ' if last else '│   '))

    walk(root, '')
    return '\n'.join(lines)


def exported_blocks(text, kinds=('type',)):
    lines = text.split('\n')
    blocks = []
    i = 0
    starts = tuple(f'export {k} ' for k in kinds)
    while i < len(lines):
        if lines[i].startswith(starts):
            start = i
            j = i - 1
            if j >= 0 and lines[j].strip().endswith('*/'):
                while j >= 0 and not lines[j].lstrip().startswith('/**'):
                    j -= 1
                start = j
            k = i + 1
            while k < len(lines) and lines[k].strip() != '' and not lines[k].startswith('export ') and not lines[k].startswith('/**'):
                k += 1
            blocks.append('\n'.join(lines[start:k]).rstrip())
            i = k
        else:
            i += 1
    return blocks


def literal_consts(text):
    return re.findall(r'^export const \w+ = \[[^\n]*\] as const$', text, re.M)


def function_signatures(text):
    sigs = []
    for m in re.finditer(r'^export function [^\n]*?(?:\{$|\n(?:  .*\n)*?\)[^\n]*\{$)', text, re.M):
        sig = m.group(0).rstrip(' {').rstrip()
        before = text[:m.start()].rstrip('\n').split('\n')
        if before and before[-1].strip().startswith('/**') and before[-1].strip().endswith('*/'):
            sig = before[-1] + '\n' + sig
        sigs.append(sig)
    for m in re.finditer(r'^export const (ok|err) = .*$', text, re.M):
        sigs.append(m.group(0))
    return sigs


def ts_block(code):
    return f'```ts\n{code}\n```'


out = []
w = out.append

w('# FuerzaFit SPA · Datos para el informe, la PPT y el guion del video\n')
w('Todo lo que sigue sale del código real de `fuerzafit-spa`. Las secciones marcadas "tal cual" son copias exactas de los archivos, extraídas por `tools/datos.py`.\n')

w('## 1. Árbol de `src`\n')
w('```\n' + tree(SRC) + '\n```\n')

w('## 2. Rutas\n')
w('Definidas en `src/App.tsx` con react-router 8 en modo declarativo (`<BrowserRouter useTransitions={false}>` en `src/main.tsx`). Todas cuelgan de una layout route (`Layout`: skip link, `<Header/>`, `<main><Outlet/></main>` y footer).\n')
w('| Ruta | Componente | Archivo | Qué muestra |')
w('| --- | --- | --- | --- |')
w('| `/` (index) | `HomePage` | `src/pages/HomePage.tsx` | Hero sobre grilla tenue y bento 7/5: próximas sesiones con cupos en vivo, "desde S/ 25", sede, 3 pasos |')
w('| `/planes` | `PlansPage` | `src/pages/PlansPage.tsx` | 3 niveles con Plus invertido, radiogroup Mensual / Larga duración, planes especiales |')
w('| `/clases` | `ClassesPage` | `src/pages/ClassesPage.tsx` | Búsqueda facetada en la URL, tabla con CapacityBar, contador y empty state |')
w('| `/clases/:id` | `ReservePage` → `Checkout` | `src/pages/ReservePage.tsx` | Wizard de 2 pasos con stepper y resumen lateral. Id inválido o inexistente: `NotFoundView` "Clase no encontrada" |')
w('| `*` | `NotFoundPage` | `src/pages/NotFoundPage.tsx` | 404 "Página no encontrada" |')
w('')
w('Otros componentes de `App.tsx`: `Layout` (layout route) y `ScrollToTopOnPathChange` (vuelve arriba al cambiar de ruta).\n')
w('Código de las rutas, tal cual:\n')
app = read('src/App.tsx')
w('```tsx\n' + app[app.index('export function App()'):].rstrip() + '\n```\n')

w('## 3. Componentes reutilizables\n')
usage = {
    'Header': ('src/components/Header.tsx', 'App.tsx (Layout, en todas las rutas)'),
    'Button / buttonVariants': ('src/components/ui/Button.tsx', '`<Button>`: ClassCard, FilterSidebar, ClassesPage, ReservePage. `buttonVariants()` para `<Link>` con aspecto de botón: Header, ClassCard, PlanCard, HomePage, NotFoundPage, ReservePage'),
    'Badge': ('src/components/ui/Badge.tsx', 'ClassCard (AvailabilityBadge), PlanCard, HomePage'),
    'Card / CardTitle / CardDescription': ('src/components/ui/Card.tsx', '`Card`: PlanCard, HomePage, PlansPage, ClassesPage, ReservePage. `CardTitle`: HomePage, ReservePage. `CardDescription`: HomePage'),
    'Alert': ('src/components/ui/Alert.tsx', 'ReservePage (sesión llena, confirmada, rechazada)'),
    'RadioGroup': ('src/components/ui/RadioGroup.tsx', 'PlansPage (periodicidad), ClassesPage (día), FilterSidebar (sede y nivel)'),
    'PlanCard': ('src/components/PlanCard.tsx', 'PlansPage'),
    'ClassCard (variantes `row` y `table`)': ('src/components/ClassCard.tsx', '`row`: HomePage (próximas sesiones). `table`: ClassesPage (filas de la tabla)'),
    'AvailabilityBadge': ('src/components/ClassCard.tsx', 'ClassCard (ambas variantes), ReservePage (resumen lateral)'),
    'CapacityBar': ('src/components/CapacityBar.tsx', 'ClassCard (ambas variantes), ReservePage (resumen lateral)'),
    'FilterSidebar': ('src/components/FilterSidebar.tsx', 'ClassesPage'),
    'Stepper': ('src/components/Stepper.tsx', 'ReservePage'),
}
w('| Componente | Archivo | Dónde se usa |')
w('| --- | --- | --- |')
for name, (path, where) in usage.items():
    w(f'| {name} | `{path}` | {where} |')
w('')
w('Variantes con `cva`: Button (`variant`: primary, secondary, outline, ghost, inverted, link; `size`: sm, md, lg, icon), Badge (`variant`: default, secondary, outline, destructive, warning, success), Card (`tone`: default, muted, inverted; `padding`: none, md), Alert (`variant`: info, success, warning, destructive).\n')
w('### Props, tal cual\n')
for rel in ['src/components/Header.tsx', 'src/components/ui/Button.tsx', 'src/components/ui/Badge.tsx', 'src/components/ui/Card.tsx',
            'src/components/ui/Alert.tsx', 'src/components/ui/RadioGroup.tsx', 'src/components/PlanCard.tsx', 'src/components/ClassCard.tsx',
            'src/components/CapacityBar.tsx', 'src/components/FilterSidebar.tsx', 'src/components/Stepper.tsx']:
    text = read(rel)
    blocks = exported_blocks(text)
    inline = re.findall(r'^(?:export )?function (\w+)\(([^)]*\}: \{[^\n]*\})\)', text, re.M)
    w(f'**`{rel}`**\n')
    if blocks:
        w(ts_block('\n\n'.join(blocks)))
    for fname, sig in inline:
        w(f'Props en línea de `{fname}`: `{sig}`\n')
    if not blocks and not inline:
        w('Sin props: `export function Header()`.\n')
    w('')

w('## 4. Dominio: tipos, interfaces y firmas, tal cual\n')
w('Todo `src/domain/` es TypeScript puro, sin React. Los comentarios `/** */` son los contratos tal como están en el código.\n')
for f in ['result.ts', 'catalog.ts', 'session.ts', 'booking.ts', 'reservations.ts', 'checkout.ts', 'filters.ts', 'plans.ts']:
    text = (SRC / 'domain' / f).read_text()
    blocks = exported_blocks(text)
    sigs = function_signatures(text)
    w(f'### `src/domain/{f}`\n')
    consts = literal_consts(text)
    if consts:
        w('Constantes de las que dependen los tipos:\n')
        w(ts_block('\n'.join(consts)))
        w('')
    if blocks:
        w('Tipos:\n')
        w(ts_block('\n\n'.join(blocks)))
    if sigs:
        w('\nFunciones exportadas (firma):\n')
        w(ts_block('\n'.join(sigs)))
    w('')

w('## 5. Estado: dueño y eventos\n')
w('Regla del diseño: cada estado tiene un solo dueño y lo derivable se calcula en cada render.\n')
w('### 5.1 Quién es dueño de qué\n')
w('| Estado | Dueño | Dónde se declara | Tipo |')
w('| --- | --- | --- | --- |')
w('| Filtros de `/clases` (sede, disciplinas, nivel, día, texto) | **URL** (`?sede&disciplina&nivel&dia&q`) | `useSearchParams()` en `ClassesPage.tsx` | `Filters`, leído con `parseFilters(params)` |')
w('| Sesión elegida | **URL** (`/clases/:id`) | `useParams()` en `ReservePage.tsx` | `SessionId` vía `parseSessionId(id)` |')
w('| Inventario de cupos (`schedule`) | **Store** global (`useReducer` + Context) | `StoreProvider` en `src/state/store.tsx`, inicializado con `SEED_SCHEDULE` | `Schedule` |')
w('| Resultado de cada reserva (`ledger`) | **Store** global | mismo `StoreProvider` | `Ledger = ReadonlyMap<RequestId, ReservationOutcome>` |')
w('| Periodicidad de precios | **Local** | `useState<BillingView>(\'monthly\')` en `PlansPage.tsx` | `\'monthly\' \\| \'long\'` |')
w('| Fase del wizard | **Local** | `useState<BookingPhase>({ kind: \'editing\' })` en `Checkout` (`ReservePage.tsx`) | `editing \\| reviewing \\| submitting` |')
w('| Campos del formulario | **Local** | `useState<BookingDraft>(EMPTY_DRAFT)` en `Checkout` | 5 strings |')
w('| Campos tocados | **Local** | `useState<ReadonlySet<BookingField>>(new Set())` en `Checkout` | conjunto de campos |')
w('| Filtros como objeto | **Derivado** | `useMemo(() => parseFilters(params))` en `ClassesPage` | `Filters` |')
w('| Lista filtrada | **Derivado** | `useMemo(() => applyFilters(sessions, filters))` en `ClassesPage` | `Session[]` |')
w('| Sesiones por día (números del selector de día) | **Derivado** | `useMemo(() => countByDay(sessions, filters))` en `ClassesPage` | `Record<Day, number>` |')
w('| Cupos restantes / llena | **Derivado** | `availabilityOf(session)` en ClassCard, CapacityBar, ReservePage | `{kind:\'open\', left} \\| {kind:\'full\'}` |')
w('| Precio mostrado y "Pagas…" | **Derivado** | `quote(plan, view)` en `PlansPage` | `Quote` |')
w('| "Ahorra S/ 449 al año" | **Derivado** | `yearlySavings(plan, baseline)` en `PlansPage` | número |')
w('| "desde S/ 25" | **Derivado** | `cheapest(ALL_PLANS)` en `HomePage` | `Plan` |')
w('| Próximas sesiones y cupos libres de la semana | **Derivado** | `upcoming(schedule, moment, 4)` y suma de `availabilityOf` en `HomePage` | `Session[]`, número |')
w('| Estado visible del wizard (incluye confirmada / rechazada) | **Derivado** | `resolveBookingForm(phase, ledger)` en `Checkout` | `BookingForm` |')
w('| Paso del stepper | **Derivado** | `stepOf(form)` | `{ current: 0 \\| 1, done }` |')
w('| Errores de validación visibles | **Derivado** | `parseBooking(draft)` filtrado por `touched`, en `DetailsForm` | `FieldErrors` |')
w('| Contador de filtros activos | **Derivado** | `activeFilterCount(filters)` | número |')
w('')
w('### 5.2 Eventos que cambian estado\n')
w('| Evento del usuario | Handler | Archivo | Estado que cambia | Efecto en pantalla |')
w('| --- | --- | --- | --- | --- |')
rows = [
    ('Elegir sede (radio)', '`onChange={(site) => onChange({ ...filters, site })}` → `update`', 'FilterSidebar.tsx:60 → ClassesPage.tsx:29', 'URL `?sede=`', 'La tabla y el contador se refiltran'),
    ('Marcar / desmarcar disciplina (checkbox)', '`onChange={() => onChange(toggleDiscipline(filters, d))}` → `update`', 'FilterSidebar.tsx:75 → ClassesPage.tsx:29', 'URL `?disciplina=` (repetido, orden de catálogo)', 'La tabla muestra solo esas disciplinas'),
    ('Elegir nivel (segmented)', '`onChange={(level) => onChange({ ...filters, level })}` → `update`', 'FilterSidebar.tsx:90 → ClassesPage.tsx:29', 'URL `?nivel=`', 'Refiltra la tabla'),
    ('Elegir día (day picker)', '`onChange={(day) => update({ ...filters, day })}`', 'ClassesPage.tsx:70', 'URL `?dia=`', 'Refiltra la tabla. Los números bajo cada día no cambian por el día elegido'),
    ('Escribir en la búsqueda', '`onChange={(e) => update({ ...filters, q: e.target.value })}`', 'ClassesPage.tsx:86', 'URL `?q=`', 'Filtra por disciplina, instructor, sala o nivel, sin tildes ni mayúsculas'),
    ('"Limpiar" (barra lateral)', '`onClick={() => onChange(EMPTY_FILTERS)}`', 'FilterSidebar.tsx:48', 'URL sin parámetros', 'Muestra las 14 sesiones. Deshabilitado si no hay filtros'),
    ('"Limpiar filtros" (barra superior y empty state)', '`onClick={clear}` → `update(EMPTY_FILTERS)`', 'ClassesPage.tsx:95, :106 y :30', 'URL sin parámetros', 'Vuelve a la tabla completa'),
    ('Flechas, Home y End en cualquier radiogroup', '`onKeyDown` → `select(index)` → `onChange(value)`', 'ui/RadioGroup.tsx:49 y :42', 'El dueño del radiogroup (URL o local)', 'Mueve foco y selección (WAI-ARIA, la selección sigue al foco)'),
    ('Cambiar periodicidad (Mensual / Larga duración)', '`onChange={setView}`', 'PlansPage.tsx:20', 'Local `view`', 'Mensual: Básico S/ 129, Plus S/ 159, Anual S/ 91.58 por mes. Larga duración: S/ 1,548, S/ 1,908 y S/ 1,099 por 12 meses'),
    ('Escribir en un campo del formulario', '`onChange={(e) => onDraft({ ...draft, [field]: e.target.value })}` (`onDraft={setDraft}`)', 'ReservePage.tsx:260 y :107', 'Local `draft`', 'Si el campo ya fue tocado, su error se recalcula en vivo'),
    ('Salir de un campo (blur)', '`onBlur={() => onTouch(field)}`', 'ReservePage.tsx:261 y :108', 'Local `touched`', 'Aparece el error del campo con `aria-invalid` y `aria-describedby`'),
    ('"Continuar" con datos inválidos', '`submit` → `onTouchAll()` y foco en el primer campo inválido', 'ReservePage.tsx:218, :109 y :226', 'Local `touched` (todos)', 'Todos los errores visibles y el foco va al primer campo con error'),
    ('"Continuar" con datos válidos', '`submit` → `onValid(parsed.value)` → `setPhase({ kind: \'reviewing\', booking })`', 'ReservePage.tsx:218 y :110', 'Local `phase`', 'Paso 2 "Revisa tu reserva", paso 1 del stepper con check, foco en el título'),
    ('"Editar datos"', '`onEdit` → `setPhase({ kind: \'editing\' })`', 'ReservePage.tsx:311 y :111', 'Local `phase`', 'Vuelve al paso 1 con los datos conservados'),
    ('"Confirmar reserva"', '`confirm()`: crea `RequestId`, pasa a `submitting` y a los 600 ms llama `reserve(...)`', 'ReservePage.tsx:68-74 y :314', 'Local `phase`; luego **store** (`schedule` y `ledger`)', 'Botón deshabilitado "Reservando…". Después: Alert verde "Tu código de reserva es FF-0001", stepper completo, cupos del resumen +1'),
    ('(interno) despacho de la reserva', '`useReserve()` → `dispatch({ type: \'RESERVE\', ...command })` → `reducer` → `reserve()`', 'state/store.tsx:34, domain/reservations.ts, domain/session.ts', 'Store: `booked + 1` y outcome en el ledger', '/clases e Inicio muestran el cupo descontado sin recargar. Si estaba llena: Alert rojo "La sesión se llenó"'),
    ('Doble clic en "Confirmar reserva"', 'Guarda en `confirm()` (`phase.kind !== \'reviewing\'`) y reducer idempotente por `requestId`', 'ReservePage.tsx:68, reservations.ts', 'Ninguno extra', 'Se descuenta un solo cupo (verificado: 19/20 → 20/20)'),
    ('"Reservar otro cupo"', '`restart()`: fase `editing`, `draft` vacío, `touched` vacío', 'ReservePage.tsx:76, :113 y :184', 'Local `phase`, `draft`, `touched`', 'Formulario vacío para la misma clase'),
    ('Clic en un `<Link>` o `<NavLink>`', 'react-router', 'Header.tsx, ClassCard.tsx, PlanCard.tsx, páginas', 'URL (ruta)', 'Cambia de vista sin recargar. El store se conserva. `ScrollToTopOnPathChange` (App.tsx:13) vuelve arriba'),
    ('Recargar la página (F5)', 'Navegador', '—', 'El store vuelve al seed. La URL se conserva', 'Se pierden las reservas. Los filtros de `/clases` se mantienen'),
]
for r in rows:
    w('| ' + ' | '.join(r) + ' |')
w('')

w('## 6. Tests\n')
w('| Archivo | Tests | Qué cubre |')
w('| --- | --- | --- |')
test_info = {
    'src/domain/session.test.ts': 'reserve (descuenta uno, no muta, rechaza llena, rechaza inexistente, último cupo, invariante tras muchas reservas); parseSessionId (3 válidos, 8 inválidos); reducer RESERVE (confirma con código FF-0001, idempotencia, rechazo sin tocar inventario)',
    'src/domain/booking.test.ts': 'parseBooking: formulario válido normalizado, todos los errores a la vez, 5 DNI inválidos, 4 celulares inválidos, 4 correos inválidos, 4 nombres inválidos, solo marca el campo que falla',
    'src/domain/filters.test.ts': 'parseFilters (5), serializeFilters (3: omite defaults, forma canónica, ida y vuelta), applyFilters y countByDay (5)',
    'src/domain/plans.test.ts': 'quote Mensual y Larga duración, ahorro del Anual (S/ 449), plan más barato (S/ 25)',
}
counts = {}
for rel in test_info:
    res = subprocess.run(['pnpm', 'exec', 'vitest', 'run', rel], cwd=PROJECT, capture_output=True, text=True)
    m = re.search(r'Tests\s+(\d+) passed', res.stdout)
    counts[rel] = m.group(1) if m else 'ERROR'
for rel, info in test_info.items():
    w(f'| `{rel}` | {counts[rel]} | {info} |')
total = subprocess.run(['pnpm', 'test'], cwd=PROJECT, capture_output=True, text=True)
summary = [l.strip() for l in total.stdout.splitlines() if re.search(r'Test Files|Tests |Duration|RUN', l)]
w('\nSalida resumida de `pnpm test`:\n')
w('```\n' + '\n'.join(summary) + '\n```\n')
verbose = subprocess.run(['pnpm', 'exec', 'vitest', 'run', '--reporter=verbose'], cwd=PROJECT, capture_output=True, text=True)
names = [re.sub(r'\s+\d+ms$', '', l.strip()) for l in verbose.stdout.splitlines() if l.strip().startswith(('✓', '×'))]
w('<details><summary>Lista completa de los ' + str(len(names)) + ' tests</summary>\n\n```\n' + '\n'.join(names) + '\n```\n</details>\n')

w('## 7. Versiones\n')
pkg = json.loads(read('package.json'))
w('`package.json`, tal cual:\n')
w('```json\n' + read('package.json').rstrip() + '\n```\n')
w('| Paquete | Versión |')
w('| --- | --- |')
w(f'| Gestor de paquetes | {pkg.get("packageManager")} |')
node = subprocess.run(['node', '-v'], capture_output=True, text=True).stdout.strip()
w(f'| Node.js usado en el desarrollo | {node} |')
for section in ('dependencies', 'devDependencies'):
    for name, ver in pkg.get(section, {}).items():
        w(f'| {name} ({"dep" if section == "dependencies" else "dev"}) | {ver} |')
w('')

w('## 8. Datos de muestra (seed `src/data.ts`)\n')
data = read('src/data.ts')
catalog = read('src/domain/catalog.ts')
plans = re.findall(r"plan\('([^']+)', '([^']+)', (\d+), '(\w+)'\)", data)
period_es = {'day': 'día', 'fortnight': '15 días', 'month': 'mes', 'year': 'año'}
tiers_block = data[data.index('TIER_PLANS'):data.index('SPECIAL_PLANS')]
w('### Planes\n')
w('| Plan | Id | Precio | Periodicidad | Grupo |')
w('| --- | --- | --- | --- | --- |')
for pid, name, price, period in plans:
    group = 'Nivel principal' + (' (destacado, invertido en oscuro)' if pid == 'plus' else '') if f"'{pid}'" in tiers_block else 'Plan especial'
    w(f'| {name} | `{pid}` | S/ {price} | {period_es[period]} | {group} |')
w('\nDerivados: Anual equivale a S/ 91.58 por mes y ahorra S/ 449 al año frente a Básico (S/ 1,548). El más barato es Pase diario, S/ 25, que alimenta el "desde S/ 25" de Inicio.\n')
w('### Sede y salas\n')
w('- Sede: **San Isidro**, Av. Javier Prado Este 1250, San Isidro. Horario: Lun a Sáb · 6:00 a 22:00.')
w('- Sala Ciclismo: Spinning y Funcional con **Carlos Mendoza**.')
w('- Sala Zen: Yoga, Pilates y Stretching con **Ana Lucía Torres**.\n')
rows = re.findall(r"\[(\d+), '(\w+)', '(\w+)', '([\d:]+)', (\d+), '(\w+)', (\d+), (\d+)\]", data)
labels = dict(re.findall(r"  (\w+): \{ label: '([^']+)'", catalog))
days = dict(re.findall(r"  (\w+): \{ short: '[^']+', long: '([^']+)' \}", catalog))
w(f'### Disciplinas y clases ({len(rows)} sesiones semanales)\n')
per = {}
for r in rows:
    per[r[1]] = per.get(r[1], 0) + 1
w('| Disciplina | Sesiones |')
w('| --- | --- |')
for d, n in per.items():
    w(f'| {labels.get(d, d)} | {n} |')
w('')
w('| Id | Disciplina | Día | Hora | Duración | Nivel | Aforo | Reservadas | Libres |')
w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
free_total = 0
cap_total = 0
for n, d, day, start, dur, level, cap, booked in rows:
    free = int(cap) - int(booked)
    free_total += free
    cap_total += int(cap)
    w(f'| ses-{n} | {labels.get(d, d)} | {days.get(day, day)} | {start} | {dur} min | {level} | {cap} | {booked} | {free if free else "llena"} |')
w(f'\nAforo total semanal: {cap_total}. Cupos libres al cargar: {free_total}. Sesiones llenas al arrancar: Pilates ses-4 (martes 07:30) y ses-9 (jueves 19:00).\n')

w('## 9. Capturas\n')
res = json.loads((CAPTURAS / 'resultado.json').read_text())
w('Tomadas con `playwright-core` 1.66.0 (instalado en `fuerzafit-entregables/tools`) usando el Google Chrome del sistema en modo headless. Viewport 1440x900, `deviceScaleFactor` 1, contra `pnpm preview` (build de producción) en `http://localhost:4179`. Script: `fuerzafit-entregables/tools/capturas.mjs`.\n')
w('| Archivo | Estado | URL | Nota |')
w('| --- | --- | --- | --- |')
desc = {
    '01-inicio': 'Hero y comienzo del bento',
    '02-planes-mensual': 'Toggle en Mensual',
    '03-planes-larga': 'Toggle en Larga duración (clic en el radio)',
    '04-clases': 'Tabla sin filtros',
    '05-clases-filtrado': 'Filtros aplicados con clics: Yoga + Pilates + Principiante',
    '06-reserva-form': 'Spinning lunes 07:00 (14/20), paso 1 vacío',
    '07-reserva-error': 'Envío vacío: errores en los campos',
    '08-reserva-ok': 'Datos de prueba ficticios; confirmada; aforo pasa a 15/20',
    '09-clase-llena': 'Pilates martes 07:30 (12/12): aviso, sin formulario',
    '10-404': 'Ruta inexistente /no-existe',
}
for r in res['results']:
    state = 'Lograda' if r['ok'] else 'Fallida'
    note = '; '.join(x for x in [desc.get(r['name'], ''), r['note']] if x)
    w(f"| `capturas/{r['name']}.png` | {state} | `{r['url']}` | {note} |")
failed = [r for r in res['results'] if not r['ok']]
w('')
w(f"Resultado final: {len(res['results']) - len(failed)} de {len(res['results'])} logradas. Errores de consola durante las capturas: {len(res['consoleErrors'])}.\n")
w('URL de la captura filtrada (05): `http://localhost:4179/clases?disciplina=yoga&disciplina=pilates&nivel=principiante`. Muestra 3 filas: Yoga lunes 08:30, Pilates jueves 19:00 (llena) y Yoga sábado 09:00.\n')
w('Incidencia: en el primer intento la captura 05 falló porque el selector del script, `getByLabel(\'Yoga\')`, también coincidía con los enlaces "Reservar Yoga…" (strict mode violation de Playwright). Se acotó a `getByRole(\'checkbox\', { name: \'Yoga\', exact: true })` y en el segundo intento salieron las 10. No fue un fallo de la app.\n')
w('Datos usados en el formulario de la captura 08 (ficticios): Lucía Ramírez Soto, DNI 45678912, celular 987654321, lucia.ramirez@example.com.\n')

w('## 10. DESIGN.md completo\n')
w('````markdown\n' + read('DESIGN.md').rstrip() + '\n````\n')
w('## 11. README.md completo\n')
w('````markdown\n' + read('README.md').rstrip() + '\n````\n')

OUT.write_text('\n'.join(out) + '\n')
print(f'{OUT}: {len(out)} bloques, {OUT.stat().st_size} bytes')
