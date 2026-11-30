import {defineQuery} from 'next-sanity'

/* -------------------------------------------------------------------------- */
/* Projections                                                                 */
/* -------------------------------------------------------------------------- */

const image = /* groq */ `{
  ...,
  asset->{_id, url, metadata{lqip, dimensions{width, height, aspectRatio}}}
}`

/** Resolves an internal reference to its public path (without locale prefix). */
const pathOf = (field: string) => /* groq */ `select(
  ${field}->_type == "page" && ${field}->slug.current == "home" => "/",
  ${field}->_type == "page" => "/" + ${field}->slug.current,
  ${field}->_type == "useCase" => "/use-cases/" + ${field}->slug.current,
  ${field}->_type == "giftCategory" => "/gift-ideas/" + ${field}->slug.current,
  ${field}->_type == "giftIdea" => "/gift-idea/" + ${field}->slug.current,
  ${field}->_type == "caseStudy" => "/case-studies/" + ${field}->slug.current,
  ${field}->_type == "newsPost" => "/news/" + ${field}->slug.current,
  ${field}->_type == "article" => "/article/" + ${field}->slug.current,
  ${field}->_type == "articleCollection" => "/corporate-gifting-101/" + ${field}->slug.current,
  ${field}->_type == "career" => "/careers/" + ${field}->slug.current
)`

const link = /* groq */ `{
  _key, _type, label, kind, href, style, color, newTab, trackingEvent,
  "internalPath": ${pathOf('internal')}
}`

const richText = /* groq */ `{
  _type,
  "en": en[]{..., _type == "figure" => ${image}},
  "fr": fr[]{..., _type == "figure" => ${image}}
}`

const bulletP = /* groq */ `{_key, color, text${richText}}`

const caseStudyCard = /* groq */ `{
  _id, title, headline, excerpt${richText}, "slug": slug.current, linkTo, pdfUrl, clientName,
  image${image}, clientLogo${image}, publishedAt
}`

const giftCategoryCard = /* groq */ `{
  _id, title, "slug": slug.current, image${image}, icon${image}, hasPage, homeOrder
}`

const giftIdeaCard = /* groq */ `{
  _id, title, "slug": slug.current, vendorName, vendorLogo${image}, vendorLogoPadding,
  image${image}, summary${richText}, website, showWebsite, collection, hasPage, showLearnMore
}`

const postCard = /* groq */ `{
  _id, _type, title, "slug": slug.current, excerpt, image${image}, publishedAt, externalUrl, mediaSource
}`

const faqP = /* groq */ `{_id, question, answer${richText}, order}`

const formP = /* groq */ `{
  _id, title, "formId": formId.current, heading, fields[]{_key, name, label, placeholder, type, options, required, width},
  submitLabel, successMessage${richText}, successButton${link}, errorMessage, redirectTo
}`

