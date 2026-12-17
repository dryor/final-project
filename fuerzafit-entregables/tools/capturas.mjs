import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const BASE = process.env.BASE_URL ?? 'http://localhost:4179'
const OUT = resolve(process.argv[2] ?? '../capturas')
const results = []

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'es-PE' })
const page = await context.newPage()
const consoleErrors = []
page.on('pageerror', (e) => consoleErrors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()))

async function settle() {
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(700)
}

async function shot(name, run) {
  try {
    const note = await run()
    await settle()
    await page.screenshot({ path: `${OUT}/${name}.png` })
    results.push({ name, ok: true, url: page.url(), note: note ?? '' })
  } catch (e) {
    results.push({ name, ok: false, url: page.url(), note: String(e).split('\n')[0] })
  }
}

const go = (path) => page.goto(BASE + path, { waitUntil: 'networkidle' })

await shot('01-inicio', async () => {
  await go('/')
  await page.getByRole('heading', { name: /Entrena a tu ritmo/ }).waitFor()
})

await shot('02-planes-mensual', async () => {
  await go('/planes')
  await page.getByRole('radio', { name: 'Mensual', checked: true }).waitFor()
})

await shot('03-planes-larga', async () => {
  await page.getByRole('radio', { name: 'Larga duración' }).click()
  await page.getByRole('radio', { name: 'Larga duración', checked: true }).waitFor()
  await page.getByText('/12 meses').first().waitFor()
})

await shot('04-clases', async () => {
  await go('/clases')
  await page.locator('tbody tr').first().waitFor()
  return `${await page.locator('tbody tr').count()} filas`
})

await shot('05-clases-filtrado', async () => {
  await page.getByRole('checkbox', { name: 'Yoga', exact: true }).check()
  await page.getByRole('checkbox', { name: 'Pilates', exact: true }).check()
  await page.getByRole('radiogroup', { name: 'Nivel' }).getByRole('radio', { name: 'Principiante' }).click()
  await page.waitForURL(/nivel=principiante/)
  return `${await page.locator('tbody tr').count()} filas`
})

await shot('06-reserva-form', async () => {
  await go('/clases/ses-1')
  await page.getByRole('button', { name: 'Continuar' }).waitFor()
})

await shot('07-reserva-error', async () => {
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.locator('#dni-error').waitFor()
  return `${await page.locator('[aria-invalid="true"]').count()} campos con error`
})

await shot('08-reserva-ok', async () => {
  await page.getByLabel('Nombres').fill('Lucía')
  await page.getByLabel('Apellidos').fill('Ramírez Soto')
  await page.getByLabel('DNI').fill('45678912')
  await page.getByLabel('Celular').fill('987654321')
  await page.getByLabel('Correo').fill('lucia.ramirez@example.com')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Confirmar reserva' }).click()
  await page.getByText(/Tu código de reserva es FF-\d{4}/).waitFor()
  return (await page.getByText(/Tu código de reserva es/).textContent()) ?? ''
})

await shot('09-clase-llena', async () => {
  await go('/clases/ses-4')
  await page.getByText('Esta sesión está llena').waitFor()
})

await shot('10-404', async () => {
  await go('/no-existe')
  await page.getByRole('heading', { name: 'Página no encontrada' }).waitFor()
})

await browser.close()
writeFileSync(`${OUT}/resultado.json`, JSON.stringify({ results, consoleErrors }, null, 2))
console.log(JSON.stringify({ results, consoleErrors }, null, 2))
