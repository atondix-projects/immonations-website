export type HeroPhase = 'logo' | 'fold' | 'house'

export function getHeroPhase(progress: number): HeroPhase {
  if (progress < 0.03) return 'logo'
  if (progress < 0.62) return 'fold'
  return 'house'
}
