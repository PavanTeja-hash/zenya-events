import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CalendarHeart, Check, Lamp, MessageCircle, Sun, Umbrella, X } from 'lucide-react';
import { ALL_OCCASIONS, SCENES, ZONES, whatsappLink } from '../data/content';
import { useBooking } from '../context/BookingContext';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import MagneticButton from './MagneticButton';
import { EASE_SILK, hideBroken, springDrawer } from '../utils/motion';

const ZONE_ICONS = { Sun, Lamp, Umbrella };

/** Today's date as YYYY-MM-DD in local time (for the date input's min). */
const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const emptyForm = (selection) => ({
  name: '',
  contact: '',
  zone: selection.zone,
  occasion: selection.occasion,
  guests: 60,
  date: '',
});

const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please tell us your name.';
  const c = f.contact.trim();
  const isEmail = /^\S+@\S+\.\S+$/.test(c);
  const isPhone = /^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(c);
  if (!isEmail && !isPhone) e.contact = 'Enter a 10-digit mobile number or an email.';
  if (!f.occasion) e.occasion = 'Pick an occasion.';
  if (!f.date || f.date < todayISO()) e.date = 'Choose a date from today onwards.';
  return e;
};

/**
 * Spring-physics slide-over drawer for booking a walkthrough.
 * Pre-fills space + occasion from the Space Explorer selection each time it opens.
 */
