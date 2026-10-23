/**
 * Stellenangebote für `/karriere` und `/karriere/[slug]` (Kundenvorlage
 * `Immonation_Karriere_Stellenangebote.docx`, Stand 2026-10-05). Der Fließtext jeder Stelle
 * steht in `messages/{de,en}.json` unter `CareersPage.jobs.<id>`; hier liegt nur, was kein
 * Satz ist — Slugs, Daten und Status.
 *
 * Status:
 * - `open`   — Unterseite indexiert, `JobPosting`-Schema aktiv (Google Jobs).
 * - `filled` — Seite bleibt erreichbar, zeigt „aktuell besetzt", trägt kein `JobPosting`
 *              und ist `noindex` (die Vorlage verlangt: offline nehmen oder als besetzt
 *              markieren).
 *
 * `validThrough`: Die Stellen sind dauerhaft ausgeschrieben (Entscheidung 2026-10-23), daher
 * ein weit entferntes Datum. Wird eine Stelle besetzt, auf `filled` stellen.
 */

import type { CatalogLocale } from '@/lib/routing/route-catalog'

export const JOB_IDS = [
  'real-estate-agent',
  'sales-assistant',
  'marketing-manager',
  'accountant',
  'apprenticeship',
  'content-creator',
  'draughtsperson',
] as const

export type JobId = (typeof JOB_IDS)[number]

export type JobStatus = 'open' | 'filled'

/** Ausbildung statt Festanstellung: eigene Abschnittsüberschrift, ohne den Punkt „unbefristet". */
export type JobKind = 'employment' | 'apprenticeship'

export type JobRecord = {
  id: JobId
  slugs: Record<CatalogLocale, string>
  kind: JobKind
  status: JobStatus
  /** ISO-Datum (YYYY-MM-DD). */
  datePosted: string
  /** ISO-Datum (YYYY-MM-DD), danach fällt die Stelle aus Google Jobs. */
  validThrough: string
  employmentType: 'FULL_TIME'
}

const DATE_POSTED = '2026-10-05'
const VALID_THROUGH = '2030-12-31'

function job(id: JobId, de: string, en: string, kind: JobKind = 'employment'): JobRecord {
  return {
    id,
    slugs: { de, en },
    kind,
    status: 'open',
    datePosted: DATE_POSTED,
    validThrough: VALID_THROUGH,
    employmentType: 'FULL_TIME',
  }
}

export const JOBS: readonly JobRecord[] = [
  job('real-estate-agent', 'immobilienmakler-nuernberg', 'real-estate-agent-nuremberg'),
  job('sales-assistant', 'vertriebsassistenz-zirndorf', 'sales-assistant-zirndorf'),
  job('marketing-manager', 'marketing-manager-immobilien', 'real-estate-marketing-manager'),
  job('accountant', 'buchhalter-zirndorf', 'accountant-zirndorf'),
  job(
    'apprenticeship',
    'ausbildung-immobilienkaufmann',
    'real-estate-apprenticeship',
    'apprenticeship',
  ),
  job('content-creator', 'content-creator-foto-video', 'content-creator-photo-video'),
  job('draughtsperson', 'bauzeichner-grundrisse', 'draughtsperson-floor-plans'),
]

export function getJobBySlug(locale: CatalogLocale, slug: string): JobRecord | undefined {
  return JOBS.find((record) => record.slugs[locale] === slug)
}

export function isJobOpen(record: JobRecord): boolean {
  return record.status === 'open'
}

/** Texte einer Stelle aus `CareersPage.jobs.<id>`. */
export type JobCopy = {
  /** Stellentitel für Schema, Kacheln und Betreffzeile — ohne weiche Trennstellen. */
  title: string
  /** H1; darf weiche Trennstellen (U+00AD) für lange Komposita tragen. */
  heading: string
  area: string
  metaTitle: string
  metaDescription: string
  teaser: string
  employment: string
  intro: string
  tasks: string[]
  profile: string[]
  offer: string[]
  closing: string
}

export type JobSectionLabels = { tasks: string; profile: string; offer: string }

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Vollständige Anzeige als HTML für `JobPosting.description` — dieselben Texte wie die Seite. */
export function buildJobDescriptionHtml(copy: JobCopy, labels: JobSectionLabels): string {
  const list = (heading: string, items: string[]) =>
    `<h2>${escapeHtml(heading)}</h2><ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`

  return [
    `<p>${escapeHtml(copy.intro)}</p>`,
    list(labels.tasks, copy.tasks),
    list(labels.profile, copy.profile),
    list(labels.offer, copy.offer),
    `<p>${escapeHtml(copy.closing)}</p>`,
  ].join('')
}
