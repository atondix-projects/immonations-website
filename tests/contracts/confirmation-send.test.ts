import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { handleChatLead } from '@/app/api/chat-lead/handler'
import { handleContact } from '@/app/api/contact/handler'
import {
  CONFIRMATION_PER_RECIPIENT,
  CONFIRMATION_WINDOW_MS,
  MAIL_ASSET_PATHS,
  mailAssetOrigin,
  reserveConfirmation,
  resetConfirmationThrottle,
  sendConfirmation,
} from '@/lib/leads/confirmation-mail/send'
import { HANDBOOK_FILENAME, HANDBOOK_PATH } from '@/lib/leads/confirmation-mail/handbook'
import type { LeadMail } from '@/lib/leads/lead-mail'
import { createConfirmationMailer, type LeadMailer } from '@/lib/leads/mailer'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

vi.mock('@/lib/forms/spam-guard', () => ({ verifySpamToken: vi.fn().mockResolvedValue(true) }))

const SMTP = {
  NODE_ENV: 'test',
  LEAD_SMTP_HOST: 'smtp.resend.com',
  LEAD_SMTP_PORT: '465',
  LEAD_SMTP_USER: 'resend',
  LEAD_SMTP_PASSWORD: 'key',
} as const

function mailer(send = vi.fn().mockResolvedValue(undefined)): LeadMailer & { send: typeof send } {
  return { send }
}

function provider(fail = false): OnOfficeProvider {
  return {
    listEstates: vi.fn().mockResolvedValue([]),
    submitLead: fail
      ? vi.fn().mockRejectedValue(new Error('onOffice down'))
      : vi.fn().mockResolvedValue({ provider: 'onoffice', recordId: '4711' }),
  }
}

