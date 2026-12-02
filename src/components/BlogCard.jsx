export function BlogCard({ image, category, title, description, author, date }) {
  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <article
      onMouseMove={handleMouseMove}
      className="luxury-card h-full flex flex-col cursor-pointer group"
    >
      {/* Frameless JWST Image with Bottom Alpha Fade */}
      <div className="relative z-10 h-52 overflow-hidden">
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className="photo-zoom card-img-fade block w-full h-full object-cover"
        />
        <span className="glass-pill absolute top-4 left-4 rounded-full px-3 py-1 text-[11px] font-medium text-amber-100">
          {category}
        </span>
      </div>

      {/* Card Content */}
      <div className="p-7 flex-1 flex flex-col justify-between space-y-5 relative z-10">
        <div className="space-y-2.5">
          <h3 className="section-heading text-lg font-semibold text-white leading-snug line-clamp-2">
            {title}
          </h3>
          <p className="text-xs sm:text-[13px] font-light text-zinc-300/85 leading-[1.8] line-clamp-3">
            {description}
          </p>
        </div>

        {/* Author, Date & Read CTA */}
        <div className="flex items-center justify-between text-xs text-zinc-400 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-zinc-200 font-medium">{author}</span>
            <span className="text-zinc-600">·</span>
            <span>{date}</span>
          </div>
          <span className="text-white font-medium group-hover:translate-x-1 transition-transform">
            Read →
          </span>
        </div>
      </div>
    </article>
  )
}

export default BlogCard
