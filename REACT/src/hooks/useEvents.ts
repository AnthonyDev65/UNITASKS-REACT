import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { Post } from '@/types';

export type EventFilter = 'upcoming' | 'past' | 'all';

export function useEvents() {
  const [events, setEvents] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  const loadEvents = useCallback(async (filter: EventFilter = 'upcoming') => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Obtener grupos del usuario
      const { data: memberships } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('user_id', user.id);

      if (!memberships || memberships.length === 0) {
        setEvents([]);
        setLoading(false);
        return;
      }

      const groupIds = memberships.map(m => m.group_id);
      const now = new Date().toISOString();

      // Construir query basado en el filtro
      let query = supabase
        .from('posts')
        .select('*')
        .eq('is_event', true)
        .in('group_id', groupIds);

      if (filter === 'upcoming') {
        query = query.gte('event_date', now).order('event_date', { ascending: true });
      } else if (filter === 'past') {
        query = query.lt('event_date', now).order('event_date', { ascending: false });
      } else {
        query = query.order('event_date', { ascending: true });
      }

      const { data: eventsData, error: eventsError } = await query;

      if (eventsError) throw eventsError;

      if (!eventsData || eventsData.length === 0) {
        setEvents([]);
        setLoading(false);
        return;
      }

      // Enriquecer eventos con datos adicionales
      const enrichedEvents = await Promise.all(
        eventsData.map(async (event) => {
          // Obtener autor
          const { data: authorData } = await supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .eq('id', event.user_id)
            .single();

          // Obtener grupo
          const { data: groupData } = await supabase
            .from('groups')
            .select('id, name')
            .eq('id', event.group_id)
            .single();

          return {
            ...event,
            author: authorData,
            group: groupData,
            profiles: authorData, // Para compatibilidad
            groups: groupData,    // Para compatibilidad
            likes_count: 0,
            comments_count: 0,
            is_liked: false,
          };
        })
      );

      setEvents(enrichedEvents);
    } catch (error: any) {
      const errorMessage = error.message || 'Error al cargar los eventos';
      setError(errorMessage);
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createEvent = useCallback(
    async (eventData: {
      group_id: string;
      content: string;
      event_title: string;
      event_date: string;
      event_location?: string;
      event_description?: string;
    }) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      setLoading(true);
      
      try {
        const { data: newEvent, error } = await supabase
          .from('posts')
          .insert({
            group_id: eventData.group_id,
            user_id: user.id,
            content: eventData.content,
            is_event: true,
            event_title: eventData.event_title,
            event_date: eventData.event_date,
            event_location: eventData.event_location,
            event_description: eventData.event_description,
          })
          .select()
          .single();

        if (error) throw error;

        // Obtener datos del autor y grupo
        const { data: authorData } = await supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .eq('id', user.id)
          .single();

        const { data: groupData } = await supabase
          .from('groups')
          .select('id, name')
          .eq('id', eventData.group_id)
          .single();

        const eventWithData = {
          ...newEvent,
          author: authorData,
          group: groupData,
          profiles: authorData, // Para compatibilidad
          groups: groupData,    // Para compatibilidad
          likes_count: 0,
          comments_count: 0,
          is_liked: false,
        };

        setEvents(prev => [eventWithData, ...prev]);
        return eventWithData;
      } catch (error: any) {
        const errorMessage = error.message || 'Error al crear el evento';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const formatEventDate = useCallback((eventDate: string) => {
    const date = new Date(eventDate);
    const now = new Date();
    const isPast = date < now;

    const dateFormatted = date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const timeFormatted = date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });

    // Calcular días hasta el evento
    const diffMs = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    let daysText = '';
    if (isPast) {
      daysText = 'Evento pasado';
    } else if (diffDays === 0) {
      daysText = '¡Hoy!';
    } else if (diffDays === 1) {
      daysText = 'Mañana';
    } else if (diffDays <= 7) {
      daysText = `En ${diffDays} días`;
    } else {
      daysText = `En ${Math.ceil(diffDays / 7)} semanas`;
    }

    return {
      dateFormatted,
      timeFormatted,
      daysText,
      isPast,
      diffDays
    };
  }, []);

  return {
    events,
    loading,
    error,
    loadEvents,
    createEvent,
    formatEventDate,
  };
}