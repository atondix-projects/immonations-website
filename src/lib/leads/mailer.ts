import type { LeadMail } from './lead-mail'

/**
 * Versandkanal der Lead-Mails.
 *
 * Die Nachrichten baut `lead-mail.ts`; hier hängt später der technische Versand
 * (SMTP oder ein Mail-Dienst) an. Bis dahin liefert `createLeadMailer` `null`, und
 * die Formulare schreiben wie bisher nur nach onOffice. Ein Versandfehler darf eine
 * Anfrage nie scheitern lassen — siehe `deliverLead` in `deliver.ts`.
 *
 * Anbinden: eine Implementierung von `LeadMailer` zurückgeben, sobald ihre
 * Zugangsdaten in der Umgebung stehen (Muster: `createOnOfficeProvider`).
 */
export interface LeadMailer {
  send(mail: LeadMail): Promise<void>
}

export function createLeadMailer(env: NodeJS.ProcessEnv = process.env): LeadMailer | null {
  // Noch kein Transport angebunden; `env` bleibt die Stelle für dessen Zugangsdaten.
  void env
  return null
}
