import React from 'react'

/**
 * Subtle repeating Islamic 8-point geometric star lattice pattern for section backgrounds.
 */
export function IslamicPattern({
  id = 'islamic-girih',
  stroke = '#D6A52B',
  opacity = 0.07,
  className = '',
}) {
  return (
    <div className={`islamic-pattern-bg ${className}`} aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <pattern
            id={id}
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke={stroke}
              strokeWidth="0.9"
              strokeOpacity={opacity}
            >
              {/* Outer square & rotated diamond */}
              <rect x="16" y="16" width="64" height="64" />
              <rect
                x="16"
                y="16"
                width="64"
                height="64"
                transform="rotate(45 48 48)"
              />
              {/* Inner 8-point star */}
              <polygon points="48,10 56,32 78,24 64,48 86,48 64,56 78,72 56,64 48,86 40,64 18,72 32,56 10,48 32,48 18,24 40,32" />
              <circle cx="48" cy="48" r="10" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  )
}

/**
 * Clean 8-point Islamic star ornament for floating geometric accents.
 */
export function StarOrnament({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        transform="rotate(45 24 24)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="24" cy="24" r="4" fill="currentColor" fillOpacity="0.35" />
    </svg>
  )
}
