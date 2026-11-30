import {Fragment, type ElementType, type ReactNode} from 'react'
import type {Color} from '@/lib/types'
import {highlightOnLight, textColor} from './colors'

type Props = {
  as?: ElementType
  text?: string | null
  color?: Color
  onDark?: boolean
  className?: string
  id?: string
  children?: ReactNode
}

/**
 * Renders headings written as "Hassle-free gifting that *builds relationships*",
 * colouring the words between asterisks with an animated underline sweep.
 */
export function Heading({as: Tag = 'h2', text, color = 'pink', onDark, className, id, children}: Props) {
  if (!text && !children) return null
  const parts = (text ?? '').split(/(\*[^*]+\*)/g).filter(Boolean)
  const hlClass = onDark ? textColor[color] : highlightOnLight[color]
  return (
    <Tag className={className} id={id}>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <span key={i} className={`hl ${hlClass}`}>
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
      {children}
    </Tag>
  )
}
