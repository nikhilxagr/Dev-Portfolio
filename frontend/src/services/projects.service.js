import { api } from '@/services/api'
import {
  CACHE_KEYS,
  dedupeAsync,
  seedProjectSlugCaches,
  writeCache,
} from '@/utils/clientCache'

export const getProjects = async (params = {}) => {
  const paramKey = JSON.stringify(params || {})
  return dedupeAsync(`projects:${paramKey}`, async () => {
    const { data } = await api.get('/projects', { params })
    if (Array.isArray(data?.data) && data.data.length > 0) {
      if (params?.featured) {
        writeCache(CACHE_KEYS.FEATURED_PROJECTS, data.data)
      } else {
        writeCache(CACHE_KEYS.PROJECTS_LIST, data.data)
      }
      seedProjectSlugCaches(data.data)
    }
    return data
  })
}

export const getProjectBySlug = async (slug) => {
  return dedupeAsync(`project:${slug}`, async () => {
    const { data } = await api.get(`/projects/${slug}`)
    if (data?.data?.slug) {
      writeCache(CACHE_KEYS.projectBySlug(data.data.slug), data.data)
    }
    return data
  })
}
