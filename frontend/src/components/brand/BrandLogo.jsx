export default function BrandLogo({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect width="44" height="44" rx="11" fill="url(#huShieldBg)" />
      <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="10.25" stroke="#E5B84B" strokeOpacity="0.45" strokeWidth="1.2" />
      <path
        d="M22 8.5L32.5 13V21.5C32.5 28.1 28 33.4 22 35.8C16 33.4 11.5 28.1 11.5 21.5V13L22 8.5Z"
        fill="#0A201B"
        fillOpacity="0.45"
        stroke="#E5B84B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="20.5" cy="20.5" r="4.8" stroke="#FFFFFF" strokeWidth="2.1" />
      <path d="M24.2 24.2L27.6 27.6" stroke="#E5B84B" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="20.5" cy="20.5" r="1.5" fill="#E5B84B" />
      <defs>
        <linearGradient id="huShieldBg" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1D7A60" />
          <stop offset="1" stopColor="#0E2D26" />
        </linearGradient>
      </defs>
    </svg>
  );
}
