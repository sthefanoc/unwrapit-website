import Link from 'next/link'
import {cacheLife} from 'next/cache'
import type {Locale} from '@/lib/i18n'
import {ui} from '@/lib/ui-strings'
import {resolveHref, t} from '@/lib/content'
import type {LayoutData} from '@/lib/site'
import {TrustBox} from './TrustBox'

/** Cached so the footer stays part of the static shell; refreshed daily. */
async function currentYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export async function Footer({layout, locale}: {layout: LayoutData; locale: Locale}) {
  const {navigation: nav} = layout
  const year = await currentYear()
  const copyright = (t(nav.copyright, locale) ?? '© {year} Unwrapit Inc.').replace('{year}', String(year))
  return (
    <footer className="site-footer">
      <div className="home-footer container-site">
        <div className="home-reviews"><TrustBox /></div>
        <div className="home-footer-badges">
          {(nav.footerBadges ?? []).slice(0, 2).map((badge: any, i: number) => <a key={badge._key} href={badge.url} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i === 0 ? '/images/home/7b39c.webp' : '/images/home/ad51b.webp'} alt={i === 0 ? 'Certified B Corporation' : '1% for the Planet'} width={i === 0 ? 172 : 72} height={87} loading="lazy" decoding="async" />
          </a>)}
        </div>
        <nav aria-label={ui(locale).footerNav}><ul>{(nav.footerLinks ?? []).map((link: any) => <li key={link._key}><Link href={resolveHref(link, locale) ?? '#'}>{t(link.label, locale)}</Link></li>)}</ul></nav>
        <p>{copyright}</p>
      </div>
    </footer>
  )
}
