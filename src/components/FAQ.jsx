import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQS } from '../data/content';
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
              Good to know
            </p>
            <MaskedText className="display mt-6 text-[2.6rem] sm:text-5xl" lines={[<span key="f" id="faq-title">Questions,</span>, <em key="a" className="text-berry">answered.</em>]} />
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
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen ? 'border-berry bg-berry text-alabaster' : 'border-hairline text-ink'
                      }`}
                    >
                      <Plus size={16} strokeWidth={1.5} />
                    </motion.span>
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
