import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';
import { POLICIES, REVIEWS, p } from '../data/content';
import { EASE_SILK } from '../utils/motion';

const REVIEW_MS = 4000;

/** House rules as a hover/tap index with a photo that wipes in, then a timed review board. */
export default function GoodToKnow() {
  const [cur, setCur] = useState(0);
  const reduce = useReducedMotion();
  const x = POLICIES[cur];

  return (
    <section className="bg-ink py-[clamp(64px,8vw,120px)] text-alabaster">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow !text-blush/70">Good to know</p>
            <h2 className="display mt-2 text-[clamp(2.4rem,5.4vw,4.6rem)]">Your party, <span className="italic text-blush">your people.</span></h2>
          </div>
          <p className="max-w-[40ch] text-[0.98rem] leading-relaxed text-alabaster/70">No forced packages. Pick a topic to see how hosting at Zenya works.</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-10">
          {/* index */}
          <ul className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0" role="tablist" aria-label="House rules">
            {POLICIES.map((it, i) => {
              const on = i === cur;
              return (
                <li key={it.k} className="shrink-0 lg:border-b lg:border-alabaster/10">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onMouseEnter={() => setCur(i)}
                    onFocus={() => setCur(i)}
                    onClick={() => setCur(i)}
                    className={`group relative flex w-full items-center gap-4 rounded-full border px-4 py-2 text-left transition-colors lg:rounded-none lg:border-0 lg:px-0 lg:py-4 ${on ? 'border-berry bg-berry/20 lg:bg-transparent' : 'border-alabaster/15'}`}
                  >
                    <span className={`hidden w-7 text-[0.7rem] tabular-nums transition-colors lg:block ${on ? 'text-blush' : 'text-alabaster/35'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={`display text-[1.15rem] italic transition-all duration-500 lg:text-[2rem] ${on ? 'text-blush lg:translate-x-2' : 'text-alabaster/55 group-hover:text-alabaster'}`}>{it.k}</span>
                    {on && <motion.span layoutId="gtk-bar" className="absolute bottom-[-1px] left-0 hidden h-px w-full bg-berry lg:block" transition={{ duration: 0.6, ease: EASE_SILK }} />}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* stage */}
          <div className="relative overflow-hidden rounded-[24px] lg:col-span-8">
            <div className="relative aspect-[4/5] sm:aspect-[16/10]">
              <AnimatePresence initial={false}>
                <motion.img
                  key={x.k}
                  src={p(x.n)}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 0 100%)', scale: 1.12 }}
                  animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0 0%)', scale: 1 }}
                  exit={{ opacity: 0.6 }}
                  transition={{ duration: 0.9, ease: EASE_SILK }}
                />
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/0" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
                <AnimatePresence mode="wait">
                  <motion.div key={x.k} initial="a" animate="b" exit="c">
                    <span className="block overflow-hidden pb-[0.15em]">
                      <motion.span
                        className="display block text-[clamp(2.6rem,6vw,5rem)] italic leading-none text-alabaster"
                        variants={{ a: { y: '105%' }, b: { y: '0%', transition: { duration: 0.7, ease: EASE_SILK } }, c: { y: '-105%', transition: { duration: 0.3 } } }}
                      >
                        {x.k}
                      </motion.span>
                    </span>
                    <motion.p
                      className="mt-3 max-w-[46ch] text-[1rem] leading-relaxed text-alabaster/85 sm:text-[1.08rem]"
                      variants={{ a: { opacity: 0, y: 14, filter: 'blur(6px)' }, b: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, delay: 0.12, ease: EASE_SILK } }, c: { opacity: 0, transition: { duration: 0.2 } } }}
                    >
                      {x.v}
                    </motion.p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <ReviewBoard />
      </div>
    </section>
  );
}

function ReviewBoard() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const run = inView && !paused;

  useEffect(() => {
    if (!run) return undefined;
    const id = setTimeout(() => setI((v) => (v + 1) % REVIEWS.length), REVIEW_MS);
    return () => clearTimeout(id);
  }, [i, run]);

  const r = REVIEWS[i];
  return (
    <div
      ref={ref}
      className="mt-[clamp(56px,7vw,96px)] grid gap-8 border-t border-alabaster/10 pt-[clamp(40px,5vw,64px)] lg:grid-cols-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="lg:col-span-4">
        <p className="eyebrow !text-blush/70">From their guests</p>
        <p className="display mt-3 text-[clamp(3.4rem,6vw,5rem)] leading-none">5.0</p>
        <span className="mt-2 flex text-blush">{[0, 1, 2, 3, 4].map((k) => <Star key={k} size={16} className="fill-current" />)}</span>
        <p className="mt-2 text-[0.85rem] text-alabaster/60">Average of 4 reviews on WedMeGood</p>
      </div>

      <div className="lg:col-span-8" aria-live="polite">
        <Quote size={26} className="text-berry" />
        <div className="relative mt-4 min-h-[9.5rem] sm:min-h-[8rem]">
          <AnimatePresence mode="wait">
            <motion.figure
              key={r.name}
              initial={{ opacity: 0, y: 22, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
              transition={{ duration: 0.6, ease: EASE_SILK }}
            >
              <blockquote className="display text-[clamp(1.7rem,3.2vw,2.7rem)] italic leading-snug">{r.text}</blockquote>
              <figcaption className="mt-4 text-[0.82rem] text-alabaster/60">{r.name} · {r.when}</figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        {/* timer dashes: the active one fills until the next review */}
        <div className="mt-8 flex gap-2">
          {REVIEWS.map((x, k) => (
            <button key={x.name} type="button" onClick={() => setI(k)} aria-label={`Show review ${k + 1}`} className="group h-6 flex-1 py-2.5">
              <span className="relative block h-[3px] overflow-hidden rounded-full bg-alabaster/15">
                {k < i && <span className="absolute inset-0 bg-blush/60" />}
                {k === i && (
                  <motion.span
                    key={`${i}-${run}`}
                    className="absolute inset-y-0 left-0 bg-blush"
                    initial={{ width: '0%' }}
                    animate={{ width: run ? '100%' : '0%' }}
                    transition={{ duration: run ? REVIEW_MS / 1000 : 0, ease: 'linear' }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[0.72rem] text-alabaster/40">{paused ? 'Paused' : 'Next review in a moment'} · {i + 1} / {REVIEWS.length}</p>
      </div>
    </div>
  );
}
