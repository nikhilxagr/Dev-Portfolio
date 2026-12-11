import { motion, useReducedMotion } from 'framer-motion'
import { fadeUp, fadeDown } from './motion/fade.js'

const MotionDiv = motion.div

const FadeInUp = ({
  children,
  delay = 0,
  distance = 10,
  direction = 'up',
  once = true,
  className = '',
  style = {},
}) => {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    )
  }

  const variant = distance > 0
    ? (direction === 'up' ? fadeUp(delay, 0.42, distance) : fadeDown(delay, 0.42, distance))
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1], delay },
      };

  return (
    <MotionDiv
      className={className}
      style={style}
      initial={variant.initial}
      whileInView={variant.animate}
      viewport={{ once, margin: '0px', amount: 0.08 }}
      transition={variant.transition}
    >
      {children}
    </MotionDiv>
  );
};

export default FadeInUp

