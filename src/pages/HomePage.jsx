import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Footer, HeroSection, NavBar } from '@/components/WebSection'
import ArticleSection from '@/components/ArticleSection'

export function HomePage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const target = document.querySelector(hash)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [hash])

  return (
    <div className="min-h-screen bg-black text-[#F5F5F7]">
      <NavBar />
      <HeroSection />
      <ArticleSection />
      <Footer />
    </div>
  )
}

export default HomePage
