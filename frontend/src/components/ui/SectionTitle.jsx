import { memo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const MotionDiv = motion.div
const MotionH2 = motion.h2

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

const SectionTitle = ({
  eyebrow,
  title,
  accent,
  subtitle,
  description,
  as = 'h1',
  size = 'page',
  immediate = false,
  className = '',
  centered = false,
  animate = true,
}) => {
  const prefersReducedMotion = useReducedMotion()
  const alignmentClass = centered ? 'mx-auto max-w-3xl text-center' : 'text-left'
  const shouldAnimate = animate && !prefersReducedMotion
  const shouldRevealOnScroll = shouldAnimate && !immediate && as !== 'h1'
  const HeadingTag = shouldRevealOnScroll ? MotionH2 : as === 'h1' ? 'h1' : 'h2'
  const summaryText = subtitle || description

  const sizeClass =
    size === 'page' || as === 'h1'
      ? 'font-serif text-4xl sm:text-5xl font-normal leading-[1.08] tracking-[0.01em]'
      : 'font-serif text-2xl sm:text-3xl font-normal leading-[1.16] tracking-[0.01em]'

  const content = (
    <div className={`${alignmentClass} ${className}`.trim()}>
      {eyebrow ? (
        <p className="mb-2 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {eyebrow}
        </p>
      ) : null}

      <HeadingTag
        variants={shouldRevealOnScroll ? itemVariants : undefined}
        className={`${sizeClass} text-slate-900 dark:text-[#eef0f5]`}
      >
        <span>{title}</span>
        {accent ? (
          <>
            {' '}
            <span className="text-emerald-700 dark:text-emerald-400">{accent}</span>
          </>
        ) : null}
      </HeadingTag>

      {summaryText ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
          {summaryText}
        </p>
      ) : null}
    </div>
  )

  if (!shouldRevealOnScroll) return content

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
