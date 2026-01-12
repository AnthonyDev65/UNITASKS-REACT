import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Post, Comment } from '@/types';
import { usePosts } from '@/hooks/usePosts';
import { useAuth } from '@/hooks/useAuth';
import { useEvents } from '@/hooks/useEvents';
import { useComments } from '@/hooks/useComments';
import { useSavedPosts } from '@/hooks/useSavedPosts';

interface PostCardProps {
  post: Post;
}

// Función para formatear tiempo abreviado
const formatTimeAbbreviated = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffDays / 7);

  if (diffMins < 1) return 'ahora';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  if (diffWeeks < 4) return `${diffWeeks}sem`;
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
};

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const [liked, setLiked] = useState(post.is_liked || false);
  const [likes, setLikes] = useState(post.likes_count || 0);
  const [likingLoading, setLikingLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentsCount, setCommentsCount] = useState(post.comments_count || 0);
  const [isSaved, setIsSaved] = useState(false);
  const [savingLoading, setSavingLoading] = useState(false);
  
  const { likePost, unlikePost } = usePosts();
  const { formatEventDate } = useEvents();
  const { user, profile } = useAuth();
  const { loadComments, addComment, getCommentsForPost, isLoadingComments } = useComments();
  const { isPostSaved, toggleSavePost, loadSavedPostIds } = useSavedPosts();

  const timeAgo = formatTimeAbbreviated(new Date(post.created_at));
  const comments = getCommentsForPost(post.id);
  const loadingComments = isLoadingComments(post.id);

  // Cargar estado de guardado al montar
  useEffect(() => {
    loadSavedPostIds();
  }, []);

  // Actualizar estado de guardado cuando cambie
  useEffect(() => {
    setIsSaved(isPostSaved(post.id));
  }, [isPostSaved, post.id]);

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const handleLike = async () => {
    if (!user || likingLoading) return;
    
    setLikingLoading(true);
    const wasLiked = liked;
    const previousLikes = likes;
    
    // Optimistic update
    setLiked(!liked);
    setLikes(liked ? likes - 1 : likes + 1);
    
    try {
      if (liked) {
        await unlikePost(post.id);
      } else {
        await likePost(post.id);
      }
    } catch (error) {
      // Revert on error
      setLiked(wasLiked);
      setLikes(previousLikes);
    } finally {
      setLikingLoading(false);
    }
  };

  const handleToggleComments = async () => {
    if (!showComments) {
      // Cargar comentarios al abrir
      await loadComments(post.id);
    }
    setShowComments(!showComments);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submittingComment) return;

    setSubmittingComment(true);
    try {
      await addComment(post.id, newComment);
      setNewComment('');
      setCommentsCount(prev => prev + 1);
    } catch (error) {
      // Error handled in hook
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleToggleSave = async () => {
    if (!user || savingLoading) return;

    setSavingLoading(true);
    const wasSaved = isSaved;
    
    // Optimistic update
    setIsSaved(!isSaved);

    try {
      await toggleSavePost(post.id);
    } catch (error) {
      // Revert on error
      setIsSaved(wasSaved);
    } finally {
      setSavingLoading(false);
    }
  };

  // Si es un evento, obtener información de fecha
  const eventInfo = post.is_event && post.event_date ? formatEventDate(post.event_date) : null;

  return (
    <article className="post-card fade-in">
      <div className="post-with-thread">
        {/* Avatar Column */}
        <div className="post-thread-line">
          <Link to={`/user/${post.user_id}`} className="avatar">
            {post.author?.avatar_url ? (
              <img src={post.author.avatar_url} alt={post.author.username} />
            ) : (
              <span>{getInitials(post.author?.username || '')}</span>
            )}
          </Link>
        </div>

        {/* Content Area */}
        <div className="post-content-area">
          {/* Header */}
          <div className="post-header">
            <div className="flex items-center gap-1 flex-wrap">
              <Link 
                to={`/user/${post.user_id}`}
                className="post-author-name hover:underline"
              >
                {post.author?.username || 'Usuario'}
              </Link>
              <span className="text-[var(--text-muted)]">{timeAgo}</span>
              {post.group && (
                <>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="post-group-name">{post.group.name}</span>
                </>
              )}
              {post.is_event && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--accent-primary)] bg-opacity-10 text-white text-xs font-medium ml-1">
                  <i className="ri-calendar-event-line"></i>
                  Evento
                </span>
              )}
            </div>
          </div>

          {/* Event Header (if it's an event) */}
          {post.is_event && post.event_title && (
            <div className="mb-3">
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">
                {post.event_title}
              </h3>
              {eventInfo && (
                <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
                  <div className="flex items-center gap-1">
                    <i className="ri-calendar-line text-[var(--accent-primary)]"></i>
                    <span>{eventInfo.dateFormatted}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <i className="ri-time-line text-[var(--accent-primary)]"></i>
                    <span>{eventInfo.timeFormatted}</span>
                  </div>
                  {post.event_location && (
                    <div className="flex items-center gap-1">
                      <i className="ri-map-pin-line text-[var(--accent-primary)]"></i>
                      <span>{post.event_location}</span>
                    </div>
                  )}
                  <div className={`flex items-center gap-1 font-medium ${eventInfo.isPast ? 'text-[var(--text-muted)]' : 'text-[var(--accent-primary)]'}`}>
                    <i className={eventInfo.isPast ? 'ri-time-line' : 'ri-calendar-check-line'}></i>
                    <span>{eventInfo.daysText}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Content */}
          <div className="post-content">
            {post.is_event && post.event_description ? post.event_description : post.content}
          </div>

          {/* Image */}
          {post.image_url && (
            <div className="mb-4 rounded-xl overflow-hidden">
              <img 
                src={post.image_url} 
                alt="Post image" 
                className="w-full max-h-96 object-cover"
              />
            </div>
          )}

          {/* Actions */}
          <div className="post-actions">
            <button 
              className={`post-action ${liked ? 'liked' : ''}`}
              onClick={handleLike}
              disabled={likingLoading}
            >
              <i className={liked ? 'ri-heart-fill' : 'ri-heart-line'}></i>
              <span>{likes > 0 ? likes : ''}</span>
            </button>
            
            <button 
              className={`post-action ${showComments ? 'active' : ''}`}
              onClick={handleToggleComments}
            >
              <i className="ri-chat-1-line"></i>
              <span>{commentsCount > 0 ? commentsCount : ''}</span>
            </button>
            
            <button className="post-action">
              <i className="ri-share-forward-line"></i>
            </button>
            
            <button 
              className={`post-action ${isSaved ? 'saved' : ''}`}
              onClick={handleToggleSave}
              disabled={savingLoading}
            >
              <i className={isSaved ? 'ri-bookmark-fill' : 'ri-bookmark-line'}></i>
            </button>
          </div>

          {/* Comments Section */}
          {showComments && (
            <div className="comments-section">
              {/* Comment Input */}
              <form onSubmit={handleSubmitComment} className="comment-input-wrapper">
                <div className="avatar-sm">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.username} />
                  ) : (
                    <span>{getInitials(profile?.username || user?.email || '')}</span>
                  )}
                </div>
                <input
                  type="text"
                  className="comment-input"
                  placeholder="Escribe un comentario..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  maxLength={500}
                />
                <button 
                  type="submit" 
                  className="comment-submit-btn"
                  disabled={!newComment.trim() || submittingComment}
                >
                  {submittingComment ? (
                    <i className="ri-loader-4-line animate-spin"></i>
                  ) : (
                    <i className="ri-send-plane-fill"></i>
                  )}
                </button>
              </form>

              {/* Comments List */}
              {loadingComments ? (
                <div className="comments-loading">
                  <i className="ri-loader-4-line animate-spin"></i>
                  <span>Cargando comentarios...</span>
                </div>
              ) : comments.length > 0 ? (
                <div className="comments-list">
                  {comments.map((comment) => (
                    <CommentItem 
                      key={comment.id} 
                      comment={comment} 
                      currentUserId={user?.id}
                      getInitials={getInitials}
                    />
                  ))}
                </div>
              ) : (
                <div className="comments-empty">
                  <span>No hay comentarios aún. ¡Sé el primero!</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

// Componente para cada comentario (estilo thread)
interface CommentItemProps {
  comment: Comment;
  currentUserId?: string;
  getInitials: (name: string) => string;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, currentUserId, getInitials }) => {
  const timeAgo = formatTimeAbbreviated(new Date(comment.created_at));
  const isOwner = currentUserId === comment.user_id;

  return (
    <div className="comment-item">
      <div className="comment-thread-line">
        <Link to={`/user/${comment.user_id}`} className="avatar-sm">
          {comment.author?.avatar_url ? (
            <img src={comment.author.avatar_url} alt={comment.author.username} />
          ) : (
            <span>{getInitials(comment.author?.username || '')}</span>
          )}
        </Link>
      </div>
      <div className="comment-content-area">
        <div className="comment-header">
          <Link 
            to={`/user/${comment.user_id}`}
            className="comment-author hover:underline"
          >
            {comment.author?.username || 'Usuario'}
          </Link>
          <span className="comment-time">{timeAgo}</span>
        </div>
        <div className="comment-text">{comment.content}</div>
        <div className="comment-actions">
          <button className="comment-action-btn">
            <i className="ri-heart-line"></i>
          </button>
          <button className="comment-action-btn">
            <i className="ri-reply-line"></i>
          </button>
          {isOwner && (
            <button className="comment-action-btn text-[var(--accent-red)]">
              <i className="ri-delete-bin-line"></i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};