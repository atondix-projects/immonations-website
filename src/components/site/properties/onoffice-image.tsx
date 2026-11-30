'use client'

import Image from '@/components/site/managed-image'
import { onOfficeImageLoader } from '@/lib/onoffice/image-loader'

export function OnOfficeImage({
  src,
  alt,
  priority = false,
  sizes,
}: {
  src: string
  alt: string
  priority?: boolean
  sizes: string
}) {
  return (
    <Image
      loader={onOfficeImageLoader}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
    />
  )
}
