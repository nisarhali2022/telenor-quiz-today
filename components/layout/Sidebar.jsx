import { getCategories, getLatestPosts } from '@/lib/cms'
import CategoryList from '@/components/widgets/CategoryList'
import RecentPosts from '@/components/widgets/RecentPosts'
import PopularPosts from '@/components/widgets/PopularPosts'
import { getCachedPopularPosts } from '@/lib/cachedPostSelections'

const POST_CANDIDATE_LIMIT = 30
const RECENT_POST_LIMIT = 5

export default async function Sidebar() {
  const [postCandidates, categories] = await Promise.all([
    getLatestPosts(POST_CANDIDATE_LIMIT),
    getCategories(),
  ])
  const recentPosts = postCandidates.slice(0, RECENT_POST_LIMIT)
  const popularPostCandidates = postCandidates.slice(RECENT_POST_LIMIT)
  const popularPosts = await getCachedPopularPosts(
    popularPostCandidates,
    RECENT_POST_LIMIT
  )

  return (
    <aside className="render-deferred w-full self-start space-y-6 lg:sticky lg:top-28">
      {/* Recent Posts */}
      <div className="widget-box">
        <h3 className="section-title">Recent Posts</h3>
        <RecentPosts posts={recentPosts} />
      </div>
      {/* Popular Posts */}
      <div className="widget-box">
        <h3 className="section-title">Popular Posts</h3>
        <PopularPosts posts={popularPosts} />
      </div>

      {/* Categories */}
      <div className="widget-box">
        <h3 className="section-title">Categories</h3>
        <CategoryList categories={categories} />
      </div>


    </aside>
  )
}
