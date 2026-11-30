'use client'

import {Chevron} from './Chevron'

/** Figma pager: two small square arrow buttons around a "1 / 4" counter. */
export function Pager({page, pages, onChange, labels, className = ''}: {page: number; pages: number; onChange: (page: number) => void; labels: {previous: string; next: string; nav?: string}; className?: string}) {
  if (pages < 2) return null
  const btn = 'grid size-[34px] place-items-center rounded-xs bg-layover transition hover:bg-stroke disabled:pointer-events-none disabled:opacity-40'
  return (
    <nav className={`flex items-center justify-center gap-4 ${className}`} aria-label={labels.nav}>
      <button type="button" className={btn} onClick={() => onChange(page - 1)} disabled={page === 0} aria-label={labels.previous}>
        <Chevron dir="left" />
      </button>
      <span className="min-w-10 text-center type-lead tabular-nums" aria-live="polite">
        {page + 1} / {pages}
      </span>
      <button type="button" className={btn} onClick={() => onChange(page + 1)} disabled={page === pages - 1} aria-label={labels.next}>
        <Chevron dir="right" />
      </button>
    </nav>
  )
}
