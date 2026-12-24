import { useId } from 'react';

/**
 * Custom crisp SVG artwork matching the cosmic Directory Collector reference theme.
 * Zero external image requests and razor-sharp at every DPR.
 */

export function BrandRocketIcon({ className = 'w-9 h-9' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const bodyGrad = `${uid}-body`;
  const finGrad = `${uid}-fin`;
  const outerFlame = `${uid}-flameOut`;
  const midFlame = `${uid}-flameMid`;
  const coreFlame = `${uid}-flameCore`;
  const bloomGrad = `${uid}-bloom`;
  const glowFilter = `${uid}-glow`;

  return (
    <svg
      viewBox="0 0 72 72"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyGrad} x1="22" y1="46" x2="54" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="48%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d8b4fe" />
        </linearGradient>
        <linearGradient id={finGrad} x1="18" y1="30" x2="46" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00e5ff" />
          <stop offset="52%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id={outerFlame} x1="28" y1="42" x2="4" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="35%" stopColor="#fb923c" />
          <stop offset="72%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#be123c" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={midFlame} x1="28" y1="43" x2="10" y2="61" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="42%" stopColor="#facc15" />
          <stop offset="85%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#dc2626" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={coreFlame} x1="27" y1="44" x2="16" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
        <radialGradient id={bloomGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#ef4444" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
        <filter id={glowFilter} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="2.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Radiant fire exhaust bloom */}
      <circle cx="17" cy="54" r="16" fill={`url(#${bloomGrad})`} className="rocket-flame-outer" />

      <g filter={`url(#${glowFilter})`}>
        {/* Outer roaring flame plume */}
        <path
          className="rocket-flame-outer"
          style={{ transformOrigin: '27px 44px' }}
          d="M27 42.5C21.5 41.5 14 45 9.5 51.5C7 55.2 4.5 60.5 3.5 67C10 66 15.3 63.5 19 61C25.5 56.5 29 49 28 43.5L27 42.5Z"
          fill={`url(#${outerFlame})`}
        />
        {/* Side flame tongues for dramatic fire effect */}
        <path
          className="rocket-flame-mid"
          style={{ transformOrigin: '26px 43px' }}
          d="M23 41C18.5 40 13.5 42 10.5 46.5C13.8 45.8 16.5 46.2 19 47.5L23 41Z"
          fill="#f97316"
        />
        <path
          className="rocket-flame-mid"
          style={{ transformOrigin: '29px 47px' }}
          d="M29.5 47.5C30.5 52 28.5 57 24 60C24.7 56.7 24.3 54 23 51.5L29.5 47.5Z"
          fill="#ef4444"
        />
        {/* Middle bright amber flame */}
        <path
          className="rocket-flame-mid"
          style={{ transformOrigin: '27px 44px' }}
          d="M26.5 43.5C21.8 44 15.5 48.5 11.5 59.5C22.5 55.5 27 49.2 27.5 44.5L26.5 43.5Z"
          fill={`url(#${midFlame})`}
        />
        {/* Inner hot white-yellow core */}
        <path
          className="rocket-flame-core"
          style={{ transformOrigin: '27px 44px' }}
          d="M26.2 44.2C23 45 19 48.6 17.5 53.6C22.5 52.1 26.1 48.1 26.9 44.9L26.2 44.2Z"
          fill={`url(#${coreFlame})`}
        />

        {/* Animated flying fire embers / sparks */}
        <circle cx="8" cy="51" r="1.6" fill="#fde047" className="rocket-ember" />
        <circle cx="15" cy="64" r="1.4" fill="#fb923c" className="rocket-ember rocket-ember-delay" />
        <circle cx="5" cy="60" r="1.1" fill="#fef08a" className="rocket-ember rocket-ember-delay2" />
        <circle cx="21" cy="63" r="1.2" fill="#f43f5e" className="rocket-ember" />

        {/* Nozzle collar */}
        <path d="M23.5 40.5L31 48L27.2 50.2L21.3 44.3L23.5 40.5Z" fill="#334155" stroke="#94a3b8" strokeWidth="1" />

        {/* Fins */}
        <path d="M31 27L16.5 31.5L26 40.5L31 27Z" fill={`url(#${finGrad})`} />
        <path d="M44 40L39.5 54.5L30.5 45L44 40Z" fill={`url(#${finGrad})`} />

        {/* Main fuselage body */}
        <path
          d="M57 12.5C46.5 11.2 35.8 16.8 28 26.5L24.5 31.5L39.5 46.5L44.5 43C54.2 35.2 59.8 24.5 58.5 14L57 12.5Z"
          fill={`url(#${bodyGrad})`}
        />
        {/* Body highlight stripe */}
        <path
          d="M47 21C40.5 23.5 34 28.5 29 34.5"
          stroke="#e0f2fe"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Nose tip */}
        <path
          d="M57 12.5C53.8 12.1 50.6 12.4 47.6 13.4L58.1 23.9C59.1 20.9 59.4 17.7 59 14.5L57 12.5Z"
          fill="#ec4899"
        />

        {/* Glowing cyan porthole window */}
        <circle cx="43.5" cy="28" r="5.6" fill="#06164a" stroke="#00e5ff" strokeWidth="2.4" />
        <circle cx="42" cy="26.4" r="1.6" fill="#bae6fd" />

        {/* Cosmic sparkles */}
        <path d="M16 17l1.2 3.2 3.2 1.2-3.2 1.2L16 25.8l-1.2-3.2-3.2-1.2 3.2-1.2L16 17Z" fill="#38bdf8" />
        <path d="M58 43l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z" fill="#f0abfc" />
      </g>
    </svg>
  );
}

