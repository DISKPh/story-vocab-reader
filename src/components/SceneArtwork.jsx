/**
 * Hand-crafted editorial 16:9 vector illustrations for TOEIC Notice & Business Email scenes
 * plus custom user-imported passages. Matches the warm storybook/editorial aesthetic.
 */
export function SceneArtwork({ scene = 'custom', title = '', accentColor = '#2563EB' }) {
  if (scene === 'shuttle-bus') {
    return (
      <svg viewBox="0 0 800 450" className="h-full w-full" fill="none" role="img" aria-label={title || 'Corporate Shuttle Bus'}>
        <defs>
          <linearGradient id="skyShuttle" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="65%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#skyShuttle)" />
        {/* Soft distant skyline */}
        <rect x="40" y="135" width="75" height="175" rx="6" fill="#BFDBFE" />
        <rect x="130" y="95" width="95" height="215" rx="6" fill="#93C5FD" />
        <rect x="240" y="155" width="70" height="155" rx="6" fill="#BFDBFE" />
        <rect x="520" y="110" width="100" height="200" rx="6" fill="#93C5FD" />
        <rect x="640" y="145" width="110" height="165" rx="6" fill="#BFDBFE" />
        {/* Sun */}
        <circle cx="430" cy="110" r="38" fill="#FEF9C3" opacity="0.9" />
        {/* Trees & curb */}
        <ellipse cx="95" cy="295" rx="46" ry="38" fill="#6EE7B7" />
        <ellipse cx="705" cy="295" rx="52" ry="42" fill="#34D399" />
        <rect x="0" y="310" width="800" height="36" fill="#E7E5E4" />
        <rect x="0" y="346" width="800" height="104" fill="#475569" />
        <line x1="0" y1="396" x2="800" y2="396" stroke="#F8FAFC" strokeWidth="4" strokeDasharray="34 26" opacity="0.65" />
        {/* Metro Stop Shelter */}
        <rect x="74" y="218" width="122" height="92" rx="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="3" />
        <rect x="64" y="208" width="142" height="16" rx="8" fill="#1D4ED8" />
        <circle cx="106" cy="252" r="14" fill="#DBEAFE" stroke="#2563EB" strokeWidth="3" />
        <rect x="130" y="242" width="52" height="7" rx="3.5" fill="#94A3B8" />
        <rect x="130" y="256" width="38" height="6" rx="3" fill="#CBD5E1" />
        {/* Sleek Electric Shuttle Bus */}
        <g transform="translate(230, 178)">
          <rect x="12" y="162" width="420" height="16" rx="8" fill="#1E293B" opacity="0.22" />
          <rect x="0" y="12" width="440" height="150" rx="28" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="4" />
          <path d="M4 114 H436 V136 C436 150 425 162 412 162 H28 C15 162 4 150 4 136 Z" fill="#2563EB" />
          {/* Windows */}
          <rect x="26" y="36" width="88" height="62" rx="10" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="2.5" />
          <rect x="128" y="36" width="88" height="62" rx="10" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="2.5" />
          <rect x="230" y="36" width="88" height="62" rx="10" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="2.5" />
          <rect x="334" y="32" width="86" height="82" rx="14" fill="#BAE6FD" stroke="#60A5FA" strokeWidth="2.5" />
          {/* Accent stripe & headlights */}
          <rect x="26" y="128" width="160" height="8" rx="4" fill="#93C5FD" />
          <circle cx="416" cy="136" r="9" fill="#FEF08A" />
          {/* Wheels */}
          <circle cx="102" cy="162" r="28" fill="#1E293B" />
          <circle cx="102" cy="162" r="13" fill="#CBD5E1" />
          <circle cx="348" cy="162" r="28" fill="#1E293B" />
          <circle cx="348" cy="162" r="13" fill="#CBD5E1" />
          {/* Roof badge */}
          <rect x="148" y="0" width="144" height="16" rx="8" fill="#1E40AF" />
        </g>
        {/* Waiting commuter silhouette */}
        <circle cx="176" cy="272" r="11" fill="#334155" />
        <path d="M162 316 C162 294 190 294 190 316 Z" fill="#0F172A" />
      </svg>
    )
  }

  if (scene === 'id-badge') {
    return (
      <svg viewBox="0 0 800 450" className="h-full w-full" fill="none" role="img" aria-label={title || 'Smart Office Lobby & ID Badge'}>
        <defs>
          <linearGradient id="lobbyBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="55%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#lobbyBg)" />
        {/* Architectural lobby glass backdrop */}
        <rect x="44" y="34" width="712" height="270" rx="22" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />
        <line x1="222" y1="34" x2="222" y2="304" stroke="#E2E8F0" strokeWidth="2" />
        <line x1="400" y1="34" x2="400" y2="304" stroke="#E2E8F0" strokeWidth="2" />
        <line x1="578" y1="34" x2="578" y2="304" stroke="#E2E8F0" strokeWidth="2" />
        {/* Floor */}
        <rect x="0" y="304" width="800" height="146" fill="#E2E8F0" />
        <rect x="0" y="304" width="800" height="10" fill="#CBD5E1" />
        {/* Potted plants */}
        <ellipse cx="105" cy="272" rx="28" ry="34" fill="#34D399" />
        <rect x="88" y="294" width="34" height="36" rx="8" fill="#D97706" />
        <ellipse cx="695" cy="272" rx="28" ry="34" fill="#10B981" />
        <rect x="678" y="294" width="34" height="36" rx="8" fill="#D97706" />
        {/* Security Turnstile Gates */}
        <rect x="176" y="246" width="54" height="122" rx="14" fill="#1E293B" />
        <rect x="188" y="264" width="30" height="18" rx="6" fill="#34D399" />
        <rect x="570" y="246" width="54" height="122" rx="14" fill="#1E293B" />
        <rect x="582" y="264" width="30" height="18" rx="6" fill="#38BDF8" />
        {/* Glass gate wings */}
        <rect x="230" y="262" width="120" height="72" rx="8" fill="#93C5FD" opacity="0.45" />
        <rect x="450" y="262" width="120" height="72" rx="8" fill="#93C5FD" opacity="0.45" />
        {/* Hero Digital ID Badge Card floating center */}
        <g transform="translate(290, 82)">
          <rect x="6" y="14" width="220" height="270" rx="24" fill="#0F172A" opacity="0.14" />
          <rect x="0" y="0" width="220" height="270" rx="24" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="4" />
          {/* Lanyard slot */}
          <rect x="82" y="16" width="56" height="10" rx="5" fill="#CBD5E1" />
          {/* Blue header band */}
          <rect x="18" y="40" width="184" height="58" rx="14" fill="#2563EB" />
          <circle cx="110" cy="100" r="36" fill="#EFF6FF" stroke="#FFFFFF" strokeWidth="5" />
          {/* Avatar */}
          <circle cx="110" cy="92" r="13" fill="#1E3A8A" />
          <path d="M88 124 C88 109 132 109 132 124 Z" fill="#1E3A8A" />
          {/* Badge text bars */}
          <rect x="50" y="152" width="120" height="11" rx="5.5" fill="#1E293B" />
          <rect x="68" y="172" width="84" height="8" rx="4" fill="#94A3B8" />
          {/* Verified chip + QR */}
          <rect x="26" y="202" width="96" height="42" rx="10" fill="#ECFDF5" stroke="#6EE7B7" strokeWidth="2" />
          <circle cx="48" cy="223" r="10" fill="#10B981" />
          <path d="M43 223 L47 227 L54 219" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="66" y="218" width="44" height="8" rx="4" fill="#059669" />
          <rect x="136" y="202" width="58" height="42" rx="8" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="146" y="212" width="14" height="14" rx="2" fill="#334155" />
          <rect x="168" y="212" width="14" height="14" rx="2" fill="#334155" />
          <rect x="146" y="230" width="36" height="6" rx="2" fill="#64748B" />
        </g>
      </svg>
    )
  }

  if (scene === 'email-desk') {
    return (
      <svg viewBox="0 0 800 450" className="h-full w-full" fill="none" role="img" aria-label={title || 'Business Email Workspace'}>
        <defs>
          <linearGradient id="deskBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="55%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#deskBg)" />
        {/* Soft warm glow */}
        <circle cx="660" cy="95" r="170" fill="#60A5FA" opacity="0.18" />
        <circle cx="130" cy="390" r="140" fill="#F59E0B" opacity="0.16" />
        {/* Warm desk surface */}
        <rect x="0" y="330" width="800" height="120" fill="#78350F" opacity="0.45" />
        {/* Sleek Laptop */}
        <g transform="translate(155, 76)">
          <rect x="28" y="0" width="434" height="258" rx="20" fill="#0F172A" stroke="#64748B" strokeWidth="3" />
          <rect x="44" y="18" width="402" height="222" rx="12" fill="#F8FAFC" />
          {/* Email Client UI inside screen */}
          <rect x="44" y="18" width="402" height="36" rx="12" fill="#EFF6FF" />
          <circle cx="66" cy="36" r="5" fill="#F87171" />
          <circle cx="82" cy="36" r="5" fill="#FBBF24" />
          <circle cx="98" cy="36" r="5" fill="#34D399" />
          {/* Left email sidebar */}
          <rect x="58" y="68" width="96" height="24" rx="6" fill="#2563EB" />
          <rect x="58" y="102" width="96" height="18" rx="5" fill="#E2E8F0" />
          <rect x="58" y="128" width="96" height="18" rx="5" fill="#E2E8F0" />
          <rect x="58" y="154" width="96" height="18" rx="5" fill="#E2E8F0" />
          {/* Email body */}
          <rect x="172" y="68" width="256" height="156" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="188" y="84" width="140" height="10" rx="5" fill="#1E293B" />
          <rect x="188" y="104" width="220" height="7" rx="3.5" fill="#94A3B8" />
          <rect x="188" y="119" width="196" height="7" rx="3.5" fill="#94A3B8" />
          <rect x="188" y="134" width="208" height="7" rx="3.5" fill="#94A3B8" />
          {/* Attachment PDF pill */}
          <rect x="188" y="158" width="146" height="32" rx="8" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
          <rect x="200" y="168" width="20" height="12" rx="3" fill="#2563EB" />
          <rect x="228" y="170" width="90" height="7" rx="3.5" fill="#1E40AF" />
          {/* Send badge */}
          <rect x="352" y="158" width="60" height="32" rx="8" fill="#10B981" />
          {/* Laptop base */}
          <path d="M0 258 H490 L466 286 H24 Z" fill="#CBD5E1" />
          <rect x="196" y="258" width="98" height="8" rx="4" fill="#94A3B8" />
        </g>
        {/* Coffee cup on right */}
        <rect x="668" y="294" width="54" height="60" rx="12" fill="#FFFFFF" />
        <path d="M722 308 C740 308 740 338 722 338" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M684 276 Q690 264 684 252" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M702 276 Q708 264 702 252" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </svg>
    )
  }

  if (scene === 'email-proposal') {
    return (
      <svg viewBox="0 0 800 450" className="h-full w-full" fill="none" role="img" aria-label={title || 'Revised Proposal & Quotation'}>
        <defs>
          <linearGradient id="propBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#propBg)" />
        {/* Back document */}
        <rect x="160" y="64" width="280" height="330" rx="22" fill="#DBEAFE" stroke="#93C5FD" strokeWidth="3" transform="rotate(-5 160 64)" />
        {/* Front Proposal Document */}
        <rect x="235" y="48" width="330" height="356" rx="24" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="3.5" />
        <rect x="265" y="78" width="120" height="26" rx="8" fill="#2563EB" />
        <rect x="265" y="120" width="270" height="10" rx="5" fill="#1E293B" />
        <rect x="265" y="140" width="210" height="8" rx="4" fill="#94A3B8" />
        {/* Bar chart comparing revised pricing */}
        <rect x="265" y="172" width="270" height="122" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="295" y="226" width="34" height="50" rx="6" fill="#93C5FD" />
        <rect x="348" y="204" width="34" height="72" rx="6" fill="#3B82F6" />
        <rect x="401" y="190" width="34" height="86" rx="6" fill="#2563EB" />
        <rect x="454" y="212" width="34" height="64" rx="6" fill="#10B981" />
        {/* Discount Stamp */}
        <circle cx="545" cy="112" r="46" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="4" />
        <circle cx="545" cy="112" r="35" stroke="#D97706" strokeWidth="2" strokeDasharray="5 4" />
        <path d="M531 112 L541 122 L561 102" stroke="#D97706" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Signature line */}
        <line x1="265" y1="354" x2="430" y2="354" stroke="#CBD5E1" strokeWidth="3" />
        <path d="M278 344 Q306 322 332 342 T392 336" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Approved pill */}
        <rect x="452" y="328" width="84" height="34" rx="10" fill="#10B981" />
        <path d="M484 345 L491 352 L505 338" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  if (scene === 'email-meeting') {
    return (
      <svg viewBox="0 0 800 450" className="h-full w-full" fill="none" role="img" aria-label={title || 'Global Video Conference Schedule'}>
        <defs>
          <linearGradient id="meetBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor="#E0E7FF" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#meetBg)" />
        {/* Wide Video Call Monitor */}
        <rect x="108" y="48" width="584" height="316" rx="24" fill="#0F172A" stroke="#334155" strokeWidth="4" />
        <rect x="128" y="68" width="544" height="252" rx="14" fill="#1E293B" />
        {/* 3 Participant Video Tiles */}
        <rect x="144" y="84" width="164" height="148" rx="12" fill="#DBEAFE" />
        <circle cx="226" cy="138" r="24" fill="#1E3A8A" />
        <path d="M188 214 C188 182 264 182 264 214 Z" fill="#2563EB" />

        <rect x="318" y="84" width="164" height="148" rx="12" fill="#FEF3C7" />
        <circle cx="400" cy="138" r="24" fill="#92400E" />
        <path d="M362 214 C362 182 438 182 438 214 Z" fill="#D97706" />

        <rect x="492" y="84" width="164" height="148" rx="12" fill="#D1FAE5" />
        <circle cx="574" cy="138" r="24" fill="#065F46" />
        <path d="M536 214 C536 182 612 182 612 214 Z" fill="#059669" />

        {/* Meeting timeline bar */}
        <rect x="144" y="246" width="512" height="58" rx="12" fill="#0F172A" />
        <circle cx="182" cy="275" r="14" fill="#2563EB" />
        <path d="M182 267 V275 L188 279" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="210" y="264" width="180" height="8" rx="4" fill="#E2E8F0" />
        <rect x="210" y="280" width="120" height="6" rx="3" fill="#64748B" />
        <rect x="528" y="259" width="110" height="32" rx="10" fill="#10B981" />
        <rect x="554" y="271" width="58" height="8" rx="4" fill="#FFFFFF" />
        {/* Stand */}
        <rect x="366" y="364" width="68" height="36" fill="#475569" />
        <rect x="314" y="396" width="172" height="14" rx="7" fill="#334155" />
      </svg>
    )
  }

  // Fallback artwork for custom user-imported stories
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${accentColor} 0%, #1e293b 100%)`,
      }}
    >
      <svg
        viewBox="0 0 640 360"
        className="h-full w-full opacity-25"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="520" cy="80" r="140" fill="white" fillOpacity="0.18" />
        <circle cx="120" cy="300" r="120" fill="white" fillOpacity="0.12" />
        <path
          d="M90 250 Q210 140 340 220 T590 150"
          stroke="white"
          strokeWidth="3"
          strokeDasharray="6 8"
          strokeOpacity="0.45"
        />
        <rect
          x="245"
          y="96"
          width="150"
          height="168"
          rx="16"
          stroke="white"
          strokeWidth="2.5"
          fill="white"
          fillOpacity="0.1"
        />
        <line x1="274" y1="138" x2="366" y2="138" stroke="white" strokeWidth="4" strokeLinecap="round" />
        <line x1="274" y1="166" x2="352" y2="166" stroke="white" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="274" y1="192" x2="360" y2="192" stroke="white" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="274" y1="218" x2="330" y2="218" stroke="white" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.5" />
      </svg>
      <span className="sr-only">{title}</span>
    </div>
  )
}
