import { motion } from 'framer-motion';
import { Quote, Star } from 'lucide-react';
import { POLICIES, REVIEWS } from '../data/content';
import { EASE_SILK } from '../utils/motion';

/** House rules in plain words, then what guests said (verbatim, from WedMeGood). */
export default function GoodToKnow() {
  return (
    <section className="bg-ink py-[clamp(64px,8vw,120px)] text-alabaster">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow !text-blush/70">Good to know</p>
            <h2 className="display mt-2 text-[clamp(2.4rem,5.4vw,4.6rem)]">Your party, <span className="italic text-blush">your people.</span></h2>
          </div>
          <p className="max-w-[40ch] text-[0.98rem] leading-relaxed text-alabaster/70">No forced packages. Here is how hosting at Zenya works.</p>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-[22px] bg-alabaster/10 sm:grid-cols-2 lg:grid-cols-4">
          {POLICIES.map((x, i) => (
            <motion.div
              key={x.k}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8% 0px' }}
              transition={{ duration: 0.8, ease: EASE_SILK, delay: (i % 4) * 0.07 }}
              className="group relative bg-ink p-6 transition-colors duration-500 hover:bg-[#2f1820] sm:p-7"
            >
              <p className="flex items-baseline justify-between">
                <span className="display text-[1.7rem] italic text-blush">{x.k}</span>
                <span className="text-[0.7rem] text-alabaster/40">0{i + 1}</span>
              </p>
              <p className="mt-3 text-[0.9rem] leading-relaxed text-alabaster/75">{x.v}</p>
              <span className="absolute inset-x-6 bottom-0 h-px origin-left scale-x-0 bg-berry transition-transform duration-700 group-hover:scale-x-100" />
            </motion.div>
          ))}
        </div>

        <div className="mt-[clamp(48px,6vw,80px)] flex items-center gap-3">
          <span className="flex text-blush">{[0, 1, 2, 3, 4].map((k) => <Star key={k} size={16} className="fill-current" />)}</span>
          <p className="text-[0.85rem] text-alabaster/70">5.0 average from 4 reviews on WedMeGood</p>
        </div>
        <div className="no-scrollbar -mx-5 mt-6 flex snap-x gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {REVIEWS.map((r, i) => (
            <motion.figure
              key={r.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE_SILK, delay: i * 0.08 }}
              className="w-[82vw] shrink-0 snap-start rounded-[20px] border border-alabaster/12 bg-alabaster/[0.04] p-6 sm:w-auto"
            >
              <Quote size={20} className="text-berry" />
              <blockquote className="display mt-3 text-[1.45rem] italic leading-snug">{r.text}</blockquote>
              <figcaption className="mt-4 text-[0.78rem] text-alabaster/60">{r.name} · {r.when}</figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
