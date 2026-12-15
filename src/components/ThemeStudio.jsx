import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { Heart, RotateCcw, Send, X } from 'lucide-react';
import { STUDIO, p, t, whatsappLink } from '../data/content';
import { EASE_SILK } from '../utils/motion';

/**
 * Theme studio: swipe through real setups done at Zenya, by occasion.
 * Swipe right (or tap the heart) to keep a look; your picks gather into a moodboard you can send on WhatsApp.
 */
function Card({ n, top, depth, onSwipe }) {
  const x = useMotionValue(0);
  const rot = useTransform(x, [-260, 260], [-14, 14]);
  const keep = useTransform(x, [30, 140], [0, 1]);
  const pass = useTransform(x, [-140, -30], [1, 0]);

  const fling = (dir) => {
    animate(x, dir * (window.innerWidth * 0.9), { duration: 0.45, ease: [0.4, 0, 1, 1] });
    setTimeout(() => onSwipe(dir), 180);
  };

  return (
    <motion.div
      className="absolute inset-0 select-none overflow-hidden rounded-[26px] bg-blush shadow-petal will-change-transform"
      style={top ? { x, rotate: rot, zIndex: 10 } : { zIndex: 10 - depth }}
      initial={{ scale: 0.92, y: 24, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.045, y: depth * 16, opacity: depth > 2 ? 0 : 1 }}
      transition={{ duration: 0.55, ease: EASE_SILK }}
      drag={top ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (info.offset.x > 110 || info.velocity.x > 600) fling(1);
        else if (info.offset.x < -110 || info.velocity.x < -600) fling(-1);
      }}
      data-fling={top ? '' : undefined}
      ref={(el) => { if (el && top) el.__fling = fling; }}
    >
      <img src={p(n)} alt="A setup hosted at Zenya" draggable="false" className="pointer-events-none h-full w-full object-cover" />
      {top && (
        <>
          <motion.span style={{ opacity: keep }} className="absolute left-5 top-5 rotate-[-8deg] rounded-full border-2 border-alabaster bg-berry/80 px-4 py-1.5 text-sm font-bold uppercase tracking-label text-alabaster">Keep</motion.span>
          <motion.span style={{ opacity: pass }} className="absolute right-5 top-5 rotate-[8deg] rounded-full border-2 border-alabaster bg-ink/70 px-4 py-1.5 text-sm font-bold uppercase tracking-label text-alabaster">Next</motion.span>
        </>
      )}
    </motion.div>
  );
}

