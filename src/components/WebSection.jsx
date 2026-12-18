import { lazy, Suspense, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Globe, LogOut, Mail, Menu, Send, X } from 'lucide-react'
import { useAuth } from '@/context/useAuth'
import { MobileOrbitJoystick } from './three/MobileOrbitJoystick'

const BlackHoleCanvas = lazy(() => import('./three/BlackHoleCanvas'))

export function NavBar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { currentUser, logOut } = useAuth()

  return (
    <header
      className="ui-chrome fixed top-4 sm:top-5 inset-x-0 z-40 px-4 sm:px-6 intro-item"
      style={{ '--intro-d': '120ms' }}
    >
      <nav className="frosted-nav max-w-5xl mx-auto rounded-full px-4 sm:px-5 py-2.5 flex items-center justify-between">
        {/* Brand + Techup.th Badge */}
        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-left"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_12px_#FDE68A]" />
            <span className="text-sm font-semibold tracking-tight text-white">
              My-Dimension
            </span>
          </Link>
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
          <Link to="/" className="hover:text-white transition">
            Overview
          </Link>
          <Link to="/#journal" className="hover:text-white transition">
            Space &amp; Time
          </Link>
          <Link to="/#journal" className="hover:text-white transition">
            Engineering
          </Link>
          <Link to="/#author" className="hover:text-white transition">
            About
          </Link>
        </div>

        {/* Right Controls: Log in & Sign up (or Signed-in User) */}
        <div className="flex items-center gap-2">
          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-2">
            {currentUser ? (
              <>
                <span className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-amber-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-200" />
                  <span>{currentUser.name}</span>
                </span>
                <button
                  type="button"
                  onClick={logOut}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white px-3 py-1.5 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-xs font-medium text-zinc-300 hover:text-white px-3 py-1.5 transition cursor-pointer"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="btn-ivory rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Sign up
                </Link>
              </>
            )}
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
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              Overview
            </Link>
            <Link
              to="/#journal"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              Space &amp; Time
            </Link>
            <Link
              to="/#journal"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              Engineering
            </Link>
            <Link
              to="/#author"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl hover:bg-white/6 hover:text-white transition"
            >
              About
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            {currentUser ? (
              <>
                <div className="px-3 py-2 text-xs text-amber-200 font-medium">
                  Signed in as {currentUser.name} (@{currentUser.username})
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logOut()
                    setMobileMenuOpen(false)
                  }}
                  className="glass-pill w-full rounded-full py-2.5 text-xs font-medium text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="glass-pill w-full rounded-full py-2.5 text-xs font-medium text-white text-center cursor-pointer"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-ivory w-full rounded-full py-2.5 text-xs font-semibold text-center cursor-pointer"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export function HeroSection() {
  const blackHoleControlRef = useRef(null)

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
        <MobileOrbitJoystick
          onVelocityChange={(vYaw, vPitch) =>
            blackHoleControlRef.current?.setVelocity(vYaw, vPitch)
          }
          onReset={() => blackHoleControlRef.current?.reset()}
        />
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
          <a
            href="#journal"
            className="btn-ivory w-full sm:w-auto rounded-full px-6 py-2.5 text-xs sm:text-[13px] font-semibold cursor-pointer text-center"
          >
            Explore Journal
          </a>
          <Link
            to="/post/3"
            className="glass-pill w-full sm:w-auto rounded-full px-6 py-2.5 text-xs sm:text-[13px] font-medium text-white cursor-pointer text-center"
          >
            Read Featured Story
          </Link>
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
        <Link
          to="/"
          className="text-sm font-medium text-zinc-300 hover:text-white decoration-white/30 hover:decoration-white transition"
        >
          Home page
        </Link>
      </div>
    </footer>
  )
}
