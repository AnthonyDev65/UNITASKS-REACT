import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useFriends } from '@/hooks/useFriends';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import { FollowButton } from '@/components/Social/FollowButton';

type TabType = 'friends' | 'followers' | 'following';

export const FriendsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>('friends');
  
  const { user } = useAuth();
  const { 
    friends, 
    followers, 
    following, 
    stats, 
    loading, 
    error,
    loadFriends, 
    loadFollowers, 
    loadFollowing, 
    loadStats
  } = useFriends();

  // Leer tab inicial de URL
  useEffect(() => {
    const tab = searchParams.get('tab') as TabType;
    if (tab && ['friends', 'followers', 'following'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // Cargar datos cuando cambie el tab
  useEffect(() => {
    if (!user) return;

    loadStats();
    
    switch (activeTab) {
      case 'friends':
        loadFriends();
        break;
      case 'followers':
        loadFollowers();
        break;
      case 'following':
        loadFollowing();
        break;
    }
  }, [activeTab, user]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: 'numeric', 
      month: 'short',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
            Conexiones Sociales
          </h1>
          <p className="text-[var(--text-muted)]">
            Gestiona tus amigos, seguidores y personas que sigues
          </p>
        </div>

        {/* Stats */}
        <div className="card p-6 mb-6">
          <div className="follow-stats">
            <button
              className={`follow-stat ${activeTab === 'friends' ? 'opacity-100' : 'opacity-70'}`}
              onClick={() => handleTabChange('friends')}
            >
              <span className="follow-stat-value">{stats.friends_count}</span>
              <span className="follow-stat-label">Amigos</span>
            </button>
            <button
              className={`follow-stat ${activeTab === 'followers' ? 'opacity-100' : 'opacity-70'}`}
              onClick={() => handleTabChange('followers')}
            >
              <span className="follow-stat-value">{stats.followers_count}</span>
              <span className="follow-stat-label">Seguidores</span>
            </button>
            <button
              className={`follow-stat ${activeTab === 'following' ? 'opacity-100' : 'opacity-70'}`}
              onClick={() => handleTabChange('following')}
            >
              <span className="follow-stat-value">{stats.following_count}</span>
              <span className="follow-stat-label">Siguiendo</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="card mb-6">
          <div className="flex border-b border-[var(--border-primary)]">
            <button
              className={`flex-1 py-4 text-center font-semibold transition-colors border-b-2 -mb-px ${
                activeTab === 'friends'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
              onClick={() => handleTabChange('friends')}
            >
              <i className="ri-user-heart-line mr-2"></i>
              Amigos ({stats.friends_count})
            </button>
            <button
              className={`flex-1 py-4 text-center font-semibold transition-colors border-b-2 -mb-px ${
                activeTab === 'followers'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
              onClick={() => handleTabChange('followers')}
            >
              <i className="ri-user-follow-line mr-2"></i>
              Seguidores ({stats.followers_count})
            </button>
            <button
              className={`flex-1 py-4 text-center font-semibold transition-colors border-b-2 -mb-px ${
                activeTab === 'following'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
              }`}
              onClick={() => handleTabChange('following')}
            >
              <i className="ri-user-add-line mr-2"></i>
              Siguiendo ({stats.following_count})
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-[var(--accent-red)] bg-opacity-10 border border-[var(--accent-red)] border-opacity-20 rounded-lg">
                <p className="text-[var(--accent-red)] text-sm">{error}</p>
              </div>
            )}
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
                <p className="text-[var(--text-muted)] ml-3">Cargando...</p>
              </div>
            ) : (
              <>
                {/* Friends Tab */}
                {activeTab === 'friends' && (
                  <>
                    {friends.length > 0 ? (
                      <div className="friends-grid">
                        {friends.map((friend) => (
                          <div key={friend.id} className="friend-card">
                            <Link to={`/user/${friend.id}`} className="friend-avatar">
                              {friend.avatar_url ? (
                                <img src={friend.avatar_url} alt={friend.username} />
                              ) : (
                                <span>{getInitials(friend.username)}</span>
                              )}
                              {friend.is_online && <div className="online-indicator"></div>}
                            </Link>
                            <div className="friend-info">
                              <Link to={`/user/${friend.id}`}>
                                <h3 className="hover:text-[var(--accent-primary)] transition-colors">{friend.username}</h3>
                              </Link>
                              <p>Amigos desde {formatDate(friend.friendship_started)}</p>
                              {friend.is_online && (
                                <p className="text-[var(--accent-green)] text-xs mt-1">En línea</p>
                              )}
                            </div>
                            <div className="mt-3">
                              <FollowButton 
                                targetUserId={friend.id} 
                                targetUsername={friend.username}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <i className="ri-user-heart-line text-4xl text-[var(--text-muted)] mb-4"></i>
                        <h3 className="font-medium text-[var(--text-primary)] mb-2">Sin amigos aún</h3>
                        <p className="text-[var(--text-muted)] text-sm mb-4">
                          Los amigos se crean cuando dos personas se siguen mutuamente
                        </p>
                        <Link to="/search" className="btn-primary">
                          Buscar personas
                        </Link>
                      </div>
                    )}
                  </>
                )}

                {/* Followers Tab */}
                {activeTab === 'followers' && (
                  <>
                    {followers.length > 0 ? (
                      <div className="space-y-3">
                        {followers.map((follow) => (
                          <div key={follow.id} className="flex items-center gap-4 p-4 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors">
                            <Link to={`/user/${follow.follower_id}`} className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white font-bold">
                              {(follow as any).profiles?.avatar_url ? (
                                <img 
                                  src={(follow as any).profiles.avatar_url} 
                                  alt={(follow as any).profiles.username}
                                  className="w-full h-full rounded-full object-cover"
                                />
                              ) : (
                                <span>{getInitials((follow as any).profiles?.username || '')}</span>
                              )}
                            </Link>
                            <div className="flex-1 min-w-0">
                              <Link to={`/user/${follow.follower_id}`}>
                                <h3 className="font-semibold text-[var(--text-primary)] truncate hover:text-[var(--accent-primary)] transition-colors">
                                  {(follow as any).profiles?.username || 'Usuario'}
                                </h3>
                              </Link>
                              <p className="text-sm text-[var(--text-muted)]">
                                Te sigue desde {formatDate(follow.created_at)}
                              </p>
                            </div>
                            <FollowButton 
                              targetUserId={follow.follower_id} 
                              targetUsername={(follow as any).profiles?.username || 'Usuario'}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <i className="ri-user-follow-line text-4xl text-[var(--text-muted)] mb-4"></i>
                        <h3 className="font-medium text-[var(--text-primary)] mb-2">Sin seguidores</h3>
                        <p className="text-[var(--text-muted)] text-sm mb-2">
                          Cuando alguien te siga, aparecerá aquí
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          Nota: Asegúrate de que el sistema de seguimiento esté configurado en la base de datos
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* Following Tab */}
                {activeTab === 'following' && (
                  <>
                    {following.length > 0 ? (
                      <div className="space-y-3">
                        {following.map((follow) => (
                          <div key={follow.id} className="flex items-center gap-4 p-4 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors">
                            <Link to={`/user/${follow.following_id}`} className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white font-bold">
                              {(follow as any).profiles?.avatar_url ? (
                                <img 
                                  src={(follow as any).profiles.avatar_url} 
                                  alt={(follow as any).profiles.username}
                                  className="w-full h-full rounded-full object-cover"
                                />
                              ) : (
                                <span>{getInitials((follow as any).profiles?.username || '')}</span>
                              )}
                            </Link>
                            <div className="flex-1 min-w-0">
                              <Link to={`/user/${follow.following_id}`}>
                                <h3 className="font-semibold text-[var(--text-primary)] truncate hover:text-[var(--accent-primary)] transition-colors">
                                  {(follow as any).profiles?.username || 'Usuario'}
                                </h3>
                              </Link>
                              <p className="text-sm text-[var(--text-muted)]">
                                Siguiendo desde {formatDate(follow.created_at)}
                              </p>
                            </div>
                            <FollowButton 
                              targetUserId={follow.following_id} 
                              targetUsername={(follow as any).profiles?.username || 'Usuario'}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <i className="ri-user-add-line text-4xl text-[var(--text-muted)] mb-4"></i>
                        <h3 className="font-medium text-[var(--text-primary)] mb-2">No sigues a nadie</h3>
                        <p className="text-[var(--text-muted)] text-sm mb-2">
                          Busca personas interesantes para seguir
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mb-4">
                          Nota: Asegúrate de que el sistema de seguimiento esté configurado en la base de datos
                        </p>
                        <Link to="/search" className="btn-primary">
                          Buscar personas
                        </Link>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <MobileNav />
    </div>
  );
};