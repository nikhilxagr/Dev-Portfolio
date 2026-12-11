export const fadeIn = (delay = 0, duration = 0.38) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration, ease: [0.22, 1, 0.36, 1], delay },
});

export const fadeUp = (delay = 0, duration = 0.42, distance = 12) => ({
  initial: { opacity: 0, y: distance },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -Math.min(distance, 8) },
  transition: { duration, ease: [0.22, 1, 0.36, 1], delay },
});

export const fadeDown = (delay = 0, duration = 0.42, distance = 12) => ({
  initial: { opacity: 0, y: -distance },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: Math.min(distance, 8) },
  transition: { duration, ease: [0.22, 1, 0.36, 1], delay },
});
