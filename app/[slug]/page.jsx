import { notFound, permanentRedirect } from 'next/navigation';
import { Suspense } from 'react';
import {
  getCategoryBySlug,
  getPageBySlug,
  getPostsByCategory,
} from '@/lib/cms';
import { LEGACY_HOME_REDIRECT_SLUGS, SITE_CONFIG } from '@/lib/constants';
import CategoryArchiveLayout from '@/components/posts/CategoryArchiveLayout';
import Sidebar from '@/components/layout/Sidebar';
import Pagination from '@/components/navigation/Pagination';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import AdBanner from '@/components/ads/AdBanner';
import AdInFeed from '@/components/ads/AdInFeed';
import SideRailAds from '@/components/ads/SideRailAds';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

import LegalPage from '@/components/legal/LegalPage';
import {
  truncateText,
} from '@/lib/utils';
import {
  buildMetadata,
  canonicalPath,
  getCategoryDescription,
  getCmsMetadata,
  isInvalidArchivePage,
  parsePageNumber,
} from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  if (LEGACY_HOME_REDIRECT_SLUGS.includes(slug)) {
    return buildMetadata({
      title: SITE_CONFIG.siteName,
      description: SITE_CONFIG.description,
      path: '/',
    });
  }

  const resolvedSearch = await searchParams;
  const currentPage = parsePageNumber(resolvedSearch?.page) || 1;
  
  // 1. Is it a category?
  const category = await getCategoryBySlug(slug);
  if (category) {
    const title =
      currentPage > 1
        ? `${category.name} Archives - Page ${currentPage}`
        : `${category.name} Archives`;
    const description = getCategoryDescription(category);
    return buildMetadata({
      title,
      description,
      path: `/${slug}`,
      page: currentPage,
    });
  }

  // 2. Is it a page?
  const page = await getPageBySlug(slug);
  if (page) {
    const yoast = page.yoast_head_json;
    const cmsMetadata = getCmsMetadata(page);
    const title = yoast?.title || page.title?.rendered;
    const description =
      yoast?.description ||
      truncateText(page.excerpt?.rendered || page.content?.rendered || '', 160);
    const imageUrl =
      cmsMetadata.image ||
      page._embedded?.['wp:featuredmedia']?.[0]?.source_url ||
      `${SITE_CONFIG.siteUrl}${SITE_CONFIG.defaultOgImage}`;
    return buildMetadata({
      title,
      description,
      path: `/${slug}`,
      type: 'website',
      image: imageUrl,
      canonicalUrl: cmsMetadata.canonicalUrl,
      robots: cmsMetadata.robots,
      absoluteTitle: Boolean(yoast?.title),
    });
  }

  return { title: 'Not Found | ' + SITE_CONFIG.siteName };
}

export default async function SlugPage({ params, searchParams }) {
  const { slug } = await params;
  if (LEGACY_HOME_REDIRECT_SLUGS.includes(slug)) {
    permanentRedirect('/');
  }

  // 1. Check if Category
  const category = await getCategoryBySlug(slug);
  if (category) {
    const resolvedSearch = await searchParams;
    const currentPage = parsePageNumber(resolvedSearch?.page);
    if (!currentPage) notFound();
    const archive = await getPostsByCategory(category.id, currentPage, SITE_CONFIG.postsPerPage);
    if (isInvalidArchivePage(archive, currentPage)) notFound();
    const { posts, totalPages } = archive;
    const description = getCategoryDescription(category);

    const breadcrumbItems = [
      { label: 'Home', href: '/' },
      { label: category.name },
    ];

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumbs
          items={breadcrumbItems}
          currentPath={canonicalPath(`/${slug}`, currentPage)}
        />
        <div className="mb-6">
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-text-primary">{category.name}</h1>
          <p className="text-text-secondary mt-2 max-w-2xl">{description}</p>
          <p className="text-xs text-text-secondary mt-1">{category.count} post{category.count !== 1 ? 's' : ''}</p>
        </div>
        <AdBanner position="top" />
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8">
          <section>
            <CategoryArchiveLayout
              posts={posts}
              currentPage={currentPage}
              inFeedAd={
                <AdInFeed placementKey={`category-${slug}-page-${currentPage}`} />
              }
            />
            <Pagination currentPage={currentPage} totalPages={totalPages} basePath={`/${slug}`} />
          </section>
          <Suspense fallback={<LoadingSpinner size="lg" className="py-10" />}>
            <Sidebar />
          </Suspense>
        </div>
        <AdBanner position="bottom" variant="horizontal" />
        <SideRailAds placementKey={`category-${slug}-${currentPage}`} />
      </div>
    );
  }

  // 2. Check if Page
  const page = await getPageBySlug(slug);
  if (page) {
    return <LegalPage slug={slug} fallbackTitle="Page" page={page} showLastUpdated={false} />;
  }

  notFound();
}
