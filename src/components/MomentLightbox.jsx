import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import { EASE_SILK } from '../utils/motion';

/** Full-screen view of a single lookbook moment. Closes on Esc or backdrop click. */
export default function MomentLightbox({ moment, onClose }) {
  useLockBodyScroll(Boolean(moment));

  useEffect(() => {
    if (!moment) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moment, onClose]);

  return (
    <AnimatePresence>
      {moment && (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={moment.caption}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-md sm:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.figure
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_SILK }}
            className="relative flex max-h-full w-full max-w-4xl flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={moment.src} alt={moment.alt} className="max-h-[78vh] w-full object-contain" />
            <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-alabaster/20 pt-4 text-alabaster">
              <span className="display text-3xl italic">{moment.caption}</span>
              <span className="text-[0.68rem] font-semibold uppercase tracking-label text-alabaster/70">{moment.occasion}</span>
            </figcaption>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Close"
              className="absolute -top-2 right-0 flex h-11 w-11 -translate-y-full items-center justify-center rounded-full border border-alabaster/30 text-alabaster transition-colors hover:bg-alabaster/10"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
