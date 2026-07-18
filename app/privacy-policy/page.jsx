import LegalPage, { getLegalPageMetadata } from '@/components/legal/LegalPage'

export const revalidate = 3600;

export function generateMetadata() {
  return getLegalPageMetadata({
    slug: 'privacy-policy',
    fallbackTitle: 'Privacy Policy',
  })
}

export default function PrivacyPolicyPage() {
  return <LegalPage slug="privacy-policy" fallbackTitle="Privacy Policy" />
}
