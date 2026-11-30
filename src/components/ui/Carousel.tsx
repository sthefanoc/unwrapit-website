'use client'

import {Children, useCallback, useEffect, useRef, useState, type ReactNode} from 'react'
import {usePathname} from 'next/navigation'
import {uiForPath} from '@/lib/ui-strings'
import {Chevron} from './Chevron'

/**
 * Accessible scroll-snap carousel (works as a plain scroll area without JS). Figma controls:
 * a dot per slide and two small arrows underneath, aligned left.
 */
export function Carousel({children, label, dots = false}: {children: ReactNode; label?: string; dots?: boolean}) {
  const ui = uiForPath(usePathname())
  const ref = useRef<HTMLDivElement>(null)
  const count = Children.count(children)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)
  const [active, setActive] = useState(0)

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
    const slides = Array.from(el.children) as HTMLElement[]
    const index = slides.findIndex((s) => s.offsetLeft - el.offsetLeft >= el.scrollLeft - 8)
    setActive(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 ? slides.length - 1 : Math.max(0, index))
  }, [])

  useEffect(() => {
    update()
    const el = ref.current
    el?.addEventListener('scroll', update, {passive: true})
    window.addEventListener('resize', update)
    return () => {
      el?.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({left: dir * ref.current.clientWidth * 0.9, behavior: 'smooth'})
  const goTo = (i: number) => {
    const el = ref.current
    const slide = el?.children[i] as HTMLElement | undefined
    if (el && slide) el.scrollTo({left: slide.offsetLeft - el.offsetLeft, behavior: 'smooth'})
  }

  const btn = 'grid size-8 place-items-center transition hover:text-purple disabled:pointer-events-none disabled:opacity-30'

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={ref}
        className="-mx-(--gutter) flex snap-x snap-mandatory scroll-px-(--gutter) gap-10 overflow-x-auto px-(--gutter) pb-2 [--gutter:clamp(24px,7.778vw,112px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
      >
        {children}
      </div>
      {(canPrev || canNext) && (
        <div className="mt-8 flex flex-col gap-3">
          {dots ? (
            <div className="flex">
              {Array.from({length: count}, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${i + 1} / ${count}`}
                  aria-current={i === active}
                  className="group grid size-6 place-items-center"
                >
                  {/* 8px dot inside a 24px tap target (WCAG 2.5.8). */}
                  <span className={`size-2 rounded-full transition-colors ${i === active ? 'bg-indigo' : 'bg-stroke group-hover:bg-stroke-dark'}`} />
                </button>
              ))}
            </div>
          ) : null}
          <div className="-ml-2 flex gap-1">
            <button type="button" className={btn} onClick={() => scroll(-1)} disabled={!canPrev} aria-label={ui.previous}>
              <Chevron dir="left" />
            </button>
            <button type="button" className={btn} onClick={() => scroll(1)} disabled={!canNext} aria-label={ui.next}>
              <Chevron dir="right" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
