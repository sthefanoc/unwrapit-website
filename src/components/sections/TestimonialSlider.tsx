'use client'

import {useEffect, useState, type ReactNode} from 'react'
import {usePathname} from 'next/navigation'
import {uiForPath} from '@/lib/ui-strings'
import {Pager} from '../ui/Pager'

/** Auto-advancing testimonial slider. Pauses on hover/focus and when reduced motion is preferred. */
export function TestimonialSlider({slides}: {slides: ReactNode[]}) {
  const ui = uiForPath(usePathname())
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = slides.length

  useEffect(() => {
    if (paused || n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setIndex((i) => (i + 1) % n), 7000)
    return () => clearInterval(id)
  }, [paused, n])

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="grid">
        {slides.map((s, i) => (
          <div
            key={i}
            className={`col-start-1 row-start-1 transition-all duration-700 ease-(--ease-out-soft) ${i === index ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-8 opacity-0'}`}
            aria-hidden={i !== index}
            inert={i !== index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${n}`}
          >
            {s}
          </div>
        ))}
      </div>
      <Pager page={index} pages={n} onChange={setIndex} labels={{previous: ui.previousTestimonial, next: ui.nextTestimonial}} className="mt-6 lg:mt-5" />
    </div>
  )
}
