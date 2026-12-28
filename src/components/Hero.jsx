import { useEffect, useRef, useState } from 'react'
import Art from './Art.jsx'
import { useMagnetic, usePrefersReducedMotion } from '../hooks/useMotion.js'

const headline = ['Cerámica', 'con', 'alma', 'para', 'tu', 'casa.']

export default function Hero() {
  const mount = useRef(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduced = usePrefersReducedMotion()
  const cta = useMagnetic(0.22)

  useEffect(() => {
    let viewer
    let cancelled = false
    import('../three/pottery.js')
      .then((mod) => {
        if (cancelled) return
        if (!mod.isWebGLAvailable()) {
          setFailed(true)
          return
        }
        try {
          viewer = mod.createViewer(mount.current, { mode: 'hero', reducedMotion: reduced })
          setReady(true)
        } catch {
          setFailed(true)
        }
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      viewer?.dispose()
    }
  }, [reduced])

  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero__blobs" aria-hidden="true">
        <span className="blob blob--terra" />
        <span className="blob blob--sage" />
        <span className="blob blob--sand" />
      </div>
      <div className="hero__copy">
        <p className="eyebrow reveal-up" style={{ '--d': '0ms' }}>Colección otoño · hecha a mano</p>
        <h1 id="hero-title" className="hero__title">
          {headline.map((w, i) => (
            <span className="word" key={w + i}>
              <span className="word__inner" style={{ '--d': `${120 + i * 70}ms` }}>
                {w}
              </span>{' '}
            </span>
          ))}
        </h1>
        <p className="hero__lead reveal-up" style={{ '--d': '600ms' }}>
          Jarrones, tazas, bowls y lámparas modelados uno a uno. Elige, arma tu carrito y confirma tu pedido por WhatsApp en un minuto.
        </p>
        <div className="hero__actions reveal-up" style={{ '--d': '720ms' }}>
          <a ref={cta} className="btn btn--primary magnetic" href="#tienda">
            Ver la colección
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
          </a>
          <a className="btn btn--ghost" href="#pedido">Cómo pedir por WhatsApp</a>
        </div>
        <ul className="hero__facts reveal-up" style={{ '--d': '860ms' }}>
          <li>Piezas únicas</li>
          <li>Envío a todo el país</li>
          <li>Cambios por daños en el envío</li>
        </ul>
      </div>

      <div className="hero__stage">
        <div className="arch">
          <div className={`arch__fallback ${ready ? 'is-hidden' : ''}`}>
            <Art shape="vase" color="#B5502F" label="Jarrón de cerámica color arcilla" />
          </div>
          <div ref={mount} className="arch__canvas" aria-hidden="true" />
        </div>
        <div className="chip glass chip--a" aria-hidden="true">
          <span className="chip__dot" /> Hecho a mano
        </div>
        <div className="chip glass chip--b" aria-hidden="true">
          Envío nacional
        </div>
        <div className="chip glass chip--c" aria-hidden="true">
          Pedido por WhatsApp
        </div>
        {!failed && ready && <p className="hero__hint">Mueve el cursor y mira la luz sobre el esmalte</p>}
      </div>
      <a className="scroll-cue" href="#tienda" aria-label="Bajar a la tienda"><span /></a>
    </section>
  )
}
