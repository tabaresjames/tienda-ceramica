// Configuración de la tienda. Cambia estos datos para adaptar la plantilla a otro comercio.
export const store = {
  name: 'Casa Barro',
  tagline: 'Cerámica con alma para tu casa.',
  // Número de WhatsApp con indicativo de país y sin signos. Reemplázalo por el del comercio.
  whatsapp: '573000000000',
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
