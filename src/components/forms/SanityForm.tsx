import type {Locale} from '@/lib/i18n'
import {t} from '@/lib/content'
import type {FormDoc} from '@/lib/types'
import {CtaButton} from '../ui/CtaButton'
import {RichText} from '../ui/RichText'
import {Form} from './Form'

const fallback = {
  en: {required: 'This field is required.', invalidEmail: 'Please enter a valid email address.', sending: 'Sending…', submit: 'Submit', error: 'Something went wrong. Please try again.'},
  fr: {required: 'Ce champ est obligatoire.', invalidEmail: 'Veuillez entrer une adresse courriel valide.', sending: 'Envoi…', submit: 'Envoyer', error: 'Une erreur est survenue. Veuillez réessayer.'},
}

/** Server wrapper: resolves localized labels and renders the success message on the server. */
export function SanityForm({form, locale, extra, dark, submitClassName}: {form: FormDoc; locale: Locale; extra?: Record<string, string>; dark?: boolean; submitClassName?: string}) {
  if (!form) return null
  const fb = fallback[locale.fieldId]
  return (
    <Form
      formDocId={form._id}
      formKey={form.formId}
      dark={dark}
      extra={extra}
      submitClassName={submitClassName}
      fields={(form.fields ?? []).map((f) => ({
        ...f,
        label: t(f.label, locale) ?? f.name,
        placeholder: t(f.placeholder, locale),
        options: (f.options ?? []).map((o) => t(o, locale) ?? '').filter(Boolean),
      }))}
      labels={{
        heading: t(form.heading, locale),
        submit: t(form.submitLabel, locale) ?? fb.submit,
        error: t(form.errorMessage, locale) ?? fb.error,
        required: fb.required,
        invalidEmail: fb.invalidEmail,
        sending: fb.sending,
      }}
      success={
        <div className="space-y-5">
          <RichText value={form.successMessage} locale={locale} className="prose-unwrapit type-h5" />
          {form.successButton ? <CtaButton link={form.successButton} locale={locale} /> : null}
        </div>
      }
    />
  )
}
