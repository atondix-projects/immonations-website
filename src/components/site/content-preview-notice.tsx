import { ManagedAnchor } from '@/components/site/managed-anchor'
import { getManagedState } from '@/lib/content/cockpit/server'

export async function ContentPreviewNotice({ locale }: { locale: 'de' | 'en' }) {
  const state = await getManagedState()
  if (!state.preview) return null
  return (
    <aside
      role="status"
      className="bg-brand-700 relative z-50 flex flex-wrap items-center justify-center gap-4 px-5 py-3 text-sm text-white"
    >
      <span>
        {state.error
          ? locale === 'de'
            ? 'Die Vorschau ist abgelaufen. Bitte im Portal neu öffnen.'
            : 'Preview expired. Please open a new preview in the portal.'
          : locale === 'de'
            ? 'Entwurfsvorschau · noch nicht veröffentlicht'
            : 'Draft preview · not published yet'}
      </span>
      <ManagedAnchor href="/api/atondix/preview/exit" className="underline underline-offset-4">
        {locale === 'de' ? 'Vorschau beenden' : 'Exit preview'}
      </ManagedAnchor>
    </aside>
  )
}
