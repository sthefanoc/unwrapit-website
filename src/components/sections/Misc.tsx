import Link from 'next/link'
import {t} from '@/lib/content'
import {ui} from '@/lib/ui-strings'
import {asColor, confettiColor, highlightOnLight, isDarkBg} from '../ui/colors'
import {ButtonRow, CtaButton} from '../ui/CtaButton'
import {CountUp} from '../ui/CountUp'
import {Img} from '../ui/Img'
import {Reveal} from '../ui/Reveal'
import {RichText} from '../ui/RichText'
import {VideoEmbed} from '../ui/VideoEmbed'
import {Marker, SectionHeading, Shell, headingId, type SectionProps} from './shared'
import {ProcessTabs} from './ProcessTabs'

/* ---------------------------------- Stats ----------------------------------- */

export function Stats({section, ctx}: SectionProps) {
  const {locale} = ctx
  const color = asColor(section.highlightColor)
  const stats: any[] = section.stats ?? []
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} className="lg:mb-[30px]" />
        <dl className="flex flex-col items-center gap-5 sm:flex-row sm:flex-wrap sm:items-start sm:justify-center sm:gap-x-[60px] lg:gap-x-[100px]">
          {stats.map((s, i) => (
            <Reveal key={s._key ?? i} delay={i * 120} className="flex max-w-[304px] flex-col items-center gap-[11px] text-center">
              <dt className="sr-only">{t(s.label, locale)}</dt>
              <dd className="contents">
                <CountUp value={t(s.value, locale) ?? ''} className={`type-h1 lg:leading-[1.04] ${highlightOnLight[color]}`} />
                <span className="type-lead">{t(s.label, locale)}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
        <RichText value={section.footnote} locale={locale} className="prose-unwrapit mx-auto mt-[30px] max-w-2xl text-center [&_a]:font-[inherit] [&_a]:text-inherit [&_a]:decoration-1" />
      </div>
    </Shell>
  )
}

/* ---------------------------------- Video ----------------------------------- */

export function Videos({section, ctx}: SectionProps) {
  const {locale} = ctx
  const videos: any[] = section.videos ?? []
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} fallbackColor="blue" className="mb-[30px] lg:mb-[30px]" />
        <div className={`mx-auto grid gap-8 ${videos.length > 1 ? 'md:grid-cols-2' : 'max-w-[901px]'}`}>
          {videos.map((v, i) => (
            <Reveal key={v._key ?? i} delay={i * 100}>
              <VideoEmbed url={v.url} title={t(v.title, locale)} />
            </Reveal>
          ))}
        </div>
      </div>
    </Shell>
  )
}

/* --------------------------------- Process ---------------------------------- */

export function Process({section, ctx}: SectionProps) {
  const {locale} = ctx
  const steps: any[] = section.steps ?? []
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site">
        <SectionHeading section={{...section, body: section.subheading}} ctx={ctx} fallbackColor="blue" className="lg:mb-[60px]" />
        <ProcessTabs
          tabs={steps.map((s, i) => ({
            key: s._key ?? String(i),
            title: t(s.title, locale) ?? '',
            icon: <Marker color={confettiColor[asColor(s.color, (['pink', 'purple', 'yellow', 'blue', 'red'] as const)[i % 5])]} index={i} />,
            body: <RichText value={s.body} locale={locale} className="prose-unwrapit" />,
            image: s.image ? <Img image={s.image} locale={locale} className="h-auto w-full" sizes="(min-width: 1024px) 720px, 100vw" /> : null,
          }))}
        />
      </div>
    </Shell>
  )
}

/* --------------------------------- Pricing ---------------------------------- */

