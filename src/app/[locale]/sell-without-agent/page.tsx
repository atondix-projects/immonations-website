import {
  createGuideMetadata,
  createGuidePage,
  generateGuideStaticParams,
} from '@/components/site/guides/guide-route'

export const generateStaticParams = generateGuideStaticParams
export const generateMetadata = createGuideMetadata('sell-without-agent')
export default createGuidePage('sell-without-agent')
