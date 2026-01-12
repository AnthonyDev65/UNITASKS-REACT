import { useCallback } from 'react';
import { usePostsStore } from '@/store/postsStore';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { CreatePostFormData } from '@/types';
import toast from 'react-hot-toast';

export function usePosts() {
  const { posts, loading, error, setPosts, addPost, updatePost, removePost, setLoading, setError } = usePostsStore();
  const { user } = useAuthStore();

  const loadPosts = useCallback(async (groupId?: string) => {
    if (loading) return; // Evitar llamadas múltiples
    
    setLoading(true);
    setError(null);
    
    try {
      // Primero obtener los grupos del usuario
      let groupIds: string[] = [];
      
      if (groupId) {
        groupIds = [groupId];
      } else if (user) {
        const { data: memberGroups } = await supabase
          .from('group_members')
          .select('group_id')
          .eq('user_id', user.id);

        if (memberGroups && memberGroups.length > 0) {
          groupIds = memberGroups.map(mg => mg.group_id);
        } else {
          setPosts([]);
          setLoading(false);
          return;
        }
      }

      // Obtener posts básicos
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .in('group_id', groupIds)
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      if (!postsData || postsData.length === 0) {
        setPosts([]);
        setLoading(false);
        return;
      }

      // Obtener IDs únicos de usuarios y grupos
      const postIds = postsData.map(post => post.id);
      const userIds = [...new Set(postsData.map(post => post.user_id))];
      const groupIdsFromPosts = [...new Set(postsData.map(post => post.group_id))];

      // Obtener datos relacionados en paralelo
      const [profilesRes, groupsRes, likesData, commentsData, userLikesData] = await Promise.all([
        // Obtener perfiles de autores
        supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .in('id', userIds),
        
        // Obtener grupos
        supabase
          .from('groups')
          .select('id, name')
          .in('id', groupIdsFromPosts),
        
        // Contar likes por post
        supabase
          .from('likes')
          .select('post_id')
          .in('post_id', postIds),
        
        // Contar comentarios por post
        supabase
          .from('comments')
          .select('post_id')
          .in('post_id', postIds),
        
        // Verificar likes del usuario actual
        user ? supabase
          .from('likes')
          .select('post_id')
          .in('post_id', postIds)
          .eq('user_id', user.id) : Promise.resolve({ data: [] })
      ]);

      // Crear mapas para búsqueda rápida
      const profilesMap = (profilesRes.data || []).reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {} as Record<string, any>);

      const groupsMap = (groupsRes.data || []).reduce((acc, group) => {
        acc[group.id] = group;
        return acc;
      }, {} as Record<string, any>);

      const likeCounts = (likesData.data || []).reduce((acc, like) => {
        acc[like.post_id] = (acc[like.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const commentCounts = (commentsData.data || []).reduce((acc, comment) => {
        acc[comment.post_id] = (acc[comment.post_id] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const userLikes = new Set((userLikesData.data || []).map(like => like.post_id));

      // Enriquecer posts con datos
      const enrichedPosts = postsData.map(post => ({
        ...post,
        author: profilesMap[post.user_id] || null,
        group: groupsMap[post.group_id] || null,
        likes_count: likeCounts[post.id] || 0,
        comments_count: commentCounts[post.id] || 0,
        is_liked: userLikes.has(post.id),
      }));

      setPosts(enrichedPosts);
    } catch (error: any) {
      const errorMessage = error.message || 'Error al cargar las publicaciones';
      setError(errorMessage);
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const createPost = useCallback(
    async (data: CreatePostFormData) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      setLoading(true);
      
      try {
        // Crear el post/evento
        const postData: any = {
          group_id: data.group_id,
          user_id: user.id,
          content: data.content,
        };

        // Si es un evento, agregar campos adicionales
        if (data.is_event) {
          postData.is_event = true;
          postData.event_title = data.event_title;
          postData.event_date = data.event_date;
          postData.event_location = data.event_location;
          postData.event_description = data.event_description;
        }

        const { data: newPost, error } = await supabase
          .from('posts')
          .insert(postData)
          .select()
          .single();

        if (error) throw error;

        // Obtener datos del autor
        const { data: authorData } = await supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .eq('id', user.id)
          .single();

        // Obtener datos del grupo
        const { data: groupData } = await supabase
          .from('groups')
          .select('id, name')
          .eq('id', data.group_id)
          .single();

        const postWithData = {
          ...newPost,
          author: authorData,
          group: groupData,
          profiles: authorData, // Para compatibilidad con la nueva estructura
          groups: groupData,    // Para compatibilidad con la nueva estructura
          likes_count: 0,
          comments_count: 0,
          is_liked: false,
        };

        addPost(postWithData);
        toast.success(data.is_event ? 'Evento creado' : 'Publicación creada');
      } catch (error: any) {
        const errorMessage = error.message || 'Error al crear la publicación';
        setError(errorMessage);
        toast.error(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user, addPost, setLoading, setError]
  );

  const likePost = useCallback(
    async (postId: string) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      try {
        const { error } = await supabase
          .from('likes')
          .insert({
            post_id: postId,
            user_id: user.id,
          });

        if (error) throw error;

        // Actualizar el post en el store
        const post = posts.find(p => p.id === postId);
        if (post) {
          updatePost(postId, {
            is_liked: true,
            likes_count: (post.likes_count || 0) + 1,
          });
        }

        // Crear notificación para el autor del post
        const postData = posts.find(p => p.id === postId);
        if (postData && postData.user_id !== user.id) {
          await supabase.from('notifications').insert({
            user_id: postData.user_id,
            type: 'like',
            title: 'Nuevo me gusta',
            message: `A ${user.email} le gustó tu publicación`,
            data: { post_id: postId, user_id: user.id },
          });
        }
      } catch (error: any) {
        console.error('Error liking post:', error);
        toast.error('Error al dar me gusta');
        throw error;
      }
    },
    [user, posts, updatePost]
  );

  const unlikePost = useCallback(
    async (postId: string) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      try {
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);

        if (error) throw error;

        // Actualizar el post en el store
        const post = posts.find(p => p.id === postId);
        if (post) {
          updatePost(postId, {
            is_liked: false,
            likes_count: Math.max((post.likes_count || 0) - 1, 0),
          });
        }
      } catch (error: any) {
        console.error('Error unliking post:', error);
        toast.error('Error al quitar me gusta');
        throw error;
      }
    },
    [user, posts, updatePost]
  );

  const deletePost = useCallback(
    async (postId: string) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      try {
        const { error } = await supabase
          .from('posts')
          .delete()
          .eq('id', postId)
          .eq('user_id', user.id); // Solo el autor puede eliminar

        if (error) throw error;

        removePost(postId);
        toast.success('Publicación eliminada');
      } catch (error: any) {
        const errorMessage = error.message || 'Error al eliminar la publicación';
        toast.error(errorMessage);
        throw error;
      }
    },
    [user, removePost]
  );

  return {
    posts,
    loading,
    error,
    loadPosts,
    createPost,
    likePost,
    unlikePost,
    deletePost,
  };
}