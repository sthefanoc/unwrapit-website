'use client'

import {useActionState, useContext, useEffect, useId, type ReactNode} from 'react'
import {FormExtrasContext} from './FormExtrasContext'
import {useRouter} from 'next/navigation'
import {submitForm, type FormState} from '@/app/actions/submit-form'
import type {FormField} from '@/lib/types'
import {useSiteActions} from '../layout/SiteActions'

export type FormLabels = {
  heading?: string
  submit: string
  error: string
  required: string
  invalidEmail: string
  sending: string
}

type Props = {
  formDocId: string
  formKey: string
  fields: (Omit<FormField, 'label' | 'placeholder' | 'options'> & {label: string; placeholder?: string; options?: string[]})[]
  labels: FormLabels
  success: ReactNode
  extra?: Record<string, string>
  dark?: boolean
  submitClassName?: string
}

export function Form({formDocId, formKey, fields, labels, success, extra, dark, submitClassName}: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitForm, {status: 'idle'})
  const router = useRouter()
  const {track} = useSiteActions()
  const uid = useId()
  const ctxExtras = useContext(FormExtrasContext)
  const allExtra = {...ctxExtras, ...extra}

  useEffect(() => {
    if (state.status === 'success') {
      track('form_submit', {form: formKey})
      if (state.redirectTo) router.push(state.redirectTo)
    }
  }, [state, formKey, track, router])

  if (state.status === 'success' && !state.redirectTo) {
    return (
      <div role="status" className="animate-[modal-in_.5s_var(--ease-out-soft)] p-8 text-center">
        <div className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-teal text-3xl" aria-hidden>
          🎁
        </div>
        {success}
      </div>
    )
  }

  const input = `min-h-10 w-full rounded-xs border border-transparent px-4 py-2 text-base text-indigo outline-none transition placeholder:text-indigo/50 focus:border-purple focus:ring-2 focus:ring-purple/20 ${dark ? 'bg-white' : 'bg-layover focus:bg-white'}`

  return (
    <form action={action} className="grid grid-cols-2 gap-x-5 gap-y-6" noValidate={false}>
      {labels.heading ? <h3 className="col-span-2 type-h3">{labels.heading}</h3> : null}
      <input type="hidden" name="__form" value={formDocId} />
      <input type="hidden" name="__error" value={labels.error} />
      <input type="hidden" name="__t" ref={(el) => {
        if (el && !el.value) el.value = String(Date.now())
      }} />
      <input type="hidden" name="extra:Page" ref={(el) => {
        if (el) el.value = window.location.pathname
      }} />
      {Object.entries(allExtra).map(([k, v]) => (
        <input key={k} type="hidden" name={`extra:${k}`} value={v} />
      ))}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {fields.map((f) => {
        const id = `${uid}-${f.name}`
        const err = state.fieldErrors?.[f.name]
        const errId = err ? `${id}-err` : undefined
        const span = f.width === 'half' ? 'col-span-2 sm:col-span-1' : 'col-span-2'
        if (f.type === 'checkbox') {
          return (
            <label key={f._key} htmlFor={id} className={`${span} flex cursor-pointer items-start gap-3 type-legal`}>
              <input id={id} name={f.name} type="checkbox" required={f.required} className="mt-0.5 size-5 accent-purple" aria-describedby={errId} />
              <span>{f.label}</span>
            </label>
          )
        }
        return (
          <div key={f._key} className={span}>
            <label htmlFor={id} className="mb-2.5 block">
              {f.label}
              {f.required ? (
                <span className="text-pink-dark" aria-hidden>
                  {' '}
                  *
                </span>
              ) : null}
            </label>
            {f.type === 'textarea' ? (
              <textarea id={id} name={f.name} required={f.required} rows={5} placeholder={f.placeholder} className={`${input} resize-y`} aria-invalid={!!err} aria-describedby={errId} />
            ) : f.type === 'select' ? (
              <select id={id} name={f.name} required={f.required} className={input} aria-invalid={!!err} aria-describedby={errId} defaultValue="">
                <option value="" disabled>
                  {f.placeholder ?? '—'}
                </option>
                {(f.options ?? []).map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={id}
                name={f.name}
                type={f.type}
                required={f.required}
                placeholder={f.placeholder}
                autoComplete={autoComplete(f.name, f.type)}
                className={input}
                aria-invalid={!!err}
                aria-describedby={errId}
              />
            )}
            {err ? (
              <p id={errId} className="mt-1 type-legal text-red">
                {err === 'email' ? labels.invalidEmail : labels.required}
              </p>
            ) : null}
          </div>
        )
      })}

      {state.status === 'error' && state.message ? (
        <p role="alert" className="col-span-2 border-l-4 border-red bg-red/10 px-4 py-3 type-legal">
          {state.message}
        </p>
      ) : null}

      <div className="col-span-2">
        <button
          type="submit"
          disabled={pending}
          className={
            submitClassName ??
            'inline-flex min-h-12 w-full items-center justify-center rounded-xs border-2 border-purple bg-purple px-7 py-3 type-cta text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-purple disabled:opacity-60 lg:min-h-[58px]'
          }
        >
          {pending ? labels.sending : labels.submit}
        </button>
      </div>
    </form>
  )
}

function autoComplete(name: string, type: string) {
  if (type === 'email') return 'email'
  if (/first/i.test(name)) return 'given-name'
  if (/last/i.test(name)) return 'family-name'
  if (/company/i.test(name)) return 'organization'
  if (type === 'tel') return 'tel'
  return undefined
}
