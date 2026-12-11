import { memo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const MotionDiv = motion.div
const MotionH1 = motion.h1
const MotionH2 = motion.h2

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.44,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

const SectionTitle = ({
  title,
  accent,
  as = 'h2',
  size = 'section',
  immediate = false,
  className = '',
  centered = true,
  mobileCenter = true,
  animate = true,
}) => {
  const prefersReducedMotion = useReducedMotion()
  const alignmentClass = centered
    ? 'mx-auto max-w-3xl text-center flex flex-col items-center'
    : mobileCenter
      ? 'text-center sm:text-left'
      : ''
  const shouldAnimate = animate && !prefersReducedMotion
  const HeadingTag = as === 'h1' ? MotionH1 : MotionH2
  const sizeClass =
    size === 'page'
      ? 'text-3xl sm:text-4xl lg:text-5xl leading-[1.08]'
      : 'text-2xl sm:text-3xl lg:text-4xl leading-[1.12]'

  const innerHeading = (
    <span
      className={`group/headline relative inline-flex cursor-default flex-col py-0.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${
        centered ? 'items-center px-3' : 'items-center sm:items-start px-3 sm:px-0'
      }`}
    >
      {/* Subtle tonal emerald & ink atmospheric backdrop shade */}
      <span
        aria-hidden="true"
        className="headline-shade-bg pointer-events-none absolute -inset-x-6 -inset-y-2 rounded-full opacity-75 blur-lg transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/headline:scale-105 group-hover/headline:opacity-100"
      />

      <span className="relative z-10 inline-block">
        <span className="bg-gradient-to-b from-slate-950 via-slate-800 to-slate-600 bg-clip-text text-transparent transition-[filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/headline:brightness-110 dark:from-white dark:via-[#eef0f5] dark:to-[#94a3b8]">
          {title}
        </span>
        {accent ? (
          <>
            {' '}
            <span className="bg-gradient-to-b from-emerald-600 via-emerald-700 to-emerald-900 bg-clip-text text-transparent transition-[filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/headline:brightness-110 dark:from-emerald-300 dark:via-emerald-400 dark:to-emerald-600">
              {accent}
            </span>
          </>
        ) : null}
      </span>

      {/* Centered precision emerald accent rule expanding smoothly on hover */}
      <span
        aria-hidden="true"
        className="relative z-10 mt-2 h-[2px] w-10 rounded-full bg-gradient-to-r from-transparent via-emerald-600/80 to-transparent transition-[width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/headline:w-24 group-hover/headline:via-emerald-500 dark:via-emerald-400/80 dark:group-hover/headline:via-emerald-300"
      />
    </span>
  )

  const content = (
    <div className={`relative ${alignmentClass} ${className}`.trim()}>
      <HeadingTag
        variants={shouldAnimate ? itemVariants : undefined}
        className={`font-display font-semibold tracking-[-0.025em] ${sizeClass}`}
      >
        {innerHeading}
      </HeadingTag>
    </div>
  )

  if (!shouldAnimate) return content

  if (immediate) {
    return (
      <MotionDiv
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {content}
      </MotionDiv>
    )
  }

  return (
    <MotionDiv
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.16 }}
    >
      {content}
    </MotionDiv>
  )
}

const MemoizedSectionTitle = memo(SectionTitle)
MemoizedSectionTitle.displayName = 'SectionTitle'

export default MemoizedSectionTitle
