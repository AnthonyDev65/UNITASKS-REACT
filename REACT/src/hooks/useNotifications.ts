import { useCallback } from 'react';
import { useNotificationsStore } from '@/store/notificationsStore';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';

export function useNotifications() {
  const { 
    notifications, 
    unreadCount, 
    loading,
    setNotifications, 
    markAsRead: markAsReadStore,
    markAllAsRead: markAllAsReadStore,
    setUnreadCount,
    setLoading 
  } = useNotificationsStore();
  const { user } = useAuthStore();

  const loadNotifications = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      setNotifications(data || []);
      
      // Actualizar conteo de no leídas
      const unread = (data || []).filter(n => !n.read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user, setNotifications, setUnreadCount, setLoading]);

  const markAsRead = useCallback(async (notificationId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (error) throw error;

      markAsReadStore(notificationId);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, [user, markAsReadStore]);

  const markAllAsRead = useCallback(async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id)
        .eq('read', false);

      if (error) throw error;

      markAllAsReadStore();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, [user, markAllAsReadStore]);

  const deleteNotification = useCallback(async (notificationId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId)
        .eq('user_id', user.id);

      if (error) throw error;

      // Recargar notificaciones
      await loadNotifications();
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  }, [user, loadNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    loadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}