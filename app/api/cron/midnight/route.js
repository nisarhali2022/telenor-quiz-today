import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import {
  getHomepageFreshnessSummary,
  HOMEPAGE_FRESHNESS_PATHS,
  isAuthorizedCronRequest,
} from '@/lib/homepageFreshness'

export async function GET(request) {
  const cronSecret = process.env.CRON_SECRET

  if (!isAuthorizedCronRequest(request, cronSecret)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  for (const path of HOMEPAGE_FRESHNESS_PATHS) {
    revalidatePath(path)
  }

  return NextResponse.json({
    revalidated: true,
    schedule: 'midnight-visible-date',
    paths: HOMEPAGE_FRESHNESS_PATHS,
    ...getHomepageFreshnessSummary(),
  })
}
