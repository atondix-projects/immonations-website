import {
  createGuideMetadata,
  createGuidePage,
  generateGuideStaticParams,
} from '@/components/site/guides/guide-route'

export const generateStaticParams = generateGuideStaticParams
export const generateMetadata = createGuideMetadata('purchase-costs')
export default createGuidePage('purchase-costs')
