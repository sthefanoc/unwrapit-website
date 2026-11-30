'use client'

import {useEffect, useRef, useState} from 'react'

/**
 * Animates the numeric part of values like "73,420+", "$300k+", "95%" or French "73 420+", "2,5 %"
 * when scrolled into view. The original separators are kept.
 * Server HTML always contains the final value; non-numeric values ("1 in 3") render as-is.
 */
export function CountUp({value, className}: {value: string; className?: string}) {
  const match = /^([^\d]*)(\d[\d,.\u00a0\u202f ]*\d|\d)([^]*)$/.exec(value)
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    const el = ref.current
    if (!el || !match || /\d\s+\w+\s+\d/.test(value)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [, prefix, num, suffix] = match
    const format = parseNumber(num)
    if (!format) return
    const {target, decimals} = format
    const fmt = (n: number) => prefix + formatNumber(n, decimals, format) + suffix
    let raf = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1600)
          const eased = 1 - Math.pow(1 - p, 4)
          setDisplay(fmt(target * eased))
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        setDisplay(fmt(0))
        raf = requestAnimationFrame(tick)
      },
      {threshold: 0.4},
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden>{display}</span>
    </span>
  )
}

type NumberFormat = {target: number; decimals: number; group: string; decimal: string}

/** Reads "73,420", "1.5", "73 420" or "2,5" and remembers which separators were used. */
function parseNumber(num: string): NumberFormat | null {
  const space = /[\u00a0\u202f ]/.exec(num)?.[0]
  let group = ''
  let decimal = '.'
  if (space) {
    group = space
    decimal = ','
  } else if (num.includes(',') && num.includes('.')) {
    group = ','
  } else if (num.includes(',')) {
    // "2,500" groups thousands, "2,5" is a French decimal.
    if (/,\d{3}(?!\d)/.test(num)) group = ','
    else decimal = ','
  }
  const normalized = num.split(group || '\u0000').join('').replace(decimal, '.')
  const target = Number.parseFloat(normalized)
  if (!Number.isFinite(target)) return null
  const decimals = normalized.includes('.') ? normalized.split('.')[1].length : 0
  return {target, decimals, group, decimal}
}

function formatNumber(n: number, decimals: number, {group, decimal}: NumberFormat) {
  const [int, frac] = n.toFixed(decimals).split('.')
  const grouped = group ? int.replace(/\B(?=(\d{3})+(?!\d))/g, group) : int
  return frac ? `${grouped}${decimal}${frac}` : grouped
}
