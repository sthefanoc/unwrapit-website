import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {sanityFetch} from '@/sanity/lib/fetch'
import {caseStudyQuery} from '@/sanity/queries'
import {getCtx, staticSlugs} from '@/lib/page-helpers'
import {articleJsonLd, buildMetadata} from '@/lib/seo'
import {formatDate, stripMarks, t, toPlainText} from '@/lib/content'
import {withDocOverrides} from '@/lib/templates'
import {Sections} from '@/components/sections/SectionRenderer'
import {CaseStudyCard} from '@/components/sections/Cards'
import {Breadcrumbs} from '@/components/layout/Breadcrumbs'
import {Heading} from '@/components/ui/Heading'
import {RichText} from '@/components/ui/RichText'
import {Reveal} from '@/components/ui/Reveal'
import {CountUp} from '@/components/ui/CountUp'
import {JsonLd} from '@/components/seo/JsonLd'
import {Quote} from '@/components/sections/Testimonials'
import {ArticleHeader, articleBody} from '@/components/templates/ArticleHeader'
import {buttonClass} from '@/components/ui/CtaButton'

export const generateStaticParams = () => staticSlugs('caseStudy')
const load = (slug: string) => sanityFetch<any>(caseStudyQuery, {slug})

export async function generateMetadata({params}: PageProps<'/[locale]/case-studies/[slug]'>): Promise<Metadata> {
  const {locale: localeId, slug} = await params
  const {locale} = await getCtx(localeId)
  const doc = await load(slug)
  if (!doc) return {}
  return buildMetadata({
    locale,
    path: `/case-studies/${slug}`,
    title: doc.headline ?? doc.title,
    description: doc.excerpt,
    image: doc.image ?? doc.heroImage,
    seo: doc.seo,
    type: 'article',
    publishedTime: doc.publishedAt,
    modifiedTime: doc._updatedAt,
    localized: doc.title,
  })
}

export default async function CaseStudyPage({params}: PageProps<'/[locale]/case-studies/[slug]'>) {
  const {locale: localeId, slug} = await params
  const ctx = await getCtx(localeId)
  const {locale, labels} = ctx
  const doc = await load(slug)
  if (!doc) notFound()
  const title = t(doc.heroTitle, locale) ?? t(doc.headline, locale) ?? t(doc.title, locale) ?? ''
  const stats: any[] = doc.stats ?? []

  return (
    <article>
      <JsonLd
        data={articleJsonLd({
          title: t(doc.headline, locale) ?? title,
          description: toPlainText(t(doc.excerpt, locale)),
          path: `/case-studies/${slug}`,
          image: doc.image ?? doc.heroImage,
          publishedAt: doc.publishedAt,
          modifiedAt: doc._updatedAt,
          author: doc.author?.name,
          locale,
        })}
      />
      <ArticleHeader
        image={doc.heroImage ?? doc.image}
        locale={locale}
        meta={[
          doc.publishedAt ? <time key="d" dateTime={doc.publishedAt}>{formatDate(doc.publishedAt, locale)}</time> : null,
          doc.clientName ?? null,
        ]}
        title={title}
        byline={doc.author?.name ? <>{t(labels.by, locale) ?? 'by'} {doc.author.name}</> : null}
      >
        <Breadcrumbs
          className="sr-only"
          locale={locale}
          items={[
            {name: t(labels.home, locale) ?? 'Home', path: '/'},
            {name: stripMarks(t(labels.caseStudies, locale) ?? 'Case studies'), path: '/case-studies'},
            {name: t(doc.title, locale) ?? '', path: `/case-studies/${slug}`},
          ]}
        />
      </ArticleHeader>

      <div className="container-site flex flex-col gap-[30px] py-[30px] lg:gap-10">
        {stats.length || t(doc.atAGlance, locale)?.length ? (
          <section aria-labelledby="glance" className="flex flex-col gap-5 lg:gap-10">
            <h2 id="glance" className="type-h6 font-normal lg:type-h3">
              {t(labels.atAGlance, locale) ?? 'At a glance'}
            </h2>
            {stats.length ? (
              <dl className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:gap-x-[100px]">
                {stats.map((s, i) => (
                  <Reveal key={s._key ?? i} delay={i * 100} className="flex flex-col gap-1 lg:gap-[11px]">
                    <dt className="order-2 type-legal lg:type-h4">{t(s.label, locale)}</dt>
                    <dd className="order-1">
                      <CountUp value={t(s.value, locale) ?? ''} className="type-h3 text-purple lg:type-h1 lg:leading-[1.04]" />
                    </dd>
                  </Reveal>
                ))}
              </dl>
            ) : null}
            <RichText value={doc.atAGlance} locale={locale} className={articleBody} />
          </section>
        ) : null}

        <RichText value={t(doc.body, locale)?.length ? doc.body : doc.excerpt} locale={locale} className={articleBody} />
        {doc.pdfUrl ? (
          <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className={buttonClass({style: 'secondary', color: 'purple'}, 'self-start')}>
            {t(labels.downloadPdf, locale) ?? 'Download PDF'} ↓
          </a>
        ) : null}
      </div>

      {doc.testimonial ? (
        <section className="py-[30px] lg:py-10">
          <div className="container-site">
            <Quote q={doc.testimonial} locale={locale} />
          </div>
        </section>
      ) : null}

      {doc.related?.length ? (
        <section className="py-[30px] lg:py-10" aria-labelledby="more-cs">
          <div className="container-site">
            <Heading id="more-cs" text={t(labels.moreCaseStudies, locale) ?? 'More *case studies*'} color="pink" className="type-h2 mb-5 lg:mb-10 lg:text-center" />
            <ul className="grid gap-5 md:grid-cols-2">
              {doc.related.filter(Boolean).slice(0, 4).map((c: any, i: number) => (
                <li key={c._id}>
                  <CaseStudyCard c={c} locale={locale} labels={labels} index={i} wide />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <Sections sections={withDocOverrides(doc.templateSections, doc, {labels})} ctx={ctx} indexOffset={1} />
    </article>
  )
}
