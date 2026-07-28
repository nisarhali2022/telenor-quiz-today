import LegalPage, { getLegalPageMetadata } from '@/components/legal/LegalPage'

export const revalidate = 3600

export function generateMetadata() {
  return getLegalPageMetadata({
    slug: 'terms-of-service',
    fallbackTitle: 'Terms of Service',
    fallbackDescription:
      'Read the Terms of Service for Telenor Quiz Today, including acceptable use, content limitations, user responsibilities, and platform rules.',
    robots: { index: true, follow: true },
  })
}

export default function TermsOfServicePage() {
  return <LegalPage slug="terms-of-service" fallbackTitle="Terms of Service" />
}
