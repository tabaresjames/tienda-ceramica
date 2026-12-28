import { test, expect, card, cards, cartButton, dialog, addFromDetail, closeDialog } from './fixtures.js'

const subtotal = (page) => dialog(page).locator('.subtotal strong')
const quickAdd = (page, name) => card(page, name).getByRole('button', { name: new RegExp(`^Agregar ${name}`) }).click()

test.describe('carrito', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('agrega, cambia cantidades, quita y vacía con subtotales correctos', async ({ page }) => {
    await quickAdd(page, 'Taza Sal')
    await expect(page.locator('.toast')).toContainText('Taza Sal')
    await quickAdd(page, 'Bowl Salvia')
    await expect(cartButton(page)).toHaveAccessibleName('Abrir carrito, 2 productos')
    await cartButton(page).click()
    await expect(subtotal(page)).toHaveText('$ 110.000')

    const d = dialog(page)
    await d.getByRole('button', { name: 'Agregar una unidad de Taza Sal' }).click()
    await expect(subtotal(page)).toHaveText('$ 158.000')
    await d.getByRole('button', { name: 'Quitar una unidad de Taza Sal' }).click()
    await expect(subtotal(page)).toHaveText('$ 110.000')
    await d.getByRole('button', { name: 'Quitar', exact: true }).first().click()
    await expect(d.locator('li.line')).toHaveCount(1)
    await expect(subtotal(page)).toHaveText('$ 62.000')
    await d.getByRole('button', { name: 'Vaciar carrito' }).click()
    await expect(d.getByText('Tu carrito está vacío.')).toBeVisible()
    await d.getByRole('button', { name: 'Seguir mirando' }).click()
    await expect(dialog(page)).toHaveCount(0)
  })

  test('agrupa la misma variante y separa variantes distintas', async ({ page }) => {
    await addFromDetail(page, 'Jarrón Curva', { color: 'Salvia', size: /Grande/ })
    await closeDialog(page)
    await addFromDetail(page, 'Jarrón Curva', { color: 'Salvia', size: /Grande/ })
    await closeDialog(page)
    await addFromDetail(page, 'Jarrón Curva', { color: 'Crema', size: /Pequeño/ })
    await expect(dialog(page).locator('li.line')).toHaveCount(2)
    await expect(subtotal(page)).toHaveText('$ 465.000')
  })

  test('respeta el máximo de 9 unidades y no anuncia que agregó de más', async ({ page }) => {
    await addFromDetail(page, 'Taza Sal', { size: /Estándar/, qty: 9 })
    const plus = dialog(page).getByRole('button', { name: 'Agregar una unidad de Taza Sal' })
    await expect(plus).toBeDisabled()
    await closeDialog(page)
    await quickAdd(page, 'Taza Sal')
    await expect(cartButton(page)).toHaveAccessibleName('Abrir carrito, 9 productos')
    await expect(page.locator('.toast')).toContainText('Máximo 9')
  })

  test('se conserva al recargar la página', async ({ page }) => {
    await addFromDetail(page, 'Lámpara Duna', { color: 'Grafito', size: /Piso/, qty: 2 })
    await page.reload()
    await expect(cartButton(page)).toHaveAccessibleName('Abrir carrito, 2 productos')
    await cartButton(page).click()
    await expect(dialog(page)).toContainText('Grafito · Piso · 60 cm')
    await expect(subtotal(page)).toHaveText('$ 698.000')
  })
})

test.describe('datos guardados dañados', () => {
  const cases = {
    'JSON roto': '{no-es-json',
    'no es una lista': '{"a":1}',
    'lista con basura': '[null, 5, {"productId":"no-existe","qty":1}]',
    'cantidades inválidas': JSON.stringify([
      { key: 'taza-sal|crema|m', productId: 'taza-sal', colorId: 'crema', sizeId: 'm', qty: 500 },
      { key: 'bowl-salvia|salvia|m', productId: 'bowl-salvia', colorId: 'salvia', sizeId: 'm', qty: 'muchas' },
    ]),
  }
  for (const [label, value] of Object.entries(cases)) {
    test(`la tienda abre con ${label}`, async ({ page }) => {
      await page.addInitScript((v) => localStorage.setItem('casa-barro-cart-v1', v), value)
      await page.goto('/')
      await expect(cards(page)).toHaveCount(8)
      const count = label === 'cantidades inválidas' ? 9 : 0
      await expect(cartButton(page)).toHaveAccessibleName(`Abrir carrito, ${count} productos`)
    })
  }

  test('funciona aunque el navegador no permita guardar', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new Error('bloqueado')
      }
    })
    await page.goto('/')
    await quickAdd(page, 'Taza Sal')
    await expect(cartButton(page)).toHaveAccessibleName('Abrir carrito, 1 producto')
  })
})
