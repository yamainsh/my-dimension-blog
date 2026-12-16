import { useRef, useState } from 'react'
import { Move } from 'lucide-react'

const JOYSTICK_MAX_RADIUS = 20

const applyResponseCurve = (v) => v * (0.35 + 0.65 * Math.abs(v))

export function MobileOrbitJoystick({ onVelocityChange, onReset }) {
  const [isActive, setIsActive] = useState(false)
  const baseRef = useRef(null)
  const knobRef = useRef(null)
  const centerRef = useRef({ x: 0, y: 0 })
  const isDraggingRef = useRef(false)
  const lastTapRef = useRef(0)

  const setKnobTransform = (x, y) => {
    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
  }

  const updateFromPointer = (clientX, clientY) => {
    const { x: centerX, y: centerY } = centerRef.current

    let dx = clientX - centerX
    let dy = clientY - centerY
    const dist = Math.hypot(dx, dy)
    if (dist > JOYSTICK_MAX_RADIUS) {
      const scale = JOYSTICK_MAX_RADIUS / dist
      dx *= scale
      dy *= scale
    }

    setKnobTransform(dx, dy)
    const nx = applyResponseCurve(dx / JOYSTICK_MAX_RADIUS)
    const ny = applyResponseCurve(dy / JOYSTICK_MAX_RADIUS)
    onVelocityChange?.(-nx * 2.4, ny * 1.45)
  }

  const handlePointerDown = (event) => {
    event.preventDefault()
    const now = performance.now()
    if (now - lastTapRef.current < 280) {
      onReset?.()
      lastTapRef.current = 0
      return
    }
    lastTapRef.current = now

    const base = baseRef.current
    if (base) {
      const rect = base.getBoundingClientRect()
      centerRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    isDraggingRef.current = true
    setIsActive(true)
    updateFromPointer(event.clientX, event.clientY)
  }

  const handlePointerMove = (event) => {
    if (!isDraggingRef.current) return
    updateFromPointer(event.clientX, event.clientY)
  }

  const handlePointerEnd = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    isDraggingRef.current = false
    setIsActive(false)
    setKnobTransform(0, 0)
    onVelocityChange?.(0, 0)
  }

  return (
    <div className="md:hidden intro-item pointer-events-auto" style={{ '--intro-d': '680ms' }}>
      <div
        ref={baseRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        role="application"
        aria-label="ลากวงกลมเพื่อหมุนหลุมดำ 3 มิติ แตะสองครั้งเพื่อรีเซ็ตมุมกล้อง"
        className={`relative w-16 h-16 rounded-full flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing transition-[opacity,background-color,border-color] duration-300 shadow-[0_8px_28px_rgba(0,0,0,0.7)] ${
          isActive
            ? 'opacity-100 bg-white/10 border border-amber-200/45 backdrop-blur-xl'
            : 'opacity-30 glass-pill'
        }`}
      >
        {/* Subtle 4-direction guide dots */}
        <span className="pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/25" />
        <span className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/25" />
        <span className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-white/25" />
        <span className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-white/25" />

        {/* Draggable inner thumb knob */}
        <span
          ref={knobRef}
          className={`pointer-events-none w-7 h-7 rounded-full flex items-center justify-center border will-change-transform ${
            isActive
              ? 'bg-amber-200/25 border-amber-200/70 text-amber-100 shadow-[0_0_16px_rgba(253,230,138,0.45)]'
              : 'bg-white/15 border-white/25 text-zinc-200 transition-transform duration-200 ease-out'
          }`}
        >
          <Move className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  )
}

export default MobileOrbitJoystick
