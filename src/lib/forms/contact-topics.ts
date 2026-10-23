/**
 * Topics of the contact form. The client submits the stable key; the server
 * resolves it to the German label staff see in onOffice, independent of the
 * visitor's locale. Topics that leave the regular sales pipeline carry a
 * `marker` so they stand out (and can be filtered) in the onOffice note.
 */
export const CONTACT_TOPICS = {
  sell: { onOffice: 'Immobilie verkaufen' },
  value: { onOffice: 'Immobilie bewerten' },
  buy: { onOffice: 'Immobilie kaufen' },
  'new-build': { onOffice: 'Neubau-Immobilie', marker: 'NEUBAU' },
  career: { onOffice: 'Bewerbung / Karriere', marker: 'BEWERBUNG' },
  other: { onOffice: 'Sonstiges' },
} as const satisfies Record<string, { onOffice: string; marker?: string }>

export type ContactTopic = keyof typeof CONTACT_TOPICS

export const CONTACT_TOPIC_KEYS = Object.keys(CONTACT_TOPICS) as ContactTopic[]

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === 'string' && Object.hasOwn(CONTACT_TOPICS, value)
}

/** The note lines written to onOffice for a topic. */
export function contactTopicNotes(topic: ContactTopic): Record<string, string> {
  const entry: { onOffice: string; marker?: string } = CONTACT_TOPICS[topic]
  return entry.marker
    ? { Kennzeichnung: entry.marker, Thema: entry.onOffice }
    : { Thema: entry.onOffice }
}
