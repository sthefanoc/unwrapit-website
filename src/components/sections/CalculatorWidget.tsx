'use client'

import {useMemo, useRef, useState, type ReactNode} from 'react'
import {usePathname} from 'next/navigation'
import {uiForPath} from '@/lib/ui-strings'
import {FormExtrasContext} from '../forms/FormExtrasContext'

type Plan = {label: string; platformFee: number; activationFeePercent: number}

export function CalculatorWidget({
  currency,
  numberLocale,
  maxQuantity,
  denominations,
  plans,
  labels,
  quote,
}: {
  currency: string
  numberLocale: string
  maxQuantity: number
  denominations: number[]
  plans: Plan[]
  labels: Record<'title' | 'plan' | 'gifts' | 'budget' | 'budgetNote' | 'platformFee' | 'activationFee' | 'total' | 'quote', string>
  quote: ReactNode
}) {
  const ui = uiForPath(usePathname())
  const [planIndex, setPlanIndex] = useState(0)
  const [qty, setQty] = useState<number[]>(() => denominations.map(() => 0))
  const quoteRef = useRef<HTMLDialogElement>(null)
  const money = useMemo(() => new Intl.NumberFormat(numberLocale, {style: 'currency', currency, maximumFractionDigits: 0}), [numberLocale, currency])

  const plan = plans[planIndex] ?? {label: '', platformFee: 0, activationFeePercent: 0}
  const budget = denominations.reduce((sum, d, i) => sum + d * (qty[i] || 0), 0)
  const platformFee = budget ? plan.platformFee : 0
  const activationFee = budget * (plan.activationFeePercent / 100)
  const total = budget + platformFee + activationFee

  const set = (i: number, v: number) => setQty((q) => q.map((x, j) => (j === i ? Math.max(0, Math.min(maxQuantity, Math.round(v) || 0)) : x)))

  const count = useMemo(() => new Intl.NumberFormat(numberLocale), [numberLocale])

  return (
    <div className="rounded-lg bg-layover px-2.5 py-5 lg:px-[106px] lg:py-[50px]" aria-live="polite">
      <h2 className="py-2.5 type-h6 font-normal lg:type-h4">{labels.title}</h2>
      <fieldset className="mt-2 flex flex-col gap-2.5 border-b border-indigo pb-5 sm:flex-row sm:items-center sm:justify-between lg:mt-4 lg:pb-[30px]">
        <legend className="float-left py-2.5 type-legal lg:type-h5">{labels.plan}</legend>
        <div className="flex flex-wrap gap-x-2">
          {plans.map((p, i) => (
            <label key={p.label} className="flex cursor-pointer items-center gap-2 py-1.5 pr-4 type-legal lg:type-lead">
              <input type="radio" name="plan" className="peer sr-only" checked={i === planIndex} onChange={() => setPlanIndex(i)} />
              <span aria-hidden className={`grid size-[18px] place-items-center rounded-full bg-indigo peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-purple`}>
                <span className={`size-2.5 rounded-full bg-layover transition-transform ${i === planIndex ? 'scale-0' : 'scale-100'}`} />
              </span>
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="divide-y divide-stroke">
        {denominations.map((d, i) => (
          <div key={d} className="grid grid-cols-[1fr_auto] items-start gap-x-[18px] py-[18px]">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4 type-legal lg:type-body">
                <label htmlFor={`qty-${d}`}>
                  {money.format(d)} {labels.gifts}
                </label>
                <span className="flex items-center">
                  ×&nbsp;
                  <input
                    id={`qty-${d}`}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={maxQuantity}
                    value={qty[i]}
                    onChange={(e) => set(i, Number(e.target.value))}
                    className="w-16 rounded-xs bg-transparent px-1 text-right tabular-nums [appearance:textfield] focus:bg-white focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={maxQuantity}
                step={1}
                value={qty[i]}
                onChange={(e) => set(i, Number(e.target.value))}
                aria-label={`${money.format(d)} ${labels.gifts}`}
                className="range-figma"
              />
              <div className="flex justify-between text-[12px] font-light lg:text-[14px]">
                <span>0 min</span>
                <span>{count.format(maxQuantity)} max</span>
              </div>
            </div>
            <output className="w-28 py-0.5 text-right type-legal tabular-nums lg:w-[222px] lg:type-body" htmlFor={`qty-${d}`}>
              {money.format(d * qty[i])}
            </output>
          </div>
        ))}
      </div>
      <dl className="flex flex-col gap-2 border-t border-indigo pt-5 tabular-nums lg:gap-3 lg:pt-[30px]">
        {[
          [labels.budget, budget],
          [labels.platformFee, platformFee],
          [labels.activationFee, activationFee],
        ].map(([label, value]) => (
          <div key={label as string} className="flex justify-between gap-4 type-legal">
            <dt>{label}</dt>
            <dd>{money.format(value as number)}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between gap-4 type-h6 font-normal lg:type-h4">
          <dt>{labels.total}</dt>
          <dd>{money.format(total)}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={() => quoteRef.current?.showModal()}
        className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xs border-2 border-pink-dark bg-pink-dark px-7 py-2.5 type-cta text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-pink-dark sm:w-auto"
      >
        {labels.quote}
      </button>

      <dialog
        ref={quoteRef}
        onClick={(e) => e.target === quoteRef.current && quoteRef.current?.close()}
        className="m-auto max-h-[92dvh] w-[min(1080px,94vw)] overflow-y-auto bg-darkpurple p-0 backdrop:bg-indigo/70 backdrop:backdrop-blur-sm"
      >
        <button type="button" onClick={() => quoteRef.current?.close()} className="absolute top-4 right-4 z-10 grid size-10 place-items-center rounded-full bg-white text-xl transition hover:rotate-90" aria-label={ui.close}>
          ×
        </button>
        <FormExtrasContext.Provider value={{Plan: plan.label, 'Gifting budget': money.format(budget), 'Platform fee': money.format(platformFee), 'Activation fee': money.format(activationFee), 'Total estimated cost': money.format(total), 'Gift quantities': denominations.map((d, i) => (qty[i] ? `${qty[i]} × ${money.format(d)}` : '')).filter(Boolean).join(', ')}}>
          {quote}
        </FormExtrasContext.Provider>
      </dialog>
    </div>
  )
}
