import type {PortableTextBlock} from 'next-sanity'

export type Localized<T> = {en?: T; fr?: T} | null | undefined
export type LString = Localized<string>
export type LRich = Localized<PortableTextBlock[]>

export type SanityImage = {
  _type?: string
  asset?: {_id: string; url: string; metadata?: {lqip?: string; dimensions?: {width: number; height: number; aspectRatio: number}}} | null
  hotspot?: {x: number; y: number}
  crop?: unknown
  alt?: LString
} | null | undefined

export type Color = 'pink' | 'pinkdark' | 'purple' | 'darkpurple' | 'yellow' | 'blue' | 'red' | 'teal' | 'green' | 'indigo' | 'white'

export type LinkValue = {
  _key?: string
  label?: LString
  kind?: 'href' | 'internal' | 'demo' | 'experience' | 'chat'
  href?: string
  internalPath?: string | null
  style?: 'primary' | 'secondary' | 'text'
  color?: Color
  newTab?: boolean
  trackingEvent?: string
} | null | undefined

export type Labels = Record<string, LString>

export type Section = {_type: string; _key: string; anchorId?: string; background?: string; [key: string]: any}

export type FormField = {
  _key: string
  name: string
  label?: LString
  placeholder?: LString
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox' | 'number'
  options?: LString[]
  required?: boolean
  width?: 'full' | 'half'
}

export type FormDoc = {
  _id: string
  title: string
  formId: string
  heading?: LString
  fields: FormField[]
  submitLabel?: LString
  successMessage?: LRich
  successButton?: LinkValue
  errorMessage?: LString
  redirectTo?: string
} | null | undefined
