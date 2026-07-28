export function splitCategoryArchivePosts(posts = [], currentPage = 1) {
  const safePosts = Array.isArray(posts) ? posts : []

  if (currentPage !== 1) {
    return {
      featuredPost: null,
      highlightPosts: [],
      feedPosts: safePosts,
    }
  }

  return {
    featuredPost: safePosts[0] || null,
    highlightPosts: safePosts.slice(1, 4),
    feedPosts: safePosts.slice(4),
  }
}
