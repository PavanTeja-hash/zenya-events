import Logo from './Logo.jsx';
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone, Sparkles } from 'lucide-react';
import { VENUE, p, whatsappLink } from '../data/content';
import { useBooking } from '../context/BookingContext';
import MaskedText from './MaskedText';
import MagneticButton from './MagneticButton';
import ParallaxImage from './ParallaxImage';

/** Visit / footer: an evening photo band, an invitation panel, details, and the big wordmark on top of the base line. */
export default function Footer() {
  const { openDrawer } = useBooking();

  return (
    <footer id="visit" className="relative overflow-hidden bg-silk">
      <div className="relative">
        <ParallaxImage src={p(30)} alt="An evening stage lit with string lights at Zenya" aspect="aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]" speed={70} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/0 via-ink/35 to-ink/90" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1400px] px-5 pb-28 sm:px-8 lg:px-12 lg:pb-36">
          <MaskedText className="display text-[3.1rem] text-alabaster [text-shadow:0_2px_24px_rgba(36,17,23,0.55)] sm:text-7xl lg:text-[6.2rem]" lines={['Come see it', <em key="c">before you book.</em>]} />
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-16 max-w-[1400px] px-5 sm:px-8 lg:-mt-20 lg:px-12">
        <div className="grid gap-8 rounded-[24px] border border-hairline bg-alabaster p-7 shadow-petal sm:p-10 lg:grid-cols-12 lg:items-center lg:p-14">
          <div className="lg:col-span-6">
            <p className="eyebrow">Visit</p>
            <p className="display mt-3 text-3xl italic leading-snug sm:text-[2.4rem]">Walk the lawn, sit in the hall, picture the day. Rental starts at {VENUE.startingRent} per function.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end">
            <MagneticButton onClick={() => openDrawer()}>Plan your event</MagneticButton>
            <MagneticButton variant="ghost" href={whatsappLink('Hi Zenya! I’d love to visit and hear about hosting a celebration with you.')} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} strokeWidth={1.6} /> WhatsApp us
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* wordmark first, details below */}
      <div className="mx-auto max-w-[1400px] px-5 pt-[clamp(48px,7vw,96px)] sm:px-8 lg:px-12">
        <div className="text-center">
          <div className="select-none text-berry"><Logo size="clamp(7.5rem, 33vw, 27rem)" sub={false} className="pb-[0.26em]" /></div>
          <p className="eyebrow mt-3">Events &amp; Spaces · Since {VENUE.since}</p>
        </div>

        <div className="mt-[clamp(36px,5vw,64px)] grid gap-10 border-y border-hairline py-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-hairline">
          <div className="md:pr-10">
            <p className="eyebrow flex items-center gap-2"><MapPin size={13} strokeWidth={1.6} className="text-berry" /> Address</p>
            <address className="mt-4 not-italic leading-relaxed text-muted">
              {VENUE.addressLines.map((l) => <span key={l} className="block text-[0.95rem]">{l}</span>)}
            </address>
            <a href={VENUE.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-4 text-sm">Get directions <ArrowUpRight size={14} strokeWidth={1.6} /></a>
          </div>
          <div className="md:px-10">
            <p className="eyebrow flex items-center gap-2"><Sparkles size={13} strokeWidth={1.6} className="text-berry" /> Spaces</p>
            <ul className="mt-4 space-y-2.5 text-[0.95rem] text-muted">
              <li>Garden lawn · 80 seated, 100 floating</li>
              <li>Indoor banquet · 100 seated, 120 floating</li>
              <li>Covered dining, service kitchen, one room</li>
            </ul>
          </div>
          <div className="md:pl-10">
            <p className="eyebrow flex items-center gap-2"><Phone size={13} strokeWidth={1.6} className="text-berry" /> Contact</p>
            <ul className="mt-4 space-y-3 text-[0.95rem]">
              <li><a href={VENUE.phoneHref} className="text-link whitespace-nowrap"><Phone size={14} strokeWidth={1.6} /> {VENUE.phoneDisplay}</a></li>
              <li><a href={whatsappLink('Hi Zenya!')} target="_blank" rel="noopener noreferrer" className="text-link"><MessageCircle size={14} strokeWidth={1.6} /> WhatsApp</a></li>
              <li><a href={`mailto:${VENUE.email}`} className="text-link break-all"><Mail size={14} strokeWidth={1.6} /> {VENUE.email}</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 py-7 text-xs text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {VENUE.name} · JP Nagar, Bengaluru</p>
          <a href="#top" className="text-link">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
