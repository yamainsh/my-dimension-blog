import { lazy, Suspense, useRef, useState } from 'react'
import { Globe, Mail, Menu, Move, Send, X } from 'lucide-react'

const BlackHoleCanvas = lazy(() => import('./BlackHoleCanvas'))

export function NavBar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header
      className="ui-chrome fixed top-4 sm:top-5 inset-x-0 z-40 px-4 sm:px-6 intro-item"
      style={{ '--intro-d': '120ms' }}
    >
      <nav className="frosted-nav max-w-5xl mx-auto rounded-full px-4 sm:px-5 py-2.5 flex items-center justify-between">
        {/* Brand + Techup.th Badge */}
        <div className="flex items-center gap-2.5">
          <a
            href="#hero"
            className="flex items-center gap-2.5 text-left"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_12px_#FDE68A]" />
            <span className="text-sm font-semibold tracking-tight text-white">
              My-Dimension
            </span>
          </a>
          <a
            href="https://www.techupth.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-full bg-white/10 hover:bg-white/18 px-2 sm:px-2.5 py-0.5 text-[10px] font-medium text-amber-200 hover:text-amber-100 whitespace-nowrap transition"
          >
            Techup.th
          </a>
        </div>

        {/* Desktop Center Menu */}
        <div className="hidden md:flex items-center gap-8 text-xs font-medium text-zinc-300">
          <a href="#hero" className="hover:text-white transition">
            Overview
          </a>
          <a href="#journal" className="hover:text-white transition">
            Space &amp; Time
          </a>
          <a href="#journal" className="hover:text-white transition">
            Engineering
          </a>
          <a href="#author" className="hover:text-white transition">
            About
          </a>
        </div>

        {/* Right Controls: Log in & Sign up */}
        <div className="flex items-center gap-2">
          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              className="text-xs font-medium text-zinc-300 hover:text-white px-3 py-1.5 transition cursor-pointer"
            >
              Log in
            </button>
            <button
              type="button"
              className="btn-ivory rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
            >
              Sign up
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden glass-pill w-8 h-8 rounded-full flex items-center justify-center text-zinc-200 hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden frosted-nav max-w-5xl mx-auto mt-2.5 rounded-3xl p-4 flex flex-col gap-3">
          <div className="flex flex-col gap-1 text-xs font-medium text-zinc-300 pb-2 border-b border-white/10">
            <a
              href="#hero"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              Overview
            </a>
            <a
              href="#journal"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              Space &amp; Time
            </a>
            <a
              href="#journal"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              Engineering
            </a>
            <a
              href="#author"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              About
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              className="glass-pill w-full rounded-full py-2.5 text-xs font-medium text-white cursor-pointer"
            >
              Log in
            </button>
            <button
              type="button"
              className="btn-ivory w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer"
            >
              Sign up
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

const JOYSTICK_MAX_RADIUS = 20

const applyResponseCurve = (v) => v * (0.35 + 0.65 * Math.abs(v))

