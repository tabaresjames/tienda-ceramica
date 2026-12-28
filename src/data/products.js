// Catálogo de demostración. Todos los productos y precios son ficticios.
export const colors = {
  arcilla: { name: 'Arcilla', hex: '#B5502F', tint: '#F1DDD2' },
  salvia: { name: 'Salvia', hex: '#7C8F6E', tint: '#DDE3D3' },
  crema: { name: 'Crema', hex: '#EADFCB', tint: '#D8CAB4' },
  grafito: { name: 'Grafito', hex: '#3E3A36', tint: '#E1DAD0' },
}

export const categories = [
  { id: 'todo', label: 'Todo' },
  { id: 'jarrones', label: 'Jarrones' },
  { id: 'tazas', label: 'Tazas' },
  { id: 'bowls', label: 'Bowls y platos' },
  { id: 'lamparas', label: 'Lámparas' },
]

export const products = [
  {
    id: 'jarron-curva',
    name: 'Jarrón Curva',
    category: 'jarrones',
    shape: 'vase',
    material: 'Gres esmaltado',
    isNew: true,
    featured: true,
    description:
      'Modelado a mano y esmaltado a mano. Su silueta suave luce igual de bien con flores secas que sola sobre una repisa.',
    colors: ['arcilla', 'salvia', 'crema', 'grafito'],
    sizes: [
      { id: 's', label: 'Pequeño · 20 cm', price: 95000 },
      { id: 'm', label: 'Mediano · 28 cm', price: 135000 },
      { id: 'l', label: 'Grande · 36 cm', price: 185000 },
    ],
  },
  {
    id: 'taza-sal',
    name: 'Taza Sal',
    category: 'tazas',
    shape: 'mug',
    material: 'Porcelana',
    featured: true,
    description:
      'Una taza con buen peso en la mano y un asa cómoda. Esmalte brillante que resiste el lavavajillas.',
    colors: ['crema', 'arcilla', 'salvia', 'grafito'],
    sizes: [
      { id: 'm', label: 'Estándar · 300 ml', price: 48000 },
      { id: 'l', label: 'Grande · 420 ml', price: 56000 },
    ],
  },
  {
    id: 'bowl-salvia',
    name: 'Bowl Salvia',
    category: 'bowls',
    shape: 'bowl',
    material: 'Gres esmaltado',
    featured: true,
    description:
      'Para ensaladas, frutas o para dejar las llaves a la entrada. Interior liso y borde redondeado.',
    colors: ['salvia', 'crema', 'arcilla', 'grafito'],
    sizes: [
      { id: 'm', label: 'Mediano · 18 cm', price: 62000 },
      { id: 'l', label: 'Grande · 24 cm', price: 84000 },
    ],
  },
  {
    id: 'lampara-duna',
    name: 'Lámpara Duna',
    category: 'lamparas',
    shape: 'lamp',
    material: 'Base de cerámica · pantalla de lino',
    isNew: true,
    featured: true,
    description:
      'Luz cálida y difusa para la mesa de noche o la biblioteca. La base se esmalta a mano pieza por pieza.',
    colors: ['arcilla', 'crema', 'grafito'],
    sizes: [
      { id: 'm', label: 'Mesa · 35 cm', price: 189000 },
      { id: 'l', label: 'Piso · 60 cm', price: 349000 },
    ],
  },
  {
    id: 'jarron-luna',
    name: 'Jarrón Luna',
    category: 'jarrones',
    shape: 'moon',
    material: 'Gres esmaltado',
    description:
      'Forma redonda y cuello corto, pensado para una sola rama. Cada esmalte reacciona distinto al horno.',
    colors: ['salvia', 'arcilla', 'crema'],
    sizes: [
      { id: 's', label: 'Pequeño · 16 cm', price: 78000 },
      { id: 'm', label: 'Mediano · 24 cm', price: 118000 },
    ],
  },
  {
    id: 'plato-llano',
    name: 'Plato Llano',
    category: 'bowls',
    shape: 'plate',
    material: 'Gres esmaltado',
    description:
      'Un plato amplio con borde levemente elevado. Va del desayuno a la mesa de quesos sin desentonar.',
    colors: ['crema', 'salvia', 'grafito'],
    sizes: [
      { id: 'm', label: 'Mediano · 22 cm', price: 54000 },
      { id: 'l', label: 'Grande · 28 cm', price: 72000 },
    ],
  },
  {
    id: 'set-tazas',
    name: 'Set de 2 tazas',
    category: 'tazas',
    shape: 'mug',
    material: 'Porcelana',
    description:
      'Dos tazas a juego, listas para regalar. Vienen en caja con papel kraft.',
    colors: ['crema', 'arcilla', 'salvia'],
    sizes: [{ id: 'm', label: 'Set · 2 × 300 ml', price: 89000 }],
  },
  {
    id: 'lampara-brisa',
    name: 'Lámpara Brisa',
    category: 'lamparas',
    shape: 'lamp',
    material: 'Base de cerámica · pantalla de lino',
    description:
      'Versión compacta de la Duna, ideal para repisas y rincones de lectura.',
    colors: ['salvia', 'crema', 'arcilla'],
    sizes: [{ id: 's', label: 'Compacta · 28 cm', price: 149000 }],
  },
]

export function getProduct(id) {
  return products.find((p) => p.id === id)
}

export function minPrice(product) {
  return Math.min(...product.sizes.map((s) => s.price))
}
