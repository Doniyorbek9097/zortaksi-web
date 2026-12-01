import type { DriverSubFilter } from '~/stores/driver.store'

export const isPollingDriverSubFilter = (subFilter?: DriverSubFilter) =>
  subFilter === 'polling-listen' || subFilter === 'not-polling-listen'

/** API ga yuboriladigan subFilter (holat filtri «Hammasi»da; polling — har qanday tabda) */
export const resolveDriverListSubFilterParam = (
  tabFilter: string,
  subFilter?: DriverSubFilter,
): DriverSubFilter | undefined => {
  if (!subFilter) return undefined
  if (isPollingDriverSubFilter(subFilter)) return subFilter
  if (tabFilter === 'all') return subFilter
  return undefined
}