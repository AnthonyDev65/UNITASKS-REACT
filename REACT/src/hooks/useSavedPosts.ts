import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { Post } from '@/types';
import toast from 'react-hot-toast';

interface SavedPost {
  id: string;
  post_id: string;
  created_at: string;
  post: Post;
}

export function useSavedPosts() {
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  const loadSavedPosts = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Obtener posts guardados
      const { data: savedData, error } = await supabase
        .from('saved_posts')
        .select('id, post_id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!savedData || savedData.length === 0) {
        setSavedPosts([]);
        setSavedPostIds(new Set());
        setLoading(false);
        return;
      }

      // Obtener los posts completos
      const postIds = savedData.map(s => s.post_id);
      
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .in('id', postIds);

      if (postsError) throw postsError;

      // Obtener datos adicionales
      const userIds = [...new Set((postsData || []).map(p => p.user_id))];
      const groupIds = [...new Set((postsData || []).map(p => p.group_id))];

      const [profilesRes, groupsRes, likesRes, commentsRes, userLikesRes] = await Promise.all([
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

      const likeCounts = (likesRes.data || []).reduce((acc, l) => {
        acc[l.post_id] = (acc[l.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const commentCounts = (commentsRes.data || []).reduce((acc, c) => {
        acc[c.post_id] = (acc[c.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const userLikes = new Set((userLikesRes.data || []).map(l => l.post_id));

      // Crear posts enriquecidos
      const postsMap = (postsData || []).reduce((acc, post) => {
        acc[post.id] = {
          ...post,
          author: profilesMap[post.user_id] || null,
          group: groupsMap[post.group_id] || null,
          likes_count: likeCounts[post.id] || 0,
          comments_count: commentCounts[post.id] || 0,
          is_liked: userLikes.has(post.id),
        };
        return acc;
      }, {} as Record<string, Post>);

      // Combinar con datos de guardado
      const enrichedSavedPosts = savedData
        .filter(s => postsMap[s.post_id])
        .map(s => ({
          id: s.id,
          post_id: s.post_id,
          created_at: s.created_at,
          post: postsMap[s.post_id],
        }));

      setSavedPosts(enrichedSavedPosts);
      setSavedPostIds(new Set(savedData.map(s => s.post_id)));
    } catch (error: any) {
      console.error('Error loading saved posts:', error);
      toast.error('Error al cargar guardados');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const loadSavedPostIds = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('saved_posts')
        .select('post_id')
        .eq('user_id', user.id);

      if (error) throw error;

      setSavedPostIds(new Set((data || []).map(s => s.post_id)));
    } catch (error) {
      console.error('Error loading saved post ids:', error);
    }
  }, [user]);

  const savePost = useCallback(async (postId: string) => {
    if (!user) throw new Error('No hay usuario autenticado');

    try {
      const { error } = await supabase
        .from('saved_posts')
        .insert({
          user_id: user.id,
          post_id: postId,
        });

      if (error) throw error;

      setSavedPostIds(prev => new Set([...prev, postId]));
      toast.success('Publicación guardada');
    } catch (error: any) {
      console.error('Error saving post:', error);
      toast.error('Error al guardar');
      throw error;
    }
  }, [user]);

  const unsavePost = useCallback(async (postId: string) => {
    if (!user) throw new Error('No hay usuario autenticado');

    try {
      const { error } = await supabase
        .from('saved_posts')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId);

      if (error) throw error;

      setSavedPostIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });

      setSavedPosts(prev => prev.filter(s => s.post_id !== postId));
      toast.success('Publicación eliminada de guardados');
    } catch (error: any) {
      console.error('Error unsaving post:', error);
      toast.error('Error al eliminar de guardados');
      throw error;
    }
  }, [user]);

  const isPostSaved = useCallback((postId: string) => {
    return savedPostIds.has(postId);
  }, [savedPostIds]);

  const toggleSavePost = useCallback(async (postId: string) => {
    if (isPostSaved(postId)) {
      await unsavePost(postId);
    } else {
      await savePost(postId);
    }
  }, [isPostSaved, savePost, unsavePost]);

  return {
    savedPosts,
    savedPostIds,
    loading,
    loadSavedPosts,
    loadSavedPostIds,
    savePost,
    unsavePost,
    isPostSaved,
    toggleSavePost,
  };
}