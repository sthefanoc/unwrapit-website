'use client'

import {useEffect, useRef, type ElementType, type ReactNode} from 'react'

/**
 * Fades and lifts content in when it scrolls into view.
 *
 * Nothing is ever hidden in the server HTML. After hydration, elements already on screen are
 * marked visible immediately; only below-the-fold elements are hidden (via the `reveal-ready`
 * class that <RevealReady> adds once all Reveal effects have run) and animate in later.
 * This keeps LCP and crawlers unaffected.
 */
export function Reveal({
  as: Tag = 'div',
  delay = 0,
  className = '',
  children,
  ...rest
}: {as?: ElementType; delay?: number; className?: string; children: ReactNode; [key: string]: unknown}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight && r.bottom > 0) {
      el.classList.add('is-visible')
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        }
      },
      {rootMargin: '0px 0px -6% 0px', threshold: 0.05},
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={delay ? {['--reveal-delay' as string]: `${delay}ms`} : undefined} {...rest}>
      {children}
    </Tag>
  )
}

/** Render once, after the page content: enables the hidden state for below-the-fold reveals. */
export function RevealReady() {
  useEffect(() => {
    document.documentElement.classList.add('reveal-ready')
  }, [])
  return null
}
