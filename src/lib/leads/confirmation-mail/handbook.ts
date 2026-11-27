import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { LeadMailAttachment } from '../lead-mail'

/**
 * Das Verkaufshandbuch (Kundendatei, 24 Seiten, nur Deutsch). Es liegt bewusst außerhalb von
 * `public/`: Es gibt das Handbuch nur gegen Anfrage, als Anhang der Eingangsbestätigung.
 * `next.config.ts` (`outputFileTracingIncludes`) nimmt die Datei in den Standalone-Build auf.
 */
export const HANDBOOK_PATH = path.join('content', 'handbook', 'immonation-handbuch-verkauf.pdf')
export const HANDBOOK_FILENAME = 'Immonation-Handbuch-Verkauf.pdf'

let cached: Promise<Uint8Array> | undefined

/** Liest die Datei einmal pro Prozess. Ein Lesefehler wird nicht zwischengespeichert. */
export async function handbookAttachment(
  root: string = process.cwd(),
): Promise<LeadMailAttachment> {
  cached ??= readFile(path.join(root, HANDBOOK_PATH)).catch((error: unknown) => {
    cached = undefined
    throw error
  })
  return { filename: HANDBOOK_FILENAME, content: await cached, contentType: 'application/pdf' }
}
