'use client'

import type { ComponentProps } from 'react'
import { useManagedMedia, useManagedVideo } from './managed-content-provider'

export function ManagedVideo(props: ComponentProps<'video'>) {
  const src = useManagedVideo(typeof props.src === 'string' ? props.src : undefined),
    poster = useManagedMedia(props.poster)
  return <video {...props} src={src ?? props.src} poster={poster.src} />
}
export function ManagedSource(props: ComponentProps<'source'>) {
  const src = useManagedVideo(typeof props.src === 'string' ? props.src : undefined)
  const first = props.srcSet?.split(/[,\s]/)[0]
  const image = useManagedMedia(first)
  return <source {...props} src={src} srcSet={image.src !== first ? image.src : props.srcSet} />
}
