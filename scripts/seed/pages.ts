/**
 * Static pages, use case pages, forms and singletons, recreated from the Webflow export.
 * Long-form copy (legal pages, about us) is read from the exported HTML so nothing is retyped.
 */
import {
  type Doc,
  docId,
  img,
  innerHtml,
  key,
  loadPage,
  lrt,
  lrtText,
  ls,
  lt,
  ref,
  splitList,
  withKeys,
} from './lib'

type Row = Record<string, string>
type Color = 'pink' | 'purple' | 'darkpurple' | 'yellow' | 'blue' | 'red' | 'teal' | 'green' | 'indigo' | 'white'

/* ---------------- building blocks ---------------- */

const link = (label: string, opts: {kind?: string; href?: string; style?: string; color?: Color; newTab?: boolean; event?: string} = {}) => ({
  _type: 'link',
  _key: key(),
  label: ls(label),
  kind: opts.kind ?? 'href',
  ...(opts.href ? {href: opts.href} : {}),
  style: opts.style ?? 'primary',
  color: opts.color ?? 'pink',
  ...(opts.newTab ? {newTab: true} : {}),
  ...(opts.event ? {trackingEvent: opts.event} : {}),
})
const experience = (color: Color = 'pink', style = 'primary', label = 'Experience Unwrapit') => link(label, {kind: 'experience', color, style, event: 'experience_unwrapit_click'})
const demo = (color: Color = 'pink', style = 'secondary', label = 'Book a Demo') => link(label, {kind: 'demo', color, style, event: 'book_demo_click'})
const heroButtons = (color: Color = 'pink') => [experience(color), demo(color)]

const section = (type: string, fields: Record<string, unknown>) => ({_type: type, _key: key(), ...fields})

const bullets = (items: [string, Color][]) =>
  items.map(([text, color]) => ({_type: 'bullet', _key: key(), text: lrt(`<p>${text}</p>`), color}))

const FORM = {
  demo: docId('form', 'demo-request'),
  useCaseDemo: docId('form', 'personalized-demo'),
  contact: docId('form', 'contact'),
  experience: docId('form', 'experience-unwrapit'),
  quote: docId('form', 'budget-quote'),
}

export const ctaGiftbox = (heading = 'No hassle. Just the *fun* part of gifting', body = 'We’ve built Unwrapit to take care of gifting logistics so you don’t have to. You’ll wonder how you ever did corporate gifting without us.') =>
  section('ctaSection', {
    variant: 'giftbox',
    heading: ls(heading),
    highlightColor: 'pink',
    body: lrtText(body),
    buttons: [demo('pink', 'secondary'), experience('pink', 'primary')],
    anchorId: 'experience-unwrapit-cta',
  })

const demoFormSection = (heading = 'Say hello to our *leading corporate gifting* platform', highlightColor: Color = 'purple') =>
  section('formSection', {
    heading: ls(heading),
    highlightColor,
    body: lrtText('Want to learn more? Speak with our gifting experts to see how Unwrapit can enable your most impactful gifting campaign yet.'),
    bulletsIntro: ls('They’ll show how you can:'),
    bullets: bullets([
      ['Design branded, meaningful gift experiences', 'pink'],
      ['Curate the perfect list of gift options for your recipients', 'purple'],
      ['Monitor and analyze your gifting campaigns', 'yellow'],
    ]),
    form: {_type: 'reference', _ref: FORM.demo},
    anchorId: 'book-demo',
  })

const giftBoard = (heading = 'Corporate *gifting* that doesn’t feel corporate', body = '<p>Reach recipients with gift options curated just for them, wherever they are, instantly.</p><p>Better yet, let them choose.</p>', items?: string[]) =>
  section('giftCategoryBoardSection', {
    eyebrow: ls('Gift ideas'),
    heading: ls(heading),
    highlightColor: 'pink',
    body: lrt(body),
    button: link('See Gift Ideas', {href: '/gift-ideas', color: 'pink'}),
    ...(items ? {items: items.map((s) => ref(docId('giftCategory', s)))} : {}),
  })

const faqSection = (category: string, heading = 'Frequently asked *questions*') =>
  section('faqSection', {heading: ls(heading), highlightColor: 'purple', category: {_type: 'reference', _ref: docId('pageCategory', category)}})

const testimonials = (heading = 'What *real customers* are saying about our corporate gifting platform') =>
  section('testimonialsSection', {heading: ls(heading), highlightColor: 'purple'})

const logos = (ids: string[], heading: string) =>
  section('logoCloudSection', {heading: ls(heading), logos: ids.map((id) => ref(id)), marquee: ids.length > 5})

