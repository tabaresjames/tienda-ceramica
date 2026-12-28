const words = ['Hecho a mano', 'Piezas únicas', 'Esmaltes en pequeñas tandas', 'Envío a todo el país', 'Pedido por WhatsApp']

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((n) => (
          <ul key={n}>
            {words.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
