import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'sonner'
import { AlertDialog } from 'radix-ui'
import {
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  Copy,
  Loader2,
  SmilePlus,
  Sparkles,
  X,
} from 'lucide-react'
import { Footer, NavBar } from '@/components/WebSection'
import { BlogCard } from '@/components/BlogCard'
import { useBlogData } from '@/context/useBlogData'
import { getLabPresetById, resolveMediaUrl } from '@/lib/inlineMedia'
import { NotFoundPage } from './NotFoundPage'

const InteractiveSpaceLab = lazy(() => import('@/components/three/InteractiveSpaceLab'))
const EventHorizonEscapeLab = lazy(
  () => import('@/components/three/EventHorizonEscapeLab'),
)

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

const IMAGE_BLOCK_RE = /^!\[(.*?)\]\((.*?)\)$/
const LAB_BLOCK_RE = /^::lab\[(.*?)\]$/

const parseArticleSections = (content) => {
  if (!content) return []
  const blocks = content
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean)

  const sections = []
  let current = null

  const pushItem = (block) => {
    const imgMatch = block.match(IMAGE_BLOCK_RE)
    const labMatch = block.match(LAB_BLOCK_RE)
    const item = imgMatch
      ? { type: 'image', alt: imgMatch[1], src: imgMatch[2] }
      : labMatch
        ? { type: 'lab', name: labMatch[1] }
        : { type: 'paragraph', text: block }

    if (!current) {
      current = {
        id: `section-${sections.length + 1}`,
        heading: null,
        items: [item],
      }
      sections.push(current)
    } else {
      current.items.push(item)
    }
  }

  blocks.forEach((block) => {
    if (block.startsWith('## ')) {
      current = {
        id: `section-${sections.length + 1}`,
        heading: block.replace(/^##\s+/, ''),
        items: [],
      }
      sections.push(current)
    } else {
      pushItem(block)
    }
  })

  return sections
}

const LAB_CATEGORY_BY_TOKEN = {
  spacetime: 'Space & Time',
  optics: 'Engineering',
  galaxy: 'Design',
}

