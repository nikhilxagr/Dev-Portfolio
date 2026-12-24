import axios from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const isUnauthorizedError = (error) => {
  const status = error?.response?.status
  return status === 401 || status === 403
}

export const isNetworkOrTimeoutError = (error) => {
  if (!error) return false
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  if (!error.response) return true
  return error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK'
}

export const getErrorMessage = (error, fallbackMessage) => {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'You are offline. Cached portfolio content remains available where saved.'
  }

  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out while waking the server. Please retry in a moment.'
  }

  if (error?.message) {
    return error.message
  }

  return fallbackMessage
}

export const getApiBaseUrl = () => API_BASE_URL
