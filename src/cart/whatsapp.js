import { formatPrice, store } from '../config.js'

export function buildOrderMessage(lines, subtotal) {
  const items = lines.map(
    (l) =>
      `• ${l.qty} × ${l.product.name} (${l.color.name}, ${l.size.label}): ${formatPrice(l.total)}`,
  )
  return [
    `Hola, ${store.name}. Quisiera hacer este pedido:`,
    '',
    ...items,
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    '¿Me confirman disponibilidad, envío y total final?',
  ].join('\n')
}

export function whatsappUrl(message) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
}

export function singleItemUrl(product, color, size, qty) {
  const total = size.price * qty
  const msg = `Hola, ${store.name}. Quisiera pedir ${qty} × ${product.name} (${color.name}, ${size.label}). Subtotal: ${formatPrice(total)}.`
  return whatsappUrl(msg)
}
