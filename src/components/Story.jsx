import { useEffect, useRef } from 'react'
import Art from './Art.jsx'
import { usePrefersReducedMotion, useReveal } from '../hooks/useMotion.js'

const steps = [
  { title: 'Elige tus piezas', text: 'Filtra por categoría, gíralas en 3D y escoge color y tamaño.' },
  { title: 'Arma tu carrito', text: 'Ves el subtotal al instante y puedes cambiar cantidades cuando quieras.' },
  { title: 'Confirma por WhatsApp', text: 'Tu pedido llega listo al chat. Se confirma disponibilidad, envío y total final.' },
]

export function Craft() {
  const scene = useRef(null)
  const reveal = useReveal()
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return undefined
    const onScroll = () => {
      const el = scene.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight
      el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [reduced])

  return (
    <section className="section" id="taller" aria-labelledby="taller-title">
      <div className="container">
        <div className="craft reveal" ref={reveal}>
          <div className="craft__copy">
            <p className="eyebrow">Nuestro taller</p>
            <h2 id="taller-title">Cada pieza es distinta, y eso es lo bonito.</h2>
            <p>Modelamos, esmaltamos y horneamos en pequeñas tandas. Las variaciones de color y forma son parte de la historia de tu pieza.</p>
            <a className="btn btn--dark" href="#tienda">Elegir la mía</a>
          </div>
          <div className="craft__scene" ref={scene}>
            <div className="craft__item craft__item--a"><Art shape="vase" color="#B5502F" /></div>
            <div className="craft__item craft__item--b"><Art shape="bowl" color="#FAF6F0" /></div>
            <div className="craft__item craft__item--c"><Art shape="moon" color="#4F6044" /></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HowItWorks() {
  const reveal = useReveal()
  return (
    <section className="section" id="pedido" aria-labelledby="pedido-title">
      <div className="container">
        <div className="reveal" ref={reveal}>
          <div className="section-head">
            <p className="eyebrow">Cómo pedir</p>
            <h2 id="pedido-title">Pedir es muy fácil</h2>
            <p>Sin crear cuenta ni pagar en la web. Tú eliges y confirmamos por WhatsApp.</p>
          </div>
          <ol className="steps">
            {steps.map((s, i) => (
              <li className="step glass" key={s.title} style={{ '--i': i }}>
                <span className="step__num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
