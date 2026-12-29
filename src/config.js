// Configuración de la tienda. Cambia estos datos para adaptar la plantilla a otro comercio.
export const store = {
  name: 'Casa Barro',
  tagline: 'Cerámica con alma para tu casa.',
  // WhatsApp que recibe los pedidos: indicativo de país y número, sin signos.
  // Al adaptar la plantilla, pon aquí el del comercio.
  whatsapp: '573053273980',
  locale: 'es-CO',
  currency: 'COP',
}

export function formatPrice(value) {
  return new Intl.NumberFormat(store.locale, {
    style: 'currency',
    currency: store.currency,
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\u00a0/g, ' ')
}