function request(path: string, body: unknown) {
  return new Request(`https://immonationgmbh.de${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'https://immonationgmbh.de',
      host: 'immonationgmbh.de',
    },
    body: JSON.stringify(body),
  })
}

const contact = {
  locale: 'de',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  email: 'Anna@Example.de',
  phone: '0911 1234567',
  topic: 'sell',
  message: 'Bitte rufen Sie mich zu meinem Hausverkauf zurück.',
  privacy: true,
  website: '',
}

const sent = (target: { send: ReturnType<typeof vi.fn> }) =>
  target.send.mock.calls.map(([mail]) => mail as LeadMail)

beforeEach(() => resetConfirmationThrottle())

describe('confirmation sender', () => {
  it('stays off until a sender on the verified domain is configured', () => {
    expect(createConfirmationMailer(SMTP)).toBeNull()
    expect(
      createConfirmationMailer({ ...SMTP, LEAD_CONFIRMATION_FROM: 'kein-absender' }),
    ).toBeNull()
    expect(
      createConfirmationMailer({ ...SMTP, LEAD_CONFIRMATION_FROM: 'Immonation <x@y' }),
    ).toBeNull()
    expect(
      createConfirmationMailer({ ...SMTP, LEAD_CONFIRMATION_FROM: 'anfrage@immonations.de' }),
    ).not.toBeNull()
    expect(
      createConfirmationMailer({
        ...SMTP,
        LEAD_CONFIRMATION_FROM: 'Immonation <anfrage@immonations.de>',
      }),
    ).not.toBeNull()
  })

  it('needs the shared SMTP login as well', () => {
    expect(
      createConfirmationMailer({
        NODE_ENV: 'test',
        LEAD_CONFIRMATION_FROM: 'anfrage@immonations.de',
      }),
    ).toBeNull()
  })
})

describe('sendConfirmation', () => {
  const base = { kind: 'contact', locale: 'de', requestNumber: 'WEB-7K2QMX9D' } as const

  it('reports why nothing was sent', async () => {
    expect(await sendConfirmation(null, { ...base, to: 'a@example.de' })).toBe('disabled')
    expect(await sendConfirmation(mailer(), { ...base, to: undefined })).toBe('no-address')
    expect(await sendConfirmation(mailer(), { ...base, to: 'kein@' })).toBe('no-address')
  })

  it('sends html and text, replies to the team and never forwards the preheader field', async () => {
    const target = mailer()
    expect(
      await sendConfirmation(target, { ...base, to: 'a@example.de', name: 'Anna Bauer' }),
    ).toBe('accepted')
    const [mail] = sent(target)
    expect(mail?.to).toBe('a@example.de')
    expect(mail?.replyTo).toBe('info@immonations.de')
    expect(mail?.subject).toBe(de.ConfirmationMail.kinds.contact.subject)
    expect(mail?.html).toContain('WEB-7K2QMX9D')
    expect(mail?.html).toContain(MAIL_ASSET_PATHS.logo)
    expect(mail?.text).toContain('Guten Tag Anna Bauer,')
    expect(Object.keys(mail ?? {})).not.toContain('preheader')
  })

  it('swallows a delivery failure', async () => {
    const failing = mailer(vi.fn().mockRejectedValue(new Error('smtp down')))
    expect(await sendConfirmation(failing, { ...base, to: 'a@example.de' })).toBe('failed')
  })

  it(`sends at most ${CONFIRMATION_PER_RECIPIENT} mails per address and day`, async () => {
    const target = mailer()
    for (let index = 0; index < CONFIRMATION_PER_RECIPIENT; index += 1) {
      expect(await sendConfirmation(target, { ...base, to: 'opfer@example.de' })).toBe('accepted')
    }
    expect(await sendConfirmation(target, { ...base, to: 'OPFER@example.de ' })).toBe('throttled')
    expect(await sendConfirmation(target, { ...base, to: 'andere@example.de' })).toBe('accepted')
    expect(target.send).toHaveBeenCalledTimes(CONFIRMATION_PER_RECIPIENT + 1)
  })

  it('frees the quota after the window', () => {
    const start = 1_700_000_000_000
    for (let index = 0; index < CONFIRMATION_PER_RECIPIENT; index += 1) {
      expect(reserveConfirmation('a@example.de', start)).toBe(true)
    }
    expect(reserveConfirmation('a@example.de', start + 1000)).toBe(false)
    expect(reserveConfirmation('a@example.de', start + CONFIRMATION_WINDOW_MS)).toBe(true)
  })
})

describe('handbook confirmation', () => {
  const handbook = { kind: 'handbook', locale: 'de', requestNumber: 'WEB-7K2QMX9D' } as const

  it('attaches the seller handbook PDF and says so', async () => {
    const target = mailer()
    expect(await sendConfirmation(target, { ...handbook, to: 'a@example.de' })).toBe('accepted')
    const [mail] = sent(target)
    expect(mail?.attachments).toHaveLength(1)
    const [pdf] = mail?.attachments ?? []
    expect(pdf?.filename).toBe(HANDBOOK_FILENAME)
    expect(pdf?.contentType).toBe('application/pdf')
    expect(
      Buffer.from(pdf?.content ?? [])
        .subarray(0, 5)
        .toString(),
    ).toBe('%PDF-')
    expect(mail?.text).toContain('im Anhang')
    expect(en.ConfirmationMail.kinds.handbook.text).toContain('attached')
  })

  it('keeps every other confirmation free of attachments', async () => {
    const target = mailer()
    await sendConfirmation(target, { ...handbook, kind: 'contact', to: 'b@example.de' })
    expect(sent(target)[0]?.attachments).toBeUndefined()
  })

  it('ships the file outside public/ and traces it into the standalone build', () => {
    expect(existsSync(join(process.cwd(), HANDBOOK_PATH))).toBe(true)
    expect(HANDBOOK_PATH.startsWith('public')).toBe(false)
    const config = readFileSync(join(process.cwd(), 'next.config.ts'), 'utf8')
    expect(config).toMatch(/'\/api\/handbook': \['\.\/content\/handbook\/\*\*\/\*'\]/)
  })
})

describe('mail images', () => {
  it('load from the running site over https, else from the canonical domain', () => {
    expect(
      mailAssetOrigin({
        NODE_ENV: 'test',
        NEXT_PUBLIC_SITE_URL: 'https://immonationgmbh.sites.atondix.de',
      }),
    ).toBe('https://immonationgmbh.sites.atondix.de')
    expect(
      mailAssetOrigin({ NODE_ENV: 'test', NEXT_PUBLIC_SITE_URL: 'http://localhost:3000' }),
    ).toBe('https://www.immonationgmbh.de')
    expect(mailAssetOrigin({ NODE_ENV: 'test' })).toBe('https://www.immonationgmbh.de')
  })

  it('are raster files that exist in public/', () => {
    for (const path of Object.values(MAIL_ASSET_PATHS)) {
      expect(path).toMatch(/\.png$/)
      expect(existsSync(join(process.cwd(), 'public', path))).toBe(true)
    }
  })
})

describe('form routes', () => {
  it('confirm a contact request to the visitor after onOffice accepted it', async () => {
    const visitor = mailer()
    const response = await handleContact(
      request('/api/contact', contact),
      provider(),
      mailer(),
      visitor,
    )
    expect(response.status).toBe(201)
    const [mail] = sent(visitor)
    expect(mail?.to).toBe('anna@example.de')
    expect(mail?.subject).toBe(de.ConfirmationMail.kinds.contact.subject)
    expect(mail?.text).not.toContain('Hausverkauf')
  })

  it('use the new-build copy for the new-build topic and the visitor language', async () => {
    const visitor = mailer()
    await handleContact(
      request('/api/contact', { ...contact, locale: 'en', topic: 'new-build' }),
      provider(),
      mailer(),
      visitor,
    )
    expect(sent(visitor)[0]?.subject).toBe(en.ConfirmationMail.kinds['new-build'].subject)
  })

  it('send nothing when onOffice rejected the lead', async () => {
    const visitor = mailer()
    const response = await handleContact(
      request('/api/contact', contact),
      provider(true),
      mailer(),
      visitor,
    )
    expect(response.status).toBe(502)
    expect(visitor.send).not.toHaveBeenCalled()
  })

  it('still answer 201 when the confirmation fails', async () => {
    const failing = mailer(vi.fn().mockRejectedValue(new Error('smtp down')))
    const response = await handleContact(
      request('/api/contact', contact),
      provider(),
      mailer(),
      failing,
    )
    expect(response.status).toBe(201)
  })

  it('skip a callback request that left no email address', async () => {
    const visitor = mailer()
    const response = await handleChatLead(
      request('/api/chat-lead', {
        locale: 'de',
        salutation: 'mr',
        firstName: 'Max',
        lastName: 'Muster',
        phone: '0911 1234567',
        privacy: true,
        website: '',
      }),
      provider(),
      mailer(),
      visitor,
    )
    expect(response.status).toBe(201)
    expect(visitor.send).not.toHaveBeenCalled()
  })
})
