/** Shared easing + transition presets so motion feels like one family. */
export const EASE_SILK = [0.22, 1, 0.36, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: EASE_SILK, delay },
  }),
};

export const springDrawer = { type: 'spring', stiffness: 260, damping: 32, mass: 0.9 };

/** Wraps `v` into the range [min, max) — used by the velocity marquee. */
export const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/** onError handler: hides a broken image so the blush frame behind it shows instead of alt text. */
export const hideBroken = (e) => {
  e.currentTarget.style.visibility = 'hidden';
};
