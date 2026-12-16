import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Footer, NavBar } from '@/components/WebSection'

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-black text-[#F5F5F7]">
      <NavBar />

      <main className="flex-1 flex items-center justify-center px-6 pt-28 pb-20">
        <div className="luxury-card max-w-lg w-full p-10 sm:p-12 text-center space-y-6">
          <div className="mx-auto w-14 h-14 rounded-full glass-pill flex items-center justify-center text-amber-200">
            <Compass className="w-6 h-6" />
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-medium tracking-[0.26em] uppercase text-amber-200/80">
              Error 404
            </div>
            <h1 className="section-heading text-3xl sm:text-4xl text-white">
              Page Not Found
            </h1>
            <p className="text-sm font-light text-zinc-300/85 leading-[1.8]">
              พิกัดที่คุณกำลังค้นหาอาจหลุดพ้นขอบฟ้าเหตุการณ์ไปแล้ว กลับสู่หน้าหลักเพื่อสำรวจบทความอวกาศและกาลเวลาต่อกันครับ
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/"
              className="btn-ivory inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go To Homepage</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default NotFoundPage
