/**
 * Competitor page: one document per competitor, read top to bottom like the page.
 *
 * The rule that keeps it simple: editors write sentences and numbers, code owns everything else.
 * - Layout, colours, visuals, section order and anything said the same way on every page live in code or in
 *   the "Compare settings" singleton (compareSettings.ts), written once with {competitor} filled in.
 * - Anything Avoca says about itself on every page (the table's Avoca column, the support team, the calculator
 *   assumptions) is written once in Compare settings, so a new page only needs the competitor's side.
 * - Derived, not typed: the "+19 points" gain (after minus before), the table's two group headings,
 *   the "as of" line, the related comparisons list and the switcher in the breadcrumb.
 * - Reused, not retyped: hero logos are Customer references, operator quotes are Testimonial references.
 *
 * The dataset is public: nothing here may hold internal notes. Every field is page copy.
 * fetch-compare.py turns these documents into data/compare/<slug>.json for build-pages.py.
 */
import {defineArrayMember, defineField, defineType} from 'sanity'
import {SplitHorizontalIcon} from '@sanity/icons/SplitHorizontal'

// the icons a "Why Avoca" tag can carry; the SVGs live in build-pages.py (CP_TAGI)
const TAG_ICONS = [
  {title: 'Money / fee', value: 'fee'},
  {title: 'Siren / emergency', value: 'siren'},
  {title: 'Tag', value: 'tag'},
  {title: 'Person', value: 'user'},
  {title: 'Heart', value: 'heart'},
  {title: 'Wrench', value: 'wrench'},
  {title: 'Trend line', value: 'trend'},
  {title: 'Arrow up', value: 'up'},
  {title: 'Phone', value: 'phone'},
  {title: 'Building', value: 'building'},
]

// the side-by-side table's topics; Avoca's answer for each is written once in Compare settings
export const TABLE_TOPICS = [
  'Full platform', 'Voice', 'Following your rules', 'ServiceTitan jobs', 'Setup', 'Support', 'CRM', 'Built for', 'Pricing',
]

const short = (max: number) => (rule: any) => rule.max(max).warning(`Keep it short: under ${max} characters`)
const noTbc = (rule: any) =>
  rule.custom((v?: string) => (v && /\bTBC\b/i.test(v) ? 'Still a placeholder (TBC): fill it in before publishing' : true)).warning()

