import { useEffect, useState } from 'react'
import { store } from '../config.js'
import { useCart } from '../cart/CartContext.jsx'

const links = [
  { href: '#tienda', label: 'Tienda' },
  { href: '#taller', label: 'Taller' },
  { href: '#pedido', label: 'Cómo pedir' },
]

export default function Header() {
  const { count, openCart, bump } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(y > 24)
      setProgress(max > 0 ? y / max : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menu) return undefined
    const onKey = (e) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  return (
    <header className={`site-header glass ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="site-header__inner">
        <a className="brand" href="#inicio" aria-label={`${store.name}, inicio`}>
          {store.name}
        </a>
        <nav className="nav" aria-label="Principal">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="nav__link">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="cart-button"
            onClick={openCart}
            aria-label={`Abrir carrito, ${count} ${count === 1 ? 'producto' : 'productos'}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8h14l-1 12H6z" />
              <path d="M9 8a3 3 0 0 1 6 0" />
            </svg>
            <span className="cart-button__label">Carrito</span>
            <span key={bump} className={`cart-badge ${bump ? 'is-bumping' : ''}`}>{count}</span>
          </button>
          <button
            className="menu-button"
            aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
          >
            <span className={`burger ${menu ? 'is-open' : ''}`} />
          </button>
        </div>
      </div>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <nav className={`mobile-nav glass ${menu ? 'is-open' : ''}`} aria-label="Menú móvil" aria-hidden={!menu}>
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1}>
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
