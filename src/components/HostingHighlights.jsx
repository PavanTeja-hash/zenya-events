import { motion } from 'framer-motion';
import { HIGHLIGHTS, unsplash } from '../data/content';
import MaskedText from './MaskedText';
import ParallaxImage from './ParallaxImage';
import Reveal from './Reveal';
import { EASE_SILK } from '../utils/motion';

/**
 * "Why hosts love Zenya" — an editorial numbered index rather than a card grid.
 * A tall portrait with an overlapping house-promise panel anchors the left side.
 */
export default function HostingHighlights() {
  return (
    <section aria-labelledby="highlights-title" className="relative border-t border-hairline bg-alabaster py-24 lg:py-36">
      <div className="mx-auto grid max-w-[1400px] gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
        {/* Portrait + pull-quote */}
        <div className="relative lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <ParallaxImage
              src={unsplash('photo-1523438885200-e635ba2c371e', 1000)}
              alt="Garden lawn dressed with string lights at dusk"
              aspect="aspect-[4/5]"
              speed={50}
              className="w-[88%]"
            />
            <Reveal delay={0.2} className="relative -mt-24 ml-auto w-[78%] border border-hairline bg-silk p-7 shadow-petal sm:p-9">
              <p className="display text-[1.75rem] italic leading-snug sm:text-[2rem]">
                We keep the guest list small, so every detail can be <em className="text-berry">generous</em>.
              </p>
              <p className="eyebrow mt-5">The Zenya promise</p>
            </Reveal>
          </div>
        </div>

        {/* Numbered index */}
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="eyebrow flex items-center gap-3">
            <span className="text-berry">04</span>
            <span className="h-px w-8 bg-hairline" aria-hidden="true" />
            Hosting at Zenya
          </p>
          <MaskedText
            className="display mt-6 text-[2.8rem] sm:text-6xl"
            lines={[<span key="a" id="highlights-title">Hosting,</span>, <em key="b" className="text-berry">made gentle.</em>]}
          />

          <ol className="mt-14 border-t border-hairline">
            {HIGHLIGHTS.map((h, i) => (
              <motion.li
                key={h.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.9, ease: EASE_SILK, delay: i * 0.06 }}
                className="group relative grid grid-cols-[3.5rem_1fr] gap-x-4 border-b border-hairline py-9 sm:grid-cols-[5rem_1fr]"
              >
                {/* hairline that sweeps in on hover */}
                <span className="absolute bottom-[-1px] left-0 h-px w-0 bg-berry transition-all duration-700 ease-silk group-hover:w-full" aria-hidden="true" />
                <span className="display text-4xl italic text-berry/80 sm:text-5xl">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="display text-[2rem] leading-tight transition-transform duration-500 ease-silk group-hover:translate-x-2 sm:text-[2.4rem]">
                    {h.title}
                  </h3>
                  <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted">{h.body}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
