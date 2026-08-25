import { unstable_cache } from 'next/cache'
import { selectRandomPosts } from './latestNewsSelection.js'

const CACHE_SECONDS = 3600

const selectCachedPopularPosts = unstable_cache(
  async (posts, limit) => selectRandomPosts(posts, limit),
  ['sidebar-popular-post-selection'],
  {
    revalidate: CACHE_SECONDS,
    tags: ['cms', 'sidebar-post-selection'],
  }
)

export async function getCachedPopularPosts(posts = [], limit = 5) {
  return selectCachedPopularPosts(posts, limit)
}
