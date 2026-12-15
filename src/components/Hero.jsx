import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform, animate } from 'framer-motion';
import { ArrowDownRight, MapPin, Star } from 'lucide-react';
import { HERO, VENUE, p } from '../data/content';
import { useBooking } from '../context/BookingContext';
import MagneticButton from './MagneticButton';
import { EASE_SILK } from '../utils/motion';

function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const on = () => setReady(true);
    window.addEventListener('zenya:ready', on);
    const t = setTimeout(on, 4000); // safety net
    return () => { window.removeEventListener('zenya:ready', on); clearTimeout(t); };
  }, []);
  return ready;
}

function Count({ to, start, plain }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!start || !ref.current) return;
    const from = plain ? to - 12 : 0;
    const c = animate(from, to, { duration: 1.6, ease: EASE_SILK, onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v); } });
    return () => c.stop();
  }, [start, to, plain]);
  return <span ref={ref}>{plain ? to - 12 : 0}</span>;
}

const lines = ['Small gatherings,', 'beautifully held.'];

export default function Hero() {
  const ready = useReady();
  const { openDrawer } = useBooking();
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => setI((v) => (v + 1) % HERO.slides.length), 5200);
    return () => clearInterval(id);
  }, [ready]);

  return (
    <section id="top" ref={ref} data-flush className="relative h-[100svh] min-h-[600px] overflow-hidden bg-ink">
      {/* real photos, slow drift, cross-fading */}
      <motion.div style={{ y }} className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.img
            key={HERO.slides[i]}
            src={p(HERO.slides[i])}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1.02, transition: { opacity: { duration: 1.4, ease: 'easeInOut' }, scale: { duration: 7, ease: 'linear' } } }}
            exit={{ opacity: 0, transition: { duration: 1.4, ease: 'easeInOut' } }}
            fetchpriority={i === 0 ? 'high' : 'auto'}
          />
        </AnimatePresence>
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/55 via-transparent to-transparent" />

      <motion.div style={{ opacity: fade }} className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-[clamp(28px,6vh,64px)] pt-28 sm:px-8 lg:px-12">
        <motion.p
          className="eyebrow mb-5 flex items-center gap-2 !text-alabaster/85"
          initial={{ opacity: 0, y: 12 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: EASE_SILK, delay: 0.1 }}
        >
          <MapPin size={13} strokeWidth={1.8} /> JP Nagar 4th Phase, Bengaluru
        </motion.p>

        <h1 className="display max-w-[14ch] text-[clamp(3.1rem,9vw,8.4rem)] text-alabaster">
          {lines.map((l, k) => (
            <span key={l} className="block overflow-hidden pb-[0.2em] -mb-[0.14em] leading-[1.02]">
              <motion.span
                className={`block ${k === 1 ? 'italic text-blush' : ''}`}
                initial={{ y: '110%' }}
                animate={ready ? { y: '0%' } : {}}
                transition={{ duration: 1.2, ease: EASE_SILK, delay: 0.15 + k * 0.12 }}
              >
                {l}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, ease: EASE_SILK, delay: 0.5 }}>
            <p className="max-w-[44ch] text-[1.02rem] leading-relaxed text-alabaster/85">
              A garden lawn, a covered dining pergola and an indoor banquet, sized for birthdays, showers, mehendis and intimate weddings.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <MagneticButton onClick={() => openDrawer()}>Plan your event</MagneticButton>
              <a href="#walk" className="inline-flex items-center gap-2 rounded-full border border-alabaster/35 px-6 py-[0.95rem] text-[0.85rem] font-semibold text-alabaster backdrop-blur transition-colors hover:border-alabaster hover:bg-alabaster/10">
                Walk through the venue <ArrowDownRight size={16} strokeWidth={1.6} />
              </a>
            </div>
          </motion.div>

          <motion.dl
            className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-alabaster/20 bg-alabaster/15 text-alabaster backdrop-blur-md"
            initial={{ opacity: 0, y: 16 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: EASE_SILK, delay: 0.65 }}
          >
            {HERO.stats.map((s) => (
              <div key={s.label} className="bg-ink/30 px-4 py-4 sm:px-6">
                <dt className="sr-only">{s.label}</dt>
                <dd className="display text-[clamp(1.9rem,3.4vw,2.8rem)] leading-none"><Count to={s.value} start={ready} plain={s.plain} /></dd>
                <dd className="mt-1.5 max-w-[14ch] text-[0.7rem] leading-snug text-alabaster/75">{s.label}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* slide ticks + rating */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {HERO.slides.map((s, k) => (
              <span key={s} className="h-[2px] w-8 overflow-hidden rounded bg-alabaster/25">
                {k === i && <motion.span key={`${s}-${i}`} className="block h-full bg-alabaster" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 5.2, ease: 'linear' }} />}
              </span>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[0.75rem] text-alabaster/80">
            <Star size={13} className="fill-current" /> {VENUE.rating} from {VENUE.reviewCount} WedMeGood reviews
          </p>
        </div>
      </motion.div>
    </section>
  );
}
