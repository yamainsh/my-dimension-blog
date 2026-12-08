import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { blogPosts } from '@/data/blogPosts'
import { BlogCard } from './BlogCard'

const CATEGORIES = ['All', 'Space & Time', 'Engineering', 'Design']

function ArticleSection() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [sliderStyle, setSliderStyle] = useState({ width: 0, left: 0, ready: false })
  const tabRefs = useRef({})
  const sectionRef = useRef(null)

  useEffect(() => {
    const syncSlider = () => {
      const activeBtn = tabRefs.current[selectedCategory]
      if (!activeBtn) return
      setSliderStyle({
        width: activeBtn.offsetWidth,
        left: activeBtn.offsetLeft,
        ready: true,
      })
    }

    syncSlider()
    window.addEventListener('resize', syncSlider)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncSlider)
    }
    return () => window.removeEventListener('resize', syncSlider)
  }, [selectedCategory])

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return

    const targets = root.querySelectorAll('[data-glide]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.88) {
            entry.target.classList.remove('in-view')
          }
        })
      },
      { threshold: 0.12 },
    )

    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [selectedCategory, searchQuery])

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const matchesFilter = (post) => {
    const inCategory =
      selectedCategory === 'All' || post.category === selectedCategory
    const inSearch =
      !normalizedQuery ||
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.description.toLowerCase().includes(normalizedQuery) ||
      post.category.toLowerCase().includes(normalizedQuery)
    return inCategory && inSearch
  }
  const hasVisiblePosts = blogPosts.some(matchesFilter)
  const getStaggerDelay = (postIndex) => {
    let order = 0
    for (let i = 0; i < postIndex; i += 1) {
      if (matchesFilter(blogPosts[i])) order += 1
    }
    return `${order * 150}ms`
  }

  return (
    <section
      ref={sectionRef}
      id="journal"
      className="relative z-10 w-full bg-black text-[#F5F5F7]"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10 py-16 sm:py-20 space-y-14">
        {/* Featured Cinema Story (From Locked Master Mockup) */}
        <div className="scroll-glide" data-glide style={{ '--d': '0ms' }}>
          <article
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
              event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
            }}
            className="luxury-card group cursor-pointer grid grid-cols-1 lg:grid-cols-12 min-h-100"
          >
            <div className="lg:col-span-7 relative z-10 min-h-65 overflow-hidden">
              <img
                src="/img-phantom.webp"
                alt="Phantom Galaxy M74"
                className="photo-zoom featured-img-fade absolute inset-0 w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-5 p-8 sm:p-11 flex flex-col justify-between space-y-6 relative z-10">
              <div className="flex items-center gap-3 text-xs">
                <span className="glass-pill rounded-full px-3.5 py-1 text-amber-200 font-medium">
                  Featured
                </span>
                <span className="text-zinc-400">5 min read</span>
              </div>

              <div className="space-y-3.5">
                <h2 className="section-heading text-2xl sm:text-3xl text-white">
                  Event Loop กับทฤษฎีการบิดเบือนของเวลาใกล้ขอบฟ้าเหตุการณ์
                </h2>
                <p className="text-sm font-light text-zinc-300/85 leading-[1.85]">
                  ทำความเข้าใจการทำงานแบบ Asynchronous ใน JavaScript ผ่านมุมมองของแรงโน้มถ่วงและเส้นเวลาคู่ขนานรอบหลุมดำมวลยิ่งยวด
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
                <span>Nov 25, 2026 · Oreo</span>
                <span className="text-white font-medium group-hover:translate-x-1 transition-transform">
                  Read Article →
                </span>
              </div>
            </div>
          </article>
        </div>

        {/* Filter & Search Header (Apple Sliding Pill + shadcn/ui Input & Select) */}
        <div
          className="scroll-glide flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2"
          data-glide
          style={{ '--d': '80ms' }}
        >
          <div className="space-y-1.5">
            <div className="text-xs font-medium tracking-[0.24em] uppercase text-amber-200/80">
              Latest Stories
            </div>
            <h2 className="section-heading text-3xl sm:text-4xl text-white">
              Explore Dimensions
            </h2>
          </div>

          {/* Desktop Sliding Pill Category Tabs + Search Input */}
          <div className="hidden md:flex items-center gap-3">
            <div className="relative inline-flex items-center gap-1 p-1 rounded-full bg-white/6 backdrop-blur-xl">
              <span
                className="pill-slider"
                style={{
                  width: `${sliderStyle.width}px`,
                  transform: `translateX(${sliderStyle.left}px)`,
                  opacity: sliderStyle.ready ? 1 : 0,
                }}
              />
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category
                return (
                  <button
                    key={category}
                    ref={(el) => {
                      tabRefs.current[category] = el
                    }}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={
                      isActive
                        ? 'relative z-10 px-4 py-1.5 rounded-full text-xs font-semibold text-black transition-colors duration-300 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40'
                        : 'relative z-10 px-4 py-1.5 rounded-full text-xs font-normal text-zinc-300 hover:text-white transition-colors duration-300 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40'
                    }
                  >
                    {category}
                  </button>
                )
              })}
            </div>

            <div className="relative w-56">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาบทความ..."
                aria-label="ค้นหาบทความ"
                className="h-9 w-full rounded-full border-0 bg-white/7 backdrop-blur-xl pl-4 pr-9 text-xs text-white placeholder:text-zinc-300/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:bg-white/12 focus-visible:ring-1 focus-visible:ring-white/25 transition"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
              )}
            </div>
          </div>

          {/* Mobile Search Input + Category Select (shadcn/ui) */}
          <div className="flex flex-col gap-3.5 md:hidden">
            <div className="relative w-full">
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาบทความ..."
                aria-label="ค้นหาบทความ"
                className="h-11 w-full rounded-full border-0 bg-white/7 backdrop-blur-xl pl-4 pr-10 text-sm text-white placeholder:text-zinc-300/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:bg-white/12 focus-visible:ring-1 focus-visible:ring-white/25 transition"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <Search className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="mobile-category-select"
                className="text-xs font-medium text-zinc-400 pl-1"
              >
                Category
              </label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger
                  id="mobile-category-select"
                  className="w-full h-11 rounded-full border-0 bg-white/7 backdrop-blur-xl px-4 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:ring-1 focus-visible:ring-white/25"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-950 border-white/10 text-white rounded-2xl">
                  {CATEGORIES.map((category) => (
                    <SelectItem
                      key={category}
                      value={category}
                      className="text-sm text-zinc-200 focus:bg-white/10 focus:text-white rounded-xl cursor-pointer"
                    >
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Todo 3: Responsive CSS Grid rendering 6 BlogCards via Props */}
        {hasVisiblePosts ? (
          <div
            key={selectedCategory}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {matchesFilter(blogPosts[0]) && (
              <div className="card-stagger" style={{ '--d': getStaggerDelay(0) }}>
                <BlogCard
                  image={blogPosts[0].image}
                  category={blogPosts[0].category}
                  title={blogPosts[0].title}
                  description={blogPosts[0].description}
                  author={blogPosts[0].author}
                  date={blogPosts[0].date}
                />
              </div>
            )}
            {matchesFilter(blogPosts[1]) && (
              <div className="card-stagger" style={{ '--d': getStaggerDelay(1) }}>
                <BlogCard
                  image={blogPosts[1].image}
                  category={blogPosts[1].category}
                  title={blogPosts[1].title}
                  description={blogPosts[1].description}
                  author={blogPosts[1].author}
                  date={blogPosts[1].date}
                />
              </div>
            )}
            {matchesFilter(blogPosts[2]) && (
              <div className="card-stagger" style={{ '--d': getStaggerDelay(2) }}>
                <BlogCard
                  image={blogPosts[2].image}
                  category={blogPosts[2].category}
                  title={blogPosts[2].title}
                  description={blogPosts[2].description}
                  author={blogPosts[2].author}
                  date={blogPosts[2].date}
                />
              </div>
            )}
            {matchesFilter(blogPosts[3]) && (
              <div className="card-stagger" style={{ '--d': getStaggerDelay(3) }}>
                <BlogCard
                  image={blogPosts[3].image}
                  category={blogPosts[3].category}
                  title={blogPosts[3].title}
                  description={blogPosts[3].description}
                  author={blogPosts[3].author}
                  date={blogPosts[3].date}
                />
              </div>
            )}
            {matchesFilter(blogPosts[4]) && (
              <div className="card-stagger" style={{ '--d': getStaggerDelay(4) }}>
                <BlogCard
                  image={blogPosts[4].image}
                  category={blogPosts[4].category}
                  title={blogPosts[4].title}
                  description={blogPosts[4].description}
                  author={blogPosts[4].author}
                  date={blogPosts[4].date}
                />
              </div>
            )}
            {matchesFilter(blogPosts[5]) && (
              <div className="card-stagger" style={{ '--d': getStaggerDelay(5) }}>
                <BlogCard
                  image={blogPosts[5].image}
                  category={blogPosts[5].category}
                  title={blogPosts[5].title}
                  description={blogPosts[5].description}
                  author={blogPosts[5].author}
                  date={blogPosts[5].date}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="luxury-card py-16 text-center text-sm font-light text-zinc-400">
            ไม่พบบทความที่ตรงกับการค้นหา
          </div>
        )}

        {/* Author & Creator Card */}
        <div id="author" className="scroll-glide pt-4" data-glide style={{ '--d': '120ms' }}>
          <div
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
              event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
            }}
            className="luxury-card p-8 sm:p-11 flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 relative z-10">
              <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full shrink-0 ring-2 ring-white/20 overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
                <img
                  src="/profile-oreo.webp"
                  alt="Oreo Profile"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium tracking-[0.2em] uppercase text-amber-200/85">
                  Author &amp; Creator
                </div>
                <h3 className="section-heading text-xl sm:text-2xl text-white">
                  Oreo — Full-Stack Developer
                </h3>
                <p className="text-xs sm:text-sm font-light text-zinc-300/85 max-w-xl leading-[1.8]">
                  หลงใหลในดาราศาสตร์ กาแล็กซี และการสร้างสรรค์เว็บแอปพลิเคชันที่มีความประณีตระดับสากล พื้นที่แห่งนี้คือสมุดบันทึกความรู้และแรงบันดาลใจจากจักรวาลของฉัน
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 relative z-10 shrink-0">
              <a
                href="https://github.com/yamainsh"
                target="_blank"
                rel="noreferrer"
                className="glass-pill rounded-full px-5 py-2.5 text-xs font-medium text-white cursor-pointer"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ArticleSection
