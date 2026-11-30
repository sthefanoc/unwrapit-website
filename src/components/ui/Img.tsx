import {Image} from 'next-sanity/image'
import type {Locale} from '@/lib/i18n'
import {t} from '@/lib/content'
import type {SanityImage} from '@/lib/types'

type Props = {
  image: SanityImage
  locale: Locale
  alt?: string
  className?: string
  sizes?: string
  width?: number
  height?: number
  priority?: boolean
  fill?: boolean
}

/**
 * Sanity image with responsive srcset, AVIF/WebP, LQIP blur placeholder and localized alt text.
 * Falls back to a plain <img> in offline preview mode (images still on the Webflow CDN).
 */
export function Img({image, locale, alt, className, sizes = '(min-width: 1024px) 50vw, 100vw', width, height, priority, fill}: Props) {
  const url = image?.asset?.url
  if (!url) return null
  const altText = alt ?? t(image?.alt, locale) ?? ''
  const dims = image?.asset?.metadata?.dimensions

  if (!url.startsWith('https://cdn.sanity.io/')) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={altText}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        width={width ?? dims?.width}
        height={height ?? dims?.height}
        style={fill ? {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'} : undefined}
      />
    )
  }

  const lqip = image?.asset?.metadata?.lqip
  return (
    <Image
      src={image as any}
      alt={altText}
      className={className}
      sizes={sizes}
      {...(fill ? {fill: true} : {width, height})}
      preload={priority}
      placeholder={lqip && !url.endsWith('.svg') ? 'blur' : 'empty'}
    />
  )
}
