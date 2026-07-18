export function shufflePosts(posts, random = Math.random) {
  const shuffled = [...posts]

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

export function selectRandomPosts(posts, limit = 6, excludedPostIds = [], random = Math.random) {
  if (!Array.isArray(posts) || posts.length === 0) return []

  const safeLimit = Math.max(0, limit)
  const excludedIds = new Set(excludedPostIds.map((id) => String(id)))
  const candidates = posts.filter((post) => !excludedIds.has(String(post?.id)))

  return shufflePosts(candidates, random).slice(0, safeLimit)
}

export function selectLatestNewsPosts(posts, limit = 6, random = Math.random) {
  if (!Array.isArray(posts) || posts.length === 0) return []

  const safeLimit = Math.max(0, limit)
  const newestCount = Math.min(2, safeLimit, posts.length)
  const newestPosts = posts.slice(0, newestCount)
  const rotatingPosts = selectRandomPosts(
    posts.slice(newestCount),
    safeLimit - newestCount,
    [],
    random
  )

  return [...newestPosts, ...rotatingPosts]
}
