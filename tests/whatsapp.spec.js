import { test, expect, dialog, openDetail, addFromDetail, closeDialog, stubWhatsApp, clickAndCaptureWhatsApp } from './fixtures.js'
import { store } from '../src/config.js'

test.beforeEach(async ({ page, context }) => {
  await stubWhatsApp(context)
  await page.goto('/')
})

test('compra completa: el pedido llega a WhatsApp con productos, variantes y subtotal', async ({ page }) => {
  await addFromDetail(page, 'Jarrón Curva', { color: 'Salvia', size: /Grande/, qty: 2 })
  await closeDialog(page)
  await addFromDetail(page, 'Lámpara Duna', { color: 'Crema', size: /Mesa/ })

  const link = dialog(page).getByRole('link', { name: 'Enviar pedido por WhatsApp' })
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', /noopener/)
  const { url, text } = await clickAndCaptureWhatsApp(page, link)

  expect(url.origin).toBe('https://wa.me')
  expect(url.pathname).toBe(`/${store.whatsapp}`)
  expect(text).toBe(
    [
      `Hola, ${store.name}. Quisiera hacer este pedido:`,
      '',
      '• 2 × Jarrón Curva (Salvia, Grande · 36 cm): $ 370.000',
      '• 1 × Lámpara Duna (Crema, Mesa · 35 cm): $ 189.000',
      '',
      'Subtotal: $ 559.000',
      '¿Me confirman disponibilidad, envío y total final?',
    ].join('\n'),
  )
})

test('el mensaje se actualiza al cambiar cantidades y la vista previa coincide', async ({ page }) => {
  await addFromDetail(page, 'Plato Llano', { color: 'Grafito', size: /Mediano/ })
  const d = dialog(page)
  await d.getByRole('button', { name: 'Agregar una unidad de Plato Llano' }).click()
  await d.getByText('Ver cómo llegará tu pedido al chat').click()
  const preview = await d.locator('.preview pre').textContent()
  const { text } = await clickAndCaptureWhatsApp(page, d.getByRole('link', { name: 'Enviar pedido por WhatsApp' }))
  expect(text).toContain('• 2 × Plato Llano (Grafito, Mediano · 22 cm): $ 108.000')
  expect(text).toContain('Subtotal: $ 108.000')
  expect(text).toBe(preview)
})

test('"Pedir solo esta pieza" envía la variante elegida', async ({ page }) => {
  await openDetail(page, 'Taza Sal')
  const d = dialog(page)
  await d.getByRole('button', { name: 'Arcilla' }).click()
  await d.getByRole('button', { name: /Grande/ }).click()
  await d.getByRole('button', { name: 'Agregar uno' }).click()
  const { url, text } = await clickAndCaptureWhatsApp(page, d.getByRole('link', { name: /Pedir solo esta pieza/ }))
  expect(url.pathname).toBe(`/${store.whatsapp}`)
  expect(text).toBe(`Hola, ${store.name}. Quisiera pedir 2 × Taza Sal (Arcilla, Grande · 420 ml). Subtotal: $ 112.000.`)
})

test('el enlace del pie abre el chat de la tienda', async ({ page }) => {
  const link = page.getByRole('contentinfo').getByRole('link', { name: 'WhatsApp' })
  const { url } = await clickAndCaptureWhatsApp(page, link)
  expect(url.pathname).toBe(`/${store.whatsapp}`)
})

test('el botón de enviar se alcanza en pantallas bajas con la vista previa abierta', async ({ page }) => {
  await addFromDetail(page, 'Jarrón Curva')
  await closeDialog(page)
  await addFromDetail(page, 'Taza Sal')
  await dialog(page).getByText('Ver cómo llegará tu pedido al chat').click()
  for (const size of [{ width: 844, height: 390 }, { width: 375, height: 667 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(size)
    const link = dialog(page).getByRole('link', { name: 'Enviar pedido por WhatsApp' })
    await link.scrollIntoViewIfNeeded()
    await expect(link, `${size.width}×${size.height}`).toBeInViewport({ ratio: 0.99 })
    const line = dialog(page).locator('li.line').first()
    await line.scrollIntoViewIfNeeded()
    expect((await line.boundingBox()).height).toBeGreaterThan(60)
    await expect(line, `productos visibles en ${size.width}×${size.height}`).toBeInViewport({ ratio: 0.9 })
  }
})
