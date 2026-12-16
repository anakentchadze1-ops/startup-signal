export function RadarLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="radarRingGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF5E7E" />
          <stop offset="50%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient id="radarSweepGrad" x1="20" y1="20" x2="36" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FF5E7E" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      <circle cx="20" cy="20" r="18" fill="#FFFFFF" stroke="url(#radarRingGrad)" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="12" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="3 2" />
      <circle cx="20" cy="20" r="6" stroke="#94A3B8" strokeWidth="1.2" />

      <g className="animate-radar-sweep">
        <path d="M20 20 L20 3 A17 17 0 0 1 35 12 Z" fill="url(#radarSweepGrad)" />
        <line x1="20" y1="20" x2="20" y2="3" stroke="#FF5E7E" strokeWidth="2" strokeLinecap="round" />
      </g>

      <circle cx="20" cy="20" r="2.8" fill="#7C3AED" />
      <circle cx="28" cy="13" r="2" fill="#10B981" />
      <circle cx="13" cy="27" r="1.8" fill="#F59E0B" />
    </svg>
  );
}
