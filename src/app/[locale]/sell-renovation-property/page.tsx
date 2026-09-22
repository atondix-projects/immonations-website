import {
  createGuideMetadata,
  createGuidePage,
  generateGuideStaticParams,
} from '@/components/site/guides/guide-route'

export const generateStaticParams = generateGuideStaticParams
export const generateMetadata = createGuideMetadata('sell-renovation-property')
export default createGuidePage('sell-renovation-property')
