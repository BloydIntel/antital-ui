'use client'

import React, { useMemo } from 'react'
import { VideoSection } from '@/components/investment/organisms/video-section'
import { ImagePlaceholder } from '@/components/investment/molecules/image-placeholder'
import { MediaThumbnails } from '@/components/investment/molecules/media-thumbnails'
import { getMediaThumbnails, getVideoUrl } from '@/lib/investment-mappers'
import type { MediaAsset } from '@/types/investment'

interface InvestorPageHeroMediaProps {
  media: MediaAsset[]
  coverImageUrl: string
}

export function InvestorPageHeroMedia({ media, coverImageUrl }: InvestorPageHeroMediaProps) {
  const thumbnails = useMemo(() => getMediaThumbnails(media), [media])
  const videoUrl = useMemo(() => getVideoUrl(media), [media])

  return (
    <>
      <VideoSection videoUrl={videoUrl} coverImageUrl={coverImageUrl} />
      {(thumbnails.length > 0 || coverImageUrl) && (
        <div className="w-full mt-4">
          <MediaThumbnails thumbnails={thumbnails.length > 0 ? thumbnails : [coverImageUrl]} />
        </div>
      )}
    </>
  )
}

interface InvestorPageGalleryProps {
  media: MediaAsset[]
}

export function InvestorPageGallery({ media }: InvestorPageGalleryProps) {
  const galleryImages = useMemo(
    () => media
      .filter((item) => item.assetType.toLowerCase() === 'image')
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => item.url),
    [media]
  )

  if (galleryImages.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-4 w-full" style={{ maxWidth: '816px' }}>
      {galleryImages.map((url) => (
        <ImagePlaceholder key={url} width="816px" height="352px" imageUrl={url} />
      ))}
    </div>
  )
}
