import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from 'pdf-lib'
import type { LeadMailSection } from '@/lib/leads/lead-mail'
import { SITE } from '@/lib/seo/site'
import { HIGHLIGHTS_TITLE, formatEuro, type ValuationReport } from './report'

/**
 * Bewertungsanfrage als PDF im Immonation-Branding — Anhang der Lead-Mail.
 *
 * Nur serverseitig (liest das Logo aus `public/`). Die Standardschrift Helvetica
 * kennt nur WinAnsi; Zeichen außerhalb davon (ş, ł, ı …) werden vor dem Zeichnen
 * auf ihre Grundform gebracht, statt das PDF scheitern zu lassen.
 */

const BRAND = rgb(0.067, 0.498, 0.659) // #117fa8 (PDF-Markenblau; die Website-Variable brand-600 ist seit 2026-11-20 dunkler)
const BRAND_DARK = rgb(0.051, 0.404, 0.541) // #0d678a
const BRAND_TINT = rgb(0.937, 0.969, 0.984)
const INK = rgb(0.086, 0.137, 0.165)
const MUTED = rgb(0.353, 0.416, 0.447)
const RULE = rgb(0.84, 0.86, 0.88)
const UP = rgb(0.184, 0.541, 0.341)

const A4 = { width: 595.28, height: 841.89 } as const
const MARGIN = 56
const CONTENT = A4.width - MARGIN * 2
const LABEL_WIDTH = 150
const FOOTER_SPACE = 64
const LOGO_HEIGHT = 26

/** Häufige Zeichen ohne WinAnsi-Glyphe, die NFD nicht auflöst. */
const FALLBACKS: Readonly<Record<string, string>> = {
  ł: 'l',
  Ł: 'L',
  ı: 'i',
  đ: 'd',
  Đ: 'D',
  ħ: 'h',
  ' ': ' ',
  ' ': ' ',
  ' ': ' ',
  '−': '-',
  '‑': '-',
}

const COMBINING = /[̀-ͯ]/g

/** Macht Text für eine Standardschrift zeichenbar — Zeile für Zeile, ohne Steuerzeichen. */
export function winAnsiSafe(text: string, font: PDFFont): string {
  const supported = new Set(font.getCharacterSet())
  return [...text.replace(/[\r\n\t]+/g, ' ')]
    .map((char) => {
      const code = char.codePointAt(0) ?? 0
      if (supported.has(code)) return char
      const base = char.normalize('NFD').replace(COMBINING, '')
      if (base && [...base].every((part) => supported.has(part.codePointAt(0) ?? 0))) return base
      return FALLBACKS[char] ?? '?'
    })
    .join('')
}

type Fonts = { regular: PDFFont; bold: PDFFont }

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = text.split(' ').filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(candidate, size) <= width || !line) {
      line = candidate
    } else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

/** Schreibt fortlaufend von oben nach unten und beginnt bei Bedarf eine neue Seite. */
class Writer {
  page: PDFPage
  y: number

  constructor(
    private readonly doc: PDFDocument,
    private readonly fonts: Fonts,
  ) {
    this.page = doc.addPage([A4.width, A4.height])
    this.y = A4.height - MARGIN
  }

  ensure(height: number) {
    if (this.y - height >= FOOTER_SPACE) return
    this.page = this.doc.addPage([A4.width, A4.height])
    this.y = A4.height - MARGIN
  }

  text(
    value: string,
    options: { x?: number; size?: number; bold?: boolean; color?: ReturnType<typeof rgb> } = {},
  ) {
    const font = options.bold ? this.fonts.bold : this.fonts.regular
    this.page.drawText(winAnsiSafe(value, font), {
      x: options.x ?? MARGIN,
      y: this.y,
      size: options.size ?? 10,
      font,
      color: options.color ?? INK,
    })
  }

  paragraph(
    value: string,
    options: { size?: number; color?: ReturnType<typeof rgb>; x?: number; width?: number } = {},
  ) {
    const size = options.size ?? 10
    const font = this.fonts.regular
    const lines = wrap(winAnsiSafe(value, font), font, size, options.width ?? CONTENT)
    for (const line of lines) {
      this.ensure(size * 1.45)
      this.text(line, { size, color: options.color, x: options.x })
      this.y -= size * 1.45
    }
  }

