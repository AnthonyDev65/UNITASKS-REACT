import React, { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useGroups } from '@/hooks/useGroups';
import { usePosts } from '@/hooks/usePosts';
import { Avatar } from '@/components/UI/Avatar';
import { Button } from '@/components/UI/Button';
import { Modal } from '@/components/UI/Modal';

interface CreatePostFormProps {
  isOpen: boolean;
  onClose: () => void;
  groupId?: string;
}

export const CreatePostForm: React.FC<CreatePostFormProps> = ({
  isOpen,
  onClose,
  groupId,
}) => {
  const [content, setContent] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState(groupId || '');
  const [activeTab, setActiveTab] = useState<'post' | 'event'>('post');
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { user, profile } = useAuth();
  const { groups } = useGroups();
  const { createPost, loading } = usePosts();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || !selectedGroupId) return;
    
    try {
      await createPost({
        content: content.trim(),
        group_id: selectedGroupId,
      });
      
      setContent('');
      setSelectedGroupId(groupId || '');
      onClose();
    } catch (error) {
      // Error handling is done in the hook
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const isFormValid = content.trim().length > 0 && selectedGroupId;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Crear publicación"
      className="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex border-b border-[var(--border-primary)]">
          <button
            type="button"
            onClick={() => setActiveTab('post')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'post'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Publicación
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('event')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'event'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Evento
          </button>
        </div>

        {activeTab === 'post' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* User Info */}
            <div className="flex items-center space-x-3">
              <Avatar
                src={profile?.avatar_url}
                alt={profile?.username || user?.email || ''}
                initials={getInitials(profile?.username || user?.email || 'U')}
              />
              <div>
                <p className="font-medium text-[var(--text-primary)]">
                  {profile?.username || user?.email}
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  Publicando en grupo
                </p>
              </div>
            </div>

            {/* Group Selection */}
            {!groupId && (
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                  Seleccionar grupo
                </label>
                <select
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Selecciona un grupo</option>
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Content */}
            <div>
              <textarea
                ref={textareaRef}
                value={content}
                onChange={handleTextareaChange}
                placeholder="¿Qué estás pensando?"
                className="form-textarea min-h-[120px] max-h-[300px]"
                maxLength={500}
                rows={4}
              />
              <div className="flex justify-between items-center mt-2">
                <div className="flex space-x-2">
                  <Button variant="icon" type="button">
                    <i className="ri-image-line text-xl" />
                  </Button>
                  <Button variant="icon" type="button">
                    <i className="ri-emotion-line text-xl" />
                  </Button>
                  <Button variant="icon" type="button">
                    <i className="ri-attachment-line text-xl" />
                  </Button>
                </div>
                <span className={`text-sm ${
                  content.length > 450 
                    ? 'text-[var(--accent-red)]' 
                    : 'text-[var(--text-muted)]'
                }`}>
                  {content.length}/500
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-[var(--border-primary)]">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!isFormValid || loading}
                loading={loading}
              >
                Publicar
              </Button>
            </div>
          </form>
        )}

        {activeTab === 'event' && (
          <div className="text-center py-8 text-[var(--text-muted)]">
            <i className="ri-calendar-line text-4xl mb-4" />
            <p>Funcionalidad de eventos próximamente</p>
          </div>
        )}
      </div>
    </Modal>
  );
};