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
  applyEarlySeoDateHeading,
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
import { normalizeCmsContentLinks } from '@/lib/utils'

import QuizAnswerCards from '@/components/home/QuizAnswerCards'
import LatestNewsGrid from '@/components/home/LatestNewsGrid'
import TableOfContents from '@/components/posts/TableOfContents'

// No manual ad placements: Google Auto ads chooses where ads go on every page.

export const revalidate = 3600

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
  // 19:00–24:00 PKT: the main heading matches the title's (tomorrow's) date.
  const beforeContent = prepareHomeContent(
    applyEarlySeoDateHeading(beforeHtml, { visibleDateLabel, seoDateLabel }),
    usedAnchorIds
  )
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
      {/* Single centered 700px column; the homepage has no sidebar. */}
      <div className="mx-auto max-w-[732px] px-4 py-6">
        <div>
          <article className="min-w-0">
            {beforeContent.html ? (
              <div
                className="article-content homepage-content mb-5"
                dangerouslySetInnerHTML={{ __html: beforeContent.html }}
              />
            ) : null}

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

            <LatestNewsGrid
              posts={selectedNewsPosts}
              limit={6}
              heading={LATEST_NEWS_HEADING}
            />

            {afterContent.html ? (
              <div
                className="article-content homepage-content render-deferred mt-8"
                dangerouslySetInnerHTML={{ __html: afterContent.html }}
              />
            ) : null}
          </article>
        </div>
      </div>
    </>
  )
}