export function Pricing({section, ctx}: SectionProps) {
  const {locale} = ctx
  const plans: any[] = section.plans ?? []
  const rows: any[] = section.rows ?? []
  const cell = 'prose-unwrapit type-lead [&>*+*]:mt-4'
  return (
    <Shell section={section}>
      <div className="container-site">
        {t(section.heading, locale) ? <SectionHeading section={section} ctx={ctx} /> : null}
        {/* Desktop: comparison table on the layover panel */}
        <Reveal className="hidden rounded-xs border border-stroke bg-layover px-[5%] py-6 lg:block xl:mx-[13px] xl:px-[106px]">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">{ui(locale).planComparison}</caption>
            <thead>
              <tr>
                <td className="w-[26%]" />
                {plans.map((p) => (
                  <th key={p._key} scope="col" className="px-2.5 pt-2.5 pb-5 align-bottom font-normal">
                    {t(p.badge, locale) ? <span className="mb-1 block type-tag text-[11px] text-pink-dark lg:text-[11px]">{t(p.badge, locale)}</span> : null}
                    <span className="block type-h4">{t(p.name, locale)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r._key} className="border-t border-stroke first:border-t-0">
                  <th scope="row" className="p-2.5 py-5 align-middle type-h4 font-normal">
                    {t(r.label, locale)}
                  </th>
                  {plans.map((p, i) => (
                    <td key={p._key} className="p-2.5 py-5 align-middle">
                      <RichText value={r.cells?.[i]} locale={locale} className={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        {/* Phones and tablets: one panel per plan */}
        <div className="grid gap-5 md:grid-cols-2 lg:hidden">
          {plans.map((p, i) => (
            <Reveal key={p._key} delay={i * 80} className="rounded-xs border border-stroke bg-layover px-2.5 py-3">
              <div className="border-b border-stroke p-2.5 pb-4">
                {t(p.badge, locale) ? <p className="mb-1 type-tag text-[10px] text-pink-dark">{t(p.badge, locale)}</p> : null}
                <h2 className="type-h6 font-normal">{t(p.name, locale)}</h2>
              </div>
              <dl>
                {rows.map((r, ri) => (
                  <div key={r._key} className="border-b border-stroke p-2.5 py-4 last:border-b-0">
                    <dt className="text-[14px] font-normal">{t(r.label, locale)}</dt>
                    <dd>
                      <RichText value={r.cells?.[i]} locale={locale} className="prose-unwrapit mt-2 type-legal [&>*+*]:mt-2" />
                      {ri === 0 && p.button ? <CtaButton link={{...p.button, style: 'primary', color: 'pink'}} locale={locale} className="mt-3 min-h-10 w-full px-4 text-[12px]" /> : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          ))}
        </div>
      </div>
    </Shell>
  )
}

/* ------------------------------- Contact cards ------------------------------ */

export function ContactCards({section, ctx}: SectionProps) {
  const {locale} = ctx
  const cards: any[] = section.cards ?? []
  return (
    <Shell section={section}>
      <ul className="container-site grid gap-5 md:grid-cols-3">
        {cards.map((c, i) => (
          <Reveal as="li" key={c._key} delay={i * 100} className="group flex flex-col items-start gap-4 rounded-xs border border-stroke bg-layover p-8 transition duration-300 hover:-translate-y-1 hover:border-stroke-dark">
            {c.icon ? <Img image={c.icon} locale={locale} alt="" sizes="64px" className="size-14 object-contain transition duration-500 group-hover:-rotate-6" /> : null}
            <h2 className="type-h4">{t(c.title, locale)}</h2>
            <p>{t(c.body, locale)}</p>
            {t(c.detail, locale) ? (
              c.detailHref ? (
                <a href={c.detailHref} className="text-blue underline decoration-1 underline-offset-4">
                  {t(c.detail, locale)}
                </a>
              ) : (
                <p>{t(c.detail, locale)}</p>
              )
            ) : null}
            <div className="mt-auto pt-2">{c.button ? <CtaButton link={c.button} locale={locale} /> : null}</div>
          </Reveal>
        ))}
      </ul>
    </Shell>
  )
}

/* ----------------------------------- Team ----------------------------------- */

export function Team({section, ctx}: SectionProps) {
  const {locale} = ctx
  const members: any[] = section.members ?? []
  return (
    <Shell section={section} labelledBy={headingId(section)}>
      <div className="container-site">
        <SectionHeading section={section} ctx={ctx} fallbackColor="blue" />
        <ul className="grid gap-10 md:grid-cols-3 md:gap-8 lg:px-[33px] xl:gap-[60px]">
          {members.map((m, i) => (
            <Reveal as="li" key={m._key} delay={i * 120} className="group flex flex-col gap-5">
              <div className="relative aspect-square w-full overflow-hidden bg-layover md:w-[159px]">
                {m.photo ? <Img image={m.photo} locale={locale} fill sizes="(min-width: 768px) 159px, 100vw" className="object-cover transition duration-700 group-hover:scale-105" /> : null}
              </div>
              <div>
                <h3 className="type-h4">
                  {m.linkedin ? (
                    <Link href={m.linkedin} target="_blank" rel="noopener noreferrer me" className="hover:text-purple">
                      {m.name}
                    </Link>
                  ) : (
                    m.name
                  )}
                </h3>
                <p className="mt-1 type-legal text-pink-dark lg:type-body">{t(m.role, locale)}</p>
              </div>
              <RichText value={m.bio} locale={locale} className="prose-unwrapit type-legal lg:type-body [&_a]:font-[inherit] [&_a]:text-inherit" />
            </Reveal>
          ))}
        </ul>
      </div>
    </Shell>
  )
}

/* -------------------------------- Rich text --------------------------------- */

export function RichTextSection({section, ctx}: SectionProps) {
  const {locale} = ctx
  const dark = isDarkBg(section.background)
  return (
    <Shell section={section}>
      <div className="container-site">
        {t(section.heading, locale) ? <SectionHeading section={{...section, body: null}} ctx={ctx} fallbackColor="purple" className="lg:mb-[30px]" /> : null}
        <RichText value={section.content} locale={locale} onDark={dark} className={`prose-unwrapit mx-auto ${section.width === 'wide' ? '' : 'max-w-[925px] lg:type-h5'}`} />
        <ButtonRow links={section.buttons} locale={locale} className="mt-8 justify-center" />
      </div>
    </Shell>
  )
}
