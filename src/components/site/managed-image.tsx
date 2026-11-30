'use client'

import Image, { type ImageProps } from 'next/image'
import { useManagedMedia } from './managed-content-provider'

export default function ManagedImage(props: ImageProps) {
  const media = useManagedMedia(typeof props.src === 'string' ? props.src : undefined, props.alt)
  return (
    <Image
      {...props}
      src={media.src ?? props.src}
      alt={media.alt ?? props.alt}
      style={
        media.focalPoint
          ? {
              ...props.style,
              objectPosition: `${media.focalPoint.x * 100}% ${media.focalPoint.y * 100}%`,
            }
          : props.style
      }
    />
  )
}
