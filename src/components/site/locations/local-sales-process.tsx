import { getTranslations } from 'next-intl/server'
import { ProcessTimeline, type SalesProcessStep } from '@/components/site/home/process-timeline'

export async function LocalSalesProcess({
  title,
  lede,
  linkLabel,
}: {
  title: string
  lede: string
  linkLabel: string
}) {
  const process = await getTranslations('Home.process')

  return (
    <ProcessTimeline
      steps={process.raw('steps') as SalesProcessStep[]}
      showDetails
      eyebrow={process('eyebrow')}
      title={title}
      lede={lede}
      link={{ label: linkLabel, href: '/property-valuation' }}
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
