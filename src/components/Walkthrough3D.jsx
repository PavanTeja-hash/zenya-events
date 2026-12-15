import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { EASE_SILK } from '../utils/motion';

/**
 * Scroll-driven 3D walk through a model of Zenya (illustrative, not to scale):
 * in at the gate, across the lawn past the aisle, under the glass-roofed pergola and into the banquet hall,
 * while the light turns from day to golden hour to night. Tap the + markers for details.
 */
const STEPS = [
  { at: 0.0, title: 'Arrive', note: 'The gate opens straight onto the garden.' },
  { at: 0.14, title: 'The garden lawn', note: '80 seated, 100 standing, trees leaning over the walls.' },
  { at: 0.32, title: 'Covered dining', note: 'A glass roof, hanging greens and round tables.' },
  { at: 0.5, title: 'Indoor banquet', note: '100 seated, 120 standing, air-conditioned.' },
  { at: 0.78, title: 'After dark', note: 'Lights up across the lawn.' },
];
const STOP_LABELS = ['Arrive', 'The garden lawn', 'Covered dining', 'Indoor banquet', 'The stage wall'];

function tierGuess() {
  const small = window.innerWidth < 760, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
  if (small || cores <= 4 || mem <= 4) return small && (cores <= 4 || mem <= 3) ? 'low' : 'medium';
  return 'high';
}

export default function Walkthrough3D() {
  const wrap = useRef(null), stage = useRef(null), api = useRef(null);
  const [load, setLoad] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(0);
  const [prog, setProg] = useState(0);
  const [pins, setPins] = useState([]);
  const [card, setCard] = useState(null);
  const stopsRef = useRef([]);

  useEffect(() => {
    let disposed = false;
    const el = wrap.current;
    let lastP = -1;
    function onScroll() {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const visible = r.top < window.innerHeight && r.bottom > 0;
      if (api.current) { api.current.setVisible(visible); api.current.setProgress(p); }
      if (Math.abs(p - lastP) > 0.004) {
        lastP = p; setProg(p);
        let s = 0; STEPS.forEach((x, i) => { if (p >= x.at) s = i; }); setStep(s);
      }
    }
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || api.current) return;
      io.disconnect();
      try {
        const m = await import('../walk/walk3d.js');
        stopsRef.current = m.STOPS;
        if (disposed) return;
        let last = 0;
        const a = await m.mount(stage.current, {
          tier: new URLSearchParams(window.location.search).get('tier') || tierGuess(),
          onLoad: (v) => setLoad(v),
          onHotspots: (out) => {
            const now = performance.now(); if (now - last < 60) return; last = now;
            setPins(out);
          },
        });
        if (disposed) { a.dispose(); return; }
        api.current = a;
        setReady(true);
        onScroll();
      } catch (err) {
        console.error(err); setFailed(true);
      }
    }, { rootMargin: '150% 0px' });
    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { disposed = true; io.disconnect(); window.removeEventListener('scroll', onScroll); api.current?.dispose(); api.current = null; };
  }, []);

  const jump = (k) => {
    const r = wrap.current.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const y = window.scrollY + r.top + total * (STEPS[k].at + 0.02);
    window.__lenis ? window.__lenis.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <section id="walk" ref={wrap} data-flush className="relative h-[600vh] bg-ink max-md:h-[480vh]">
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas className="absolute inset-0 h-full w-full" />

        <AnimatePresence>
          {!ready && (
            <motion.div exit={{ opacity: 0, transition: { duration: 0.8 } }} className="absolute inset-0 grid place-items-center bg-ink text-alabaster">
              <div className="w-[min(320px,70vw)] text-center">
                <p className="display text-3xl italic">{failed ? 'The 3D walk needs a newer browser.' : 'Opening the gate'}</p>
                {!failed && (
                  <div className="mt-5 h-[2px] w-full overflow-hidden rounded bg-alabaster/15">
                    <div className="h-full bg-blush transition-[width] duration-300" style={{ width: `${Math.round(load * 100)}%` }} />
                  </div>
                )}
                <p className="mt-3 text-[0.72rem] text-alabaster/60">{failed ? 'Scroll on for photos of every space.' : `${Math.round(load * 100)}%`}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-ink/60 to-transparent px-5 pb-20 pt-24 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-[1400px] text-alabaster">
            <p className="eyebrow !text-alabaster/75">Walk through Zenya</p>
            <h2 className="display mt-2 text-[clamp(2rem,4.6vw,3.8rem)] [text-shadow:0_2px_24px_rgba(0,0,0,.35)]">From the gate <span className="italic text-blush">to the last dance.</span></h2>
          </div>
        </div>

        {ready && pins.map((pn) => (
          <button
            key={pn.i}
            type="button"
            onClick={() => setCard(pn.i)}
            className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${pn.vis ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            style={{ left: pn.x, top: pn.y }}
            aria-label={`About ${STOP_LABELS[pn.i]}`}
          >
            <span className="relative grid h-10 w-10 place-items-center rounded-full bg-alabaster/90 text-ink shadow-petal backdrop-blur">
              <span className="absolute inset-0 animate-ping rounded-full bg-alabaster/50" />
              <Plus size={18} className="relative" />
            </span>
            <span className="absolute left-1/2 top-12 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/70 px-3 py-1 text-[0.7rem] font-semibold text-alabaster backdrop-blur">{STOP_LABELS[pn.i]}</span>
          </button>
        ))}

        <AnimatePresence>
          {card !== null && stopsRef.current[card] && (
            <motion.div
              key={card}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.45, ease: EASE_SILK }}
              className="absolute right-5 top-[30%] z-20 w-[min(340px,calc(100vw-40px))] rounded-[20px] border border-alabaster/20 bg-ink/75 p-6 text-alabaster shadow-petal backdrop-blur-xl sm:right-8"
            >
              <button type="button" onClick={() => setCard(null)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full hover:bg-alabaster/10" aria-label="Close"><X size={16} /></button>
              <p className="eyebrow !text-blush/80">Zenya</p>
              <p className="display mt-1 text-[1.9rem] italic">{stopsRef.current[card].label}</p>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-alabaster/80">{stopsRef.current[card].text}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 via-ink/30 to-transparent px-5 pb-7 pt-24 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-4 text-alabaster md:flex-row md:items-end md:justify-between">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EASE_SILK }}>
                <p className="eyebrow !text-blush">{String(step + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</p>
                <p className="display mt-1 text-[clamp(1.8rem,3.6vw,2.9rem)] italic">{STEPS[step].title}</p>
                <p className="text-[0.92rem] text-alabaster/80">{STEPS[step].note}</p>
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-auto">
              <div className="flex gap-1.5">
                {STEPS.map((s, k) => {
                  const end = STEPS[k + 1]?.at ?? 1;
                  const fill = Math.min(1, Math.max(0, (prog - s.at) / (end - s.at)));
                  return (
                    <button key={s.title} type="button" onClick={() => jump(k)} className="group flex flex-col items-start gap-2 py-2" aria-label={`Go to ${s.title}`}>
                      <span className="relative block h-[3px] w-[clamp(42px,8vw,84px)] overflow-hidden rounded bg-alabaster/20">
                        <span className="absolute inset-y-0 left-0 bg-blush" style={{ width: `${fill * 100}%` }} />
                      </span>
                      <span className={`hidden text-[0.64rem] font-semibold uppercase tracking-label sm:block ${k === step ? 'text-alabaster' : 'text-alabaster/55 group-hover:text-alabaster'}`}>{s.title.replace('The ', '')}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 text-[0.7rem] text-alabaster/60">Scroll to walk · tap + for details · illustrative model</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
