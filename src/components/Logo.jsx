// Zenya script logo, after the lit sign at the venue: a small flourish, script name, spaced caps below.
// size: number (px) or any CSS length such as 'clamp(...)'. Everything inside scales in em.
export default function Logo({ size = 40, sub = true, className = '', subClass = '' }) {
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`} style={{ fontSize: size }} aria-label="Zenya Events and Spaces">
      <svg viewBox="0 0 62 20" fill="none" aria-hidden="true" className="-mb-[0.12em] opacity-90" style={{ width: '0.62em', height: '0.2em' }}>
        <path d="M4 15c8-9 17-11 25-6 5 3 9 3 12-1 2-3 0-6-3-5-3 1-2 5 2 6 6 2 12-1 18-7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <span className="font-script" style={{ fontSize: '1em', lineHeight: 1.05, paddingInline: '0.08em' }}>Zenya</span>
      {sub && <span className={`mt-[0.15em] font-sans font-semibold uppercase tracking-[0.32em] ${subClass}`} style={{ fontSize: 'max(8px, 0.2em)' }}>Events &amp; Spaces</span>}
    </span>
  );
}
