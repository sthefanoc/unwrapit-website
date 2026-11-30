/** Thin chevron icon used by pagers, carousels and accordions. */
export function Chevron({dir, className = 'size-4'}: {dir: 'left' | 'right' | 'down'; className?: string}) {
  const d = dir === 'left' ? 'M10 3 5 8l5 5' : dir === 'right' ? 'm6 3 5 5-5 5' : 'm3 6 5 5 5-5'
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}
