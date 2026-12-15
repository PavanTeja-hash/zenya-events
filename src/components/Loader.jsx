import Logo from './Logo.jsx';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/**
 * Opening: two silk curtains tied shut with a berry ribbon.
 * The bow unties, the ribbon slips away and the curtains sweep open onto the hero.
 * Fires `zenya:ready` on window when the stage is clear.
 */
const E = [0.76, 0, 0.24, 1];

function Curtain({ side }) {
  const left = side === 'left';
  return (
    <motion.div
      className="absolute top-0 h-full w-[52%] overflow-hidden"
      style={{ [left ? 'left' : 'right']: 0, transformOrigin: left ? '0% 0%' : '100% 0%' }}
      variants={{
        shut: { x: '0%', scaleX: 1, skewY: 0 },
        open: { x: left ? '-104%' : '104%', scaleX: 0.55, skewY: left ? -2 : 2, transition: { duration: 1.35, ease: E } },
      }}
    >
      {/* satin folds */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'repeating-linear-gradient(90deg, #e9b7c4 0px, #f7dde4 22px, #fbe9ee 34px, #f1cbd5 52px, #dca2b3 70px, #e9b7c4 86px)',
        }}
      />
      {/* light falling from the top, shade at the hem */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,.35), transparent 35%, transparent 70%, rgba(120,40,60,.22))' }} />
      {/* inner edge shadow where the halves meet */}
      <div
        className="absolute inset-y-0 w-24"
        style={{ [left ? 'right' : 'left']: 0, background: `linear-gradient(${left ? 270 : 90}deg, rgba(110,30,50,.28), transparent)` }}
      />
      {/* valance */}
      <div className="absolute inset-x-0 top-0 h-[9vh] min-h-[54px]" style={{ background: 'linear-gradient(180deg,#c9798f,#d98fa3 60%,#c06f86)', boxShadow: '0 10px 24px -10px rgba(90,20,40,.45)' }} />
    </motion.div>
  );
}

export default function Loader() {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState('shut'); // shut -> untie -> open -> gone

  useEffect(() => {
    if (reduce) {
      setStage('gone');
      window.dispatchEvent(new Event('zenya:ready'));
      return;
    }
    document.documentElement.style.overflow = 'hidden';
    const t1 = setTimeout(() => setStage('untie'), 2200);
    const t2 = setTimeout(() => setStage('open'), 2800);
    const t3 = setTimeout(() => window.dispatchEvent(new Event('zenya:ready')), 3300);
    const t4 = setTimeout(() => { setStage('gone'); document.documentElement.style.overflow = ''; }, 4250);
    return () => { [t1, t2, t3, t4].forEach(clearTimeout); document.documentElement.style.overflow = ''; };
  }, [reduce]);

  const skip = () => {
    setStage('gone');
    document.documentElement.style.overflow = '';
    window.dispatchEvent(new Event('zenya:ready'));
  };

  return (
    <AnimatePresence>
      {stage !== 'gone' && (
        <motion.div
          className="fixed inset-0 z-[200] overflow-hidden"
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          initial="shut"
          animate={stage === 'open' ? 'open' : 'shut'}
          aria-hidden="true"
        >
          <Curtain side="left" />
          <Curtain side="right" />

          {/* ribbon across the seam */}
          <motion.div
            className="absolute left-0 right-0 top-1/2 h-[clamp(22px,3.2vh,34px)] -translate-y-1/2"
            style={{ background: 'linear-gradient(180deg,#c4567a,#b54d69 45%,#93394f)', boxShadow: '0 6px 16px -6px rgba(90,20,40,.5)' }}
            animate={stage === 'shut' ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
            initial={{ scaleX: 0 }}
            transition={stage === 'shut' ? { duration: 0.8, ease: E, delay: 0.15 } : { duration: 0.55, ease: E }}
          />

          {/* the bow */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <motion.svg
              viewBox="0 0 220 160"
              className="w-[clamp(150px,22vw,250px)] overflow-visible drop-shadow-[0_14px_20px_rgba(90,20,40,.35)]"
              initial={{ scale: 0.4, opacity: 0, rotate: -8 }}
              animate={
                stage === 'shut'
                  ? { scale: 1, opacity: 1, rotate: 0, transition: { duration: 0.9, ease: [0.34, 1.56, 0.64, 1], delay: 0.35 } }
                  : { scale: 0.2, opacity: 0, rotate: 25, y: 60, transition: { duration: 0.6, ease: E } }
              }
            >
              <defs>
                <linearGradient id="rb" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#d36b8c" />
                  <stop offset=".55" stopColor="#b54d69" />
                  <stop offset="1" stopColor="#8a3249" />
                </linearGradient>
              </defs>
              {/* tails */}
              <path d="M104 84 L70 150 L84 146 L92 158 L112 92Z" fill="url(#rb)" />
              <path d="M116 84 L150 150 L136 146 L128 158 L108 92Z" fill="url(#rb)" />
              {/* loops */}
              <path d="M106 78 C70 20, 8 18, 14 70 C18 108, 70 100, 106 82Z" fill="url(#rb)" />
              <path d="M114 78 C150 20, 212 18, 206 70 C202 108, 150 100, 114 82Z" fill="url(#rb)" />
              {/* inner fold shading */}
              <path d="M104 80 C80 52, 40 46, 36 70 C60 66, 84 72, 104 82Z" fill="#7e2b42" opacity=".35" />
              <path d="M116 80 C140 52, 180 46, 184 70 C160 66, 136 72, 116 82Z" fill="#7e2b42" opacity=".35" />
              {/* knot */}
              <rect x="96" y="66" width="28" height="30" rx="9" fill="url(#rb)" />
              <rect x="100" y="70" width="8" height="22" rx="4" fill="#fff" opacity=".18" />
            </motion.svg>
          </div>

          {/* name card */}
          <motion.div
            className="absolute inset-x-0 top-[calc(50%+clamp(70px,10vw,120px))] flex justify-center text-center"
            initial={{ opacity: 0, y: 14 }}
            animate={stage !== 'open' ? { opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.7, ease: E } } : { opacity: 0, y: -10, transition: { duration: 0.5, ease: E } }}
          >
            <Logo size={64} className="text-ink" subClass="text-ink/70" />
          </motion.div>

          <button
            type="button"
            onClick={skip}
            className="eyebrow absolute right-5 top-5 z-10 rounded-full border border-ink/15 bg-alabaster/60 px-4 py-2 !text-ink backdrop-blur"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
