export const SITE_CONFIG = {
  name: 'Telenor Quiz Today',
  siteName: 'Telenor Quiz Today',
  tagline: "Get today's Telenor Quiz answers and win free internet data daily",
  description:
    'Get all correct Telenor Quiz Today. Check daily updated my Telenor answers today to boost your score instantly and win exciting rewards.',
  url: 'https://telenorquiztoday.com.pk',
  siteUrl: 'https://telenorquiztoday.com.pk',
  locale: 'en_PK',
  defaultOgImage: '/og-telenor-quiz-today.jpg',
  logoUrl: '/assets/telenor-quiz-today-logo-check.webp',
  faviconUrl: '/assets/telenor-quiz-icon-check.png',
  googleAnalyticsId: 'G-4PK69J6W5W',
  adsenseEnabled: false,
  googleAdsenseId: 'ca-pub-9444471613078101',
  googleSiteVerification: 'WFCdLQyHzHZA8YtaW4AxsHzFFrFiro_5zMwLoMLYqo8',
  postsPerPage: 10,
  revalidateTime: 3600,
}

// An item without href is not a link: it only opens its submenu.
export const NAV_LINKS = [
  { label: 'Telenor Quiz Today', href: '/' },
  {
    label: 'Telenor Packages',
    children: [
      { label: 'Internet Packages', href: '/telenor/telenor-internet-packages' },
      { label: 'Call Packages', href: '/telenor/telenor-call-packages' },
      { label: 'SMS Packages', href: '/telenor/telenor-sms-packages' },
    ],
  },
  {
    label: 'Telenor Codes',
    children: [
      { label: 'Balance Check Code', href: '/telenor/telenor-balance-check-code' },
      { label: 'Number Check Code', href: '/telenor/telenor-number-check-code' },
      { label: 'Advance Code', href: '/telenor/telenor-advance-code' },
      { label: 'Balance Save Code', href: '/telenor/telenor-balance-save-code' },
      { label: 'Load Reversal Code', href: '/telenor/telenor-load-reversal-code' },
      { label: 'Call Diverting Code', href: '/telenor/telenor-call-diverting-code' },
    ],
  },
  { label: 'Telecom', href: '/telecom' },
  { label: 'Blog', href: '/blog' },
]

// Topic buttons on the blog page; each slug is a CMS category.
export const BLOG_FILTERS = [
  { label: 'Telenor', slug: 'telenor' },
  { label: 'Global', slug: 'global' },
  { label: 'Tech', slug: 'tech' },
  { label: 'Telecom', slug: 'telecom' },
]

export const LEGACY_HOME_REDIRECT_SLUGS = ['telenor-quiz-today']

export const CATEGORY_COLORS = [
  'bg-blue-700',
  'bg-green-700',
  'bg-orange-700',
  'bg-purple-700',
  'bg-red-700',
  'bg-teal-700',
  'bg-indigo-700',
  'bg-pink-700',
]
