import { Footer, HeroSection, NavBar } from './components/WebSection'
import ArticleSection from './components/ArticleSection'

function App() {
  return (
    <div className="min-h-screen bg-black text-[#F5F5F7]">
      <NavBar />
      <HeroSection />
      <ArticleSection />
      <Footer />
    </div>
  )
}

export default App