export default function WalkthroughDrawer() {
  const { drawerOpen, closeDrawer, selection } = useBooking();
  const [form, setForm] = useState(() => emptyForm(selection));
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const firstFieldRef = useRef(null);
  const panelRef = useRef(null);

  useLockBodyScroll(drawerOpen);

  // Re-seed the form from the latest selection whenever the drawer opens
  useEffect(() => {
    if (drawerOpen) {
      setForm((f) => ({ ...f, zone: selection.zone, occasion: selection.occasion }));
      setErrors({});
      setSent(null);
      const t = setTimeout(() => firstFieldRef.current?.focus(), 450);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [drawerOpen, selection]);

  // Esc to close + simple focus trap
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = panelRef.current.querySelectorAll('button, [href], input, select, textarea');
        const list = [...nodes].filter((n) => !n.disabled && n.offsetParent !== null);
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, closeDrawer]);

  const update = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      panelRef.current?.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    // In production, POST `form` to your backend or form service here.
    setSent({ ...form });
    setForm(emptyForm(selection));
  };

  // Preview thumbnail for the chosen space (falls back to Engagement for non-explorer occasions)
  const previewScene = SCENES[form.zone][form.occasion] ?? SCENES[form.zone].Engagement;
  const prettyDate = (iso) =>
    new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div key="drawer-root" className="fixed inset-0 z-[90]" initial="closed" animate="open" exit="closed">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[3px]"
            variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
            transition={{ duration: 0.4 }}
            onClick={closeDrawer}
          />

          {/* Panel */}
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            variants={{ closed: { x: '100%' }, open: { x: 0 } }}
            transition={springDrawer}
            className="absolute inset-y-0 right-0 flex w-full max-w-[34rem] flex-col overflow-y-auto border-l border-hairline bg-alabaster"
          >
            {/* Header image strip reflecting the current selection */}
            <div className="relative h-40 shrink-0 overflow-hidden bg-blush sm:h-48">
              <AnimatePresence initial={false}>
                <motion.img
                  key={previewScene.image}
                  src={previewScene.image}
                  alt=""
                  onError={hideBroken}
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: EASE_SILK }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-alabaster via-alabaster/20 to-transparent" />
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close"
                className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-alabaster/80 backdrop-blur transition-colors hover:border-berry hover:text-berry"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 px-6 pb-10 sm:px-10">
              <AnimatePresence mode="wait">
                {!sent ? (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: 0.15, duration: 0.6, ease: EASE_SILK } }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <p className="eyebrow">Book a walkthrough</p>
                    <h2 id="drawer-title" className="display mt-3 text-[2.6rem] italic sm:text-5xl">
                      Let’s plan something <span className="text-berry">lovely.</span>
                    </h2>

                    <form onSubmit={submit} noValidate className="mt-8 space-y-7">
                      {/* Space selector */}
                      <fieldset>
                        <legend className="eyebrow mb-3">Space</legend>
                        <div className="grid grid-cols-3 gap-2">
                          {Object.values(ZONES).map((z) => {
                            const Icon = ZONE_ICONS[z.icon];
                            const active = form.zone === z.id;
                            return (
                              <label
                                key={z.id}
                                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-3 text-center text-[0.72rem] leading-tight font-semibold transition-colors ${
                                  active ? 'border-ink bg-ink text-alabaster' : 'border-hairline text-muted hover:border-berry hover:text-ink'
                                }`}
                              >
                                <input type="radio" name="zone" value={z.id} checked={active} onChange={update('zone')} className="sr-only" />
                                <Icon size={15} strokeWidth={1.6} />
                                {z.short}
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>

                      {/* Occasion */}
                      <div>
                        <label htmlFor="occasion" className="eyebrow">Occasion</label>
                        <select id="occasion" name="occasion" value={form.occasion} onChange={update('occasion')} className="field cursor-pointer">
                          {ALL_OCCASIONS.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                        {errors.occasion && <p className="mt-1.5 text-xs text-berry-deep">{errors.occasion}</p>}
                      </div>

                      {/* Name */}
                      <div>
                        <label htmlFor="name" className="eyebrow">Your name</label>
                        <input
                          ref={firstFieldRef}
                          id="name"
                          name="name"
                          autoComplete="name"
                          value={form.name}
                          onChange={update('name')}
                          placeholder="Ananya Rao"
                          aria-invalid={Boolean(errors.name)}
                          className="field"
                        />
                        {errors.name && <p className="mt-1.5 text-xs text-berry-deep">{errors.name}</p>}
                      </div>

                      {/* Contact */}
                      <div>
                        <label htmlFor="contact" className="eyebrow">Phone or email</label>
                        <input
                          id="contact"
                          name="contact"
                          value={form.contact}
                          onChange={update('contact')}
                          placeholder="98xxx xxxxx or you@email.com"
                          aria-invalid={Boolean(errors.contact)}
                          className="field"
                        />
                        {errors.contact && <p className="mt-1.5 text-xs text-berry-deep">{errors.contact}</p>}
                      </div>

                      {/* Guests slider */}
                      <div>
                        <div className="flex items-baseline justify-between">
                          <label htmlFor="guests" className="eyebrow">Estimated guests</label>
                          <span className="display text-3xl italic text-berry">{form.guests}</span>
                        </div>
                        <input
                          id="guests"
                          name="guests"
                          type="range"
                          min={10}
                          max={150}
                          step={5}
                          value={form.guests}
                          onChange={(e) => update('guests')(Number(e.target.value))}
                          className="mt-3 w-full accent-berry"
                        />
                        <div className="mt-1 flex justify-between text-[0.68rem] text-muted">
                          <span>10</span>
                          <span>{ZONES[form.zone].short}: {ZONES[form.zone].capacity.toLowerCase()}</span>
                          <span>150</span>
                        </div>
                        {form.guests > 120 && (
                          <p className="mt-2 text-xs text-berry-deep">That’s above our ~120 comfort limit, so we’ll talk through options.</p>
                        )}
                      </div>

                      {/* Date */}
                      <div>
                        <label htmlFor="date" className="eyebrow">Preferred date</label>
                        <input
                          id="date"
                          name="date"
                          type="date"
                          min={todayISO()}
                          value={form.date}
                          onChange={update('date')}
                          aria-invalid={Boolean(errors.date)}
                          className="field"
                        />
                        {errors.date && <p className="mt-1.5 text-xs text-berry-deep">{errors.date}</p>}
                      </div>

                      <MagneticButton type="submit" className="w-full" strength={0.2}>
                        Request my walkthrough <ArrowRight size={16} strokeWidth={1.6} />
                      </MagneticButton>
                      <p className="text-center text-xs text-muted">We usually reply within a few hours on WhatsApp or email.</p>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: EASE_SILK }}
                    className="pt-4"
                  >
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-berry text-alabaster"
                    >
                      <Check size={22} strokeWidth={1.8} />
                    </motion.span>
                    <h2 id="drawer-title" className="display mt-6 text-5xl italic">
                      Thank you, {sent.name.trim().split(' ')[0]}.
                    </h2>
                    <p className="mt-4 leading-relaxed text-muted">
                      We’ve pencilled in your enquiry. Our coordinator will reach you at{' '}
                      <span className="font-semibold text-ink">{sent.contact}</span> shortly to fix a walkthrough time.
                    </p>

                    <dl className="mt-8 divide-y divide-hairline border-y border-hairline">
                      {[
                        ['Space', ZONES[sent.zone].label],
                        ['Occasion', sent.occasion],
                        ['Guests', `About ${sent.guests}`],
                        ['Date', prettyDate(sent.date)],
                      ].map(([k, v]) => (
                        <div key={k} className="flex items-baseline justify-between gap-4 py-3.5">
                          <dt className="eyebrow">{k}</dt>
                          <dd className="display text-right text-xl italic">{v}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-8 flex flex-col gap-3">
                      <MagneticButton
                        href={whatsappLink(
                          `Hi Zenya! I'm ${sent.name.trim()}. I just requested a walkthrough for a ${sent.occasion} in the ${ZONES[sent.zone].label} on ${prettyDate(sent.date)} for about ${sent.guests} guests.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        strength={0.2}
                      >
                        <MessageCircle size={16} strokeWidth={1.6} /> Continue on WhatsApp
                      </MagneticButton>
                      <MagneticButton variant="ghost" onClick={closeDrawer} strength={0.2}>
                        <CalendarHeart size={16} strokeWidth={1.6} /> Back to the site
                      </MagneticButton>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
