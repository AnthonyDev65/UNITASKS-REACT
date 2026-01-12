import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useFriends } from '@/hooks/useFriends';
import { supabase } from '@/services/supabase';
import { Friend } from '@/types';

export function useActiveMembers() {
  const [activeFriends, setActiveFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();
  const { loadFriends } = useFriends();

  const loadActiveFriends = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Cargar amigos usando el hook de amigos
      await loadFriends();
      
      // Obtener los amigos directamente desde la base de datos con información de actividad
      // Por ahora, simplemente mostrar todos los amigos como activos
      // En el futuro se puede agregar lógica de actividad real
      const { data: friendsData, error: friendsError } = await supabase
        .from('friends')
        .select(`
          *,
          user1:profiles!friends_user1_id_fkey(id, username, avatar_url),
          user2:profiles!friends_user2_id_fkey(id, username, avatar_url)
        `)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .limit(8);

      if (friendsError) {
        console.warn('Friends table error, using fallback approach:', friendsError);
        
        // Fallback: obtener amigos calculando manualmente
        const { data: following } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id);

        if (!following || following.length === 0) {
          setActiveFriends([]);
          return;
        }

        const followingIds = following.map(f => f.following_id);

        const { data: mutualFollows } = await supabase
          .from('followers')
          .select('follower_id')
          .eq('following_id', user.id)
          .in('follower_id', followingIds);

        if (!mutualFollows || mutualFollows.length === 0) {
          setActiveFriends([]);
          return;
        }

        const friendIds = mutualFollows.map(f => f.follower_id).slice(0, 8);

        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .in('id', friendIds);

        const friendsList = (profilesData || []).map(profile => ({
          id: profile.id,
          username: profile.username,
          avatar_url: profile.avatar_url,
          friendship_started: new Date().toISOString(),
          is_online: Math.random() > 0.5, // Simulado por ahora
          last_activity: new Date(Date.now() - Math.random() * 86400000).toISOString()
        }));

        setActiveFriends(friendsList);
        return;
      }

      // Procesar datos de la tabla friends
      const friendsList = (friendsData || []).map((friendship: any) => {
        const friendProfile = friendship.user1_id === user.id ? friendship.user2 : friendship.user1;
        return {
          id: friendProfile.id,
          username: friendProfile.username,
          avatar_url: friendProfile.avatar_url,
          friendship_started: friendship.created_at,
          is_online: Math.random() > 0.5, // Simulado por ahora
          last_activity: new Date(Date.now() - Math.random() * 86400000).toISOString()
        };
      });

      setActiveFriends(friendsList);
    } catch (error: any) {
      console.error('Error loading active friends:', error);
      setActiveFriends([]);
    } finally {
      setLoading(false);
    }
  }, [user, loadFriends]);

  return {
    activeFriends,
    loading,
    loadActiveFriends,
  };
}