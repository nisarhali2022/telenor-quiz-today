import { unstable_cache } from 'next/cache'
import {
  selectLatestNewsPosts,
  selectRandomPosts,
} from './latestNewsSelection.js'

const CACHE_SECONDS = 3600

const selectCachedLatestNews = unstable_cache(
  async (posts, limit) => selectLatestNewsPosts(posts, limit),
  ['homepage-latest-news-selection'],
  {
    revalidate: CACHE_SECONDS,
    tags: ['cms', 'latest-news-selection'],
  }
)

const selectCachedPopularPosts = unstable_cache(
  async (posts, limit) => selectRandomPosts(posts, limit),
  ['sidebar-popular-post-selection'],
  {
    revalidate: CACHE_SECONDS,
    tags: ['cms', 'sidebar-post-selection'],
  }
)

export async function getCachedLatestNewsPosts(posts = [], limit = 6) {
  return selectCachedLatestNews(posts, limit)
}

export async function getCachedPopularPosts(posts = [], limit = 5) {
  return selectCachedPopularPosts(posts, limit)
}
