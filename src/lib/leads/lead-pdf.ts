import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import type { LeadMailSection } from '@/lib/leads/lead-mail'
import { SITE } from '@/lib/seo/site'
export const BRAND = rgb(0.067, 0.498, 0.659) // #117fa8 (PDF-Markenblau; die Website-Variable brand-600 ist seit 2026-11-20 dunkler)
export const BRAND_DARK = rgb(0.051, 0.404, 0.541) // #0d678a
export const INK = rgb(0.086, 0.137, 0.165)
export const MUTED = rgb(0.353, 0.416, 0.447)
export const RULE = rgb(0.84, 0.86, 0.88)

const A4 = { width: 595.28, height: 841.89 } as const
export const MARGIN = 56
export const CONTENT = A4.width - MARGIN * 2
const LABEL_WIDTH = 150
const FOOTER_SPACE = 64
const LOGO_HEIGHT = 26

/** Häufige Zeichen ohne WinAnsi-Glyphe, die NFD nicht auflöst. */
export const FALLBACKS: Readonly<Record<string, string>> = {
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

export const COMBINING = /[̀-ͯ]/g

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

export type Fonts = { regular: PDFFont; bold: PDFFont }

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = text.split(' ').filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (let word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(candidate, size) <= width) {
      line = candidate
      continue
    }
    if (line) lines.push(line)
    while (font.widthOfTextAtSize(word, size) > width) {
      let end = 1
      while (font.widthOfTextAtSize(word.slice(0, end + 1), size) <= width) end += 1
      lines.push(word.slice(0, end))
      word = word.slice(end)
    }
    line = word
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

/** Schreibt fortlaufend von oben nach unten und beginnt bei Bedarf eine neue Seite. */
export class Writer {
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
    options: {
      size?: number
      bold?: boolean
      color?: ReturnType<typeof rgb>
      x?: number
      width?: number
    } = {},
  ) {
    const size = options.size ?? 10
    const font = options.bold ? this.fonts.bold : this.fonts.regular
    const lines = wrap(winAnsiSafe(value, font), font, size, options.width ?? CONTENT)
    for (const line of lines) {
      this.ensure(size * 1.45)
      this.text(line, { size, bold: options.bold, color: options.color, x: options.x })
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
      const lines = value
        .split(/\r\n?|\n/)
        .flatMap((paragraph) =>
          wrap(winAnsiSafe(paragraph, this.fonts.regular), this.fonts.regular, size, valueWidth),
        )
      this.ensure(size * 1.45)
      this.text(label, { size: 9, color: MUTED })
      for (const line of lines) {
        this.ensure(size * 1.45)
        this.text(line, { x: MARGIN + LABEL_WIDTH, size })
        this.y -= size * 1.45
      }
      this.y -= 3
    }
  }
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Europe/Berlin',
  }).format(date)
}

type LeadPdfHeader = { title: string; name: string; receivedAt: Date; headline?: string }

function drawLogo(page: PDFPage, svg: string, top: number): boolean {
  const height = Number(svg.match(/viewBox="0 0 [\d.]+ ([\d.]+)"/)?.[1])
  const translation = svg.match(/transform="translate\((-?[\d.]+) (-?[\d.]+)\)"/)
  const paths = [...svg.matchAll(/<path fill="#([\da-f]{6})" d="([^"]+)"\/>/gi)]
  if (!height || !translation || paths.length === 0) return false

  const scale = LOGO_HEIGHT / height
  for (const [, fill, data] of paths) {
    if (!fill || !data) continue
    const color = Number.parseInt(fill, 16)
    page.drawSvgPath(data, {
      x: MARGIN + Number(translation[1]) * scale,
      y: top - Number(translation[2]) * scale,
      scale,
      color: rgb((color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255),
    })
  }
  return true
}

function drawHeader(writer: Writer, fonts: Fonts, logo: string, report: LeadPdfHeader) {
  const top = A4.height - MARGIN
  if (!drawLogo(writer.page, logo, top)) {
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
  writer.text(report.title, { size: 22, bold: true })
  writer.y -= 20
  writer.paragraph(report.name || 'Ohne Namen', { size: 13, bold: true, color: BRAND_DARK })
  if (report.headline) writer.paragraph(report.headline, { size: 10.5, color: MUTED })
  writer.y -= 4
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

export async function renderLeadPdf(
  report: LeadPdfHeader,
  drawBody: (writer: Writer, fonts: Fonts) => void,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.setTitle(`${report.title} ${report.name}`.trim())
  doc.setAuthor(SITE.legalName)
  doc.setCreator(SITE.url)
  doc.setLanguage('de-DE')
  doc.setCreationDate(report.receivedAt)

  const fonts: Fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
  }
  const writer = new Writer(doc, fonts)
  const logo = await readFile(
    path.join(process.cwd(), 'public', 'brand', 'immonation-logo.svg'),
    'utf8',
  ).catch(() => '')
  drawHeader(writer, fonts, logo, report)
  drawBody(writer, fonts)
  drawFooters(doc, fonts)
  return doc.save()
}
