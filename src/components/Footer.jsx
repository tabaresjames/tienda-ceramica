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
      <div className="container footer__legal" id="aviso">
        <details>
          <summary>Aviso de demostración y privacidad</summary>
          <p>
            Este sitio es una demostración de una plantilla para comercios. Los productos, precios, envíos y cambios son ficticios: no se realizan ventas ni cobros.
          </p>
          <p>
            La página no tiene servidor propio que reciba o guarde tus datos. El carrito queda en tu navegador. El mensaje del pedido solo sale si tú lo envías por WhatsApp, y llega al autor de la plantilla junto con tu número. El proveedor de alojamiento y Google Fonts pueden registrar datos técnicos de la visita, como la dirección IP.
          </p>
        </details>
      </div>
    </footer>
  )
}
