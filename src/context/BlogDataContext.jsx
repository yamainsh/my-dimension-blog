import { useEffect, useState } from 'react'
import axios from 'axios'
import { BlogDataContext } from './useBlogData'

const ARTICLES_STORAGE_KEY = 'my_dimension_admin_articles'
const CATEGORIES_STORAGE_KEY = 'my_dimension_admin_categories'

const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Space & Time' },
  { id: 2, name: 'Engineering' },
  { id: 3, name: 'Design' },
]

const loadStored = (key) => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

const persist = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors
  }
}

const normalizeArticle = (post) => ({
  id: post.id,
  title: post.title || '',
  category: post.category || 'Space & Time',
  description: post.description || '',
  content: post.content || '',
  image: post.image || '',
  author: post.author || 'Oreo',
  date: post.date || new Date().toISOString(),
  likes: typeof post.likes === 'number' ? post.likes : 0,
  status: post.status === 'draft' ? 'draft' : 'published',
})

export function BlogDataProvider({ children }) {
  const [articles, setArticles] = useState(() => loadStored(ARTICLES_STORAGE_KEY) || [])
  const [isLoadingArticles, setIsLoadingArticles] = useState(
    () => loadStored(ARTICLES_STORAGE_KEY) === null,
  )
  const [categories, setCategories] = useState(
    () => loadStored(CATEGORIES_STORAGE_KEY) || DEFAULT_CATEGORIES,
  )

  useEffect(() => {
    const stored = loadStored(ARTICLES_STORAGE_KEY)
    if (stored !== null) return

    let active = true
    axios
      .get('/data/posts.json')
      .then((res) => {
        if (!active) return
        const list = Array.isArray(res.data?.posts) ? res.data.posts : []
        const normalized = list.map(normalizeArticle)
        setArticles(normalized)
        persist(ARTICLES_STORAGE_KEY, normalized)
      })
      .catch(() => {
        if (!active) return
        setArticles([])
      })
      .finally(() => {
        if (active) setIsLoadingArticles(false)
      })

    return () => {
      active = false
    }
  }, [])

  const createArticle = ({
    title,
    category,
    description,
    content,
    image,
    author,
    status = 'draft',
  }) => {
    const nextId =
      articles.length > 0 ? Math.max(...articles.map((a) => Number(a.id) || 0)) + 1 : 1
    const newArticle = normalizeArticle({
      id: nextId,
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      content: content.trim(),
      image: image || '',
      author: author?.trim() || 'Oreo',
      date: new Date().toISOString(),
      likes: 0,
      status,
    })

    const nextArticles = [newArticle, ...articles]
    setArticles(nextArticles)
    persist(ARTICLES_STORAGE_KEY, nextArticles)
    return { ok: true, article: newArticle }
  }

  const updateArticle = (
    articleId,
    { title, category, description, content, image, author, status },
  ) => {
    const numericId = Number(articleId)
    const exists = articles.some((a) => Number(a.id) === numericId)
    if (!exists) {
      return { ok: false, message: 'ไม่พบบทความที่ต้องการแก้ไข' }
    }

    let updatedArticle = null
    const nextArticles = articles.map((a) => {
      if (Number(a.id) !== numericId) return a
      updatedArticle = normalizeArticle({
        ...a,
        title: title.trim(),
        category: category.trim(),
        description: description.trim(),
        content: content.trim(),
        image: image ?? a.image,
        author: author?.trim() || a.author,
        status: status || a.status,
      })
      return updatedArticle
    })

    setArticles(nextArticles)
    persist(ARTICLES_STORAGE_KEY, nextArticles)
    return { ok: true, article: updatedArticle }
  }

  const deleteArticle = (articleId) => {
    const numericId = Number(articleId)
    const nextArticles = articles.filter((a) => Number(a.id) !== numericId)
    setArticles(nextArticles)
    persist(ARTICLES_STORAGE_KEY, nextArticles)
    return { ok: true }
  }

  const createCategory = (name) => {
    const trimmed = name.trim()
    if (!trimmed) {
      return { ok: false, message: 'กรุณากรอกชื่อหมวดหมู่' }
    }
    const exists = categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase(),
    )
    if (exists) {
      return { ok: false, message: 'หมวดหมู่นี้มีอยู่ในระบบแล้ว' }
    }

    const nextId =
      categories.length > 0
        ? Math.max(...categories.map((c) => Number(c.id) || 0)) + 1
        : 1
    const newCategory = { id: nextId, name: trimmed }
    const nextCategories = [...categories, newCategory]
    setCategories(nextCategories)
    persist(CATEGORIES_STORAGE_KEY, nextCategories)
    return { ok: true, category: newCategory }
  }

  const updateCategory = (categoryId, name) => {
    const numericId = Number(categoryId)
    const trimmed = name.trim()
    if (!trimmed) {
      return { ok: false, message: 'กรุณากรอกชื่อหมวดหมู่' }
    }

    const existing = categories.find((c) => Number(c.id) === numericId)
    if (!existing) {
      return { ok: false, message: 'ไม่พบหมวดหมู่ที่ต้องการแก้ไข' }
    }

    const duplicate = categories.some(
      (c) =>
        Number(c.id) !== numericId &&
        c.name.toLowerCase() === trimmed.toLowerCase(),
    )
    if (duplicate) {
      return { ok: false, message: 'หมวดหมู่นี้มีอยู่ในระบบแล้ว' }
    }

    const oldName = existing.name
    const nextCategories = categories.map((c) =>
      Number(c.id) === numericId ? { ...c, name: trimmed } : c,
    )
    setCategories(nextCategories)
    persist(CATEGORIES_STORAGE_KEY, nextCategories)

    if (oldName !== trimmed) {
      const nextArticles = articles.map((a) =>
        a.category === oldName ? { ...a, category: trimmed } : a,
      )
      setArticles(nextArticles)
      persist(ARTICLES_STORAGE_KEY, nextArticles)
    }

    return { ok: true, category: { id: numericId, name: trimmed } }
  }

  const deleteCategory = (categoryId) => {
    const numericId = Number(categoryId)
    const nextCategories = categories.filter((c) => Number(c.id) !== numericId)
    setCategories(nextCategories)
    persist(CATEGORIES_STORAGE_KEY, nextCategories)
    return { ok: true }
  }

  return (
    <BlogDataContext.Provider
      value={{
        articles,
        isLoadingArticles,
        categories,
        createArticle,
        updateArticle,
        deleteArticle,
        createCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </BlogDataContext.Provider>
  )
}
