import type {StructureResolver} from 'sanity/structure'
import {CogIcon} from '@sanity/icons/Cog'
import {ControlsIcon} from '@sanity/icons/Controls'
import {MenuIcon} from '@sanity/icons/Menu'

const singleton = (S: Parameters<StructureResolver>[0], id: string, title: string, icon: any) =>
  S.listItem().title(title).id(id).icon(icon).child(S.document().schemaType(id).documentId(id).title(title))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Unwrapit')
    .items([
      S.documentTypeListItem('page').title('Pages'),
      S.listItem()
        .title('Gifts')
        .child(
          S.list()
            .title('Gifts')
            .items([
              S.documentTypeListItem('giftCategory').title('Gift categories'),
              S.documentTypeListItem('giftIdea').title('Gift ideas'),
            ]),
        ),
      S.documentTypeListItem('useCase').title('Use cases'),
      S.documentTypeListItem('caseStudy').title('Case studies'),
      S.listItem()
        .title('Articles & news')
        .child(
          S.list()
            .title('Articles & news')
            .items([
              S.documentTypeListItem('newsPost').title('News'),
              S.documentTypeListItem('article').title('Corporate Gifting 101 articles'),
              S.documentTypeListItem('articleCollection').title('Corporate Gifting 101 collections'),
              S.documentTypeListItem('author').title('Authors'),
            ]),
        ),
      S.documentTypeListItem('career').title('Careers'),
      S.divider(),
      S.listItem()
        .title('Reusable content')
        .child(
          S.list()
            .title('Reusable content')
            .items([
              S.documentTypeListItem('faq').title('FAQs'),
              S.documentTypeListItem('testimonial').title('Testimonials'),
              S.documentTypeListItem('partnerLogo').title('Partner logos'),
              S.documentTypeListItem('platformFeature').title('Platform features'),
              S.documentTypeListItem('pageCategory').title('Page tags'),
            ]),
        ),
      S.documentTypeListItem('form').title('Forms & recipients'),
      S.divider(),
      singleton(S, 'navigation', 'Navigation', MenuIcon),
      singleton(S, 'templateSettings', 'Template settings', ControlsIcon),
      singleton(S, 'siteSettings', 'Site settings', CogIcon),
    ])
