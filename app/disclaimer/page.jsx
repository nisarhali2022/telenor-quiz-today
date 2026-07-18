import LegalPage, { getLegalPageMetadata } from '@/components/legal/LegalPage'

export const revalidate = 3600

export function generateMetadata() {
  return getLegalPageMetadata({
    slug: 'disclaimer',
    fallbackTitle: 'Disclaimer',
    fallbackDescription:
      'Read the Telenor Quiz Today disclaimer about independent operation, informational content, reward guidance, and no affiliation with Telenor Pakistan.',
  })
}

export default function DisclaimerPage() {
  return <LegalPage slug="disclaimer" fallbackTitle="Disclaimer" />
}
