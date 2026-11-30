import { describe, expect, it, vi } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { handleApplication } from '@/app/api/application/handler'
import {
  ATTACHMENT_LIMITS,
  applicationPositions,
  EXPERIENCE_LEVELS,
  NOTICE_PERIODS,
  QUALIFICATIONS,
  REFERRAL_SOURCES,
  WORKLOADS,
} from '@/lib/careers/application-options'
import { safePdfFilename } from '@/lib/careers/application-validation'
import { JOBS } from '@/lib/content/jobs'
import type { LeadMail } from '@/lib/leads/lead-mail'
import type { LeadMailer } from '@/lib/leads/mailer'
import { resetConfirmationThrottle } from '@/lib/leads/confirmation-mail/send'

vi.mock('@/lib/forms/spam-guard', () => ({ verifySpamToken: vi.fn().mockResolvedValue(true) }))

const PDF = new TextEncoder().encode('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF\n')

function pdf(name: string, bytes: Uint8Array<ArrayBuffer> = PDF) {
  return new File([bytes], name, { type: 'application/pdf' })
}

function validFields(overrides: Record<string, string | null> = {}) {
  const base: Record<string, string> = {
    locale: 'de',
    firstName: 'Anna',
    lastName: 'Bauer',
    email: 'Anna@Example.de',
    phone: '0911 1234567',
    postalCode: '90513',
    city: 'Zirndorf',
    position: 'sales-assistant',
    startMode: 'by-arrangement',
    noticePeriod: 'three-months',
    workload: 'full-time',
    experience: 'one-to-three-years',
    salary: '45000',
    motivation: 'Ich möchte im Vertrieb mit einem festen Team arbeiten.',
    referralSource: 'indeed',
    consent: 'yes',
    website: '',
    altcha: '{}',
  }
  const form = new FormData()
  for (const [key, value] of Object.entries({ ...base, ...overrides })) {
    if (value !== null) form.set(key, value)
  }
  form.append('qualifications', 'commercial-training')
  form.append('qualifications', 'driving-licence')
  form.set('cv', pdf('Lebenslauf Anna Bauer.pdf'))
  form.append('documents', pdf('Zeugnis.pdf'))
  return form
}

function request(body: FormData) {
  return new Request('https://immonationgmbh.de/api/application', {
    method: 'POST',
    headers: { origin: 'https://immonationgmbh.de', host: 'immonationgmbh.de' },
    body,
  })
}

function mailer(send = vi.fn().mockResolvedValue(undefined)): LeadMailer & { send: typeof send } {
  return { send }
}