const renderSectionItems = (items) =>
  items.map((item, idx) => {
    if (item.type === 'lab') {
      const preset = getLabPresetById(item.name)
      const engine = preset?.engine || item.name

      if (engine === 'event-horizon') {
        return (
          <Suspense
            key={idx}
            fallback={
              <div className="luxury-card h-64 flex items-center justify-center text-xs text-zinc-400">
                Loading 3D Escape Lab...
              </div>
            }
          >
            <EventHorizonEscapeLab />
          </Suspense>
        )
      }

      if (LAB_CATEGORY_BY_TOKEN[engine]) {
        return (
          <Suspense
            key={idx}
            fallback={
              <div className="luxury-card h-64 flex items-center justify-center text-xs text-zinc-400">
                Loading Interactive 3D Lab...
              </div>
            }
          >
            <InteractiveSpaceLab category={LAB_CATEGORY_BY_TOKEN[engine]} />
          </Suspense>
        )
      }
    }

    if (item.type === 'image') {
      const resolvedSrc = resolveMediaUrl(item.src)
      return (
        <figure
          key={idx}
          className="my-5 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/75 max-w-xl shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
        >
          <div className="relative h-44 sm:h-52 w-full overflow-hidden">
            <img
              src={resolvedSrc}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-zinc-950/85 to-transparent" />
          </div>
          {item.alt && (
            <figcaption className="px-4 py-2.5 text-[11px] sm:text-xs font-light text-zinc-400 border-t border-white/8 flex items-center gap-2 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-200/75 shrink-0" />
              <span>{item.alt}</span>
            </figcaption>
          )}
        </figure>
      )
    }

    return (
      <p
        key={idx}
        className="text-sm sm:text-[15.5px] font-light text-zinc-300/90 leading-[1.95]"
      >
        {item.text}
      </p>
    )
  })

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M6.9 8.5H3.8V19h3.1V8.5zM5.3 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.2 13c0-3.1-1.7-4.7-4.1-4.7-1.9 0-2.8 1-3.3 1.8V8.5H9.8V19h3.1v-5.5c0-1.5.7-2.4 2-2.4 1.2 0 1.8.8 1.8 2.4V19h3.1v-6z" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export function ViewPostPage() {
  const navigate = useNavigate()
  const { postId } = useParams()
  const { articles: storeArticles, isLoadingArticles } = useBlogData()
  const [post, setPost] = useState(null)
  const [relatedPosts, setRelatedPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [copied, setCopied] = useState(false)
  const [authDialogOpen, setAuthDialogOpen] = useState(false)
  const [readProgress, setReadProgress] = useState(0)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [postId])

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      if (scrollable <= 0) {
        setReadProgress(0)
        return
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [postId])

  useEffect(() => {
    const controller = new AbortController()

    const fetchPost = async () => {
      setIsLoading(true)
      setNotFound(false)

      const numericId = Number(postId)
      if (!isLoadingArticles && storeArticles.length > 0) {
        const matched = storeArticles.find((item) => Number(item.id) === numericId)
        if (!matched) {
          setPost(null)
          setRelatedPosts([])
          setNotFound(true)
        } else {
          setPost(matched)
          const publishedOthers = storeArticles.filter(
            (item) => Number(item.id) !== matched.id && item.status !== 'draft',
          )
          const sameCategory = publishedOthers.filter(
            (item) => item.category === matched.category,
          )
          const others = publishedOthers.filter(
            (item) => item.category !== matched.category,
          )
          setRelatedPosts([...sameCategory, ...others].slice(0, 3))
        }
        setIsLoading(false)
        return
      }

      try {
        const response = await axios.get('/data/posts.json', {
          signal: controller.signal,
        })
        const allPosts = Array.isArray(response.data?.posts)
          ? response.data.posts
          : []
        const matched = allPosts.find((item) => item.id === numericId)

        if (!matched) {
          setPost(null)
          setRelatedPosts([])
          setNotFound(true)
        } else {
          setPost(matched)
          const sameCategory = allPosts.filter(
            (item) => item.id !== matched.id && item.category === matched.category,
          )
          const others = allPosts.filter(
            (item) => item.id !== matched.id && item.category !== matched.category,
          )
          setRelatedPosts([...sameCategory, ...others].slice(0, 3))
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') return
        setPost(null)
        setRelatedPosts([])
        setNotFound(true)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchPost()
    return () => controller.abort()
  }, [postId, storeArticles, isLoadingArticles])

  const sections = useMemo(() => parseArticleSections(post?.content), [post?.content])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast.custom(
        (id) => (
          <div className="font-sans w-96 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/12 bg-zinc-950/92 backdrop-blur-2xl px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.9)] flex items-center gap-3.5">
            <div className="w-8 h-8 rounded-full shrink-0 bg-amber-200/15 border border-amber-200/35 flex items-center justify-center text-amber-200 shadow-[0_0_16px_rgba(253,230,138,0.22)]">
              <Check className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="section-heading text-[13px] font-semibold text-white tracking-tight">
                Copied!
              </div>
              <p className="text-xs font-light text-zinc-400 tracking-normal leading-snug mt-0.5">
                This article has been copied to your clipboard.
              </p>
            </div>
            <button
              type="button"
              onClick={() => toast.dismiss(id)}
              aria-label="Close notification"
              className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
        { duration: 3000 },
      )
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
      toast.error('Copy failed', {
        description: 'Unable to copy link to clipboard.',
      })
    }
  }

  const handleCommentSubmit = (event) => {
    event.preventDefault()
    setAuthDialogOpen(true)
  }

  if (!isLoading && notFound) {
    return <NotFoundPage />
  }

  const shareUrl = typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : ''

  return (
    <div className="min-h-screen flex flex-col bg-black text-[#F5F5F7]">
      {/* Reading Progress Hairline */}
      <div className="fixed top-0 inset-x-0 h-0.5 z-50 bg-white/5 pointer-events-none">
        <div
          className="h-full bg-linear-to-r from-amber-300 via-amber-200 to-white transition-[width] duration-75"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <NavBar />

      {isLoading ? (
        <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-32 pb-20">
          <div
            role="status"
            aria-label="กำลังโหลดบทความ"
            className="luxury-card py-28 flex items-center justify-center"
          >
            <Loader2 className="w-6 h-6 animate-spin text-amber-200" />
          </div>
        </main>
      ) : (
        post && (
          <main className="flex-1 w-full">
            {/* Full-Bleed Cinematic Editorial Hero */}
            <header className="relative w-full min-h-117.5 sm:min-h-140 flex flex-col justify-end overflow-hidden border-b border-white/8">
              <img
                src={post.image}
                alt={post.title}
                className="absolute inset-0 w-full h-full object-cover scale-[1.02]"
              />
              {/* Layered Pure Obsidian Atmospheric Vignette */}
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black via-black/70 to-black/35" />
              <div className="pointer-events-none absolute inset-0 bg-radial from-transparent via-black/25 to-black/80" />

              <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-28 pb-12 sm:pb-16 space-y-6">
                {/* Back Navigation */}
                <div>
                  <Link
                    to="/"
                    className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-zinc-200 hover:text-white transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Journal</span>
                  </Link>
                </div>

                {/* Editorial Meta + Headline */}
                <div className="max-w-3xl space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="glass-pill rounded-full px-3.5 py-1 text-amber-200 font-medium">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/12 px-3 py-1 text-[11px] font-medium text-amber-100">
                      <Sparkles className="w-3 h-3 text-amber-200" />
                      <span>3D Lab</span>
                    </span>
                    <span className="text-zinc-300">{formatPostDate(post.date)}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="inline-flex items-center gap-1.5 text-zinc-300">
                      <Clock className="w-3.5 h-3.5 text-amber-200/80" />
                      <span>4 min read</span>
                    </span>
                  </div>

                  <h1 className="section-heading text-3xl sm:text-5xl text-white leading-[1.15] drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
                    {post.title}
                  </h1>

                  <p className="text-sm sm:text-base font-light text-zinc-200/90 leading-[1.85] max-w-2xl">
                    {post.description}
                  </p>
                </div>
              </div>
            </header>

            {/* Interactive 2-Column Reading Stage */}
            <div className="max-w-6xl mx-auto px-6 sm:px-10 py-14 sm:py-16 space-y-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                {/* Main Story + Embedded 3D Lab */}
                <article className="lg:col-span-8 space-y-10">
                  {/* First Section */}
                  {sections[0] && (
                    <section id={sections[0].id} className="space-y-4 scroll-mt-28">
                      {sections[0].heading && (
                        <h2 className="section-heading text-xl sm:text-2xl text-white flex items-center gap-3">
                          <span className="w-1.5 h-6 rounded-full bg-amber-200/80 shrink-0" />
                          <span>{sections[0].heading}</span>
                        </h2>
                      )}
                      {renderSectionItems(sections[0].items)}
                    </section>
                  )}

                  {/* Interactive 3D Three.js Space Lab Embedded Mid-Article */}
                  <Suspense
                    fallback={
                      <div className="luxury-card h-96 flex flex-col items-center justify-center gap-3 text-zinc-400">
                        <Loader2 className="w-6 h-6 animate-spin text-amber-200" />
                        <span className="text-xs tracking-wide">Loading 3D Interactive Lab...</span>
                      </div>
                    }
                  >
                    <InteractiveSpaceLab key={post.id} category={post.category} />
                  </Suspense>

                  {/* Remaining Sections */}
                  {sections.slice(1).map((sec) => (
                    <section key={sec.id} id={sec.id} className="space-y-4 scroll-mt-28">
                      {sec.heading && (
                        <h2 className="section-heading text-xl sm:text-2xl text-white flex items-center gap-3">
                          <span className="w-1.5 h-6 rounded-full bg-amber-200/80 shrink-0" />
                          <span>{sec.heading}</span>
                        </h2>
                      )}
                      {renderSectionItems(sec.items)}
                    </section>
                  ))}

                  {/* Engagement Strip: Like + Copy Link + Social Share */}
                  <div className="luxury-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setAuthDialogOpen(true)}
                      className="glass-pill inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-medium text-white hover:text-amber-200 transition cursor-pointer"
                    >
                      <SmilePlus className="w-4 h-4 text-amber-200" />
                      <span>{post.likes}</span>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-zinc-200 hover:text-white transition cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-amber-200" />
                            <span className="text-amber-200">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-2">
                        <a
                          href={`https://www.facebook.com/share.php?u=${shareUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Share on Facebook"
                          className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-amber-100 transition"
                        >
                          <FacebookIcon />
                        </a>
                        <a
                          href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Share on LinkedIn"
                          className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-amber-100 transition"
                        >
                          <LinkedInIcon />
                        </a>
                        <a
                          href={`https://www.twitter.com/share?&url=${shareUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Share on X"
                          className="glass-pill w-9 h-9 rounded-full flex items-center justify-center text-zinc-300 hover:text-amber-100 transition"
                        >
                          <XIcon />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Comment Section */}
                  <section id="comments" className="space-y-4 pt-2 scroll-mt-28">
                    <h2 className="section-heading text-lg sm:text-xl text-white">
                      Comment
                    </h2>

                    <form onSubmit={handleCommentSubmit} className="space-y-3.5">
                      <textarea
                        rows={4}
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="What are your thoughts?"
                        aria-label="Write a comment"
                        className="w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-3.5 text-sm text-white placeholder:text-zinc-400 focus:outline-none focus:border-amber-200/40 focus:ring-1 focus:ring-amber-200/25 transition resize-none"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="btn-ivory rounded-full px-6 py-2 text-xs sm:text-sm font-semibold cursor-pointer"
                        >
                          Send
                        </button>
                      </div>
                    </form>
                  </section>
                </article>

                {/* Right Sticky Sidebar: Interactive Outline + Author Card */}
                <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
                  {/* Chapter Outline */}
                  <div className="luxury-card p-6 space-y-4">
                    <div className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] uppercase text-amber-200/85">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>In This Dimension</span>
                    </div>

                    <nav className="flex flex-col gap-2 text-xs text-zinc-300">
                      {sections.map(
                        (sec) =>
                          sec.heading && (
                            <a
                              key={sec.id}
                              href={`#${sec.id}`}
                              className="py-1.5 px-3 rounded-xl hover:bg-white/6 hover:text-white transition truncate"
                            >
                              {sec.heading}
                            </a>
                          ),
                      )}
                      <a
                        href="#interactive-lab"
                        className="py-1.5 px-3 rounded-xl bg-amber-200/10 text-amber-200 hover:bg-amber-200/16 transition inline-flex items-center gap-2 font-medium"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Interactive 3D Lab</span>
                      </a>
                      <a
                        href="#comments"
                        className="py-1.5 px-3 rounded-xl hover:bg-white/6 hover:text-white transition"
                      >
                        Comments &amp; Discussion
                      </a>
                    </nav>
                  </div>

                  {/* Author Card */}
                  <div className="luxury-card p-7 space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full shrink-0 ring-2 ring-white/20 overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                        <img
                          src="/images/profile/profile-oreo.webp"
                          alt={post.author}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <div>
                        <div className="text-[11px] font-medium tracking-[0.2em] uppercase text-amber-200/85">
                          Author
                        </div>
                        <h3 className="section-heading text-lg text-white">
                          {post.author}
                        </h3>
                      </div>
                    </div>

                    <div className="h-px bg-white/10" />

                    <p className="text-xs sm:text-sm font-light text-zinc-300/85 leading-[1.8]">
                      หลงใหลในดาราศาสตร์ กาแล็กซี และการสร้างสรรค์เว็บแอปพลิเคชันที่มีความประณีตระดับสากล พื้นที่แห่งนี้คือสมุดบันทึกความรู้และแรงบันดาลใจจากจักรวาลของฉัน
                    </p>

                    <a
                      href="https://github.com/yamainsh"
                      target="_blank"
                      rel="noreferrer"
                      className="glass-pill inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-medium text-white hover:text-amber-100 transition"
                    >
                      GitHub
                    </a>
                  </div>
                </aside>
              </div>

              {/* Continue Exploring Related Articles */}
              {relatedPosts.length > 0 && (
                <section className="space-y-6 border-t border-white/10 pt-12">
                  <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium tracking-[0.24em] uppercase text-amber-200/80">
                        Continue Exploring
                      </div>
                      <h2 className="section-heading text-2xl sm:text-3xl text-white">
                        Next Dimensions
                      </h2>
                    </div>
                    <Link
                      to="/#journal"
                      className="text-xs font-medium text-zinc-400 hover:text-white transition"
                    >
                      View all →
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {relatedPosts.map((item) => (
                      <BlogCard
                        key={item.id}
                        id={item.id}
                        image={item.image}
                        category={item.category}
                        title={item.title}
                        description={item.description}
                        author={item.author}
                        date={formatPostDate(item.date)}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          </main>
        )
      )}

      <Footer />

      {/* Login Required Alert Dialog (Pure Obsidian Glassmorphism) */}
      <AlertDialog.Root open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md" />
          <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/12 bg-zinc-950/95 backdrop-blur-2xl p-8 sm:p-10 text-center shadow-[0_24px_80px_rgba(0,0,0,0.9)] focus:outline-none">
            <AlertDialog.Cancel asChild>
              <button
                type="button"
                aria-label="Close dialog"
                className="absolute right-5 top-5 w-8 h-8 rounded-full glass-pill flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </AlertDialog.Cancel>

            <div className="space-y-6 pt-2">
              <div className="space-y-2">
                <AlertDialog.Title className="section-heading text-2xl sm:text-3xl text-white">
                  Create an account to continue
                </AlertDialog.Title>
                <AlertDialog.Description className="text-xs sm:text-sm font-light text-zinc-400 leading-relaxed">
                  กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อนกดถูกใจหรือแสดงความคิดเห็นในบทความนี้
                </AlertDialog.Description>
              </div>

              <div className="flex flex-col items-center gap-4">
                <AlertDialog.Action asChild>
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className="btn-ivory rounded-full px-8 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Create account
                  </button>
                </AlertDialog.Action>

                <p className="text-xs text-zinc-400">
                  Already have an account?{' '}
                  <AlertDialog.Cancel asChild>
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="text-amber-200 hover:text-amber-100 underline underline-offset-4 font-medium cursor-pointer"
                    >
                      Log in
                    </button>
                  </AlertDialog.Cancel>
                </p>
              </div>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  )
}

export default ViewPostPage
