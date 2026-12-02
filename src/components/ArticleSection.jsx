import { Search } from 'lucide-react'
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
  return (
    <section
      id="journal"
      className="relative z-10 w-full bg-black text-[#F5F5F7]"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10 py-16 sm:py-20 space-y-14">
        {/* Featured Cinema Story (From Locked Master Mockup) */}
        <article className="luxury-card group cursor-pointer grid grid-cols-1 lg:grid-cols-12 min-h-[400px]">
          <div className="lg:col-span-7 relative z-10 min-h-[260px] overflow-hidden">
            <img
              src="/img-phantom.jpg"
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

        {/* Filter & Search Header (Matches Locked Mockup + shadcn/ui Input & Select) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-2">
          <div className="space-y-1.5">
            <div className="text-xs font-medium tracking-[0.24em] uppercase text-amber-200/80">
              Latest Stories
            </div>
            <h2 className="section-heading text-3xl sm:text-4xl text-white">
              Explore Dimensions
            </h2>
          </div>

          {/* Desktop Category Pills + Search Input */}
          <div className="hidden md:flex items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.06] backdrop-blur-xl">
              {CATEGORIES.map((category, index) => (
                <button
                  key={category}
                  type="button"
                  className={
                    index === 0
                      ? 'px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-black shadow-[0_2px_14px_rgba(255,255,255,0.28)] cursor-pointer whitespace-nowrap'
                      : 'px-4 py-1.5 rounded-full text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer whitespace-nowrap'
                  }
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="relative w-56">
              <Input
                type="text"
                placeholder="ค้นหาบทความ..."
                aria-label="ค้นหาบทความ"
                className="h-9 w-full rounded-full border-0 bg-white/[0.07] backdrop-blur-xl px-4 pr-9 text-xs text-white placeholder:text-zinc-300/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:bg-white/[0.12] focus-visible:ring-1 focus-visible:ring-white/25 transition"
              />
              <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            </div>
          </div>

          {/* Mobile Search Input + Category Select (shadcn/ui) */}
          <div className="flex flex-col gap-3.5 md:hidden">
            <div className="relative w-full">
              <Input
                type="text"
                placeholder="ค้นหาบทความ..."
                aria-label="ค้นหาบทความ"
                className="h-11 w-full rounded-full border-0 bg-white/[0.07] backdrop-blur-xl px-4 pr-10 text-sm text-white placeholder:text-zinc-300/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:bg-white/[0.12] focus-visible:ring-1 focus-visible:ring-white/25 transition"
              />
              <Search className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="mobile-category-select"
                className="text-xs font-medium text-zinc-400 pl-1"
              >
                Category
              </label>
              <Select defaultValue="All">
                <SelectTrigger
                  id="mobile-category-select"
                  className="w-full h-11 rounded-full border-0 bg-white/[0.07] backdrop-blur-xl px-4 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] focus-visible:ring-1 focus-visible:ring-white/25"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <BlogCard
            image={blogPosts[0].image}
            category={blogPosts[0].category}
            title={blogPosts[0].title}
            description={blogPosts[0].description}
            author={blogPosts[0].author}
            date={blogPosts[0].date}
          />
          <BlogCard
            image={blogPosts[1].image}
            category={blogPosts[1].category}
            title={blogPosts[1].title}
            description={blogPosts[1].description}
            author={blogPosts[1].author}
            date={blogPosts[1].date}
          />
          <BlogCard
            image={blogPosts[2].image}
            category={blogPosts[2].category}
            title={blogPosts[2].title}
            description={blogPosts[2].description}
            author={blogPosts[2].author}
            date={blogPosts[2].date}
          />
          <BlogCard
            image={blogPosts[3].image}
            category={blogPosts[3].category}
            title={blogPosts[3].title}
            description={blogPosts[3].description}
            author={blogPosts[3].author}
            date={blogPosts[3].date}
          />
          <BlogCard
            image={blogPosts[4].image}
            category={blogPosts[4].category}
            title={blogPosts[4].title}
            description={blogPosts[4].description}
            author={blogPosts[4].author}
            date={blogPosts[4].date}
          />
          <BlogCard
            image={blogPosts[5].image}
            category={blogPosts[5].category}
            title={blogPosts[5].title}
            description={blogPosts[5].description}
            author={blogPosts[5].author}
            date={blogPosts[5].date}
          />
        </div>
      </div>
    </section>
  )
}

export default ArticleSection
