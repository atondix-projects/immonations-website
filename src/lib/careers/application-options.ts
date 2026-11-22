/**
 * Auswahlwerte des Bewerbungsformulars (Kundenvorgabe 2026-11-22). Die Schlüssel sind stabil
 * und sprachneutral; die sichtbaren Bezeichnungen stehen in `messages/{de,en}.json` unter
 * `ApplicationForm`. Die deutschen Bezeichnungen hier sind ausschließlich für die interne
 * Bewerbungs-Mail an das Team bestimmt, die unabhängig von der Website-Sprache Deutsch ist.
 */

import { JOBS, isJobOpen, type JobId } from '@/lib/content/jobs'

export const INITIATIVE_POSITION = 'initiative'

export type ApplicationPosition = JobId | typeof INITIATIVE_POSITION

/** Wählbar sind nur offene Stellen plus die Initiativbewerbung. */
export function applicationPositions(): readonly ApplicationPosition[] {
  return [...JOBS.filter(isJobOpen).map((job) => job.id), INITIATIVE_POSITION]
}

export function isApplicationPosition(value: unknown): value is ApplicationPosition {
  return typeof value === 'string' && applicationPositions().includes(value as ApplicationPosition)
}

export const NOTICE_PERIODS = ['none', 'one-month', 'three-months', 'longer'] as const
export const WORKLOADS = [
  'full-time',
  'part-time',
  'mini-job',
  'apprenticeship',
  'working-student',
] as const
export const EXPERIENCE_LEVELS = [
  'none',
  'under-one-year',
  'one-to-three-years',
  'three-to-five-years',
  'over-five-years',
] as const
export const QUALIFICATIONS = [
  'commercial-training',
  'real-estate-training',
  'broker-certificate',
  'degree',
  'driving-licence',
  'other',
] as const
export const REFERRAL_SOURCES = [
  'website',
  'google',
  'indeed',
  'employment-agency',
  'social-media',
  'referral',
  'other',
] as const

export type NoticePeriod = (typeof NOTICE_PERIODS)[number]
export type Workload = (typeof WORKLOADS)[number]
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number]
export type Qualification = (typeof QUALIFICATIONS)[number]
export type ReferralSource = (typeof REFERRAL_SOURCES)[number]

export const MOTIVATION_MAX_LENGTH = 600
export const PART_TIME_HOURS = { min: 1, max: 39 } as const
export const SALARY_MAX = 1_000_000

/** Anhänge: Lebenslauf Pflicht, dazu bis zu fünf weitere PDFs; zusammen höchstens 15 MB. */
export const ATTACHMENT_LIMITS = {
  maxFileBytes: 5 * 1024 * 1024,
  maxDocuments: 5,
  maxTotalBytes: 15 * 1024 * 1024,
} as const

/** Obergrenze für den gesamten Request: Anhänge plus Formularfelder und Multipart-Rahmen. */
export const APPLICATION_MAX_BODY_BYTES = ATTACHMENT_LIMITS.maxTotalBytes + 256 * 1024

export const GERMAN_LABELS = {
  noticePeriod: {
    none: 'keine',
    'one-month': '1 Monat',
    'three-months': '3 Monate',
    longer: 'länger',
  },
  workload: {
    'full-time': 'Vollzeit',
    'part-time': 'Teilzeit',
    'mini-job': 'Minijob',
    apprenticeship: 'Ausbildung',
    'working-student': 'Werkstudent',
  },
  experience: {
    none: 'keine',
    'under-one-year': 'unter 1 Jahr',
    'one-to-three-years': '1–3 Jahre',
    'three-to-five-years': '3–5 Jahre',
    'over-five-years': 'über 5 Jahre',
  },
  qualification: {
    'commercial-training': 'Kaufmännische Ausbildung',
    'real-estate-training': 'Immobilienkaufmann/-frau',
    'broker-certificate': 'Sachkunde nach § 34c GewO bzw. IHK-Zertifikat',
    degree: 'Studium',
    'driving-licence': 'Führerschein Klasse B',
    other: 'Sonstige',
  },
  referralSource: {
    website: 'Website',
    google: 'Google',
    indeed: 'Indeed',
    'employment-agency': 'Agentur für Arbeit',
    'social-media': 'Social Media',
    referral: 'Empfehlung',
    other: 'Sonstiges',
  },
} as const satisfies {
  noticePeriod: Record<NoticePeriod, string>
  workload: Record<Workload, string>
  experience: Record<ExperienceLevel, string>
  qualification: Record<Qualification, string>
  referralSource: Record<ReferralSource, string>
}
