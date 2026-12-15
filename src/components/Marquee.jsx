import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { MARQUEE_WORDS } from '../data/content';
import { wrap } from '../utils/motion';

/**
 * Horizontal ticker whose speed (and direction) responds to scroll velocity.
 * Scroll down → it races forward; scroll up → it reverses; idle → it drifts.
 */
export default function Marquee({ baseVelocity = -2.2 }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });

  // Content is repeated 4×; wrapping between -50% and -25% (one row width) makes it seamless.
  const x = useTransform(baseX, (v) => `${wrap(-50, -25, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    if (velocityFactor.get() < 0) direction.current = -1;
    else if (velocityFactor.get() > 0) direction.current = 1;
    moveBy += direction.current * moveBy * velocityFactor.get();
    baseX.set(baseX.get() + moveBy);
  });

  const Row = () => (
    <span className="flex shrink-0 items-center">
      {MARQUEE_WORDS.map((w) => (
        <span key={w} className="flex items-center">
          <span className="display whitespace-nowrap px-6 text-[3.2rem] italic sm:text-[5rem] lg:text-[6.5rem]">{w}</span>
          <span className="text-2xl text-berry sm:text-3xl" aria-hidden="true">✦</span>
        </span>
      ))}
    </span>
  );

  return (
    <section aria-label="Occasions we host" className="relative overflow-hidden border-y border-hairline bg-alabaster py-6 sm:py-8">
      <motion.div className="flex w-max" style={{ x }} aria-hidden="true">
        <Row />
        <Row />
        <Row />
        <Row />
      </motion.div>
      <p className="sr-only">{MARQUEE_WORDS.join(', ')}</p>
    </section>
  );
}
