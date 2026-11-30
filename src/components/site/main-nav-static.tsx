import { getManagedTree } from '@/lib/content/cockpit/server'
import { getLocale, getTranslations } from 'next-intl/server'
import { getNavigation } from '@/content/navigation'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'

/**
 * Server-rendered primary navigation: one real link per group, pointing at the group's hub
 * page. It is what crawlers, no-JS visitors and the first desktop paint see; once the
 * desktop island (`MainNav`, the mega-menu interaction) has loaded it takes the place over.
 * Tone and size follow the header through `data-header-tone` / `data-compact` on `group/header`.
 */
export async function MainNavStatic() {
  const locale = (await getLocale()) as Locale
  const groups = await getManagedTree('navigation', locale, getNavigation(locale))
  const tSite = await getTranslations('Site')

  return (
    <nav aria-label={tSite('mainNavigation')}>
      <ul className="flex items-center gap-0.5">
        {groups.map((group) => (
          <li key={group.id}>
            <Link
              href={group.footer.href}
              className="text-foreground hover:bg-muted focus-visible:bg-muted inline-flex h-9 items-center px-2.5 text-base transition-[color,background-color,height,font-size] duration-300 group-data-[compact=true]/header:h-8 group-data-[compact=true]/header:text-[15px] group-data-[header-tone=dark]/header:text-white group-data-[header-tone=dark]/header:hover:bg-white/10 group-data-[header-tone=dark]/header:focus-visible:bg-white/10 motion-reduce:transition-none"
            >
              {group.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
