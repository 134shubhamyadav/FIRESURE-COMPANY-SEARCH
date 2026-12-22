interface LiveWaveBackgroundProps {
  variant: 'hero' | 'canvas' | 'section';
}

/**
 * Seamless multi-layered animated SVG waves and ambient gradient orbs.
 * Strictly compositor-only (transform/opacity) and aria-hidden for accessibility.
 */
export function LiveWaveBackground({ variant }: LiveWaveBackgroundProps) {
  if (variant === 'canvas') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Ambient drifting atmospheric glows across the directory canvas */}
        <div className="animate-orb-a absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full bg-blue-200/25 blur-3xl" />
        <div className="animate-orb-b absolute top-1/3 -right-28 h-[460px] w-[460px] rounded-full bg-sky-200/25 blur-3xl" />
        <div className="animate-orb-a absolute -bottom-32 left-1/3 h-[380px] w-[380px] rounded-full bg-indigo-100/35 blur-3xl" />

        {/* Subtle bottom horizon waves spanning full screen width */}
        <div className="absolute inset-x-0 bottom-0 h-44 sm:h-56 opacity-70">
          <div className="animate-wave-slow flex h-full w-[200%]">
            <svg
              viewBox="0 0 2880 220"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <path
                d="M0,110 C360,30 360,30 720,110 C1080,190 1080,190 1440,110 C1800,30 1800,30 2160,110 C2520,190 2520,190 2880,110 L2880,220 L0,220 Z"
                fill="#EFF6FF"
                fillOpacity="0.65"
              />
            </svg>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-32 sm:h-40 opacity-80">
          <div className="animate-wave-medium flex h-full w-[200%]">
            <svg
              viewBox="0 0 2880 200"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <path
                d="M0,100 C180,45 180,45 360,100 C540,155 540,155 720,100 C900,45 900,45 1080,100 C1260,155 1260,155 1440,100 C1620,45 1620,45 1800,100 C1980,155 1980,155 2160,100 C2340,45 2340,45 2520,100 C2700,155 2700,155 2880,100 L2880,200 L0,200 Z"
                fill="#E0F2FE"
                fillOpacity="0.45"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'section') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="animate-orb-b absolute -top-20 right-10 h-72 w-72 rounded-full bg-blue-200/20 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 opacity-80">
          <div className="animate-wave-slow flex h-full w-[200%]">
            <svg
              viewBox="0 0 2880 180"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <path
                d="M0,90 C360,25 360,25 720,90 C1080,155 1080,155 1440,90 C1800,25 1800,25 2160,90 C2520,155 2520,155 2880,90 L2880,180 L0,180 Z"
                fill="#FFFFFF"
                fillOpacity="0.55"
              />
              <path
                d="M0,90 C360,25 360,25 720,90 C1080,155 1080,155 1440,90 C1800,25 1800,25 2160,90 C2520,155 2520,155 2880,90"
                fill="none"
                stroke="#BFDBFE"
                strokeOpacity="0.65"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  // Hero layered live waves + pointer-responsive ambient light mesh
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#F8FBFF] via-white to-[#F4F8FF]"
    >
      {/* Subtle architectural dot matrix */}
      <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35 [mask-image:linear-gradient(to_bottom,white_35%,transparent)]" />

      {/* Pointer-reactive parallax container for ambient light orbs */}
      <div className="parallax-orb-layer absolute inset-0">
        <div className="animate-orb-a absolute -top-24 -left-16 h-80 w-80 sm:h-[420px] sm:w-[420px] rounded-full bg-blue-300/20 blur-3xl" />
        <div className="animate-orb-b absolute -top-12 right-[8%] h-72 w-72 sm:h-[380px] sm:w-[380px] rounded-full bg-sky-300/22 blur-3xl" />
        <div className="animate-orb-a absolute bottom-6 left-[38%] h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-indigo-200/20 blur-3xl" />
      </div>

      {/* Wave Layer 1: Wide slow swell */}
      <div className="animate-wave-bob absolute inset-x-0 bottom-0 h-36 sm:h-48">
        <div className="animate-wave-slow flex h-full w-[200%]">
          <svg
            viewBox="0 0 2880 220"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="heroWave1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.06" />
              </linearGradient>
            </defs>
            <path
              d="M0,108 C360,26 360,26 720,108 C1080,190 1080,190 1440,108 C1800,26 1800,26 2160,108 C2520,190 2520,190 2880,108 L2880,220 L0,220 Z"
              fill="url(#heroWave1)"
            />
          </svg>
        </div>
      </div>

      {/* Wave Layer 2: Counter-flowing medium ripple */}
      <div className="absolute inset-x-0 bottom-0 h-28 sm:h-40">
        <div className="animate-wave-medium flex h-full w-[200%]">
          <svg
            viewBox="0 0 2880 200"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="heroWave2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.14" />
              </linearGradient>
            </defs>
            <path
              d="M0,96 C180,38 180,38 360,96 C540,154 540,154 720,96 C900,38 900,38 1080,96 C1260,154 1260,154 1440,96 C1620,38 1620,38 1800,96 C1980,154 1980,154 2160,96 C2340,38 2340,38 2520,96 C2700,154 2700,154 2880,96 L2880,200 L0,200 Z"
              fill="url(#heroWave2)"
            />
          </svg>
        </div>
      </div>

      {/* Wave Layer 3: Crisp luminous contour crest + soft foreground mist */}
      <div className="absolute inset-x-0 bottom-0 h-20 sm:h-28">
        <div className="animate-wave-fast flex h-full w-[200%]">
          <svg
            viewBox="0 0 2880 140"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <path
              d="M0,74 C180,28 180,28 360,74 C540,120 540,120 720,74 C900,28 900,28 1080,74 C1260,120 1260,120 1440,74 C1620,28 1620,28 1800,74 C1980,120 1980,120 2160,74 C2340,28 2340,28 2520,74 C2700,120 2700,120 2880,74 L2880,140 L0,140 Z"
              fill="#F8FAFC"
              fillOpacity="0.6"
            />
            <path
              d="M0,74 C180,28 180,28 360,74 C540,120 540,120 720,74 C900,28 900,28 1080,74 C1260,120 1260,120 1440,74 C1620,28 1620,28 1800,74 C1980,120 1980,120 2160,74 C2340,28 2340,28 2520,74 C2700,120 2700,120 2880,74"
              fill="none"
              stroke="#3B82F6"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>

      {/* Top readability veil keeping hero copy high-contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/35 to-transparent" />
    </div>
  );
}
