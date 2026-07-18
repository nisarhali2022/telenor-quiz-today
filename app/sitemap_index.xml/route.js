import { SITE_CONFIG } from '@/lib/constants'
import {
  getLatestLastModified,
  getSitemapCategories,
  getSitemapPages,
  getSitemapPosts,
  renderSitemapIndex,
  xmlResponse,
} from '@/lib/sitemap'

export async function GET() {
  const [posts, pages, categories] = await Promise.all([
    getSitemapPosts(),
    getSitemapPages(),
    getSitemapCategories(),
  ])
  const origin = SITE_CONFIG.siteUrl

  const sitemaps = [
    {
      loc: `${origin}/post-sitemap.xml`,
      lastmod: getLatestLastModified(posts),
    },
    {
      loc: `${origin}/page-sitemap.xml`,
      lastmod: getLatestLastModified(pages),
    },
    {
      loc: `${origin}/category-sitemap.xml`,
      lastmod: getLatestLastModified(categories),
    },
  ]

  return xmlResponse(renderSitemapIndex(sitemaps))
}
