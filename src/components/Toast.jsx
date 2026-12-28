import { useCart } from '../cart/CartContext.jsx'

export default function Toast() {
  const { toast, openCart, dismissToast } = useCart()
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast glass" key={toast.id}>
          <span className={`toast__check ${toast.ok ? '' : 'is-warning'}`} aria-hidden="true">{toast.ok ? '✓' : '!'}</span>
          <span>{toast.text}</span>
          <button className="link-button" onClick={() => { dismissToast(); openCart() }}>Ver carrito</button>
        </div>
      )}
    </div>
  )
}
