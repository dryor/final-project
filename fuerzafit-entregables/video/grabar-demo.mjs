import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE_URL ?? 'http://localhost:4179'
const DIR = dirname(fileURLToPath(import.meta.url))
const RAW_DIR = join(DIR, 'raw')
const WEBM = join(DIR, 'demo-fuerzafit.webm')
const MP4 = join(DIR, 'demo-fuerzafit.mp4')
const SIZE = { width: 1440, height: 900 }

const INTRO = {
  title: 'FuerzaFit',
  lines: ['Desarrollo de Entornos Web · Cibertec', 'Paul Jimmy Chávez Romero'],
}

function overlay(intro) {
  // about:blank tiene origen opaco y sessionStorage lanza error ahí.
  if (location.protocol === 'about:') return
  const css = `
    #demo-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 2147483647; font-family: "Geist Variable", system-ui, sans-serif; }
    #demo-card { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 18px; background: #18181b; color: #fafafa; text-align: center; opacity: 1; transition: opacity .6s ease; }
    #demo-card[hidden] { display: grid; opacity: 0; }
    #demo-card h1 { margin: 0; font-size: 88px; font-weight: 650; letter-spacing: -0.03em; }
    #demo-card p { margin: 0; font-size: 30px; color: #a1a1aa; }
    #demo-card p.strong { color: #fafafa; font-weight: 550; }
    #demo-card .rule { width: 96px; height: 4px; border-radius: 4px; background: #fafafa; margin: 6px 0; }
    #demo-caption { position: absolute; left: 40px; bottom: 40px; display: flex; align-items: center; gap: 14px; padding: 14px 24px 14px 18px; border-radius: 12px; background: rgba(24,24,27,.94); color: #fafafa; font-size: 26px; font-weight: 600; letter-spacing: -0.01em; box-shadow: 0 12px 32px rgba(0,0,0,.25); opacity: 0; transform: translateY(12px); transition: opacity .35s ease, transform .35s ease; }
    #demo-caption::before { content: ""; width: 5px; align-self: stretch; border-radius: 4px; background: #f59e0b; }
    #demo-caption.on { opacity: 1; transform: none; }
    #demo-url { position: absolute; right: 40px; bottom: 44px; display: flex; align-items: center; gap: 10px; max-width: 760px; padding: 10px 16px; border: 1px solid #e4e4e7; border-radius: 999px; background: rgba(255,255,255,.96); color: #18181b; font: 500 17px "Geist Mono Variable", ui-monospace, monospace; box-shadow: 0 8px 24px rgba(0,0,0,.12); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: box-shadow .3s ease, border-color .3s ease; }
    #demo-url::before { content: ""; width: 10px; height: 10px; border-radius: 50%; background: #16a34a; flex: none; }
    #demo-url.hl { border-color: #f59e0b; box-shadow: 0 0 0 4px rgba(245,158,11,.45), 0 8px 24px rgba(0,0,0,.12); }
    .demo-focus { outline: 4px solid #f59e0b !important; outline-offset: 4px !important; border-radius: 8px; transition: outline-color .2s ease; }
  `
  const store = window.sessionStorage

  function mount() {
    if (document.getElementById('demo-overlay')) return
    const style = document.createElement('style')
    style.textContent = css
    const root = document.createElement('div')
    root.id = 'demo-overlay'
    root.innerHTML = '<div id="demo-card"></div><div id="demo-caption"></div><div id="demo-url"></div>'
    document.documentElement.append(style, root)

    const url = root.querySelector('#demo-url')
    const sync = () => {
      const text = location.host + decodeURIComponent(location.pathname + location.search)
      if (url.textContent !== text) url.textContent = text
    }
    sync()
    setInterval(sync, 50)

    // Tras un F5 el documento es nuevo: se restauran tarjeta y subtítulo para que ningún fotograma quede sin overlay.
    const card = JSON.parse(store.getItem('demo-card') ?? 'null')
    if (card) api.card(card, true)
    else api.hideCard(true)
    const caption = store.getItem('demo-caption')
    if (caption) api.caption(caption, true)
  }

  const api = {
    card({ title, lines }, instant) {
      const el = document.getElementById('demo-card')
      el.innerHTML = `<h1>${title}</h1>${lines.length ? '<div class="rule"></div>' : ''}${lines.map((l, i) => `<p class="${i === lines.length - 1 ? 'strong' : ''}">${l}</p>`).join('')}`
      if (instant) el.style.transition = 'none'
      el.hidden = false
      requestAnimationFrame(() => (el.style.transition = ''))
      store.setItem('demo-card', JSON.stringify({ title, lines }))
    },
    hideCard(instant) {
      const el = document.getElementById('demo-card')
      if (instant) el.style.transition = 'none'
      el.hidden = true
      requestAnimationFrame(() => (el.style.transition = ''))
      store.removeItem('demo-card')
    },
    caption(text, instant) {
      const el = document.getElementById('demo-caption')
      el.textContent = text
      if (instant) el.style.transition = 'none'
      el.classList.add('on')
      requestAnimationFrame(() => (el.style.transition = ''))
      store.setItem('demo-caption', text)
    },
    highlightUrl(on) {
      document.getElementById('demo-url').classList.toggle('hl', on)
    },
  }
  window.__demo = api

  if (!store.getItem('demo-started')) {
    store.setItem('demo-started', '1')
    store.setItem('demo-card', JSON.stringify(intro))
  }
  if (document.documentElement) mount()
  else document.addEventListener('readystatechange', mount, { once: true })
}

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, slowMo: 140 })
rmSync(RAW_DIR, { recursive: true, force: true })
mkdirSync(RAW_DIR, { recursive: true })
const context = await browser.newContext({ viewport: SIZE, deviceScaleFactor: 1, locale: 'es-PE', recordVideo: { dir: RAW_DIR, size: SIZE } })
await context.addInitScript(overlay, INTRO)
const page = await context.newPage()
const t0 = Date.now()
const marks = []
const now = () => (Date.now() - t0) / 1000
const pause = (s) => page.waitForTimeout(s * 1000)

