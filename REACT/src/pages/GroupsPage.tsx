import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGroups } from '@/hooks/useGroups';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';

export const GroupsPage: React.FC = () => {
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  
  const { groups, loading, loadGroups, joinGroup, getGroupMemberCount } = useGroups();

  useEffect(() => {
    loadGroups();
  }, []);

  useEffect(() => {
    // Cargar conteos de miembros para cada grupo
    const loadMemberCounts = async () => {
      const counts: Record<string, number> = {};
      for (const group of groups) {
        counts[group.id] = await getGroupMemberCount(group.id);
      }
      setMemberCounts(counts);
    };

    if (groups.length > 0) {
      loadMemberCounts();
    }
  }, [groups, getGroupMemberCount]);

  const handleJoinGroup = async () => {
    if (!joinCode.trim() || isJoining) return;
    
    setIsJoining(true);
    try {
      await joinGroup(joinCode.trim());
      setJoinCode('');
      setShowJoinModal(false);
    } catch (error) {
      // Error handled in hook
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Mis Grupos</h1>
            <p className="text-[var(--text-muted)]">Gestiona tus grupos de estudio</p>
          </div>
          <div className="flex gap-3">
            <button 
              className="btn-secondary"
              onClick={() => setShowJoinModal(true)}
            >
              <i className="ri-user-add-line mr-2"></i>
              Unirse
            </button>
            <Link to="/groups/create" className="btn-primary">
              <i className="ri-add-line mr-2"></i>
              Crear Grupo
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)] bg-opacity-10 flex items-center justify-center">
                <i className="ri-team-line text-2xl text-[var(--accent-primary)]"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--text-primary)]">{groups.length}</p>
                <p className="text-sm text-[var(--text-muted)]">Total de grupos</p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--accent-green)] bg-opacity-10 flex items-center justify-center">
                <i className="ri-user-line text-2xl text-[var(--accent-green)]"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--text-primary)]">
                  {Object.values(memberCounts).reduce((sum, count) => sum + count, 0)}
                </p>
                <p className="text-sm text-[var(--text-muted)]">Miembros totales</p>
              </div>
            </div>
          </div>
        </div>

        {/* Groups List */}
        {loading ? (
          <div className="card p-8 text-center">
            <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
            <p className="text-[var(--text-muted)] mt-2">Cargando grupos...</p>
          </div>
        ) : groups.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {groups.map((group) => (
              <Link 
                key={group.id} 
                to={`/groups/${group.id}`}
                className="card p-5 hover:shadow-md transition-all hover:-translate-y-1"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                    {group.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[var(--text-primary)] mb-1 truncate">{group.name}</h3>
                    <p className="text-sm text-[var(--text-muted)] mb-2 line-clamp-2">
                      {group.description || 'Sin descripción'}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                      <span className="flex items-center gap-1">
                        <i className="ri-key-line"></i>
                        {group.code}
                      </span>
                      <span className="flex items-center gap-1">
                        <i className="ri-user-line"></i>
                        {memberCounts[group.id] || 0} miembros
                      </span>
                    </div>
                  </div>
                  <i className="ri-arrow-right-s-line text-xl text-[var(--text-muted)]"></i>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center">
              <i className="ri-team-line text-3xl text-[var(--text-muted)]"></i>
            </div>
            <h3 className="font-medium text-[var(--text-primary)] mb-2">No tienes grupos</h3>
            <p className="text-[var(--text-muted)] text-sm mb-4">Crea un grupo o únete con un código</p>
            <div className="flex justify-center gap-3">
              <button 
                className="btn-secondary"
                onClick={() => setShowJoinModal(true)}
              >
                Unirse con código
              </button>
              <Link to="/groups/create" className="btn-primary">
                Crear grupo
              </Link>
            </div>
          </div>
        )}

        {/* Suggested Groups */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">Grupos Sugeridos</h2>
          <div className="card p-6 text-center">
            <i className="ri-compass-3-line text-3xl text-[var(--text-muted)] mb-2"></i>
            <p className="text-[var(--text-muted)] text-sm">Las sugerencias aparecerán aquí</p>
          </div>
        </div>
      </div>

      {/* Join Modal */}
      {showJoinModal && (
        <div className="modal-overlay" onClick={() => setShowJoinModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Unirse a un Grupo</h2>
              <button className="modal-close" onClick={() => setShowJoinModal(false)}>
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Código del grupo</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ingresa el código"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={10}
                />
                <span className="form-hint">El código te lo proporciona el creador del grupo</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowJoinModal(false)}>
                Cancelar
              </button>
              <button 
                className="btn-primary"
                onClick={handleJoinGroup}
                disabled={!joinCode.trim() || isJoining}
              >
                {isJoining ? 'Uniéndose...' : 'Unirse'}
              </button>
            </div>
          </div>
        </div>
      )}

      <MobileNav />
    </div>
  );
};