/**
 * True while a page form (not the chat's own) is on screen. Uninvited UI — the booking
 * pill, the website-tour card — stays away then: a tap meant for a field would otherwise
 * land on it, navigate away and lose what the visitor typed.
 */
export function pageFormInView(): boolean {
  const height = window.innerHeight
  for (const form of document.querySelectorAll<HTMLFormElement>('main form')) {
    if (form.closest('#immonation-chat')) continue
    const rect = form.getBoundingClientRect()
    if (rect.height > 0 && rect.bottom > 0 && rect.top < height) return true
  }
  return false
}
