// Original SeoulGlow illustration for the new-customer experience.
export default function SignupIllustration() {
  return (
    <svg viewBox="0 0 780 560" className="h-auto w-full scale-[1.14]" role="img" aria-label="A curated SeoulGlow skincare gift set">
      <defs>
        <linearGradient id="signupBottle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--surface)" />
          <stop offset="1" stopColor="var(--rose-blush)" />
        </linearGradient>
        <linearGradient id="signupBox" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--rose-blush)" />
          <stop offset="1" stopColor="var(--dusty-rose)" />
        </linearGradient>
      </defs>

      <circle cx="392" cy="257" r="230" fill="var(--rose-blush)" opacity="0.24" />
      <path d="M142 432V243a243 243 0 0 1 486 0v189" fill="var(--surface)" opacity="0.48" />
      <path d="M160 432V244a225 225 0 0 1 450 0v188" fill="none" stroke="var(--divider)" strokeWidth="2" />
      <ellipse cx="391" cy="468" rx="246" ry="32" fill="var(--rose-blush)" opacity="0.65" />

      {/* Gift box */}
      <path d="M180 335h421v116H180z" fill="url(#signupBox)" />
      <path d="M165 319h451v34H165z" fill="var(--primary)" />
      <path d="M366 319h51v132h-51z" fill="var(--surface)" opacity="0.82" />
      <path d="M390 318c-57-8-84-28-66-49 17-19 51 3 66 49zm2 0c57-8 84-28 66-49-17-19-51 3-66 49z" fill="none" stroke="var(--primary-hover)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="332" y="363" width="120" height="55" rx="8" fill="var(--surface)" opacity="0.9" />
      <text x="392" y="386" textAnchor="middle" fill="var(--primary)" fontFamily="Georgia, serif" fontSize="13" letterSpacing="1.2">A LITTLE GLOW</text>
      <text x="392" y="405" textAnchor="middle" fill="var(--muted)" fontFamily="Arial, sans-serif" fontSize="8" letterSpacing="1.5">SEOULGLOW</text>

      {/* Tall toner bottle */}
      <rect x="215" y="196" width="98" height="125" rx="21" fill="url(#signupBottle)" stroke="var(--divider)" strokeWidth="2" />
      <rect x="235" y="172" width="58" height="29" rx="8" fill="var(--primary)" />
      <rect x="246" y="157" width="36" height="18" rx="4" fill="var(--primary-hover)" />
      <path d="M229 218c8-9 16-12 24-12v94c-13-2-21-9-24-21z" fill="var(--surface)" opacity="0.76" />
      <text x="264" y="261" textAnchor="middle" fill="var(--primary)" fontFamily="Georgia, serif" fontSize="11" letterSpacing="1">SEOUL</text>
      <text x="264" y="278" textAnchor="middle" fill="var(--muted)" fontFamily="Arial, sans-serif" fontSize="7" letterSpacing="1">CALMING TONER</text>

      {/* Dropper serum */}
      <rect x="342" y="207" width="94" height="112" rx="20" fill="url(#signupBottle)" stroke="var(--divider)" strokeWidth="2" />
      <rect x="356" y="185" width="66" height="25" rx="8" fill="var(--primary-hover)" />
      <rect x="373" y="164" width="32" height="25" rx="6" fill="var(--text)" />
      <path d="M385 164v-22c0-8 8-8 8 0v22" fill="none" stroke="var(--text)" strokeWidth="4" />
      <path d="M356 229c6-7 13-10 20-10v82c-11-2-17-8-20-17z" fill="var(--surface)" opacity="0.76" />
      <text x="389" y="265" textAnchor="middle" fill="var(--primary)" fontFamily="Georgia, serif" fontSize="10" letterSpacing="0.8">GLOW</text>
      <text x="389" y="281" textAnchor="middle" fill="var(--muted)" fontFamily="Arial, sans-serif" fontSize="7" letterSpacing="1">SERUM</text>

      {/* Moisturizer jar */}
      <rect x="463" y="243" width="100" height="76" rx="20" fill="var(--rose-blush)" stroke="var(--divider)" strokeWidth="2" />
      <rect x="455" y="226" width="116" height="27" rx="9" fill="var(--surface)" stroke="var(--divider)" strokeWidth="2" />
      <text x="513" y="283" textAnchor="middle" fill="var(--primary)" fontFamily="Georgia, serif" fontSize="10" letterSpacing="0.8">SOFT CREAM</text>
      <path d="M479 301h68" stroke="var(--surface)" strokeWidth="2" opacity="0.9" />

      {/* Branch and petals */}
      <g fill="none" stroke="var(--primary)" strokeLinecap="round" strokeWidth="2.5">
        <path d="M112 430c20-91 50-143 100-183" />
        <path d="M132 380c-29-22-42-49-40-77 33 15 49 37 50 66" />
        <path d="M158 333c-1-30 11-55 36-76 8 32 0 54-25 74" />
      </g>
      <g fill="var(--dusty-rose)">
        <ellipse cx="100" cy="303" rx="12" ry="25" transform="rotate(-39 100 303)" />
        <ellipse cx="190" cy="272" rx="11" ry="23" transform="rotate(35 190 272)" />
      </g>
      <g fill="var(--primary)">
        <path d="M620 190l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" />
        <path d="M145 183l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" />
        <circle cx="602" cy="284" r="3" />
        <circle cx="183" cy="221" r="3" />
      </g>
    </svg>
  );
}
