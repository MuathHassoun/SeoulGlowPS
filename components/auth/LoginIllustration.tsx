// Original SeoulGlow illustration for the returning-customer experience.
export default function LoginIllustration() {
  return (
    <svg viewBox="0 0 640 560" className="h-auto w-full scale-[1.1]" role="img" aria-label="SeoulGlow skincare collection">
      <defs>
        <linearGradient id="loginGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--surface)" />
          <stop offset="1" stopColor="var(--rose-blush)" />
        </linearGradient>
      </defs>

      <circle cx="333" cy="265" r="216" fill="var(--rose-blush)" opacity="0.28" />
      <path d="M114 452V259a205 205 0 0 1 410 0v193" fill="var(--surface)" opacity="0.55" />
      <path d="M132 452V260a187 187 0 0 1 374 0v192" fill="none" stroke="var(--divider)" strokeWidth="2" />
      <ellipse cx="327" cy="474" rx="205" ry="27" fill="var(--rose-blush)" opacity="0.56" />

      {/* Botanical stems */}
      <g fill="none" stroke="var(--primary)" strokeLinecap="round" strokeWidth="2.5" opacity="0.8">
        <path d="M125 434c18-71 39-117 81-158" />
        <path d="M128 414c-29-26-42-54-43-83 33 17 47 40 48 70" />
        <path d="M149 370c-2-31 9-57 35-79 9 33 1 55-24 77" />
        <path d="M514 439c-10-54-28-88-62-116" />
        <path d="M504 410c22-20 30-42 29-67-25 13-37 33-36 57" />
      </g>
      <g fill="var(--dusty-rose)">
        <ellipse cx="91" cy="321" rx="12" ry="26" transform="rotate(-38 91 321)" />
        <ellipse cx="169" cy="303" rx="11" ry="24" transform="rotate(34 169 303)" />
        <ellipse cx="529" cy="344" rx="10" ry="22" transform="rotate(38 529 344)" />
      </g>

      {/* Serum bottle */}
      <rect x="269" y="137" width="116" height="48" rx="13" fill="var(--primary)" />
      <rect x="287" y="113" width="80" height="29" rx="8" fill="var(--primary-hover)" />
      <rect x="302" y="80" width="50" height="39" rx="9" fill="var(--text)" />
      <path d="M320 80V53c0-12 18-12 18 0v27" fill="none" stroke="var(--text)" strokeWidth="5" />
      <rect x="248" y="177" width="158" height="239" rx="31" fill="url(#loginGlass)" stroke="var(--divider)" strokeWidth="3" />
      <path d="M267 200c8-11 19-15 32-15v194c-19-4-29-15-32-34z" fill="var(--surface)" opacity="0.7" />
      <rect x="267" y="251" width="120" height="105" rx="12" fill="var(--surface)" opacity="0.88" />
      <text x="327" y="287" textAnchor="middle" fill="var(--primary)" fontFamily="Georgia, serif" fontSize="17" letterSpacing="1.2">SEOULGLOW</text>
      <path d="M327 303c-9 13-14 20-14 28a14 14 0 0 0 28 0c0-8-5-15-14-28z" fill="var(--dusty-rose)" />
      <text x="327" y="347" textAnchor="middle" fill="var(--muted)" fontFamily="Arial, sans-serif" fontSize="8" letterSpacing="1.5">RADIANCE SERUM</text>

      {/* Cream jar */}
      <rect x="424" y="333" width="92" height="78" rx="20" fill="var(--rose-blush)" stroke="var(--divider)" strokeWidth="2" />
      <rect x="418" y="319" width="104" height="24" rx="9" fill="var(--surface)" stroke="var(--divider)" strokeWidth="2" />
      <path d="M438 368h64" stroke="var(--surface)" strokeWidth="2" opacity="0.9" />
      <text x="470" y="389" textAnchor="middle" fill="var(--primary)" fontFamily="Georgia, serif" fontSize="10" letterSpacing="1">SEOUL</text>

      {/* Soft glints */}
      <g fill="var(--primary)">
        <path d="M201 190l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" />
        <path d="M446 207l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" />
        <path d="M213 393l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        <circle cx="223" cy="249" r="3" />
        <circle cx="432" cy="278" r="3" />
      </g>
    </svg>
  );
}
