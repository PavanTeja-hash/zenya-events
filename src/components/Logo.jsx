// Zenya script logo, after the lit sign at the venue: a small flourish, script name, spaced caps below.
export default function Logo({ size = 40, sub = true, className = '', subClass = '' }) {
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`} aria-label="Zenya Events and Spaces">
      <svg width={size * 0.62} height={size * 0.2} viewBox="0 0 62 20" fill="none" aria-hidden="true" className="-mb-[0.12em] opacity-90">
        <path d="M4 15c8-9 17-11 25-6 5 3 9 3 12-1 2-3 0-6-3-5-3 1-2 5 2 6 6 2 12-1 18-7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <span className="font-script" style={{ fontSize: size, lineHeight: 1 }}>Zenya</span>
      {sub && <span className={`mt-[0.15em] font-sans font-semibold uppercase tracking-[0.32em] ${subClass}`} style={{ fontSize: Math.max(8, size * 0.2) }}>Events &amp; Spaces</span>}
    </span>
  );
}
