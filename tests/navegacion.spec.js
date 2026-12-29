import { test, expect, cartButton, cards } from './fixtures.js'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('la portada carga con título, texto y 3D activo', async ({ page }) => {
  await expect(page).toHaveTitle(/Casa Barro/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Cerámica con alma')
  await expect(page.locator('.arch__canvas canvas')).toHaveCount(1)
  await expect(page.locator('.arch__fallback')).toHaveClass(/is-hidden/)
  await expect(cards(page)).toHaveCount(8)
  await expect(cartButton(page)).toHaveAccessibleName('Abrir carrito, 0 productos')
})

test('los enlaces del menú llevan a cada sección', async ({ page, isMobile }) => {
  for (const [label, id] of [['Tienda', 'tienda'], ['Taller', 'taller'], ['Cómo pedir', 'pedido']]) {
    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click()
    await page.locator(isMobile ? '.mobile-nav' : '.nav').getByRole('link', { name: label }).click()
    await expect(page.locator(`#${id}`)).toBeInViewport()
    await expect(page).toHaveURL(new RegExp(`#${id}$`))
  }
})

test('el menú móvil abre y se cierra con Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo móvil')
  const toggle = page.getByRole('button', { name: 'Abrir menú' })
  await toggle.click()
  await expect(page.locator('.mobile-nav')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.mobile-nav')).toBeHidden()
})

test('el enlace "Saltar a la tienda" funciona con teclado', async ({ page }) => {
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Saltar a la tienda' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#tienda')).toBeInViewport()
})

test('no hay desplazamiento horizontal en ningún ancho', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), {
        message: `ancho ${width}px`,
      })
      .toBeLessThanOrEqual(0)
  }
})

test('deja claro que es una demostración y explica la privacidad', async ({ page }) => {
  await expect(page.locator('.announce')).toContainText('no están a la venta')
  await page.getByText('Aviso de demostración y privacidad').click()
  await expect(page.getByRole('contentinfo')).toContainText('no se realizan ventas ni cobros')
})
