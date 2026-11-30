/**
 * Permanent redirects carried over from Webflow (additional-resources/301-redirects.csv).
 * Chains are collapsed so every old URL reaches its final destination in one hop,
 * and each redirect also applies to the French (/fr-ca) version of the URL.
 */
const webflow: [string, string][] = [
  ['/resources/terms-conditions', '/resources/terms-service'],
  ['/resources/terms-service', '/resources/terms-of-service'],
  ['/our-story', '/about-us'],
  ['/pages/reimagine-corporate-gifting', '/'],
  ['/product', '/corporate-gifting'],
  ['/news/corporate-gifting-companies-with-a-global-reach', '/article/corporate-gifting-companies'],
  ['/corporate-gifting', '/article/corporate-gifting'],
  ['/gift-ideas-new', '/gift-ideas'],
  ['/brand-experiences', '/use-cases/brand-experiences'],
  ['/gift-ideas-old', '/gift-ideas'],
  ['/use-cases/all', '/'],
  ['/use-cases', '/'],
  ['/use-cases/event-gifting-attendees-and-speakers', '/use-cases/event-gifting'],
  ['/pages/customer-appreciation-gifts', '/use-cases/client-and-prospect-gifting'],
  ['/gift-ideas/volunteer-member-appreciation-gifts', '/gift-ideas/volunteer-appreciation-gifts'],
]

// Old Webflow-only pages that no longer exist.
const retired: [string, string][] = [
  ['/old-home', '/'],
  ['/old-home-2', '/'],
  ['/archive', '/'],
  ['/library', '/'],
  ['/slider-demos', '/'],
  ['/gift-category-page-new', '/gift-ideas'],
  ['/recipient-experience', '/how-it-works'],
]

function resolve(map: Map<string, string>, from: string) {
  let to = map.get(from)!
  const seen = new Set([from])
  while (map.has(to) && !seen.has(to)) {
    seen.add(to)
    to = map.get(to)!
  }
  return to
}

export function redirects() {
  const map = new Map([...webflow, ...retired])
  return [...map.keys()].flatMap((from) => {
    const to = resolve(map, from)
    return [
      {source: from, destination: to, permanent: true},
      {source: `/fr-ca${from}`, destination: to === '/' ? '/fr-ca' : `/fr-ca${to}`, permanent: true},
    ]
  })
}
