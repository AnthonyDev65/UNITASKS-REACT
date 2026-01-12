import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { useEvents } from '@/hooks/useEvents';
import { Group } from '@/types';
import toast from 'react-hot-toast';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  groups: Group[];
  onPostCreated: () => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  groups,
  onPostCreated,
}) => {
  const [activeTab, setActiveTab] = useState<'post' | 'event'>('post');
  const [content, setContent] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Event fields
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { user, profile } = useAuth();
  const { createPost } = usePosts();
  const { createEvent } = useEvents();

  useEffect(() => {
    if (isOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const handleSubmit = async () => {
    if (!selectedGroupId || isSubmitting) return;
    
    if (activeTab === 'post' && !content.trim()) return;
    if (activeTab === 'event' && (!eventTitle.trim() || !eventDate || !eventTime)) return;
    
    setIsSubmitting(true);
    
    try {
      if (activeTab === 'post') {
        await createPost({
          content: content.trim(),
          group_id: selectedGroupId,
        });
        toast.success('Publicación creada');
      } else {
        // Combinar fecha y hora
        const eventDateTime = new Date(`${eventDate}T${eventTime}`).toISOString();
        
        await createEvent({
          group_id: selectedGroupId,
          content: eventDescription.trim() || eventTitle.trim(),
          event_title: eventTitle.trim(),
          event_date: eventDateTime,
          event_location: eventLocation.trim() || undefined,
          event_description: eventDescription.trim() || undefined,
        });
        toast.success('Evento creado');
      }
      
      handleClose();
      onPostCreated();
    } catch (error) {
      console.error('Error creating post/event:', error);
      toast.error('Error al crear la publicación');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setContent('');
    setSelectedGroupId('');
    setActiveTab('post');
    // Reset event fields
    setEventTitle('');
    setEventDate('');
    setEventTime('');
    setEventLocation('');
    setEventDescription('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {activeTab === 'post' ? 'Crear Publicación' : 'Crear Evento'}
          </h2>
          <button type="button" className="modal-close" onClick={handleClose}>
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>
        
        <div className="modal-body">
          {/* Post Type Tabs */}
          <div className="flex gap-2 mb-4 border-b border-[var(--border-primary)]">
            <button
              type="button"
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 -mb-px ${
                activeTab === 'post'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              onClick={() => setActiveTab('post')}
            >
              <i className="ri-chat-3-line"></i>
              <span>Publicación</span>
            </button>
            <button
              type="button"
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 -mb-px ${
                activeTab === 'event'
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              onClick={() => setActiveTab('event')}
            >
              <i className="ri-calendar-event-line"></i>
              <span>Evento</span>
            </button>
          </div>

          {activeTab === 'post' && (
            <>
              {/* Group Selector */}
              <div className="form-group">
                <label className="form-label">Publicar en</label>
                <select
                  className="form-input"
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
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

              {/* Content */}
              <div className="form-group">
                <textarea
                  ref={textareaRef}
                  className="form-input form-textarea"
                  placeholder="¿Qué estás pensando?"
                  rows={4}
                  maxLength={500}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                ></textarea>
                <span className="form-hint">
                  <span>{content.length}</span>/500 caracteres
                </span>
              </div>

              {/* Image Upload */}
              <div className="form-group">
                <button type="button" className="btn-secondary w-full">
                  <i className="ri-image-add-line mr-2"></i>
                  Agregar imagen
                </button>
              </div>
            </>
          )}

          {activeTab === 'event' && (
            <>
              {/* Group Selector */}
              <div className="form-group">
                <label className="form-label">Crear evento en</label>
                <select
                  className="form-input"
                  value={selectedGroupId}
                  onChange={(e) => setSelectedGroupId(e.target.value)}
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

              {/* Event Title */}
              <div className="form-group">
                <label className="form-label">Título del evento *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Reunión de estudio de matemáticas"
                  maxLength={200}
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  required
                />
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Fecha *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Hora *</label>
                  <input
                    type="time"
                    className="form-input"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Location */}
              <div className="form-group">
                <label className="form-label">Ubicación</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Biblioteca central, Aula 205"
                  maxLength={200}
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                />
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">Descripción</label>
                <textarea
                  className="form-input form-textarea"
                  placeholder="Describe los detalles del evento..."
                  rows={3}
                  maxLength={500}
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                ></textarea>
                <span className="form-hint">
                  <span>{eventDescription.length}</span>/500 caracteres
                </span>
              </div>
            </>
          )}
        </div>
        
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={handleClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleSubmit}
            disabled={
              isSubmitting ||
              !selectedGroupId ||
              (activeTab === 'post' && !content.trim()) ||
              (activeTab === 'event' && (!eventTitle.trim() || !eventDate || !eventTime))
            }
          >
            <span>
              {isSubmitting 
                ? (activeTab === 'post' ? 'Publicando...' : 'Creando evento...') 
                : (activeTab === 'post' ? 'Publicar' : 'Crear evento')
              }
            </span>
            {isSubmitting && <i className="ri-loader-4-line animate-spin ml-2"></i>}
          </button>
        </div>
      </div>
    </div>
  );
};