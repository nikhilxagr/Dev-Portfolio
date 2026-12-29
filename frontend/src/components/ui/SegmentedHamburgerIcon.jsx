import { memo } from "react";
import { motion } from "framer-motion";

const MotionLine = motion.line;
const ICON_EASE = [0.22, 1, 0.36, 1];

const SegmentedHamburgerIcon = memo(({ open }) => {
  const transition = { duration: 0.28, ease: ICON_EASE };

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      {/* Top 3 horizontal dashes -> morphs into '\' diagonal */}
      <MotionLine
        initial={false}
        animate={
          open
            ? { x1: 6.5, y1: 6.5, x2: 10.5, y2: 10.5 }
            : { x1: 4, y1: 8.5, x2: 7.5, y2: 8.5 }
        }
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={
          open
            ? { x1: 10, y1: 10, x2: 14, y2: 14 }
            : { x1: 9.75, y1: 8.5, x2: 13.25, y2: 8.5 }
        }
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={
          open
            ? { x1: 13.5, y1: 13.5, x2: 17.5, y2: 17.5 }
            : { x1: 15.5, y1: 8.5, x2: 19, y2: 8.5 }
        }
        transition={transition}
      />

      {/* Bottom 3 shorter dashes -> morphs into '/' diagonal */}
      <MotionLine
        initial={false}
        animate={
          open
            ? { x1: 6.5, y1: 17.5, x2: 10.5, y2: 13.5 }
            : { x1: 8, y1: 15.5, x2: 10.2, y2: 15.5 }
        }
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={
          open
            ? { x1: 10, y1: 14, x2: 14, y2: 10 }
            : { x1: 12.4, y1: 15.5, x2: 14.6, y2: 15.5 }
        }
        transition={transition}
      />
      <MotionLine
        initial={false}
        animate={
          open
            ? { x1: 13.5, y1: 10.5, x2: 17.5, y2: 6.5 }
            : { x1: 16.8, y1: 15.5, x2: 19, y2: 15.5 }
        }
        transition={transition}
      />
    </svg>
  );
});

SegmentedHamburgerIcon.displayName = "SegmentedHamburgerIcon";

export default SegmentedHamburgerIcon;
