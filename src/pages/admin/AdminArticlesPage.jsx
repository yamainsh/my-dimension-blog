import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, FileText, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useBlogData } from '@/context/useBlogData'
import { showObsidianToast } from '@/lib/obsidianToast'

export function AdminArticlesPage() {
  const navigate = useNavigate()
  const { articles, categories, isLoadingArticles, deleteArticle } = useBlogData()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [articleToDelete, setArticleToDelete] = useState(null)

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return articles.filter((article) => {
      if (statusFilter !== 'all' && article.status !== statusFilter) return false
      if (categoryFilter !== 'all' && article.category !== categoryFilter) return false
      if (!q) return true
      return (
        article.title.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.description.toLowerCase().includes(q)
      )
    })
  }, [articles, searchQuery, statusFilter, categoryFilter])

  const handleConfirmDelete = () => {
    if (!articleToDelete) return
    deleteArticle(articleToDelete.id)
    showObsidianToast({
      title: 'Deleted article',
      description: `ลบบทความ "${articleToDelete.title}" เรียบร้อยแล้ว`,
    })
    setArticleToDelete(null)
  }

  return (
    <AdminLayout
      title="Article management"
      subtitle={`ทั้งหมด ${articles.length} บทความ · เผยแพร่แล้ว ${articles.filter((a) => a.status === 'published').length} · แบบร่าง ${articles.filter((a) => a.status === 'draft').length}`}
      headerActions={
        <Link
          to="/admin/articles/create"
          className="btn-ivory rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create article</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Search & Filters Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full h-11 rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl pl-10 pr-9 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-200/45 focus:ring-1 focus:ring-amber-200/25 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="w-full md:w-44">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-11! w-full rounded-xl border-white/10 bg-white/5 text-sm text-zinc-200 hover:bg-white/8 focus:border-amber-200/45">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={6}
                align="start"
                className="rounded-xl border-white/12 bg-zinc-950/96 text-zinc-200 backdrop-blur-2xl"
              >
                <SelectItem value="all">All status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category Filter */}
          <div className="w-full md:w-48">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-11! w-full rounded-xl border-white/10 bg-white/5 text-sm text-zinc-200 hover:bg-white/8 focus:border-amber-200/45">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={6}
                align="start"
                className="rounded-xl border-white/12 bg-zinc-950/96 text-zinc-200 backdrop-blur-2xl"
              >
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.name}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Articles Table */}
        <div className="luxury-card overflow-hidden">
          <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_150px_130px_136px] gap-4 px-6 py-3.5 border-b border-white/10 text-[11px] font-medium tracking-[0.16em] uppercase text-zinc-500">
            <div>Article title</div>
            <div>Category</div>
            <div>Status</div>
            <div className="text-right">Actions</div>
          </div>

          {isLoadingArticles ? (
            <div className="px-6 py-12 text-center text-sm text-zinc-500">
              Loading articles...
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="px-6 py-14 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-zinc-500">
                <FileText className="w-5 h-5" />
              </div>
              <p className="text-sm text-zinc-400">ไม่พบบทความที่ตรงกับเงื่อนไขการค้นหา</p>
              {(searchQuery || statusFilter !== 'all' || categoryFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setStatusFilter('all')
                    setCategoryFilter('all')
                  }}
                  className="text-xs font-medium text-amber-200 hover:text-amber-100 cursor-pointer"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-white/8">
              {filteredArticles.map((article) => {
                const isPublished = article.status === 'published'
                return (
                  <div
                    key={article.id}
                    className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_150px_130px_136px] gap-3 md:gap-4 items-center px-5 sm:px-6 py-4 hover:bg-white/3 transition"
                  >
                    {/* Title + Thumbnail */}
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-9 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-zinc-900 flex items-center justify-center">
                        {article.image ? (
                          <img
                            src={article.image}
                            alt=""
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <FileText className="w-4 h-4 text-zinc-600" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white truncate">
                          {article.title}
                        </div>
                        <div className="text-xs text-zinc-500 truncate mt-0.5">
                          by {article.author}
                        </div>
                      </div>
                    </div>

                    {/* Category */}
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300 truncate">
                        {article.category}
                      </span>
                    </div>

                    {/* Status */}
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
                          isPublished
                            ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                            : 'bg-zinc-800/80 border-white/10 text-zinc-400'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isPublished
                              ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                              : 'bg-zinc-500'
                          }`}
                        />
                        <span>{isPublished ? 'Published' : 'Draft'}</span>
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center md:justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/post/${article.id}`)}
                        aria-label={`View ${article.title}`}
                        title="ดูหน้าบทความจริง"
                        className="w-9 h-9 rounded-xl border border-white/8 hover:border-white/25 hover:bg-white/8 flex items-center justify-center text-zinc-400 hover:text-white transition cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/articles/edit/${article.id}`)}
                        aria-label={`Edit ${article.title}`}
                        className="w-9 h-9 rounded-xl border border-white/8 hover:border-amber-200/35 hover:bg-amber-200/10 flex items-center justify-center text-zinc-400 hover:text-amber-200 transition cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setArticleToDelete(article)}
                        aria-label={`Delete ${article.title}`}
                        className="w-9 h-9 rounded-xl border border-white/8 hover:border-rose-400/35 hover:bg-rose-500/10 flex items-center justify-center text-zinc-400 hover:text-rose-300 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Article Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(articleToDelete)}
        onOpenChange={(open) => {
          if (!open) setArticleToDelete(null)
        }}
        title="Delete article"
        description={
          articleToDelete
            ? `Do you want to delete "${articleToDelete.title}"? การลบนี้ไม่สามารถย้อนกลับได้`
            : ''
        }
        cancelLabel="Cancel"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
      />
    </AdminLayout>
  )
}
