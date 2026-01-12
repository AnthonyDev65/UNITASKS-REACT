import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { useNotificationSound } from '@/hooks/useNotificationSound';
import { supabase } from '@/services/supabase';
import { Notification } from '@/types';
import toast from 'react-hot-toast';

export function useRealtime() {
  const { user } = useAuthStore();
  const { addNotification, setUnreadCount } = useNotificationsStore();
  const { playNotificationSound, playMessageSound, playFriendSound, loadSoundPreference } = useNotificationSound();
  const channelsRef = useRef<Map<string, any>>(new Map());
  const isInitializedRef = useRef(false);

  // Cargar conteo inicial de notificaciones no leídas
  const loadUnreadCount = useCallback(async () => {
    if (!user) return;

    try {
      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false);

      setUnreadCount(count || 0);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  }, [user, setUnreadCount]);

  // Manejar nueva notificación
  const handleNewNotification = useCallback((notification: Notification) => {
    // Agregar al store
    addNotification(notification);

    // Reproducir sonido según el tipo de notificación
    switch (notification.type) {
      case 'like':
      case 'comment':
        playMessageSound();
        break;
      case 'follow':
        // Determinar si es un follow simple o una nueva amistad por el mensaje
        if (notification.message.includes('ahora son amigos') || notification.title.includes('amigo')) {
          playFriendSound();
        } else {
          playNotificationSound();
        }
        break;
      default:
        playNotificationSound();
        break;
    }

    // Mostrar toast con el mensaje
    const icon = notification.type === 'like' ? '❤️' : 
                 notification.type === 'comment' ? '💬' : 
                 notification.type === 'follow' ? (
                   notification.message.includes('ahora son amigos') ? '👥' : '👤'
                 ) : '🔔';

    toast(`${icon} ${notification.title}: ${notification.message}`, {
      duration: 5000,
      position: 'top-right',
    });
  }, [addNotification, playMessageSound, playFriendSound, playNotificationSound]);

  // Suscribirse a notificaciones
  const subscribeToNotifications = useCallback(() => {
    if (!user || channelsRef.current.has('notifications')) return;

    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('New notification received:', payload);
          handleNewNotification(payload.new as Notification);
        }
      )
      .subscribe((status) => {
        console.log('Notifications channel status:', status);
      });

    channelsRef.current.set('notifications', channel);
  }, [user, handleNewNotification]);

  // Suscribirse a likes (para actualizar conteos en tiempo real)
  const subscribeToLikes = useCallback(() => {
    if (!user || channelsRef.current.has('likes')) return;

    const channel = supabase
      .channel('likes-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'likes',
        },
        (payload) => {
          console.log('Like event:', payload);
          window.dispatchEvent(new CustomEvent('likeUpdate', { 
            detail: payload 
          }));
        }
      )
      .subscribe();

    channelsRef.current.set('likes', channel);
  }, [user]);

  // Suscribirse a comentarios
  const subscribeToComments = useCallback(() => {
    if (!user || channelsRef.current.has('comments')) return;

    const channel = supabase
      .channel('comments-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
        },
        (payload) => {
          console.log('New comment:', payload);
          window.dispatchEvent(new CustomEvent('commentUpdate', { 
            detail: payload 
          }));
        }
      )
      .subscribe();

    channelsRef.current.set('comments', channel);
  }, [user]);

  // Limpiar suscripciones
  const cleanup = useCallback(() => {
    channelsRef.current.forEach((channel) => {
      supabase.removeChannel(channel);
    });
    channelsRef.current.clear();
    isInitializedRef.current = false;
  }, []);

  // Inicializar realtime
  useEffect(() => {
    if (!user || isInitializedRef.current) return;

    isInitializedRef.current = true;
    
    // Cargar preferencias de sonido
    loadSoundPreference();
    
    // Cargar conteo inicial
    loadUnreadCount();
    
    // Suscribirse a canales
    subscribeToNotifications();
    subscribeToLikes();
    subscribeToComments();

    console.log('Realtime initialized for user:', user.id);

    return () => {
      cleanup();
    };
  }, [user, loadUnreadCount, subscribeToNotifications, subscribeToLikes, subscribeToComments, cleanup, loadSoundPreference]);

  return {
    cleanup,
    loadUnreadCount,
  };
}