export const competitorPage = defineType({
  name: 'competitorPage',
  title: 'Competitor page',
  type: 'document',
  icon: SplitHorizontalIcon,
  groups: [
    {name: 'basics', title: 'Basics', default: true},
    {name: 'hero', title: '1. Top of page'},
    {name: 'why', title: '2. Why Avoca'},
    {name: 'questions', title: '3. Questions'},
    {name: 'table', title: '4. Side by side'},
    {name: 'proof', title: '5. Quotes & FAQ'},
  ],
  fields: [
    // ---------- Basics ----------
    defineField({name: 'name', title: 'Competitor name', type: 'string', group: 'basics', validation: (r) => r.required()}),
    defineField({
      name: 'slug', type: 'slug', group: 'basics', options: {source: (doc: any) => `avoca-vs-${doc.name || ''}`},
      description: 'The page address, e.g. avoca-vs-broccoli',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'status', type: 'string', group: 'basics', initialValue: 'soon',
      options: {layout: 'radio', list: [
        {title: 'Live: build the page', value: 'live'},
        {title: 'Live elsewhere: link out', value: 'external'},
        {title: 'Coming soon: name in the switcher only', value: 'soon'},
      ]},
      description: 'Every competitor shows in the page switcher; only "Live" gets a page built here.',
    }),
    defineField({name: 'externalUrl', title: 'Page address', type: 'url', group: 'basics', hidden: ({document}) => document?.status !== 'external'}),
    defineField({name: 'logo', type: 'image', group: 'basics', description: 'Their brand mark, square, for the switcher'}),
    defineField({
      name: 'seo', title: 'Search listing', type: 'object', group: 'basics',
      fields: [
        defineField({name: 'title', type: 'string', validation: short(70)}),
        defineField({name: 'description', type: 'text', rows: 2, validation: short(160)}),
      ],
    }),

    // ---------- 1. Top of page ----------
    defineField({
      name: 'headline', type: 'string', group: 'hero', validation: (r) => [r.required(), short(70)(r)],
      description: 'Two short sentences. The second one fills in on load, e.g. "Broccoli books the call. Avoca books the job right."',
    }),
    defineField({name: 'intro', type: 'text', rows: 3, group: 'hero', validation: short(200)}),
    defineField({
      name: 'switched', title: 'Businesses that switched', type: 'object', group: 'hero',
      options: {columns: 2},
      fields: [
        defineField({name: 'count', type: 'string', description: 'e.g. 130+', validation: (r) => r.required()}),
        defineField({name: 'since', type: 'date', description: 'Counting from', validation: (r) => r.required()}),
      ],
    }),
    defineField({
      name: 'switchedCustomers', title: 'Logos', type: 'array', group: 'hero',
      description: 'Customers who switched and are OK being named. Their logo comes from the Customer.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'customer'}]})],
      validation: (r) => r.max(10).unique(),
    }),

    // ---------- 2. Why Avoca ----------
    defineField({name: 'whyIntro', title: 'Intro', type: 'text', rows: 2, group: 'why', validation: short(160)}),
    defineField({
      name: 'whyRows', title: 'Reasons', type: 'array', group: 'why',
      validation: (r) => r.length(4).warning('The section is designed for four reasons'),
      of: [defineArrayMember({
        type: 'object', name: 'reason',
        fields: [
          defineField({name: 'title', type: 'string', validation: (r) => [r.required(), short(28)(r)]}),
          defineField({name: 'text', title: 'Sentence', type: 'text', rows: 2, validation: short(180)}),
          defineField({
            name: 'tags', type: 'array', validation: (r) => r.max(3),
            of: [defineArrayMember({
              type: 'object', name: 'tag',
              fields: [
                defineField({name: 'text', type: 'string', validation: short(40)}),
                defineField({name: 'icon', type: 'string', options: {list: TAG_ICONS}}),
              ],
              preview: {select: {title: 'text', subtitle: 'icon'}},
            })],
          }),
        ],
        preview: {select: {title: 'title', subtitle: 'text'}},
      })],
    }),

    // ---------- 3. Questions ----------
    defineField({
      name: 'questions', type: 'array', group: 'questions',
      description: 'Up to four questions an operator should ask. Each gets one kind of proof and a two-line verdict.',
      validation: (r) => r.max(4),
      of: [defineArrayMember({
        type: 'object', name: 'question',
        fields: [
          defineField({name: 'question', type: 'string', validation: (r) => [r.required(), short(60)(r)]}),
          defineField({
            name: 'proof', title: 'Proof', type: 'string', initialValue: 'quotes',
            options: {layout: 'radio', list: [
              {title: 'Quotes from operators', value: 'quotes'},
              {title: 'Before and after (rates)', value: 'beforeAfter'},
              {title: 'Two numbers, head to head', value: 'headToHead'},
              {title: 'Our support team, plus a quote', value: 'supportTeam'},
            ]},
          }),
          defineField({
            name: 'quotes', type: 'array',
            hidden: ({parent}) => !['quotes', 'supportTeam'].includes(parent?.proof),
            of: [defineArrayMember({
              type: 'object', name: 'operatorQuote',
              fields: [
                defineField({name: 'text', type: 'text', rows: 2, validation: (r) => r.required()}),
                defineField({name: 'source', type: 'string', description: 'Who said it, without naming them unless they agreed, e.g. HVAC operator using Broccoli'}),
              ],
              preview: {select: {title: 'text', subtitle: 'source'}},
            })],
          }),
          defineField({
            name: 'beforeAfter', title: 'Rates', type: 'object',
            hidden: ({parent}) => parent?.proof !== 'beforeAfter',
            fields: [
              defineField({name: 'about', type: 'string', description: 'Whose numbers, e.g. One home services company that left Broccoli'}),
              defineField({
                name: 'rows', type: 'array', validation: (r) => r.max(3),
                of: [defineArrayMember({
                  type: 'object', name: 'rate',
                  options: {columns: 3},
                  fields: [
                    defineField({name: 'label', type: 'string', description: 'e.g. HVAC calls'}),
                    defineField({name: 'before', title: 'On them (%)', type: 'number', validation: (r) => r.min(0).max(100)}),
                    defineField({name: 'after', title: 'On Avoca (%)', type: 'number', validation: (r) => r.min(0).max(100)}),
                  ],
                  preview: {select: {title: 'label', b: 'before', a: 'after'}, prepare: ({title, b, a}) => ({title, subtitle: `${b}% → ${a}% (+${a - b} points)`})},
                })],
              }),
              defineField({name: 'footnote', type: 'string'}),
            ],
          }),
          defineField({
            name: 'headToHead', title: 'Numbers', type: 'object',
            hidden: ({parent}) => parent?.proof !== 'headToHead',
            fields: ['avoca', 'them'].map((side) => defineField({
              name: side, title: side === 'avoca' ? 'Avoca' : 'Them', type: 'object', options: {columns: 2},
              fields: [
                defineField({name: 'number', type: 'string', description: 'e.g. 99.8% or 17'}),
                defineField({name: 'unit', type: 'string', description: 'e.g. match, points off'}),
                defineField({name: 'text', title: 'What it means', type: 'string'}),
              ],
            })),
          }),
          defineField({name: 'them', title: 'Where they fall short', type: 'string', validation: (r) => [r.required(), short(70)(r)]}),
          defineField({name: 'us', title: 'What Avoca does', type: 'string', validation: (r) => [r.required(), short(70)(r)]}),
          defineField({name: 'linkToCalculator', type: 'boolean', initialValue: false}),
        ],
        preview: {select: {title: 'question', subtitle: 'proof'}},
      })],
    }),
    defineField({
      name: 'typicalLift', title: 'Typical booking-rate gain (points)', type: 'number', group: 'questions',
      description: 'For the calculator, e.g. 3.5. Leave empty to hide the calculator.',
      validation: (r) => r.min(0).max(50),
    }),

    // ---------- 4. Side by side ----------
    defineField({name: 'tableIntro', title: 'Intro', type: 'text', rows: 2, group: 'table', validation: short(160)}),
    defineField({
      name: 'tableRows', title: 'Rows', type: 'array', group: 'table',
      description: 'Pick a topic and write their side. Avoca’s side comes from Compare settings unless you override it.',
      of: [defineArrayMember({
        type: 'object', name: 'tableRow',
        fields: [
          defineField({name: 'topic', type: 'string', options: {list: TABLE_TOPICS}, validation: (r) => r.required()}),
          defineField({
            name: 'where', type: 'string', initialValue: 'leads',
            options: {layout: 'radio', direction: 'horizontal', list: [{title: 'Avoca leads', value: 'leads'}, {title: 'Closer', value: 'closer'}]},
          }),
          defineField({name: 'them', title: 'Their side', type: 'text', rows: 2, validation: (r) => r.required()}),
          defineField({name: 'avoca', title: 'Avoca’s side (only to override)', type: 'text', rows: 2}),
        ],
        preview: {select: {title: 'topic', subtitle: 'them', where: 'where'}, prepare: ({title, subtitle, where}) => ({title: `${title}${where === 'closer' ? ' · closer' : ''}`, subtitle})},
      })],
    }),
    defineField({
      name: 'checked', title: 'Facts checked', type: 'object', group: 'table', options: {columns: 2},
      fields: [
        defineField({name: 'date', type: 'date', validation: (r) => r.required()}),
        defineField({name: 'sources', type: 'string', description: 'e.g. broccoli.com and operator reports, as noted'}),
      ],
    }),

    // ---------- 5. Quotes & FAQ ----------
    defineField({
      name: 'operatorQuotes', type: 'array', group: 'proof',
      description: 'Leave empty to use the default quotes from Compare settings.',
      of: [defineArrayMember({type: 'reference', to: [{type: 'testimonial'}]})],
      validation: (r) => r.max(4).unique(),
    }),
    defineField({
      name: 'faqs', title: 'FAQ', type: 'array', group: 'proof',
      of: [defineArrayMember({
        type: 'object', name: 'faqItem',
        fields: [
          defineField({name: 'question', type: 'string', validation: (r) => r.required()}),
          defineField({name: 'answer', type: 'text', rows: 3, validation: noTbc}),
        ],
        preview: {select: {title: 'question', subtitle: 'answer'}},
      })],
    }),
  ],
  preview: {select: {title: 'name', subtitle: 'status', media: 'logo'}},
})
