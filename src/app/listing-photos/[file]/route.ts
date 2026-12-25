import { getListingPhoto } from '@/lib/onoffice/listings'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  return getListingPhoto(request)
}
