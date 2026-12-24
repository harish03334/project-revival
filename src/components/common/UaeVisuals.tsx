import React from 'react';

/**
 * Falcon Shield Brand Emblem
 * Matches the reference image gold shield with stylized falcon profile
 */
export const FalconShieldLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="goldShieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F5D061" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#997A15" />
      </linearGradient>
      <linearGradient id="innerShieldBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0B132B" />
        <stop offset="100%" stopColor="#060A14" />
      </linearGradient>
    </defs>
    {/* Shield Base Outline */}
    <path
      d="M50 5 L88 22 C88 58 50 92 50 92 C50 92 12 58 12 22 Z"
      fill="url(#innerShieldBg)"
      stroke="url(#goldShieldGrad)"
      strokeWidth="4"
    />
    <path
      d="M50 12 L81 26 C81 55 50 84 50 84 C50 84 19 55 19 26 Z"
      fill="none"
      stroke="url(#goldShieldGrad)"
      strokeWidth="1.5"
      opacity="0.5"
    />
    {/* Stylized Falcon Head / Cyber Wing Profile */}
    <path
      d="M36 32 C42 27 58 26 66 34 C63 38 57 41 53 43 C60 43 65 46 63 51 C59 51 52 51 47 49 C46 56 41 62 33 66 C35 59 36 53 36 47 C32 49 28 50 24 50 C29 44 34 39 36 32 Z"
      fill="url(#goldShieldGrad)"
    />
    {/* Falcon Eye Sharp Accent */}
    <circle cx="51" cy="35" r="2.5" fill="#0A0F1D" />
    <circle cx="51" cy="35" r="1.2" fill="#FFFFFF" />
  </svg>
);

/**
 * Authentic UAE / Islamic Geometric Arch & Star Lattice
 * Subtle champagne-gold geometric pattern matching the reference image corners
 */
export const UaeGeometricPattern: React.FC<{ className?: string; opacity?: number }> = ({
  className = '',
  opacity = 0.25,
}) => (
  <svg
    viewBox="0 0 400 400"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    style={{ opacity }}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="geomGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E5C378" />
        <stop offset="100%" stopColor="#A88428" />
      </linearGradient>
    </defs>
    {/* Concentric Islamic Octagonal & Star Arches */}
    <g stroke="url(#geomGold)" strokeWidth="1.2">
      <path d="M200 20 L238 112 L330 74 L292 166 L384 204 L292 242 L330 334 L238 296 L200 388 L162 296 L70 334 L108 242 L16 204 L108 166 L70 74 L162 112 Z" />
      <circle cx="200" cy="204" r="120" strokeDasharray="3 3" />
      <circle cx="200" cy="204" r="80" />
      <circle cx="200" cy="204" r="40" strokeDasharray="2 2" />
      {/* Radiating Islamic star diagonals */}
      <line x1="200" y1="20" x2="200" y2="388" />
      <line x1="16" y1="204" x2="384" y2="204" />
      <line x1="70" y1="74" x2="330" y2="334" />
      <line x1="70" y1="334" x2="330" y2="74" />
      {/* Corner Arabesque curves */}
      <path d="M0 0 C120 40 160 80 200 204 C240 80 280 40 400 0" strokeWidth="0.8" />
      <path d="M0 400 C120 360 160 320 200 204 C240 320 280 360 400 400" strokeWidth="0.8" />
    </g>
  </svg>
);

/**
 * Dubai Architectural Skyline Outline (Burj Khalifa, Dubai Frame, Museum of the Future)
 * Used in bottom cards as shown in the reference image
 */
