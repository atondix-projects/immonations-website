import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { RecordList } from '@/components/site/content/record-list'

type WithChildren = { children?: ReactNode }

function elementChildren(node: ReactNode): ReactElement<WithChildren>[] {
  return Children.toArray(node).filter((child): child is ReactElement<WithChildren> =>
    isValidElement<WithChildren>(child),
  )
}

/** Sammelt alle `<tr>`-Knoten, die remark-gfm unter `thead` / `tbody` erzeugt. */
function collectRows(node: ReactNode): ReactNode[][] {
  return elementChildren(node).flatMap((child) =>
    child.type === 'tr'
      ? [elementChildren(child.props.children).map((cell) => cell.props.children)]
      : collectRows(child.props.children),
  )
}

/**
 * Markdown-Tabellen in Blogartikeln rendern wie die Ratgeber-Tabellen als
 * `RecordList` statt als `<table>` — gleiche Optik, kein Horizontal-Scroll.
 * Die erste Zeile (aus `thead`) liefert die Spaltenbeschriftungen.
 */
export function MdxTable({ children }: WithChildren) {
  const [head = [], ...rows] = collectRows(children)
  return <RecordList head={head} rows={rows} className="my-8" />
}
