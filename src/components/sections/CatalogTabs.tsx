'use client'

import {useRef, useState, useSyncExternalStore, type ReactNode} from 'react'
import {usePathname} from 'next/navigation'
import {uiForPath} from '@/lib/ui-strings'

type Tab = {key: string; label: string; description?: string; ids: string[]}

const subscribePopState = (cb: () => void) => {
  window.addEventListener('popstate', cb)
  return () => window.removeEventListener('popstate', cb)
}

/**
 * Filterable, paginated gift catalogue. All cards are server-rendered (crawlable);
 * the client only toggles visibility. The selected tab is kept in the URL (?collection=).
 */
export function CatalogTabs({tabs, cards, pageSize, emptyLabel, labels}: {tabs: Tab[]; cards: Record<string, ReactNode>; pageSize: number; emptyLabel: string; labels: {previous: string; next: string}}) {
  const ui = uiForPath(usePathname())
  const fromUrl = useSyncExternalStore(subscribePopState, () => new URLSearchParams(location.search).get('collection'), () => null)
  const [selected, setSelected] = useState<number | null>(null)
  const active = selected ?? Math.max(0, tabs.findIndex((t) => t.label === fromUrl || t.key === fromUrl))
  const [page, setPage] = useState(0)
  const top = useRef<HTMLDivElement>(null)

  const select = (i: number) => {
    setSelected(i)
    setPage(0)
    const url = new URL(location.href)
    if (i === 0) url.searchParams.delete('collection')
    else url.searchParams.set('collection', tabs[i].label)
    history.replaceState(null, '', url)
  }

  const tab = tabs[active]
  const visible = new Set(tab.ids.slice(page * pageSize, (page + 1) * pageSize))
  const pages = Math.max(1, Math.ceil(tab.ids.length / pageSize))

  const go = (p: number) => {
    setPage(p)
    top.current?.scrollIntoView({behavior: 'smooth'})
  }

  return (
    <div ref={top} className="scroll-mt-32">
      <div role="tablist" aria-label={ui.giftCollections} className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-5">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={i === active}
            onClick={() => select(i)}
            className={`border px-4 py-2 text-left type-cta transition duration-300 ease-(--ease-out-soft) sm:py-2.5 sm:whitespace-nowrap ${i === active ? 'border-yellow bg-yellow' : 'border-stroke hover:-rotate-3 hover:border-stroke-dark'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab.description ? <p className="mx-auto mt-6 max-w-2xl text-muted sm:text-center">{tab.description}</p> : null}

      {tab.ids.length ? (
        <ul className="mx-auto mt-8 grid max-w-[1144px] gap-5 sm:grid-cols-2 sm:gap-6 lg:mt-10 lg:grid-cols-3 lg:gap-8" key={`${active}-${page}`}>
          {Object.entries(cards).map(([id, card]) => (
            <li key={id} hidden={!visible.has(id)} className="animate-[modal-in_.5s_var(--ease-out-soft)_both]">
              {card}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-center type-h5 text-muted">{emptyLabel}</p>
      )}

      {pages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-4 lg:mt-6" aria-label={ui.pagination}>
          <PageButton label={labels.previous} disabled={page === 0} onClick={() => go(page - 1)} flip />
          <span className="min-w-12 text-center type-h5 tabular-nums lg:font-extralight" aria-live="polite">
            {page + 1} / {pages}
          </span>
          <PageButton label={labels.next} disabled={page >= pages - 1} onClick={() => go(page + 1)} />
        </nav>
      )}
    </div>
  )
}

function PageButton({label, disabled, onClick, flip}: {label: string; disabled: boolean; onClick: () => void; flip?: boolean}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-16 place-items-center bg-layover transition duration-300 hover:bg-stroke disabled:opacity-40 disabled:hover:bg-layover lg:size-[45px]"
    >
      <svg viewBox="0 0 8 13" className={`h-[13px] w-2 ${flip ? 'rotate-180' : ''}`} aria-hidden>
        <path d="M1.5 1.5 6.5 6.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  )
}
