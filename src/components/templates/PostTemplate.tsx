import {formatDate, t, toPlainText} from '@/lib/content'
import {articleJsonLd} from '@/lib/seo'
import {withDocOverrides} from '@/lib/templates'
import {Breadcrumbs} from '../layout/Breadcrumbs'
import {PostCard} from '../sections/Cards'
import {Sections} from '../sections/SectionRenderer'
import type {Ctx} from '../sections/shared'
import {JsonLd} from '../seo/JsonLd'
import {Heading} from '../ui/Heading'
import {Img} from '../ui/Img'
import {buttonClass} from '../ui/CtaButton'
import {ArticleHeader, articleBody} from './ArticleHeader'
import {RichText} from '../ui/RichText'

/** Shared layout for news posts and Corporate Gifting 101 articles. */
export function PostTemplate({
  doc,
  ctx,
  basePath,
  section,
  relatedHeading,
  schemaType,
}: {
  doc: any
  ctx: Ctx
  basePath: '/news' | '/article'
  section: {name: string; path: string}
  relatedHeading: string
  schemaType: 'NewsArticle' | 'Article'
}) {
  const {locale, labels} = ctx
  const title = t(doc.title, locale) ?? ''
  const path = `${basePath}/${doc.slug}`
  const body = t(doc.body, locale)
  return (
    <>
      <article>
        <JsonLd
          data={articleJsonLd({
            type: schemaType,
            title,
            description: t(doc.excerpt, locale) ?? toPlainText(body).slice(0, 200),
            path,
            image: doc.image,
            publishedAt: doc.publishedAt,
            modifiedAt: doc._updatedAt,
            author: doc.author?.name,
            locale,
          })}
        />
        <ArticleHeader
          image={doc.image}
          locale={locale}
          meta={[
            doc.publishedAt ? <time key="d" dateTime={doc.publishedAt}>{formatDate(doc.publishedAt, locale)}</time> : null,
            doc.mediaSource ?? (doc.collection ? t(doc.collection.title, locale) : null),
          ]}
          title={title}
          byline={doc.author?.name ? <>{t(labels.by, locale) ?? 'by'} {doc.author.name}</> : null}
        >
          {t(doc.subtitle, locale) ? <p className="type-lead">{t(doc.subtitle, locale)}</p> : null}
          <Breadcrumbs className="sr-only" locale={locale} items={[{name: t(labels.home, locale) ?? 'Home', path: '/'}, section, {name: title, path}]} />
        </ArticleHeader>
        <div className="container-site py-5 lg:py-[30px]">
          {body?.length ? (
            <RichText value={doc.body} locale={locale} className={articleBody} />
          ) : t(doc.excerpt, locale) ? (
            <p className="type-lead">{t(doc.excerpt, locale)}</p>
          ) : null}
          {doc.externalUrl ? (
            <a href={doc.externalUrl} target="_blank" rel="noopener noreferrer" className={buttonClass({style: 'secondary', color: 'purple'}, 'mt-8')}>
              {(t(labels.externalArticle, locale) ?? 'Read on {source}').replace('{source}', doc.mediaSource ?? new URL(doc.externalUrl).hostname)} ↗
            </a>
          ) : null}
          {doc.author?.bio ? (
            <aside className="mt-10 flex gap-5 border-t border-stroke pt-8" aria-label={t(labels.aboutAuthor, locale)}>
              {doc.author.photo ? <Img image={doc.author.photo} locale={locale} alt="" sizes="64px" className="size-16 rotate-[4deg] object-cover" /> : null}
              <div>
                <p className="type-tag text-purple">{t(labels.aboutAuthor, locale)}</p>
                <p className="mt-1 type-h6">{doc.author.name}</p>
                <RichText value={doc.author.bio} locale={locale} className="prose-unwrapit mt-2 text-muted" />
              </div>
            </aside>
          ) : null}
        </div>
      </article>

      {doc.related?.filter(Boolean).length ? (
        <section className="py-[30px] lg:py-10" aria-labelledby="related-posts">
          <div className="container-site">
            <Heading id="related-posts" text={relatedHeading} color="purple" className="type-h3 mb-5 lg:type-h2 lg:mb-[30px] lg:text-center" />
            <ul className="grid gap-5 md:grid-cols-3">
              {doc.related.filter(Boolean).slice(0, 3).map((p: any, i: number) => (
                <li key={p._id}>
                  <PostCard p={p} locale={locale} labels={labels} basePath={basePath} index={i} compact />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <Sections sections={withDocOverrides(doc.templateSections, doc, {labels})} ctx={ctx} indexOffset={1} />
    </>
  )
}
