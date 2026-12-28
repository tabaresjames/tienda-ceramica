import { test as base, expect } from '@playwright/test'

// Cada prueba falla si la página lanza errores, deja peticiones propias sin responder
// o agota los contextos WebGL.
export const test = base.extend({
  problems: [
    async ({ page, baseURL }, use) => {
      const problems = []
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
      page.on('console', (m) => {
        const text = m.text()
        if (m.type() === 'error' && !text.startsWith('Failed to load resource')) problems.push(`console: ${text}`)
        if (text.includes('Too many active WebGL contexts')) problems.push(`webgl: ${text}`)
      })
      page.on('response', (r) => {
        if (r.url().startsWith(baseURL) && r.status() >= 400) problems.push(`http ${r.status()}: ${r.url()}`)
      })
      await use(problems)
      expect(problems, 'errores de la página').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export const cartButton = (page) => page.getByRole('button', { name: /^Abrir carrito/ })
export const dialog = (page) => page.getByRole('dialog')
export const cards = (page) => page.locator('li.card')
export const card = (page, name) => cards(page).filter({ has: page.getByRole('heading', { name, exact: true }) })

export async function openDetail(page, name) {
  await page.getByRole('button', { name: `Ver ${name} en detalle` }).click()
  await expect(dialog(page).getByRole('heading', { name })).toBeVisible()
}

export async function addFromDetail(page, name, { color, size, qty = 1 } = {}) {
  await openDetail(page, name)
  const d = dialog(page)
  if (color) await d.getByRole('button', { name: color, exact: true }).click()
  if (size) await d.getByRole('button', { name: size }).click()
  for (let i = 1; i < qty; i++) await d.getByRole('button', { name: 'Agregar uno' }).click()
  await d.getByRole('button', { name: /Agregar al carrito/ }).click()
  await expect(dialog(page).getByRole('heading', { name: /Tu carrito/ })).toBeVisible()
}

export async function closeDialog(page) {
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
}

// Intercepta wa.me para verificar el envío sin salir a internet.
export async function stubWhatsApp(context) {
  await context.route(/https:\/\/wa\.me\/.*/, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>WhatsApp (simulado)</title>ok' }),
  )
}

export async function clickAndCaptureWhatsApp(page, locator) {
  const [popup] = await Promise.all([page.waitForEvent('popup'), locator.click()])
  await popup.waitForLoadState()
  const url = new URL(popup.url())
  await popup.close()
  return { url, text: url.searchParams.get('text') }
}
