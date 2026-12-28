import AxeBuilder from '@axe-core/playwright'
import { test, expect, addFromDetail, openDetail } from './fixtures.js'

const scan = async (page, include) => {
  let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
  if (include) builder = builder.include(include)
  const { violations } = await builder.analyze()
  return violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`)
}

test.beforeEach(async ({ page }) => {
  // Sin animaciones para medir el contraste en el estado final.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
})

test('portada y catálogo sin problemas automáticos de accesibilidad', async ({ page }) => {
  expect(await scan(page)).toEqual([])
})

test('ficha de producto', async ({ page }) => {
  await openDetail(page, 'Jarrón Curva')
  expect(await scan(page, '[role="dialog"]')).toEqual([])
})

test('carrito', async ({ page }) => {
  await addFromDetail(page, 'Jarrón Curva')
  expect(await scan(page, '[role="dialog"]')).toEqual([])
})
