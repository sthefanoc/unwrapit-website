/**
 * Screen-reader-only labels (aria-label, captions). They never show on screen, so they live in
 * code rather than in the Studio. Visible copy belongs in Sanity (Template settings → Labels).
 */
import type {Locale} from './i18n'

const en = {
  previous: 'Previous',
  next: 'Next',
  close: 'Close',
  pagination: 'Pagination',
  breadcrumb: 'Breadcrumb',
  mainNav: 'Main',
  mobileNav: 'Mobile',
  footerNav: 'Footer',
  cookieNotice: 'Cookie notice',
  giftCollections: 'Gift collections',
  planComparison: 'Plan comparison',
  previousTestimonial: 'Previous testimonial',
  nextTestimonial: 'Next testimonial',
}

export type UiStrings = Record<keyof typeof en, string>

const fr: UiStrings = {
  previous: 'Précédent',
  next: 'Suivant',
  close: 'Fermer',
  pagination: 'Pagination',
  breadcrumb: "Fil d'Ariane",
  mainNav: 'Navigation principale',
  mobileNav: 'Navigation mobile',
  footerNav: 'Pied de page',
  cookieNotice: 'Avis sur les témoins',
  giftCollections: 'Collections de cadeaux',
  planComparison: 'Comparaison des forfaits',
  previousTestimonial: 'Témoignage précédent',
  nextTestimonial: 'Témoignage suivant',
}

const strings = {en, fr}

export const ui = (locale: Pick<Locale, 'fieldId'>): UiStrings => strings[locale.fieldId]

/** For client components: the locale is read from the URL (French lives under /fr-ca). */
export const uiForPath = (pathname: string | null): UiStrings =>
  pathname === '/fr-ca' || pathname?.startsWith('/fr-ca/') ? strings.fr : strings.en
