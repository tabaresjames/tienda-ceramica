import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import ProductCard from './ProductCard.jsx'
import { categories, minPrice, products } from '../data/products.js'
import { useReveal } from '../hooks/useMotion.js'

const sorters = {
  destacados: (a, b) => Number(!!b.featured) - Number(!!a.featured),
  menor: (a, b) => minPrice(a) - minPrice(b),
  mayor: (a, b) => minPrice(b) - minPrice(a),
}

const normalize = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export default function Catalog({ onOpen }) {
  const [category, setCategory] = useState('todo')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('destacados')
  const chips = useRef(null)
  const [pill, setPill] = useState({ left: 0, width: 0 })
  const reveal = useReveal()

  useLayoutEffect(() => {
    const update = () => {
      const el = chips.current?.querySelector('[aria-pressed="true"]')
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth })
    }
    update()
    document.fonts?.ready.then(update)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [category])

  const list = useMemo(() => {
    const q = normalize(query.trim())
    return products
      .filter((p) => category === 'todo' || p.category === category)
      .filter((p) => !q || normalize(`${p.name} ${p.material} ${p.description}`).includes(q))
      .sort(sorters[sort])
  }, [category, query, sort])

  return (
    <section className="section" id="tienda" aria-labelledby="tienda-title">
      <div className="container">
        <div className="section-head reveal" ref={reveal}>
          <p className="eyebrow">La colección</p>
          <h2 id="tienda-title">Encuentra tu pieza</h2>
          <p>Pasa el cursor por los colores para ver cada esmalte. Toca una pieza para girarla en 3D.</p>
        </div>

        <div className="toolbar glass">
          <div className="chips" ref={chips} role="group" aria-label="Categorías">
            <span className="chips__pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} aria-hidden="true" />
            {categories.map((c) => (
              <button key={c.id} className="chips__item" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="toolbar__tools">
            <label className="search">
              <span className="sr-only">Buscar productos</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar" />
            </label>
            <label>
              <span className="sr-only">Ordenar</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="destacados">Destacados</option>
                <option value="menor">Menor precio</option>
                <option value="mayor">Mayor precio</option>
              </select>
            </label>
          </div>
        </div>

        <p className="sr-only" role="status">{list.length} productos</p>
        {list.length ? (
          <ul className="grid" key={`${category}-${sort}`}>
            {list.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onOpen={onOpen} />
            ))}
          </ul>
        ) : (
          <div className="empty">
            <p>No encontramos piezas con “{query}”.</p>
            <button className="btn btn--ghost" onClick={() => { setQuery(''); setCategory('todo') }}>Ver todo</button>
          </div>
        )}
      </div>
    </section>
  )
}
