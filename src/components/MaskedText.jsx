import { motion, useReducedMotion } from 'framer-motion';
import { EASE_SILK } from '../utils/motion';

/**
 * Masked line-by-line text reveal.
 * Each line sits in an overflow-hidden mask and slides up from below.
 *
 * @param {React.ReactNode[]} lines   One entry per visual line (may include <em>)
 * @param {'mount'|'view'}    trigger Animate on mount (hero) or when scrolled into view
 */
export default function MaskedText({
  lines,
  as: Tag = 'h2',
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.11,
  trigger = 'view',
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[Tag] ?? motion.h2;

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const line = {
    hidden: { y: reduce ? 0 : '108%', rotate: reduce ? 0 : 2 },
    show: { y: '0%', rotate: 0, transition: { duration: 1.15, ease: EASE_SILK } },
  };

  const triggerProps =
    trigger === 'mount'
      ? { initial: 'hidden', animate: 'show' }
      : { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.6 } };

  return (
    <MotionTag className={className} variants={container} {...triggerProps}>
      {lines.map((content, i) => (
        // pb/-mb gives descenders + italic overhang room inside the mask
        <span key={i} className={`block overflow-hidden pb-[0.12em] -mb-[0.12em] ${lineClassName}`}>
          <motion.span className="block origin-left will-change-transform" variants={line}>
            {content}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}
