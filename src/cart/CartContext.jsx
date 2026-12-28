import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { colors, getProduct } from '../data/products.js'

const STORAGE_KEY = 'casa-barro-cart-v1'
export const MAX_QTY = 9
const CartContext = createContext(null)

function lineKey(productId, colorId, sizeId) {
  return [productId, colorId, sizeId].join('|')
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    // Lo guardado puede estar dañado o desactualizado: solo se conservan líneas válidas.
    return raw.flatMap((l) => {
      const p = l && getProduct(l.productId)
      const valid =
        p &&
        p.colors.includes(l.colorId) &&
        p.sizes.some((s) => s.id === l.sizeId) &&
        Number.isInteger(l.qty) &&
        l.qty > 0
      if (!valid) return []
      const { productId, colorId, sizeId } = l
      return [{ key: lineKey(productId, colorId, sizeId), productId, colorId, sizeId, qty: Math.min(MAX_QTY, l.qty) }]
    })
  } catch {
    return []
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const { productId, colorId, sizeId, qty } = action
      const key = lineKey(productId, colorId, sizeId)
      const found = state.find((l) => l.key === key)
      if (found) {
        return state.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
      }
      return [...state, { key, productId, colorId, sizeId, qty: Math.min(MAX_QTY, qty) }]
    }
    case 'qty':
      return state
        .map((l) => (l.key === action.key ? { ...l, qty: Math.min(MAX_QTY, action.qty) } : l))
        .filter((l) => l.qty > 0)
    case 'remove':
      return state.filter((l) => l.key !== action.key)
    case 'clear':
      return []
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load)
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [bump, setBump] = useState(0)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      /* almacenamiento no disponible: el carrito sigue funcionando en memoria */
    }
  }, [lines])

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const linesRef = useRef(lines)
  linesRef.current = lines

  // Devuelve false si la línea ya estaba en el máximo y no se agregó nada.
  const add = useCallback((productId, colorId, sizeId, qty = 1) => {
    const product = getProduct(productId)
    const size = product.sizes.find((s) => s.id === sizeId)
    const detail = `${product.name} (${colors[colorId].name}, ${size.label})`
    const current = linesRef.current.find((l) => l.key === lineKey(productId, colorId, sizeId))?.qty ?? 0
    const added = Math.min(qty, MAX_QTY - current)

    if (added <= 0) {
      setToast({ id: Date.now(), ok: false, text: `Máximo ${MAX_QTY} unidades de ${detail}` })
      return false
    }
    dispatch({ type: 'add', productId, colorId, sizeId, qty: added })
    const limit = added < qty ? `. Máximo ${MAX_QTY} por pieza` : ''
    setToast({ id: Date.now(), ok: true, text: `${added} × ${detail} agregado al carrito${limit}` })
    setBump((b) => b + 1)
    return true
  }, [])

  const detailed = useMemo(
    () =>
      lines.map((l) => {
        const product = getProduct(l.productId)
        const size = product.sizes.find((s) => s.id === l.sizeId)
        return { ...l, product, size, color: colors[l.colorId], total: size.price * l.qty }
      }),
    [lines],
  )

  const value = useMemo(
    () => ({
      lines: detailed,
      count: detailed.reduce((n, l) => n + l.qty, 0),
      subtotal: detailed.reduce((n, l) => n + l.total, 0),
      add,
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
      open,
      openCart: () => setOpen(true),
      closeCart: () => setOpen(false),
      toast,
      dismissToast: () => setToast(null),
      bump,
    }),
    [detailed, add, open, toast, bump],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
