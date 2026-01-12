import React from 'react';
import { Post } from '@/types';
import { PostCard } from './PostCard';
import { LoadingSpinner } from '@/components/UI/LoadingSpinner';

interface PostFeedProps {
  posts: Post[];
  loading: boolean;
  onComment?: (postId: string) => void;
}

export const PostFeed: React.FC<PostFeedProps> = ({
  posts,
  loading,
  onComment,
}) => {
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="card p-8 text-center">
        <i className="ri-file-text-line text-4xl text-[var(--text-muted)] mb-4" />
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
          No hay publicaciones
        </h3>
        <p className="text-[var(--text-muted)]">
          Sé el primero en compartir algo con tu grupo
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onComment={onComment}
        />
      ))}
    </div>
  );
};