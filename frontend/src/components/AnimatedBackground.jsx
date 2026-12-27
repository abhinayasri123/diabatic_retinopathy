/**
 * AnimatedBackground Component
 * Clean clinical silver-white & muted steel-teal backdrop
 * inspired by modern ophthalmic imaging equipment interfaces.
 * Non-blocking: pointer-events: none; z-index: 0
 */
const AnimatedBackground = () => {
  return (
    <div
      id="dr-portal-background"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        userSelect: 'none',
        background:
          'radial-gradient(circle at 82% 14%, rgba(111, 163, 182, 0.16) 0%, rgba(111, 163, 182, 0.04) 38%, rgba(244, 247, 249, 0) 68%), linear-gradient(180deg, #F9FBFC 0%, #F1F5F8 52%, #E8EFF3 100%)',
      }}
      aria-hidden="true"
    >
      {/* Subtle architectural clinical light sheen */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 12% 88%, rgba(51, 115, 165, 0.08) 0%, rgba(255, 255, 255, 0) 55%)',
        }}
      />
    </div>
  )
}

export default AnimatedBackground
