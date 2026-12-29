import Art from './Art.jsx'
import Modal from './Modal.jsx'
import { MAX_QTY, useCart } from '../cart/CartContext.jsx'
import { buildOrderMessage, whatsappUrl } from '../cart/whatsapp.js'
import { formatPrice } from '../config.js'
import { useAnimatedNumber } from '../hooks/useMotion.js'

export default function CartDrawer() {
  const { open, closeCart, lines, count, subtotal, setQty, remove, clear } = useCart()
  const animated = useAnimatedNumber(subtotal)
  const message = buildOrderMessage(lines, subtotal)

  return (
    <Modal open={open} onClose={closeCart} labelledBy="cart-title" className="overlay--right">
      <div className="drawer">
        <header className="drawer__head">
          <h2 id="cart-title">Tu carrito <span>({count})</span></h2>
          <button className="icon-button" onClick={closeCart} aria-label="Cerrar carrito">✕</button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer__empty">
            <Art shape="bowl" color="#D9C4AB" />
            <p>Tu carrito está vacío.</p>
            <button className="btn btn--primary" onClick={closeCart}>Seguir mirando</button>
          </div>
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <li className="line" key={l.key}>
                  <div className="line__thumb" style={{ background: l.color.tint }}>
                    <Art shape={l.product.shape} color={l.color.hex} />
                  </div>
                  <div className="line__info">
                    <div className="line__top">
                      <strong>{l.product.name}</strong>
                      <strong>{formatPrice(l.total)}</strong>
                    </div>
                    <p>{l.color.name} · {l.size.label}</p>
                    <div className="line__bottom">
                      <div className="stepper stepper--sm">
                        <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Quitar una unidad de ${l.product.name}`}>−</button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= MAX_QTY} aria-label={`Agregar una unidad de ${l.product.name}`}>+</button>
                      </div>
                      <button className="link-button" onClick={() => remove(l.key)}>Quitar</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <details className="preview">
              <summary>Ver cómo llegará tu pedido al chat</summary>
              <pre>{message}</pre>
            </details>
            <footer className="drawer__foot">
              <div className="subtotal"><span>Subtotal</span><strong>{formatPrice(animated)}</strong></div>
              <p>Es una demostración: no se cobra ni se envía ningún producto.</p>
              <a className="btn btn--wa" href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer">Enviar pedido por WhatsApp</a>
              <button className="link-button" onClick={clear}>Vaciar carrito</button>
            </footer>
          </>
        )}
      </div>
    </Modal>
  )
}
