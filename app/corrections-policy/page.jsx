import LegalPage, { getLegalPageMetadata } from '@/components/legal/LegalPage'

export function generateMetadata() {
  return getLegalPageMetadata({
    slug: 'corrections-policy',
    fallbackTitle: 'Corrections Policy',
    fallbackDescription:
      'Read the Corrections Policy for Telenor Quiz Today, including how readers can report an error and how corrections are reviewed.',
  })
}

export default function CorrectionsPolicyPage() {
  return <LegalPage slug="corrections-policy" fallbackTitle="Corrections Policy" />
}
