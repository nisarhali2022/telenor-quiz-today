import { notFound, permanentRedirect } from 'next/navigation';
import { Fragment, Suspense } from 'react';
import { getPostBySlug, getRelatedPosts } from '@/lib/cms';
import { SITE_CONFIG } from '@/lib/constants';
import {
  getFirstCategory,
  truncateText,
  splitContentForAds,
  getAuthorPath,
  getFeaturedImageUrl,
  getPostAuthor,
  normalizeCmsContentLinks,
  optimizeContentImages,
  removeContentH1Blocks,
  toPlainText,
} from '@/lib/utils';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import FeaturedImage from '@/components/posts/FeaturedImage';
import AuthorBox from '@/components/posts/AuthorBox';
import PostMeta from '@/components/posts/PostMeta';
import PostCard from '@/components/posts/PostCard';
import TableOfContents from '@/components/posts/TableOfContents';
import { generateTocAndInjectIds } from '@/lib/toc';
import AdBanner from '@/components/ads/AdBanner';
import AdInArticle from '@/components/ads/AdInArticle';
import SideRailAds from '@/components/ads/SideRailAds';
import AdMultiplex from '@/components/ads/AdMultiplex';
import ShareButtons from '@/components/ui/ShareButtons';
import Sidebar from '@/components/layout/Sidebar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { absoluteUrl, buildMetadata, getCmsMetadata, resolveCanonicalUrl } from '@/lib/seo';
import { serializeJsonLd } from '@/lib/schema';

export const revalidate = 3600;

// Without this, Next renders every article on every request. An empty list
// keeps builds fast: each article is rendered once, then cached (ISR).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }) {
  const { post_slug } = await params;
  const post = await getPostBySlug(post_slug);
  if (!post) return { title: 'Not Found | ' + SITE_CONFIG.siteName };

  const categorySlug = getFirstCategory(post)?.slug || 'uncategorized';
  const yoast = post.yoast_head_json;
  const cmsMetadata = getCmsMetadata(post);
  const title = yoast?.title || post.title?.rendered;
  const description =
    yoast?.description ||
    truncateText(post.excerpt?.rendered || post.content?.rendered || '', 160);
  const imageUrl =
    cmsMetadata.image ||
    post._embedded?.['wp:featuredmedia']?.[0]?.source_url ||
    `${SITE_CONFIG.siteUrl}${SITE_CONFIG.defaultOgImage}`;
  return buildMetadata({
    title,
    description,
    path: `/${categorySlug}/${post_slug}`,
    type: 'article',
    image: imageUrl,
    publishedTime: post.date,
    modifiedTime: post.modified,
    canonicalUrl: cmsMetadata.canonicalUrl,
    robots: cmsMetadata.robots,
    absoluteTitle: Boolean(yoast?.title),
  });
}

export default async function PostPage({ params }) {
  const { slug, post_slug } = await params;

  const post = await getPostBySlug(post_slug);
  if (!post) notFound();

  const category = getFirstCategory(post);
  const categorySlug = category?.slug || 'uncategorized';

  if (slug !== categorySlug) {
    permanentRedirect(`/${categorySlug}/${post_slug}`);
  }

  const relatedPosts = category ? await getRelatedPosts(category.id, post.id, 3) : [];

  const publicPostUrl = `${SITE_CONFIG.siteUrl}/${categorySlug}/${post_slug}`;

  const contentHtml = normalizeCmsContentLinks(
    removeContentH1Blocks(post.content?.rendered || '')
  );
  const optimizedHtml = optimizeContentImages(contentHtml);
  const { modifiedHtml, toc } = generateTocAndInjectIds(optimizedHtml);
  const titleText = toPlainText(post.title?.rendered);
  const tocWithTitle = [{ id: 'article-title', text: titleText, level: 1 }, ...toc];
  // Image ad after every 3rd top-level paragraph, at most 4 per article.
  const contentChunks = splitContentForAds(modifiedHtml, { every: 3, max: 4 });

  const author = getPostAuthor(post);
  const authorPath = getAuthorPath(author);
  const cmsMetadata = getCmsMetadata(post);
  const canonicalPostUrl = resolveCanonicalUrl(
    cmsMetadata.canonicalUrl,
    `/${categorySlug}/${post_slug}`
  );
  const imageUrl = cmsMetadata.image || getFeaturedImageUrl(post);
  const description =
    post.yoast_head_json?.description ||
    truncateText(post.excerpt?.rendered || post.content?.rendered || '', 160);
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${canonicalPostUrl}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalPostUrl },
    headline: toPlainText(post.title?.rendered),
    description,
    datePublished: post.date,
    dateModified: post.modified,
    ...(imageUrl && { image: [imageUrl] }),
    author: {
      '@type': 'Person',
      name: toPlainText(author?.name || SITE_CONFIG.siteName),
      url: `${SITE_CONFIG.siteUrl}${authorPath}`,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_CONFIG.siteUrl}/#organization`,
      name: SITE_CONFIG.siteName,
      url: SITE_CONFIG.siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl(SITE_CONFIG.logoUrl),
      },
    },
    inLanguage: 'en-PK',
  };

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    ...(category ? [{ label: category.name, href: `/${categorySlug}` }] : []),
    { label: toPlainText(post.title?.rendered) },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
      />
      <SideRailAds placementKey={`article-${post_slug}`} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AdBanner position="top" variant="horizontal" />
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8">
          <article className="min-w-0">
            <Breadcrumbs
              items={breadcrumbItems}
              currentPath={`/${categorySlug}/${post_slug}`}
            />
            <h1
              id="article-title"
              className="font-heading font-bold text-3xl sm:text-4xl text-text-primary leading-tight mt-2 mb-4"
            >
              {titleText}
            </h1>
            <PostMeta post={post} showDate={false} />
            <div className="mt-5 mb-6"><FeaturedImage post={post} priority /></div>
            <TableOfContents toc={tocWithTitle} />
            {contentChunks.map((chunk, index) => (
              <Fragment key={`content-${index}`}>
                {index > 0 ? (
                  <AdInArticle placementKey={`${post_slug}-${index}`} />
                ) : null}
                {chunk ? (
                  <div
                    className="article-content prose prose-lg max-w-none prose-headings:font-heading prose-headings:text-text-primary prose-a:text-accent hover:prose-a:underline prose-img:rounded-lg prose-img:shadow-sm prose-blockquote:border-l-4 prose-blockquote:border-accent"
                    dangerouslySetInnerHTML={{ __html: chunk }}
                  />
                ) : null}
              </Fragment>
            ))}
            <AuthorBox post={post} />
            <ShareButtons title={toPlainText(post.title?.rendered)} url={publicPostUrl} />
            {relatedPosts.length > 0 && (
              <section className="mt-10">
                <h2 className="font-heading font-bold text-xl text-text-primary mb-5">Related Posts</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedPosts.map((p) => (
                    <PostCard key={p.id} post={p} showDate={false} />
                  ))}
                </div>
              </section>
            )}
            <AdMultiplex />
          </article>
          <Suspense fallback={<LoadingSpinner size="lg" className="py-10" />}><Sidebar /></Suspense>
        </div>
        <AdBanner position="bottom" variant="horizontal" />
      </div>
    </>
  );
}
