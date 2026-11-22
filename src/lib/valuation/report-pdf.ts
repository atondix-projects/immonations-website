import { rgb } from 'pdf-lib'
import type { LeadMailSection } from '@/lib/leads/lead-mail'
import {
  BRAND,
  BRAND_DARK,
  COMBINING,
  CONTENT,
  FALLBACKS,
  INK,
  MARGIN,
  MUTED,
  RULE,
  renderLeadPdf,
  winAnsiSafe,
  type Fonts,
  type Writer,
} from '@/lib/leads/lead-pdf'
import { HIGHLIGHTS_TITLE, formatEuro, type ValuationReport } from './report'

export { winAnsiSafe } from '@/lib/leads/lead-pdf'

const BRAND_TINT = rgb(0.937, 0.969, 0.984)
const UP = rgb(0.184, 0.541, 0.341)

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

export async function renderValuationPdf(
  report: ValuationReport,
  sourceRows: LeadMailSection,
): Promise<Uint8Array> {
  return renderLeadPdf({ ...report, title: 'Bewertungsanfrage' }, (writer, fonts) => {
    writer.rows(report.contact)
    writer.rows(report.property)
    writer.rows(report.occasion)
    drawEstimate(writer, fonts, report)
    drawHighlights(writer, report)
    writer.rows(report.consent)
    writer.rows(sourceRows)
  })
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
