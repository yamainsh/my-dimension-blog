import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Loader2, Search, Sparkles, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useBlogData } from '@/context/useBlogData'
import { BlogCard } from './BlogCard'

const POSTS_ENDPOINT = '/data/posts.json'
const POSTS_PER_PAGE = 6
const SIMULATED_NETWORK_DELAY_MS = 260

const formatPostDate = (isoDate) => {
  if (!isoDate) return ''
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed)
}

const waitWithSignal = (ms, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true },
    )
  })

function ArticleSection() {
  const {
    articles: storeArticles,
    categories: storeCategories,
    isLoadingArticles,
  } = useBlogData()
  const publishedStorePosts = useMemo(
    () => storeArticles.filter((post) => post.status !== 'draft'),
    [storeArticles],
  )
  const dynamicCategories = useMemo(
    () => ['All', ...storeCategories.map((c) => c.name)],
    [storeCategories],
  )
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [searchSuggestions, setSearchSuggestions] = useState([])
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [posts, setPosts] = useState([])
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)
  const [sliderStyle, setSliderStyle] = useState({ width: 0, left: 0, ready: false })
  const tabRefs = useRef({})
  const sectionRef = useRef(null)
  const desktopSearchRef = useRef(null)
  const mobileSearchRef = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      const inDesktop = desktopSearchRef.current?.contains(event.target)
      const inMobile = mobileSearchRef.current?.contains(event.target)
      if (!inDesktop && !inMobile) {
        setIsSearchOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsSearchOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    const timerId = setTimeout(() => {
      const trimmed = searchQuery.trim()
      setDebouncedKeyword((prev) => {
        if (prev !== trimmed) {
          setPage(1)
        }
        return trimmed
      })
    }, 300)

    return () => clearTimeout(timerId)
  }, [searchQuery])

  useEffect(() => {
    const controller = new AbortController()

    const fetchSuggestions = async () => {
      if (!debouncedKeyword) {
        setSearchSuggestions([])
        return
      }

      try {
        let allPosts = publishedStorePosts
        if (isLoadingArticles || allPosts.length === 0) {
          const response = await axios.get(POSTS_ENDPOINT, {
            params: { keyword: debouncedKeyword },
            signal: controller.signal,
          })
          allPosts = Array.isArray(response.data?.posts) ? response.data.posts : []
        }
        const q = debouncedKeyword.toLowerCase()
        const matched = allPosts
          .filter(
            (post) =>
              post.title.toLowerCase().includes(q) ||
              post.description.toLowerCase().includes(q) ||
              (post.content && post.content.toLowerCase().includes(q)),
          )
          .slice(0, 6)
        setSearchSuggestions(matched)
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') return
        setSearchSuggestions([])
      }
    }

    fetchSuggestions()
    return () => controller.abort()
  }, [debouncedKeyword, publishedStorePosts, isLoadingArticles])

  useEffect(() => {
    const controller = new AbortController()

    const fetchPosts = async () => {
      if (page === 1) {
        setIsLoading(true)
      } else {
        setIsLoadingMore(true)
      }
      setError(null)

      try {
        const params = {
          page,
          limit: POSTS_PER_PAGE,
        }
        if (selectedCategory !== 'All') {
          params.category = selectedCategory
        }
        if (debouncedKeyword) {
          params.keyword = debouncedKeyword
        }

        let allPosts = publishedStorePosts
        if (isLoadingArticles || allPosts.length === 0) {
          const [response] = await Promise.all([
            axios.get(POSTS_ENDPOINT, {
              params,
              signal: controller.signal,
            }),
            waitWithSignal(SIMULATED_NETWORK_DELAY_MS, controller.signal),
          ])
          allPosts = Array.isArray(response.data?.posts) ? response.data.posts : []
        } else {
          await waitWithSignal(SIMULATED_NETWORK_DELAY_MS, controller.signal)
        }
        const normalizedKeyword = debouncedKeyword.toLowerCase()

        const matchedPosts = allPosts.filter((post) => {
          const inCategory =
            selectedCategory === 'All' || post.category === selectedCategory
          const inKeyword =
            !normalizedKeyword ||
            post.title.toLowerCase().includes(normalizedKeyword) ||
            post.description.toLowerCase().includes(normalizedKeyword) ||
            post.category.toLowerCase().includes(normalizedKeyword) ||
            (post.content && post.content.toLowerCase().includes(normalizedKeyword))
          return inCategory && inKeyword
        })

        const totalPosts = matchedPosts.length
        const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE))
        const start = (page - 1) * POSTS_PER_PAGE
        const fetchedPosts = matchedPosts.slice(start, start + POSTS_PER_PAGE)
        const nextPage = page < totalPages ? page + 1 : null

        setPosts((prev) => {
          if (page === 1) return fetchedPosts
          const existingIds = new Set(prev.map((item) => item.id))
          const uniqueNewPosts = fetchedPosts.filter((item) => !existingIds.has(item.id))
          return [...prev, ...uniqueNewPosts]
        })
        setHasMore(Boolean(nextPage) && page < totalPages)
      } catch (err) {
        if (
          axios.isCancel(err) ||
          err.name === 'CanceledError' ||
          err.name === 'AbortError'
        ) {
          return
        }
        setError('ไม่สามารถโหลดบทความได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
          setIsLoadingMore(false)
        }
      }
    }

    fetchPosts()
    return () => controller.abort()
  }, [
    selectedCategory,
    debouncedKeyword,
    page,
    retryCount,
    publishedStorePosts,
    isLoadingArticles,
  ])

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
  }, [selectedCategory, debouncedKeyword, posts.length])

  const handleCategoryChange = (category) => {
    if (category === selectedCategory) return
    setSelectedCategory(category)
    setPage(1)
  }

  const handleViewMore = () => {
    if (isLoading || isLoadingMore || !hasMore) return
    setPage((prev) => prev + 1)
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
          <Link to="/post/3" className="block">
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
                src="/images/articles/img-phantom.webp"
                alt="Phantom Galaxy M74"
                className="photo-zoom featured-img-fade absolute inset-0 w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-5 p-8 sm:p-11 flex flex-col justify-between space-y-6 relative z-10">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="glass-pill rounded-full px-3.5 py-1 text-amber-200 font-medium">
                  Featured
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/30 bg-amber-200/10 px-3 py-1 text-[11px] font-medium text-amber-100">
                  <Sparkles className="w-3 h-3 text-amber-200" />
                  <span>3D Lab</span>
                </span>
                <span className="text-zinc-400">5 min read</span>
              </div>

              <div className="space-y-3.5">
                <h2 className="section-heading text-2xl sm:text-3xl text-white">
                  Event Horizon กับทฤษฎีการบิดเบือนของเวลาใกล้ขอบฟ้าเหตุการณ์
                </h2>
                <p className="text-sm font-light text-zinc-300/85 leading-[1.85]">
                  ทำความเข้าใจปรากฏการณ์ Time Dilation เมื่อแรงโน้มถ่วงมหาศาลรอบหลุมดำมวลยิ่งยวดบิดเบือนกาลอวกาศและทำให้เวลาเดินช้าลง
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
          </Link>
        </div>

        {/* Filter & Search Header (Apple Sliding Pill + shadcn/ui Input & Select) */}
        <div
          className="scroll-glide relative z-20 flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2"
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
              {dynamicCategories.map((category) => {
                const isActive = selectedCategory === category
                return (
                  <button
                    key={category}
                    ref={(el) => {
                      tabRefs.current[category] = el
                    }}
                    type="button"
                    onClick={() => handleCategoryChange(category)}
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

            <div ref={desktopSearchRef} className="relative w-56">
              <Input
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setIsSearchOpen(true)
                }}
                placeholder="ค้นหาบทความ..."
                aria-label="ค้นหาบทความ"
                className="h-9 w-full rounded-full border-0 bg-white/7 backdrop-blur-xl pl-4 pr-13 text-xs text-white placeholder:text-zinc-300/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:bg-white/12 focus-visible:ring-1 focus-visible:ring-white/25 transition"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {isLoading && (
                  <Loader2
                    aria-label="กำลังโหลด"
                    className="w-3.5 h-3.5 animate-spin text-amber-200"
                  />
                )}
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setIsSearchOpen(false)
                    }}
                    aria-label="ล้างคำค้นหา"
                    className="text-zinc-400 hover:text-white transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  !isLoading && (
                    <Search className="pointer-events-none w-3.5 h-3.5 text-zinc-400" />
                  )
                )}
              </div>

              {isSearchOpen && searchQuery.trim() && (
                <div className="absolute right-0 top-full mt-2 w-80 max-h-80 overflow-y-auto rounded-2xl border border-white/12 bg-zinc-950/95 backdrop-blur-2xl p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.9)] z-30">
                  {searchSuggestions.length > 0 ? (
                    <ul className="space-y-0.5">
                      {searchSuggestions.map((item) => (
                        <li key={item.id}>
                          <Link
                            to={`/post/${item.id}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="block rounded-xl px-3 py-2.5 text-xs text-zinc-200 hover:bg-white/10 hover:text-white transition"
                          >
                            <div className="font-medium leading-snug line-clamp-2">
                              {item.title}
                            </div>
                            <div className="mt-0.5 text-[10px] text-amber-200/80">
                              {item.category}
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-3 py-4 text-center text-xs text-zinc-400">
                      ไม่พบบทความที่ตรงกับคำค้นหา
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Search Input + Category Select (shadcn/ui) */}
          <div className="flex flex-col gap-3.5 md:hidden">
            <div ref={mobileSearchRef} className="relative w-full">
              <Input
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setIsSearchOpen(true)
                }}
                placeholder="ค้นหาบทความ..."
                aria-label="ค้นหาบทความ"
                className="h-11 w-full rounded-full border-0 bg-white/7 backdrop-blur-xl pl-4 pr-14 text-sm text-white placeholder:text-zinc-300/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:bg-white/12 focus-visible:ring-1 focus-visible:ring-white/25 transition"
              />
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {isLoading && (
                  <Loader2
                    aria-label="กำลังโหลด"
                    className="w-4 h-4 animate-spin text-amber-200"
                  />
                )}
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setIsSearchOpen(false)
                    }}
                    aria-label="ล้างคำค้นหา"
                    className="text-zinc-400 hover:text-white transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  !isLoading && (
                    <Search className="pointer-events-none w-4 h-4 text-zinc-400" />
                  )
                )}
              </div>

              {isSearchOpen && searchQuery.trim() && (
                <div className="absolute inset-x-0 top-full mt-2 max-h-72 overflow-y-auto rounded-2xl border border-white/12 bg-zinc-950/95 backdrop-blur-2xl p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.9)] z-30">
                  {searchSuggestions.length > 0 ? (
                    <ul className="space-y-0.5">
                      {searchSuggestions.map((item) => (
                        <li key={item.id}>
                          <Link
                            to={`/post/${item.id}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="block rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 hover:bg-white/10 hover:text-white transition"
                          >
                            <div className="font-medium leading-snug line-clamp-2">
                              {item.title}
                            </div>
                            <div className="mt-0.5 text-[11px] text-amber-200/80">
                              {item.category}
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-3 py-4 text-center text-xs text-zinc-400">
                      ไม่พบบทความที่ตรงกับคำค้นหา
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="mobile-category-select"
                className="text-xs font-medium text-zinc-400 pl-1"
              >
                Category
              </label>
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger
                  id="mobile-category-select"
                  className="w-full h-11 rounded-full border-0 bg-white/7 backdrop-blur-xl px-4 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:ring-1 focus-visible:ring-white/25"
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent
                  position="popper"
                  side="bottom"
                  sideOffset={6}
                  align="start"
                  className="bg-zinc-950 border-white/10 text-white rounded-2xl p-1.5"
                >
                  {dynamicCategories.map((category) => (
                    <SelectItem
                      key={category}
                      value={category}
                      className="text-sm text-zinc-200 focus:bg-white/10 focus:text-white rounded-xl px-3 py-2 cursor-pointer"
                    >
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Responsive CSS Grid rendering BlogCards from API via Array.map() */}
        {isLoading && posts.length === 0 ? (
          <div
            role="status"
            aria-label="กำลังโหลดบทความ"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="luxury-card h-96 animate-pulse bg-white/4"
              />
            ))}
          </div>
        ) : error ? (
          <div className="luxury-card py-16 px-6 flex flex-col items-center justify-center gap-4 text-center">
            <p className="text-sm font-light text-zinc-300">{error}</p>
            <button
              type="button"
              onClick={() => setRetryCount((prev) => prev + 1)}
              className="glass-pill rounded-full px-5 py-2 text-xs font-medium text-white cursor-pointer"
            >
              ลองใหม่อีกครั้ง
            </button>
          </div>
        ) : posts.length > 0 ? (
          <div className={`space-y-10 transition-opacity duration-200 ${isLoading ? 'opacity-60' : 'opacity-100'}`}>
            <div
              key={`${selectedCategory}-${debouncedKeyword}`}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {posts.map((post, index) => (
                <div
                  key={post.id}
                  className="card-stagger"
                  style={{ '--d': `${(index % POSTS_PER_PAGE) * 100}ms` }}
                >
                  <BlogCard
                    id={post.id}
                    image={post.image}
                    category={post.category}
                    title={post.title}
                    description={post.description}
                    author={post.author}
                    date={formatPostDate(post.date)}
                  />
                </div>
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={handleViewMore}
                  disabled={isLoadingMore}
                  aria-label={isLoadingMore ? 'กำลังโหลดบทความเพิ่ม' : 'View More'}
                  className="glass-pill inline-flex items-center justify-center min-w-32 h-10 rounded-full px-7 text-xs sm:text-sm font-medium text-white hover:text-amber-100 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  {isLoadingMore ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-200" />
                  ) : (
                    <span>View More</span>
                  )}
                </button>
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
                  src="/images/profile/profile-oreo.webp"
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
