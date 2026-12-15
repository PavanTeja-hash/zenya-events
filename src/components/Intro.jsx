import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { VENUE, p } from '../data/content';
import { EASE_SILK } from '../utils/motion';

/** About: a short story, and three real photos that fan out as you scroll in. */
const words = 'A garden in the middle of JP Nagar, a glass-roofed pergola for dinner and a bright hall for the dancing. Bring your own decorator, caterer and DJ, and make it entirely yours.'.split(' ');

// each word inks in as the paragraph scrolls through
function Word({ w, i, p: prog }) {
  const start = i / words.length;
  const o = useTransform(prog, [start, start + 0.08], [0.18, 1]);
  return <motion.span style={{ opacity: o }}>{w} </motion.span>;
}

export default function Intro() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const r1 = useTransform(scrollYProgress, [0.1, 0.5], [0, -9]);
  const r3 = useTransform(scrollYProgress, [0.1, 0.5], [0, 8]);
  const x1 = useTransform(scrollYProgress, [0.1, 0.5], ['0%', '-34%']);
  const x3 = useTransform(scrollYProgress, [0.1, 0.5], ['0%', '34%']);
  const y2 = useTransform(scrollYProgress, [0.1, 0.5], ['8%', '-4%']);
  const text = useRef(null);
  const { scrollYProgress: tp } = useScroll({ target: text, offset: ['start 85%', 'end 45%'] });

  return (
    <section ref={ref} className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-[clamp(64px,8vw,120px)] sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12">
      <div>
        <p className="eyebrow">Since {VENUE.since}</p>
        <p ref={text} className="display mt-4 text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.12]">
          {words.map((w, i) => <Word key={i} w={w} i={i} p={tp} />)}
        </p>
        <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-hairline pt-6">
          {[['2', 'event spaces + covered dining'], ['5.0', `rating from ${VENUE.reviewCount} WedMeGood reviews`], [VENUE.startingRent, 'rental per function, from']].map(([v, l]) => (
            <div key={l}>
              <dd className="display text-[clamp(1.8rem,3vw,2.6rem)] leading-none text-berry">{v}</dd>
              <dt className="mt-2 text-[0.78rem] leading-snug text-muted">{l}</dt>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative mx-auto aspect-[4/5] w-[min(78%,420px)]">
        {[{ n: 16, r: r1, x: x1, z: 1 }, { n: 44, y: y2, z: 3 }, { n: 13, r: r3, x: x3, z: 2 }].map((c) => (
          <motion.figure
            key={c.n}
            style={{ rotate: c.r, x: c.x, y: c.y, zIndex: c.z }}
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 1, ease: EASE_SILK }}
            className="absolute inset-0 overflow-hidden rounded-[22px] border-[6px] border-alabaster bg-blush shadow-petal"
          >
            <img src={p(c.n)} alt="" loading="lazy" className="h-full w-full object-cover" />
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
