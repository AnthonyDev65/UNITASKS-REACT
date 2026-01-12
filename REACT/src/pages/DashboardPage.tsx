import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { useGroups } from '@/hooks/useGroups';
import { useEvents } from '@/hooks/useEvents';
import { useActiveMembers } from '@/hooks/useActiveMembers';
import { useFriends } from '@/hooks/useFriends';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import { PostCard } from '@/components/Posts/PostCard';
import { CreatePostModal } from '@/components/Posts/CreatePostModal';
import { supabase } from '@/services/supabase';

export const DashboardPage: React.FC = () => {
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [userStats, setUserStats] = useState({ likesGiven: 0 });
  const hasLoaded = useRef(false);
  const location = useLocation();
  
  const { user, profile } = useAuth();
  const { posts, loading: postsLoading, loadPosts } = usePosts();
  const { groups, loadGroups } = useGroups();
  const { events, loadEvents, formatEventDate } = useEvents();
  const { activeFriends, loading: membersLoading, loadActiveFriends } = useActiveMembers();
  const { stats: friendStats, loadStats } = useFriends();

  useEffect(() => {
    if (!user || hasLoaded.current) return;
    hasLoaded.current = true;
    loadPosts();
    loadGroups();
    loadEvents('upcoming');
    loadActiveFriends();
    loadStats();
    loadUserStats();
  }, [user?.id]);

  const loadUserStats = async () => {
    if (!user) return;
    
    try {
      // Contar likes dados por el usuario
      const { count: likesGiven } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      setUserStats({ likesGiven: likesGiven || 0 });
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const formatLastActivity = (dateString: string) => {
    const now = new Date();
    const activityDate = new Date(dateString);
    const diffMs = now.getTime() - activityDate.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMinutes < 1) return 'Ahora';
    if (diffMinutes < 60) return `Hace ${diffMinutes}m`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays}d`;
    return 'Hace una semana';
  };

  const userPosts = posts.filter(p => p.user_id === user?.id);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      {/* Bento Grid Layout */}
      <div className="bento-grid">
        {/* Left Sidebar */}
        <aside className="bento-left space-y-4">
          {/* Profile Card */}
          <div className="card user-profile-card">
            <div className="user-profile-header">
              <div className="user-profile-avatar-wrapper">
                <div className="avatar avatar-lg">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.username} />
                  ) : (
                    <span>{getInitials(profile?.username || user?.email || '')}</span>
                  )}
                </div>
                <div className="user-online-indicator"></div>
              </div>
            </div>
            <div className="user-profile-info">
              <h2 className="user-profile-name">{profile?.username || 'Usuario'}</h2>
              <p className="user-profile-handle">@{profile?.username?.toLowerCase() || 'usuario'}</p>
              <p className="user-profile-bio">{profile?.bio || '¡Hola! Soy estudiante universitario 📚'}</p>
            </div>
            <div className="user-profile-stats">
              <div className="user-stat">
                <span className="user-stat-value">{groups.length}</span>
                <span className="user-stat-label">Grupos</span>
              </div>
              <div className="user-stat">
                <span className="user-stat-value">{userPosts.length}</span>
                <span className="user-stat-label">Posts</span>
              </div>
              <div className="user-stat">
                <span className="user-stat-value">{friendStats.friends_count}</span>
                <span className="user-stat-label">Amigos</span>
              </div>
            </div>
            <Link to="/profile" className="user-profile-btn">
              <i className="ri-user-line"></i>
              Ver mi perfil
            </Link>
          </div>

          {/* Navigation */}
          <div className="card p-3">
            <nav className="space-y-1">
              <Link to="/dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                <i className="ri-home-5-fill"></i>
                <span>Feed</span>
              </Link>
              <Link to="/friends" className={`nav-item ${location.pathname === '/friends' ? 'active' : ''}`}>
                <i className="ri-user-heart-line"></i>
                <span>Amigos</span>
              </Link>
              <Link to="/groups" className={`nav-item ${location.pathname === '/groups' ? 'active' : ''}`}>
                <i className="ri-team-line"></i>
                <span>Mis Grupos</span>
              </Link>
              <Link to="/events" className={`nav-item ${location.pathname === '/events' ? 'active' : ''}`}>
                <i className="ri-calendar-event-line"></i>
                <span>Eventos</span>
              </Link>
              <Link to="/saved" className={`nav-item ${location.pathname === '/saved' ? 'active' : ''}`}>
                <i className="ri-bookmark-line"></i>
                <span>Guardados</span>
              </Link>
            </nav>
          </div>
        </aside>

        {/* Center Content */}
        <main className="bento-center">
          {/* Create Post Box */}
          <div className="create-post-box">
            <div className="create-post-input">
              <div className="avatar">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.username} />
                ) : (
                  <span>{getInitials(profile?.username || user?.email || '')}</span>
                )}
              </div>
              <input
                type="text"
                placeholder="¿Qué estás pensando?"
                onClick={() => setShowCreatePost(true)}
                readOnly
              />
              <button className="btn-primary px-6" onClick={() => setShowCreatePost(true)}>
                Publicar
              </button>
            </div>
            <div className="create-post-actions">
              <div className="create-post-options">
                <button className="create-option image" onClick={() => setShowCreatePost(true)}>
                  <i className="ri-image-line"></i>
                  <span className="hidden sm:inline">Imagen</span>
                </button>
                <button className="create-option event" onClick={() => setShowCreatePost(true)}>
                  <i className="ri-calendar-line"></i>
                  <span className="hidden sm:inline">Evento</span>
                </button>
              </div>
            </div>
          </div>

          {/* Posts Feed */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-lg text-[var(--text-primary)]">Feed de Publicaciones</h2>
              <button 
                className="btn-icon" 
                title="Actualizar feed"
                onClick={() => loadPosts()}
              >
                <i className={`ri-refresh-line text-lg ${postsLoading ? 'animate-spin' : ''}`}></i>
              </button>
            </div>

            {/* Loading State */}
            {postsLoading && posts.length === 0 && (
              <div className="card p-8 text-center">
                <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
                <p className="text-[var(--text-muted)] mt-2">Cargando publicaciones...</p>
              </div>
            )}

            {/* Empty State */}
            {!postsLoading && posts.length === 0 && (
              <div className="card p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center">
                  <i className="ri-chat-smile-2-line text-3xl text-[var(--text-muted)]"></i>
                </div>
                <h3 className="font-medium text-[var(--text-primary)] mb-2">No hay publicaciones aún</h3>
                <p className="text-[var(--text-muted)] text-sm">Únete a grupos para ver publicaciones en tu feed</p>
              </div>
            )}

            {/* Posts Container - Threads Style */}
            {posts.length > 0 && (
              <div className="thread-wrapper">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="bento-right space-y-4">
          {/* Quick Stats */}
          <div className="card p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-[var(--text-primary)]">
              <i className="ri-bar-chart-box-line text-[var(--accent-primary)]"></i>
              Estadísticas
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-tertiary)]">
                <div className="flex items-center gap-3">
                  <i className="ri-chat-1-line text-[var(--accent-blue)]"></i>
                  <span className="text-sm text-[var(--text-primary)]">Mis Posts</span>
                </div>
                <span className="font-semibold text-[var(--text-primary)]">{userPosts.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-tertiary)]">
                <div className="flex items-center gap-3">
                  <i className="ri-heart-line text-[var(--accent-red)]"></i>
                  <span className="text-sm text-[var(--text-primary)]">Likes dados</span>
                </div>
                <span className="font-semibold text-[var(--text-primary)]">{userStats.likesGiven}</span>
              </div>
            </div>
          </div>

          {/* Active Friends */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2 text-[var(--text-primary)]">
                <i className="ri-user-heart-line text-[var(--accent-primary)]"></i>
                Amigos
              </h3>
              <button 
                className="text-xs text-[var(--accent-primary)] hover:underline"
                onClick={loadActiveFriends}
                disabled={membersLoading}
              >
                {membersLoading ? 'Cargando...' : 'Actualizar'}
              </button>
            </div>
            
            {membersLoading ? (
              <div className="active-members-loading">
                <i className="ri-loader-4-line"></i>
              </div>
            ) : activeFriends.length > 0 ? (
              <div className="space-y-2">
                {activeFriends.map((friend) => (
                  <Link
                    key={friend.id}
                    to={`/user/${friend.id}`}
                    className="active-member-item"
                  >
                    <div className="active-member-avatar">
                      <div className="avatar">
                        {friend.avatar_url ? (
                          <img 
                            src={friend.avatar_url} 
                            alt={friend.username}
                          />
                        ) : (
                          <span>{getInitials(friend.username)}</span>
                        )}
                      </div>
                      {friend.is_online ? (
                        <div className="active-member-status"></div>
                      ) : (
                        <div className="active-member-status" style={{ backgroundColor: 'var(--text-muted)' }}></div>
                      )}
                    </div>
                    <div className="active-member-info">
                      <p className="active-member-name">
                        {friend.username}
                      </p>
                      <p className="active-member-group">
                        {friend.is_online ? 'En línea' : 'Activo'}
                      </p>
                      {friend.last_activity && (
                        <p className="active-member-activity">
                          {friend.is_online ? 'Ahora' : formatLastActivity(friend.last_activity)}
                        </p>
                      )}
                    </div>
                    <i className="ri-heart-fill text-[var(--accent-red)] text-sm" title="Amigo"></i>
                  </Link>
                ))}
              </div>
            ) : friendStats.friends_count > 0 ? (
              <div className="active-members-empty">
                <div className="icon-wrapper">
                  <i className="ri-user-line"></i>
                </div>
                <div className="text-wrapper">
                  <p className="title">Amigos sin actividad</p>
                  <p className="subtitle">Tus amigos aparecerán aquí cuando estén activos</p>
                </div>
              </div>
            ) : (
              <div className="active-members-empty">
                <div className="icon-wrapper">
                  <i className="ri-user-heart-line"></i>
                </div>
                <div className="text-wrapper">
                  <p className="title">Sin amigos aún</p>
                  <p className="subtitle">Sigue a otros usuarios para hacer amigos</p>
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Events */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2 text-[var(--text-primary)]">
                <i className="ri-calendar-2-line text-[var(--accent-primary)]"></i>
                Próximos Eventos
              </h3>
              <Link 
                to="/events" 
                className="text-xs text-[var(--accent-primary)] hover:underline"
              >
                Ver todos
              </Link>
            </div>
            
            {events.length > 0 ? (
              <div className="space-y-3">
                {events.slice(0, 3).map((event) => {
                  const eventInfo = formatEventDate(event.event_date || '');
                  return (
                    <Link
                      key={event.id}
                      to={`/groups/${event.group_id}`}
                      className="flex items-start gap-3 p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[var(--accent-primary)] bg-opacity-10 flex items-center justify-center flex-shrink-0">
                        <i className="ri-calendar-event-line text-white"></i>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm text-[var(--text-primary)] truncate">
                          {event.event_title}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] truncate">
                          {event.group?.name}
                        </p>
                        <p className="text-xs text-[var(--accent-primary)] font-medium">
                          {eventInfo.daysText}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-start gap-3 p-2 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-[var(--bg-tertiary)] flex items-center justify-center flex-shrink-0">
                  <i className="ri-calendar-line text-[var(--text-muted)]"></i>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm text-[var(--text-muted)]">Sin eventos próximos</p>
                  <p className="text-xs text-[var(--text-muted)]">Los eventos aparecerán aquí</p>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileNav />

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        groups={groups}
        onPostCreated={() => {
          setShowCreatePost(false);
          loadPosts();
        }}
      />
    </div>
  );
};