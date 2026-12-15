import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Lamp, Sun, Umbrella } from 'lucide-react';
import { ZONES, p } from '../data/content';
import { useBooking } from '../context/BookingContext';
import { EASE_SILK } from '../utils/motion';

const ICONS = { Sun, Lamp, Umbrella };
const list = Object.values(ZONES);

/** Three spaces as expanding panels. The open one cycles through its real photos. */
export default function Spaces() {
  const [active, setActive] = useState(0);
  const [shot, setShot] = useState(0);
  const { openDrawer } = useBooking();

  useEffect(() => {
    setShot(0);
    const id = setInterval(() => setShot((s) => (s + 1) % list[active].photos.length), 3200);
    return () => clearInterval(id);
  }, [active]);

  return (
    <section id="spaces" className="mx-auto max-w-[1400px] px-5 py-[clamp(64px,8vw,120px)] sm:px-8 lg:px-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">The spaces</p>
          <h2 className="display mt-2 text-[clamp(2.4rem,5.4vw,4.6rem)]">Three rooms, <span className="italic text-berry">one address.</span></h2>
        </div>
        <p className="max-w-[40ch] text-[0.98rem] leading-relaxed text-muted">Use one, or move your guests through all three: welcome on the lawn, dinner under the glass roof, dancing indoors.</p>
      </div>

      <div className="mt-10 flex flex-col gap-3 lg:h-[clamp(520px,70vh,680px)] lg:flex-row">
        {list.map((z, k) => {
          const on = k === active;
          const Icon = ICONS[z.icon];
          return (
            <motion.article
              key={z.id}
              layout
              onMouseEnter={() => setActive(k)}
              onClick={() => setActive(k)}
              transition={{ layout: { duration: 0.8, ease: EASE_SILK } }}
              className={`group relative cursor-pointer overflow-hidden rounded-[22px] bg-ink ${on ? 'h-[clamp(440px,70vh,560px)] lg:h-auto lg:flex-[3.2]' : 'h-[112px] lg:h-auto lg:flex-1'}`}
            >
              <AnimatePresence initial={false}>
                <motion.img
                  key={on ? `${z.id}-${shot}` : z.id}
                  src={p(on ? z.photos[shot] : z.photos[0])}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: on ? 1 : 0.75, scale: 1, transition: { opacity: { duration: 1 }, scale: { duration: 4, ease: 'linear' } } }}
                  exit={{ opacity: 0, transition: { duration: 1 } }}
                />
              </AnimatePresence>
              <div className={`absolute inset-0 transition-colors duration-700 ${on ? 'bg-gradient-to-t from-ink/85 via-ink/20 to-transparent' : 'bg-ink/45'}`} />

              <div className="relative flex h-full flex-col justify-between p-5 text-alabaster sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-alabaster/40 backdrop-blur"><Icon size={17} strokeWidth={1.5} /></span>
                  <span className="eyebrow !text-alabaster/80">0{k + 1}</span>
                </div>
                <div>
                  <h3 className={`display italic leading-[0.95] transition-all duration-700 ${on ? 'text-[clamp(2.2rem,4vw,3.6rem)]' : 'text-[1.7rem] lg:[writing-mode:vertical-rl] lg:rotate-180 lg:text-[2rem]'}`}>{z.label}</h3>
                  <AnimatePresence>
                    {on && (
                      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.6, ease: EASE_SILK } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                        <p className="mt-3 max-w-[46ch] text-[0.95rem] leading-relaxed text-alabaster/85">{z.blurb}</p>
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <span className="rounded-full bg-alabaster/15 px-4 py-2 text-[0.78rem] font-semibold backdrop-blur">{z.capacity}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); openDrawer({ zone: z.id }); }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-alabaster px-4 py-2 text-[0.78rem] font-semibold text-ink transition-colors hover:bg-blush"
                          >
                            Check this space <ArrowUpRight size={14} />
                          </button>
                        </div>
                        <div className="mt-5 flex gap-1.5">
                          {z.photos.map((n, i) => (
                            <span key={n} className={`h-[3px] rounded transition-all duration-500 ${i === shot ? 'w-7 bg-alabaster' : 'w-3 bg-alabaster/35'}`} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
