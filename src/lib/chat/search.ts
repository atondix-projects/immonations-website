import type { ChatDocument, ChatLocale } from './types'

const STOPWORDS = new Set(
  'ich sie ein eine einer der die das und oder ist sind wie was kann mit fur von zu im in es mir wir uber bitte you your the and or is are how what can with for from to a an do does please this that so about tell me it its'.split(
    ' ',
  ),
)
const CONCEPTS = [
  ['price', 'preis', 'kaufpreis', 'priceeur', 'cost', 'kosten'],
  ['rooms', 'zimmer', 'room', 'anzahl'],
  ['livingarea', 'wohnflache', 'size', 'area', 'sqm', 'flache'],
  ['balcony', 'balconies', 'balkon', 'balkone', 'balconycount'],
  ['heating', 'heizung', 'heizungsart'],
  ['garden', 'garten', 'plotarea', 'grundstuck'],
  ['contact', 'kontakt', 'erreichen', 'email', 'phone', 'telefon'],
  ['valuation', 'bewertung', 'wertermittlung'],
  ['selling', 'verkauf', 'verkaufen', 'sell'],
  ['flat', 'apartment'],
] as const

// Match the wording of published seller titles without constructing any destination URL.
function queryWords(query: string) {
  return words(query).flatMap((word) => {
    switch (word) {
      case 'hausverkauf':
      case 'hausverkaufs':
        return ['haus', 'verkaufen']
      case 'wohnungsverkauf':
      case 'wohnungsverkaufs':
      case 'eigentumswohnungsverkauf':
        return ['wohnung', 'verkaufen']
      case 'grundstucksverkauf':
      case 'grundstuecksverkauf':
        return ['grundstuck', 'verkaufen']
      case 'nuernberg':
        return ['nurnberg']
      case 'fuerth':
        return ['furth']
      default:
        return [word]
    }
  })
}

export function words(text: string) {
  return [
    ...new Set(
      text
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .match(/[a-z0-9]{2,}/g) ?? [],
    ),
  ].filter((word) => !STOPWORDS.has(word))
}

function chunks(text: string) {
  const result: string[] = []
  // Overlap preserves sentences across boundaries; no text is silently skipped.
  for (let offset = 0; offset < text.length; offset += 1200)
    result.push(text.slice(offset, offset + 1600))
  return result
}

export function searchDocuments(
  documents: readonly ChatDocument[],
  query: string,
  locale: ChatLocale,
  page: string,
): ChatDocument[] {
  const original = queryWords(query)
  const terms = [
    ...new Set([
      ...original,
      ...CONCEPTS.filter((group) => group.some((term) => original.includes(term))).flat(),
    ]),
  ]
  const localized = documents.filter((doc) => doc.locale === locale)
  const normalizedDocuments = new Map(localized.map((doc) => [doc.id, words(doc.text).join(' ')]))
  const frequencies = new Map(
    terms.map((term) => [
      term,
      localized.filter((doc) => normalizedDocuments.get(doc.id)?.includes(term)).length,
    ]),
  )
  const focus = localized.find((doc) => doc.url === page)
  const matches = localized
    .filter((doc) => doc !== focus)
    .flatMap((doc) => {
      const titleWords = words(doc.title)
      const title = titleWords.join(' ')
      // A full multi-term title match should outrank scattered mentions in long guides.
      const fullTitle = titleWords.length >= 3 && titleWords.every((term) => terms.includes(term))
      const ranked = chunks(doc.text)
        .map((text) => {
          const normalized = words(text).join(' ')
          const matching = terms.filter((term) => normalized.includes(term) || title.includes(term))
          const score = matching.reduce(
            (sum, term) =>
              sum +
              Math.log(1 + localized.length / (1 + (frequencies.get(term) ?? 0))) *
                (title.includes(term) ? 3 : 1),
            0,
          )
          return { text, score }
        })
        .sort((a, b) => b.score - a.score)
      const best = ranked[0]
      return best?.score
        ? [{ document: { ...doc, text: best.text }, score: best.score, fullTitle }]
        : []
    })
    .sort((a, b) => Number(b.fullTitle) - Number(a.fullTitle) || b.score - a.score)
    .map((entry) => entry.document)
  // Current-page evidence cannot be displaced by general SEO results.
  // Keep complete valid property JSON, including descriptions and amenities.
  const focused = focus ? { ...focus, text: focus.text } : null
  if (focused && !focus!.id.startsWith('estate:')) {
    const ranked = chunks(focus!.text)
      .map((text) => ({
        text,
        score: terms.filter((term) => words(text).join(' ').includes(term)).length,
      }))
      .sort((a, b) => b.score - a.score)
    focused.text = [
      ...new Set([focus!.text.slice(0, 1600), ...ranked.slice(0, 4).map((chunk) => chunk.text)]),
    ]
      .join('\n\n')
      .slice(0, 8000)
  }
  return [...(focused ? [focused] : []), ...matches].slice(0, 8)
}
