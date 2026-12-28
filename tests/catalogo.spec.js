import { test, expect, card, cards, cartButton, dialog } from './fixtures.js'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

const names = (page) => page.locator('li.card h3').allTextContents()

test('los filtros muestran solo su categoría', async ({ page }) => {
  const expected = {
    Jarrones: ['Jarrón Curva', 'Jarrón Luna'],
    Tazas: ['Taza Sal', 'Set de 2 tazas'],
    'Bowls y platos': ['Bowl Salvia', 'Plato Llano'],
    Lámparas: ['Lámpara Duna', 'Lámpara Brisa'],
  }
  for (const [chip, list] of Object.entries(expected)) {
    await page.getByRole('button', { name: chip, exact: true }).click()
    await expect.poll(() => names(page)).toEqual(list)
  }
  await page.getByRole('button', { name: 'Todo', exact: true }).click()
  await expect(cards(page)).toHaveCount(8)
})

test('la búsqueda ignora tildes y mayúsculas, y ofrece volver si no hay resultados', async ({ page }) => {
  const search = page.getByRole('searchbox')
  await search.fill('LAMPARA')
  await expect.poll(() => names(page)).toEqual(['Lámpara Duna', 'Lámpara Brisa'])
  await search.fill('zzz')
  await expect(page.getByText('No encontramos piezas')).toBeVisible()
  await page.getByRole('button', { name: 'Ver todo' }).click()
  await expect(cards(page)).toHaveCount(8)
  await expect(search).toHaveValue('')
})

test('ordena por precio', async ({ page }) => {
  const sort = page.getByRole('combobox')
  await sort.selectOption('menor')
  await expect.poll(() => names(page)).toEqual([
    'Taza Sal', 'Plato Llano', 'Bowl Salvia', 'Jarrón Luna', 'Set de 2 tazas', 'Jarrón Curva', 'Lámpara Brisa', 'Lámpara Duna',
  ])
  await sort.selectOption('mayor')
  await expect.poll(async () => (await names(page))[0]).toBe('Lámpara Duna')
})

test('las muestras de color cambian la tarjeta', async ({ page }) => {
  const vase = card(page, 'Jarrón Curva')
  const media = vase.locator('.card__media')
  const before = await media.getAttribute('style')
  const swatch = vase.getByRole('button', { name: 'Salvia', exact: true })
  await swatch.click()
  await expect(swatch).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => media.getAttribute('style')).not.toBe(before)
})

test('el precio "desde" de la tarjeta es el que se agrega al carrito', async ({ page }) => {
  for (const [name, price] of [['Jarrón Curva', '$ 95.000'], ['Lámpara Duna', '$ 189.000']]) {
    await expect(card(page, name).locator('.card__buy strong')).toContainText(price)
    await card(page, name).getByRole('button', { name: new RegExp(`^Agregar ${name}`) }).click()
  }
  await cartButton(page).click()
  await expect(dialog(page).locator('.line__top strong:last-child')).toHaveText(['$ 95.000', '$ 189.000'])
  await expect(dialog(page).locator('.subtotal strong')).toHaveText('$ 284.000')
})