export function HeroSection() {
  const [isJoystickActive, setIsJoystickActive] = useState(false)
  const blackHoleControlRef = useRef(null)
  const joystickBaseRef = useRef(null)
  const joystickKnobRef = useRef(null)
  const joystickCenterRef = useRef({ x: 0, y: 0 })
  const isDraggingJoystickRef = useRef(false)
  const lastTapRef = useRef(0)

  const setKnobTransform = (x, y) => {
    if (joystickKnobRef.current) {
      joystickKnobRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
  }

  const updateJoystickFromPointer = (clientX, clientY) => {
    const { x: centerX, y: centerY } = joystickCenterRef.current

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
    blackHoleControlRef.current?.setVelocity(-nx * 2.4, ny * 1.45)
  }

  const handleJoystickDown = (event) => {
    event.preventDefault()
    const now = performance.now()
    if (now - lastTapRef.current < 280) {
      blackHoleControlRef.current?.reset()
      lastTapRef.current = 0
      return
    }
    lastTapRef.current = now

    const base = joystickBaseRef.current
    if (base) {
      const rect = base.getBoundingClientRect()
      joystickCenterRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    isDraggingJoystickRef.current = true
    setIsJoystickActive(true)
    updateJoystickFromPointer(event.clientX, event.clientY)
  }

  const handleJoystickMove = (event) => {
    if (!isDraggingJoystickRef.current) return
    updateJoystickFromPointer(event.clientX, event.clientY)
  }

  const handleJoystickEnd = (event) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    isDraggingJoystickRef.current = false
    setIsJoystickActive(false)
    setKnobTransform(0, 0)
    blackHoleControlRef.current?.setVelocity(0, 0)
  }

  return (
    <section
      id="hero"
      className="relative h-svh min-h-150 sm:min-h-170 w-full flex flex-col justify-between overflow-hidden bg-black"
    >
      {/* Real-Time Three.js Black Hole Background (Lazy-Loaded Chunk) */}
      <Suspense fallback={<div className="absolute inset-0 z-0 bg-black" />}>
        <BlackHoleCanvas ref={blackHoleControlRef} />
      </Suspense>

      {/* Smooth bottom gradient fade into pure black */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 z-1 bg-linear-to-t from-black via-black/65 to-transparent" />

      {/* Top Stage: Eyebrow Pill */}
      <div className="ui-chrome pointer-events-none relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-24 sm:pt-26 text-center">
        <div
          className="intro-item inline-flex items-center gap-2 glass-pill rounded-full px-3.5 py-1 text-[10px] font-medium tracking-[0.2em] sm:tracking-[0.24em] uppercase text-amber-100/90"
          style={{ '--intro-d': '260ms' }}
        >
          <span>Personal Space &amp; Time Journal</span>
          <span className="hidden sm:inline">· Drag to Orbit 3D</span>
        </div>
      </div>

      {/* Open Center Stage: Unobstructed Window for the Black Hole + Mini Circular Mobile Joystick */}
      <div className="flex-1 pointer-events-none relative z-10 flex items-end justify-center pb-3">
        <div className="md:hidden intro-item pointer-events-auto" style={{ '--intro-d': '680ms' }}>
          <div
            ref={joystickBaseRef}
            onPointerDown={handleJoystickDown}
            onPointerMove={handleJoystickMove}
            onPointerUp={handleJoystickEnd}
            onPointerCancel={handleJoystickEnd}
            role="application"
            aria-label="ลากวงกลมเพื่อหมุนหลุมดำ 3 มิติ แตะสองครั้งเพื่อรีเซ็ตมุมกล้อง"
            className={`relative w-16 h-16 rounded-full flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing transition-[opacity,background-color,border-color] duration-300 shadow-[0_8px_28px_rgba(0,0,0,0.7)] ${
              isJoystickActive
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
              ref={joystickKnobRef}
              className={`pointer-events-none w-7 h-7 rounded-full flex items-center justify-center border will-change-transform ${
                isJoystickActive
                  ? 'bg-amber-200/25 border-amber-200/70 text-amber-100 shadow-[0_0_16px_rgba(253,230,138,0.45)]'
                  : 'bg-white/15 border-white/25 text-zinc-200 transition-transform duration-200 ease-out'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Stage: Headline + Subtitle + Responsive CTA */}
      <div className="ui-chrome pointer-events-none relative z-10 max-w-3xl mx-auto px-5 sm:px-6 pb-8 sm:pb-10 text-center space-y-3.5">
        <h1 className="intro-item hero-headline" style={{ '--intro-d': '420ms' }}>
          Where Ideas Orbit Space and Time.
        </h1>

        <p
          className="intro-item text-xs sm:text-[15px] font-light text-zinc-200/90 max-w-lg mx-auto leading-[1.8] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
          style={{ '--intro-d': '580ms' }}
        >
          บันทึกการเดินทางผ่านมิติของดาราศาสตร์ กาลเวลา และสถาปัตยกรรมซอฟต์แวร์ยุคใหม่ — เรียบง่าย ลุ่มลึก และไร้สิ่งรบกวน
        </p>

        <div
          className="intro-item pointer-events-auto flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 pt-1"
          style={{ '--intro-d': '720ms' }}
        >
          <button
            type="button"
            className="btn-ivory w-full sm:w-auto rounded-full px-6 py-2.5 text-xs sm:text-[13px] font-semibold cursor-pointer"
          >
            Explore Journal
          </button>
          <button
            type="button"
            className="glass-pill w-full sm:w-auto rounded-full px-6 py-2.5 text-xs sm:text-[13px] font-medium text-white cursor-pointer"
          >
            Read Featured Story
          </button>
        </div>

        <div
          className="intro-item hidden sm:flex pt-1 flex-col items-center"
          style={{ '--intro-d': '860ms' }}
        >
          <div className="w-px h-5 bg-white/15 overflow-hidden relative">
            <div className="scroll-droplet w-full h-2.5 bg-linear-to-b from-transparent via-amber-100 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 w-full bg-black border-t border-white/10">
      <div className="max-w-5xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Left: Get in touch + Social / Contact Icons from lucide-react */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-zinc-300 tracking-tight">
            Get in touch
          </span>
          <div className="flex items-center gap-2.5">
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Website"
              className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-amber-100 transition"
            >
              <Globe className="w-4 h-4" />
            </a>
            <a
              href="https://github.com/yamainsh"
              target="_blank"
              rel="noreferrer"
              aria-label="Send message"
              className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-amber-100 transition"
            >
              <Send className="w-4 h-4" />
            </a>
            <a
              href="mailto:hello@dimension.blog"
              aria-label="Email"
              className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-amber-100 transition"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Right: Home page link */}
        <a
          href="#hero"
          className="text-sm font-medium text-zinc-300 hover:text-white decoration-white/30 hover:decoration-white transition"
        >
          Home page
        </a>
      </div>
    </footer>
  )
}
