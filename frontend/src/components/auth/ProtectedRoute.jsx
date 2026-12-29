import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import LoadingState from '@/components/ui/LoadingState'
import { getErrorMessage, isUnauthorizedError } from '@/services/api'
import {
  clearAdminSession,
  getStoredAdminToken,
  hasWarmVerifiedAdminSession,
  isAdminTokenExpiredLocally,
  shouldRevalidateAdminSession,
  verifyAdminSession,
} from '@/services/auth.service'

const ProtectedRoute = ({ children }) => {
  const location = useLocation()
  const [authState, setAuthState] = useState(() => {
    const token = getStoredAdminToken()
    if (!token || isAdminTokenExpiredLocally(token)) {
      return 'unauthenticated'
    }
    return hasWarmVerifiedAdminSession() ? 'authenticated' : 'checking'
  })
  const [reason, setReason] = useState('')

  useEffect(() => {
    let isMounted = true

    const validateAdminSession = async () => {
      const token = getStoredAdminToken()
      if (!token || isAdminTokenExpiredLocally(token)) {
        clearAdminSession()
        if (isMounted) {
          setAuthState('unauthenticated')
        }
        return
      }

      const wasWarm = hasWarmVerifiedAdminSession()
      if (wasWarm) {
        if (isMounted) {
          setAuthState('authenticated')
        }
        if (!shouldRevalidateAdminSession()) {
          return
        }
      }

      try {
        await verifyAdminSession()
        if (isMounted) {
          setAuthState('authenticated')
        }
      } catch (error) {
        // Keep warm cached admin console usable on transient network/timeout errors; revoke immediately on 401/403
        if (isUnauthorizedError(error) || !wasWarm) {
          clearAdminSession()
          if (isMounted) {
            setReason(
              getErrorMessage(error, 'Admin session expired. Please sign in again.'),
            )
            setAuthState('unauthenticated')
          }
        }
      }
    }

    validateAdminSession().catch(() => undefined)

    const handleOnline = () => {
      validateAdminSession().catch(() => undefined)
    }
    window.addEventListener('online', handleOnline)

    return () => {
      isMounted = false
      window.removeEventListener('online', handleOnline)
    }
  }, [location.pathname])

  if (authState === 'checking') {
    return (
      <section className="section-wrap pt-12 sm:pt-20">
        <LoadingState message="Verifying admin session..." cards={3} />
      </section>
    )
  }

  if (authState !== 'authenticated') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          reason,
        }}
      />
    )
  }

  return children
}

export default ProtectedRoute
