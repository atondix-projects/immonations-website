import { PDFDocument, StandardFonts } from 'pdf-lib'
import { createTransport } from 'nodemailer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handleContact } from '@/app/api/contact/route'
import { handleValuation } from '@/app/api/valuation/route'
import { deliverLead } from '@/lib/leads/deliver'
import { buildLeadMail, leadMailRecipient, type LeadMail } from '@/lib/leads/lead-mail'
import { leadSourceLines, parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import type { OnOfficeLeadInput, OnOfficeProvider } from '@/lib/onoffice/types'
import { estimateValue } from '@/lib/valuation/estimate'
import { resolveLocation } from '@/lib/valuation/location'
import { propertyHighlights } from '@/lib/valuation/highlights'
import { buildValuationReport, reportMailSections } from '@/lib/valuation/report'
import { renderValuationPdf, valuationPdfFilename, winAnsiSafe } from '@/lib/valuation/report-pdf'
import type { Answers } from '@/lib/valuation/types'

/**
 * Lead-Mail an info@immonations.de (Entscheidung 1.11.2026) und Bewertungs-PDF.
 * Der SMTP-Transport ist für diese Tests gemockt.
 */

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
  it('goes to the Impressum address unless LEAD_MAIL_TO overrides it', () => {
    const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv
    expect(leadMailRecipient(env({}))).toBe('info@immonations.de')
    expect(leadMailRecipient(env({ LEAD_MAIL_TO: 'team@example.de' }))).toBe('team@example.de')
    expect(leadMailRecipient(env({ LEAD_MAIL_TO: 'kaputt' }))).toBe('info@immonations.de')
  })

  it('escapes HTML, keeps headers on one line and replies to the customer', () => {
    const mail = buildLeadMail({
      kind: 'contact',
      locale: 'en',
      contact: { name: 'Eve\r\nBcc: x@example.com', email: 'eve@example.de' },
      sections: [{ title: 'Anfrage', rows: [['Nachricht', '<script>alert(1)</script>']] }],
      source: parseLeadSource(SOURCE),
      receivedAt: new Date('2026-11-13T09:30:00Z'),
    })
    expect(mail.to).toBe('info@immonations.de')
    expect(mail.replyTo).toBe('eve@example.de')
    expect(mail.subject).not.toMatch(/[\r\n]/)
    expect(mail.html).not.toContain('<script>')
    expect(mail.html).toContain('&lt;script&gt;')
    expect(mail.text).toContain('Sprache der Website: Englisch')
    expect(mail.text).toContain('utm_campaign: bewertung herbst')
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
  ] as const)('sends the internal message and PDF via TLS on port %s', async (port, secure) => {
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
    const attachment = {
      filename: 'bewertung.pdf',
      contentType: 'application/pdf',
      content: Uint8Array.from([0, 37, 80, 68, 70, 0]).subarray(1, 5),
    }
    const mail = buildLeadMail({
      kind: 'valuation',
      locale: 'de',
      to: 'team@example.test',
      contact: { email: 'owner@example.test' },
      sections: [],
      attachments: [attachment],
    })
    await mailer?.send(mail)
    expect(sendMail).toHaveBeenCalledOnce()
    expect(sendMail).toHaveBeenCalledWith({
      ...mail,
      from,
      attachments: [{ ...attachment, content: Buffer.from('%PDF') }],
      signal: expect.any(AbortSignal),
    })
  })
})

describe('lead delivery', () => {
  it('lets onOffice decide the status and treats the mail as best effort', async () => {
    const lead: OnOfficeLeadInput = {
      kind: 'download',
      locale: 'de',
      address: { Email: 'a@b.de' },
      notes: {},
      consent: { privacy: true },
    }
    const build = vi.fn(() =>
      buildLeadMail({ kind: 'download', locale: 'de', contact: {}, sections: [] }),
    )

    expect((await deliverLead({ provider: null, mailer: null }, lead, build)).status).toBe(503)
    expect(build).not.toHaveBeenCalled()

    const failing: LeadMailer = {
      send: vi.fn().mockRejectedValue(new Error('SMTP rejected a@b.de')),
    }
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect((await deliverLead({ provider: provider(), mailer: failing }, lead, build)).status).toBe(
      201,
    )
    expect(error.mock.calls).toEqual([
      ['Lead mail failed; the lead is stored in onOffice', { kind: 'download' }],
    ])
    error.mockRestore()

    const rejecting = provider()
    vi.mocked(rejecting.submitLead).mockRejectedValueOnce(new Error('down'))
    const { mailer, sent } = recordingMailer()
    expect((await deliverLead({ provider: rejecting, mailer }, lead, build)).status).toBe(502)
    expect(sent).toHaveLength(0)
  })

  it('sends the contact form to the team with its source', async () => {
    const target = provider()
    const { mailer, sent } = recordingMailer()
    const response = await handleContact(
      request('/api/contact', {
        locale: 'de',
        name: 'Anna Bauer',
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
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({ source: expect.objectContaining({ utmSource: 'google' }) }),
    )
    expect(sent[0]?.subject).toBe('Website: Kontaktanfrage – Anna Bauer')
    expect(sent[0]?.text).toContain('Seite: /de/immobilienbewertung')
  })

  it('attaches the branded valuation PDF to the valuation mail', async () => {
    const { mailer, sent } = recordingMailer()
    const response = await handleValuation(
      request('/api/valuation', {
        locale: 'de',
        propertyType: 'apartment',
        answers: ANSWERS,
        source: SOURCE,
        website: '',
      }),
      provider(),
      mailer,
    )
    expect(response.status).toBe(201)
    // Die Spanne bleibt beim Team: Die Antwort an den Browser enthält nur die Quittung.
    await expect(response.json()).resolves.toEqual({ ok: true, receiptId: '4711' })

    const mail = sent[0]
    expect(mail?.subject).toBe('Website: Bewertungsanfrage – Şükrü Yılmaz')
    // Intl setzt ein geschütztes Leerzeichen vor das Eurozeichen.
    expect(mail?.text).toMatch(/Spanne: [\d.]+\s€ – [\d.]+\s€/)
    expect(mail?.text).toContain('Adresse: Johannisstraße 12a')
    expect(mail?.text).toContain('IM FORMULAR GEZEIGTE AUSSAGEN')
    expect(mail?.text).toContain('Aussage 2: Neuwertiger Zustand')
    expect(mail?.text).not.toMatch(/Marktsignal|Stufe/)
    const attachment = mail?.attachments[0]
    expect(attachment?.contentType).toBe('application/pdf')
    expect(attachment?.filename).toMatch(/^Bewertungsanfrage-Sukru-Yilmaz-\d{4}-\d{2}-\d{2}\.pdf$/)
    const pdf = await PDFDocument.load(attachment?.content ?? new Uint8Array())
    expect(pdf.getPageCount()).toBeGreaterThanOrEqual(1)
    expect(pdf.getTitle()).toBe('Bewertungsanfrage Şükrü Yılmaz')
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
