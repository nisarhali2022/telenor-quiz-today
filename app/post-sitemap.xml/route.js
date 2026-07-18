import {
  getLatestLastModified,
  getSitemapOrigin,
  getSitemapPosts,
  renderUrlSitemap,
  xmlResponse,
} from '@/lib/sitemap'

export async function GET() {
  const [origin, posts] = await Promise.all([getSitemapOrigin(), getSitemapPosts()])
  const blogEntry = {
    loc: `${origin}/blog`,
    lastmod: getLatestLastModified(posts),
    images: [],
  }

  return xmlResponse(renderUrlSitemap([blogEntry, ...posts]))
}