/** Section projection: dereferences everything a section needs in one query. */
export const sectionsProjection = /* groq */ `{
  ...,
  _type == "heroSection" => {..., body${richText}, buttons[]${link}, image${image}},
  _type == "splitSection" => {..., body${richText}, buttons[]${link}, image${image}},
  _type == "useCaseCardsSection" => {
    ...,
    "resolved": select(
      count(items) > 0 => items[]->{_id, title, menuLabel, cardText, cardIcon${image}, "slug": slug.current},
      *[_type == "useCase" && showOnHome == true] | order(homeOrder asc){_id, title, menuLabel, cardText, cardIcon${image}, "slug": slug.current}
    )
  },
  _type == "giftCategoryBoardSection" => {
    ..., body${richText}, button${link},
    "resolved": select(
      count(items) > 0 => items[]->${giftCategoryCard},
      *[_type == "giftCategory" && showOnHome == true] | order(homeOrder asc)${giftCategoryCard}
    )
  },
  _type == "caseStudiesSection" => {
    ...,
    "resolved": select(
      count(items) > 0 => items[]->${caseStudyCard},
      *[_type == "caseStudy"] | order(publishedAt desc)[0...12]${caseStudyCard}
    )
  },
  _type == "faqSection" => {
    ...,
    "resolved": select(
      count(items) > 0 => items[]->${faqP},
      defined(category) => *[_type == "faq" && references(^.category._ref)] | order(coalesce(order, 99) asc)${faqP},
      []
    )
  },
  _type == "testimonialsSection" => {
    ...,
    "resolved": select(
      count(items) > 0 => items[]->{_id, name, quote, jobTitle, organization, headshot${image}},
      *[_type == "testimonial" && defined(slideOrder)] | order(slideOrder asc){_id, name, quote, jobTitle, organization, headshot${image}}
    )
  },
  _type == "ctaSection" => {..., body${richText}, buttons[]${link}, image${image}},
  _type == "formSection" => {..., body${richText}, bullets[]${bulletP}, aside${richText}, asideImage${image}, form->${formP}},
  _type == "logoCloudSection" => {..., "resolved": logos[]->{_id, name, url, logo${image}}},
  _type == "statsSection" => {..., body${richText}, footnote${richText}},
  _type == "processSection" => {..., steps[]{..., body${richText}, image${image}}},
  _type == "featureCarouselSection" => {..., body${richText}, "resolved": items[]->{_id, title, body${richText}, image${image}}},
  _type == "pricingSection" => {..., plans[]{..., button${link}}, rows[]{..., cells[]${richText}}},
  _type == "contactCardsSection" => {..., cards[]{..., icon${image}, button${link}}},
  _type == "teamSection" => {..., members[]{..., photo${image}, bio${richText}}},
  _type == "richTextSection" => {..., content${richText}},
  _type == "calculatorSection" => {..., quoteBody${richText}, quoteBullets[]${bulletP}, form->${formP}},
  _type == "giftCatalogSection" => {
    ...,
    "gifts": *[_type == "giftIdea"] | order(lower(title.en) asc)${giftIdeaCard}
  },
  _type == "listingSection" => {
    ..., emptyState${richText},
    "resolved": select(
      kind == "news" => *[_type == "newsPost"] | order(publishedAt desc)${postCard},
      kind == "careers" => *[_type == "career" && active == true] | order(publishedAt desc){_id, _type, title, "slug": slug.current, summary, applicationUrl},
      kind == "articles" && defined(articleCollection) => *[_type == "article" && collection._ref == ^.articleCollection._ref] | order(publishedAt desc)${postCard},
      kind == "articles" => *[_type == "article"] | order(publishedAt desc)${postCard},
      kind == "caseStudies" => *[_type == "caseStudy"] | order(publishedAt desc)${caseStudyCard}
    )
  }
}`

/* -------------------------------------------------------------------------- */
/* Global                                                                      */
/* -------------------------------------------------------------------------- */

export const layoutQuery = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{
    ..., logo${image}, defaultShareImage${image}, notFoundButton${link},
    experienceBody${richText}, experienceBullets[]${bulletP}, experienceForm->${formP}
  },
  "navigation": *[_id == "navigation"][0]{
    ...,
    header[]{_key, link${link}, autoChildren, children[]${link}},
    headerButtons[]${link},
    footerLinks[]${link},
    footerResources[]${link},
    footerBadges[]{_key, url, image${image}}
  },
  "useCases": *[_type == "useCase" && showInMenu == true] | order(menuOrder asc){_id, title, menuLabel, "slug": slug.current},
  "articleCollections": *[_type == "articleCollection"] | order(order asc){_id, title, "slug": slug.current},
  "labels": *[_id == "templateSettings"][0]{
    readMore, learnMore, published, by, previous, next, home, aboutAuthor, atAGlance, downloadPdf,
    moreCaseStudies, otherNews, otherResources, newsLabel, cg101Label, relatedCategories, giftIdeas,
    viewWebsite, noGifts, denominations, currencies, applyNow, externalArticle, experienceUnwrapit,
    bookDemo, languageSwitcher, allCategories
  }
}`)

/* -------------------------------------------------------------------------- */
/* Documents                                                                   */
/* -------------------------------------------------------------------------- */

const seoP = /* groq */ `seo{..., image${image}}`

export const pageQuery = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  _id, _type, _updatedAt, title, "slug": slug.current, ${seoP},
  "parent": breadcrumbParent->{title, "slug": slug.current},
  sections[]${sectionsProjection}
}`)

