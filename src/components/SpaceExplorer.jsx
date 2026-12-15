import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight, Lamp, Sun } from 'lucide-react';
import { OCCASIONS, SCENES, ZONES } from '../data/content';
import { useBooking } from '../context/BookingContext';
import MaskedText from './MaskedText';
import MagneticButton from './MagneticButton';
import { EASE_SILK, hideBroken } from '../utils/motion';

const ZONE_ICONS = { Sun, Lamp };

/**
 * Sticky split-screen space explorer.
 * Left: pinned controls (space toggle + occasion index).
 * Right: full-bleed visuals, specs and spatial notes that cross-fade
 *        with AnimatePresence whenever the selection changes.
 * The selection lives in BookingContext so the walkthrough drawer is pre-filled.
 */
export default function SpaceExplorer() {
  const { selection, setSelection, openDrawer } = useBooking();
  const { zone, occasion } = selection;
  const scene = SCENES[zone][occasion];
  const space = ZONES[zone];
  const key = `${zone}-${occasion}`;

  return (
    <section id="spaces" className="relative scroll-mt-16 bg-silk">
      <div className="mx-auto grid max-w-[1600px] lg:grid-cols-12">
        {/* ================= Left: pinned controls ================= */}
        <div className="px-5 pb-12 pt-20 sm:px-8 lg:col-span-5 lg:py-28 lg:pl-12 lg:pr-14 xl:pl-20">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow flex items-center gap-3">
              <span className="text-berry">01</span>
              <span className="h-px w-8 bg-hairline" aria-hidden="true" />
              Spaces &amp; Occasions
            </p>

            <MaskedText
              className="display mt-6 text-[2.9rem] sm:text-6xl xl:text-[4.6rem]"
              lines={['Two rooms,', <em key="m" className="text-berry">a hundred moods.</em>]}
            />

            {/* ---- Space toggle (shared-layout highlight) ---- */}
            <LayoutGroup id="zone-toggle">
              <div role="radiogroup" aria-label="Choose a space" className="mt-10 grid grid-cols-2 rounded-full border border-hairline bg-alabaster p-1">
                {Object.values(ZONES).map((z) => {
                  const Icon = ZONE_ICONS[z.icon];
                  const active = z.id === zone;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelection((s) => ({ ...s, zone: z.id }))}
                      className={`relative flex items-center justify-center gap-2 rounded-full px-3 py-3 text-[0.8rem] font-semibold transition-colors duration-300 sm:text-sm ${
                        active ? 'text-alabaster' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="zone-pill"
                          className="absolute inset-0 rounded-full bg-ink"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <Icon size={15} strokeWidth={1.6} className="relative" />
                      <span className="relative">{z.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <AnimatePresence mode="wait">
              <motion.p
                key={zone}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4, ease: EASE_SILK }}
                className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted"
              >
                {space.blurb}
              </motion.p>
            </AnimatePresence>

            {/* ---- Occasion index (editorial list, not pills) ---- */}
            <div id="occasions" className="mt-10 scroll-mt-28">
              <p className="eyebrow mb-2">Choose an occasion</p>
              <LayoutGroup id="occasion-index">
                <ul role="radiogroup" aria-label="Choose an occasion" className="border-t border-hairline">
                  {OCCASIONS.map((o, i) => {
                    const active = o === occasion;
                    return (
                      <li key={o} className="border-b border-hairline">
                        <button
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSelection((s) => ({ ...s, occasion: o }))}
                          className="group relative flex w-full items-baseline gap-5 py-4 text-left"
                        >
                          <span className={`eyebrow w-6 transition-colors ${active ? '!text-berry' : ''}`}>0{i + 1}</span>
                          <span
                            className={`display text-[1.9rem] italic transition-all duration-500 ease-silk sm:text-[2.2rem] ${
                              active ? 'translate-x-2 text-berry' : 'text-ink/70 group-hover:translate-x-1 group-hover:text-ink'
                            }`}
                          >
                            {o}
                          </span>
                          {active && (
                            <motion.span
                              layoutId="occasion-mark"
                              className="absolute -left-0 bottom-[-1px] h-px w-full bg-berry"
                              transition={{ type: 'spring', stiffness: 300, damping: 34 }}
                            />
                          )}
                          <ArrowUpRight
                            size={18}
                            strokeWidth={1.4}
                            className={`ml-auto self-center transition-all duration-500 ${
                              active ? 'rotate-45 text-berry opacity-100' : 'opacity-0 group-hover:opacity-60'
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </LayoutGroup>
            </div>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <MagneticButton variant="ink" onClick={() => openDrawer()}>
                Walk through this setup
              </MagneticButton>
              <p className="text-xs leading-relaxed text-muted">
                We’ll pre-fill <span className="font-semibold text-ink">{occasion}</span> in the{' '}
                <span className="font-semibold text-ink">{space.short}</span>.
              </p>
            </div>
          </div>
        </div>

        {/* ================= Right: cross-fading visuals ================= */}
        <div className="relative lg:col-span-7 lg:border-l lg:border-hairline">
          {/* Full-bleed visual stage */}
          <div className="relative h-[68svh] overflow-hidden bg-blush lg:h-[92vh]">
            <AnimatePresence initial={false}>
              <motion.img
                key={key}
                src={scene.image}
                alt={`${occasion} set up in the ${space.label}`}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 0.9, ease: 'easeInOut' }, scale: { duration: 1.8, ease: EASE_SILK } }}
                onError={hideBroken}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />

            {/* Caption over the image */}
            <div className="absolute inset-x-0 bottom-0 p-6 pr-36 sm:p-10 sm:pr-52 lg:pr-60">
              <AnimatePresence mode="wait">
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.55, ease: EASE_SILK }}
                  className="max-w-xl"
                >
                  <p className="text-[0.68rem] font-semibold uppercase tracking-label text-alabaster/80">
                    {space.label} · {occasion}
                  </p>
                  <h3 className="display mt-3 text-[2.4rem] italic text-alabaster sm:text-6xl">{scene.headline}</h3>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Overlapping detail photograph */}
          <div className="relative px-5 sm:px-10">
            <AnimatePresence mode="wait">
              <motion.figure
                key={key + '-detail'}
                initial={{ opacity: 0, y: 30, rotate: 2 }}
                animate={{ opacity: 1, y: 0, rotate: 2 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.7, ease: EASE_SILK }}
                className="absolute -top-32 right-5 z-10 w-28 border-[5px] border-alabaster bg-alabaster shadow-petal sm:-top-36 sm:right-10 sm:w-36 lg:-top-48 lg:w-44"
              >
                <img src={scene.detail} alt="" loading="lazy" onError={hideBroken} className="aspect-[4/5] w-full object-cover" />
              </motion.figure>
            </AnimatePresence>

            {/* Specs ribbon */}
            <AnimatePresence mode="wait">
              <motion.dl
                key={key + '-specs'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="grid grid-cols-2 gap-y-8 border-b border-hairline pb-10 pt-12 sm:pt-16 md:grid-cols-4 md:divide-x md:divide-hairline"
              >
                {[
                  ['Capacity', space.capacity],
                  ['Ideal guests', scene.guests],
                  ['Footprint', space.area],
                  ['Best timing', scene.timing],
                ].map(([label, value], i) => (
                  <div key={label} className={`pr-4 ${i > 0 ? 'md:pl-6' : ''}`}>
                    <dt className="eyebrow">{label}</dt>
                    <dd className="display mt-2 text-[1.7rem] italic leading-tight sm:text-3xl">{value}</dd>
                  </div>
                ))}
              </motion.dl>
            </AnimatePresence>

            {/* Spatial notes */}
            <div className="grid gap-10 py-12 md:grid-cols-12 lg:py-16">
              <div className="md:col-span-4">
                <p className="eyebrow">Spatial notes</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={key + '-layout'}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE_SILK }}
                    className="display mt-3 text-2xl italic text-berry"
                  >
                    {scene.layout}
                  </motion.p>
                </AnimatePresence>
              </div>
              <AnimatePresence mode="wait">
                <motion.ol
                  key={key + '-notes'}
                  initial="hidden"
                  animate="show"
                  exit={{ opacity: 0 }}
                  variants={{ show: { transition: { staggerChildren: 0.08 } } }}
                  className="space-y-6 md:col-span-8"
                >
                  {scene.notes.map((n, i) => (
                    <motion.li
                      key={n}
                      variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_SILK } } }}
                      className="flex gap-5 border-b border-hairline pb-6 last:border-0"
                    >
                      <span className="display text-xl italic text-berry">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-[0.95rem] leading-relaxed text-muted">{n}</span>
                    </motion.li>
                  ))}
                </motion.ol>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