export default function ThemeStudio() {
  const [cat, setCat] = useState(STUDIO[0].id);
  const [idx, setIdx] = useState(0);
  const [board, setBoard] = useState([]);
  const items = useMemo(() => STUDIO.find((s) => s.id === cat).items, [cat]);
  const left = items.slice(idx, idx + 3);
  const label = STUDIO.find((s) => s.id === cat).label;

  const swipe = (dir) => {
    const n = items[idx];
    if (dir > 0 && n !== undefined && !board.some((b) => b.n === n)) setBoard((b) => [...b, { n, cat: label }]);
    setIdx((i) => i + 1);
  };
  const tapFling = (dir) => {
    const top = document.querySelector('#studio [data-fling]');
    if (top && top.__fling) top.__fling(dir); else swipe(dir);
  };
  const pick = (id) => { setCat(id); setIdx(0); };

  const msg = `Hi Zenya! I've been looking at setups on your website and I love these looks:\n${board.map((b, i) => `${i + 1}. ${b.cat} (photo ${b.n})`).join('\n')}\nCan we plan something like this?`;

  return (
    <section id="studio" className="relative overflow-hidden bg-blush/60 py-[clamp(64px,8vw,120px)]">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-12">
        <div className="flex flex-col">
          <p className="eyebrow">Theme studio</p>
          <h2 className="display mt-2 text-[clamp(2.4rem,5.4vw,4.6rem)]">Swipe through <span className="italic text-berry">real parties.</span></h2>
          <p className="mt-4 max-w-[44ch] text-[0.98rem] leading-relaxed text-muted">
            Every card is a setup that actually happened here. Swipe right to keep a look, left to see the next. Then send your moodboard to the team and they will plan around it.
          </p>

          <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Occasion">
            {STUDIO.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={s.id === cat}
                onClick={() => pick(s.id)}
                className={`rounded-full border px-4 py-2.5 text-[0.8rem] font-semibold transition-colors ${s.id === cat ? 'border-ink bg-ink text-alabaster' : 'border-hairline bg-alabaster/70 text-muted hover:border-berry hover:text-ink'}`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* moodboard */}
          <div className="mt-auto pt-8">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Your moodboard · {board.length}</p>
              {board.length > 0 && <button type="button" onClick={() => setBoard([])} className="text-[0.75rem] text-muted underline-offset-4 hover:text-ink hover:underline">Clear</button>}
            </div>
            <div className="mt-3 flex min-h-[84px] flex-wrap gap-2 rounded-2xl border border-dashed border-hairline bg-alabaster/60 p-3">
              <AnimatePresence>
                {board.length === 0 && (
                  <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="self-center px-2 text-[0.82rem] text-muted">Looks you keep will land here.</motion.p>
                )}
                {board.map((b) => (
                  <motion.button
                    key={b.n}
                    type="button"
                    layout
                    initial={{ scale: 0, rotate: -12 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                    onClick={() => setBoard((x) => x.filter((y) => y.n !== b.n))}
                    className="group relative h-[60px] w-[60px] overflow-hidden rounded-xl shadow-petal"
                    aria-label="Remove from moodboard"
                  >
                    <img src={t(b.n)} alt="" className="h-full w-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-ink/50 text-alabaster opacity-0 transition-opacity group-hover:opacity-100"><X size={16} /></span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
            <a
              href={board.length ? whatsappLink(msg) : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={!board.length}
              className={`mt-4 inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[0.85rem] font-semibold transition-colors ${board.length ? 'bg-berry text-alabaster hover:bg-berry-deep' : 'pointer-events-none bg-ink/10 text-muted'}`}
            >
              <Send size={15} /> Send my moodboard on WhatsApp
            </a>
          </div>
        </div>

        {/* the deck */}
        <div className="flex flex-col items-center">
          <div className="relative aspect-[4/5] w-full max-w-[460px] touch-pan-y">
            <AnimatePresence>
              {left.length === 0 ? (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 grid place-items-center rounded-[26px] border border-dashed border-hairline bg-alabaster/70 p-8 text-center">
                  <div>
                    <p className="display text-3xl italic">That's every {label.toLowerCase()} look.</p>
                    <button type="button" onClick={() => setIdx(0)} className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink px-5 py-2.5 text-[0.8rem] font-semibold hover:bg-ink hover:text-alabaster"><RotateCcw size={14} /> Start again</button>
                  </div>
                </motion.div>
              ) : (
                left.map((n, d) => <Card key={`${cat}-${n}`} n={n} top={d === 0} depth={d} onSwipe={swipe} />).reverse()
              )}
            </AnimatePresence>
          </div>
          <div className="mt-7 flex items-center gap-5">
            <button type="button" onClick={() => tapFling(-1)} disabled={!left.length} className="grid h-14 w-14 place-items-center rounded-full border border-hairline bg-alabaster text-ink shadow-petal transition-transform hover:scale-105 active:scale-95 disabled:opacity-40" aria-label="Next look"><X size={22} strokeWidth={1.6} /></button>
            <span className="eyebrow">{Math.min(idx + 1, items.length)} / {items.length}</span>
            <button type="button" onClick={() => tapFling(1)} disabled={!left.length} className="grid h-14 w-14 place-items-center rounded-full bg-berry text-alabaster shadow-petal transition-transform hover:scale-105 active:scale-95 disabled:opacity-40" aria-label="Keep this look"><Heart size={22} strokeWidth={1.6} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
