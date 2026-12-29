import { useCallback, useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Catalog from './components/Catalog.jsx'
import { Craft, HowItWorks } from './components/Story.jsx'
import Footer from './components/Footer.jsx'
import ProductModal from './components/ProductModal.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import Toast from './components/Toast.jsx'
import { CartProvider } from './cart/CartContext.jsx'

export default function App() {
  const [selection, setSelection] = useState(null)
  const open = useCallback((productId, colorId) => setSelection({ productId, colorId }), [])
  const close = useCallback(() => setSelection(null), [])

  return (
    <CartProvider>
      <a className="skip-link" href="#tienda">Saltar a la tienda</a>
      <div className="announce">Demostración de portafolio: los productos son ficticios y no están a la venta</div>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Catalog onOpen={open} />
        <Craft />
        <HowItWorks />
      </main>
      <Footer />
      <ProductModal selection={selection} onClose={close} />
      <CartDrawer />
      <Toast />
    </CartProvider>
  )
}
