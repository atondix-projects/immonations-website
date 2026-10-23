export type CompanyId = 'capital-holding' | 'immonation' | 'in-beteiligung'

// Die Logos haben sehr unterschiedliche Proportionen (Holding hochkant, die beiden
// Töchter als Querformat). Feste Kastenhöhen je Logo gleichen die optische Größe an.
// Geteilt von Startseite (`company-group.tsx`) und `/group` (Organigramm).
export const COMPANY_LOGOS: Record<CompanyId, { src: string; boxClassName: string }> = {
  'capital-holding': {
    src: '/images/group/immonation-capital-holding.webp',
    boxClassName: 'h-32 md:h-36',
  },
  immonation: { src: '/images/group/immonation-gmbh.webp', boxClassName: 'h-16 md:h-[4.5rem]' },
  'in-beteiligung': { src: '/images/group/in-beteiligung.webp', boxClassName: 'h-12 md:h-14' },
}