const caption = (text) => page.evaluate((t) => window.__demo.caption(t), text)
const highlightUrl = (on) => page.evaluate((v) => window.__demo.highlightUrl(v), on)

async function spotlight(locator, seconds = 0.9) {
  await locator.scrollIntoViewIfNeeded()
  await locator.evaluate((el) => el.classList.add('demo-focus'))
  await pause(seconds)
  await locator.evaluate((el) => el.classList.remove('demo-focus'))
}

async function clickWithFocus(locator) {
  await spotlight(locator, 0.7)
  await locator.click()
}

// pushState + popstate hace que react-router navegue sin recargar: no hay fotogramas en blanco y el store conserva la reserva.
async function spaGo(path) {
  await page.evaluate((p) => {
    history.pushState({ usr: null, key: Math.random().toString(36).slice(2, 10), idx: (history.state?.idx ?? 0) + 1 }, '', p)
    dispatchEvent(new PopStateEvent('popstate', { state: history.state }))
  }, path)
  await page.waitForURL(BASE + path)
}

async function smoothScroll(totalPx, seconds) {
  const steps = Math.round(seconds * 20)
  for (let i = 0; i < steps; i++) {
    await page.evaluate((dy) => window.scrollBy(0, dy), totalPx / steps)
    await page.waitForTimeout((seconds * 1000) / steps)
  }
}

function scene(name) {
  marks.push({ name, t: now() })
  console.log(`${now().toFixed(1)}s  ${name}`)
}

