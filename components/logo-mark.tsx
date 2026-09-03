export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
      <circle cx="120" cy="120" r="112" fill="#fff" stroke="#17141d" strokeWidth="6" />
      <line x1="38" y1="150" x2="202" y2="150" stroke="#17141d" strokeWidth="6" strokeLinecap="round" />
      <path
        d="M172,144 C210,152 224,120 210,98 C200,84 178,86 180,102"
        fill="none"
        stroke="#17141d"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M72,108 L60,55 L100,92 Z" fill="#17141d" />
      <path d="M168,108 L180,55 L140,92 Z" fill="#17141d" />
      <path d="M62,150 L62,118 A58,58 0 0 1 178,118 L178,150 Z" fill="#17141d" />
      <circle cx="98" cy="124" r="12" fill="#fff" />
      <circle cx="142" cy="124" r="12" fill="#fff" />
      <circle cx="99" cy="125" r="5.5" fill="#17141d" />
      <circle cx="143" cy="125" r="5.5" fill="#17141d" />
      <circle cx="101" cy="122" r="1.6" fill="#fff" />
      <circle cx="145" cy="122" r="1.6" fill="#fff" />
      <path d="M120,136 L114,144 L126,144 Z" fill="#f2a3c1" />
      <g stroke="#17141d" strokeWidth="2.5" strokeLinecap="round">
        <path d="M60,114 Q35,108 24,102" fill="none" />
        <path d="M60,120 Q35,120 22,120" fill="none" />
        <path d="M60,126 Q35,132 24,138" fill="none" />
        <path d="M180,114 Q205,108 216,102" fill="none" />
        <path d="M180,120 Q205,120 218,120" fill="none" />
        <path d="M180,126 Q205,132 216,138" fill="none" />
      </g>
      <g fill="#fff" stroke="#17141d" strokeWidth="5">
        <rect x="72" y="148" width="44" height="34" rx="17" />
        <rect x="124" y="148" width="44" height="34" rx="17" />
      </g>
      <g stroke="#17141d" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d="M83,151 v9" />
        <path d="M94,148 v12" />
        <path d="M105,151 v9" />
        <path d="M135,151 v9" />
        <path d="M146,148 v12" />
        <path d="M157,151 v9" />
      </g>
    </svg>
  );
}