export const useCaseQuery = defineQuery(`*[_type == "useCase" && slug.current == $slug][0]{
  _id, _type, _updatedAt, title, "slug": slug.current, ${seoP}, cardText,
  sections[]${sectionsProjection}
}`)

export const giftCategoryQuery = defineQuery(`*[_type == "giftCategory" && slug.current == $slug && hasPage != false][0]{
  _id, _type, _updatedAt, title, heading, "slug": slug.current, ${seoP},
  image${image}, heroImage${image}, icon${image}, summary${richText}, giftsHeading, description${richText},
  ctaHeading, ctaBody, ctaType,
  "gifts": *[_type == "giftIdea" && references(^._id)] | order(lower(title.en) asc)${giftIdeaCard},
  "related": related[]->${giftCategoryCard},
  "faqs": *[_type == "faq" && references(^._id)] | order(coalesce(order, 99) asc)${faqP},
  sections[]${sectionsProjection},
  "templateSections": *[_id == "templateSettings"][0].giftCategorySections[]${sectionsProjection}
}`)

export const giftIdeaQuery = defineQuery(`*[_type == "giftIdea" && slug.current == $slug && hasPage != false][0]{
  _id, _type, _updatedAt, title, "slug": slug.current, ${seoP},
  vendorName, vendorLogo${image}, vendorLogoPadding, website, showWebsite, image${image}, heroImage${image},
  summary${richText}, description${richText}, inspiration${richText}, denominations, currencies, collection,
  ctaHeading, ctaBody, ctaType,
  "categories": categories[]->${giftCategoryCard},
  "related": related[]->${giftCategoryCard},
  "templateSections": *[_id == "templateSettings"][0].giftIdeaSections[]${sectionsProjection}
}`)

export const caseStudyQuery = defineQuery(`*[_type == "caseStudy" && slug.current == $slug][0]{
  _id, _type, _updatedAt, title, "slug": slug.current, ${seoP}, clientName, clientLogo${image}, headline, excerpt${richText},
  image${image}, heroEyebrow, heroTitle, heroText, heroLogo${image}, heroImage${image}, stats, body${richText},
  atAGlance${richText}, pdfUrl, publishedAt, ctaHeading, ctaBody, ctaType,
  "author": author->{name, photo${image}, bio${richText}},
  "testimonial": testimonial->{name, quote, jobTitle, organization, headshot${image}},
  "related": select(
    count(related) > 0 => related[]->${caseStudyCard},
    *[_type == "caseStudy" && _id != ^._id] | order(publishedAt desc)[0...4]${caseStudyCard}
  ),
  "templateSections": *[_id == "templateSettings"][0].caseStudySections[]${sectionsProjection}
}`)

const postDetail = (type: string, templateField: string) => `*[_type == "${type}" && slug.current == $slug][0]{
  _id, _type, _updatedAt, title, subtitle, "slug": slug.current, ${seoP}, excerpt, image${image}, body${richText},
  publishedAt, externalUrl, mediaSource, ctaHeading, ctaBody, ctaType,
  "collection": collection->{title, "slug": slug.current},
  "author": author->{name, role, photo${image}, bio${richText}, linkedin},
  "related": select(
    count(related) > 0 => related[]->${postCard},
    *[_type == "${type}" && _id != ^._id && !defined(externalUrl)] | order(publishedAt desc)[0...3]${postCard}
  ),
  "templateSections": *[_id == "templateSettings"][0].${templateField}[]${sectionsProjection}
}`

