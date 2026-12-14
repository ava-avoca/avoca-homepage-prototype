/**
 * Industry × product page: one document per trade and product, e.g. "AI CSR for Plumbing" (industry-plumbing-inbound).
 *
 * Editors write the trade's copy; code owns the layout, the product's sections, the customer stories (only that
 * trade's, picked in code from the case studies) and the Industry-Specific Use Cases demos (industryDemo documents).
 * Every field overrides the same field on the base product page; leave one empty to keep the product's own copy.
 * "Animation text" swaps exact strings in the product's hero animation and demo module (they are HVAC by default),
 * so the page's animation speaks the trade: "Comfort Air" -> "Clearwater Plumbing", "Furnace repair" -> "Water heater".
 *
 * The dataset is public: nothing here may hold internal notes. Every field is page copy.
 * fetch-ip.py turns these documents into data/ip/<industry>.json for build-pages.py; ip-src/seed-sanity.py loads the
 * first drafts from data/ip/seed.
 */
import {defineArrayMember, defineField, defineType} from 'sanity'
import {ComponentIcon} from '@sanity/icons/Component'

export const PRODUCTS = [
  {title: 'AI CSR', value: 'inbound'},
  {title: 'Outbound', value: 'outbound'},
  {title: 'Speed to Lead', value: 'speed-to-lead'},
  {title: 'Web Chat', value: 'web-chat'},
  {title: 'Simple Scheduler', value: 'simple-scheduler'},
  {title: 'Human in the Loop', value: 'human-in-the-loop'},
  {title: 'Coach', value: 'coach'},
  {title: 'Direct Mail', value: 'direct-mail'},
  {title: 'Google LSA', value: 'google-lsa'},
]
export const INDUSTRIES = [
  {title: 'HVAC', value: 'hvac'}, {title: 'Plumbing', value: 'plumbing'}, {title: 'Electrical', value: 'electrical'},
  {title: 'Garage Door', value: 'garage-door'}, {title: 'Home Services', value: 'home-services'}, {title: 'Auto', value: 'auto'},
  {title: 'Energy & Fuel', value: 'energy'}, {title: 'Pest Control', value: 'pest-control'}, {title: 'Roofing', value: 'roofing'},
  {title: 'Restoration', value: 'restoration'}, {title: 'Junk Removal', value: 'junk-removal'}, {title: 'Movers', value: 'movers'},
]

const short = (max: number) => (rule: any) => rule.max(max).warning(`Keep it short: under ${max} characters`)
const noDash = (rule: any) => rule.custom((v?: string) => (v && v.includes('—') ? 'No em dashes in site copy' : true)).warning()
const titleText = (name: string, title: string) =>
  defineArrayMember({
    type: 'object', name, title,
    fields: [
      defineField({name: 'title', type: 'string', validation: (r) => [r.required(), short(48)]}),
      defineField({name: 'text', type: 'string', validation: (r) => [short(110), noDash]}),
    ],
    preview: {select: {title: 'title', subtitle: 'text'}},
  })