await page.goto(BASE + '/', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.locator('#demo-card:not([hidden])').waitFor()
const trimStart = now()
scene('Tarjeta de inicio')
await pause(4)

scene('1. Inicio: hero y próximas clases')
await page.evaluate(() => window.__demo.hideCard())
await caption('FuerzaFit: reserva tu clase')
await pause(4)
await caption('Hero centrado sobre grilla')
await pause(2.5)
await smoothScroll(560, 4)
await caption('Próximas clases, cupos en vivo')
await spotlight(page.getByRole('heading', { name: 'Próximas sesiones' }), 1.2)
await pause(3.5)
await caption('Planes desde S/ 25')
await spotlight(page.getByText('desde', { exact: true }).locator('..'), 1.2)
await pause(1.5)
await smoothScroll(320, 2.5)
await caption('Reserva en tres pasos')
await pause(3)
await smoothScroll(-900, 2.5)

scene('2. Planes: mensual y larga duración')
await caption('Planes: tres niveles')
await clickWithFocus(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Planes' }))
await pause(3)
await caption('Vista mensual')
await pause(3)
const periodicidad = page.getByRole('radiogroup', { name: 'Periodicidad' })
await caption('Cambio a larga duración')
await clickWithFocus(periodicidad.getByRole('radio', { name: 'Larga duración' }))
await pause(1.5)
await caption('S/ 1,548 · 1,908 · 1,099')
await spotlight(page.getByLabel('Plan Básico').getByText('S/ 1,548'), 1.3)
await spotlight(page.getByLabel('Plan Plus').getByText('S/ 1,908'), 1.3)
await spotlight(page.getByLabel('Plan Anual').getByText('S/ 1,099').first(), 1.3)
await caption('Anual ahorra S/ 449')
await spotlight(page.getByText('Ahorra S/ 449 al año'), 2)
await pause(1)
await caption('Vuelta a mensual')
await clickWithFocus(periodicidad.getByRole('radio', { name: 'Mensual' }))
await pause(2.5)
await caption('Y otra vez larga')
await clickWithFocus(periodicidad.getByRole('radio', { name: 'Larga duración' }))
await pause(2.5)
await caption('Planes especiales desde S/ 25')
await smoothScroll(420, 2.5)
await pause(2.5)
await smoothScroll(-420, 1.5)

scene('3. Clases: yoga y pilates, principiante')
await caption('Catálogo de la semana')
await clickWithFocus(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Clases' }))
await pause(3)
await caption('Filtro: Yoga y Pilates')
await clickWithFocus(page.getByRole('checkbox', { name: 'Yoga', exact: true }))
await pause(1)
await clickWithFocus(page.getByRole('checkbox', { name: 'Pilates', exact: true }))
await pause(1.5)
await caption('Nivel principiante')
await clickWithFocus(page.getByRole('radiogroup', { name: 'Nivel' }).getByRole('radio', { name: 'Principiante' }))
await page.waitForURL(/nivel=principiante/)
await pause(1.5)
await caption('Los filtros viven en la URL')
await highlightUrl(true)
await pause(4)
await highlightUrl(false)
await caption('Tres clases coinciden')
await spotlight(page.locator('table'), 2.5)
await pause(1.5)

scene('4. Sesión llena: no se puede reservar')
await caption('Pilates lleno: botón deshabilitado')
const fullRow = page.locator('tbody tr', { hasText: 'Jueves' })
await spotlight(fullRow, 2.5)
await pause(1)
await caption('Pilates martes: sin cupos')
await spaGo('/clases/ses-4')
await pause(1.5)
await spotlight(page.getByRole('alert'), 2.5)
await pause(2)

scene('5. Reservar ses-1: errores, datos y confirmación')
await caption('Reservar Spinning del lunes')
await spaGo('/clases/ses-1')
await pause(2.5)
await caption('Cupos antes: 14/20')
await spotlight(page.getByRole('complementary', { name: 'Resumen de la clase' }).getByRole('meter'), 2)
await caption('Envío vacío: todos los errores')
await clickWithFocus(page.getByRole('button', { name: 'Continuar' }))
await page.locator('#email-error').waitFor()
await pause(4.5)
await caption('Completamos los datos')
const type = async (label, text) => {
  const input = page.getByLabel(label, { exact: true })
  await input.click()
  await input.pressSequentially(text, { delay: 55 })
}
await type('Nombres', 'Lucía')
await type('Apellidos', 'Ramírez Soto')
await caption('DNI y celular válidos')
await type('DNI', '45678912')
await type('Celular', '987654321')
await caption('Correo de contacto')
await type('Correo', 'lucia.ramirez@example.com')
await pause(1.5)
await caption('Paso 2: revisar datos')
await clickWithFocus(page.getByRole('button', { name: 'Continuar' }))
await pause(3.5)
await caption('Enviando: botón bloqueado')
await spotlight(page.getByRole('button', { name: 'Confirmar reserva' }), 1)
await page.getByRole('button', { name: 'Confirmar reserva' }).click({ noWaitAfter: true })
await page.getByRole('button', { name: /Reservando/ }).waitFor()
const confirmed = page.getByText(/Tu código de reserva es FF-0001/)
await confirmed.waitFor()
await caption('Reserva confirmada: FF-0001')
await spotlight(page.getByRole('status'), 2.5)
await pause(1.5)
await caption('Aforo sube a 15/20')
await spotlight(page.getByRole('complementary', { name: 'Resumen de la clase' }).getByRole('meter'), 2.5)

scene('6. Clases: ses-1 pasa de 14/20 a 15/20')
await caption('Vuelta al catálogo')
await clickWithFocus(page.getByRole('link', { name: 'Ver más clases' }))
await pause(2)
const ses1Row = page.locator('tbody tr', { hasText: 'Lunes' }).filter({ hasText: 'Spinning' })
await caption('Spinning lunes: ahora 15/20')
await spotlight(ses1Row, 3.5)
await pause(1.5)

scene('7. F5 con filtros: URL se mantiene, cupo vuelve a la semilla')
await caption('Filtro Spinning en la URL')
await clickWithFocus(page.getByRole('checkbox', { name: 'Spinning', exact: true }))
await page.waitForURL(/disciplina=spinning/)
await pause(1.5)
await spotlight(ses1Row, 2)
await caption('F5: recargar la página')
await pause(2)
await page.reload({ waitUntil: 'networkidle' })
await caption('Los filtros siguen en la URL')
await highlightUrl(true)
await pause(3.5)
await highlightUrl(false)
await caption('El cupo vuelve a la semilla')
await spotlight(ses1Row, 3)
await pause(1.5)

scene('8. Ruta inexistente: 404')
await caption('Ruta inexistente: página 404')
await spaGo('/no-existe')
await pause(2)
await spotlight(page.getByRole('heading', { name: 'Página no encontrada' }), 2)
await pause(1.5)

scene('Tarjeta final: Gracias')
await page.evaluate(() => {
  document.getElementById('demo-caption').classList.remove('on')
  window.__demo.card({ title: 'Gracias', lines: [] })
})
await pause(4.6)
const trimEnd = now()
marks.push({ name: 'Fin', t: trimEnd })

const video = page.video()
await context.close()
await browser.close()
const raw = await video.path()

const start = trimStart.toFixed(2)
const end = trimEnd.toFixed(2)
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-ss', start, '-to', end, '-an', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', WEBM])
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-ss', start, '-to', end, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', MP4])

const timeline = marks.map((m) => ({ name: m.name, t: Math.max(0, m.t - trimStart) }))
writeFileSync(join(DIR, 'timeline.json'), JSON.stringify({ trimStart, trimEnd, raw, timeline }, null, 2))
renameSync(raw, join(RAW_DIR, 'sin-recortar.webm'))
console.log(JSON.stringify({ webm: statSync(WEBM).size, mp4: statSync(MP4).size, duration: trimEnd - trimStart }))
