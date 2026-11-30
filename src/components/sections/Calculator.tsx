import {t} from '@/lib/content'
import {SanityForm} from '../forms/SanityForm'
import {Heading} from '../ui/Heading'
import {RichText} from '../ui/RichText'
import {BulletList} from './FormSection'
import {CalculatorWidget} from './CalculatorWidget'
import {Shell, type SectionProps} from './shared'

export function Calculator({section, ctx}: SectionProps) {
  const {locale} = ctx
  const L = (k: string, fb: string) => t(section[k], locale) ?? fb
  return (
    <Shell section={section}>
      <div className="container-site [&>*]:xl:mx-[13px]">
        <CalculatorWidget
          currency={section.currency ?? 'USD'}
          numberLocale={locale.htmlLang}
          maxQuantity={section.maxQuantity ?? 5000}
          denominations={section.denominations ?? [1, 5, 10, 25, 50, 100, 150, 200]}
          plans={(section.plans ?? []).map((p: any) => ({label: t(p.label, locale) ?? '', platformFee: p.platformFee ?? 0, activationFeePercent: p.activationFeePercent ?? 0}))}
          labels={{
            title: L('title', 'Calculator'),
            plan: L('planLabel', 'Plan Type'),
            gifts: L('giftsSuffix', 'Gifts'),
            budget: L('budgetLabel', 'Gifting Budget'),
            budgetNote: L('budgetNote', 'plus applicable fees'),
            platformFee: L('platformFeeLabel', 'Platform Fee'),
            activationFee: L('activationFeeLabel', 'Gift Activation Fee'),
            total: L('totalLabel', 'Total Estimated Cost'),
            quote: L('quoteButtonLabel', 'Get a Live Quote'),
          }}
          quote={
            <div className="grid gap-10 p-6 md:grid-cols-2 md:p-10">
              <div className="space-y-5 text-white">
                <Heading text={t(section.quoteHeading, locale)} color="teal" onDark className="display-2" />
                <RichText value={section.quoteBody} locale={locale} onDark className="prose-unwrapit type-h5 text-white/85" />
                <div className="[&_.prose-unwrapit]:text-white">
                  <BulletList bullets={section.quoteBullets} locale={locale} />
                </div>
              </div>
              <div className="bg-white p-6 md:p-8">
                <SanityForm form={section.form} locale={locale} />
              </div>
            </div>
          }
        />
      </div>
    </Shell>
  )
}
