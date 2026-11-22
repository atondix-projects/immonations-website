import {
  leadFieldRows,
  leadFormLabel,
  type LeadRow,
  type LeadSection,
} from '@/lib/leads/lead-presentation'
import { leadSourceLines } from '@/lib/leads/lead-source'
import type { OnOfficeLeadInput } from './types'

export function formatOnOfficeLeadNote(lead: OnOfficeLeadInput): string {
  const header = [
    `Website-Anfrage: ${leadFormLabel(lead)}`,
    ...(lead.requestNumber ? [`Website-Anfragenummer: ${lead.requestNumber}`] : []),
    `Sprache: ${lead.locale === 'en' ? 'Englisch' : 'Deutsch'}`,
  ].join('\n')

  const sections: readonly LeadSection[] = [
    {
      title: 'Anfrage',
      rows: lead.noteSections
        ? leadFieldRows({ Kennzeichnung: lead.notes.Kennzeichnung ?? '' })
        : leadFieldRows(lead.notes),
    },
    ...(lead.noteSections ?? [
      { title: 'Immobilie', rows: leadFieldRows(lead.estate ?? {}) },
      { title: 'Einwilligungen', rows: leadFieldRows(lead.consent) },
    ]),
    {
      title: 'Herkunft',
      rows: leadSourceLines(lead.source).map(([label, value]): LeadRow => [
        `Lead-Quelle ${label}`,
        value,
      ]),
    },
  ]

  const body = sections
    .filter((section) => section.rows.length > 0)
    .map(({ title, rows }) =>
      [
        title,
        ...rows.map(([label, value]) => `${label}: ${value.replace(/\r\n?|\n/g, '\n  ')}`),
      ].join('\n'),
    )

  return [header, ...body].join('\n\n')
}