export default defineType({
  name: 'industryProductPage',
  title: 'Industry × product page',
  type: 'document',
  icon: ComponentIcon,
  groups: [{name: 'page', title: 'Page', default: true}, {name: 'sections', title: 'Sections'}, {name: 'animation', title: 'Animation'}],
  fields: [
    defineField({name: 'industry', type: 'string', group: 'page', options: {list: INDUSTRIES}, validation: (r) => r.required()}),
    defineField({name: 'product', type: 'string', group: 'page', options: {list: PRODUCTS}, validation: (r) => r.required()}),
    defineField({name: 'business', title: 'Demo business', type: 'string', group: 'animation',
      description: 'The fictional company in this trade\'s animations (same on all of its pages), e.g. Copperline Plumbing.'}),
    defineField({name: 'live', title: 'Show on the site', type: 'boolean', group: 'page', initialValue: true}),
    defineField({name: 'meta', title: 'Search description', type: 'string', group: 'page', validation: (r) => [r.required(), short(160), noDash]}),
    defineField({name: 'heroTitle', title: 'Hero title (two lines)', type: 'array', group: 'page', of: [{type: 'string'}],
      validation: (r) => r.length(2).error('Two lines: the second sits in the lighter colour')}),
    defineField({name: 'heroSub', title: 'Hero sentence', type: 'string', group: 'page', validation: (r) => [short(110), noDash]}),
    defineField({name: 'filmLabel', title: 'Animation description (screen readers)', type: 'string', group: 'animation'}),
    defineField({name: 'why', title: 'Why it works (three cards)', type: 'array', group: 'sections', of: [titleText('card', 'Card')],
      validation: (r) => r.length(3)}),
    defineField({
      name: 'features', title: 'Features section', type: 'object', group: 'sections',
      description: 'Same shape as the product page: comparison rows for AI CSR and Web Chat, a feature list for the rest.',
      fields: [
        defineField({name: 'title', type: 'string', validation: (r) => short(60)}),
        defineField({name: 'sub', type: 'text', rows: 2}),
        defineField({name: 'ask', title: 'Comparison: customer column heading', type: 'string'}),
        defineField({name: 'them', title: 'Comparison: other AI column heading', type: 'string'}),
        defineField({
          name: 'rows', title: 'Comparison rows', type: 'array',
          of: [defineArrayMember({type: 'object', name: 'row', fields: [
            defineField({name: 'ask', title: 'Customer says', type: 'string'}),
            defineField({name: 'them', title: 'Average AI answers', type: 'string'}),
            defineField({name: 'us', title: 'Avoca answers', type: 'string'}),
          ], preview: {select: {title: 'ask', subtitle: 'us'}}})],
        }),
        defineField({name: 'endLabel', title: 'Comparison: last row label', type: 'string'}),
        defineField({name: 'endThem', title: 'Comparison: how it ends (other AI)', type: 'string'}),
        defineField({name: 'endUs', title: 'Comparison: how it ends (Avoca)', type: 'string'}),
        defineField({
          name: 'items', title: 'Feature list', type: 'array',
          of: [defineArrayMember({type: 'object', name: 'item', fields: [
            defineField({name: 'title', type: 'string'}),
            defineField({name: 'text', type: 'string'}),
            defineField({name: 'steps', title: 'Step labels (same count as the product page)', type: 'array', of: [{type: 'string'}]}),
          ], preview: {select: {title: 'title', subtitle: 'text'}}})],
        }),
      ],
    }),
    defineField({name: 'faq', title: 'FAQ', type: 'array', group: 'sections',
      of: [defineArrayMember({type: 'object', name: 'qa', fields: [
        defineField({name: 'question', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'answer', type: 'text', rows: 3, validation: (r) => [r.required(), noDash]}),
      ], preview: {select: {title: 'question', subtitle: 'answer'}}})]}),
    defineField({name: 'close', title: 'Closing headline', type: 'string', group: 'sections', validation: (r) => short(48)}),
    defineField({name: 'extra', title: 'Product extras (JSON)', type: 'text', rows: 4, group: 'sections',
      description: 'Advanced: overrides for the product\'s own band (Google ad mock, routing diagram, mail tracker), as JSON.'}),
    defineField({
      name: 'animText', title: 'Animation text', type: 'array', group: 'animation',
      description: 'Exact text in the product animation and demo module, and what this trade says instead.',
      of: [defineArrayMember({type: 'object', name: 'swap', fields: [
        defineField({name: 'from', title: 'Original text', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'to', title: 'This trade', type: 'string', validation: (r) => r.required()}),
      ], preview: {select: {title: 'to', subtitle: 'from'}}})],
    }),
  ],
  preview: {
    select: {industry: 'industry', product: 'product', title: 'heroTitle'},
    prepare: ({industry, product, title}) => ({
      title: `${PRODUCTS.find((p) => p.value === product)?.title ?? product} for ${INDUSTRIES.find((i) => i.value === industry)?.title ?? industry}`,
      subtitle: (title || []).join(' '),
    }),
  },
  orderings: [{title: 'Industry, product', name: 'ip', by: [{field: 'industry', direction: 'asc'}, {field: 'product', direction: 'asc'}]}],
})
