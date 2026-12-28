// Ilustraciones vectoriales de cada pieza. Se usan en las tarjetas (ligeras) y como
// respaldo cuando WebGL no está disponible.
const shapes = {
  vase: (fill) => (
    <>
      <path d="M78 20h44c0 22-6 30-8 44 30 18 46 52 40 96-4 36-24 62-54 62s-50-26-54-62c-6-44 10-78 40-96-2-14-8-22-8-44z" fill={fill} />
      <path d="M64 120c-6 30 0 56 14 76" stroke="#fff" strokeOpacity=".3" strokeWidth="8" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="20" rx="22" ry="4" fill="#000" opacity=".15" />
    </>
  ),
  moon: (fill) => (
    <>
      <path d="M84 46h32c0 14 2 18 8 24 28 14 42 40 36 76-4 32-26 52-60 52s-56-20-60-52c-6-36 8-62 36-76 6-6 8-10 8-24z" fill={fill} />
      <path d="M60 130c-4 22 2 40 16 54" stroke="#fff" strokeOpacity=".3" strokeWidth="8" fill="none" strokeLinecap="round" />
    </>
  ),
  mug: (fill) => (
    <>
      <path d="M140 80h12a22 22 0 0 1 0 44h-12" fill="none" stroke={fill} strokeWidth="10" />
      <path d="M48 62h92v70a40 40 0 0 1-40 40h-12a40 40 0 0 1-40-40z" fill={fill} />
      <ellipse cx="94" cy="62" rx="46" ry="8" fill="#000" opacity=".12" />
      <path d="M62 84c-2 16 0 30 6 40" stroke="#fff" strokeOpacity=".3" strokeWidth="6" fill="none" strokeLinecap="round" />
    </>
  ),
  bowl: (fill) => (
    <>
      <path d="M24 92h152c0 50-34 80-76 80S24 142 24 92z" fill={fill} />
      <ellipse cx="100" cy="92" rx="76" ry="14" fill="#fff" opacity=".22" />
    </>
  ),
  plate: (fill) => (
    <>
      <ellipse cx="100" cy="118" rx="88" ry="26" fill={fill} />
      <ellipse cx="100" cy="114" rx="62" ry="15" fill="#000" opacity=".1" />
    </>
  ),
  lamp: (fill) => (
    <>
      <path d="M62 30h76l22 70H40z" fill="#F6E7C8" />
      <path d="M88 100h24c18 14 26 38 22 70-3 24-16 40-34 40s-31-16-34-40c-4-32 4-56 22-70z" fill={fill} />
    </>
  ),
}

export default function Art({ shape, color, label, className = '' }) {
  const draw = shapes[shape] || shapes.vase
  return (
    <svg
      viewBox="0 0 200 240"
      className={`art ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <ellipse cx="100" cy="226" rx="62" ry="8" fill="#000" opacity=".08" />
      <g className="art-fill" style={{ transition: 'fill .35s ease' }}>
        {draw(color)}
      </g>
    </svg>
  )
}
