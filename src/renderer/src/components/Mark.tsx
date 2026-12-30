import { useId } from 'react'

const PATH = 'M0 0H13L20.5 25L28 0H41L27 44H14ZM45 0H57V44H45Z'

/** The VI mark. With a fraction it is a gauge: it fills from the bottom as the game arrives. */
export function Mark({ height, fraction = 1, className }: { height: number; fraction?: number; className?: string }): React.JSX.Element {
  const id = useId()
  return (
    <svg className={className} aria-hidden="true" width={(height * 57) / 44} height={height} viewBox="0 0 57 44">
      <clipPath id={id}>
        <path d={PATH} />
      </clipPath>
      <path d={PATH} fill="var(--surface-2)" />
      <g clipPath={`url(#${id})`}>
        <rect className="mark__fill" width="57" height="44" fill="var(--accent)" style={{ transform: `translateY(${(1 - fraction) * 44}px)` }} />
      </g>
    </svg>
  )
}
