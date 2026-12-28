import { useRef, useState } from 'react'
import Art from './Art.jsx'
import { colors, minPrice } from '../data/products.js'
import { formatPrice } from '../config.js'
import { useCart } from '../cart/CartContext.jsx'
import { usePrefersReducedMotion } from '../hooks/useMotion.js'

export default function ProductCard({ product, index, onOpen }) {
  const { add } = useCart()
  const [colorId, setColorId] = useState(product.colors[0])
  const [added, setAdded] = useState(false)
  const card = useRef(null)
  const reduced = usePrefersReducedMotion()
  const color = colors[colorId]
  // El botón rápido agrega el tamaño más económico: el mismo precio que anuncia "desde".
  const size = product.sizes.find((s) => s.price === minPrice(product))

  function tilt(e) {
    if (reduced || e.pointerType !== 'mouse') return
    const el = card.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--rx', `${(0.5 - y) * 9}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * 11}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  function reset() {
    card.current.style.setProperty('--rx', '0deg')
    card.current.style.setProperty('--ry', '0deg')
  }
  function quickAdd() {
    if (!add(product.id, colorId, size.id, 1)) return
    setAdded(true)
    setTimeout(() => setAdded(false), 1400)
  }

  return (
    <li className="card" style={{ '--i': index }}>
      <div className="card__tilt" ref={card} onPointerMove={tilt} onPointerLeave={reset}>
        <button
          className="card__media"
          style={{ background: color.tint }}
          onClick={() => onOpen(product.id, colorId)}
          aria-label={`Ver ${product.name} en detalle`}
        >
          <Art shape={product.shape} color={color.hex} />
          <span className="card__shine" aria-hidden="true" />
          {product.isNew && <span className="tag">Nuevo</span>}
          <span className="card__quick glass" aria-hidden="true">Ver en 3D</span>
        </button>
      </div>
      <div className="card__body">
        <div className="card__titles">
          <h3>{product.name}</h3>
          <p>{product.material}</p>
        </div>
        <div className="swatches" role="group" aria-label={`Color de ${product.name}`}>
          {product.colors.map((id) => (
            <button
              key={id}
              className="swatch swatch--sm"
              style={{ '--c': colors[id].hex }}
              aria-label={colors[id].name}
              aria-pressed={id === colorId}
              onClick={() => setColorId(id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setColorId(id)}
            />
          ))}
        </div>
        <div className="card__buy">
          <strong>
            {product.sizes.length > 1 && <small>desde </small>}
            {formatPrice(minPrice(product))}
          </strong>
          <button className={`btn-add ${added ? 'is-added' : ''}`} onClick={quickAdd} aria-label={`Agregar ${product.name}, ${color.name}, ${size.label}`}>
            <span className="btn-add__plus" aria-hidden="true">+</span>
            <span className="btn-add__check" aria-hidden="true">✓</span>
            <span className="btn-add__text">{added ? 'Listo' : 'Agregar'}</span>
          </button>
        </div>
      </div>
    </li>
  )
}
