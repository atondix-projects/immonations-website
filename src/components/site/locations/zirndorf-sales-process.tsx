import { getTranslations } from 'next-intl/server'
import { ProcessTimeline, type SalesProcessStep } from '@/components/site/home/process-timeline'

export async function ZirndorfSalesProcess() {
  const process = await getTranslations('Home.process')
  const t = await getTranslations('LocationDetailPage.zirndorfPilot')

  return (
    <ProcessTimeline
      steps={process.raw('steps') as SalesProcessStep[]}
      showDetails
      eyebrow={process('eyebrow')}
      title={t('processTitle')}
      lede={t('processLede')}
      link={{ label: t('processLink'), href: '/property-valuation' }}
      labels={{
        previous: process('previous'),
        next: process('next'),
        tabList: process('tabList'),
        selectedStep: process('selectedStep'),
        activities: process('activities'),
        outcome: process('outcome'),
      }}
    />
  )
}
