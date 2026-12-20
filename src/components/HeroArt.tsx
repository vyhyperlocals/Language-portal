/** Decorative illustrations for the home page hero: a stack of books, and a faint Delhi skyline. */
export function BookStack({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 230" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="goldEdge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d98e" />
          <stop offset="1" stopColor="#b58a28" />
        </linearGradient>
        <linearGradient id="navyCover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b3470" />
          <stop offset="1" stopColor="#0d1d44" />
        </linearGradient>
      </defs>
      {/* burgundy book */}
      <rect x="14" y="132" width="318" height="62" rx="7" fill="#7b2230" />
      <rect x="14" y="132" width="318" height="62" rx="7" fill="none" stroke="url(#goldEdge)" strokeWidth="1.5" />
      <rect x="316" y="138" width="26" height="50" rx="3" fill="#f4e9cc" />
      <path d="M320 144h18M320 150h18M320 156h18M320 162h18M320 168h18M320 174h18M320 180h18" stroke="#cdbb8c" strokeWidth="1" />
      <rect x="34" y="132" width="5" height="62" fill="url(#goldEdge)" />
      <rect x="48" y="132" width="3" height="62" fill="url(#goldEdge)" />
      {/* navy book */}
      <rect x="40" y="62" width="288" height="68" rx="7" fill="url(#navyCover)" />
      <rect x="40" y="62" width="288" height="68" rx="7" fill="none" stroke="url(#goldEdge)" strokeWidth="1.5" />
      <rect x="312" y="68" width="26" height="56" rx="3" fill="#f4e9cc" />
      <path d="M316 74h18M316 80h18M316 86h18M316 92h18M316 98h18M316 104h18M316 110h18M316 116h18" stroke="#cdbb8c" strokeWidth="1" />
      <rect x="60" y="62" width="5" height="68" fill="url(#goldEdge)" />
      <rect x="74" y="62" width="3" height="68" fill="url(#goldEdge)" />
      <text x="190" y="108" textAnchor="middle" fontSize="40" fontWeight="700" fill="url(#goldEdge)" style={{ fontFamily: "var(--font-hindi)" }}>
        हिंदी
      </text>
      {/* pen */}
      <g transform="translate(150 28) rotate(-8)">
        <rect x="0" y="0" width="176" height="9" rx="4.5" fill="#101a33" />
        <rect x="118" y="0" width="7" height="9" fill="url(#goldEdge)" />
        <rect x="132" y="0" width="3" height="9" fill="url(#goldEdge)" />
        <path d="M-2 0 L-24 4.5 L-2 9 Z" fill="#c9a24a" />
      </g>
    </svg>
  );
}

export function Skyline({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 900 170" preserveAspectRatio="xMinYMax meet" className={className} aria-hidden="true" fill="currentColor">
      {/* India Gate */}
      <path d="M20 170V80h22v-8h60v8h22v90h-22V120a30 30 0 0 0-60 0v50Z" />
      {/* domed tomb with minarets */}
      <path d="M190 170v-60h200v60h-30v-42a70 70 0 0 0-140 0v42Z" />
      <path d="M290 40a52 52 0 0 1 52 52H238a52 52 0 0 1 52-52Z" />
      <rect x="288" y="18" width="4" height="26" />
      <circle cx="290" cy="16" r="5" />
      <rect x="196" y="70" width="10" height="100" />
      <rect x="374" y="70" width="10" height="100" />
      <circle cx="201" cy="66" r="8" />
      <circle cx="379" cy="66" r="8" />
      {/* fort wall with chhatris */}
      <path d="M430 170V110h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v60Z" />
      <path d="M470 100a14 14 0 0 1 28 0Zm120 0a14 14 0 0 1 28 0Z" />
      {/* lotus-like dome */}
      <path d="M720 170v-48h130v48Z" />
      <path d="M735 122a50 50 0 0 1 100 0Z" />
      <path d="M785 62l6 18h-12Z" />
    </svg>
  );
}
