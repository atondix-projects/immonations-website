import {
  createGuideMetadata,
  createGuidePage,
  generateGuideStaticParams,
} from '@/components/site/guides/guide-route'

export const generateStaticParams = generateGuideStaticParams
export const generateMetadata = createGuideMetadata('agent-commission')
export default createGuidePage('agent-commission')