  heading(title: string) {
    this.ensure(40)
    this.y -= 10
    this.text(title.toUpperCase(), { size: 8.5, bold: true, color: BRAND_DARK })
    this.y -= 7
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: MARGIN + CONTENT, y: this.y },
      thickness: 0.6,
      color: RULE,
    })
    this.y -= 15
  }

  rows(section: LeadMailSection) {
    if (section.rows.length === 0) return
    this.heading(section.title)
    const size = 10
    const valueWidth = CONTENT - LABEL_WIDTH
    for (const [label, value] of section.rows) {
      const lines = wrap(
        winAnsiSafe(value, this.fonts.regular),
        this.fonts.regular,
        size,
        valueWidth,
      )
      this.ensure(lines.length * size * 1.45 + 2)
      this.text(label, { size: 9, color: MUTED })
      for (const line of lines) {
        this.text(line, { x: MARGIN + LABEL_WIDTH, size })
        this.y -= size * 1.45
      }
      this.y -= 3
    }
  }
}

async function loadLogo(doc: PDFDocument): Promise<PDFImage | null> {
  try {
    const bytes = await readFile(path.join(process.cwd(), 'public', 'immonation-logo.png'))
    return await doc.embedPng(bytes)
  } catch {
    return null
  }
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Europe/Berlin',
  }).format(date)
}

function drawHeader(writer: Writer, fonts: Fonts, logo: PDFImage | null, report: ValuationReport) {
  const top = A4.height - MARGIN
  if (logo) {
    const scale = LOGO_HEIGHT / logo.height
    writer.page.drawImage(logo, {
      x: MARGIN,
      y: top - LOGO_HEIGHT,
      width: logo.width * scale,
      height: LOGO_HEIGHT,
    })
  } else {
    writer.y = top - 20
    writer.text('IMMONATION', { size: 18, bold: true, color: BRAND })
  }
  const meta = winAnsiSafe(`Eingegangen am ${formatDate(report.receivedAt)}`, fonts.regular)
  writer.page.drawText(meta, {
    x: MARGIN + CONTENT - fonts.regular.widthOfTextAtSize(meta, 8.5),
    y: top - 16,
    size: 8.5,
    font: fonts.regular,
    color: MUTED,
  })

  writer.y = top - LOGO_HEIGHT - 26
  writer.page.drawRectangle({ x: MARGIN, y: writer.y + 12, width: 36, height: 2.5, color: BRAND })
  writer.y -= 8
  writer.text('Bewertungsanfrage', { size: 22, bold: true })
  writer.y -= 20
  writer.text(report.name || 'Ohne Namen', { size: 13, bold: true, color: BRAND_DARK })
  writer.y -= 16
  writer.text(report.headline, { size: 10.5, color: MUTED })
  writer.y -= 18
}

function drawEstimate(writer: Writer, fonts: Fonts, report: ValuationReport) {
  const estimate = report.estimate
  writer.heading('Ersteinschätzung aus dem Preisatlas (intern)')
  if (estimate.kind === 'unavailable') {
    writer.paragraph(estimate.reason, { color: MUTED })
    return
  }

  const boxHeight = 74
  writer.ensure(boxHeight + 50)
  const top = writer.y + 8
  writer.page.drawRectangle({
    x: MARGIN,
    y: top - boxHeight,
    width: CONTENT,
    height: boxHeight,
    color: BRAND_TINT,
    borderColor: RULE,
    borderWidth: 0.6,
  })
  writer.page.drawRectangle({
    x: MARGIN,
    y: top - boxHeight,
    width: 3,
    height: boxHeight,
    color: BRAND,
  })

  const columns = [
    ['Von', formatEuro(estimate.low)],
    ['Mittelwert', formatEuro(estimate.mid)],
    ['Bis', formatEuro(estimate.high)],
  ] as const
  const columnWidth = (CONTENT - 24) / columns.length
  columns.forEach(([label, value], index) => {
    const x = MARGIN + 18 + index * columnWidth
    writer.page.drawText(winAnsiSafe(label.toUpperCase(), fonts.bold), {
      x,
      y: top - 22,
      size: 7.5,
      font: fonts.bold,
      color: MUTED,
    })
    writer.page.drawText(winAnsiSafe(value, fonts.bold), {
      x,
      y: top - 44,
      size: index === 1 ? 17 : 14,
      font: fonts.bold,
      color: index === 1 ? BRAND_DARK : INK,
    })
  })
  const perSqm = `${formatEuro(estimate.perSqmLow)} – ${formatEuro(estimate.perSqmHigh)} je m² bei ${estimate.area.toLocaleString('de-DE')} m²`
  writer.page.drawText(winAnsiSafe(perSqm, fonts.regular), {
    x: MARGIN + 18,
    y: top - 63,
    size: 8.5,
    font: fonts.regular,
    color: MUTED,
  })
  writer.y = top - boxHeight - 16
  writer.paragraph(estimate.basis, { size: 9, color: MUTED })
  if (!estimate.reliable) {
    writer.paragraph('Dünne Datenlage im Stadtteil: Die Spanne ist nur eine grobe Orientierung.', {
      size: 9,
      color: MUTED,
    })
  }
  writer.paragraph(
    'Nur fürs Team. Der Kunde hat online keinen Preis gesehen, sondern die Aussagen unten. Den Marktwert ermitteln wir im Termin.',
    { size: 9, color: MUTED },
  )
}

