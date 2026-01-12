import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { useGroups } from '@/hooks/useGroups';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import { PostCard } from '@/components/Posts/PostCard';
import { CreatePostModal } from '@/components/Posts/CreatePostModal';
import { supabase } from '@/services/supabase';
import { Group } from '@/types';

export const GroupDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);
  
  const { user, profile } = useAuth();
  const { posts, loadPosts } = usePosts();
  const { leaveGroup } = useGroups();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      loadGroupData();
    }
  }, [id]);

  const loadGroupData = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      // Cargar datos del grupo
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('*')
        .eq('id', id)
        .single();

      if (groupError) throw groupError;
      setGroup(groupData);

      // Cargar miembros directamente
      const { data: membersData, error: membersError } = await supabase
        .from('group_members')
        .select('role, joined_at, user_id')
        .eq('group_id', id);

      if (!membersError && membersData) {
        // Obtener perfiles de los miembros
        const userIds = membersData.map(m => m.user_id);
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .in('id', userIds);

        const profilesMap = (profilesData || []).reduce((acc, profile) => {
          acc[profile.id] = profile;
          return acc;
        }, {} as Record<string, any>);

        const membersWithProfiles = membersData.map(member => ({
          role: member.role,
          joined_at: member.joined_at,
          profile: profilesMap[member.user_id] || { id: member.user_id, username: 'Usuario', avatar_url: null }
        }));

        setMembers(membersWithProfiles);
      }

      // Cargar posts del grupo
      await loadPosts(id);
    } catch (error) {
      console.error('Error loading group:', error);
      navigate('/groups');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!group || !user || isLeaving) return;
    
    const confirmed = window.confirm('¿Estás seguro de que quieres salir de este grupo?');
    if (!confirmed) return;
    
    setIsLeaving(true);
    try {
      await leaveGroup(group.id);
      navigate('/groups');
    } catch (error) {
      console.error('Error leaving group:', error);
    } finally {
      setIsLeaving(false);
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'G';
  };

  const groupPosts = posts.filter(p => p.group_id === id);
  const isPresident = group?.president_id === user?.id;
  const memberCount = members.length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
            <p className="text-[var(--text-muted)] mt-2">Cargando grupo...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <i className="ri-error-warning-line text-4xl text-[var(--accent-red)] mb-4"></i>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">Grupo no encontrado</h2>
            <Link to="/groups" className="btn-primary">Volver a grupos</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Group Header */}
        <div className="card mb-6">
          {/* Cover */}
          <div className="h-32 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] rounded-t-lg relative">
            {/* Group Avatar */}
            <div className="absolute -bottom-12 left-6">
              <div className="w-24 h-24 rounded-xl border-4 border-[var(--bg-secondary)] bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white text-2xl font-bold">
                {getInitials(group.name)}
              </div>
            </div>
          </div>

          {/* Group Info */}
          <div className="pt-16 px-6 pb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-1">{group.name}</h1>
                <p className="text-[var(--text-muted)] mb-2">Código: {group.code}</p>
                {group.description && (
                  <p className="text-[var(--text-secondary)]">{group.description}</p>
                )}
              </div>
              <div className="flex gap-2">
                {isPresident ? (
                  <button className="btn-secondary">
                    <i className="ri-settings-line mr-2"></i>
                    Administrar
                  </button>
                ) : (
                  <button 
                    className="btn-secondary text-[var(--accent-red)] hover:bg-[var(--accent-red)] hover:text-white"
                    onClick={handleLeaveGroup}
                    disabled={isLeaving}
                  >
                    <i className="ri-logout-box-line mr-2"></i>
                    {isLeaving ? 'Saliendo...' : 'Salir del grupo'}
                  </button>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-6 text-sm">
              <div>
                <span className="font-bold text-[var(--text-primary)]">{memberCount}</span>
                <span className="text-[var(--text-muted)] ml-1">miembros</span>
              </div>
              <div>
                <span className="font-bold text-[var(--text-primary)]">{groupPosts.length}</span>
                <span className="text-[var(--text-muted)] ml-1">publicaciones</span>
              </div>
              <div>
                <span className="font-bold text-[var(--text-primary)]">{groupPosts.filter(p => p.is_event).length}</span>
                <span className="text-[var(--text-muted)] ml-1">eventos</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            {/* Create Post */}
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
                  placeholder={`Comparte algo con ${group.name}...`}
                  onClick={() => setShowCreatePost(true)}
                  readOnly
                />
                <button className="btn-primary px-6" onClick={() => setShowCreatePost(true)}>
                  Publicar
                </button>
              </div>
            </div>

            {/* Posts */}
            {groupPosts.length > 0 ? (
              <div className="thread-wrapper">
                {groupPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="card p-8 text-center">
                <i className="ri-chat-smile-2-line text-4xl text-[var(--text-muted)] mb-4"></i>
                <h3 className="font-medium text-[var(--text-primary)] mb-2">No hay publicaciones</h3>
                <p className="text-[var(--text-muted)] text-sm">Sé el primero en compartir algo</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Members */}
            <div className="card p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2 text-[var(--text-primary)]">
                <i className="ri-team-line text-[var(--accent-primary)]"></i>
                Miembros ({memberCount})
              </h3>
              <div className="space-y-3">
                {members.slice(0, 5).map((member) => (
                  <div key={member.profile.id} className="flex items-center gap-3">
                    <div className="avatar-sm">
                      {member.profile.avatar_url ? (
                        <img src={member.profile.avatar_url} alt={member.profile.username} />
                      ) : (
                        <span>{getInitials(member.profile.username)}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {member.profile.username}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {member.role === 'president' ? 'Presidente' : 'Miembro'}
                      </p>
                    </div>
                  </div>
                ))}
                {memberCount > 5 && (
                  <button className="text-sm text-[var(--accent-primary)] hover:underline">
                    Ver todos los miembros
                  </button>
                )}
              </div>
            </div>

            {/* Group Info */}
            <div className="card p-4">
              <h3 className="font-semibold mb-3 text-[var(--text-primary)]">Información</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <i className="ri-calendar-line text-[var(--text-muted)]"></i>
                  <span className="text-[var(--text-secondary)]">
                    Creado {new Date(group.created_at).toLocaleDateString('es-ES')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <i className="ri-key-line text-[var(--text-muted)]"></i>
                  <span className="text-[var(--text-secondary)]">Código: {group.code}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card p-4">
              <h3 className="font-semibold mb-3 text-[var(--text-primary)]">Acciones</h3>
              <div className="space-y-2">
                <button className="btn-secondary w-full justify-start">
                  <i className="ri-share-line mr-2"></i>
                  Compartir grupo
                </button>
                <button className="btn-secondary w-full justify-start">
                  <i className="ri-notification-line mr-2"></i>
                  Notificaciones
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        groups={group ? [group] : []}
        onPostCreated={() => {
          setShowCreatePost(false);
          loadPosts(id);
        }}
      />

      <MobileNav />
    </div>
  );
};