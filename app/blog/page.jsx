import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getPosts } from '@/lib/cms';
import { BLOG_FILTERS, SITE_CONFIG } from '@/lib/constants';
import BlogFilters from '@/components/posts/BlogFilters';
import PostGrid from '@/components/posts/PostGrid';
import Sidebar from '@/components/layout/Sidebar';
import Pagination from '@/components/navigation/Pagination';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import {
  buildMetadata,
  canonicalPath,
  isInvalidArchivePage,
  parsePageNumber,
} from '@/lib/seo';

export const revalidate = 3600;

// /blog?category=tech shows only that topic. Unknown values show every post.
function getActiveFilter(searchParams) {
  return BLOG_FILTERS.find(({ slug }) => slug === searchParams?.category) || null;
}

export async function generateMetadata({ searchParams }) {
  const resolvedSearch = await searchParams;
  const currentPage = parsePageNumber(resolvedSearch?.page) || 1;
  const filter = getActiveFilter(resolvedSearch);
  const name = filter ? `${filter.label} Blog` : 'Blog';
  const title = currentPage > 1 ? `${name} - Page ${currentPage}` : name;
  const description = `Read the latest news and articles on ${SITE_CONFIG.name}`;

  return buildMetadata({
    title,
    description,
    // A filtered list repeats the category page, so point Google to that page.
    path: filter ? `/${filter.slug}` : '/blog',
    page: currentPage,
  });
}

export default async function BlogPage({ searchParams }) {
  const resolvedSearch = await searchParams;
  const currentPage = parsePageNumber(resolvedSearch?.page);
  if (!currentPage) notFound();
  const filter = getActiveFilter(resolvedSearch);
  const query = filter ? { category: filter.slug } : {};

  // Fetch all posts (excluding the daily quiz if desired)
  const archive = await getPosts({
    page: currentPage,
    perPage: SITE_CONFIG.postsPerPage,
    categorySlug: filter?.slug,
    excludeSlugs: ['daily-quiz'],
  });
  if (isInvalidArchivePage(archive, currentPage)) notFound();
  const { posts, totalPages } = archive;

  const breadcrumbItems = [
    { label: 'Home', href: '/' },
    ...(filter
      ? [{ label: 'Blog', href: '/blog' }, { label: filter.label }]
      : [{ label: 'Blog' }]),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Breadcrumbs
        items={breadcrumbItems}
        currentPath={canonicalPath('/blog', currentPage, query)}
      />

      {/* Header */}
      <div className="mb-6">
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-text-primary">
          Our Blog
        </h1>
        <p className="text-text-secondary mt-2 max-w-2xl">
          Latest news, updates, and articles.
        </p>
        <BlogFilters active={filter?.slug || null} />
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8">
        <section>
          <PostGrid
            posts={posts}
            showDate={false}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/blog"
            query={query}
          />
        </section>

        <Suspense fallback={<LoadingSpinner size="lg" className="py-10" />}>
          <Sidebar />
        </Suspense>
      </div>
    </div>
  );
}
