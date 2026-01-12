import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { useGroups } from '@/hooks/useGroups';
import { useLikedPosts } from '@/hooks/useLikedPosts';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import { PostCard } from '@/components/Posts/PostCard';

export const ProfilePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'posts' | 'likes' | 'groups'>('posts');
  
  const { user, profile } = useAuth();
  const { posts, loadPosts } = usePosts();
  const { groups, loadGroups } = useGroups();
  const { likedPosts, loading: likesLoading, loadLikedPosts } = useLikedPosts();

  const userPosts = posts.filter(p => p.user_id === user?.id);

  useEffect(() => {
    // Cargar datos iniciales
    loadPosts();
    loadGroups();
  }, []);

  useEffect(() => {
    // Cargar posts con like cuando se selecciona la tab
    if (activeTab === 'likes') {
      loadLikedPosts();
    }
  }, [activeTab, loadLikedPosts]);

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Profile Header */}
        <div className="card mb-6">
          {/* Cover */}
          <div className="h-32 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] rounded-t-lg relative">
            {/* Avatar */}
            <div className="absolute -bottom-12 left-6">
              <div className="w-24 h-24 rounded-full border-4 border-[var(--bg-secondary)] bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white text-2xl font-bold">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.username} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span>{getInitials(profile?.username || user?.email || '')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="pt-16 px-6 pb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-[var(--text-primary)]">
                  {profile?.username || 'Usuario'}
                </h1>
                <p className="text-[var(--text-muted)]">@{profile?.username?.toLowerCase() || 'usuario'}</p>
              </div>
              <button className="btn-secondary">
                <i className="ri-edit-line mr-2"></i>
                Editar perfil
              </button>
            </div>

            {profile?.bio && (
              <p className="text-[var(--text-secondary)] mb-4">{profile.bio}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-[var(--text-muted)] mb-4">
              {profile?.location && (
                <span className="flex items-center gap-1">
                  <i className="ri-map-pin-line"></i>
                  {profile.location}
                </span>
              )}
              {profile?.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[var(--accent-primary)] hover:underline">
                  <i className="ri-link"></i>
                  {profile.website}
                </a>
              )}
              <span className="flex items-center gap-1">
                <i className="ri-calendar-line"></i>
                Se unió en {formatDate(profile?.created_at || new Date().toISOString())}
              </span>
            </div>

            {/* Stats */}
            <div className="flex gap-6">
              <div className="cursor-pointer hover:underline">
                <span className="font-bold text-[var(--text-primary)]">{userPosts.length}</span>
                <span className="text-[var(--text-muted)] ml-1">publicaciones</span>
              </div>
              <div 
                className="cursor-pointer hover:underline"
                onClick={() => setActiveTab('likes')}
              >
                <span className="font-bold text-[var(--text-primary)]">{likedPosts.length}</span>
                <span className="text-[var(--text-muted)] ml-1">me gusta</span>
              </div>
              <div className="cursor-pointer hover:underline">
                <span className="font-bold text-[var(--text-primary)]">{groups.length}</span>
                <span className="text-[var(--text-muted)] ml-1">grupos</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-t border-[var(--border-primary)]">
            <button
              className={`flex-1 py-4 text-center font-semibold transition-colors border-t-2 -mb-px ${
                activeTab === 'posts'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
              onClick={() => setActiveTab('posts')}
            >
              Publicaciones
            </button>
            <button
              className={`flex-1 py-4 text-center font-semibold transition-colors border-t-2 -mb-px ${
                activeTab === 'likes'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
              onClick={() => setActiveTab('likes')}
            >
              Me gusta
            </button>
            <button
              className={`flex-1 py-4 text-center font-semibold transition-colors border-t-2 -mb-px ${
                activeTab === 'groups'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
              onClick={() => setActiveTab('groups')}
            >
              Grupos
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'posts' && (
          <div>
            {userPosts.length > 0 ? (
              <div className="thread-wrapper">
                {userPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <i className="ri-file-text-line text-4xl text-[var(--text-muted)] mb-4"></i>
                <h3 className="font-medium text-[var(--text-primary)] mb-2">Sin publicaciones</h3>
                <p className="text-[var(--text-muted)] text-sm">Aún no has publicado nada</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'likes' && (
          <div>
            {likesLoading ? (
              <div className="card p-8 text-center">
                <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
                <p className="text-[var(--text-muted)] mt-2">Cargando publicaciones...</p>
              </div>
            ) : likedPosts.length > 0 ? (
              <div className="thread-wrapper">
                {likedPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <i className="ri-heart-line text-4xl text-[var(--text-muted)] mb-4"></i>
                <h3 className="font-medium text-[var(--text-primary)] mb-2">Sin me gusta</h3>
                <p className="text-[var(--text-muted)] text-sm">Las publicaciones que te gusten aparecerán aquí</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'groups' && (
          <div>
            {groups.length > 0 ? (
              <div className="space-y-3">
                {groups.map((group) => (
                  <Link key={group.id} to={`/groups/${group.id}`} className="card p-4 flex items-center gap-4 hover:bg-[var(--bg-tertiary)] transition-colors">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white font-bold">
                      {group.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-[var(--text-primary)] truncate">{group.name}</h3>
                      <p className="text-sm text-[var(--text-muted)]">Código: {group.code}</p>
                    </div>
                    <i className="ri-arrow-right-s-line text-xl text-[var(--text-muted)]"></i>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <i className="ri-team-line text-4xl text-[var(--text-muted)] mb-4"></i>
                <h3 className="font-medium text-[var(--text-primary)] mb-2">Sin grupos</h3>
                <p className="text-[var(--text-muted)] text-sm mb-4">Únete a un grupo para colaborar</p>
                <Link to="/groups" className="btn-primary">
                  Explorar grupos
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <MobileNav />
    </div>
  );
};