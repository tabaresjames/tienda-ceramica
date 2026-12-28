import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { colors, getProduct } from '../data/products.js'

const STORAGE_KEY = 'casa-barro-cart-v1'
const CartContext = createContext(null)

function lineKey(productId, colorId, sizeId) {
  return [productId, colorId, sizeId].join('|')
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    // Solo se conservan líneas cuyo producto, color y tamaño siguen existiendo.
    return raw.filter((l) => {
      const p = getProduct(l.productId)
      return p && p.colors.includes(l.colorId) && p.sizes.some((s) => s.id === l.sizeId) && l.qty > 0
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
        return state.map((l) => (l.key === key ? { ...l, qty: Math.min(9, l.qty + qty) } : l))
      }
      return [...state, { key, productId, colorId, sizeId, qty: Math.min(9, qty) }]
    }
    case 'qty':
      return state
        .map((l) => (l.key === action.key ? { ...l, qty: Math.min(9, action.qty) } : l))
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

  const add = useCallback((productId, colorId, sizeId, qty = 1) => {
    dispatch({ type: 'add', productId, colorId, sizeId, qty })
    const p = getProduct(productId)
    setToast({ id: Date.now(), text: `${qty} × ${p.name} (${colors[colorId].name}) agregado al carrito` })
    setBump((b) => b + 1)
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
