import { createContext, useContext } from 'react'

export const BlogDataContext = createContext(null)

export function useBlogData() {
  const ctx = useContext(BlogDataContext)
  if (!ctx) {
    throw new Error('useBlogData must be used inside BlogDataProvider')
  }
  return ctx
}
