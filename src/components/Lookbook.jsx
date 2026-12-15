import { useCallback, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { LOOKBOOK } from '../data/content';
import { useCursor } from '../context/CursorContext';
import MaskedText from './MaskedText';
import ParallaxImage from './ParallaxImage';
import MomentLightbox from './MomentLightbox';
import Reveal from './Reveal';

/**
 * Editorial lookbook: staggered, asymmetric frames on a 12-col grid,
 * each image drifting at its own parallax speed. Hovering shows the
 * "View Moment" cursor pill; clicking opens the lightbox.
 */
export default function Lookbook() {
  const { bind, setLabel } = useCursor();
  const [active, setActive] = useState(null);
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const ghostX = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['8%', '-22%']);

  const close = useCallback(() => setActive(null), []);

  return (
    <section id="lookbook" ref={ref} className="relative scroll-mt-16 overflow-hidden border-t border-hairline bg-alabaster py-[clamp(64px,8vw,120px)]">
      {/* Oversized ghost wordmark drifting with scroll */}
      <motion.p
        aria-hidden="true"
        style={{ x: ghostX }}
        className="display pointer-events-none absolute left-0 top-10 select-none whitespace-nowrap text-[9rem] italic text-blush sm:text-[14rem] lg:text-[20rem]"
      >
        the lookbook · the lookbook
      </motion.p>

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow flex items-center gap-3">
              
              <span className="h-px w-8 bg-hairline" aria-hidden="true" />
              Lookbook
            </p>
            <MaskedText
              className="display mt-6 text-[2.9rem] sm:text-6xl xl:text-[5rem]"
              lines={['Pages from', <em key="s" className="text-berry">our scrapbook.</em>]}
            />
          </div>
          <Reveal className="md:col-span-4 md:col-start-9" delay={0.15}>
            <p className="text-[0.95rem] leading-relaxed text-muted">
              A few favourite evenings, each styled by the families who hosted them and the decorators they love.
            </p>
          </Reveal>
        </div>

        {/* Asymmetric frames */}
        <div className="mt-20 grid grid-cols-1 gap-y-14 md:grid-cols-12 md:gap-x-8 lg:mt-28">
          {LOOKBOOK.map((m, i) => (
            <Reveal
              key={m.id}
              as="figure"
              delay={(i % 2) * 0.12}
              className={`${i % 2 ? 'ml-auto w-[84%]' : 'w-[90%]'} md:ml-0 md:w-full ${m.layout}`}
            >
              <button
                type="button"
                onClick={() => {
                  setLabel(null);
                  setActive(m);
                }}
                {...bind('View Moment')}
                className="group block w-full text-left [@media(hover:hover)]:cursor-none"
                aria-label={`View moment: ${m.caption}`}
              >
                <ParallaxImage
                  src={m.src}
                  alt={m.alt}
                  aspect={m.aspect}
                  speed={m.speed}
                  imgClassName="transition-transform duration-[1.4s] ease-silk group-hover:scale-[1.06]"
                />
              </button>
              <figcaption className="mt-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5 border-t border-hairline pt-4">
                <span className="eyebrow !text-berry">No. {String(i + 1).padStart(2, '0')}</span>
                <span className="eyebrow justify-self-end">{m.occasion}</span>
                <span className="display col-span-2 mt-2 text-[1.75rem] italic leading-tight">{m.caption}</span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>

      <MomentLightbox moment={active} onClose={close} />
    </section>
  );
}
