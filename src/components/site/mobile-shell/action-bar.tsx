import { Calculator, House, Phone } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { SITE } from '@/lib/seo/site'
import { ActionBarChatButton } from './action-bar-chat-button'
import { ActionBarFrame } from './action-bar-frame'
import { ActionBarLink } from './action-bar-link'
import { ActionBarMenuButton } from './action-bar-menu-button'
import { SLOT_CLASS, SlotContent } from './slot'

/**
 * The app-like bottom bar below `lg`. Start, valuation and call are plain server-rendered
 * links, so they work without JavaScript; help and menu are lazy behaviour islands.
 */
export async function ActionBar() {
  const t = await getTranslations('MobileShell')

  return (
    <ActionBarFrame label={t('label')}>
      <li>
        <ActionBarLink href="/" exact>
          <SlotContent icon={House} label={t('home')} />
        </ActionBarLink>
      </li>
      <li>
        <a
          href={`tel:${SITE.contact.phone.replace(/\s/g, '')}`}
          aria-label={t('callLabel', { phone: SITE.contact.phoneDisplay })}
          className={SLOT_CLASS}
        >
          <SlotContent icon={Phone} label={t('call')} />
        </a>
      </li>
      <li>
        <ActionBarLink href="/property-valuation">
          <SlotContent icon={Calculator} label={t('valuation')} emphasised />
        </ActionBarLink>
      </li>
      <li>
        <ActionBarChatButton label={t('help')} />
      </li>
      <li>
        <ActionBarMenuButton label={t('menu')} />
      </li>
    </ActionBarFrame>
  )
}
