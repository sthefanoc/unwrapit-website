'use client'

import Script from 'next/script'
import {useEffect, useRef} from 'react'

declare global {
  interface Window {
    Trustpilot?: {loadFromElement: (el: HTMLElement | null, forceReload?: boolean) => void}
  }
}

/**
 * Trustpilot's TrustBox snippet, pasted verbatim — Trustpilot asks that the widget code not be modified.
 * It's injected as raw HTML so the markup stays byte-for-byte what they supplied.
 */
const TRUSTBOX_HTML = `<!-- TrustBox widget - Micro Review Count -->
<div
	class="trustpilot-widget"
  data-locale="en-US"
  data-template-id="5419b6a8b0d04a076446a9ad"
  data-businessunit-id="63580f6714aa6f9708fd33bf"
  data-style-height="24px"
  data-style-width="100%"
  data-theme="light"
  data-min-review-count="50"
  data-style-alignment="center">
  <a href="https://www.trustpilot.com/review/unwrapit.com" target="_blank" rel="noopener">Trustpilot</a>
</div>
<!-- End TrustBox widget -->`

/** Renders the TrustBox and loads Trustpilot's bootstrap script (the "TrustBox script" from the old Webflow head code). */
export function TrustBox() {
  const ref = useRef<HTMLDivElement>(null)

  const load = () => window.Trustpilot?.loadFromElement(ref.current?.querySelector('.trustpilot-widget') as HTMLElement | null, true)

  // Covers the case where the bootstrap script was already loaded before this component mounted.
  useEffect(load, [])

  return (
    <>
      <div ref={ref} className="home-trustbox" dangerouslySetInnerHTML={{__html: TRUSTBOX_HTML}} />
      <Script src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js" strategy="lazyOnload" onReady={load} />
    </>
  )
}
