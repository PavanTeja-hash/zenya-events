import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

/**
 * Image inside a fixed-ratio frame that drifts vertically as the page scrolls.
 * The image layer is over-sized (18% bleed top & bottom) so the drift never reveals the frame edge.
 *
 * @param {number} speed  Pixels of travel across the viewport (+ down / − up)
 */
export default function ParallaxImage({
  src,
  alt,
  aspect = 'aspect-[4/5]',
  speed = 60,
  className = '',
  imgClassName = '',
  priority = false,
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-speed, speed]);

  return (
    <div ref={ref} className={`relative overflow-hidden bg-blush ${aspect} ${className}`}>
      {/* Parallax lives on this oversized wrapper, so the <img> stays free
          for its own CSS hover-zoom without transform conflicts. */}
      <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-[18%]">
        {!failed && (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover ${imgClassName}`}
          />
        )}
      </motion.div>
    </div>
  );
}
