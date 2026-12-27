/** SpendSmart's own mascot: a smiling coin robot. */
export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M32 12V5" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="5" r="4" fill="#fb7185" />
      <circle cx="32" cy="37" r="25" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
      <rect x="15" y="25" width="34" height="23" rx="11" fill="#fff7ed" />
      <circle cx="25" cy="34" r="3.5" fill="#1e293b" />
      <circle cx="39" cy="34" r="3.5" fill="#1e293b" />
      <circle cx="26.2" cy="32.8" r="1.1" fill="#fff" />
      <circle cx="40.2" cy="32.8" r="1.1" fill="#fff" />
      <path d="M26 41q6 5 12 0" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
