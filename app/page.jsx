import { Fragment, Suspense } from 'react'
import {
  formatCmsTemplate,
  getCurrentQuiz,
  getHomeTemplate,
  getLatestPostCards,
} from '@/lib/cms'
import { SITE_CONFIG } from '@/lib/constants'
import {
  getKarachiDateLabel,
  getSeoKarachiDateLabel,
  getSeoKarachiDayStartISO,
} from '@/lib/date'
import { buildMetadata, getCmsMetadata, resolveCanonicalUrl } from '@/lib/seo'
import { serializeJsonLd } from '@/lib/schema'
import {
  prepareHomeContent,
  removeInitialDuplicateLatestNews,
  splitHomeContentAtQuizHeading,
} from '@/lib/homeContent'
import { createHomepageAnchorId } from '@/lib/homeAnchors'
import { LATEST_NEWS_HEADING } from '@/lib/homeHeadings'
import { getCachedLatestNewsPosts } from '@/lib/cachedPostSelections'
import {
  buildHomepageFaqSchema,
  extractVisibleHomepageFaqs,
} from '@/lib/homeFaqs'
import { normalizeCmsContentLinks, splitContentForAds } from '@/lib/utils'

import Sidebar from '@/components/layout/Sidebar'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import QuizAnswerCards from '@/components/home/QuizAnswerCards'
import LatestNewsGrid from '@/components/home/LatestNewsGrid'
import TableOfContents from '@/components/posts/TableOfContents'
import AdBanner from '@/components/ads/AdBanner'
import AdImage from '@/components/ads/AdImage'
import AdInArticle from '@/components/ads/AdInArticle'
import SideRailAds from '@/components/ads/SideRailAds'

export const revalidate = 3600

// Homepage ads below the quiz are skipped on phones (< 768px): most mobile
// visitors leave after the answers, and fewer requests improve mobile fill.
const MOBILE_HIDDEN = 'hidden md:block'

export async function generateMetadata() {
  const home = await getHomeTemplate()
  const cmsMetadata = getCmsMetadata(home)
  const seoDateLabel = getSeoKarachiDateLabel()
  const defaultTitle = `Telenor Quiz Today ${seoDateLabel} - Latest My Telenor Answer Today`
  const defaultDescription = `Get all correct Telenor Quiz Today ${seoDateLabel}. Check daily updated My Telenor answers today to boost your score instantly and win exciting rewards.`
  const title = formatCmsTemplate(home?.seo?.title, seoDateLabel) || defaultTitle
  const description = formatCmsTemplate(home?.seo?.metaDescription, seoDateLabel) || defaultDescription
  const ogImage = home?.seo?.ogImage?.url || `${SITE_CONFIG.siteUrl}${SITE_CONFIG.defaultOgImage}`

  return buildMetadata({
    title,
    description,
    path: '/',
    image: cmsMetadata.image || ogImage,
    canonicalUrl: cmsMetadata.canonicalUrl,
    robots: cmsMetadata.robots,
    absoluteTitle: true,
  })
}

