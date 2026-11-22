import { isSpamName, isSpamText } from '@/lib/forms/content-filter'
import {
  ATTACHMENT_LIMITS,
  EXPERIENCE_LEVELS,
  MOTIVATION_MAX_LENGTH,
  NOTICE_PERIODS,
  PART_TIME_HOURS,
  QUALIFICATIONS,
  REFERRAL_SOURCES,
  SALARY_MAX,
  WORKLOADS,
  isApplicationPosition,
  type ApplicationPosition,
  type ExperienceLevel,
  type NoticePeriod,
  type Qualification,
  type ReferralSource,
  type Workload,
} from './application-options'

export type ApplicationAttachment = {
  readonly filename: string
  readonly content: Uint8Array
}

export type Application = {
  readonly locale: 'de' | 'en'
  readonly firstName: string
  readonly lastName: string
  readonly email: string
  readonly phone: string
  readonly postalCode: string
  readonly city: string
  readonly position: ApplicationPosition
  /** ISO-Datum oder `null` für „nach Absprache". */
  readonly startDate: string | null
  readonly noticePeriod: NoticePeriod
  readonly workload: Workload
  /** Nur bei Teilzeit gesetzt. */
  readonly partTimeHours: number | null
  readonly experience: ExperienceLevel
  readonly qualifications: readonly Qualification[]
  readonly otherQualification: string
  readonly salary: number | null
  readonly motivation: string
  readonly referralSource: ReferralSource | null
  readonly cv: ApplicationAttachment
  readonly documents: readonly ApplicationAttachment[]
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+()\d\s/.-]{5,40}$/
const POSTAL_CODE = /^[A-Za-z0-9 -]{4,10}$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d] // "%PDF-"
const DAY_MS = 24 * 60 * 60 * 1000
const MAX_START_AHEAD_MS = 3 * 366 * DAY_MS

/** Einzeiliger Text: Zeilenumbrüche und Steuerzeichen werden zu Leerzeichen (Mail-Betreff!). */
function line(value: FormDataEntryValue | null, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

function block(value: FormDataEntryValue | null): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ')
    .trim()
}

function oneOf<T extends string>(options: readonly T[], value: FormDataEntryValue | null) {
  return typeof value === 'string' && (options as readonly string[]).includes(value)
    ? (value as T)
    : null
}

function validStartDate(value: string, now: number): boolean {
  if (!ISO_DATE.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) return false
  return time >= now - 2 * DAY_MS && time <= now + MAX_START_AHEAD_MS
}

function parseSalary(value: FormDataEntryValue | null): number | null | 'invalid' {
  const raw = line(value, 20).replace(/[\s.€]/g, '')
  if (!raw) return null
  if (!/^\d+$/.test(raw)) return 'invalid'
  const amount = Number(raw)
  return amount >= 1 && amount <= SALARY_MAX ? amount : 'invalid'
}

