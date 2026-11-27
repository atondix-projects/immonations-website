/**
 * HTML-Gerüst der Bestätigungsmails.
 *
 * Bewusste Ausnahme von der Tailwind-Regel (CLAUDE.md § 5): Mailprogramme wie Outlook und
 * Gmail kennen weder Klassen aus einem Stylesheet noch Flexbox oder Grid. Deshalb Tabellen
 * und Inline-Styles, und nur in diesem Modul. Die Farben sind die Werte aus `globals.css`
 * (`--brand-*`, `--neutral-*`); Variablen gibt es in Mails nicht.
 */

export const MAIL_COLORS = {
  page: '#f7f3ec', // neutral-50
  card: '#fffdf9', // neutral-0
  ink: '#262422', // neutral-900
  body: '#494540', // neutral-700
  muted: '#655f59', // neutral-600
  faint: '#736d66', // neutral-500
  line: '#dfd7cc', // neutral-200
  hairline: '#eee8de', // neutral-100
  brand: '#1c9cd7', // brand-500
  brandText: '#10769c', // brand-600, kontrastsicher für Text
  dark: '#202322', // surface-dark
} as const

const SANS = "'Jost', 'Avenir Next', 'Segoe UI', Helvetica, Arial, sans-serif"
const SERIF = "'Source Serif 4', Georgia, 'Times New Roman', serif"

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char)
}

export type MailAssets = {
  /** Wortmarke für helle Gründe. Für den echten Versand ein PNG (Outlook/Gmail zeigen kein SVG). */
  readonly logo: string
  /** CI-Element „Einzelnes I“, mindestens 20 px hoch. */
  readonly mark: string
}

export type MailLayoutInput = {
  readonly lang: string
  readonly subject: string
  readonly preheader: string
  readonly eyebrow: string
  readonly title: string
  readonly paragraphs: readonly string[]
  readonly facts: readonly (readonly [string, string])[]
  readonly note?: string
  readonly stepsHeading: string
  readonly steps: readonly { readonly title: string; readonly text: string }[]
  readonly contactPrompt: string
  readonly phone: { readonly display: string; readonly href: string }
  readonly email: string
  readonly why: string
  readonly address: string
  readonly links: readonly { readonly label: string; readonly href: string }[]
  readonly assets: MailAssets
}

const e = escapeHtml

function factRows(facts: MailLayoutInput['facts']): string {
  return facts
    .map(
      ([label, value], index) => `
          <tr>
            <td class="fact-label" style="padding:10px 16px;${index ? `border-top:1px solid ${MAIL_COLORS.line};` : ''}font:400 14px/1.5 ${SANS};color:${MAIL_COLORS.muted};width:36%;" valign="top">${e(label)}</td>
            <td class="fact-value" style="padding:10px 16px;${index ? `border-top:1px solid ${MAIL_COLORS.line};` : ''}font:500 14px/1.5 ${SANS};color:${MAIL_COLORS.ink};" valign="top">${e(value)}</td>
          </tr>`,
    )
    .join('')
}

/** Circle and text share the same bottom padding, so `middle` centres the circle on the whole step. */
function stepRows(steps: MailLayoutInput['steps']): string {
  return steps
    .map(
      (step, index) => `
          <tr>
            <td width="40" valign="middle" style="padding:0 0 14px;vertical-align:middle;">
              <div style="width:26px;height:26px;line-height:26px;border:1px solid ${MAIL_COLORS.brand};border-radius:13px;text-align:center;font:600 13px/26px ${SANS};color:${MAIL_COLORS.brandText};">${index + 1}</div>
            </td>
            <td valign="middle" style="padding:0 0 14px;vertical-align:middle;font:400 15px/1.55 ${SANS};color:${MAIL_COLORS.body};">
              <strong style="display:block;font-weight:600;color:${MAIL_COLORS.ink};">${e(step.title)}</strong>${e(step.text)}
            </td>
          </tr>`,
    )
    .join('')
}

export function renderMailHtml(input: MailLayoutInput): string {
  const c = MAIL_COLORS
  const paragraphs = input.paragraphs
    .map(
      (text) =>
        `<p style="margin:0 0 14px;font:400 16px/1.6 ${SANS};color:${c.body};">${e(text)}</p>`,
    )
    .join('')
  const note = input.note
    ? `<tr><td style="padding:4px 0 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:${c.page};border-left:3px solid ${c.brand};padding:12px 16px;font:400 14px/1.55 ${SANS};color:${c.body};">${e(input.note)}</td></tr></table></td></tr>`
    : ''
  const links = input.links
    .map((link) => `<a href="${e(link.href)}" style="color:${c.muted};">${e(link.label)}</a>`)
    .join(' &middot; ')

  return `<!doctype html>
<html lang="${e(input.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${e(input.subject)}</title>
<style>
  @media (max-width: 620px) {
    .px { padding-left: 22px !important; padding-right: 22px !important; }
    .fact-label { display: block !important; width: auto !important; padding-bottom: 0 !important; }
    .fact-value { display: block !important; padding-top: 2px !important; border-top: 0 !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${c.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${c.page};">${e(input.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.page};">
  <tr>
    <td align="center" style="padding:28px 12px;">
      <table role="presentation" align="center" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;margin:0 auto;">
        <tr>
          <td style="background:${c.card};border-top:4px solid ${c.brand};">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="px" style="padding:28px 40px 0;">
                  <img src="${e(input.assets.logo)}" width="178" height="34" alt="Immonation GmbH" style="display:block;border:0;height:34px;width:178px;">
                </td>
              </tr>
              <tr>
                <td class="px" style="padding:32px 40px 8px;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td valign="middle" style="padding-right:10px;"><img src="${e(input.assets.mark)}" width="20" height="22" alt="" style="display:block;border:0;height:22px;width:20px;"></td>
                      <td valign="middle" style="font:600 12px/1 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:${c.brandText};">${e(input.eyebrow)}</td>
                    </tr>
                  </table>
                  <h1 style="margin:18px 0 18px;font:600 28px/1.25 ${SERIF};color:${c.ink};">${e(input.title)}</h1>
                  ${paragraphs}
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 18px;border:1px solid ${c.line};background:${c.page};">
                    ${factRows(input.facts)}
                  </table>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${note}</table>
                  <h2 style="margin:6px 0 14px;font:600 18px/1.3 ${SERIF};color:${c.ink};">${e(input.stepsHeading)}</h2>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    ${stepRows(input.steps)}
                  </table>
                </td>
              </tr>
              <tr>
                <td class="px" style="padding:22px 40px 30px;border-top:1px solid ${c.hairline};">
                  <p style="margin:0 0 14px;font:400 15px/1.55 ${SANS};color:${c.body};">${e(input.contactPrompt)}</p>
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="background:${c.dark};padding:11px 20px;"><a href="${e(input.phone.href)}" style="font:600 14px/1 ${SANS};color:${c.card};text-decoration:none;">${e(input.phone.display)}</a></td>
                      <td width="10"></td>
                      <td style="border:1px solid ${c.dark};padding:10px 19px;"><a href="mailto:${e(input.email)}" style="font:600 14px/1 ${SANS};color:${c.dark};text-decoration:none;">${e(input.email)}</a></td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:22px 40px 8px;font:400 12px/1.6 ${SANS};color:${c.faint};">
            <p style="margin:0 0 10px;">${e(input.why)}</p>
            <p style="margin:0;">${e(input.address)}<br>${links}</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>
`
}
