import { isSpamName, isSpamText } from '@/lib/forms/content-filter'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { buildLeadMail, sectionFromNotes } from '@/lib/leads/lead-mail'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

/**
 * Rückrufwunsch aus dem KI-Assistenten (Entscheidung 20.11.2026, „ohne Verlauf“).
 *
 * Ein schlichtes Formular außerhalb des Modells: Name, Telefon oder E-Mail, optional ein
 * kurzer Satz der Person selbst. Der Chatverlauf wird bewusst **nicht** angenommen — weder
 * an onOffice noch in der Mail, und das Modell sieht die Kontaktdaten nie.
 */
export const CHAT_LEAD_MARKER = 'KI-ASSISTENT'
const MESSAGE_MAX = 1000

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

/** Mindestens sechs Ziffern; erlaubt Leerzeichen, +, /, -, Klammern. */
function validPhone(value: string) {
  return /^[+\d][\d\s()/-]{4,38}$/.test(value) && value.replace(/\D/g, '').length >= 6
}

export async function handleChatLead(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'chat-lead')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const locale = input.locale === 'en' ? 'en' : 'de'
  const name = text(input.name, 120)
  const email = text(input.email, 254).toLowerCase()
  const phone = text(input.phone, 40)
  const message = text(input.message, MESSAGE_MAX)
  if (
    name.length < 2 ||
    (!email && !phone) ||
    (email && !validEmail(email)) ||
    (phone && !validPhone(phone)) ||
    input.privacy !== true ||
    isSpamName(name) ||
    (message && isSpamText(message))
  ) {
    return leadResponse('invalid')
  }

  const source = parseLeadSource(input.source)
  const notes: Record<string, string> = {
    Kennzeichnung: CHAT_LEAD_MARKER,
    Thema: 'Rückrufwunsch aus dem KI-Assistenten',
    ...(message ? { Nachricht: message } : {}),
  }
  return deliverLead(
    { provider, mailer },
    {
      kind: 'contact',
      locale,
      address: {
        Name: name,
        ...(email ? { Email: email } : {}),
        ...(phone ? { Telefon1: phone } : {}),
      },
      notes,
      consent: { contact: true },
      source,
    },
    () =>
      buildLeadMail({
        kind: 'contact',
        label: 'KI-Assistent – Rückrufwunsch',
        locale,
        contact: { name, email, phone },
        sections: [sectionFromNotes('Anfrage', notes)],
        source,
      }),
  )
}

export async function POST(request: Request) {
  return handleChatLead(request, createOnOfficeProvider(), createLeadMailer())
}
