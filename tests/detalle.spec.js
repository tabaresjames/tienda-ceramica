import { test, expect, cards, dialog, openDetail, addFromDetail, closeDialog } from './fixtures.js'

test('precio, total y color responden a las opciones', async ({ page }) => {
  await page.goto('/')
  await openDetail(page, 'Jarrón Curva')
  const d = dialog(page)
  await expect(d.locator('.viewer canvas')).toHaveCount(1)
  await expect(d.locator('.detail__price')).toHaveText('$ 135.000')
  await d.getByRole('button', { name: /Grande/ }).click()
  await expect(d.locator('.detail__price')).toHaveText('$ 185.000')
  await d.getByRole('button', { name: 'Agregar uno' }).click()
  await expect(d.getByRole('button', { name: /Agregar al carrito/ })).toContainText('$ 370.000')
  await d.getByRole('button', { name: 'Grafito' }).click()
  await expect(d.locator('.field-label').first()).toContainText('Grafito')
})

test('es accesible con teclado: atrapa el foco, cierra con Escape y devuelve el foco', async ({ page }) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Ver Taza Sal en detalle' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(dialog(page)).toBeFocused()
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab')
    expect(await dialog(page).evaluate((el) => el.contains(document.activeElement))).toBe(true)
  }
  await closeDialog(page)
  await expect(trigger).toBeFocused()
})

test('el foco sigue dentro del carrito después de quitar un producto', async ({ page }) => {
  await page.goto('/')
  await addFromDetail(page, 'Taza Sal')
  await dialog(page).getByRole('button', { name: 'Quitar', exact: true }).click()
  await page.keyboard.press('Tab')
  expect(await dialog(page).evaluate((el) => el.contains(document.activeElement))).toBe(true)
})

test('se cierra al tocar fuera y la página vuelve a desplazarse', async ({ page }) => {
  await page.goto('/')
  await openDetail(page, 'Taza Sal')
  await expect(page.locator('body')).toHaveClass(/is-locked/)
  await page.locator('.overlay').click({ position: { x: 4, y: 4 } })
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveClass(/is-locked/)
})

test('abrir muchas veces la vista 3D no agota la memoria gráfica', async ({ page }) => {
  test.slow()
  await page.goto('/')
  await expect(page.locator('.arch__canvas canvas')).toHaveCount(1)
  for (let i = 0; i < 20; i++) {
    await openDetail(page, 'Taza Sal')
    await expect(dialog(page).locator('.viewer__fallback')).toHaveClass(/is-hidden/)
    await closeDialog(page)
  }
  const lost = await page.locator('.arch__canvas canvas').evaluate((c) => c.getContext('webgl2').isContextLost())
  expect(lost, 'el 3D de la portada sigue vivo').toBe(false)
  await expect(page.locator('canvas')).toHaveCount(1)
})

test('con "reducir movimiento" la pieza no gira sola, pero sí al arrastrar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await openDetail(page, 'Taza Sal')
  const viewer = dialog(page).locator('.viewer__canvas canvas')
  await expect(dialog(page).locator('.viewer__fallback')).toHaveClass(/is-hidden/)
  await page.waitForTimeout(900)
  const still = await viewer.screenshot()
  await page.waitForTimeout(700)
  expect((await viewer.screenshot()).equals(still), 'sin giro automático').toBe(true)

  const box = await viewer.boundingBox()
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 8 })
  await page.mouse.up()
  await expect.poll(async () => (await viewer.screenshot()).equals(still), { message: 'gira al arrastrar' }).toBe(false)
})

test('sin WebGL muestra ilustraciones y se puede comprar igual', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return /webgl/.test(type) ? null : original.call(this, type, ...rest)
    }
  })
  await page.goto('/')
  await expect(cards(page)).toHaveCount(8)
  await expect(page.locator('.arch__fallback svg')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await addFromDetail(page, 'Bowl Salvia')
  await expect(dialog(page).locator('li.line')).toHaveCount(1)
})
