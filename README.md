# Casa Barro · Plantilla de tienda online

[English](#english) · Tienda de demostración: productos y precios ficticios.

**Demo en vivo:** https://tienda-ceramica-two.vercel.app/

## Qué incluye
- Catálogo con categorías, búsqueda y orden.
- Variantes de color y tamaño, con vista 3D de cada pieza (Three.js / WebGL).
- Carrito persistente y pedido por WhatsApp con el mensaje listo.
- Glassmorphism, microinteracciones y animaciones; respeta "reducir movimiento".
- Diseño adaptable (móvil primero) y navegación con teclado.

## Cómo adaptarla a otro comercio
- Nombre, WhatsApp y moneda: `src/config.js`. Cambia el número de WhatsApp: los pedidos de la demo llegan al autor de la plantilla.
- Productos, colores y categorías: `src/data/products.js`.
- Paleta y tipografía: variables al inicio de `src/styles.css`.

## Desarrollo
Requiere Node.js 22.12 o superior.

```bash
npm ci
npm run dev
```

```bash
npm run build
```

## Pruebas
Batería E2E con Playwright (escritorio y móvil, Chromium): navegación, catálogo, carrito, ficha 3D, envío a WhatsApp y accesibilidad automática.

```bash
npx playwright install chromium
```

```bash
npm test
```

El envío a WhatsApp se comprueba interceptando `wa.me`: se valida el enlace y el texto del mensaje, no la entrega en un teléfono.

La primera versión no cobra en línea ni sincroniza inventario: el comercio confirma disponibilidad, envío y total por WhatsApp.

---

## English

**Casa Barro** is an online-store template for small businesses, shown as a demo ceramics shop (fictional products and prices). UI copy is in Spanish.

### Features
- Catalog with categories, search and sorting.
- Color and size variants, with a 3D view of each piece (Three.js / WebGL).
- Persistent cart and WhatsApp ordering with a ready-made message.
- Glassmorphism, micro-interactions and animations; honors reduced motion.
- Mobile-first responsive layout and keyboard support.

### Customize
Store name, WhatsApp number and currency live in `src/config.js`; products in `src/data/products.js`; colors and fonts at the top of `src/styles.css`.

### Run it
Requires Node.js 22.12+. Run `npm ci`, then `npm run dev` or `npm run build`.

Run the end-to-end tests with `npx playwright install chromium` and then `npm test`.

There is no online payment or inventory sync in this first version.