export const newsQuery = defineQuery(postDetail('newsPost', 'newsSections'))
export const articleQuery = defineQuery(postDetail('article', 'articleSections'))

export const articleCollectionQuery = defineQuery(`*[_type == "articleCollection" && slug.current == $slug][0]{
  _id, _type, _updatedAt, title, "slug": slug.current, ${seoP}, description${richText}, heroImage${image},
  conversionHeading, conversionBody${richText}, conversionButton${link},
  "articles": *[_type == "article" && collection._ref == ^._id] | order(publishedAt desc)${postCard},
  sections[]${sectionsProjection},
  "templateSections": *[_id == "templateSettings"][0].articleCollectionSections[]${sectionsProjection}
}`)

export const careerQuery = defineQuery(`*[_type == "career" && slug.current == $slug][0]{
  _id, _type, _updatedAt, title, "slug": slug.current, ${seoP}, summary, body${richText}, applicationUrl, active,
  location, employmentType, publishedAt,
  "templateSections": *[_id == "templateSettings"][0].careerSections[]${sectionsProjection}
}`)

/* -------------------------------------------------------------------------- */
/* Static params, sitemap and llms.txt                                         */
/* -------------------------------------------------------------------------- */

export const slugsQuery = defineQuery(`*[_type == $type && defined(slug.current) && select($type in ["giftCategory", "giftIdea"] => hasPage != false, true)].slug.current`)

export const sitemapQuery = defineQuery(`*[
  _type in ["page", "useCase", "giftCategory", "giftIdea", "caseStudy", "newsPost", "article", "articleCollection", "career"]
  && defined(slug.current)
  && seo.noIndex != true
  && !(_type in ["giftCategory", "giftIdea"] && hasPage == false)
  && !(_type == "newsPost" && defined(externalUrl))
  && !(_type == "career" && active != true)
]{
  _type, _updatedAt, "slug": slug.current,
  "title": coalesce(seo.title.en, title.en),
  "description": coalesce(seo.description.en, excerpt.en, cardText.en, summary.en),
  "hasFrench": defined(title.fr) || defined(seo.title.fr)
}`)

export const llmsFullQuery = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{siteName, siteUrl, aiSummary, email, phone, address},
  "pages": *[_type == "page" && seo.noIndex != true]{title, "slug": slug.current, seo, sections[]{_type, heading, body, content, steps[]{title, body}, plans, rows[]{label, cells}, "faqs": select(
      count(items) > 0 => items[]->{question, answer},
      defined(category) => *[_type == "faq" && references(^.category._ref)]{question, answer}
    )}},
  "useCases": *[_type == "useCase"]{title, "slug": slug.current, seo, cardText, sections[]{_type, heading, body}},
  "giftCategories": *[_type == "giftCategory" && hasPage != false]{title, "slug": slug.current, summary, description},
  "giftIdeas": *[_type == "giftIdea" && hasPage != false] | order(title.en asc){title, "slug": slug.current, vendorName, collection, summary, denominations, currencies},
  "caseStudies": *[_type == "caseStudy"] | order(publishedAt desc){title, "slug": slug.current, headline, heroTitle, stats, excerpt},
  "articles": *[_type == "article"] | order(publishedAt desc){title, "slug": slug.current, excerpt, body},
  "news": *[_type == "newsPost" && !defined(externalUrl)] | order(publishedAt desc){title, "slug": slug.current, excerpt, publishedAt},
  "faqs": *[_type == "faq"] | order(coalesce(order, 99) asc){question, answer}
}`)

export const formByIdQuery = defineQuery(`*[_type == "form" && _id == $id][0]{
  _id, title, "formId": formId.current, fields[]{name, label, type, required}, recipients, emailSubject, redirectTo
}`)
