import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { Post } from '@/types';

export function useLikedPosts() {
  const [likedPosts, setLikedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  const loadLikedPosts = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Obtener posts que el usuario ha dado like
      const { data: likesData, error: likesError } = await supabase
        .from('likes')
        .select('post_id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (likesError) throw likesError;

      if (!likesData || likesData.length === 0) {
        setLikedPosts([]);
        setLoading(false);
        return;
      }

      // Obtener los posts completos
      const postIds = likesData.map(l => l.post_id);
      
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .in('id', postIds);

      if (postsError) throw postsError;

      if (!postsData || postsData.length === 0) {
        setLikedPosts([]);
        setLoading(false);
        return;
      }

      // Obtener datos adicionales
      const userIds = [...new Set(postsData.map(p => p.user_id))];
      const groupIds = [...new Set(postsData.map(p => p.group_id))];

      const [profilesRes, groupsRes, allLikesRes, commentsRes, userLikesRes] = await Promise.all([
        supabase.from('profiles').select('id, username, avatar_url').in('id', userIds),
        supabase.from('groups').select('id, name').in('id', groupIds),
        supabase.from('likes').select('post_id').in('post_id', postIds),
        supabase.from('comments').select('post_id').in('post_id', postIds),
        supabase.from('likes').select('post_id').in('post_id', postIds).eq('user_id', user.id),
      ]);

      // Crear mapas
      const profilesMap = (profilesRes.data || []).reduce((acc, p) => {
        acc[p.id] = p;
        return acc;
      }, {} as Record<string, any>);

      const groupsMap = (groupsRes.data || []).reduce((acc, g) => {
        acc[g.id] = g;
        return acc;
      }, {} as Record<string, any>);

      const likeCounts = (allLikesRes.data || []).reduce((acc, l) => {
        acc[l.post_id] = (acc[l.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const commentCounts = (commentsRes.data || []).reduce((acc, c) => {
        acc[c.post_id] = (acc[c.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const userLikes = new Set((userLikesRes.data || []).map(l => l.post_id));

      // Crear posts enriquecidos y ordenarlos por fecha de like
      const likesMap = likesData.reduce((acc, like) => {
        acc[like.post_id] = like.created_at;
        return acc;
      }, {} as Record<string, string>);

      const enrichedPosts = postsData
        .map(post => ({
          ...post,
          author: profilesMap[post.user_id] || null,
          group: groupsMap[post.group_id] || null,
          likes_count: likeCounts[post.id] || 0,
          comments_count: commentCounts[post.id] || 0,
          is_liked: userLikes.has(post.id),
          liked_at: likesMap[post.id], // Fecha cuando el usuario dio like
        }))
        .sort((a, b) => new Date(b.liked_at).getTime() - new Date(a.liked_at).getTime());

      setLikedPosts(enrichedPosts);
    } catch (error: any) {
      console.error('Error loading liked posts:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    likedPosts,
    loading,
    loadLikedPosts,
  };
}