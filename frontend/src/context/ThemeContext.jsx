/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'

const ThemeContext = createContext({
  theme: 'dark',
  isDark: true,
  toggleTheme: () => {},
})

const THEME_KEY = 'portfolio_theme'
const FLIGHT_DURATION_MS = 1250
const FLIGHT_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)'

const SKY_MOTES = [
  { x: 8, y: 82, size: 3, opacity: 0.75 },
  { x: 14, y: 68, size: 2, opacity: 0.55 },
  { x: 22, y: 88, size: 2.5, opacity: 0.65 },
  { x: 28, y: 58, size: 2, opacity: 0.5 },
  { x: 35, y: 74, size: 3, opacity: 0.7 },
  { x: 42, y: 42, size: 2.5, opacity: 0.6 },
  { x: 49, y: 63, size: 2, opacity: 0.45 },
  { x: 54, y: 28, size: 3, opacity: 0.7 },
  { x: 61, y: 51, size: 2, opacity: 0.55 },
  { x: 68, y: 21, size: 2.5, opacity: 0.65 },
  { x: 74, y: 39, size: 2, opacity: 0.5 },
  { x: 81, y: 15, size: 3, opacity: 0.75 },
  { x: 88, y: 30, size: 2, opacity: 0.55 },
  { x: 93, y: 11, size: 2.5, opacity: 0.65 },
  { x: 18, y: 32, size: 2, opacity: 0.45 },
  { x: 76, y: 76, size: 2, opacity: 0.45 },
]

const getInitialTheme = () => {
  if (typeof window === 'undefined') {
    return 'dark'
  }

  const storedTheme = window.localStorage.getItem(THEME_KEY)
  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme
  }

  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  return prefersDark ? 'dark' : 'light'
}

const applyRootTheme = (nextTheme) => {
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(nextTheme)
  root.style.colorScheme = nextTheme
  window.localStorage.setItem(THEME_KEY, nextTheme)
}

const ThemeRocketCraft = ({ isSunrise }) => {
  const flameOuter = isSunrise ? '#f59e0b' : '#f97316'
  const flameInner = isSunrise ? '#fef3c7' : '#fde68a'
  const hullFill = isSunrise ? '#111827' : '#f8fafc'
  const hullStroke = isSunrise ? '#374151' : '#cbd5e1'
  const finFill = isSunrise ? '#059669' : '#f97316'
  const windowFill = isSunrise ? '#34d399' : '#fbbf24'

  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {/* Plume aura */}
      <ellipse
        cx="32"
        cy="49"
        rx="6"
        ry="10"
        fill={flameOuter}
        opacity="0.28"
      />
      {/* Exhaust flame */}
      <path
        d="M27.5 41.5C27.5 41.5 29.2 53.5 32 58C34.8 53.5 36.5 41.5 36.5 41.5H27.5Z"
        fill={flameOuter}
      />
      <path
        d="M29.6 41.5C29.6 41.5 30.7 49.5 32 52.8C33.3 49.5 34.4 41.5 34.4 41.5H29.6Z"
        fill={flameInner}
      />
      {/* Side Fins */}
      <path d="M24 32L15.5 42.5L23.8 40.2L24 32Z" fill={finFill} />
      <path d="M40 32L48.5 42.5L40.2 40.2L40 32Z" fill={finFill} />
      {/* Rocket Body */}
      <path
        d="M32 6C32 6 40.5 16.2 40.5 30.5C40.5 35.8 39.2 39.4 37.8 41.5H26.2C24.8 39.4 23.5 35.8 23.5 30.5C23.5 16.2 32 6 32 6Z"
        fill={hullFill}
        stroke={hullStroke}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Nose Cone Accent */}
      <path
        d="M32 6C32 6 36.2 11.2 38.4 17.5H25.6C27.8 11.2 32 6 32 6Z"
        fill={finFill}
      />
      {/* Porthole */}
      <circle
        cx="32"
        cy="25.5"
        r="3.8"
        fill={windowFill}
        stroke={hullFill}
        strokeWidth="1.2"
      />
    </svg>
  )
}

