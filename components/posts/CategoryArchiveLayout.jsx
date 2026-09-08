import { Fragment } from 'react'
import Link from 'next/link'
import FeaturedImage from './FeaturedImage'
import PostMeta from './PostMeta'
import { getExcerpt, getFirstCategory } from '@/lib/utils'
import { splitCategoryArchivePosts } from '@/lib/categoryArchive'

function getPostPath(post) {
  const categorySlug = getFirstCategory(post)?.slug || 'uncategorized'
  return `/${categorySlug}/${post.slug}`
}

function ReadMoreLink({ post }) {
  return (
    <Link
      href={getPostPath(post)}
      className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      Read More
      <svg
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5l7 7-7 7"
        />
      </svg>
    </Link>
  )
}

function FeaturedPostCard({ post }) {
  const path = getPostPath(post)

  return (
    <article className="card group overflow-hidden">
      <Link
        href={path}
        className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <div className="relative aspect-[16/8] w-full overflow-hidden">
          <FeaturedImage
            post={post}
            priority
            fill
            className="transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 1023px) 100vw, 864px"
            quality={70}
          />
        </div>
      </Link>

      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <PostMeta
          post={post}
          showAuthor={false}
          showDate={false}
          size="small"
        />
        <Link
          href={path}
          className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <h2
            className="font-heading text-xl font-bold leading-snug text-text-primary transition-colors group-hover:text-primary sm:text-2xl"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
        </Link>
        <p className="line-clamp-3 leading-relaxed text-text-secondary">
          {getExcerpt(post, 190)}
        </p>
        <ReadMoreLink post={post} />
      </div>
    </article>
  )
}

function HighlightPostCard({ post }) {
  const path = getPostPath(post)

  return (
    <article className="card group flex h-full flex-col overflow-hidden">
      <Link
        href={path}
        className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <FeaturedImage
            post={post}
            fill
            className="transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 33vw, 275px"
            quality={60}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <PostMeta
          post={post}
          showAuthor={false}
          showDate={false}
          size="small"
        />
        <Link
          href={path}
          className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <h2
            className="line-clamp-3 font-heading text-base font-bold leading-snug text-text-primary transition-colors group-hover:text-primary"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
        </Link>
      </div>
    </article>
  )
}

function FeedPostCard({ post }) {
  const path = getPostPath(post)

  return (
    <article className="card group grid min-w-0 grid-cols-[120px_minmax(0,1fr)] overflow-hidden sm:grid-cols-[220px_minmax(0,1fr)]">
      <Link
        href={path}
        className="block h-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      >
        <div className="relative h-full min-h-[145px] w-full overflow-hidden sm:min-h-[180px]">
          <FeaturedImage
            post={post}
            fill
            className="transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 639px) 120px, 220px"
            quality={60}
          />
        </div>
      </Link>

      <div className="flex min-w-0 flex-col gap-2 p-3 sm:gap-3 sm:p-5">
        <PostMeta
          post={post}
          showAuthor={false}
          showDate={false}
          size="small"
        />
        <Link
          href={path}
          className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <h2
            className="line-clamp-3 font-heading text-base font-bold leading-snug text-text-primary transition-colors group-hover:text-primary sm:text-lg"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
        </Link>
        <p className="hidden line-clamp-2 leading-relaxed text-text-secondary sm:block">
          {getExcerpt(post, 130)}
        </p>
        <ReadMoreLink post={post} />
      </div>
    </article>
  )
}

export default function CategoryArchiveLayout({
  posts,
  currentPage = 1,
  inFeedAd = null,
}) {
  const { featuredPost, highlightPosts, feedPosts } =
    splitCategoryArchivePosts(posts, currentPage)

  if (!posts || posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg text-text-secondary">No posts found.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {featuredPost && <FeaturedPostCard post={featuredPost} />}

      {highlightPosts.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {highlightPosts.map((post) => (
            <HighlightPostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {currentPage === 1 && feedPosts.length > 0 && inFeedAd ? inFeedAd : null}

      {feedPosts.length > 0 && (
        <div className="space-y-5">
          {feedPosts.map((post, index) => (
            <Fragment key={post.id}>
              <FeedPostCard post={post} />
              {currentPage > 1 &&
              feedPosts.length >= 5 &&
              index === 3 &&
              inFeedAd
                ? inFeedAd
                : null}
            </Fragment>
          ))}
        </div>
      )}
    </div>
  )
}
