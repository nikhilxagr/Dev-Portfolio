import { api } from '@/services/api'
import {
  CACHE_KEYS,
  dedupeAsync,
  seedBlogSlugCaches,
  writeCache,
} from '@/utils/clientCache'

export const getBlogs = async (params = {}) => {
  const paramKey = JSON.stringify(params || {})
  return dedupeAsync(`blogs:${paramKey}`, async () => {
    const { data } = await api.get('/blogs', { params })
    if (Array.isArray(data?.data) && data.data.length > 0) {
      if (!params?.limit) {
        writeCache(CACHE_KEYS.BLOGS_LIST, data.data)
      }
      seedBlogSlugCaches(data.data)
    }
    return data
  })
}

export const getBlogBySlug = async (slug) => {
  return dedupeAsync(`blog:${slug}`, async () => {
    const { data } = await api.get(`/blogs/${slug}`)
    if (data?.data?.slug) {
      writeCache(CACHE_KEYS.blogBySlug(data.data.slug), data.data)
    }
    return data
  })
}
