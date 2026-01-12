import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { Friend, Follow, FollowStats, FollowRelationship } from '@/types';
import toast from 'react-hot-toast';

export function useFriends() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [followers, setFollowers] = useState<Follow[]>([]);
  const [following, setFollowing] = useState<Follow[]>([]);
  const [stats, setStats] = useState<FollowStats>({ followers_count: 0, following_count: 0, friends_count: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  // Función de debug para verificar la tabla
  const debugDatabase = useCallback(async () => {
    if (!user) return;

    try {
      console.log('=== DEBUG DATABASE ===');
      console.log('Current user:', user.id);

      // Verificar si la tabla follows existe
      const { data: followsTest, error: followsError } = await supabase
        .from('follows')
        .select('*')
        .limit(1);

      console.log('Follows table test:', followsTest, 'Error:', followsError);

      // Verificar si la tabla followers existe
      const { data: followersTest, error: followersError } = await supabase
        .from('followers')
        .select('*')
        .limit(1);

      console.log('Followers table test:', followersTest, 'Error:', followersError);

      // Verificar si la tabla friends existe
      const { data: friendsTest, error: friendsError } = await supabase
        .from('friends')
        .select('*')
        .limit(1);

      console.log('Friends table test:', friendsTest, 'Error:', friendsError);

      // Verificar si la tabla profiles existe
      const { data: profilesTest, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);

      console.log('Profiles table test:', profilesTest, 'Error:', profilesError);

      // Verificar datos específicos del usuario
      const { data: userFollowers, error: userFollowersError } = await supabase
        .from('followers')
        .select('*')
        .eq('following_id', user.id);

      console.log('User followers:', userFollowers, 'Error:', userFollowersError);

      const { data: userFollowing, error: userFollowingError } = await supabase
        .from('follows')
        .select('*')
        .eq('follower_id', user.id);

      console.log('User following:', userFollowing, 'Error:', userFollowingError);

    } catch (error) {
      console.error('Debug error:', error);
    }
  }, [user]);
  const loadFriends = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      console.log('Loading friends for user:', user.id);

      // Obtener amigos desde la tabla friends directamente
      const { data: friendsData, error: friendsError } = await supabase
        .from('friends')
        .select('*')
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

      console.log('Friends data from table:', friendsData, 'Error:', friendsError);

      if (friendsError) {
        console.warn('Friends table error, trying alternative approach:', friendsError);
        
        // Si la tabla friends no funciona, calcular amigos manualmente
        // Obtener usuarios que sigo
        const { data: following, error: followingError } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id);

        if (followingError) throw followingError;

        if (!following || following.length === 0) {
          setFriends([]);
          setLoading(false);
          return;
        }

        const followingIds = following.map(f => f.following_id);

        // Obtener usuarios que me siguen de vuelta (amigos mutuos)
        const { data: mutualFollows, error: mutualError } = await supabase
          .from('followers')
          .select('follower_id')
          .eq('following_id', user.id)
          .in('follower_id', followingIds);

        if (mutualError) throw mutualError;

        if (!mutualFollows || mutualFollows.length === 0) {
          setFriends([]);
          setLoading(false);
          return;
        }

        const friendIds = mutualFollows.map(f => f.follower_id);

        // Obtener perfiles de los amigos
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .in('id', friendIds);

        if (profilesError) throw profilesError;

        // Crear lista de amigos
        const friendsList = (profilesData || []).map(profile => ({
          id: profile.id,
          username: profile.username,
          avatar_url: profile.avatar_url,
          friendship_started: new Date().toISOString(), // Fecha aproximada
          is_online: false,
          last_activity: undefined
        }));

        setFriends(friendsList);
        setLoading(false);
        return;
      }

      // Si la tabla friends funciona, procesar los datos
      if (!friendsData || friendsData.length === 0) {
        setFriends([]);
        setLoading(false);
        return;
      }

      // Obtener IDs de amigos
      const friendIds = friendsData.map((friend: any) => 
        friend.user1_id === user.id ? friend.user2_id : friend.user1_id
      );

      // Obtener perfiles de los amigos
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .in('id', friendIds);

      if (profilesError) throw profilesError;

      // Crear lista de amigos enriquecida
      const enrichedFriends = (profilesData || []).map(profile => {
        const friendData = friendsData.find((f: any) => 
          f.user1_id === profile.id || f.user2_id === profile.id
        );
        
        return {
          id: profile.id,
          username: profile.username,
          avatar_url: profile.avatar_url,
          friendship_started: friendData?.created_at || new Date().toISOString(),
          is_online: false, // Simplificado por ahora
          last_activity: undefined,
        };
      });

      setFriends(enrichedFriends);
    } catch (error: any) {
      console.error('Error loading friends:', error);
      setError(`Error cargando amigos: ${error.message}`);
      setFriends([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Cargar estadísticas de seguimiento
  const loadStats = useCallback(async (userId?: string) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) return;

    try {
      // Contar seguidores
      const { count: followersCount, error: followersError } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', targetUserId);

      if (followersError) throw followersError;

      // Contar seguidos
      const { count: followingCount, error: followingError } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', targetUserId);

      if (followingError) throw followingError;

      // Contar amigos (usando la tabla friends si existe, o calculando manualmente)
      let friendsCount = 0;
      try {
        const { count, error: friendsError } = await supabase
          .from('friends')
          .select('*', { count: 'exact', head: true })
          .or(`user1_id.eq.${targetUserId},user2_id.eq.${targetUserId}`);

        if (!friendsError) {
          friendsCount = count || 0;
        }
      } catch (error) {
        console.warn('Friends table not accessible, calculating manually');
        // Si la tabla friends no es accesible, calcular manualmente
        // (esto requeriría una consulta más compleja)
      }

      setStats({
        followers_count: followersCount || 0,
        following_count: followingCount || 0,
        friends_count: friendsCount
      });

      console.log('Stats loaded:', {
        followers_count: followersCount || 0,
        following_count: followingCount || 0,
        friends_count: friendsCount
      });

    } catch (error: any) {
      console.error('Error loading follow stats:', error);
    }
  }, [user]);

  // Verificar relación entre dos usuarios
  const getRelationship = useCallback(async (targetUserId: string): Promise<FollowRelationship> => {
    if (!user || user.id === targetUserId) {
      return { is_following: false, is_followed_by: false, are_friends: false };
    }

    try {
      const [followingCheck, followerCheck] = await Promise.all([
        supabase
          .from('follows')
          .select('id')
          .eq('follower_id', user.id)
          .eq('following_id', targetUserId)
          .single(),
        supabase
          .from('followers')
          .select('id')
          .eq('follower_id', targetUserId)
          .eq('following_id', user.id)
          .single()
      ]);

      const isFollowing = !followingCheck.error;
      const isFollowedBy = !followerCheck.error;
      const areFriends = isFollowing && isFollowedBy;

      return {
        is_following: isFollowing,
        is_followed_by: isFollowedBy,
        are_friends: areFriends
      };
    } catch (error: any) {
      console.error('Error checking relationship:', error);
      return { is_following: false, is_followed_by: false, are_friends: false };
    }
  }, [user]);

  // Seguir a un usuario
  const followUser = useCallback(async (targetUserId: string) => {
    if (!user || user.id === targetUserId) return;

    try {
      // Insertar en la tabla follows
      const { error: followError } = await supabase
        .from('follows')
        .insert({
          follower_id: user.id,
          following_id: targetUserId
        });

      if (followError) throw followError;

      // Insertar en la tabla followers
      const { error: followerError } = await supabase
        .from('followers')
        .insert({
          follower_id: user.id,
          following_id: targetUserId
        });

      if (followerError) {
        console.warn('Error inserting into followers table:', followerError);
        // No lanzar error aquí, ya que el follow principal funcionó
      }

      // Actualizar estadísticas locales
      setStats(prev => ({
        ...prev,
        following_count: prev.following_count + 1
      }));

      toast.success('Ahora sigues a este usuario');
    } catch (error: any) {
      console.error('Error following user:', error);
      if (error.code === '23505') {
        toast.error('Ya sigues a este usuario');
      } else {
        toast.error('Error al seguir usuario');
      }
      throw error;
    }
  }, [user]);

  // Dejar de seguir a un usuario
  const unfollowUser = useCallback(async (targetUserId: string) => {
    if (!user) return;

    try {
      // Eliminar de la tabla follows
      const { error: followError } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId);

      if (followError) throw followError;

      // Eliminar de la tabla followers
      const { error: followerError } = await supabase
        .from('followers')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', targetUserId);

      if (followerError) {
        console.warn('Error deleting from followers table:', followerError);
        // No lanzar error aquí, ya que el unfollow principal funcionó
      }

      // Actualizar estadísticas locales
      setStats(prev => ({
        ...prev,
        following_count: Math.max(0, prev.following_count - 1)
      }));

      // Si eran amigos, actualizar la lista de amigos
      setFriends(prev => prev.filter(friend => friend.id !== targetUserId));

      toast.success('Dejaste de seguir a este usuario');
    } catch (error: any) {
      console.error('Error unfollowing user:', error);
      toast.error('Error al dejar de seguir');
      throw error;
    }
  }, [user]);

  // Cargar seguidores
  const loadFollowers = useCallback(async (userId?: string) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) return;

    console.log('Loading followers for user:', targetUserId);
    setLoading(true);
    setError(null);
    
    try {
      // Usar la tabla followers directamente
      const { data: followersData, error: followersError } = await supabase
        .from('followers')
        .select('*')
        .eq('following_id', targetUserId)
        .order('created_at', { ascending: false });

      console.log('Followers data:', followersData, 'Error:', followersError);

      if (followersError) throw followersError;

      if (!followersData || followersData.length === 0) {
        console.log('No followers found');
        setFollowers([]);
        setLoading(false);
        return;
      }

      // Obtener los perfiles de los seguidores
      const followerIds = followersData.map(f => f.follower_id);
      console.log('Follower IDs:', followerIds);
      
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .in('id', followerIds);

      console.log('Profiles data:', profilesData, 'Error:', profilesError);

      if (profilesError) throw profilesError;

      // Combinar los datos
      const followersWithProfiles = followersData.map(follower => ({
        id: follower.id,
        follower_id: follower.follower_id,
        following_id: follower.following_id,
        created_at: follower.created_at,
        profiles: profilesData?.find(p => p.id === follower.follower_id) || null
      }));

      console.log('Final followers data:', followersWithProfiles);
      setFollowers(followersWithProfiles);
    } catch (error: any) {
      console.error('Error loading followers:', error);
      setError(`Error cargando seguidores: ${error.message}`);
      setFollowers([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Cargar seguidos
  const loadFollowing = useCallback(async (userId?: string) => {
    const targetUserId = userId || user?.id;
    if (!targetUserId) return;

    console.log('Loading following for user:', targetUserId);
    setLoading(true);
    setError(null);
    
    try {
      // Usar la tabla follows directamente
      const { data: followsData, error: followsError } = await supabase
        .from('follows')
        .select('*')
        .eq('follower_id', targetUserId)
        .order('created_at', { ascending: false });

      console.log('Following data:', followsData, 'Error:', followsError);

      if (followsError) throw followsError;

      if (!followsData || followsData.length === 0) {
        console.log('No following found');
        setFollowing([]);
        setLoading(false);
        return;
      }

      // Obtener los perfiles de los usuarios seguidos
      const followingIds = followsData.map(f => f.following_id);
      console.log('Following IDs:', followingIds);
      
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .in('id', followingIds);

      console.log('Following profiles data:', profilesData, 'Error:', profilesError);

      if (profilesError) throw profilesError;

      // Combinar los datos
      const followingWithProfiles = followsData.map(follow => ({
        id: follow.id,
        follower_id: follow.follower_id,
        following_id: follow.following_id,
        created_at: follow.created_at,
        profiles: profilesData?.find(p => p.id === follow.following_id) || null
      }));

      console.log('Final following data:', followingWithProfiles);
      setFollowing(followingWithProfiles);
    } catch (error: any) {
      console.error('Error loading following:', error);
      setError(`Error cargando seguidos: ${error.message}`);
      setFollowing([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    friends,
    followers,
    following,
    stats,
    loading,
    error,
    loadFriends,
    loadStats,
    getRelationship,
    followUser,
    unfollowUser,
    loadFollowers,
    loadFollowing,
    debugDatabase,
  };
}