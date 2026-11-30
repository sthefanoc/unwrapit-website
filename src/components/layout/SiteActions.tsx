'use client'

import {createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode} from 'react'

type Actions = {
  openDemo: () => void
  openExperience: () => void
  openChat: () => void
  track: (event?: string, props?: Record<string, string>) => void
}

const Ctx = createContext<Actions | null>(null)

export const useSiteActions = () => {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSiteActions must be used inside <SiteActionsProvider>')
  return ctx
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    plausible?: (event: string, opts?: {props?: Record<string, string>}) => void
    Calendly?: {initPopupWidget: (opts: {url: string}) => void}
    $crisp?: unknown[][]
    CRISP_WEBSITE_ID?: string
  }
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve()
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = () => resolve()
    s.onerror = reject
    document.head.appendChild(s)
  })
}

function loadStyle(href: string) {
  if (document.querySelector(`link[href="${href}"]`)) return
  const l = document.createElement('link')
  l.rel = 'stylesheet'
  l.href = href
  document.head.appendChild(l)
}

export function SiteActionsProvider({
  demoUrl,
  crispWebsiteId,
  experienceModal,
  closeLabel,
  children,
}: {
  demoUrl?: string
  crispWebsiteId?: string
  experienceModal: ReactNode
  closeLabel: string
  children: ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [experienceOpen, setExperienceOpen] = useState(false)

  const track = useCallback((event?: string, props?: Record<string, string>) => {
    if (!event) return
    window.dataLayer?.push({event, ...props})
    window.plausible?.(event, props ? {props} : undefined)
  }, [])

  const openDemo = useCallback(async () => {
    track('book_demo_open')
    if (!demoUrl) return
    try {
      loadStyle('https://assets.calendly.com/assets/external/widget.css')
      await loadScript('https://assets.calendly.com/assets/external/widget.js')
      window.Calendly?.initPopupWidget({url: demoUrl})
    } catch {
      window.open(demoUrl, '_blank', 'noopener')
    }
  }, [demoUrl, track])

  const openChat = useCallback(async () => {
    track('chat_open')
    if (!crispWebsiteId) return
    window.$crisp = window.$crisp ?? []
    window.CRISP_WEBSITE_ID = crispWebsiteId
    window.$crisp.push(['do', 'chat:show'])
    window.$crisp.push(['do', 'chat:open'])
    await loadScript('https://client.crisp.chat/l.js').catch(() => undefined)
  }, [crispWebsiteId, track])

  const openExperience = useCallback(() => {
    track('experience_unwrapit_open')
    setExperienceOpen(true)
  }, [track])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (experienceOpen && !d.open) d.showModal()
    if (!experienceOpen && d.open) d.close()
  }, [experienceOpen])

  // Deep links: /#experience-unwrapit opens the modal, /#book-a-demo opens the scheduler.
  useEffect(() => {
    const onHash = () => {
      if (location.hash === '#experience-unwrapit') openExperience()
      if (location.hash === '#book-a-demo') openDemo()
    }
    onHash()
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [openDemo, openExperience])

  return (
    <Ctx.Provider value={{openDemo, openExperience, openChat, track}}>
      {children}
      <dialog
        ref={dialogRef}
        onClose={() => setExperienceOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setExperienceOpen(false)
        }}
        aria-labelledby="experience-modal-title"
        className="m-auto max-h-[92dvh] w-[min(1080px,94vw)] overflow-y-auto bg-mint p-0 text-indigo shadow-2xl backdrop:bg-indigo/70 backdrop:backdrop-blur-sm open:animate-[modal-in_.35s_var(--ease-out-soft)]"
      >
        <button
          type="button"
          onClick={() => setExperienceOpen(false)}
          className="absolute top-4 right-4 z-10 grid size-10 place-items-center rounded-full bg-white text-xl transition hover:rotate-90 hover:bg-pink hover:text-white"
          aria-label={closeLabel}
        >
          ×
        </button>
        {experienceOpen ? experienceModal : null}
      </dialog>
      <style>{`@keyframes modal-in{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}`}</style>
    </Ctx.Provider>
  )
}
