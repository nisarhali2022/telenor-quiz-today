import { notFound } from 'next/navigation'
import { getPageBySlug } from '@/lib/cms'
import { SITE_CONFIG } from '@/lib/constants'
import {
  normalizeCmsContentLinks,
  optimizeContentImages,
  removeContentH1Blocks,
  toPlainText,
  truncateText,
} from '@/lib/utils'
import Breadcrumbs from '@/components/navigation/Breadcrumbs'
import { buildMetadata, getCmsMetadata } from '@/lib/seo'

export async function getLegalPageMetadata({
  slug,
  fallbackTitle,
  fallbackDescription,
  robots: robotsOverride,
}) {
  const page = await getPageBySlug(slug)
  const cmsMetadata = getCmsMetadata(page)
  const title = toPlainText(page?.yoast_head_json?.title || page?.title?.rendered || fallbackTitle)
  const description =
    page?.yoast_head_json?.description ||
    (page?.excerpt?.rendered
      ? truncateText(page.excerpt.rendered, 160)
      : fallbackDescription || `Read the ${fallbackTitle.toLowerCase()} for ${SITE_CONFIG.siteName}.`)

  return buildMetadata({
    title,
    description,
    path: `/${slug}`,
    image: cmsMetadata.image,
    canonicalUrl: cmsMetadata.canonicalUrl,
    robots: robotsOverride || cmsMetadata.robots || { index: true, follow: true },
    absoluteTitle: Boolean(page?.yoast_head_json?.title),
  })
}

export default async function LegalPage({
  slug,
  fallbackTitle,
  page: pageOverride = null,
  showLastUpdated = true,
}) {
  const page = pageOverride || (await getPageBySlug(slug))
  if (!page) notFound()

  const title = toPlainText(page.title?.rendered) || fallbackTitle

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[{ label: 'Home', href: '/' }, { label: title }]}
        currentPath={`/${slug}`}
      />

      <article>
        <h1 className="mt-2 mb-8 font-heading text-3xl font-bold text-text-primary sm:text-4xl">
          {title}
        </h1>

        <div
          className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:text-text-primary prose-a:text-accent hover:prose-a:underline prose-img:rounded-lg prose-img:shadow-sm prose-blockquote:border-l-4 prose-blockquote:border-accent prose-blockquote:text-text-secondary prose-table:text-sm prose-th:bg-surface prose-th:text-text-primary prose-td:border-border"
          dangerouslySetInnerHTML={{
            __html: optimizeContentImages(
              normalizeCmsContentLinks(removeContentH1Blocks(page.content?.rendered || ''))
            ),
          }}
        />

        {showLastUpdated ? (
          <p className="mt-10 border-t border-border pt-4 text-xs text-text-secondary">
            Last updated:{' '}
            {new Intl.DateTimeFormat('en-PK', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }).format(new Date(page.modified))}
          </p>
        ) : null}
      </article>
    </div>
  )
}
