import Logo from './Logo.jsx';
import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/content';
import { useBooking } from '../context/BookingContext';
import MagneticButton from './MagneticButton';
import { EASE_SILK } from '../utils/motion';

/**
 * Sticky translucent rose navbar.
 * Gains a hairline + stronger blur once the page has scrolled,
 * and tucks away while scrolling down, returning on scroll up.
 */
export default function Navbar() {
  const { openDrawer } = useBooking();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    setHidden(latest > 480 && latest > prev && !open);
  });

  const light = !scrolled && !open; // over the hero photo
  return (
    <motion.header
      animate={{ y: hidden ? '-110%' : '0%' }}
      transition={{ duration: 0.5, ease: EASE_SILK }}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        scrolled || open
          ? 'border-b border-hairline bg-silk/80 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12" aria-label="Primary">
        {/* Wordmark */}
        <a href="#top" className={`group flex items-center transition-colors hover:text-berry ${light ? 'text-alabaster' : 'text-ink'}`} onClick={() => setOpen(false)}>
          <Logo size={34} />
        </a>

        {/* Desktop links */}
        <ul className="ml-auto mr-8 hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className={`text-link text-[0.85rem] ${light ? '!text-alabaster/90' : 'text-muted'}`}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <MagneticButton onClick={() => openDrawer()} className="hidden !px-6 !py-3 sm:inline-flex">
            Plan your event
          </MagneticButton>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-alabaster/70 text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu: oversized serif links */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_SILK }}
            className="overflow-hidden md:hidden"
          >
            <ul className="px-5 pb-8 pt-2">
              {NAV_LINKS.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ y: 16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.08 + i * 0.05, ease: EASE_SILK, duration: 0.6 }}
                  className="border-b border-hairline"
                >
                  <a href={l.href} onClick={() => setOpen(false)} className="display flex items-baseline justify-between py-4 text-4xl italic">
                    {l.label}
                    <span className="eyebrow">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="px-5 pb-8">
              <MagneticButton
                className="w-full"
                onClick={() => {
                  setOpen(false);
                  openDrawer();
                }}
              >
                Plan your event
              </MagneticButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