/** Dateiname ohne Pfad, ohne Sonderzeichen, mit `.pdf` am Ende. */
export function safePdfFilename(name: string, fallback: string): string {
  const base = name.split(/[\\/]/).pop() ?? ''
  const cleaned = base
    .replace(/\.pdf$/i, '')
    .replace(/[^\p{L}\p{N} ._()-]+/gu, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
  return `${cleaned || fallback}.pdf`
}

function isPdf(bytes: Uint8Array): boolean {
  return PDF_MAGIC.every((byte, index) => bytes[index] === byte)
}

function isFile(value: FormDataEntryValue | null): value is File {
  return typeof value === 'object' && value !== null && 'arrayBuffer' in value
}

async function readPdf(file: File, fallback: string): Promise<ApplicationAttachment | null> {
  if (file.size === 0 || file.size > ATTACHMENT_LIMITS.maxFileBytes) return null
  const content = new Uint8Array(await file.arrayBuffer())
  if (!isPdf(content)) return null
  return { filename: safePdfFilename(file.name, fallback), content }
}

/** Browser senden bei leerem `multiple`-Feld eine namenlose 0-Byte-Datei mit. */
function chosenFiles(values: FormDataEntryValue[]): File[] {
  return values.filter(isFile).filter((file) => file.size > 0 || file.name !== '')
}

/**
 * Prüft eine Bewerbung vollständig auf dem Server. Gibt `null` zurück, sobald ein
 * Pflichtfeld fehlt, ein Wert nicht zur Auswahl gehört oder ein Anhang kein PDF ist.
 */
export async function parseApplication(
  fields: FormData,
  now = Date.now(),
): Promise<Application | null> {
  const firstName = line(fields.get('firstName'), 80)
  const lastName = line(fields.get('lastName'), 80)
  const email = line(fields.get('email'), 254).toLowerCase()
  const phone = line(fields.get('phone'), 40)
  const postalCode = line(fields.get('postalCode'), 10)
  const city = line(fields.get('city'), 80)
  const position = fields.get('position')
  const startMode = fields.get('startMode')
  const startDateRaw = line(fields.get('startDate'), 10)
  const noticePeriod = oneOf(NOTICE_PERIODS, fields.get('noticePeriod'))
  const workload = oneOf(WORKLOADS, fields.get('workload'))
  const hoursRaw = line(fields.get('partTimeHours'), 3)
  const experience = oneOf(EXPERIENCE_LEVELS, fields.get('experience'))
  const qualificationValues = fields.getAll('qualifications')
  const qualifications = QUALIFICATIONS.filter((option) => qualificationValues.includes(option))
  const otherQualification = qualifications.includes('other')
    ? line(fields.get('otherQualification'), 200)
    : ''
  const salary = parseSalary(fields.get('salary'))
  const motivation = block(fields.get('motivation'))
  const referralRaw = fields.get('referralSource')
  const referralSource = referralRaw ? oneOf(REFERRAL_SOURCES, referralRaw) : null

  const startDate = startMode === 'date' && validStartDate(startDateRaw, now) ? startDateRaw : null
  const hours = /^\d{1,2}$/.test(hoursRaw) ? Number(hoursRaw) : NaN
  const partTimeHours =
    workload === 'part-time' && hours >= PART_TIME_HOURS.min && hours <= PART_TIME_HOURS.max
      ? hours
      : null

  if (
    firstName.length < 2 ||
    lastName.length < 2 ||
    isSpamName(firstName) ||
    isSpamName(lastName) ||
    !EMAIL.test(email) ||
    !PHONE.test(phone) ||
    !POSTAL_CODE.test(postalCode) ||
    city.length < 2 ||
    !isApplicationPosition(position) ||
    (startMode !== 'date' && startMode !== 'by-arrangement') ||
    (startMode === 'date' && startDate === null) ||
    !noticePeriod ||
    !workload ||
    (workload === 'part-time' && partTimeHours === null) ||
    !experience ||
    qualifications.length !== new Set(qualificationValues).size ||
    (qualifications.includes('other') && otherQualification.length < 2) ||
    salary === 'invalid' ||
    motivation.length < 10 ||
    motivation.length > MOTIVATION_MAX_LENGTH ||
    isSpamText(motivation) ||
    (referralRaw && !referralSource) ||
    fields.get('consent') !== 'yes'
  ) {
    return null
  }

  const cvFile = fields.get('cv')
  const documentFiles = chosenFiles(fields.getAll('documents'))
  if (!isFile(cvFile) || documentFiles.length > ATTACHMENT_LIMITS.maxDocuments) return null
  const totalBytes = documentFiles.reduce((sum, file) => sum + file.size, cvFile.size)
  if (totalBytes > ATTACHMENT_LIMITS.maxTotalBytes) return null

  const cv = await readPdf(cvFile, 'Lebenslauf')
  const documents = await Promise.all(
    documentFiles.map((file, index) => readPdf(file, `Unterlage-${index + 1}`)),
  )
  if (!cv || documents.some((document) => document === null)) return null

  return {
    locale: fields.get('locale') === 'en' ? 'en' : 'de',
    firstName,
    lastName,
    email,
    phone,
    postalCode,
    city,
    position,
    startDate,
    noticePeriod,
    workload,
    partTimeHours,
    experience,
    qualifications,
    otherQualification,
    salary,
    motivation,
    referralSource,
    cv,
    documents: documents.filter((document) => document !== null),
  }
}
