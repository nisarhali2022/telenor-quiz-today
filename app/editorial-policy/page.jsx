import LegalPage, { getLegalPageMetadata } from '@/components/legal/LegalPage'

export function generateMetadata() {
  return getLegalPageMetadata({
    slug: 'editorial-policy',
    fallbackTitle: 'Editorial Policy',
    fallbackDescription:
      'Read the Editorial Policy for Telenor Quiz Today, including how published content is researched, reviewed, and corrected.',
  })
}

export default function EditorialPolicyPage() {
  return <LegalPage slug="editorial-policy" fallbackTitle="Editorial Policy" />
}
