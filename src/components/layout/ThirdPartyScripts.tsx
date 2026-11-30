import Script from 'next/script'

/**
 * Analytics and widgets from the old Webflow custom code, loaded so they never block rendering.
 * - GTM + Plausible: after hydration.
 * - Crisp chat: idle-time (lazyOnload).
 * - Calendly: loaded on demand when a "Book a demo" button is clicked (see SiteActions).
 * Disabled outside production so local testing doesn't pollute analytics.
 */
export function ThirdPartyScripts({gtmId, plausibleDomain, crispWebsiteId}: {gtmId?: string; plausibleDomain?: string; crispWebsiteId?: string}) {
  if (process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_DISABLE_ANALYTICS === '1') return null
  return (
    <>
      {gtmId ? (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId.replace(/[^A-Z0-9-]/gi, '')}');`}
        </Script>
      ) : null}
      {plausibleDomain ? <Script src="https://plausible.io/js/plausible.outbound-links.js" data-domain={plausibleDomain} strategy="afterInteractive" /> : null}
      {crispWebsiteId ? (
        <Script id="crisp" strategy="lazyOnload">
          {`window.$crisp=window.$crisp||[];window.CRISP_WEBSITE_ID=${JSON.stringify(crispWebsiteId)};(function(){var d=document,s=d.createElement("script");s.src="https://client.crisp.chat/l.js";s.async=1;d.head.appendChild(s);})();`}
        </Script>
      ) : null}
    </>
  )
}
