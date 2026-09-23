import {
  createGuideMetadata,
  createGuidePage,
  generateGuideStaticParams,
} from '@/components/site/guides/guide-route'

export const generateStaticParams = generateGuideStaticParams
export const generateMetadata = createGuideMetadata('sell-rented-apartment')
export default createGuidePage('sell-rented-apartment')
