type SaveDataNavigator = Navigator & { connection?: { saveData?: boolean } }

/** True when the visitor asked for less data (Save-Data header setting or `prefers-reduced-data`). */
export function prefersLessData() {
  const { connection } = navigator as SaveDataNavigator
  return (
    connection?.saveData === true || window.matchMedia('(prefers-reduced-data: reduce)').matches
  )
}
