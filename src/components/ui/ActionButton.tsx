'use client'

import type {ReactNode} from 'react'
import {useSiteActions} from '../layout/SiteActions'

export function ActionButton({
  action,
  className,
  event,
  children,
}: {
  action: 'demo' | 'experience' | 'chat'
  className?: string
  event?: string
  children: ReactNode
}) {
  const {openDemo, openExperience, openChat, track} = useSiteActions()
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => {
        track(event)
        if (action === 'demo') openDemo()
        else if (action === 'experience') openExperience()
        else openChat()
      }}
    >
      {children}
    </button>
  )
}

export function TrackedLink({href, className, event, newTab, children}: {href: string; className?: string; event?: string; newTab?: boolean; children: ReactNode}) {
  const {track} = useSiteActions()
  return (
    <a href={href} className={className} onClick={() => track(event)} {...(newTab ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>
      {children}
    </a>
  )
}
