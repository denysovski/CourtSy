/* The one arrow on the site: a round badge with a single arrow in it.
 *
 * Black badge, white arrow. On a dark surface the two swap, so it is always
 * readable. It never moves, turns or grows on hover; size, surface and the
 * hover rule live in styles/arrow.css and nowhere else. `className` is for
 * placing it (a corner of a card, say), never for restyling it.
 */
export default function Arrow({ dir = 'right', className = '' }) {
  return (
    <span className={`arr ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d={dir === 'left' ? 'M19 12H5M11 18l-6-6 6-6' : 'M5 12h14M13 6l6 6-6 6'}
          stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
