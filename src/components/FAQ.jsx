import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { FAQS, whatsappLink } from '../data/content';
import MaskedText from './MaskedText';
import { EASE_SILK } from '../utils/motion';

/** Hairline accordion — one answer open at a time, height animated by Framer Motion. */
export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section aria-labelledby="faq-title" className="border-t border-hairline bg-silk py-[clamp(64px,8vw,120px)]">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow flex items-center gap-3">
              
              <span className="h-px w-8 bg-hairline" aria-hidden="true" />
              Questions
            </p>
            <MaskedText className="display mt-6 text-[2.6rem] sm:text-5xl" lines={[<span key="f" id="faq-title">Questions,</span>, <em key="a" className="text-berry">answered.</em>]} />
            <CapacityCard />
          </div>
        </div>

        <div className="border-t border-hairline lg:col-span-7 lg:col-start-6">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-b border-hairline">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-7 text-left"
                  >
                    <span className={`display text-[1.6rem] leading-snug transition-colors sm:text-[1.9rem] ${isOpen ? 'italic text-berry' : 'group-hover:text-berry'}`}>
                      {f.q}
                    </span>
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen ? 'border-berry bg-berry text-alabaster' : 'border-hairline text-ink'
                      }`}
                    >
                      <span className="relative block h-3.5 w-3.5">
                        <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-current" />
                        <span className={`absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-500 ${isOpen ? 'scale-y-0' : 'scale-y-100'}`} />
                      </span>
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE_SILK }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-xl pb-8 text-[0.95rem] leading-relaxed text-muted">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const CAP = [
  { k: 'Garden lawn', seated: 80, floating: 100 },
  { k: 'Indoor banquet', seated: 100, floating: 120 },
];

/** Fills the space under the heading: guest-count gauges that fill as they come into view. */
function CapacityCard() {
  const [n, setN] = useState(60);
  return (
    <div className="mt-10 rounded-[22px] border border-hairline bg-alabaster p-6 shadow-petal">
      <p className="eyebrow">Will we fit?</p>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="display text-[2.6rem] leading-none text-berry">{n}</span>
        <span className="text-[0.75rem] text-muted">guests</span>
      </div>
      <input
        type="range" min={10} max={150} step={5} value={n}
        onChange={(e) => setN(+e.target.value)}
        aria-label="Number of guests"
        className="mt-3 w-full accent-[#B54D69]"
      />
      <div className="mt-5 space-y-4">
        {CAP.map((c) => {
          const fit = n <= c.seated ? 'Fits seated' : n <= c.floating ? 'Fits standing' : 'Use both spaces';
          const pct = Math.min(100, (n / c.floating) * 100);
          return (
            <div key={c.k}>
              <div className="flex justify-between text-[0.8rem]">
                <span className="font-medium">{c.k}</span>
                <span className={n > c.floating ? 'text-berry' : 'text-muted'}>{fit}</span>
              </div>
              <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-blush">
                <motion.span
                  className="absolute inset-y-0 left-0 rounded-full bg-berry"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  animate={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE_SILK }}
                />
                <span className="absolute inset-y-0 w-px bg-alabaster" style={{ left: `${(c.seated / c.floating) * 100}%` }} />
              </div>
              <p className="mt-1 text-[0.7rem] text-muted">{c.seated} seated · {c.floating} standing</p>
            </div>
          );
        })}
      </div>
      <a href={whatsappLink(`Hi Zenya! We are planning for about ${n} guests. Is our date free?`)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-[0.85rem] font-medium text-berry">
        <MessageCircle size={15} strokeWidth={1.7} /> Ask about {n} guests
      </a>
    </div>
  );
}
