import de from '../../../messages/de.json'
import type { LeadMail } from '@/lib/leads/lead-mail'
import { leadSourceLines, type LeadSource } from '@/lib/leads/lead-source'
import { GERMAN_LABELS, INITIATIVE_POSITION, type ApplicationPosition } from './application-options'
import type { Application } from './application-validation'

/** Deutscher Stellentitel für die Team-Mail, unabhängig von der Website-Sprache. */
export function germanPositionLabel(position: ApplicationPosition): string {
  if (position === INITIATIVE_POSITION) return 'Initiativbewerbung'
  return de.CareersPage.jobs[position].title
}

function germanDate(iso: string): string {
  const [year, month, day] = iso.split('-')
  return `${day}.${month}.${year}`
}

function rows(entries: readonly (readonly [string, string | null | undefined])[]): string[] {
  return entries
    .filter((entry): entry is readonly [string, string] => Boolean(entry[1]))
    .map(([label, value]) => `${label}: ${value}`)
}

/**
 * Interne Mail an das Team mit allen Angaben und den PDFs als Anhang. Antworten gehen direkt
 * an den Bewerber (`replyTo`). Ohne Bestätigungsmail an den Bewerber (Entscheidung 2026-11-22).
 */
export function buildApplicationMail(
  to: string,
  reference: string,
  application: Application,
  source?: LeadSource,
): LeadMail {
  const name = `${application.firstName} ${application.lastName}`
  const position = germanPositionLabel(application.position)
  const subject = `Neue Bewerbung: ${position} – ${name}`
  const labels = GERMAN_LABELS
  const qualifications = application.qualifications
    .map((key) =>
      key === 'other'
        ? `${labels.qualification.other}: ${application.otherQualification}`
        : labels.qualification[key],
    )
    .join(', ')
  const workload =
    application.workload === 'part-time' && application.partTimeHours
      ? `${labels.workload['part-time']} (${application.partTimeHours} Std./Woche)`
      : labels.workload[application.workload]
  const attachments = [application.cv, ...application.documents]

  const sections: readonly (readonly [string, readonly string[]])[] = [
    [
      'Kontakt',
      rows([
        ['Vorname', application.firstName],
        ['Nachname', application.lastName],
        ['E-Mail', application.email],
        ['Telefon', application.phone],
        ['Wohnort', `${application.postalCode} ${application.city}`],
      ]),
    ],
    [
      'Bewerbung',
      rows([
        ['Stelle', position],
        [
          'Eintritt',
          application.startDate ? `ab ${germanDate(application.startDate)}` : 'nach Absprache',
        ],
        ['Kündigungsfrist', labels.noticePeriod[application.noticePeriod]],
        ['Umfang', workload],
        ['Berufserfahrung Immobilien/Vertrieb', labels.experience[application.experience]],
        ['Qualifikationen', qualifications || 'keine Angabe'],
        [
          'Gehaltsvorstellung',
          application.salary
            ? `${application.salary.toLocaleString('de-DE')} € brutto/Jahr`
            : 'keine Angabe',
        ],
        [
          'Aufmerksam geworden über',
          application.referralSource
            ? labels.referralSource[application.referralSource]
            : 'keine Angabe',
        ],
      ]),
    ],
    ['Warum Immonation?', [application.motivation]],
    ['Anhänge', attachments.map((attachment) => attachment.filename)],
    [
      'Einwilligung',
      ['Speicherung zur Bearbeitung der Bewerbung: ja (Löschung spätestens nach 6 Monaten)'],
    ],
    [
      'Herkunft',
      rows([
        ['Sprache der Website', application.locale === 'en' ? 'Englisch' : 'Deutsch'],
        ...leadSourceLines(source),
      ]),
    ],
  ]

  const body = sections
    .filter(([, lines]) => lines.length > 0)
    .map(([title, lines]) => [title, ...lines].join('\n'))

  return {
    to,
    subject,
    replyTo: application.email,
    text: [subject, `Referenz: ${reference}`, ...body].join('\n\n') + '\n',
    attachments: attachments.map((attachment) => ({
      filename: attachment.filename,
      content: attachment.content,
      contentType: 'application/pdf',
    })),
  }
}
