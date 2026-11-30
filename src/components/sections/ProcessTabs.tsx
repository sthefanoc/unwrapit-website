'use client'

import {useId, useRef, useState, type KeyboardEvent, type ReactNode} from 'react'

type Tab = {key: string; title: string; icon: ReactNode; body: ReactNode; image: ReactNode}

/**
 * Figma "gifting process": step list on the left, the active step's copy and screenshot on the
 * right. Phones show one step at a time with dots to switch. WAI-ARIA tabs with arrow keys.
 */
export function ProcessTabs({tabs}: {tabs: Tab[]}) {
  const [active, setActive] = useState(0)
  const id = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (active + dir + tabs.length) % tabs.length
    setActive(next)
    refs.current[next]?.focus()
  }

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,346fr)_minmax(0,870fr)] lg:gap-0">
      <div role="tablist" aria-orientation="vertical" className="hidden flex-col gap-[30px] lg:flex" onKeyDown={onKey}>
        {tabs.map((tab, i) => (
          <button
            key={tab.key}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`group flex items-center gap-5 text-left type-h5 transition-colors ${i === active ? 'font-medium' : 'text-muted hover:text-indigo'}`}
          >
            <span className={`transition-transform duration-300 ${i === active ? 'scale-110' : 'group-hover:scale-110'}`}>{tab.icon}</span>
            {tab.title}
          </button>
        ))}
      </div>
      <div className="lg:border-l lg:border-stroke lg:pl-[60px]">
        {tabs.map((tab, i) => (
          <div
            key={tab.key}
            role="tabpanel"
            id={`${id}-panel-${i}`}
            aria-labelledby={`${id}-tab-${i}`}
            hidden={i !== active}
            className="animate-[modal-in_.45s_var(--ease-out-soft)]"
          >
            <div className="flex flex-col gap-5 lg:gap-6">
              <div className="order-2 lg:order-1">
                <h3 className="mb-2 type-h6 font-normal lg:hidden">{tab.title}</h3>
                {tab.body}
              </div>
              <div className="order-1 lg:order-2">{tab.image}</div>
            </div>
          </div>
        ))}
        <div className="mt-6 flex justify-center lg:hidden">
          {tabs.map((tab, i) => (
            <button key={tab.key} type="button" onClick={() => setActive(i)} aria-label={tab.title} aria-current={i === active} className="group grid size-6 place-items-center">
              {/* 8px dot inside a 24px tap target (WCAG 2.5.8). */}
              <span className={`size-2 rounded-full transition-colors ${i === active ? 'bg-indigo' : 'bg-stroke'}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
