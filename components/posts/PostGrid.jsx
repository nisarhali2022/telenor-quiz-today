import { Fragment } from 'react';
import PostCard from './PostCard';

export default function PostGrid({ posts, showDate = true, inFeedAd = null }) {
  if (!posts || posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-2xl mb-2">📭</p>
        <p className="text-text-secondary text-lg">No posts found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {posts.map((post, index) => (
        <Fragment key={post.id}>
          <PostCard post={post} showDate={showDate} />
          {inFeedAd && posts.length >= 5 && index === 3 ? (
            <div className="sm:col-span-2">{inFeedAd}</div>
          ) : null}
        </Fragment>
      ))}
    </div>
  );
}