export const DubaiSkylineIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-16',
}) => (
  <svg
    viewBox="0 0 320 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="skylineGold" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#C5A880" />
        <stop offset="50%" stopColor="#F3BA42" />
        <stop offset="100%" stopColor="#A88428" />
      </linearGradient>
    </defs>
    {/* Base Horizon line */}
    <line x1="0" y1="76" x2="320" y2="76" stroke="url(#skylineGold)" strokeWidth="1.2" opacity="0.6" />

    {/* Low towers on left */}
    <rect x="10" y="55" width="14" height="21" stroke="url(#skylineGold)" strokeWidth="1" fill="#0A1021" />
    <line x1="14" y1="58" x2="14" y2="72" stroke="url(#skylineGold)" strokeWidth="0.8" opacity="0.6" />
    <line x1="20" y1="58" x2="20" y2="72" stroke="url(#skylineGold)" strokeWidth="0.8" opacity="0.6" />

    {/* Burj Khalifa (Spire & stepped tiers) */}
    <g stroke="url(#skylineGold)" strokeWidth="1" fill="#0A1021">
      {/* Spire */}
      <line x1="50" y1="4" x2="50" y2="20" strokeWidth="1.4" />
      {/* Tier 1 */}
      <path d="M48 20 L52 20 L53 32 L47 32 Z" />
      {/* Tier 2 */}
      <path d="M46 32 L54 32 L56 46 L44 46 Z" />
      {/* Tier 3 */}
      <path d="M43 46 L57 46 L59 62 L41 62 Z" />
      {/* Base */}
      <path d="M39 62 L61 62 L63 76 L37 76 Z" />
      {/* Central axis light */}
      <line x1="50" y1="20" x2="50" y2="76" strokeWidth="0.6" strokeDasharray="1 2" opacity="0.8" />
    </g>

    {/* Museum of the Future Torus Ring */}
    <g stroke="url(#skylineGold)" strokeWidth="1" fill="#0A1021">
      <ellipse cx="98" cy="62" rx="20" ry="14" />
      <ellipse cx="98" cy="62" rx="10" ry="7" fill="#070C18" />
      <path d="M86 60 Q98 56 110 60" strokeWidth="0.6" opacity="0.7" />
    </g>

    {/* Modern Financial towers */}
    <path d="M130 40 L142 34 L154 40 L154 76 L130 76 Z" stroke="url(#skylineGold)" strokeWidth="1" fill="#0A1021" />
    <line x1="142" y1="36" x2="142" y2="76" stroke="url(#skylineGold)" strokeWidth="0.7" opacity="0.5" />

    {/* Dubai Frame */}
    <g stroke="url(#skylineGold)" strokeWidth="1.2" fill="#0A1021">
      <rect x="175" y="30" width="32" height="46" rx="2" />
      <rect x="181" y="36" width="20" height="34" rx="1" fill="#070C18" />
    </g>

    {/* Burj Al Arab Sail Silhouette */}
    <g stroke="url(#skylineGold)" strokeWidth="1" fill="#0A1021">
      <path d="M228 76 L228 32 C236 34 246 44 248 76 Z" />
      <path d="M225 30 L228 76" strokeWidth="1.2" />
      <line x1="228" y1="42" x2="242" y2="42" strokeWidth="0.7" opacity="0.6" />
      <line x1="228" y1="52" x2="246" y2="52" strokeWidth="0.7" opacity="0.6" />
      <line x1="228" y1="64" x2="248" y2="64" strokeWidth="0.7" opacity="0.6" />
      {/* Helipad */}
      <line x1="222" y1="44" x2="230" y2="44" strokeWidth="1.2" />
    </g>

    {/* Far Right Skyscrapers */}
    <rect x="264" y="46" width="18" height="30" stroke="url(#skylineGold)" strokeWidth="1" fill="#0A1021" />
    <rect x="290" y="36" width="22" height="40" stroke="url(#skylineGold)" strokeWidth="1" fill="#0A1021" />
    <line x1="301" y1="36" x2="301" y2="28" stroke="url(#skylineGold)" strokeWidth="1.2" />
  </svg>
);

/**
 * Waving UAE Flag Graphic
 */
export const UaeWavingFlag: React.FC<{ className?: string }> = ({ className = 'w-16 h-10' }) => (
  <svg
    viewBox="0 0 120 75"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Horizontal Stripes (Green, White, Black) */}
    {/* Green Top */}
    <path d="M30 0 H120 V25 H30 Z" fill="#00732F" />
    {/* White Middle */}
    <path d="M30 25 H120 V50 H30 Z" fill="#FFFFFF" />
    {/* Black Bottom */}
    <path d="M30 50 H120 V75 H30 Z" fill="#000000" />
    {/* Vertical Red Mast Stripe */}
    <path d="M0 0 H30 V75 H0 Z" fill="#FF0000" />
    {/* Soft Sheen Wave */}
    <path
      d="M0 0 Q60 20 120 0 V75 Q60 55 0 75 Z"
      fill="white"
      opacity="0.08"
    />
  </svg>
);
