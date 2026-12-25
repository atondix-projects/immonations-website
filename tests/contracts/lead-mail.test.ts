import { PDFDocument, StandardFonts } from 'pdf-lib'
import { createTransport } from 'nodemailer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handleContact } from '@/app/api/contact/handler'
import { handleValuation } from '@/app/api/valuation/handler'
import { deliverLead } from '@/lib/leads/deliver'
import {
  buildLeadNotice,
  leadAuditMailRecipient,
  leadMailRecipient,
  type LeadMail,
} from '@/lib/leads/lead-mail'
import { leadSourceLines, parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { formatOnOfficeLeadNote } from '@/lib/onoffice/lead-note'
import type { OnOfficeLeadInput, OnOfficeProvider } from '@/lib/onoffice/types'
import { estimateValue } from '@/lib/valuation/estimate'
import { resolveLocation } from '@/lib/valuation/location'
import { propertyHighlights } from '@/lib/valuation/highlights'
import { buildValuationReport, reportMailSections } from '@/lib/valuation/report'
import { renderValuationPdf, valuationPdfFilename, winAnsiSafe } from '@/lib/valuation/report-pdf'
import type { Answers } from '@/lib/valuation/types'

vi.mock('@/lib/forms/spam-guard', () => ({ verifySpamToken: vi.fn().mockResolvedValue(true) }))
vi.mock('nodemailer', () => ({ createTransport: vi.fn() }))

function request(path: string, body: unknown) {
  return new Request(`https://immonationgmbh.de${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'https://immonationgmbh.de',
      host: 'immonationgmbh.de',
      'x-forwarded-for': crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  })
}

function provider(): OnOfficeProvider {
  return {
    listEstates: vi.fn().mockResolvedValue([]),
    submitLead: vi.fn().mockResolvedValue({ provider: 'onoffice', recordId: '4711' }),
  }
}

function recordingMailer() {
  const sent: LeadMail[] = []
  const mailer: LeadMailer = {
    send: vi.fn(async (mail: LeadMail) => {
      sent.push(mail)
    }),
  }
  return { mailer, sent }
}

const ANSWERS: Answers = {
  atlasCity: 'nuernberg',
  district: 'St. Johannis',
  livingArea: '80',
  rooms: '3',
  constructionYear: '2014',
  condition: 'renovated',
  occasion: 'inheritance',
  timing: 'within-3-months',
  salutation: 'mr',
  firstName: 'Şükrü',
  lastName: 'Yılmaz',
  email: 'sukru@example.de',
  phone: '0911 1234567',
  propertyAddress: 'Johannisstraße 12a',
  consent: 'yes',
}

const SOURCE = {
  page: '/de/immobilienbewertung',
  referrer: 'https://www.google.com/search?q=privat',
  utmSource: 'google',
  utmMedium: 'cpc',
  utmCampaign: 'bewertung herbst',
}

describe('lead source', () => {
  it('keeps the page, cuts the referrer to origin and path, and drops unsafe values', () => {
    expect(parseLeadSource(SOURCE)).toEqual({
      page: '/de/immobilienbewertung',
      referrer: 'https://www.google.com/search',
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: 'bewertung herbst',
    })
    expect(
      parseLeadSource({ page: 'javascript:alert(1)', referrer: 'ftp://x', utmSource: '<b>' }),
    ).toBeUndefined()
    expect(parseLeadSource({ page: '/de', referrer: 'ftp://x', utmSource: '<b>' })).toEqual({
      page: '/de',
      referrer: 'direkt',
    })
    expect(leadSourceLines(undefined)).toEqual([['Seite', 'unbekannt']])
  })
})

describe('lead mail', () => {
  it('validates the two recipient settings independently', () => {
    expect(leadMailRecipient({ NODE_ENV: 'test' })).toBe('info@immonations.de')
    expect(leadMailRecipient({ NODE_ENV: 'test', LEAD_MAIL_TO: 'team@example.test' })).toBe(
      'team@example.test',
    )
    expect(leadAuditMailRecipient({ NODE_ENV: 'test' })).toBeUndefined()
    for (const LEAD_AUDIT_MAIL_TO of [
      'team@example.test, second@example.test',
      'Team <team@example.test>',
      'bad@example',
    ]) {
      expect(leadAuditMailRecipient({ NODE_ENV: 'test', LEAD_AUDIT_MAIL_TO })).toBeUndefined()
    }
  })
})

describe('lead SMTP transport', () => {
  const testEnv = { NODE_ENV: 'test' } as const
  const smtp = {
    ...testEnv,
    LEAD_SMTP_HOST: 'smtp.example.test',
    LEAD_SMTP_PORT: '587',
    LEAD_SMTP_USER: 'notify@example.test',
    LEAD_SMTP_PASSWORD: 'test-password',
  }
  const transport = vi.mocked(createTransport, { partial: true })

  beforeEach(() => {
    transport.mockReset()
  })

  it('keeps SMTP disabled when configuration is absent or incomplete', () => {
    for (const env of [
      testEnv,
      { ...smtp, LEAD_SMTP_HOST: '' },
      { ...smtp, LEAD_SMTP_PORT: '' },
      { ...smtp, LEAD_SMTP_PORT: '65536' },
      { ...smtp, LEAD_SMTP_USER: '' },
      { ...smtp, LEAD_SMTP_USER: 'notify' },
      { ...smtp, LEAD_SMTP_PASSWORD: '' },
    ]) {
      expect(createLeadMailer(env)).toBeNull()
    }
    expect(transport).not.toHaveBeenCalled()
  })

  it.each([
    ['465', true],
    ['587', false],
  ] as const)('sends the minimal notice via TLS on port %s', async (port, secure) => {
    const sendMail = vi.fn().mockResolvedValue({})
    transport.mockReturnValue({ sendMail })
    const from = secure ? 'web@example.test' : smtp.LEAD_SMTP_USER
    const mailer = createLeadMailer({
      ...smtp,
      LEAD_SMTP_PORT: port,
      ...(secure ? { LEAD_SMTP_FROM: from } : {}),
    })

    expect(transport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: smtp.LEAD_SMTP_HOST,
        port: Number(port),
        secure,
        requireTLS: !secure,
        auth: { user: smtp.LEAD_SMTP_USER, pass: smtp.LEAD_SMTP_PASSWORD },
      }),
    )
    const mail = buildLeadNotice({
      recordId: '4711',
      requestNumber: 'WEB-7K4M9P2Q',
      to: 'audit@example.test',
    })
    await mailer?.send(mail)
    expect(sendMail).toHaveBeenCalledExactlyOnceWith({ ...mail, from })
  })
})

describe('lead delivery', () => {
  const referencePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

  beforeEach(() => {
    vi.stubEnv('LEAD_AUDIT_MAIL_TO', 'audit@example.test')
    vi.stubEnv('LEAD_MAIL_TO', 'team@example.test')
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  function events(reference: string) {
    return [
      ['received', 'open'],
      ['immonation', 'accepted'],
      ['atondix', 'accepted'],
    ].map(([channel, status]) =>
      JSON.stringify({ event: 'website_lead', reference, channel, status }),
    )
  }

  it('sends the inquiry to Immonations and only billing reference data to Atondix', async () => {
    const target = provider()
    const { mailer, sent } = recordingMailer()
    const response = await handleContact(
      request('/api/contact', {
        locale: 'de',
        salutation: 'ms',
        firstName: 'Anna',
        lastName: 'Bauer',
        email: 'anna@example.de',
        phone: '0911 1234567',
        topic: 'sell',
        message: 'Bitte rufen Sie mich zurück.',
        privacy: true,
        website: '',
        source: SOURCE,
      }),
      target,
      mailer,
    )
    expect(response.status).toBe(201)
    await expect(response.json()).resolves.toEqual({ ok: true, receiptId: '4711' })

    const lead = vi.mocked(target.submitLead).mock.calls[0]?.[0]
    const reference = lead?.reference ?? ''
    const requestNumber = lead?.requestNumber ?? ''
    expect(reference).toMatch(referencePattern)
    expect(requestNumber).toMatch(/^WEB-[0-9A-HJKMNP-TV-Z]{8}$/)
    expect(lead).toMatchObject({
      address: {
        Anrede: 'Frau',
        Vorname: 'Anna',
        Name: 'Bauer',
        Email: 'anna@example.de',
        Telefon1: '0911 1234567',
      },
      notes: { Nachricht: 'Bitte rufen Sie mich zurück.' },
      source: { utmSource: 'google' },
    })
    expect(sent[0]).toMatchObject({ to: 'team@example.test', subject: 'Neue Anfrage in onOffice' })
    expect(sent[0]?.text).toEqual(expect.stringContaining('Formular: Kontaktanfrage'))
    expect(sent[0]?.text).not.toMatch(/Referenz:|Anfragenummer:|Datensatznummer:/)
    for (const line of [
      'Anrede: Frau',
      'Vorname: Anna',
      'Nachname: Bauer',
      'E-Mail: anna@example.de',
      'Telefon: 0911 1234567',
      'Nachricht: Bitte rufen Sie mich zurück.',
      'Kontaktaufnahme: Ja',
      'Seite: /de/immobilienbewertung',
      'utm_source: google',
    ]) {
      expect(sent[0]?.text).toContain(line)
    }
    expect(sent.slice(1)).toEqual([
      {
        to: 'audit@example.test',
        subject: 'Neue Website-Anfrage',
        text: `onOffice-Datensatznummer: 4711\nWebsite-Anfragenummer: ${requestNumber}\nAbrechnungsstatus: offen\n`,
      },
    ])
    // Die Route meldet auch die Eingangsbestätigung; im Test ist kein Absender gesetzt.
    expect(vi.mocked(console.info).mock.calls.flat()).toEqual([
      ...events(reference),
      JSON.stringify({ event: 'website_lead', reference, channel: 'visitor', status: 'disabled' }),
    ])
  })

  it('sends only the audit notice when both channels name the same mailbox', async () => {
    vi.stubEnv('LEAD_MAIL_TO', 'AUDIT@example.test')
    const target = provider()
    const { mailer, sent } = recordingMailer()
    expect(
      (
        await deliverLead(
          { provider: target, mailer },
          {
            kind: 'download',
            locale: 'de',
            address: { Email: 'customer@example.test' },
            notes: {},
            consent: { privacy: true },
          },
        )
      ).status,
    ).toBe(201)
    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({ to: 'audit@example.test', subject: 'Neue Website-Anfrage' })
    expect(sent[0]?.text).not.toContain('customer@example.test')
    const reference = vi.mocked(target.submitLead).mock.calls[0]?.[0].reference
    expect(console.info).toHaveBeenCalledWith(
      JSON.stringify({ event: 'website_lead', reference, channel: 'immonation', status: 'shared' }),
    )
  })

  it('records missing SMTP and continues to accept inquiries in onOffice', async () => {
    const target = provider()
    const lead: OnOfficeLeadInput = {
      kind: 'download',
      locale: 'de',
      address: { Email: 'customer@example.test' },
      notes: {},
      consent: { privacy: true },
    }
    expect((await deliverLead({ provider: target, mailer: null }, lead)).status).toBe(201)
    const reference = vi.mocked(target.submitLead).mock.calls[0]?.[0].reference
    expect(vi.mocked(console.info).mock.calls.flat()).toEqual(
      events(reference ?? '').map((entry) => entry.replace('accepted', 'disabled')),
    )
  })

  it('still sends to atondix when the team mail fails, and logs only delivery status', async () => {
    const target = provider()
    const failing: LeadMailer = {
      send: vi.fn().mockRejectedValueOnce(new Error('SMTP rejected customer@example.test')),
    }
    const lead: OnOfficeLeadInput = {
      kind: 'download',
      locale: 'de',
      address: { Email: 'customer@example.test' },
      notes: {},
      consent: { privacy: true },
    }
    expect((await deliverLead({ provider: target, mailer: failing }, lead)).status).toBe(201)
    expect(failing.send).toHaveBeenCalledTimes(2)
    const reference = vi.mocked(target.submitLead).mock.calls[0]?.[0].reference ?? ''
    expect(vi.mocked(console.info).mock.calls.flat()).toEqual(
      expect.arrayContaining(
        events(reference).map((entry) =>
          entry.includes('immonation') ? entry.replace('accepted', 'failed') : entry,
        ),
      ),
    )
    expect(console.error).not.toHaveBeenCalled()
  })

  it('does not send notices or record received events when onOffice rejects the inquiry', async () => {
    const target = provider()
    vi.mocked(target.submitLead).mockRejectedValueOnce(new Error('rejected customer@example.test'))
    const { mailer, sent } = recordingMailer()
    const lead: OnOfficeLeadInput = {
      kind: 'download',
      locale: 'de',
      address: { Email: 'customer@example.test' },
      notes: {},
      consent: { privacy: true },
    }
    expect((await deliverLead({ provider: target, mailer }, lead)).status).toBe(502)
    expect(sent).toHaveLength(0)
    expect(console.info).not.toHaveBeenCalled()
    expect(vi.mocked(console.error).mock.calls).toEqual([
      ['Lead failed: onOffice rejected or was unreachable', { kind: 'download' }],
    ])
  })

  it('adds the PDF to the CRM submission and sends the report details only to Immonations', async () => {
    const target = provider()
    const { mailer, sent } = recordingMailer()
    const response = await handleValuation(
      request('/api/valuation', {
        locale: 'de',
        propertyType: 'apartment',
        answers: ANSWERS,
        source: SOURCE,
        website: '',
      }),
      target,
      mailer,
    )
    expect(response.status).toBe(201)
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        notes: expect.objectContaining({
          objektadresse: 'Johannisstraße 12a',
          online_spanne: expect.stringMatching(/EUR/),
        }),
      }),
    )
    const submitted = vi.mocked(target.submitLead).mock.calls[0]?.[0]
    if (!submitted) throw new Error('Expected valuation submission')
    const attachment = submitted.attachment
    expect(attachment?.filename).toMatch(/^Bewertungsanfrage-.*\.pdf$/)
    expect(
      Buffer.from(attachment?.content ?? [])
        .subarray(0, 5)
        .toString(),
    ).toBe('%PDF-')
    const note = formatOnOfficeLeadNote(submitted)
    expect(note).toContain('Website-Anfrage: Bewertungsanfrage')
    expect(note).toContain('Objektart: Wohnung')
    expect(note).toContain('Adresse: Johannisstraße 12a')
    expect(note).toContain('Anlass und Zeitpunkt')
    expect(note).toContain('Atlas-Spanne (intern)')
    expect(note).toContain('Bewertung und Kontakt: Ja')
    expect(note).toContain('Newsletter / Marketing: Nein')
    expect(note).toContain('Lead-Quelle utm_source: google')
    expect(note).not.toMatch(/\{"|objektart: wohnung|online_spanne|inheritance/)
    expect(sent).toHaveLength(2)
    expect(sent[0]?.text).toContain('Formular: Bewertungsanfrage')
    expect(sent[0]?.text).toContain('Johannisstraße 12a')
    expect(sent[0]?.text).toContain('Yılmaz')
    expect(sent[0]?.text).toContain('Atlas-Spanne (intern)')
    expect(sent[1]?.text).not.toMatch(/Johannisstraße|Yılmaz|sukru|utm_|EUR|pdf/)
  })
})

describe('valuation report', () => {
  const location = resolveLocation(ANSWERS)

  it('maps every answer to German labels for the team', () => {
    if (!location) throw new Error('fixture location')
    const report = buildValuationReport({
      propertyType: 'apartment',
      answers: ANSWERS,
      location,
      estimate: estimateValue('apartment', location, ANSWERS),
      highlights: propertyHighlights('apartment', location, ANSWERS),
      locale: 'en',
      receivedAt: new Date('2026-11-13T09:30:00Z'),
    })
    expect(report.headline).toBe('Wohnung · Nürnberg, St. Johannis')
    expect(report.property.rows).toContainEqual(['Zustand', 'Saniert'])
    expect(report.property.rows).toContainEqual(['Wohnfläche', '80 m²'])
    expect(report.occasion.rows).toContainEqual(['Anlass der Bewertung', 'Erbschaft'])
    expect(report.contact.rows).toContainEqual(['Sprache der Website', 'Englisch'])
    expect(report.estimate.kind).toBe('range')
    expect(report.highlights).toContainEqual({
      note: false,
      text: 'Baujahr ab 2010: geringer Modernisierungsbedarf.',
    })
    expect(reportMailSections(report).map((section) => section.title)).toContain(
      'Atlas-Spanne (intern)',
    )
    expect(valuationPdfFilename(report)).toBe('Bewertungsanfrage-Sukru-Yilmaz-2026-11-13.pdf')
  })

  it('explains a missing range instead of printing zero', async () => {
    const answers: Answers = {
      ...ANSWERS,
      atlasCity: 'other',
      postcode: '91074',
      city: 'Herzogenaurach',
    }
    const other = resolveLocation(answers)
    if (!other) throw new Error('fixture location')
    const report = buildValuationReport({
      propertyType: 'land',
      answers,
      location: other,
      estimate: estimateValue('land', other, answers),
      highlights: null,
      locale: 'de',
    })
    expect(report.estimate).toEqual({
      kind: 'unavailable',
      reason: expect.stringContaining('Preisatlas keine Werte'),
    })
    const pdf = await renderValuationPdf(report, { title: 'Herkunft', rows: [] })
    expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe('%PDF-')
  })

  it('draws names outside WinAnsi instead of failing', async () => {
    const doc = await PDFDocument.create()
    const font = await doc.embedFont(StandardFonts.Helvetica)
    // ó steht in WinAnsi und bleibt; ş, ı, ł, ź und das schmale Leerzeichen nicht.
    expect(winAnsiSafe('Şükrü Yılmaz, Łódź\n1 200 €', font)).toBe('Sükrü Yilmaz, Lódz 1 200 €')
  })
})