export function HeroFolderLinkIcon({ className = 'w-16 h-16 md:w-20 md:h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 86"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="folderStroke" x1="10" y1="12" x2="82" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38f9ff" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="folderFill" x1="12" y1="16" x2="80" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00d9ff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.28" />
        </linearGradient>
        <filter id="folderGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#folderGlow)">
        {/* Back folder tab */}
        <path
          d="M12 20c0-4.4 3.6-8 8-8h16.5c2.2 0 4.3.9 5.8 2.5L46 18h28c4.4 0 8 3.6 8 8v34c0 4.4-3.6 8-8 8H20c-4.4 0-8-3.6-8-8V20Z"
          fill="url(#folderFill)"
          stroke="url(#folderStroke)"
          strokeWidth="3.2"
        />
        {/* Front glass flap */}
        <rect
          x="16"
          y="25"
          width="66"
          height="42"
          rx="7"
          fill="#062266"
          fillOpacity="0.82"
          stroke="#22e6ff"
          strokeWidth="2.8"
        />
        {/* User avatar silhouette inside */}
        <circle cx="44" cy="39" r="7.2" fill="#67e8f9" />
        <path
          d="M30 58c1.5-6.6 7-10.5 14-10.5S56.5 51.4 58 58"
          fill="#38f2ff"
        />
        {/* Glowing link chain badge bottom right */}
        <g transform="translate(52 46) rotate(-42)">
          <rect
            x="2"
            y="8"
            width="16"
            height="10"
            rx="5"
            fill="#0b1548"
            stroke="#e0f2fe"
            strokeWidth="2.8"
          />
          <rect
            x="13"
            y="8"
            width="16"
            height="10"
            rx="5"
            fill="#0b1548"
            stroke="#7dd3fc"
            strokeWidth="2.8"
          />
          <line x1="11" y1="13" x2="20" y2="13" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export function HeroGlobeCardGraphic({ className = 'w-full max-w-[260px] h-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 190"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="globeAura" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.52" />
          <stop offset="48%" stopColor="#2563eb" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#020518" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="globeCore" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.92" />
          <stop offset="40%" stopColor="#0ea5e9" stopOpacity="0.65" />
          <stop offset="78%" stopColor="#1e3a8a" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#081242" stopOpacity="0.96" />
        </radialGradient>
        <linearGradient id="browserCardBg" x1="65" y1="54" x2="225" y2="138" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0c2d78" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#091547" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="orbitalGrad" x1="34" y1="128" x2="256" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38f9ff" />
          <stop offset="42%" stopColor="#f5d0fe" />
          <stop offset="72%" stopColor="#f02ff5" />
          <stop offset="100%" stopColor="#00e5ff" />
        </linearGradient>
        <filter id="neonOrbitGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ambient cyan globe aura */}
      <ellipse cx="148" cy="95" rx="126" ry="88" fill="url(#globeAura)" />

      {/* Main digital globe */}
      <g>
        <circle cx="136" cy="86" r="68" fill="url(#globeCore)" stroke="#38f2ff" strokeOpacity="0.7" strokeWidth="1.5" />
        {/* Secondary small globe behind */}
        <circle cx="204" cy="64" r="30" fill="#0ea5e9" fillOpacity="0.32" stroke="#67e8f9" strokeOpacity="0.55" strokeWidth="1.2" />
        {/* Latitude / longitude grid lines */}
        <ellipse cx="136" cy="86" rx="34" ry="68" stroke="#bae6fd" strokeOpacity="0.38" strokeWidth="1.2" />
        <ellipse cx="136" cy="86" rx="58" ry="68" stroke="#7dd3fc" strokeOpacity="0.28" strokeWidth="1" />
        <line x1="68" y1="86" x2="204" y2="86" stroke="#bae6fd" strokeOpacity="0.35" strokeWidth="1.2" />
        <ellipse cx="136" cy="58" rx="62" ry="14" stroke="#bae6fd" strokeOpacity="0.3" strokeWidth="1" />
        <ellipse cx="136" cy="114" rx="62" ry="14" stroke="#bae6fd" strokeOpacity="0.28" strokeWidth="1" />
      </g>

      {/* Orbit ring behind card */}
      <path
        d="M52 108c10-28 56-56 116-58 54-2 86 16 86 38"
        stroke="#00e5ff"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeDasharray="6 4"
      />

      {/* Floating futuristic browser window */}
      <g transform="rotate(6 146 96)">
        <rect
          x="64"
          y="50"
          width="162"
          height="94"
          rx="12"
          fill="url(#browserCardBg)"
          stroke="#22e6ff"
          strokeWidth="2.2"
        />
        {/* Header bar */}
        <path
          d="M64 62c0-6.6 5.4-12 12-12h138c6.6 0 12 5.4 12 12v10H64V62Z"
          fill="#0a1f62"
          fillOpacity="0.9"
        />
        {/* Traffic dots */}
        <circle cx="80" cy="61" r="3.4" fill="#fb7185" />
        <circle cx="92" cy="61" r="3.4" fill="#facc15" />
        <circle cx="104" cy="61" r="3.4" fill="#34d399" />

        {/* Profile circle avatar inside card */}
        <circle cx="102" cy="106" r="19" fill="#0d4b9a" stroke="#38f2ff" strokeWidth="2.4" />
        <circle cx="102" cy="101" r="6" fill="#e0f2fe" />
        <path d="M90 116c2.2-5 6.8-7.5 12-7.5s9.8 2.5 12 7.5" fill="#bae6fd" />

        {/* Skeleton profile bars */}
        <rect x="132" y="88" width="76" height="8" rx="4" fill="#38bdf8" fillOpacity="0.72" />
        <rect x="132" y="102" width="58" height="6" rx="3" fill="#60a5fa" fillOpacity="0.52" />
        <rect x="132" y="114" width="68" height="6" rx="3" fill="#60a5fa" fillOpacity="0.42" />
        <rect x="132" y="126" width="44" height="6" rx="3" fill="#38f9ff" fillOpacity="0.5" />
      </g>

      {/* Glowing magenta-cyan sweeping orbital ring in front */}
      <g filter="url(#neonOrbitGlow)">
        <path
          d="M42 122c14 38 78 52 146 32 52-15 74-42 66-62"
          stroke="url(#orbitalGrad)"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle cx="48" cy="130" r="3.2" fill="#e0f2fe" />
        <circle cx="246" cy="94" r="3.2" fill="#f5d0fe" />
      </g>

      {/* Small crisp stars around */}
      <path d="M40 52l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#67e8f9" />
      <path d="M242 40l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5 1.5-4Z" fill="#f0abfc" />
      <circle cx="256" cy="136" r="2.2" fill="#38f9ff" />
    </svg>
  );
}

export function EmptyResultsSparkIcon({ className = 'w-18 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <filter id="emptyGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#emptyGlow)">
        <rect x="28" y="10" width="38" height="44" rx="6" fill="#08245e" stroke="#22e6ff" strokeWidth="2.4" />
        <line x1="36" y1="21" x2="54" y2="21" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="36" y1="29" x2="48" y2="29" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.8" />
        <circle cx="52" cy="36" r="10" fill="#071a4a" stroke="#38f9ff" strokeWidth="2.6" />
        <line x1="59.5" y1="43.5" x2="67" y2="51" stroke="#e0f2fe" strokeWidth="3.2" strokeLinecap="round" />
        {/* Sparkles */}
        <path d="M16 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="#00e5ff" />
        <path d="M80 22l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8 1.8-4.2Z" fill="#e879f9" />
        <path d="M22 14l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2Z" fill="#c084fc" />
        <circle cx="76" cy="40" r="1.8" fill="#67e8f9" />
      </g>
    </svg>
  );
}

export function DrawerPlanetArcGraphic({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="dpCore" cx="35%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#0284c7" stopOpacity="0.72" />
          <stop offset="85%" stopColor="#1e3a8a" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#030824" stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id="dpRing" x1="10" y1="90" x2="115" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00e5ff" />
          <stop offset="50%" stopColor="#f5d0fe" />
          <stop offset="100%" stopColor="#e81cff" />
        </linearGradient>
      </defs>
      <circle cx="96" cy="60" r="44" fill="url(#dpCore)" stroke="#38f9ff" strokeOpacity="0.6" strokeWidth="1.4" />
      <ellipse cx="96" cy="60" rx="22" ry="44" stroke="#bae6fd" strokeOpacity="0.28" strokeWidth="1" />
      <line x1="52" y1="60" x2="140" y2="60" stroke="#bae6fd" strokeOpacity="0.25" strokeWidth="1" />
      <path d="M18 96c24 8 68-6 106-36" stroke="url(#dpRing)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M26 100c22 6 60-6 96-32" stroke="#f0abfc" strokeOpacity="0.45" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function DrawerSkylineGraphic({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 68"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skyHorizon" x1="0" y1="68" x2="320" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00e5ff" />
          <stop offset="50%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#e81cff" />
        </linearGradient>
        <linearGradient id="skyGlow" x1="160" y1="0" x2="160" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00c8ff" stopOpacity="0" />
          <stop offset="100%" stopColor="#00d9ff" stopOpacity="0.34" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="68" fill="url(#skyGlow)" />
      {/* Futuristic city silhouette */}
      <path
        d="M0 68V52h16v-8h10v8h12V36h8v-8h3v8h9v16h12V28h14v24h10V38h12v14h10V22h6v-9h2v9h6v30h10V32h14v20h8V18h10v34h12V36h10v-10h4v10h8v16h10V26h14v26h12V40h10v12h16V34h12v18h14v-6h12v22H0Z"
        fill="#040d34"
        fillOpacity="0.92"
        stroke="#38bdf8"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      {/* Glowing windows */}
      <g fill="#67e8f9" fillOpacity="0.55">
        <rect x="42" y="42" width="2" height="10" />
        <rect x="74" y="34" width="2" height="14" />
        <rect x="80" y="36" width="2" height="12" />
        <rect x="122" y="28" width="2" height="18" />
        <rect x="164" y="24" width="2" height="22" />
        <rect x="168" y="30" width="2" height="16" />
        <rect x="208" y="34" width="2" height="14" />
        <rect x="234" y="32" width="2" height="16" />
        <rect x="278" y="40" width="2" height="12" />
      </g>
      <line x1="0" y1="67" x2="320" y2="67" stroke="url(#skyHorizon)" strokeWidth="2.5" />
    </svg>
  );
}
