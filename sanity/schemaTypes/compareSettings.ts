/**
 * Compare settings: a singleton (document id "compareSettings") for everything every competitor page says the same way.
 * Write {competitor} where the name goes; {year}, {date}, {sources}, {lift} and {bookable} are filled in where noted.
 * Change a line here and every competitor page picks it up on the next fetch.
 */
import {defineArrayMember, defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons/Cog'
import {TABLE_TOPICS} from './competitorPage'

export const compareSettings = defineType({
  name: 'compareSettings',
  title: 'Compare settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {name: 'headings', title: 'Headings', default: true},
    {name: 'avoca', title: 'Avoca’s side'},
    {name: 'calculator', title: 'Calculator'},
  ],
  fields: [
    // ---------- headings, written once ----------
    defineField({name: 'ctaLabel', title: 'Button', type: 'string', group: 'headings', initialValue: 'Book a Demo'}),
    defineField({name: 'statLine', type: 'string', group: 'headings', description: '{competitor}, {year}',
      initialValue: 'home service businesses have chosen Avoca over {competitor} since {year}.'}),
    defineField({name: 'logosTitle', type: 'string', group: 'headings', initialValue: 'Just some of the industry leaders that chose Avoca over {competitor}'}),
    defineField({name: 'whyTitle', type: 'string', group: 'headings', initialValue: 'Why businesses choose Avoca over {competitor}'}),
    defineField({name: 'questionsTitle', type: 'string', group: 'headings', initialValue: 'Questions to ask any AI partner'}),
    defineField({name: 'calculatorLink', type: 'string', group: 'headings', initialValue: 'Find out what that’s worth to you'}),
    defineField({name: 'tableTitle', type: 'string', group: 'headings', initialValue: 'How do Avoca and {competitor} compare side by side?'}),
    defineField({name: 'tableAsOf', type: 'string', group: 'headings', description: '{date}, {competitor}, {sources}',
      initialValue: 'As of {date}. {competitor} column is from {sources}.'}),
    defineField({name: 'quotesTitle', type: 'string', group: 'headings', initialValue: 'What operators say about Avoca'}),
    defineField({name: 'defaultQuotes', type: 'array', group: 'headings', description: 'Used when a page picks none',
      of: [defineArrayMember({type: 'reference', to: [{type: 'testimonial'}]})]}),

    // ---------- what Avoca says about itself on every page ----------
    defineField({
      name: 'avocaAnswers', title: 'Avoca’s side of the table', type: 'array', group: 'avoca',
      of: [defineArrayMember({
        type: 'object', name: 'avocaAnswer',
        fields: [
          defineField({name: 'topic', type: 'string', options: {list: TABLE_TOPICS}, validation: (r) => r.required()}),
          defineField({name: 'answer', type: 'text', rows: 2, validation: (r) => r.required()}),
        ],
        preview: {select: {title: 'topic', subtitle: 'answer'}},
      })],
      validation: (r) => r.unique(),
    }),
    defineField({
      name: 'supportTeam', type: 'array', group: 'avoca', description: 'Shown in a "support team" question',
      of: [defineArrayMember({
        type: 'object', name: 'teamRole', options: {columns: 2},
        fields: [defineField({name: 'role', type: 'string'}), defineField({name: 'when', type: 'string'})],
        preview: {select: {title: 'role', subtitle: 'when'}},
      })],
    }),

    // ---------- calculator ----------
    defineField({name: 'calcTitle', type: 'string', group: 'calculator', initialValue: 'How much more could you book with Avoca?'}),
    defineField({name: 'calcIntro', type: 'string', group: 'calculator', description: '{competitor}, {lift}',
      initialValue: 'Businesses that switched from {competitor} typically booked {lift} more jobs out of every 100 bookable calls.'}),
    defineField({name: 'calls', title: 'Starting call volume', type: 'number', group: 'calculator', initialValue: 1200}),
    defineField({name: 'ticket', title: 'Starting ticket ($)', type: 'number', group: 'calculator', initialValue: 2000}),
    defineField({name: 'bookable', title: 'Bookable calls (%)', type: 'number', group: 'calculator', initialValue: 40}),
    defineField({name: 'callsLabel', type: 'string', group: 'calculator', initialValue: 'Monthly call volume'}),
    defineField({name: 'ticketLabel', type: 'string', group: 'calculator', initialValue: 'Average ticket price'}),
    defineField({name: 'resultLabel', type: 'string', group: 'calculator', initialValue: 'Extra revenue a year with Avoca'}),
    defineField({name: 'finePrint', type: 'text', rows: 2, group: 'calculator', description: '{bookable}, {lift}, {competitor}',
      initialValue: 'Illustrative estimate, not a guarantee. Assumes {bookable}% of calls are bookable and the typical {lift}-point gain businesses saw after switching from {competitor}.'}),
  ],
  preview: {prepare: () => ({title: 'Compare settings'})},
})
