import { store } from '../config.js'
import { whatsappUrl } from '../cart/whatsapp.js'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <p className="footer__brand">{store.name}</p>
          <p>Cerámica artesanal. Tienda de demostración de una plantilla para comercios: productos y precios son ficticios.</p>
        </div>
        <nav aria-label="Pie de página">
          <a href="#tienda">Tienda</a>
          <a href="#taller">Taller</a>
          <a href="#pedido">Cómo pedir</a>
          <a href={whatsappUrl(`Hola, ${store.name}.`)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </nav>
      </div>
    </footer>
  )
}
