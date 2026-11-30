'use client'

import {Children, useRef, useState, type ReactNode} from 'react'
import {usePathname} from 'next/navigation'
import {uiForPath} from '@/lib/ui-strings'
import {Pager} from './Pager'

const cols = {2: 'md:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3'}

/**
 * Client-side pagination. Every item is in the server HTML (so crawlers and LLMs see the
 * full list); items beyond the current page are hidden with `hidden`.
 */
export function PaginatedGrid({children, pageSize, columns = 2}: {children: ReactNode; pageSize: number; columns?: 2 | 3}) {
  const ui = uiForPath(usePathname())
  const items = Children.toArray(children)
  const pages = Math.max(1, Math.ceil(items.length / pageSize))
  const [page, setPage] = useState(0)
  const top = useRef<HTMLDivElement>(null)

  const go = (p: number) => {
    setPage(p)
    top.current?.scrollIntoView({behavior: 'smooth', block: 'start'})
  }

  return (
    <div ref={top} className="scroll-mt-32">
      <ul className={`grid gap-5 ${cols[columns]}`}>
        {items.map((child, i) => (
          <li key={i} hidden={Math.floor(i / pageSize) !== page} className="animate-[modal-in_.5s_var(--ease-out-soft)_both]" style={{animationDelay: `${(i % pageSize) * 40}ms`}}>
            {child}
          </li>
        ))}
      </ul>
      <Pager page={page} pages={pages} onChange={go} labels={{previous: ui.previous, next: ui.next, nav: ui.pagination}} className="mt-5" />
    </div>
  )
}
