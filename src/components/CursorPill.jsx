import { useEffect } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { useCursor } from '../context/CursorContext';
import useFinePointer from '../hooks/useFinePointer';

/**
 * Floating label that trails the pointer when hovering "moments"
 * (lookbook photos, reels). Rendered only on fine-pointer devices.
 */
export default function CursorPill() {
  const { label } = useCursor();
  const fine = useFinePointer();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 });

  useEffect(() => {
    if (!fine) return undefined;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [fine, x, y]);

  if (!fine) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70]"
      style={{ x: sx, y: sy }}
    >
      {/* static wrapper owns the centring translate so Framer's scale transform can't override it */}
      <div className="-translate-x-1/2 -translate-y-1/2">
      <AnimatePresence>
        {label && (
          <motion.div
            key={label}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="whitespace-nowrap rounded-full bg-ink/90 px-5 py-2.5 font-display text-lg italic text-alabaster shadow-petal backdrop-blur"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </motion.div>
  );
}
