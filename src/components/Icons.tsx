import type { CSSProperties, ReactNode } from 'react'

export type IconName =
  | 'flask'
  | 'atom'
  | 'play'
  | 'pause'
  | 'rotate'
  | 'trash'
  | 'sparkles'
  | 'check'
  | 'x'
  | 'plus'
  | 'cloud'
  | 'sphere'
  | 'ball'
  | 'dipole'
  | 'target'
  | 'arrow-right'
  | 'chevron-right'
  | 'layers'
  | 'lock'
  | 'flame'
  | 'beaker'
  | 'info'

const PATHS: Record<IconName, ReactNode> = {
  flask: (
    <>
      <path d="M9 3h6" />
      <path d="M10 3v5.2L5.3 17a2.4 2.4 0 0 0 2.1 3.5h9.2a2.4 2.4 0 0 0 2.1-3.5L14 8.2V3" />
      <path d="M7.4 14.5h9.2" />
    </>
  ),
  atom: (
    <>
      <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(45 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-45 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4.2" />
    </>
  ),
  play: <path d="M8 5.5v13l10-6.5-10-6.5Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <path d="M9 5.5v13" strokeWidth="3" />
      <path d="M15 5.5v13" strokeWidth="3" />
    </>
  ),
  rotate: (
    <>
      <path d="M4 10a8 8 0 0 1 13.7-4.6L20 8" />
      <path d="M20 4v4h-4" />
      <path d="M20 14a8 8 0 0 1-13.7 4.6L4 16" />
      <path d="M4 20v-4h4" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6.5 7l.8 12a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9l.8-12" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3l1.6 4.2L18 9l-4.4 1.8L12 15l-1.6-4.2L6 9l4.4-1.8L12 3Z" />
      <path d="M18.5 14.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" />
      <path d="M5 14l.7 1.8L7.5 16l-1.8.7L5 18.5l-.7-1.8L2.5 16l1.8-.7L5 14Z" />
    </>
  ),
  check: <path d="M4.5 12.5l4.6 4.5L19.5 6.5" />,
  x: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4-1.5A4.2 4.2 0 0 0 7 18Z" />
      <path d="M9 21h6" opacity="0.45" />
    </>
  ),
  sphere: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <ellipse cx="12" cy="12" rx="8.5" ry="3.2" opacity="0.55" />
      <path d="M12 3.5v17" opacity="0.55" />
    </>
  ),
  ball: (
    <>
      <circle cx="8" cy="13.5" r="4" />
      <circle cx="16.5" cy="8" r="3" />
      <path d="M11.1 11.2l2.8-1.9" />
    </>
  ),
  dipole: (
    <>
      <path d="M4 17L19 5" />
      <path d="M14 4.5L19.5 4l-.5 5.5" />
      <path d="M4 20h6" />
      <path d="M4 14v6" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  'arrow-right': (
    <>
      <path d="M4 12h16" />
      <path d="M14 6l6 6-6 6" />
    </>
  ),
  'chevron-right': <path d="M9 5l7 7-7 7" />,
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5 9-5Z" />
      <path d="M3 12l9 5 9-5" opacity="0.65" />
      <path d="M3 16l9 5 9-5" opacity="0.35" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  flame: (
    <>
      <path d="M12 21c4 0 6.5-2.6 6.5-6.2 0-4.3-3.8-6.1-4.8-10.8-2.1 1-3.7 3.2-3.7 5.4 0 1.4.5 2.2.5 3.2 0 1-.7 1.8-1.6 1.8-1.1 0-1.9-.8-2.2-2C5.5 13.4 5 15 5 16.4 5 19 7.5 21 12 21Z" />
    </>
  ),
  beaker: (
    <>
      <path d="M5 4h14" />
      <path d="M7 4v13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4" />
      <path d="M7 13h10" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5" />
      <circle cx="12" cy="7.8" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
}

export function Icon({
  name,
  size = 18,
  className = '',
  strokeWidth = 1.6,
  style,
}: {
  name: IconName
  size?: number
  className?: string
  strokeWidth?: number
  style?: CSSProperties
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      {PATHS[name]}
    </svg>
  )
}
