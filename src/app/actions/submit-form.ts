'use server'

import {headers} from 'next/headers'
import {client} from '@/sanity/lib/client'
import {isSanityConfigured} from '@/sanity/env'
import {formByIdQuery} from '@/sanity/queries'

export type FormState = {status: 'idle' | 'success' | 'error'; message?: string; fieldErrors?: Record<string, string>; redirectTo?: string}

type FormDefinition = {
  _id: string
  title: string
  formId: string
  fields: {name: string; label?: {en?: string}; type: string; required?: boolean}[]
  recipients?: string[]
  emailSubject?: string
  redirectTo?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]!)

// Naive in-memory throttle per IP (per server instance). Good enough against casual spam.
const hits = new Map<string, number[]>()
function throttled(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 8
}

async function loadForm(id: string): Promise<FormDefinition | null> {
  if (!isSanityConfigured) {
    const {localFetch} = await import('@/sanity/lib/local-dataset')
    return localFetch<FormDefinition | null>(formByIdQuery, {id})
  }
  // Uncached: recipients must always be current.
  return client.withConfig({useCdn: false}).fetch<FormDefinition | null>(formByIdQuery, {id})
}

export async function submitForm(_prev: FormState, formData: FormData): Promise<FormState> {
  const formDocId = String(formData.get('__form') ?? '')
  const errorMessage = String(formData.get('__error') ?? 'Something went wrong. Please try again.')

  // Honeypot: real people never fill the hidden "website" field.
  if (String(formData.get('website') ?? '').trim()) return {status: 'success'}
  // Submissions faster than 2 seconds after render are almost always bots.
  const startedAt = Number(formData.get('__t') ?? 0)
  if (startedAt && Date.now() - startedAt < 2000) return {status: 'success'}

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (throttled(ip)) return {status: 'error', message: errorMessage}

  const form = await loadForm(formDocId)
  if (!form) return {status: 'error', message: errorMessage}

  const values: Record<string, string> = {}
  const fieldErrors: Record<string, string> = {}
  for (const f of form.fields ?? []) {
    const raw = formData.get(f.name)
    const value = f.type === 'checkbox' ? (raw ? 'Yes' : 'No') : String(raw ?? '').trim().slice(0, 5000)
    values[f.label?.en ?? f.name] = value
    if (f.required && (!value || value === 'No')) fieldErrors[f.name] = 'required'
    if (f.type === 'email' && value && !EMAIL.test(value)) fieldErrors[f.name] = 'email'
  }
  // Extra context fields sent by components (e.g. calculator totals, page URL).
  for (const [k, v] of formData.entries()) {
    if (k.startsWith('extra:')) values[k.slice(6)] = String(v).slice(0, 500)
  }
  if (Object.keys(fieldErrors).length) return {status: 'error', message: errorMessage, fieldErrors}

  const replyTo = form.fields.find((f) => f.type === 'email')
  const replyToValue = replyTo ? String(formData.get(replyTo.name) ?? '') : undefined
  const subject = form.emailSubject || `New submission: ${form.title}`
  const rows = Object.entries(values)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#57617c;vertical-align:top">${escape(k)}</td><td style="padding:6px 0">${escape(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')
  const html = `<div style="font-family:Arial,sans-serif;color:#15112a"><h2 style="font-weight:400">${escape(subject)}</h2><table>${rows}</table><p style="color:#9aa1b5;font-size:12px">Form: ${escape(form.formId)} · Sent from unwrapit.com</p></div>`
  const text = Object.entries(values).map(([k, v]) => `${k}: ${v}`).join('\n')

  const apiKey = process.env.RESEND_API_KEY
  const recipients = (form.recipients ?? []).filter((r) => EMAIL.test(r))
  if (!apiKey || !recipients.length) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[forms] ${form.formId} → ${recipients.join(', ') || '(no recipients)'}\n${text}`)
      return {status: 'success', redirectTo: form.redirectTo}
    }
    console.error(`[forms] Cannot deliver ${form.formId}: ${!apiKey ? 'RESEND_API_KEY missing' : 'no recipients configured'}`)
    return {status: 'error', message: errorMessage}
  }

  try {
    const {Resend} = await import('resend')
    const resend = new Resend(apiKey)
    const {error} = await resend.emails.send({
      from: process.env.FORMS_FROM_EMAIL || 'Unwrapit Website <website@unwrapit.com>',
      to: recipients,
      replyTo: replyToValue && EMAIL.test(replyToValue) ? replyToValue : undefined,
      subject,
      html,
      text,
    })
    if (error) throw new Error(error.message)
  } catch (e) {
    console.error('[forms] Delivery failed', e)
    return {status: 'error', message: errorMessage}
  }

  return {status: 'success', redirectTo: form.redirectTo}
}
