import type {Color} from '@/lib/types'

/** Static class maps so Tailwind can see every class at build time. */
export const textColor: Record<Color, string> = {
  pink: 'text-pink',
  pinkdark: 'text-pink-dark',
  purple: 'text-purple',
  darkpurple: 'text-darkpurple',
  yellow: 'text-yellow',
  blue: 'text-blue',
  red: 'text-red',
  teal: 'text-teal',
  green: 'text-green',
  indigo: 'text-indigo',
  white: 'text-white',
}

/** Highlight colours that stay legible on light backgrounds. */
export const highlightOnLight: Record<Color, string> = {
  ...textColor,
  yellow: 'text-[#c9a800]',
  teal: 'text-[#13a57c]',
  green: 'text-[#05a45c]',
  white: 'text-purple',
}

export const bgColor: Record<Color, string> = {
  pink: 'bg-pink',
  pinkdark: 'bg-pink-dark',
  purple: 'bg-purple',
  darkpurple: 'bg-darkpurple',
  yellow: 'bg-yellow',
  blue: 'bg-blue',
  red: 'bg-red',
  teal: 'bg-teal',
  green: 'bg-green',
  indigo: 'bg-indigo',
  white: 'bg-white',
}

// Tailwind needs literal class names; keep these lists explicit.
export const buttonPrimary: Record<Color, string> = {
  // Magenta (#ff00db) with white text is only 3.3:1, so pink CTAs use the darker CTA shade (6.3:1).
  pink: 'bg-pink-dark border-pink-dark text-white hover:bg-white hover:text-pink-dark',
  pinkdark: 'bg-pink-dark border-pink-dark text-white hover:bg-white hover:text-pink-dark',
  purple: 'bg-purple border-purple text-white hover:bg-white hover:text-purple',
  darkpurple: 'bg-darkpurple border-darkpurple text-white hover:bg-white hover:text-darkpurple',
  yellow: 'bg-yellow border-yellow text-indigo hover:bg-white',
  blue: 'bg-blue border-blue text-white hover:bg-white hover:text-blue',
  red: 'bg-red-dark border-red-dark text-white hover:bg-white hover:text-red-dark',
  teal: 'bg-teal border-teal text-indigo hover:bg-white',
  green: 'bg-green border-green text-indigo hover:bg-white',
  indigo: 'bg-indigo border-indigo text-white hover:bg-white hover:text-indigo',
  white: 'bg-white border-white text-indigo hover:bg-transparent hover:text-white',
}

export const buttonSecondary: Record<Color, string> = {
  pink: 'border-pink text-current hover:bg-pink-dark hover:border-pink-dark hover:text-white',
  pinkdark: 'border-pink-dark text-current hover:bg-pink-dark hover:text-white',
  purple: 'border-purple text-current hover:bg-purple hover:text-white',
  darkpurple: 'border-darkpurple text-current hover:bg-darkpurple hover:text-white',
  yellow: 'border-yellow text-current hover:bg-yellow hover:text-indigo',
  blue: 'border-blue text-current hover:bg-blue hover:text-white',
  red: 'border-red text-current hover:bg-red-dark hover:border-red-dark hover:text-white',
  teal: 'border-teal text-current hover:bg-teal hover:text-indigo',
  green: 'border-green text-current hover:bg-green hover:text-indigo',
  indigo: 'border-indigo text-current hover:bg-indigo hover:text-white',
  white: 'border-white text-current hover:bg-white hover:text-indigo',
}

export const borderColor: Record<Color, string> = {
  pink: 'border-pink',
  pinkdark: 'border-pink-dark',
  purple: 'border-purple',
  darkpurple: 'border-darkpurple',
  yellow: 'border-yellow',
  blue: 'border-blue',
  red: 'border-red',
  teal: 'border-teal',
  green: 'border-green',
  indigo: 'border-indigo',
  white: 'border-white',
}

export const confettiColor: Record<Color, string> = {
  pink: '#ff00db',
  pinkdark: '#b20099',
  purple: '#7602ff',
  darkpurple: '#5100b0',
  yellow: '#ffe029',
  blue: '#086efa',
  red: '#ff584e',
  teal: '#78f7d1',
  green: '#08f085',
  indigo: '#15112a',
  white: '#ffffff',
}

export type Background = 'mint' | 'white' | 'layover' | 'indigo' | 'darkpurple'

export const sectionBg: Record<Background, string> = {
  mint: 'bg-mint text-indigo',
  white: 'bg-white text-indigo',
  layover: 'bg-layover text-indigo',
  indigo: 'bg-indigo text-white',
  darkpurple: 'bg-darkpurple text-white',
}

export const isDarkBg = (b?: string) => b === 'indigo' || b === 'darkpurple'

export const asColor = (c: unknown, fallback: Color = 'pink'): Color => (typeof c === 'string' && c in textColor ? (c as Color) : fallback)
