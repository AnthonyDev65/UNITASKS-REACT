import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { Comment } from '@/types';
import toast from 'react-hot-toast';

export function useComments() {
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const { user } = useAuthStore();

  const loadComments = useCallback(async (postId: string) => {
    setLoading(prev => ({ ...prev, [postId]: true }));
    
    try {
      // Obtener comentarios del post
      const { data: commentsData, error } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (!commentsData || commentsData.length === 0) {
        setComments(prev => ({ ...prev, [postId]: [] }));
        return [];
      }

      // Obtener perfiles de los autores
      const userIds = [...new Set(commentsData.map(c => c.user_id))];
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .in('id', userIds);

      const profilesMap = (profilesData || []).reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {} as Record<string, any>);

      // Enriquecer comentarios con datos del autor
      const enrichedComments = commentsData.map(comment => ({
        ...comment,
        author: profilesMap[comment.user_id] || null,
      }));

      setComments(prev => ({ ...prev, [postId]: enrichedComments }));
      return enrichedComments;
    } catch (error: any) {
      console.error('Error loading comments:', error);
      return [];
    } finally {
      setLoading(prev => ({ ...prev, [postId]: false }));
    }
  }, []);

  const addComment = useCallback(async (postId: string, content: string) => {
    if (!user) throw new Error('No hay usuario autenticado');
    if (!content.trim()) throw new Error('El comentario no puede estar vacío');

    try {
      const { data: newComment, error } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          user_id: user.id,
          content: content.trim(),
        })
        .select()
        .single();

      if (error) throw error;

      // Obtener perfil del usuario
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .eq('id', user.id)
        .single();

      const commentWithAuthor = {
        ...newComment,
        author: profileData,
      };

      // Agregar al estado
      setComments(prev => ({
        ...prev,
        [postId]: [...(prev[postId] || []), commentWithAuthor],
      }));

      // Crear notificación para el autor del post
      const { data: postData } = await supabase
        .from('posts')
        .select('user_id')
        .eq('id', postId)
        .single();

      if (postData && postData.user_id !== user.id) {
        await supabase.from('notifications').insert({
          user_id: postData.user_id,
          type: 'comment',
          title: 'Nuevo comentario',
          message: `${profileData?.username || 'Alguien'} comentó en tu publicación`,
          data: { post_id: postId, comment_id: newComment.id, user_id: user.id },
        });
      }

      toast.success('Comentario agregado');
      return commentWithAuthor;
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast.error('Error al agregar comentario');
      throw error;
    }
  }, [user]);

  const deleteComment = useCallback(async (postId: string, commentId: string) => {
    if (!user) throw new Error('No hay usuario autenticado');

    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', user.id);

      if (error) throw error;

      // Remover del estado
      setComments(prev => ({
        ...prev,
        [postId]: (prev[postId] || []).filter(c => c.id !== commentId),
      }));

      toast.success('Comentario eliminado');
    } catch (error: any) {
      console.error('Error deleting comment:', error);
      toast.error('Error al eliminar comentario');
      throw error;
    }
  }, [user]);

  const getCommentsForPost = useCallback((postId: string) => {
    return comments[postId] || [];
  }, [comments]);

  const isLoadingComments = useCallback((postId: string) => {
    return loading[postId] || false;
  }, [loading]);

  return {
    comments,
    loadComments,
    addComment,
    deleteComment,
    getCommentsForPost,
    isLoadingComments,
  };
}