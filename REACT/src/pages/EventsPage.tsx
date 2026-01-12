import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useEvents, EventFilter } from '@/hooks/useEvents';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Common/Header';
import { MobileNav } from '@/components/Common/MobileNav';
import { Post } from '@/types';

export const EventsPage: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<EventFilter>('upcoming');
  const { events, loading, loadEvents, formatEventDate } = useEvents();
  const { profile } = useAuth();

  useEffect(() => {
    loadEvents(currentTab);
  }, [currentTab, loadEvents]);

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const EventCard: React.FC<{ event: Post }> = ({ event }) => {
    const { dateFormatted, timeFormatted, daysText, isPast } = formatEventDate(event.event_date || '');
    const authorName = event.author?.username || 'Usuario';
    const groupName = event.group?.name || 'Grupo';

    return (
      <div className={`card overflow-hidden fade-in ${isPast ? 'opacity-60' : ''}`}>
        {/* Event Header */}
        <div 
          className={`p-4 ${isPast ? 'bg-[var(--bg-tertiary)]' : ''}`}
          style={!isPast ? { background: 'var(--accent-gradient)' } : {}}
        >
          <div className={`text-${isPast ? '[var(--text-primary)]' : 'white'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm ${isPast ? 'text-[var(--text-muted)]' : 'opacity-90'}`}>
                {daysText}
              </span>
              <Link 
                to={`/groups/${event.group_id}`} 
                className={`text-sm hover:underline ${isPast ? 'text-[var(--accent-primary)]' : 'text-white opacity-90'}`}
              >
                {groupName}
              </Link>
            </div>
            <h3 className="text-xl font-bold">
              {event.event_title || 'Evento sin título'}
            </h3>
          </div>
        </div>

        {/* Event Details */}
        <div className="p-4">
          {/* Date and Time */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <i className="ri-calendar-line text-[var(--accent-primary)]"></i>
              <span className="text-sm">{dateFormatted}</span>
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <i className="ri-time-line text-[var(--accent-primary)]"></i>
              <span className="text-sm">{timeFormatted}</span>
            </div>
          </div>

          {/* Location */}
          {event.event_location && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-4">
              <i className="ri-map-pin-line text-[var(--accent-primary)]"></i>
              <span className="text-sm">{event.event_location}</span>
            </div>
          )}

          {/* Description */}
          {event.event_description && (
            <p className="text-[var(--text-primary)] text-sm mb-4">
              {event.event_description}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--border-primary)]">
            <div className="flex items-center gap-2">
              <div className="avatar-sm">
                {event.author?.avatar_url ? (
                  <img src={event.author.avatar_url} alt={authorName} />
                ) : (
                  <span className="text-xs">{getInitials(authorName)}</span>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {authorName}
                </p>
                <p className="text-xs text-[var(--text-muted)]">Organizador</p>
              </div>
            </div>
            <Link 
              to={`/groups/${event.group_id}`} 
              className="btn-secondary text-sm py-2 px-4"
            >
              Ver grupo
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Header />
      
      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl"
              style={{ background: 'var(--accent-gradient)' }}
            >
              <i className="ri-calendar-event-fill"></i>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">Eventos</h1>
              <p className="text-[var(--text-muted)] text-sm">Próximos eventos de tus grupos</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-[var(--border-primary)]">
          <button 
            className={`events-tab ${currentTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setCurrentTab('upcoming')}
          >
            <i className="ri-calendar-check-line"></i>
            Próximos
          </button>
          <button 
            className={`events-tab ${currentTab === 'past' ? 'active' : ''}`}
            onClick={() => setCurrentTab('past')}
          >
            <i className="ri-history-line"></i>
            Pasados
          </button>
          <button 
            className={`events-tab ${currentTab === 'all' ? 'active' : ''}`}
            onClick={() => setCurrentTab('all')}
          >
            <i className="ri-calendar-line"></i>
            Todos
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="card p-8 text-center">
            <i className="ri-loader-4-line text-4xl text-[var(--text-muted)] animate-spin"></i>
            <p className="text-[var(--text-muted)] mt-2">Cargando eventos...</p>
          </div>
        ) : events.length > 0 ? (
          <div className="space-y-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <i className="ri-calendar-line text-4xl text-[var(--text-muted)] mb-2"></i>
            <p className="text-[var(--text-muted)]">No hay eventos disponibles</p>
            <p className="text-[var(--text-muted)] text-sm mt-1">
              Los eventos de tus grupos aparecerán aquí
            </p>
          </div>
        )}
      </div>

      <MobileNav />
    </div>
  );
};