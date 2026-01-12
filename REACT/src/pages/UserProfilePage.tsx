import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { useFriends } from '@/hooks/useFriends';
import { useLikedPosts } from '@/hooks/useLikedPosts';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import { PostCard } from '@/components/Posts/PostCard';
import { FollowButton } from '@/components/Social/FollowButton';
import { supabase } from '@/services/supabase';
import { Profile, FollowRelationship } from '@/types';

export const UserProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const [activeTab, setActiveTab] = useState<'posts' | 'likes'>('posts');
  const [targetProfile, setTargetProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [relationship, setRelationship] = useState<FollowRelationship>({
    is_following: false,
    is_followed_by: false,
    are_friends: false
  });
  
  const { user } = useAuth();
  const { posts, loadPosts } = usePosts();
  const { stats, loadStats } = useFriends();
  const { likedPosts, loading: likesLoading } = useLikedPosts();

  // Verificar si es el perfil del usuario actual
  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    if (userId) {
      loadUserProfile();
      loadPosts();
      loadStats(userId);
    }
  }, [userId]);

  const loadUserProfile = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setTargetProfile(data);
    } catch (error: any) {
      console.error('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRelationshipChange = (newRelationship: FollowRelationship) => {
    setRelationship(newRelationship);
    // Recargar estadísticas cuando cambie la relación
    if (userId) {
      loadStats(userId);
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  };

  // Filtrar posts del usuario específico
  const userPosts = posts.filter(p => p.user_id === userId);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="card p-8 text-center">
            <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
            <p className="text-[var(--text-muted)] mt-2">Cargando perfil...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!targetProfile) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="card p-8 text-center">
            <i className="ri-user-line text-4xl text-[var(--text-muted)] mb-4"></i>
            <h3 className="font-medium text-[var(--text-primary)] mb-2">Usuario no encontrado</h3>
            <p className="text-[var(--text-muted)] text-sm mb-4">
              El perfil que buscas no existe o ha sido eliminado
            </p>
            <Link to="/dashboard" className="btn-primary">
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
                {targetProfile.avatar_url ? (
                  <img src={targetProfile.avatar_url} alt={targetProfile.username} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span>{getInitials(targetProfile.username || '')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="pt-16 px-6 pb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-[var(--text-primary)]">
                  {targetProfile.username || 'Usuario'}
                </h1>
                <p className="text-[var(--text-muted)]">@{targetProfile.username?.toLowerCase() || 'usuario'}</p>
                
                {/* Relationship Status */}
                {!isOwnProfile && (
                  <div className="flex gap-2 mt-2">
                    {relationship.are_friends && (
                      <span className="relationship-status friends">
                        <i className="ri-user-heart-fill"></i>
                        Amigos
                      </span>
                    )}
                    {relationship.is_followed_by && !relationship.are_friends && (
                      <span className="relationship-status follows-you">
                        <i className="ri-user-follow-fill"></i>
                        Te sigue
                      </span>
                    )}
                    {relationship.is_following && !relationship.are_friends && (
                      <span className="relationship-status following">
                        <i className="ri-user-add-fill"></i>
                        Siguiendo
                      </span>
                    )}
                  </div>
                )}
              </div>
              
              {/* Action Button */}
              {isOwnProfile ? (
                <Link to="/profile" className="btn-secondary">
                  <i className="ri-edit-line mr-2"></i>
                  Editar perfil
                </Link>
              ) : (
                <FollowButton 
                  targetUserId={userId!} 
                  targetUsername={targetProfile.username || 'Usuario'}
                  onRelationshipChange={handleRelationshipChange}
                />
              )}
            </div>

            {targetProfile.bio && (
              <p className="text-[var(--text-secondary)] mb-4">{targetProfile.bio}</p>
            )}

            <div className="flex flex-wrap gap-4 text-sm text-[var(--text-muted)] mb-4">
              {targetProfile.location && (
                <span className="flex items-center gap-1">
                  <i className="ri-map-pin-line"></i>
                  {targetProfile.location}
                </span>
              )}
              {targetProfile.website && (
                <a href={targetProfile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[var(--accent-primary)] hover:underline">
                  <i className="ri-link"></i>
                  {targetProfile.website}
                </a>
              )}
              <span className="flex items-center gap-1">
                <i className="ri-calendar-line"></i>
                Se unió en {formatDate(targetProfile.created_at)}
              </span>
            </div>

            {/* Stats */}
            <div className="flex gap-6">
              <div className="cursor-pointer hover:underline">
                <span className="font-bold text-[var(--text-primary)]">{userPosts.length}</span>
                <span className="text-[var(--text-muted)] ml-1">publicaciones</span>
              </div>
              <Link 
                to={`/friends?user=${userId}&tab=followers`}
                className="cursor-pointer hover:underline"
              >
                <span className="font-bold text-[var(--text-primary)]">{stats.followers_count}</span>
                <span className="text-[var(--text-muted)] ml-1">seguidores</span>
              </Link>
              <Link 
                to={`/friends?user=${userId}&tab=following`}
                className="cursor-pointer hover:underline"
              >
                <span className="font-bold text-[var(--text-primary)]">{stats.following_count}</span>
                <span className="text-[var(--text-muted)] ml-1">siguiendo</span>
              </Link>
              <Link 
                to={`/friends?user=${userId}&tab=friends`}
                className="cursor-pointer hover:underline"
              >
                <span className="font-bold text-[var(--text-primary)]">{stats.friends_count}</span>
                <span className="text-[var(--text-muted)] ml-1">amigos</span>
              </Link>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-t border-[var(--border-primary)]">
            <button
              className={`flex-1 py-4 text-center font-semibold transition-colors border-b-2 -mb-px ${
                activeTab === 'posts'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
              onClick={() => setActiveTab('posts')}
            >
              Publicaciones
            </button>
            {/* Solo mostrar tab de likes si es amigo o es el propio perfil */}
            {(isOwnProfile || relationship.are_friends) && (
              <button
                className={`flex-1 py-4 text-center font-semibold transition-colors border-b-2 -mb-px ${
                  activeTab === 'likes'
                    ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                }`}
                onClick={() => {
                  setActiveTab('likes');
                  if (!isOwnProfile) {
                    // Cargar likes del usuario específico (implementar si es necesario)
                  }
                }}
              >
                Me gusta
              </button>
            )}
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
                <p className="text-[var(--text-muted)] text-sm">
                  {isOwnProfile ? 'Aún no has publicado nada' : 'Este usuario no ha publicado nada aún'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'likes' && (isOwnProfile || relationship.are_friends) && (
          <div>
            {isOwnProfile ? (
              // Mostrar likes del usuario actual
              <>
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
              </>
            ) : (
              // Para amigos, mostrar mensaje de privacidad
              <div className="card p-8 text-center">
                <i className="ri-heart-line text-4xl text-[var(--text-muted)] mb-4"></i>
                <h3 className="font-medium text-[var(--text-primary)] mb-2">Contenido privado</h3>
                <p className="text-[var(--text-muted)] text-sm">
                  Los me gusta de {targetProfile.username} son privados
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <MobileNav />
    </div>
  );
};