const ThemeFlightOverlay = ({ direction }) => {
  if (!direction || typeof document === 'undefined') return null
  const isSunrise = direction === 'sunrise'

  return createPortal(
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          viewTransitionName: 'theme-sky-atmosphere',
          background: isSunrise
            ? 'radial-gradient(circle at 0% 100%, rgba(251, 191, 36, 0.16) 0%, rgba(245, 158, 11, 0.08) 38%, rgba(16, 185, 129, 0.05) 68%, transparent 100%)'
            : 'radial-gradient(circle at 100% 0%, rgba(15, 23, 42, 0.12) 0%, rgba(99, 102, 241, 0.12) 40%, rgba(249, 115, 22, 0.12) 72%, transparent 100%)',
        }}
      >
        {SKY_MOTES.map((mote, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              left: `${mote.x}%`,
              top: `${mote.y}%`,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              borderRadius: '9999px',
              backgroundColor: isSunrise
                ? idx % 3 === 0
                  ? '#10b981'
                  : '#f59e0b'
                : idx % 3 === 0
                  ? '#fb923c'
                  : '#fde68a',
              opacity: mote.opacity,
            }}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '64px',
          height: '64px',
          pointerEvents: 'none',
          viewTransitionName: 'theme-rocket',
        }}
      >
        <ThemeRocketCraft isSunrise={isSunrise} />
      </div>
    </>,
    document.body,
  )
}

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(getInitialTheme)
  const [flightDirection, setFlightDirection] = useState(null)
  const themeRef = useRef(theme)
  const activeTransitionRef = useRef(null)

  useEffect(() => {
    themeRef.current = theme
    applyRootTheme(theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    const nextTheme = themeRef.current === 'dark' ? 'light' : 'dark'
    const supportsViewTransition =
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!supportsViewTransition) {
      themeRef.current = nextTheme
      applyRootTheme(nextTheme)
      setTheme(nextTheme)
      return
    }

    if (activeTransitionRef.current?.skipTransition) {
      activeTransitionRef.current.skipTransition()
    }

    const root = document.documentElement
    const vw = window.innerWidth
    const vh = window.innerHeight
    const diagonalRadius = Math.hypot(vw, vh)
    const isSunrise = nextTheme === 'light'
    const direction = isSunrise ? 'sunrise' : 'sunset'

    // Sunrise: launches from bottom-left -> top-right
    // Sunset: descends from top-right -> bottom-left
    const originX = isSunrise ? 0 : vw
    const originY = isSunrise ? vh : 0
    const startX = isSunrise ? -24 : vw + 24
    const startY = isSunrise ? vh + 24 : -24
    const endX = isSunrise ? vw + 32 : -32
    const endY = isSunrise ? -32 : vh + 32
    const rotDeg = Math.atan2(endY - startY, endX - startX) * (180 / Math.PI) + 90

    root.dataset.themeTransition = direction
    root.classList.add('theme-transitioning')

    let transition
    try {
      transition = document.startViewTransition(() => {
        flushSync(() => {
          themeRef.current = nextTheme
          applyRootTheme(nextTheme)
          setTheme(nextTheme)
          setFlightDirection(direction)
        })
      })
    } catch {
      root.classList.remove('theme-transitioning')
      delete root.dataset.themeTransition
      setFlightDirection(null)
      themeRef.current = nextTheme
      applyRootTheme(nextTheme)
      setTheme(nextTheme)
      return
    }

    activeTransitionRef.current = transition

    transition.ready
      .then(() => {
        const clipStart = `circle(0px at ${originX}px ${originY}px)`
        const clipEnd = `circle(${diagonalRadius}px at ${originX}px ${originY}px)`

        document.documentElement.animate(
          { clipPath: [clipStart, clipEnd] },
          {
            duration: FLIGHT_DURATION_MS,
            easing: FLIGHT_EASING,
            fill: 'both',
            pseudoElement: '::view-transition-new(root)',
          },
        )

        document.documentElement.animate(
          { clipPath: [clipStart, clipEnd] },
          {
            duration: FLIGHT_DURATION_MS,
            easing: FLIGHT_EASING,
            fill: 'both',
            pseudoElement: '::view-transition-new(theme-sky-atmosphere)',
          },
        )

        document.documentElement.animate(
          [
            { opacity: 0.95, offset: 0 },
            { opacity: 0.9, offset: 0.68 },
            { opacity: 0, offset: 1 },
          ],
          {
            duration: FLIGHT_DURATION_MS,
            easing: 'ease-out',
            fill: 'both',
            pseudoElement: '::view-transition-new(theme-sky-atmosphere)',
          },
        )

        document.documentElement.animate(
          {
            transform: [
              `translate3d(${startX - 32}px, ${startY - 32}px, 0) rotate(${rotDeg}deg) scale(0.92)`,
              `translate3d(${endX - 32}px, ${endY - 32}px, 0) rotate(${rotDeg}deg) scale(1.06)`,
            ],
          },
          {
            duration: FLIGHT_DURATION_MS,
            easing: FLIGHT_EASING,
            fill: 'both',
            pseudoElement: '::view-transition-group(theme-rocket)',
          },
        )
      })
      .catch(() => {})

    transition.finished
      .catch(() => {})
      .finally(() => {
        if (activeTransitionRef.current === transition) {
          activeTransitionRef.current = null
        }
        flushSync(() => {
          setFlightDirection(null)
        })
        root.classList.remove('theme-transitioning')
        delete root.dataset.themeTransition
      })
  }, [])

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      toggleTheme,
    }),
    [theme, toggleTheme],
  )

  return (
    <ThemeContext.Provider value={value}>
      {children}
      <ThemeFlightOverlay direction={flightDirection} />
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
