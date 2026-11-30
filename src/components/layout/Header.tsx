'use client'

import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {uiForPath} from '@/lib/ui-strings'
import {useEffect, useRef, useState, type ReactNode} from 'react'

export type NavLink = {key: string; label: string; href?: string | null; action?: 'demo' | 'experience' | 'chat'}
export type NavItem = NavLink & {children: NavLink[]}

type Props = {
  homeHref: string
  items: NavItem[]
  buttons: ReactNode
  mobileButtons: ReactNode
  barButton?: ReactNode
  languageSwitcher: ReactNode
  labels: {menu: string; home: string; skip: string}
}

export function Header({homeHref, items, buttons, mobileButtons, barButton, languageSwitcher, labels}: Props) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const pathname = usePathname()
  // The desktop nav follows Navigation → Header in Sanity (How it works, Use cases ▾, Gift ideas, Pricing, Company ▾).
  const visibleItems = items
  const ui = uiForPath(pathname)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, {passive: true})
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on navigation (state derived during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMobileOpen(false)
    setOpenIndex(null)
  }

  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        setOpenIndex(null)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenIndex(null)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [mobileOpen])

  const isActive = (href?: string | null) => !!href && href !== '/' && (pathname === href || pathname.startsWith(`${href}/`))

  return (
    <>
      <a href="#main" className="sr-only z-[100] bg-indigo px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        {labels.skip}
      </a>
      <header
        className={`home-header fixed inset-x-0 top-0 z-50 h-(--header-height) border-b transition-all duration-300 ${scrolled || mobileOpen ? 'border-layover bg-mint/90 shadow-[0_8px_30px_-12px_rgb(21_17_42/0.18)] backdrop-blur-md' : 'border-transparent bg-mint'}`}
      >
        <div className="mx-auto flex h-full max-w-(--container-wide) items-center gap-6 px-5 sm:px-8">
          <Link href={homeHref} className="shrink-0 transition-transform hover:-rotate-2" aria-label={labels.home}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/home/6c5e5.svg" alt="Unwrapit" width={82} height={53} />
          </Link>

          <nav ref={navRef} aria-label={ui.mainNav} className="hidden flex-1 xl:block">
            <ul className="flex items-center gap-1">
              {visibleItems.map((item, i) => (
                <li key={item.key} className="relative" onMouseEnter={() => item.children.length && setOpenIndex(i)} onMouseLeave={() => setOpenIndex(null)}>
                  {item.children.length ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={openIndex === i}
                        onClick={() => setOpenIndex(openIndex === i ? null : i)}
                        className="flex items-center gap-1.5 px-3 py-2 text-base whitespace-nowrap transition-colors hover:text-purple"
                      >
                        {item.label}
                        <svg viewBox="0 0 12 12" className={`size-3 transition-transform duration-300 ${openIndex === i ? 'rotate-180' : ''}`} aria-hidden>
                          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
                        </svg>
                      </button>
                      <div
                        className={`absolute top-full left-0 pt-2 transition-all duration-200 ${openIndex === i ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'}`}
                      >
                        <ul className="min-w-60 rounded-xs border border-stroke bg-mint p-2 shadow-[0_12px_30px_-12px_rgb(21_17_42/0.25)]">
                          {item.children.map((c) => (
                            <li key={c.key}>
                              <Link
                                href={c.href ?? '#'}
                                className={`block rounded-xs px-4 py-2.5 transition-colors hover:bg-layover hover:text-purple ${isActive(c.href) ? 'text-purple' : ''}`}
                              >
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  ) : (
                    <Link
                      href={item.href ?? '#'}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className="relative px-3 py-2 text-base whitespace-nowrap transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-pink after:transition-transform after:duration-300 hover:text-purple hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions ml-auto hidden items-center gap-3 xl:flex">
            {languageSwitcher}
            {buttons}
          </div>

          <div className="ml-auto flex items-center xl:hidden">{barButton}</div>

          <button
            type="button"
            className="-mr-2 grid size-11 shrink-0 place-items-center xl:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={labels.menu}
            onClick={() => setMobileOpen((o) => !o)}
          >
            <span className="relative block h-4 w-6" aria-hidden>
              <span className={`absolute left-0 h-0.5 w-6 bg-indigo transition-all duration-300 ${mobileOpen ? 'top-1.5 rotate-45' : 'top-0'}`} />
              <span className={`absolute top-1.5 left-0 h-0.5 w-6 bg-indigo transition-opacity ${mobileOpen ? 'opacity-0' : ''}`} />
              <span className={`absolute left-0 h-0.5 w-6 bg-indigo transition-all duration-300 ${mobileOpen ? 'top-1.5 -rotate-45' : 'top-3'}`} />
            </span>
          </button>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`fixed inset-x-0 top-(--header-height) bottom-0 z-40 overflow-y-auto bg-mint transition-all duration-300 xl:hidden ${mobileOpen ? 'visible opacity-100' : 'invisible -translate-y-2 opacity-0'}`}
        inert={!mobileOpen}
      >
        <nav aria-label={ui.mobileNav} className="px-5 pt-4 pb-10 sm:px-8">
          <ul className="divide-y divide-stroke">
            <li>
              <Link href={homeHref} className="block py-4 type-h3">
                {labels.home}
              </Link>
            </li>
            {items.map((item) => (
              <li key={item.key} className="py-2">
                {item.href && !item.children.length ? (
                  <Link href={item.href} className="block py-2 type-h3">
                    {item.label}
                  </Link>
                ) : (
                  <>
                    <p className="py-2 type-tag text-muted">{item.label}</p>
                    <ul className="pb-2">
                      {item.children.map((c) => (
                        <li key={c.key}>
                          <Link href={c.href ?? '#'} className="block py-2 pl-3 type-h5">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3">{mobileButtons}</div>
          <div className="mt-8">{languageSwitcher}</div>
        </nav>
      </div>
    </>
  )
}
