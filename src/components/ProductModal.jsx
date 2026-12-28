import { useEffect, useRef, useState } from 'react'
import Art from './Art.jsx'
import Modal from './Modal.jsx'
import { colors, getProduct } from '../data/products.js'
import { formatPrice } from '../config.js'
import { MAX_QTY, useCart } from '../cart/CartContext.jsx'
import { singleItemUrl } from '../cart/whatsapp.js'
import { useAnimatedNumber, usePrefersReducedMotion } from '../hooks/useMotion.js'

function Viewer({ shape, color }) {
  const mount = useRef(null)
  const viewer = useRef(null)
  const latest = useRef(color)
  latest.current = color
  const [ready, setReady] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    let cancelled = false
    setReady(false)
    import('../three/pottery.js')
      .then((mod) => {
        if (cancelled || !mod.isWebGLAvailable()) return
        try {
          viewer.current = mod.createViewer(mount.current, { mode: 'single', shape, color: latest.current, reducedMotion: reduced })
          setReady(true)
        } catch {
          /* se mantiene la ilustración */
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [shape, reduced])

  useEffect(() => {
    viewer.current?.setColor(color)
  }, [color])

  return (
    <>
      <div className={`viewer__fallback ${ready ? 'is-hidden' : ''}`}>
        <Art shape={shape} color={color} />
      </div>
      <div ref={mount} className="viewer__canvas" aria-hidden="true" />
      {ready && <span className="viewer__hint glass">Arrastra para girar</span>}
    </>
  )
}

function Detail({ productId, initialColor, onClose }) {
  const product = getProduct(productId)
  const { add, openCart } = useCart()
  const [colorId, setColorId] = useState(initialColor || product.colors[0])
  const [sizeId, setSizeId] = useState(product.sizes[Math.min(1, product.sizes.length - 1)].id)
  const [qty, setQty] = useState(1)
  const color = colors[colorId]
  const size = product.sizes.find((s) => s.id === sizeId)
  const total = useAnimatedNumber(size.price * qty)

  function addAndOpen() {
    add(product.id, colorId, sizeId, qty)
    onClose()
    openCart()
  }

  return (
    <div className="detail">
      <button className="icon-button detail__close" onClick={onClose} aria-label="Cerrar detalle">✕</button>
      <div className="viewer" style={{ '--tint': color.tint }}>
        <Viewer shape={product.shape} color={color.hex} />
      </div>
      <div className="detail__info">
        <p className="eyebrow">{product.material}</p>
        <h2 id="detail-title">{product.name}</h2>
        <p className="detail__price">{formatPrice(size.price)}</p>
        <p className="detail__desc">{product.description}</p>

        <p className="field-label">Color: <span>{color.name}</span></p>
        <div className="swatches" role="group" aria-label="Color">
          {product.colors.map((id) => (
            <button key={id} className="swatch" style={{ '--c': colors[id].hex }} aria-label={colors[id].name} aria-pressed={id === colorId} onClick={() => setColorId(id)} />
          ))}
        </div>

        <p className="field-label">Tamaño</p>
        <div className="sizes" role="group" aria-label="Tamaño">
          {product.sizes.map((s) => (
            <button key={s.id} className="size" aria-pressed={s.id === sizeId} onClick={() => setSizeId(s.id)}>{s.label}</button>
          ))}
        </div>

        <div className="detail__buy">
          <div className="stepper">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Quitar uno">−</button>
            <span aria-live="polite">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY} aria-label="Agregar uno">+</button>
          </div>
          <button className="btn btn--primary btn--grow" onClick={addAndOpen}>
            Agregar al carrito · {formatPrice(total)}
          </button>
        </div>
        <a className="btn btn--wa" href={singleItemUrl(product, color, size, qty)} target="_blank" rel="noopener noreferrer">
          Pedir solo esta pieza por WhatsApp
        </a>
      </div>
    </div>
  )
}

export default function ProductModal({ selection, onClose }) {
  return (
    <Modal open={!!selection} onClose={onClose} labelledBy="detail-title" className="overlay--center">
      {selection && <Detail key={selection.productId} productId={selection.productId} initialColor={selection.colorId} onClose={onClose} />}
    </Modal>
  )
}