const page = (slug: string, title: string, sections: unknown[], seo?: {title?: string; description?: string}, extra: Record<string, unknown> = {}): Doc => ({
  _id: docId('page', slug.replace(/\//g, '-')),
  _type: 'page',
  title: ls(title),
  slug: {_type: 'slug', current: slug},
  sections,
  ...(seo ? {seo: {_type: 'seo', ...(seo.title ? {title: ls(seo.title)} : {}), ...(seo.description ? {description: lt(seo.description)} : {})}} : {}),
  ...extra,
})

/* ---------------- forms ---------------- */

const field = (name: string, label: string, type = 'text', required = false, width: 'full' | 'half' = 'full') => ({
  _type: 'formField',
  _key: key(),
  name,
  label: ls(label),
  type,
  required,
  width,
})

function forms(recipients: string[]): Doc[] {
  const base = {_type: 'form', recipients, errorMessage: ls('Oops! Something went wrong while submitting the form. Please try again.')}
  return [
    {
      ...base,
      _id: FORM.demo,
      title: 'Demo request',
      formId: {_type: 'slug', current: 'demo-request'},
      fields: [
        field('email', 'Your Email', 'email', true),
        field('firstName', 'First Name', 'text', true, 'half'),
        field('lastName', 'Last Name', 'text', false, 'half'),
        field('company', 'Company Name', 'text', true),
        field('companySize', 'Company Size', 'text', true),
      ],
      submitLabel: ls('Submit'),
      successMessage: lrtText('Thank you! Your form has been sent. A gifting expert will be in touch shortly.'),
      emailSubject: 'New demo request from unwrapit.com',
    },
    {
      ...base,
      _id: FORM.useCaseDemo,
      title: 'Personalized demo (use cases)',
      formId: {_type: 'slug', current: 'personalized-demo'},
      fields: [
        field('email', 'Your Email', 'email', true),
        field('firstName', 'First Name', 'text', true, 'half'),
        field('lastName', 'Last Name', 'text', false, 'half'),
        field('company', 'Company Name', 'text', true),
        field('preferredBrand', 'Preferred Brand for Gifting', 'text', true),
      ],
      submitLabel: ls('Get a personalized demo'),
      successMessage: lrtText('Thank you! Your form has been sent. We’ll be in touch to schedule your personalized demo.'),
      emailSubject: 'New personalized demo request',
    },
    {
      ...base,
      _id: FORM.contact,
      title: 'Contact us',
      formId: {_type: 'slug', current: 'contact'},
      heading: ls('Send us a message'),
      fields: [
        field('firstName', 'First Name', 'text', true, 'half'),
        field('lastName', 'Last Name', 'text', false, 'half'),
        field('company', 'Company Name', 'text', true, 'half'),
        field('email', 'Your e-mail', 'email', true, 'half'),
        field('message', 'Your message', 'textarea', true),
      ],
      submitLabel: ls('Send your message'),
      successMessage: lrtText('Thank you! Your message has been sent.'),
      emailSubject: 'New contact message from unwrapit.com',
    },
    {
      ...base,
      _id: FORM.experience,
      title: 'Experience Unwrapit',
      formId: {_type: 'slug', current: 'experience-unwrapit'},
      fields: [
        field('firstName', 'First Name', 'text', true, 'half'),
        field('lastName', 'Last Name', 'text', false, 'half'),
        field('email', 'Your Email', 'email', true),
        field('company', 'Company Name', 'text', true),
        field('source', 'How did you come across Unwrapit?', 'text', true),
        field('emailConsent', 'Yes, you can contact me via email with more information', 'checkbox', false),
      ],
      submitLabel: ls('Submit'),
      successMessage: lrtText('Your registration was received!', 'Click on the link below to see your personalized experience.'),
      successButton: link('Let’s Go', {
        href: 'https://experience-unwrapit.unwrapit.com/registration?token=3ZWjjVFs04fkIQIVzp0euhAL9F6nc_8BL6aQ62gejoY',
        color: 'purple',
        newTab: true,
      }),
      emailSubject: 'New "Experience Unwrapit" registration',
    },
    {
      ...base,
      _id: FORM.quote,
      title: 'Budget calculator quote',
      formId: {_type: 'slug', current: 'budget-quote'},
      fields: [
        field('firstName', 'First Name', 'text', true, 'half'),
        field('lastName', 'Last Name', 'text', false, 'half'),
        field('email', 'Your Email', 'email', true),
        field('company', 'Company Name', 'text', true),
      ],
      submitLabel: ls('Get a personalized demo'),
      successMessage: lrtText('Thank you! Your form has been sent. We’ll follow up with a live quote.'),
      emailSubject: 'New gifting budget quote request',
    },
  ]
}

/* ---------------- use cases (from CMS rows) ---------------- */

function buildUseCases(rows: {useCases: Row[]; splits: Row[]; impact: Row[]; ctas: Row[]; relatedBoards: Row[]}, logosByCase: Record<string, string[]>) {
  const docs: Doc[] = []
  const menuLabels: Record<string, string> = {
    'event-gifting': 'Event Gifting',
    'employee-and-team-gifting': 'Employees & Teams',
    'client-and-prospect-gifting': 'Clients & Prospects',
    'incentive-rewards': 'Incentive Rewards',
    'brand-experiences': 'Brand Experiences',
  }
  for (const r of rows.useCases) {
    const live = ['brand-experiences', 'client-and-prospect-gifting', 'employee-and-team-gifting', 'event-gifting', 'incentive-rewards'].includes(r.Slug)
    const color = (r['Page color'] || '#ff00db').toLowerCase()
    const accent: Color = color.includes('5e13d8') || color.includes('7601ff') || color.includes('7602ff') ? 'purple' : color.includes('ffe029') ? 'yellow' : color.includes('0a6efa') ? 'blue' : color.includes('ff584e') || color.includes('ef4f2c') ? 'red' : 'pink'
    const heading = [r['Title 1'], r['Highlighted word in title'] ? `*${r['Highlighted word in title'].trim()}*` : '', r['Title 2']].filter(Boolean).join(' ')
    const sections: unknown[] = [
      section('heroSection', {
        layout: 'split',
        eyebrow: ls(r['Use Case Segment']),
        heading: ls(heading || r.Title),
        highlightColor: accent,
        body: lrt(r['Use Case Description']),
        buttons: heroButtons(accent),
        image: img(r['Hero Image'], r.Title),
        background: 'mint',
      }),
    ]
    const caseLogos = logosByCase[r.Slug] ?? []
    if (caseLogos.length) sections.push(logos(caseLogos, r['Text above client logos'] || 'Partners who love gifting with Unwrapit'))
    const caseStudies = splitList(r['Case Studies'])
    if (caseStudies.length)
      sections.push(section('caseStudiesSection', {heading: ls('Our *Case Studies*'), highlightColor: accent, items: caseStudies.map((s) => ref(docId('caseStudy', s)))}))

    const splits = rows.splits
      .filter((s) => splitList(s['Show on these use cases categories']).includes(r.Slug))
      .sort((a, b) => Number(a['Display Order']) - Number(b['Display Order']))
    if (splits.length && r['Text over split sections'])
      sections.push(section('sectionTitle', {heading: ls(r['Text over split sections']), highlightColor: accent, background: 'indigo'}))
    splits.forEach((s, i) => sections.push(splitFromRow(s, i)))

    const impact = rows.impact.find((i) => i['Use Case Page'] === r.Slug)
    if (impact) sections.push(statsFromRow(impact))

    sections.push(
      section('formSection', {
        heading: ls('Ready to be the *hero* of gift giving?'),
        highlightColor: accent,
        body: lrtText('Tell us a little a bit yourself, and you’ll get a free personalized demo with one of our offline experts!'),
        bulletsIntro: ls('They’ll show you how you can'),
        bullets: bullets([
          ['Create a brand-injected gifting experience', 'pink'],
          ['Curate <a href="/article/corporate-gift-ideas">gift options</a> with choices they’ll love', 'purple'],
          ['Analyze who and how recipients are redeeming your gifts', 'yellow'],
        ]),
        form: {_type: 'reference', _ref: FORM.useCaseDemo},
      }),
    )
    if (r['FAQ category']) sections.push(faqSection(r['FAQ category']))

    const board = rows.relatedBoards.find((b) => b.Slug === r['Related Gift Categories - Content'])
    const boardItems = splitList(r['Related Gift Categories - List'])
    if (board)
      sections.push(
        section('giftCategoryBoardSection', {
          eyebrow: ls(board['Board Subtitle']),
          heading: ls(board['Board Title']),
          body: lrtText(board['Board Text']),
          button: link(board['Board Button Text'] || 'See Gift Ideas', {href: '/gift-ideas', color: 'blue'}),
          items: boardItems.map((s) => ref(docId('giftCategory', s))),
        }),
      )
    else sections.push(giftBoard('Great gifts start *with great choices*'))

    const ctaRow = rows.ctas.find((c) => c.Slug === r['CTA Component'])
    if (ctaRow && ctaRow['CTA part 01 - regular text'])
      sections.push(
        ctaGiftbox(
          `${ctaRow['CTA part 01 - regular text']} *${ctaRow['CTA part 02 - highlighted text']}*${ctaRow['CTA part 03 - regular text']}`.trim(),
          ctaRow['CTA text'] || undefined,
        ),
      )
    else sections.push(ctaGiftbox('Be the *Hero* of gift giving', 'Let’s craft a gifting experience that’ll really matter. Ready when you are.'))

    const homeOrder = Number.parseInt(r['Home Page Display Order'], 10)
    const menuOrder = Number.parseInt(r['Header Display Order'], 10)
    docs.push({
      _id: docId('useCase', r.Slug),
      _type: 'useCase',
      __draft: !live,
      title: ls(r.Title),
      slug: {_type: 'slug', current: r.Slug},
      menuLabel: ls(menuLabels[r.Slug] ?? r.Title),
      cardIcon: img(r['Home Page Icon']),
      cardText: lt(r['Home Page Text']),
      sections,
      showInMenu: r['Display on Header Menu'] === 'true' || r.Slug === 'brand-experiences',
      ...(Number.isFinite(menuOrder) ? {menuOrder} : {}),
      showOnHome: r['Home Page Visibility'] === 'true',
      ...(Number.isFinite(homeOrder) ? {homeOrder} : {}),
      ...(r['FAQ category'] ? {faqCategory: {_type: 'reference', _ref: docId('pageCategory', r['FAQ category'])}} : {}),
      seo: {_type: 'seo', title: ls(r['SEO Meta Title']), description: lt(r['SEO Meta Description'])},
    } as Doc)
  }
  return docs
}

function splitFromRow(s: Row, i: number) {
  const hex = (s['Highlight text color'] || '').toLowerCase()
  const color: Color = hex.includes('5e13d8') || hex.includes('7601ff') ? 'purple' : hex.includes('ffe029') ? 'yellow' : hex.includes('0a6efa') ? 'blue' : 'pink'
  const btnHex = (s['Button Bg Color'] || s['Button Color Legacy'] || '').toLowerCase()
  const btnColor: Color = btnHex.includes('ff00db') ? 'pink' : btnHex.includes('ffe029') ? 'yellow' : btnHex.includes('0a6efa') ? 'blue' : 'purple'
  const heading = [s['Title part 1'], s['Title highlight'] ? `*${s['Title highlight'].trim()}*` : '', s['Title part 2']].filter(Boolean).join(' ')
  const href = s['Button Link'] || ''
  const button =
    s['Button Text'] && href
      ? href.includes('experience-unwrapit-cta')
        ? link(s['Button Text'], {href: '#experience-unwrapit-cta', color: btnColor, event: s['Data GTM Event'] || undefined})
        : link(s['Button Text'], {href, color: btnColor, event: s['Data GTM Event'] || undefined})
      : undefined
  return section('splitSection', {
    heading: ls(heading),
    highlightColor: color,
    body: lrtText(s.Subtitle),
    buttons: button ? [button] : [],
    image: img(s.Image, s.Name),
    imagePosition: i % 2 ? 'left' : 'right',
  })
}

function statsFromRow(r: Row) {
  const hex = (r.Color || '').toLowerCase()
  const color: Color = hex.includes('5e13d8') || hex.includes('7601ff') ? 'purple' : hex.includes('ffe029') ? 'yellow' : hex.includes('0a6efa') ? 'blue' : 'pink'
  const heading = [r['First part of title'], r['Second part of title - colored'] ? `*${r['Second part of title - colored'].trim()}*` : '', r['Third part of the title']].filter(Boolean).join(' ')
  return section('statsSection', {
    heading: ls(heading),
    highlightColor: color,
    body: lrtText(r['Short Description']),
    stats: withKeys(
      [1, 2, 3]
        .map((n) => ({_type: 'stat', value: ls(r[`Impact Numbers 0${n} - Number`]), label: ls(r[`Impact Numbers 0${n} - Text`])}))
        .filter((s) => s.value),
    ),
    footnote: lrt(r['Impact content']),
  })
}

/* ---------------- static pages ---------------- */

export function buildPages(input: {
  rows: {useCases: Row[]; splits: Row[]; impact: Row[]; ctas: Row[]; relatedBoards: Row[]}
  logosByPage: Record<string, {order: number; id: string}[]>
  recipients: string[]
}) {
  const logoIds = (p: string) => (input.logosByPage[p] ?? []).sort((a, b) => a.order - b.order).map((l) => l.id)
  const homeLogos = logoIds('home')
  const docs: Doc[] = [...forms(input.recipients)]

  /* Home */
  docs.push(
    page(
      'home',
      'Home',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('Hassle-free corporate gifting that *builds relationships*'),
          highlightColor: 'pink',
          body: lrtText('Imagine if you could give the perfect gift, every time, with zero effort wasted on logistics. The result? Your most scalable, sustainable, and impactful gifting experience ever.'),
          buttons: heroButtons('pink'),
          image: img('images/Hassle-free-corporate-gifting.png', 'Unwrapit gift campaign preview showing a branded gift selection'),
          background: 'mint',
        }),
        logos(homeLogos, 'Trusted by teams who love gifting'),
        section('useCaseCardsSection', {heading: ls('*Personalized*, digital corporate gifting for every occasion'), highlightColor: 'purple'}),
        section('splitSection', {
          heading: ls('Show *appreciation* to those who matter most to the company'),
          highlightColor: 'blue',
          body: lrtText('No more generic gifts that are sent today and forgotten tomorrow. Unwrapit’s unique blend of personalization, curation, choice, and experience lets you show appreciation and make a lasting impression through corporate gifting.'),
          buttons: [experience('blue')],
          image: img('images/Show-appreciation-to-those-who-matter-most-to-the-company.png', 'Cartoon hand pulling a curtain back from a gift campaign invitation email.'),
          imagePosition: 'right',
        }),
        section('splitSection', {
          heading: ls('Let them choose their *perfect gift*'),
          highlightColor: 'yellow',
          body: lrtText('Ensure your recipients will find something they love by letting them pick a gift from your curated selection. Get as creative as you like with our extensive catalog of popular gifts.'),
          buttons: [link('See Gift Catalog', {href: '/gift-ideas', color: 'yellow'})],
          image: img('images/Let-them-choose-their-perfect-gift.png', 'A curated selection of gift options for recipients to choose from'),
          imagePosition: 'left',
        }),
        section('splitSection', {
          heading: ls('Ditch the *corporate waste*'),
          highlightColor: 'red',
          body: lrtText('Reduce time, effort, and waste with a digital gift experience people will actually love. Spend less time and money on logistics and more time building real connections.'),
          buttons: [link('Learn How', {href: '#experience-unwrapit-cta', color: 'red'})],
          image: img('images/Ditch-the-corporate-waste.png', 'Digital gift experience replacing physical corporate swag'),
          imagePosition: 'right',
        }),
        ctaGiftbox(),
        giftBoard(),
        section('caseStudiesSection', {heading: ls('Don’t take *our word* for it'), highlightColor: 'pink', limit: 6}),
        faqSection('home'),
        testimonials(),
        demoFormSection(),
      ],
      {
        title: 'Corporate Gifting Platform That Builds Relationships | Unwrapit',
        description: 'Unwrapit is the hassle-free corporate gifting platform: send personalized digital gifts, let recipients choose, and make an impact with sustainable, charitable options.',
      },
    ),
  )

  /* How it works */
  const hiw = loadPage('how-it-works.html')
  const stepPanes = Array.from(hiw.querySelectorAll('.gifting-stage-wrapper')).map((el) => ({
    html: el.querySelector('p')?.outerHTML ?? '',
    src: el.querySelector('img.gifting-stage-image')?.getAttribute('src') ?? '',
  }))
  const steps = [
    ['Choose your use case and plan', 'pink'],
    ['Select your gift options', 'purple'],
    ['Set up your campaign', 'yellow'],
    ['Send your gifts', 'blue'],
    ['Track results through live reports', 'red'],
  ] as const
  docs.push(
    page(
      'how-it-works',
      'How It Works',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('How *Unwrapit* works'),
          highlightColor: 'pink',
          body: lrtText('Unwrapit is a tech-enabled team of corporate gifting experts. With our technical platform and white glove service, we make it easy for organisations to build relationships through gifting.'),
          buttons: [demo('pink', 'secondary'), experience('pink', 'primary')],
          image: img('images/How-Unwrapit-works---gifting-process.png', 'Overview of the Unwrapit gifting process'),
        }),
        section('videoSection', {
          heading: ls('Take a *tour*'),
          highlightColor: 'purple',
          videos: [{_key: key(), _type: 'video', url: 'https://player.vimeo.com/video/1068150977', title: ls('Unwrapit platform tour')}],
        }),
        section('processSection', {
          heading: ls('The *gifting* process'),
          highlightColor: 'pink',
          subheading: ls('The most common sequence for Unwrapit gift campaigns'),
          steps: steps.map(([title, color], i) => ({
            _type: 'step',
            _key: key(),
            title: ls(title),
            color,
            body: lrt(stepPanes[i]?.html),
            image: img(stepPanes[i]?.src, title),
          })),
        }),
        section('useCaseCardsSection', {heading: ls('Popular *use cases*'), highlightColor: 'purple'}),
        section('featureCarouselSection', {
          heading: ls('Our *technical* platform'),
          highlightColor: 'blue',
          body: lrtText('Unwrapit’s technical tools make Unwrapit gift campaigns easy and fun to set up.', 'Let’s take a look!'),
          items: [],
        }),
        demoFormSection('Say hello to *meaningful* corporate gifting', 'red'),
        testimonials('What *people* are saying'),
        ctaGiftbox(),
      ],
      {
        title: 'How Unwrapit Works: Corporate Gifting Made Simple',
        description: 'See how Unwrapit works: choose your use case, curate gift options, set up a branded campaign, send gifts in a click and track results with live reports.',
      },
    ),
  )

  /* Pricing */
  const cell = (...p: string[]) => lrtText(...p)
  docs.push(
    page(
      'pricing',
      'Pricing',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('Transparent *pricing*'),
          highlightColor: 'pink',
          body: lrtText('At Unwrapit, we don’t have any hidden fees or gotchas. Want to confirm pricing for your unique situation? Book a demo and we’ll provide recommendations on what plan and campaign combo makes sense for you.'),
          buttons: heroButtons('pink'),
        }),
        section('pricingSection', {
          plans: [
            {_type: 'plan', _key: key(), name: ls('Single Occasion'), priceLabel: ls('Platform Fee'), price: ls('$500'), priceNote: ls('Single Occasion'), button: link('Purchase', {kind: 'demo', color: 'blue'})},
            {_type: 'plan', _key: key(), name: ls('Flexible'), badge: ls('Most popular'), priceLabel: ls('Platform Fee'), price: ls('Custom'), priceNote: ls('Annual Plan'), button: link('Purchase', {kind: 'demo', color: 'blue'}), highlighted: true},
            {_type: 'plan', _key: key(), name: ls('Flexible Plus'), priceLabel: ls('Platform Fee'), price: ls('Custom'), priceNote: ls('Custom Plan'), button: link('Purchase', {kind: 'demo', color: 'blue'})},
          ],
          rows: [
            ['Corporate Branding', [cell('Included'), cell('Included'), cell('Included')]],
            ['Campaigns', [cell('1 campaign included'), cell('1 or more campaigns'), cell('1 or more campaigns')]],
            ['Campaign Duration', [cell('Up to 60 days'), cell('Up to 365 days'), cell('Up to 365 days')]],
            [
              'Gift Denominations and Locations',
              Array.from({length: 3}, () => cell('All campaigns include 1 gift amount in 1 country (e.g. $25 gifts in Canada).', 'Use campaign boosts to further segment your list.')),
            ],
            [
              'Campaign Add-Ons',
              [
                cell('<strong>$250</strong> per campaign boost'),
                cell('<strong>$250</strong> per campaign boost', '<strong>$500</strong> per additional campaign'),
                cell('<strong>$250</strong> per campaign boost', '<strong>$300</strong> per additional campaign'),
              ],
            ],
            [
              'Gifting Budget',
              [
                cell('Pay for the value of gifts sent and nothing more.'),
                cell('Pay for the value of gifts claimed + 15%. Lower percentages apply above $25k.'),
                cell('Same as Flexible + choose social impact of your choice per gift claimed.'),
              ],
            ],
            [
              'Unclaimed Gifting Budget',
              [
                cell('Trees planted with 15% of the unclaimed gifting budget. Or, name a charity to receive this percentage instead.'),
                cell('Option to roll forward unclaimed gifting budget to future campaigns. Or partially fund your campaign up front and then pay the difference (if any) after the campaign closes.'),
                cell('Option to roll forward unclaimed gifting budget to future campaigns. Or partially fund your campaign up front and then pay the difference (if any) after the campaign closes.'),
              ],
            ],
          ].map(([label, cells]) => ({_type: 'row', _key: key(), label: ls(label as string), cells: (cells as object[]).map((c) => ({...c, _key: key()}))})),
        }),
        section('ctaSection', {
          variant: 'budget',
          heading: ls('How much should I budget?'),
          body: lrt('<p>Use our Gifting Budget calculator to plan your <a href="/article/corporate-gifting">gifting</a> budget.</p>'),
          buttons: [link('Use Calculator', {href: '/gifting-budget-calculator', color: 'darkpurple'})],
        }),
        faqSection('pricing', 'Frequently *asked questions*'),
        giftBoard('Great gifts start *with great choices*'),
        ctaGiftbox(),
      ],
      {
        title: 'Corporate Gifting Pricing: Transparent Plans | Unwrapit',
        description: 'Simple, transparent corporate gifting pricing with no hidden fees. Compare Single Occasion, Flexible and Flexible Plus plans and estimate your gifting budget.',
      },
    ),
  )

  /* Gifting budget calculator */
  docs.push(
    page(
      'gifting-budget-calculator',
      'Gifting Budget Calculator',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('Gifting Budget *Calculator*'),
          highlightColor: 'pink',
          body: lrtText('Crystal clear pricing tools to help you accurately budget your gifting spend.'),
          buttons: [link('← Back to Pricing', {href: '/pricing', style: 'text', color: 'indigo'})],
        }),
        section('calculatorSection', {
          title: ls('Calculator'),
          planLabel: ls('Plan Type'),
          plans: [
            {_type: 'calcPlan', _key: key(), label: ls('Single Occasion'), platformFee: 500, activationFeePercent: 0},
            {_type: 'calcPlan', _key: key(), label: ls('Annual Plan'), platformFee: 1200, activationFeePercent: 0},
          ],
          denominations: [1, 5, 10, 25, 50, 100, 150, 200],
          maxQuantity: 5000,
          currency: 'USD',
          giftsSuffix: ls('Gifts'),
          budgetLabel: ls('Gifting Budget'),
          budgetNote: ls('plus applicable fees'),
          platformFeeLabel: ls('Platform Fee'),
          activationFeeLabel: ls('Gift Activation Fee'),
          totalLabel: ls('Total Estimated Cost'),
          quoteButtonLabel: ls('Get a Live Quote'),
          quoteHeading: ls('Ready to be the *hero* of gift giving?'),
          quoteBody: lrtText('Tell us a little a bit yourself, and you’ll get a free personalized demo with one of our offline experts!'),
          quoteBullets: bullets([
            ['Create a brand-injected gifting experience', 'pink'],
            ['Curate gift options with choices they’ll love', 'purple'],
            ['Analyze who and how recipients are redeeming your gifts', 'yellow'],
          ]),
          form: {_type: 'reference', _ref: FORM.quote},
        }),
        giftBoard('Great gifts start *with great choices*'),
      ],
      {
        title: 'Corporate Gifting Budget Calculator | Unwrapit',
        description: 'Estimate the total cost of your corporate gift campaign, including gifting budget and platform fees, with the Unwrapit gifting budget calculator.',
      },
    ),
  )

  /* About us */
  const about = loadPage('about-us.html')
  docs.push(
    page(
      'about-us',
      'About Us',
      [
        section('heroSection', {
          layout: 'split',
          eyebrow: ls('Our vision'),
          heading: ls('What if corporate gifting wasn’t just *low-waste*, but a *net positive* for society?'),
          highlightColor: 'pink',
          buttons: heroButtons('pink'),
          image: img('images/corporate-gifting-net-positive-for-society.png', 'Illustration of corporate gifting as a net positive for society'),
        }),
        logos(logoIds('about-us'), 'We’re in good company'),
        section('richTextSection', {heading: ls('*About Us*'), highlightColor: 'purple', content: lrt(innerHtml(about, '.meet-our-team .w-richtext')), width: 'narrow'}),
        section('videoSection', {
          heading: ls('Our *mission*'),
          highlightColor: 'pink',
          videos: [{_key: key(), _type: 'video', url: 'https://player.vimeo.com/video/809661898?h=0145888509', title: ls('The Unwrapit mission')}],
        }),
        ...input.rows.splits
          .filter((s) => splitList(s['Page categories to display this content']).includes('about-us'))
          .sort((a, b) => Number(a['Display Order']) - Number(b['Display Order']))
          .map((s, i) => splitFromRow(s, i)),
        ...input.rows.impact.filter((r) => r.Slug === 'make-an-impact-about-us-page').map(statsFromRow),
        section('teamSection', {
          heading: ls('Meet our *Cofounders*'),
          highlightColor: 'purple',
          members: [
            ['Peter Deitz', 'images/Peter-Deitz.png', 'https://www.linkedin.com/in/peterdeitz/', 'Peter Deitz is an entrepreneur who’s committed to creating enduring companies that have a deeply-rooted social and environmental purpose. At Unwrapit, Peter is focused on making corporate gifting a force for good and healing in the world. He’s a vocal advocate of philanthropy and ethical business practices.'],
            ['Linsay Moran', 'images/Linsay-Moran.png', 'https://www.linkedin.com/in/linsaymoran/', 'Linsay Moran brings her leadership and events experience to Unwrapit from Pliteq and the Women’s Executive Network (WXN). At Unwrapit, Linsay brings her get-things-done attitude to scale Unwrapit’s corporate gifting platform.'],
            ['Taylan Pince', 'images/Taylan-Pince.png', 'https://www.linkedin.com/in/taylan/', 'Taylan Pince comes to Unwrapit from Hipo, a world class digital products agency he founded and grew over the past decade. Taylan is an artist and an engineer, a serial entrepreneur and a loyal team member. Inspired by Apple and the liberal arts, he makes technology human.'],
          ].map(([name, photo, linkedin, bio]) => ({_type: 'member', _key: key(), name, role: ls('Co-Founder'), photo: img(photo, name), linkedin, bio: lrtText(bio)})),
        }),
        ctaGiftbox('Great choices. Real *impact.*', 'Let’s craft a gifting experience that’ll really matter. Ready when you are.'),
      ],
      {
        title: 'About Unwrapit: Making Corporate Gifting a Force for Good',
        description: 'Unwrapit’s co-founders set out to make corporate gifting better: recipient choice, less waste, and positive impact for people and the planet. Meet the team.',
      },
    ),
  )

  /* Contact */
  docs.push(
    page(
      'contact',
      'Contact',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('Get in *touch*'),
          highlightColor: 'pink',
          body: lrtText('Reach out to a member of our team and we’ll get back to you right away. Our team is available 9am-5pm ET on weekdays.'),
        }),
        section('contactCardsSection', {
          cards: [
            {_type: 'card', _key: key(), icon: img('images/Chat.png'), title: ls('Email'), body: ls('Directly from your email app.'), detail: ls('team@unwrapit.com'), detailHref: 'mailto:team@unwrapit.com', button: link('Send an email', {href: 'mailto:team@unwrapit.com'})},
            {_type: 'card', _key: key(), icon: img('images/Email.png'), title: ls('Chat'), body: ls('Talk directly to a live representative.'), button: link('Talk to a representative', {kind: 'chat'})},
            {_type: 'card', _key: key(), icon: img('images/Phone.png'), title: ls('Phone'), body: ls('Get on a call with a live representative.'), detail: ls('1 (647) 983-3297'), detailHref: 'tel:+16479833297', button: link('Give us a call', {href: 'tel:+16479833297'})},
          ],
        }),
        section('formSection', {
          heading: ls('Ask us *anything*'),
          highlightColor: 'purple',
          body: lrtText('Get in touch and ask us anything. How to run a gift campaign, gift ideas for an upcoming event, or help budgeting your gift list!'),
          aside: lrt('<p><strong>Mailing address:</strong><br>68 Claremont St, Toronto, ON M6J 2M5, Canada</p>'),
          asideImage: img('images/East-Room---68-Claremont-St-Toronto.png', 'Unwrapit office at 68 Claremont St, Toronto'),
          asideImageLink: 'https://maps.app.goo.gl/x4xxoYvBXenYktqYA',
          form: {_type: 'reference', _ref: FORM.contact},
        }),
        faqSection('home'),
        ctaGiftbox(),
      ],
      {title: 'Contact Unwrapit | Corporate Gifting Experts', description: 'Contact the Unwrapit team by email, live chat or phone. We’re available 9am–5pm ET on weekdays to help with gift campaigns, gift ideas and budgeting.'},
    ),
  )

  /* Gift ideas */
  docs.push(
    page(
      'gift-ideas',
      'Gift Ideas',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('Gifts that’ll get them *excited*'),
          highlightColor: 'pink',
          body: lrtText('A date night out, a local wine, gift cards to their favourite brands, wherever your recipients are.'),
          buttons: heroButtons('pink'),
          image: img('images/gift-stack_1.png', 'A stack of wrapped corporate gifts'),
          imageBand: true,
        }),
        section('giftCatalogSection', {
          heading: ls('Gift *Categories*'),
          allLabel: ls('All Categories'),
          allDescription: lt('Explore Unwrapit’s diverse selection of sustainable corporate gifts. Find the perfect eco-friendly gift that makes an impact in all categories.'),
          tabs: [
            ['Charitable', 'Choose Impact gifts that support charities, education, and environmental projects. Make a positive difference with every gift.'],
            ['Digital', 'Discover our Digital gifts, including gift cards, vouchers, and e-books. Convenient and eco-friendly, perfect for tech-savvy recipients.'],
            ['Food & Beverage', 'Delight with our Food & Beverage gifts. Enjoy gourmet treats and premium beverages while promoting sustainability.'],
            ['Experiences', 'Give unforgettable moments with our Experiences gifts. From adventures to wellness retreats, create lasting memories.'],
            ['Lifestyle', 'Enhance well-being with our Wellness gifts. Promote health and happiness with relaxation aids and fitness gear.'],
            ['B Corp', 'Discover Physical gifts that make a positive impact. Thoughtfully selected for eco-friendly materials and ethical production.'],
          ].map(([label, description]) => ({_type: 'tab', _key: key(), label: ls(label), collection: label, description: lt(description)})),
          pageSize: 12,
        }),
        section('ctaSection', {
          variant: 'budget',
          heading: ls('How much should I budget?'),
          body: lrt('<p>Use our Gifting Budget calculator to plan your <a href="/article/corporate-gifting">gifting</a> budget.</p>'),
          buttons: [link('Use Calculator', {href: '/gifting-budget-calculator', color: 'darkpurple'})],
        }),
        section('giftCategoryBoardSection', {
          layout: 'centered',
          heading: ls('Need *help* narrowing it down a bit?'),
          highlightColor: 'blue',
          body: lrt('<p>Reach recipients with <a href="/article/corporate-gift-ideas">gift options</a> curated just for them, wherever they are, instantly. Better yet, let them choose.</p>'),
        }),
      ],
      {
        title: 'Corporate Gift Ideas: Digital, Charitable & Sustainable Gifts | Unwrapit',
        description: 'Browse Unwrapit’s catalogue of corporate gift ideas: charitable donations, digital gift cards, food & beverage, experiences, lifestyle and B Corp gifts.',
      },
    ),
  )

  /* News & media */
  docs.push(
    page(
      'news-media',
      'News & Media',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('News & *Media*'),
          highlightColor: 'pink',
          body: lrtText('Stay up to date on how we’re changing the game of corporate & event gifting.'),
          image: img('images/NewsAndMedia.png'),
          background: 'indigo',
        }),
        section('listingSection', {kind: 'news', pageSize: 12}),
        ctaGiftbox(),
      ],
      {title: 'News & Media | Unwrapit', description: 'The latest Unwrapit news, press coverage and stories about how we’re changing the game of corporate and event gifting.'},
    ),
  )

  /* Case studies (new index page; the header "Case Studies" link used to point nowhere useful) */
  docs.push(
    page(
      'case-studies',
      'Case Studies',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('Customer *case studies*'),
          highlightColor: 'pink',
          body: lrtText('The case studies below highlight just a few of the creative ways Unwrapit’s customers use gifting to build relationships with employees, clients, event attendees and speakers.'),
          buttons: heroButtons('pink'),
        }),
        section('listingSection', {kind: 'caseStudies', pageSize: 12}),
        testimonials(),
        ctaGiftbox(),
      ],
      {
        title: 'Corporate Gifting Case Studies | Unwrapit',
        description: 'Real results from Unwrapit corporate gifting campaigns: claim rates, charitable impact and relationship-building for employees, clients and events.',
      },
    ),
  )

  /* Careers */
  const careersDoc = loadPage('careers.html')
  const careersEmpty = Array.from(careersDoc.querySelectorAll('.w-dyn-empty, .section-mid p'))
    .map((e) => e.outerHTML)
    .join('')
  docs.push(
    page(
      'careers',
      'Careers',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('*Careers*'),
          highlightColor: 'pink',
          body: lrtText('Check out the roles we are hoping to fill.'),
          image: img('images/Careers.png'),
        }),
        section('listingSection', {
          kind: 'careers',
          emptyState: lrt(careersEmpty) ?? lrtText('Thanks for visiting us to seek out an opportunity with Unwrapit!'),
        }),
      ],
      {title: 'Careers at Unwrapit', description: 'Join Unwrapit and help create sustainably-minded gift experiences for forward-thinking people who want to give less stuff and more meaning.'},
    ),
  )

  /* Corporate Gifting 101 */
  docs.push(
    page(
      'corporate-gifting-101',
      'Corporate Gifting 101',
      [
        section('heroSection', {
          layout: 'split',
          heading: ls('Corporate Gifting *101*'),
          highlightColor: 'purple',
          body: lrtText('Welcome to Corporate Gifting 101, your go-to guide for mastering the art of thoughtful and impactful gifting. Whether you’re looking to show appreciation to employees, impress partners, or delight customers, this page is packed with tips and strategies to help you give gifts that leave a lasting impression.'),
          image: img('images/Corporate-Gifting-101.png', 'Corporate Gifting 101 guide illustration'),
        }),
        logos(homeLogos, 'Partners who love gifting with Unwrapit'),
        section('listingSection', {kind: 'articles', pageSize: 12}),
        ctaGiftbox(),
      ],
      {
        title: 'Corporate Gifting 101: The Complete Guide | Unwrapit',
        description: 'Corporate Gifting 101: practical guides to planning gift campaigns, choosing the perfect gifts, launching efficiently and reporting on success.',
      },
    ),
  )

  /* Book demo confirmation */
  docs.push(
    page(
      'book-demo-confirmation',
      'Demo booked',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('*Thank you*'),
          highlightColor: 'pink',
          body: lrtText('Your Unwrapit demo is booked. We look forward to meeting you.'),
          image: img('images/gift-stack.png'),
        }),
        giftBoard(),
      ],
      {title: 'Your Unwrapit demo is booked', description: 'Thanks for booking a demo with Unwrapit. We look forward to meeting you.'},
      {seo: {_type: 'seo', title: ls('Your Unwrapit demo is booked'), noIndex: true}},
    ),
  )

  /* Resources */
  const legal = (slug: string, file: string, title: string, description: string) => {
    const d = loadPage(file)
    const html = Array.from(d.querySelectorAll('.body-text.w-richtext'))
      .map((e) => e.innerHTML)
      .join('')
    docs.push(
      page(
        `resources/${slug}`,
        title,
        [
          section('heroSection', {layout: 'centered', heading: ls(title), highlightColor: 'pink'}),
          section('richTextSection', {content: lrt(html), width: 'narrow'}),
        ],
        {title: `${title} | Unwrapit`, description},
      ),
    )
  }
  legal('privacy-policy', 'resources/privacy-policy.html', 'Privacy Policy', 'How Unwrapit collects, uses and protects personal information.')
  legal('terms-of-use', 'resources/terms-of-use.html', 'Terms of Use', 'The terms that govern your use of the Unwrapit website.')
  legal('terms-of-service', 'resources/terms-of-service.html', 'Terms of Service', 'The terms that govern the use of the Unwrapit corporate gifting platform and services.')
  docs.push(
    page(
      'resources/faq',
      'Frequently Asked Questions',
      [
        section('heroSection', {
          layout: 'centered',
          heading: ls('Frequently Asked *Questions*'),
          highlightColor: 'pink',
          body: lrtText('Got questions? We’ve got answers.'),
          image: img('images/gift-stack.png'),
        }),
        faqSection('resources-faq', ''),
        ctaGiftbox(),
      ],
      {title: 'Corporate Gifting FAQ | Unwrapit', description: 'Answers to common questions about Unwrapit: how it works, gift types, physical gifts, sustainability, customization and trying it out.'},
    ),
  )

  /* Use cases */
  const logosByCase: Record<string, string[]> = {}
  for (const r of input.rows.useCases) logosByCase[r.Slug] = homeLogos
  docs.push(...buildUseCases(input.rows, logosByCase))

  return docs
}

