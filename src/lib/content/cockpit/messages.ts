import { parse, type MessageFormatElement } from '@formatjs/icu-messageformat-parser'
import { managedTree, type ManagedSnapshot } from './model'
const validated = new WeakMap<ManagedSnapshot, Map<string, Record<string, unknown>>>()

function signature(nodes: MessageFormatElement[]): string {
  return nodes
    .flatMap((node) => {
      if (node.type === 0 || node.type === 7) return []
      if (node.type === 8) return [`tag:${node.value}:${signature(node.children)}`]
      if (node.type === 5 || node.type === 6)
        return [
          `${node.type}:${node.value}:${Object.entries(node.options)
            .map(([key, value]) => `${key}:${signature(value.value)}`)
            .sort()
            .join('|')}`,
        ]
      return [`${node.type}:${node.value}`]
    })
    .sort()
    .join(';')
}

export function managedMessages<T extends Record<string, unknown>>(
  snapshot: ManagedSnapshot | null,
  locale: string,
  fallback: T,
): T {
  const cached = snapshot && validated.get(snapshot)?.get(locale)
  if (cached) return cached as T
  const result: Record<string, unknown> = {}
  function checked(original: unknown, candidate: unknown): unknown {
    if (typeof original === 'string' && typeof candidate === 'string') {
      try {
        return signature(parse(original)) === signature(parse(candidate)) ? candidate : original
      } catch {
        return original
      }
    }
    if (Array.isArray(original))
      return original.map((value, index) =>
        checked(value, Array.isArray(candidate) ? candidate[index] : undefined),
      )
    if (original && typeof original === 'object')
      return Object.fromEntries(
        Object.entries(original).map(([key, value]) => [
          key,
          checked(value, (candidate as Record<string, unknown>)?.[key]),
        ]),
      )
    return original
  }
  for (const [namespace, value] of Object.entries(fallback))
    result[namespace] = checked(
      value,
      managedTree(snapshot, `messages_${namespace}`, locale, value),
    )
  if (snapshot) {
    const languages = validated.get(snapshot) ?? new Map()
    languages.set(locale, result)
    validated.set(snapshot, languages)
  }
  return result as T
}
