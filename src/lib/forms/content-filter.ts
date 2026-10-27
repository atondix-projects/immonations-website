const URL_PATTERN = /\b(?:https?:\/\/|www\.)\S+/gi
const LINK_MARKUP = /<a\s|\[url[=\]]|\[link[=\]]/i
const MAX_LINKS_IN_TEXT = 2

/** A name never carries a link; spam bots put their URL there first. */
export function isSpamName(value: string) {
  URL_PATTERN.lastIndex = 0
  return URL_PATTERN.test(value) || LINK_MARKUP.test(value)
}

/** Free text may mention a listing or two, but not a link list or link markup. */
export function isSpamText(value: string) {
  if (LINK_MARKUP.test(value)) return true
  return (value.match(URL_PATTERN)?.length ?? 0) > MAX_LINKS_IN_TEXT
}
