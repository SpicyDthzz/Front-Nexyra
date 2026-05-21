import { useEffect, useRef, useState } from 'react'

export default function CursorGlow() {
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const mouse   = useRef({ x: -100, y: -100 })
  const ring    = useRef({ x: -100, y: -100 })
  const raf     = useRef(0)
  const [visible, setVisible] = useState(false)
  const [clicking, setClicking] = useState(false)

  useEffect(() => {
    // No mostrar en táctil
    if (window.matchMedia('(pointer: coarse)').matches) return

    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY }
      setVisible(true)
    }
    const onLeave  = () => setVisible(false)
    const onEnter  = () => setVisible(true)
    const onDown   = () => setClicking(true)
    const onUp     = () => setClicking(false)

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('mouseup', onUp)

    const animate = () => {
      ring.current.x += (mouse.current.x - ring.current.x) * 0.1
      ring.current.y += (mouse.current.y - ring.current.y) * 0.1

      if (dotRef.current) {
        dotRef.current.style.transform =
          `translate(${mouse.current.x}px, ${mouse.current.y}px)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform =
          `translate(${ring.current.x}px, ${ring.current.y}px)`
      }
      raf.current = requestAnimationFrame(animate)
    }

    raf.current = requestAnimationFrame(animate)

    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('mouseup', onUp)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  const opacity = visible ? 1 : 0

  return (
    <>
      {/* Punto central — sigue exacto */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          top: -5,
          left: -5,
          width: 10,
          height: 10,
          background: '#a855f7',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9999,
          opacity,
          transition: 'opacity 0.3s, transform 0.05s',
          boxShadow: '0 0 8px 3px rgba(168,85,247,0.7)',
          transform: `scale(${clicking ? 0.5 : 1})`,
          willChange: 'transform',
        }}
      />

      {/* Anillo exterior — sigue con lag */}
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          top: -22,
          left: -22,
          width: clicking ? 30 : 44,
          height: clicking ? 30 : 44,
          border: '1.5px solid rgba(168,85,247,0.55)',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9998,
          opacity,
          transition: 'opacity 0.3s, width 0.15s, height 0.15s',
          boxShadow: '0 0 14px 2px rgba(168,85,247,0.12)',
          willChange: 'transform',
        }}
      />
    </>
  )
}
