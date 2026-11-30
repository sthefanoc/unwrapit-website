'use client'

import {useState, useSyncExternalStore} from 'react'

const COOKIE = 'cookie_notice=1'
const subscribe = () => () => {}
const needsNotice = () => !document.cookie.includes(COOKIE)

/** Informational cookie notice (analytics only, no personal data), remembered per browser. */
export function CookieNotice({text, button, label}: {text: string; button: string; label: string}) {
  const pending = useSyncExternalStore(subscribe, needsNotice, () => false)
  const [dismissed, setDismissed] = useState(false)
  if (!pending || dismissed || !text) return null
  return (
    <div role="region" aria-label={label} className="fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-xl animate-[modal-in_.5s_var(--ease-out-soft)] items-center gap-4 border-2 border-indigo bg-white p-4 type-legal shadow-[6px_6px_0_0_var(--color-indigo)] sm:left-auto">
      <p className="flex-1">{text}</p>
      <button
        type="button"
        onClick={() => {
          document.cookie = `${COOKIE}; max-age=31536000; path=/; samesite=lax`
          setDismissed(true)
        }}
        className="shrink-0 border-2 border-indigo bg-indigo px-4 py-2 text-white transition hover:bg-white hover:text-indigo"
      >
        {button}
      </button>
    </div>
  )
}
