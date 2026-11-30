import 'server-only'
import * as original from '@/lib/content/market-insights'
import type { Locale } from '@/i18n/routing'
import { getManagedTree } from './server'
export * from '@/lib/content/market-insights'
export async function getMarketDataCopy(locale: Locale) {
  return getManagedTree('market_data', locale, original.getMarketDataCopy(locale))
}
export async function getMarketOverviewCopy(locale: Locale) {
  return getManagedTree('market_overview', locale, original.getMarketOverviewCopy(locale))
}
