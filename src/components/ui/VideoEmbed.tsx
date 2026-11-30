'use client'

import {useState} from 'react'

function toEmbed(url: string) {
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)(?:\?h=([a-z0-9]+)|\/([a-z0-9]+))?/i.exec(url)
  if (vimeo) {
    const hash = vimeo[2] ?? vimeo[3]
    return {
      provider: 'vimeo' as const,
      src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1&dnt=1${hash ? `&h=${hash}` : ''}`,
      thumb: null,
    }
  }
  const yt = /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/.exec(url)
  if (yt) {
    return {
      provider: 'youtube' as const,
      src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1`,
      thumb: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`,
    }
  }
  return null
}

/**
 * Lightweight video facade: shows a poster and only loads the third-party player on click.
 * Keeps Vimeo/YouTube JavaScript off the critical path (better LCP/INP).
 */
export function VideoEmbed({url, title, className = ''}: {url?: string; title?: string; className?: string}) {
  const [playing, setPlaying] = useState(false)
  if (!url) return null
  const embed = toEmbed(url)
  if (!embed) return null
  return (
    <div className={`relative aspect-video w-full overflow-hidden bg-indigo shadow-[0_30px_80px_-30px_rgb(21_17_42/0.5)] ${className}`}>
      {playing ? (
        <iframe
          src={embed.src}
          title={title ?? 'Video'}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 grid size-full place-items-center"
          aria-label={`Play video${title ? `: ${title}` : ''}`}
        >
          {embed.thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={embed.thumb} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-80 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100" />
          ) : (
            <span
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgb(255_0_219/0.45),transparent_45%),radial-gradient(circle_at_80%_70%,rgb(118_2_255/0.55),transparent_50%),radial-gradient(circle_at_60%_10%,rgb(120_247_209/0.35),transparent_40%)] transition duration-700 group-hover:scale-105"
            />
          )}
          {title ? <span className="absolute bottom-5 left-6 text-left type-h5 text-white">{title}</span> : null}
          <span className="relative grid size-20 place-items-center rounded-full bg-pink text-white shadow-lg transition duration-300 group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="ml-1 size-8" fill="currentColor" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  )
}
