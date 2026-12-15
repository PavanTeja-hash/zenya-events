import { useState } from 'react';
import { Instagram } from 'lucide-react';
import { REELS, VENUE } from '../data/content';
import MaskedText from './MaskedText';
import ReelCard from './ReelCard';

/**
 * Staggered strip of vertical reels.
 * Scroll-snaps horizontally on small screens; staggered 4-up on desktop.
 * Holds which reel (if any) has sound so only one plays audio at a time.
 */
export default function ReelShowcase() {
  const [soundId, setSoundId] = useState(null);
  const toggleSound = (id) => setSoundId((cur) => (cur === id ? null : id));

  return (
    <section aria-labelledby="reels-title" className="relative bg-silk pb-28 pt-24 lg:pb-40">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-8 border-b border-hairline pb-10 md:flex-row md:items-end">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span className="text-berry">03</span>
              <span className="h-px w-8 bg-hairline" aria-hidden="true" />
              Reel Highlights
            </p>
            <MaskedText
              className="display mt-6 text-[2.6rem] sm:text-6xl"
              lines={[<span key="r" id="reels-title">Little films from</span>, <em key="b" className="text-berry">big nights.</em>]}
            />
          </div>
          <a href={VENUE.instagram} target="_blank" rel="noopener noreferrer" className="text-link w-fit text-sm">
            <Instagram size={15} strokeWidth={1.6} /> Follow {VENUE.instagramHandle}
          </a>
        </div>

        <div className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:px-0 lg:pb-0">
          {REELS.map((reel, i) => (
            <ReelCard key={reel.id} reel={reel} index={i} muted={soundId !== reel.id} onToggleSound={toggleSound} />
          ))}
        </div>
      </div>
    </section>
  );
}
