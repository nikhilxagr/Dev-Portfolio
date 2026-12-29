import { api } from '@/services/api'
import {
  ADMIN_STALE_MS,
  CACHE_KEYS,
  clearAdminCaches,
  dedupeAsync,
  readCache,
  writeCache,
} from '@/utils/clientCache'

const ADMIN_TOKEN_KEY = 'portfolio_admin_token'
const ADMIN_USER_KEY = 'portfolio_admin_user'

const canUseStorage = () => typeof window !== 'undefined' && Boolean(window.localStorage)

const safeParse = (value) => {
  if (!value) {
    return null
  }

  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

const getTokenFingerprint = (token) => {
  const input = String(token || '')
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return `${(hash >>> 0).toString(16)}:${input.length}`
}

export const getStoredAdminToken = () => {
  if (!canUseStorage()) {
    return ''
  }

  return localStorage.getItem(ADMIN_TOKEN_KEY) || ''
}

export const getStoredAdminUser = () => {
  if (!canUseStorage()) {
    return null
  }

  return safeParse(localStorage.getItem(ADMIN_USER_KEY))
}

export const isAdminTokenExpiredLocally = (token = getStoredAdminToken()) => {
  if (!token) {
    return true
  }

  const parts = String(token).split('.')
  if (parts.length !== 3) {
    return true
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const payload = JSON.parse(atob(padded))
    if (payload?.exp && Number(payload.exp) * 1000 <= Date.now()) {
      return true
    }
    return false
  } catch {
    return true
  }
}

const recordVerifiedAdminSession = (token, admin) => {
  if (!token || isAdminTokenExpiredLocally(token)) return
  writeCache(CACHE_KEYS.ADMIN_AUTH_VERIFIED, {
    fp: getTokenFingerprint(token),
    admin: admin || getStoredAdminUser() || null,
  })
}

export const hasWarmVerifiedAdminSession = () => {
  const token = getStoredAdminToken()
  if (!token || isAdminTokenExpiredLocally(token)) {
    return false
  }
  const cached = readCache(CACHE_KEYS.ADMIN_AUTH_VERIFIED, {
    staleMs: ADMIN_STALE_MS,
  })
  return Boolean(cached?.data?.fp && cached.data.fp === getTokenFingerprint(token))
}

export const shouldRevalidateAdminSession = () => {
  const token = getStoredAdminToken()
  if (!token || isAdminTokenExpiredLocally(token)) {
    return true
  }
  const cached = readCache(CACHE_KEYS.ADMIN_AUTH_VERIFIED, {
    staleMs: ADMIN_STALE_MS,
  })
  if (!cached?.data?.fp || cached.data.fp !== getTokenFingerprint(token)) {
    return true
  }
  return Boolean(cached.isStale)
}

export const storeAdminSession = ({ token, admin }) => {
  if (!canUseStorage()) {
    return
  }

  localStorage.setItem(ADMIN_TOKEN_KEY, token)
  localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin || {}))
  recordVerifiedAdminSession(token, admin)
}

export const clearAdminSession = () => {
  if (!canUseStorage()) {
    return
  }

  localStorage.removeItem(ADMIN_TOKEN_KEY)
  localStorage.removeItem(ADMIN_USER_KEY)
  clearAdminCaches()
}

export const getAdminAuthHeaders = () => {
  const token = getStoredAdminToken()

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {}
}

export const loginAdmin = async (payload) => {
  const { data } = await api.post('/auth/login', payload)
  const token = data?.data?.token

  if (token) {
    storeAdminSession({
      token,
      admin: data?.data?.admin,
    })
  }

  return data
}

export const verifyAdminSession = async () => {
  const token = getStoredAdminToken()
  return dedupeAsync(`admin:auth:verify:${getTokenFingerprint(token)}`, async () => {
    const headers = getAdminAuthHeaders()
    const { data } = await api.get('/auth/verify', { headers })
    if (token) {
      recordVerifiedAdminSession(token, data?.data)
    }
    return data
  })
}

export const logoutAdmin = () => {
  clearAdminSession()
}