describe('application route', () => {
  it('mails every answer and all PDFs to the team, then confirms', async () => {
    const target = mailer()
    const response = await handleApplication(request(validFields()), target)
    expect(response.status).toBe(201)
    const mail = target.send.mock.calls[0]?.[0] as LeadMail
    expect(mail.to).toBe('info@immonations.de')
    expect(mail.replyTo).toBe('anna@example.de')
    expect(mail.subject).toBe(
      `Neue Bewerbung: ${de.CareersPage.jobs['sales-assistant'].title} – Anna Bauer`,
    )
    for (const line of [
      'Wohnort: 90513 Zirndorf',
      'Eintritt: nach Absprache',
      'Kündigungsfrist: 3 Monate',
      'Umfang: Vollzeit',
      'Berufserfahrung Immobilien/Vertrieb: 1–3 Jahre',
      'Qualifikationen: Kaufmännische Ausbildung, Führerschein Klasse B',
      'Gehaltsvorstellung: 45.000 € brutto/Jahr',
      'Aufmerksam geworden über: Indeed',
      'Ich möchte im Vertrieb mit einem festen Team arbeiten.',
    ]) {
      expect(mail.text).toContain(line)
    }
    expect(mail.attachments?.map((file) => file.filename)).toEqual([
      'Lebenslauf Anna Bauer.pdf',
      'Zeugnis.pdf',
    ])
  })

  it('records a start date, part-time hours and a free-text qualification', async () => {
    const target = mailer()
    const fields = validFields({
      startMode: 'date',
      startDate: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
      workload: 'part-time',
      partTimeHours: '25',
      position: 'initiative',
    })
    fields.append('qualifications', 'other')
    fields.set('otherQualification', 'Fachwirt Immobilien')
    const response = await handleApplication(request(fields), target)
    expect(response.status).toBe(201)
    const mail = target.send.mock.calls[0]?.[0] as LeadMail
    expect(mail.subject).toContain('Initiativbewerbung')
    expect(mail.text).toMatch(/Eintritt: ab \d{2}\.\d{2}\.\d{4}/)
    expect(mail.text).toContain('Umfang: Teilzeit (25 Std./Woche)')
    expect(mail.text).toContain('Sonstige: Fachwirt Immobilien')
  })

  it.each([
    ['missing consent', { consent: null }],
    ['unknown position', { position: 'ceo' }],
    ['part-time without hours', { workload: 'part-time' }],
    ['date mode without date', { startMode: 'date' }],
    ['missing notice period', { noticePeriod: null }],
    ['missing city', { city: null }],
    ['motivation over 600 characters', { motivation: 'x'.repeat(601) }],
    ['salary with letters', { salary: 'viel' }],
    ['unknown referral source', { referralSource: 'tv' }],
  ])('rejects %s', async (_label, overrides) => {
    const target = mailer()
    const response = await handleApplication(request(validFields(overrides)), target)
    expect(response.status).toBe(400)
    expect(target.send).not.toHaveBeenCalled()
  })

  it('rejects a missing CV, a non-PDF and too many documents', async () => {
    const noCv = validFields()
    noCv.delete('cv')
    const fake = validFields()
    fake.set('cv', new File(['MZ binary'], 'cv.pdf', { type: 'application/pdf' }))
    const many = validFields()
    for (let index = 0; index < ATTACHMENT_LIMITS.maxDocuments; index += 1) {
      many.append('documents', pdf(`extra-${index}.pdf`))
    }
    for (const form of [noCv, fake, many]) {
      const target = mailer()
      expect((await handleApplication(request(form), target)).status).toBe(400)
      expect(target.send).not.toHaveBeenCalled()
    }
  })

  it('rejects a file over the per-file limit', async () => {
    const big = new Uint8Array(ATTACHMENT_LIMITS.maxFileBytes + 1)
    big.set(PDF)
    const form = validFields()
    form.set('cv', pdf('cv.pdf', big))
    expect((await handleApplication(request(form), mailer())).status).toBe(400)
  })

  it('blocks a filled honeypot and a foreign origin', async () => {
    expect((await handleApplication(request(validFields({ website: 'x' })), mailer())).status).toBe(
      403,
    )
    const foreign = new Request('https://immonationgmbh.de/api/application', {
      method: 'POST',
      headers: { origin: 'https://evil.example', host: 'immonationgmbh.de' },
      body: validFields(),
    })
    expect((await handleApplication(foreign, mailer())).status).toBe(403)
  })

  it('sends the Atondix billing notice after the team mail, without applicant data', async () => {
    vi.stubEnv('LEAD_AUDIT_MAIL_TO', 'audit@atondix.test')
    try {
      const target = mailer()
      expect((await handleApplication(request(validFields()), target)).status).toBe(201)
      const [team, notice] = target.send.mock.calls.map((call) => call[0] as LeadMail)
      expect(team?.to).toBe('info@immonations.de')
      expect(notice?.to).toBe('audit@atondix.test')
      expect(notice?.subject).toBe('Neue Website-Anfrage')
      expect(notice?.text).toContain('Abrechnungsstatus: offen')
      expect(notice?.text).toContain('onOffice-Datensatznummer: keine (Bewerbung')
      expect(notice?.text).not.toContain('undefined')
      // The same short request number appears in the team mail and the billing notice.
      const requestNumber = notice?.text.match(/Website-Anfragenummer: (WEB-[0-9A-Z]{8})/)?.[1]
      expect(requestNumber).toBeDefined()
      expect(team?.text).toContain(`Referenz: ${requestNumber}`)
      expect(notice?.text).not.toContain('Bauer')
      expect(notice?.attachments).toBeUndefined()
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('still confirms when only the billing notice fails', async () => {
    vi.stubEnv('LEAD_AUDIT_MAIL_TO', 'audit@atondix.test')
    try {
      const send = vi
        .fn()
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error('audit down'))
      expect((await handleApplication(request(validFields()), mailer(send))).status).toBe(201)
      expect(send).toHaveBeenCalledTimes(2)
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('confirms receipt to the applicant only after the team mail went out', async () => {
    resetConfirmationThrottle()
    const visitor = mailer()
    const response = await handleApplication(request(validFields()), mailer(), visitor)
    expect(response.status).toBe(201)
    const mail = visitor.send.mock.calls[0]?.[0] as LeadMail
    expect(mail.to).toBe('anna@example.de')
    expect(mail.replyTo).toBe('info@immonations.de')
    expect(mail.subject).toBe(de.ConfirmationMail.kinds.application.subject)
    expect(mail.text).toContain(de.CareersPage.jobs['sales-assistant'].title)
    expect(mail.attachments).toBeUndefined()

    const failing = mailer(vi.fn().mockRejectedValue(new Error('smtp down')))
    const skipped = mailer()
    expect((await handleApplication(request(validFields()), failing, skipped)).status).toBe(502)
    expect(skipped.send).not.toHaveBeenCalled()
  })

  it('never reports success unless the mail was accepted', async () => {
    expect((await handleApplication(request(validFields()), null)).status).toBe(503)
    const failing = mailer(vi.fn().mockRejectedValue(new Error('smtp down')))
    expect((await handleApplication(request(validFields()), failing)).status).toBe(502)
  })
})

describe('application form contract', () => {
  it('offers open jobs plus the speculative application', () => {
    expect(applicationPositions()).toEqual([
      ...JOBS.filter((job) => job.status === 'open').map((job) => job.id),
      'initiative',
    ])
  })

  it('has labels for every option in both locales', () => {
    for (const messages of [de, en]) {
      const form = messages.ApplicationForm
      for (const key of NOTICE_PERIODS) expect(form.noticePeriods[key]).toBeTruthy()
      for (const key of WORKLOADS) expect(form.workload.options[key]).toBeTruthy()
      for (const key of EXPERIENCE_LEVELS) expect(form.experience.options[key]).toBeTruthy()
      for (const key of QUALIFICATIONS) expect(form.qualifications.options[key]).toBeTruthy()
      for (const key of REFERRAL_SOURCES) expect(form.referral.options[key]).toBeTruthy()
      expect(form.consent).toContain('<link>')
    }
    expect(Object.keys(de.ApplicationForm).sort()).toEqual(Object.keys(en.ApplicationForm).sort())
  })

  it('sanitises attachment filenames', () => {
    expect(safePdfFilename('C:\\fakepath\\../Zeugnis<1>.PDF', 'x')).toBe('Zeugnis_1_.pdf')
    expect(safePdfFilename('.pdf', 'Lebenslauf')).toBe('Lebenslauf.pdf')
  })
})
