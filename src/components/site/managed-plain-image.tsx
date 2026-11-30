'use client'

import type { ComponentProps } from 'react'
import { useManagedMedia } from './managed-content-provider'

export function ManagedPlainImage(props: ComponentProps<'img'>) {
  const media = useManagedMedia(typeof props.src === 'string' ? props.src : undefined, props.alt)
  // Arbitrary HTML images retain their dimensions and loading behaviour.
   
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={media.src ?? props.src}
      srcSet={media.src !== props.src ? undefined : props.srcSet}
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
