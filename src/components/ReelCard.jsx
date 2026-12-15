import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useCursor } from '../context/CursorContext';

/**
 * Vertical 9:16 reel.
 * - Muted autoplay while in view; pauses off-screen to save bandwidth
 * - Play/pause + sound controls; only one reel has sound at a time (parent-managed)
 * - Respects a manual pause: scrolling back into view won't override it
 */
export default function ReelCard({ reel, index, muted, onToggleSound }) {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const { bind } = useCursor();
  const inView = useInView(ref, { amount: 0.45 });
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  // Sync muted prop → element (React's `muted` attribute is not reactive)
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  // Autoplay in view, pause out of view
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (inView && !userPaused) {
      v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      v.pause();
      setPlaying(false);
    }
  }, [inView, userPaused]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      setUserPaused(true);
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }}
      className={`relative w-[70vw] shrink-0 snap-center sm:w-[42vw] lg:w-auto ${reel.offset}`}
    >
      <div className="group relative aspect-[9/16] overflow-hidden bg-ink" {...bind(playing ? 'Pause Moment' : 'Play Moment')}>
        <video
          ref={videoRef}
          className="h-full w-full object-cover transition-transform duration-[1.4s] ease-silk group-hover:scale-[1.04]"
          poster={reel.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={reel.title}
        >
          <source src={reel.src} type="video/mp4" />
        </video>

        {/* Tap anywhere to play / pause */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? `Pause reel: ${reel.title}` : `Play reel: ${reel.title}`}
          className="absolute inset-0 [@media(hover:hover)]:cursor-none"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/20" />

        <span className="pointer-events-none absolute left-4 top-4 text-[0.62rem] font-semibold uppercase tracking-label text-alabaster/90">
          {reel.occasion}
        </span>

        {/* Controls */}
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-alabaster/40 bg-ink/30 text-alabaster backdrop-blur transition-colors hover:bg-alabaster hover:text-ink"
          >
            {playing ? <Pause size={15} strokeWidth={1.6} /> : <Play size={15} strokeWidth={1.6} className="translate-x-[1px]" />}
          </button>
          <button
            type="button"
            onClick={() => onToggleSound(reel.id)}
            aria-label={muted ? 'Turn sound on' : 'Mute'}
            aria-pressed={!muted}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-alabaster/40 bg-ink/30 text-alabaster backdrop-blur transition-colors hover:bg-alabaster hover:text-ink"
          >
            {muted ? <VolumeX size={15} strokeWidth={1.6} /> : <Volume2 size={15} strokeWidth={1.6} />}
          </button>
        </div>

        {/* Live indicator */}
        <span
          className={`pointer-events-none absolute right-4 top-4 h-2 w-2 rounded-full transition-colors ${playing ? 'bg-berry' : 'bg-alabaster/40'}`}
          aria-hidden="true"
        />
      </div>

      <p className="display mt-4 text-[1.45rem] italic leading-tight">{reel.title}</p>
    </motion.article>
  );
}
