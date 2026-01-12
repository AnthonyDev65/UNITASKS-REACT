import React, { useEffect } from 'react';
import { useSavedPosts } from '@/hooks/useSavedPosts';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import { PostCard } from '@/components/Posts/PostCard';

export const SavedPage: React.FC = () => {
  const { savedPosts, loading, loadSavedPosts } = useSavedPosts();

  useEffect(() => {
    loadSavedPosts();
  }, [loadSavedPosts]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-6">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <i className="ri-bookmark-fill"></i>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Guardados</h1>
            <p className="text-[var(--text-muted)] text-sm">Publicaciones que has guardado</p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="card p-8 text-center">
            <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
            <p className="text-[var(--text-muted)] mt-2">Cargando guardados...</p>
          </div>
        ) : savedPosts.length > 0 ? (
          <div className="thread-wrapper">
            {savedPosts.map((saved) => (
              <PostCard 
                key={saved.id} 
                post={saved.post} 
              />
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <i className="ri-bookmark-line text-4xl text-[var(--text-muted)] mb-2"></i>
            <p className="text-[var(--text-muted)]">No tienes publicaciones guardadas</p>
            <p className="text-[var(--text-muted)] text-sm mt-1">
              Guarda publicaciones tocando el icono de marcador
            </p>
          </div>
        )}
      </div>

      <MobileNav />
    </div>
  );
};