function drawHighlights(writer: Writer, report: ValuationReport) {
  const items = report.highlights
  // Der Block bleibt zusammen: Überschrift und alle Aussagen.
  writer.ensure(40 + Math.max(items.length, 1) * 18)
  writer.heading(HIGHLIGHTS_TITLE)
  if (items.length === 0) {
    writer.paragraph('Keine Aussage angezeigt.', { color: MUTED })
    return
  }
  for (const item of items) {
    writer.ensure(16)
    writer.text(item.note ? '>' : '+', { bold: true, color: item.note ? MUTED : UP })
    writer.paragraph(item.text, { x: MARGIN + 14, width: CONTENT - 14 })
    writer.y -= 2
  }
}

function drawFooters(doc: PDFDocument, fonts: Fonts) {
  const pages = doc.getPages()
  const line = winAnsiSafe(
    `${SITE.legalName} · ${SITE.address.streetAddress} · ${SITE.address.postalCode} ${SITE.address.addressLocality} · ${SITE.contact.phoneDisplay} · ${SITE.contact.email}`,
    fonts.regular,
  )
  pages.forEach((page, index) => {
    page.drawLine({
      start: { x: MARGIN, y: 44 },
      end: { x: MARGIN + CONTENT, y: 44 },
      thickness: 0.6,
      color: RULE,
    })
    page.drawText(line, { x: MARGIN, y: 30, size: 7.5, font: fonts.regular, color: MUTED })
    const counter = `Seite ${index + 1} von ${pages.length}`
    page.drawText(counter, {
      x: MARGIN + CONTENT - fonts.regular.widthOfTextAtSize(counter, 7.5),
      y: 30,
      size: 7.5,
      font: fonts.regular,
      color: MUTED,
    })
  })
}

export async function renderValuationPdf(
  report: ValuationReport,
  sourceRows: LeadMailSection,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(`Bewertungsanfrage ${report.name}`.trim())
  doc.setAuthor(SITE.legalName)
  doc.setCreator(SITE.url)
  doc.setLanguage('de-DE')
  doc.setCreationDate(report.receivedAt)

  const fonts: Fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
  }
  const writer = new Writer(doc, fonts)
  drawHeader(writer, fonts, await loadLogo(doc), report)
  writer.rows(report.contact)
  writer.rows(report.property)
  writer.rows(report.occasion)
  drawEstimate(writer, fonts, report)
  drawHighlights(writer, report)
  writer.rows(report.consent)
  writer.rows(sourceRows)
  drawFooters(doc, fonts)

  return doc.save()
}

/** Dateiname ohne Umlaute und Sonderzeichen — Mailprogramme sind da empfindlich. */
export function valuationPdfFilename(report: ValuationReport): string {
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(
    report.receivedAt,
  )
  const slug = [...report.name]
    .map((char) => FALLBACKS[char] ?? char)
    .join('')
    .normalize('NFD')
    .replace(COMBINING, '')
    .replace(/ß/g, 'ss')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  return `Bewertungsanfrage-${slug || 'Website'}-${day}.pdf`
}