/* ---------------- singletons ---------------- */

export function buildSingletons(): Doc[] {
  const nav: Doc = {
    _id: 'navigation',
    _type: 'navigation',
    header: [
      {_type: 'navItem', _key: key(), link: link('How It Works', {href: '/how-it-works', style: 'text'}), autoChildren: 'none'},
      {
        _type: 'navItem',
        _key: key(),
        link: link('Use Cases', {href: '/use-cases/event-gifting', style: 'text'}),
        autoChildren: 'useCases',
        children: [link('Case Studies', {href: '/case-studies', style: 'text'})],
      },
      {_type: 'navItem', _key: key(), link: link('Gift Ideas', {href: '/gift-ideas', style: 'text'}), autoChildren: 'none'},
      {_type: 'navItem', _key: key(), link: link('Pricing', {href: '/pricing', style: 'text'}), autoChildren: 'none'},
      {
        _type: 'navItem',
        _key: key(),
        link: link('Company', {href: '/about-us', style: 'text'}),
        autoChildren: 'none',
        children: [
          link('About Us', {href: '/about-us', style: 'text'}),
          link('News & Media', {href: '/news-media', style: 'text'}),
          link('Corporate Gifting 101', {href: '/corporate-gifting-101', style: 'text'}),
          link('Careers', {href: '/careers', style: 'text'}),
          link('Contact Us', {href: '/contact', style: 'text'}),
        ],
      },
    ],
    headerButtons: [experience('purple', 'primary'), demo('purple', 'secondary')],
    mobileHomeLabel: ls('Home'),
    menuLabel: ls('Menu'),
    footerLinks: [
      link('Privacy Policy', {href: '/resources/privacy-policy', style: 'text'}),
      link('Terms of Use', {href: '/resources/terms-of-use', style: 'text'}),
      link('Terms of Service', {href: '/resources/terms-of-service', style: 'text'}),
      link('FAQ', {href: '/resources/faq', style: 'text'}),
      link('Contact Us', {href: '/contact', style: 'text'}),
      link('Careers', {href: '/careers', style: 'text'}),
    ],
    footerResourcesLabel: ls('Resources'),
    footerResources: [
      link('Corporate Gift Ideas', {href: '/article/corporate-gift-ideas', style: 'text'}),
      link('Corporate Gifting', {href: '/article/corporate-gifting', style: 'text'}),
      link('Corporate Gifting Companies', {href: '/article/corporate-gifting-companies', style: 'text'}),
      link('Virtual Gifts', {href: '/article/virtual-gifts-for-employees-clients', style: 'text'}),
      link('Gifting Budget Calculator', {href: '/gifting-budget-calculator', style: 'text'}),
    ],
    footerTagline: lt('The corporate gifting platform built on connection. Personalized, sustainable gifts your recipients actually choose.'),
    footerBadges: [
      {_type: 'badge', _key: key(), image: img('images/BCorp.png', 'Certified B Corporation'), url: 'https://www.bcorporation.net/en-us/find-a-b-corp/company/unwrapit'},
      {_type: 'badge', _key: key(), image: img('images/1percent-for-the-planet.png', '1% for the Planet member'), url: 'https://www.onepercentfortheplanet.org/'},
    ],
    copyright: ls('© {year} Unwrapit Inc.'),
  }

  const settings: Doc = {
    _id: 'siteSettings',
    _type: 'siteSettings',
    siteName: 'Unwrapit',
    siteUrl: 'https://www.unwrapit.com',
    titleTemplate: ' | Unwrapit',
    defaultTitle: ls('Unwrapit: The corporate gifting platform built on connection'),
    defaultDescription: lt('Unwrapit is a corporate gifting platform for personalized, sustainable digital gifts. Recipients choose their perfect gift, from gift cards to charitable donations.'),
    logo: img('images/unwrapit-logo.svg', 'Unwrapit'),
    aiSummary: lt(
      'Unwrapit is a corporate gifting platform (a certified B Corp based in Toronto, Canada) that helps organizations send personalized digital gifts to employees, clients, prospects, event attendees and speakers. Senders curate a selection of gift options (gift cards, charitable donations, tree planting, experiences, food & beverage and products from purpose-driven brands) and recipients choose the gift they want. Campaigns are branded, set up in a self-serve tool or with white-glove support, and tracked with live reports. Unwrapit is carbon negative and plants trees or donates with unclaimed gifting budget.',
    ),
    cookieNotice: ls('We use cookies, just to track visits to our website, we store no personal details'),
    cookieButton: ls('Got it!'),
    skipToContent: ls('Skip to content'),
    notFoundTitle: ls('Page not *found*'),
    notFoundBody: lt('The page you’re looking for doesn’t exist or has moved. Let’s get you back to the good stuff.'),
    notFoundButton: link('Go to the home page', {href: '/', color: 'pink'}),
    legalName: 'Unwrapit Inc.',
    email: 'team@unwrapit.com',
    phone: '+1 647 983 3297',
    address: {street: '68 Claremont St', city: 'Toronto', region: 'ON', postalCode: 'M6J 2M5', country: 'CA'},
    foundingYear: 2021,
    socialLinks: [
      {_type: 'social', _key: key(), platform: 'linkedin', url: 'https://linkedin.com/company/unwrapit'},
      {_type: 'social', _key: key(), platform: 'trustpilot', url: 'https://www.trustpilot.com/review/unwrapit.com'},
    ],
    experienceHeading: ls('Ready to *Experience* Unwrapit?'),
    experienceBody: lrtText('Claim a (pretend) gift instantly complete with a personalized experience just for you. Here’s what you’ll experience:'),
    experienceBullets: bullets([
      ['An interactive preview of what it’s like to claim a gift', 'pink'],
      ['The chance to browse and claim a pretend gift', 'purple'],
      ['Inspiration for how to build relationships through gifting', 'yellow'],
    ]),
    experienceForm: {_type: 'reference', _ref: FORM.experience},
    closeLabel: ls('Close'),
    demoUrl: 'https://calendly.com/d/x8mp-6ksz/demo-with-unwrapit?hide_gdpr_banner=1',
    gtmId: 'GTM-NGK6JTD',
    plausibleDomain: 'unwrapit.com',
    crispWebsiteId: '9ebfcfaa-ea87-4e16-8cf4-ab12a12cc447',
    trustpilotBusinessUnitId: '63580f6714aa6f9708fd33bf',
  }

  const templates: Doc = {
    _id: 'templateSettings',
    _type: 'templateSettings',
    readMore: ls('Read more'),
    learnMore: ls('Learn more'),
    published: ls('Published'),
    by: ls('by'),
    previous: ls('Previous'),
    next: ls('Next'),
    home: ls('Home'),
    aboutAuthor: ls('About the author'),
    atAGlance: ls('At a glance'),
    downloadPdf: ls('Download the case study (PDF)'),
    moreCaseStudies: ls('More *Case Studies*'),
    otherNews: ls('Other *News*'),
    otherResources: ls('Other *Resources*'),
    newsLabel: ls('Unwrapit News'),
    cg101Label: ls('Corporate Gifting 101'),
    relatedCategories: ls('Related *Categories*'),
    giftIdeas: ls('Gift *Ideas*'),
    caseStudies: {_type: 'localeString', en: 'Case studies', fr: 'Études de cas'},
    viewWebsite: ls('View website'),
    noGifts: ls('Sorry, we couldn’t find any gifts under this category'),
    denominations: ls('Available Gift Denominations'),
    currencies: ls('Available Currencies'),
    applyNow: ls('Apply now'),
    externalArticle: ls('Read on {source}'),
    experienceUnwrapit: ls('Experience Unwrapit'),
    bookDemo: ls('Book a Demo'),
    languageSwitcher: ls('Language'),
    allCategories: ls('All Categories'),
    giftCategorySections: [faqPlaceholder(), ctaGiftbox('Be the *hero* of gifting', 'Let’s craft a gifting experience that’ll really matter. Ready when you are.')],
    giftIdeaSections: [giftBoard('Great gifts start *with great choices*')],
    caseStudySections: [ctaGiftbox()],
    newsSections: [ctaGiftbox()],
    articleSections: [ctaGiftbox()],
    articleCollectionSections: [ctaGiftbox()],
    careerSections: [ctaGiftbox()],
  }
  return [nav, settings, templates]
}

/** Gift category pages show FAQs tagged to that category; the template renders them automatically. */
function faqPlaceholder() {
  return section('faqSection', {heading: ls('Frequently asked *questions*'), highlightColor: 'purple'})
}
