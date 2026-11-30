import { createNavigation } from 'next-intl/navigation'
import { routing } from './routing'

export const { usePathname, useRouter } = createNavigation(routing)
export { ManagedLocalizedLink as Link } from '@/components/site/managed-localized-link'