export default async function HomePage() {
  const [home, quiz, newsPosts] = await Promise.all([
    getHomeTemplate(),
    getCurrentQuiz(),
    getLatestPostCards(10),
  ])
  const homeContent = home?.contentData || {}
  const selectedNewsPosts = await getCachedLatestNewsPosts(newsPosts || [], 6)
  const homeCmsMetadata = getCmsMetadata(home)
  const homeCanonical = resolveCanonicalUrl(homeCmsMetadata.canonicalUrl, '/')
  const visibleDateLabel = getKarachiDateLabel()
  const seoDateLabel = getSeoKarachiDateLabel()
  const homeHtml = formatCmsTemplate(homeContent.heroText, visibleDateLabel)
  const normalizedHomeHtml = normalizeCmsContentLinks(homeHtml)
  const { beforeHtml, quizHeadingHtml, afterHtml } =
    splitHomeContentAtQuizHeading(normalizedHomeHtml)
  const latestNewsId = createHomepageAnchorId(LATEST_NEWS_HEADING)
  const usedAnchorIds = new Set([latestNewsId])
  const beforeContent = prepareHomeContent(beforeHtml, usedAnchorIds)
  const quizHeadingContent = prepareHomeContent(quizHeadingHtml, usedAnchorIds)
  const afterContent = prepareHomeContent(
    removeInitialDuplicateLatestNews(afterHtml),
    usedAnchorIds
  )
  const toc = [
    ...beforeContent.headings,
    ...quizHeadingContent.headings,
    { id: latestNewsId, level: 2, text: LATEST_NEWS_HEADING },
    ...afterContent.headings,
  ]
  const defaultSeoTitle = `Telenor Quiz Today ${seoDateLabel} - Latest My Telenor Answer Today`
  const defaultSeoDescription = `Get all correct Telenor Quiz Today ${seoDateLabel}. Check daily updated My Telenor answers today to boost your score instantly and win exciting rewards.`
  const seoTitle = formatCmsTemplate(home?.seo?.title, seoDateLabel) || defaultSeoTitle
  const seoDescription = formatCmsTemplate(home?.seo?.metaDescription, seoDateLabel) || defaultSeoDescription
  const homepageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${homeCanonical.replace(/\/$/, '')}/#webpage`,
    url: homeCanonical,
    name: seoTitle,
    description: seoDescription,
    inLanguage: 'en-PK',
    isPartOf: { '@id': `${SITE_CONFIG.siteUrl}/#website` },
    dateModified: getSeoKarachiDayStartISO(),
  }
  // Image ad after every 3rd top-level paragraph of the long homepage text, max 4.
  const afterContentChunks = afterContent.html
    ? splitContentForAds(afterContent.html, { every: 3, max: 4 })
    : []
  const visibleFaqs = extractVisibleHomepageFaqs(afterContent.html)
  const faqSchema = buildHomepageFaqSchema(visibleFaqs, homeCanonical)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homepageSchema) }}
      />
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
        />
      ) : null}
      <SideRailAds placementKey="home" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AdBanner position="top" variant="horizontal" />
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8">
          <article className="min-w-0">
            {beforeContent.html ? (
              <div
                className="article-content homepage-content mb-5"
                dangerouslySetInnerHTML={{ __html: beforeContent.html }}
              />
            ) : null}

            <AdImage className="my-5" placementKey="home-above-toc" />

            <TableOfContents toc={toc} />

            {quizHeadingContent.html ? (
              <div
                className="article-content homepage-content homepage-quiz-heading"
                dangerouslySetInnerHTML={{ __html: quizHeadingContent.html }}
              />
            ) : null}

            <section className="my-5" aria-label="Daily Telenor quiz">
              <QuizAnswerCards questions={quiz?.questions || []} />
            </section>

            <AdBanner position="mid" eager={false} />

            <LatestNewsGrid
              posts={selectedNewsPosts}
              limit={6}
              heading={LATEST_NEWS_HEADING}
            />

            {afterContentChunks.length > 0 ? (
              <div className="render-deferred mt-8">
                {afterContentChunks.map((chunk, index) => (
                  <Fragment key={`home-content-${index}`}>
                    {index > 0 ? (
                      // Phones only get ads from the top down to just below the
                      // quiz; hidden units never load (no ad request).
                      <div className={MOBILE_HIDDEN}>
                        <AdInArticle placementKey={`home-${index}`} />
                      </div>
                    ) : null}
                    {chunk ? (
                      <div
                        className="article-content homepage-content"
                        dangerouslySetInnerHTML={{ __html: chunk }}
                      />
                    ) : null}
                  </Fragment>
                ))}
              </div>
            ) : null}
          </article>

          <Suspense fallback={<LoadingSpinner size="lg" className="py-10" />}>
            <Sidebar />
          </Suspense>
        </div>
        <AdBanner position="bottom" variant="horizontal" className={MOBILE_HIDDEN} />
      </div>
    </>
  )
}
