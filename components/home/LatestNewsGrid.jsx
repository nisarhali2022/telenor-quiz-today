import Link from 'next/link';
import Image from 'next/image';
import {
  getCategoryColor,
  getFeaturedImageAlt,
  getFeaturedImageUrl,
  isCmsMediaUrl,
} from '@/lib/utils';
import { createHomepageAnchorId } from '@/lib/homeAnchors';
import { LATEST_NEWS_HEADING } from '@/lib/homeHeadings';
import SupabaseImage from '@/components/ui/SupabaseImage';

function NewsCard({ post, variant = 'standard', className = '' }) {
  const img = getFeaturedImageUrl(post, 'medium_large');
  const category = post._embedded?.['wp:term']?.[0]?.[0] || null;
  const categorySlug = category?.slug || 'uncategorized';
  const isLead = variant === 'lead';
  const imageSizes = isLead
    ? '(max-width: 1023px) 100vw, 570px'
    : '(max-width: 1023px) 100vw, 273px';

  return (
    <Link
      href={`/${categorySlug}/${post.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white shadow-sm transition-shadow duration-200 hover:shadow-md ${className}`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-surface">
        {img ? (
          isCmsMediaUrl(img) ? (
            <SupabaseImage
              src={img}
              alt={getFeaturedImageAlt(post)}
              fill
              width={640}
              height={360}
              widths={[320, 400, 640]}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes={imageSizes}
              quality={60}
            />
          ) : (
            <Image
              src={img}
              alt={getFeaturedImageAlt(post)}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes={imageSizes}
              quality={60}
            />
          )
        ) : (
          <div
            className={`h-full w-full ${getCategoryColor(category?.slug || 'default')}`}
          />
        )}
        {category && (
          <span
            className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-semibold text-white ${getCategoryColor(category.slug)}`}
          >
            {category.name}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4">
        <h3
          className={`line-clamp-2 font-heading font-bold leading-snug text-text-primary transition-colors group-hover:text-accent ${
            isLead ? 'text-lg' : 'text-sm'
          }`}
          dangerouslySetInnerHTML={{ __html: post.title?.rendered }}
        />
      </div>
    </Link>
  );
}

export default function LatestNewsGrid({ posts, limit = 6, heading = LATEST_NEWS_HEADING }) {
  const visiblePosts = (posts || []).slice(0, limit);
  const leadPost = visiblePosts[0];
  const sidePosts = visiblePosts.slice(1, 3);
  const bottomPosts = visiblePosts.slice(3, 6);

  if (!posts?.length) return null;

  return (
    <section id={createHomepageAnchorId(heading)} className="my-8">
      <h2 className="font-heading font-bold text-xl text-text-primary mb-5 pb-2 border-b-2 border-accent inline-block">
        {heading}
      </h2>

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
          {leadPost && (
            <NewsCard
              post={leadPost}
              variant="lead"
              className="lg:col-span-2"
            />
          )}

          {sidePosts.length > 0 && (
            <div className="grid grid-cols-1 gap-5 lg:grid-rows-2">
              {sidePosts.map((post) => (
                <NewsCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>

        {bottomPosts.length > 0 && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {bottomPosts.map((post) => (
              <NewsCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/blog"
          className="inline-block px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded hover:bg-[#2a5298] transition-colors"
        >
          Explore Today Top News &amp; Blog - Click Here
        </Link>
      </div>
    </section>
  );
}
