import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { Group, CreateGroupFormData } from '@/types';
import toast from 'react-hot-toast';

export function useGroups() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [currentGroup, setCurrentGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  const loadGroups = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select(`
          group:groups(
            id,
            name,
            code,
            description,
            president_id,
            created_at
          ),
          role
        `)
        .eq('user_id', user.id);

      if (error) throw error;

      const userGroups = (data || []).map(item => ({
        ...item.group,
        user_role: item.role,
      }));

      setGroups(userGroups);
    } catch (error: any) {
      const errorMessage = error.message || 'Error al cargar los grupos';
      setError(errorMessage);
      console.error('Error loading groups:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const loadGroup = useCallback(async (groupId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .eq('id', groupId)
        .single();

      if (error) throw error;
      setCurrentGroup(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Error al cargar el grupo';
      setError(errorMessage);
      console.error('Error loading group:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createGroup = useCallback(
    async (data: CreateGroupFormData) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      setLoading(true);
      setError(null);
      
      try {
        // Verificar si el código ya existe
        const { data: existingGroup } = await supabase
          .from('groups')
          .select('code')
          .eq('code', data.code)
          .single();

        if (existingGroup) {
          throw new Error('El código del grupo ya está en uso');
        }

        // Crear el grupo
        const { data: newGroup, error: groupError } = await supabase
          .from('groups')
          .insert({
            name: data.name,
            code: data.code,
            description: data.description,
            president_id: user.id,
          })
          .select()
          .single();

        if (groupError) throw groupError;

        // Agregar al usuario como presidente
        const { error: memberError } = await supabase
          .from('group_members')
          .insert({
            group_id: newGroup.id,
            user_id: user.id,
            role: 'president',
          });

        if (memberError) throw memberError;

        setGroups(prev => [...prev, { ...newGroup, user_role: 'president' }]);
        toast.success('Grupo creado exitosamente');
        
        return newGroup;
      } catch (error: any) {
        const errorMessage = error.message || 'Error al crear el grupo';
        setError(errorMessage);
        toast.error(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const joinGroup = useCallback(
    async (code: string) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      setLoading(true);
      setError(null);
      
      try {
        // Buscar el grupo por código
        const { data: group, error: groupError } = await supabase
          .from('groups')
          .select('*')
          .eq('code', code)
          .single();

        if (groupError || !group) {
          throw new Error('Código de grupo inválido');
        }

        // Verificar si ya es miembro
        const { data: existingMember } = await supabase
          .from('group_members')
          .select('*')
          .eq('group_id', group.id)
          .eq('user_id', user.id)
          .single();

        if (existingMember) {
          throw new Error('Ya eres miembro de este grupo');
        }

        // Unirse al grupo
        const { error: memberError } = await supabase
          .from('group_members')
          .insert({
            group_id: group.id,
            user_id: user.id,
            role: 'member',
          });

        if (memberError) throw memberError;

        setGroups(prev => [...prev, { ...group, user_role: 'member' }]);
        toast.success(`Te uniste al grupo "${group.name}"`);
        
        return group;
      } catch (error: any) {
        const errorMessage = error.message || 'Error al unirse al grupo';
        setError(errorMessage);
        toast.error(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const leaveGroup = useCallback(
    async (groupId: string) => {
      if (!user) throw new Error('No hay usuario autenticado');
      
      setLoading(true);
      
      try {
        const { error } = await supabase
          .from('group_members')
          .delete()
          .eq('group_id', groupId)
          .eq('user_id', user.id);

        if (error) throw error;

        setGroups(prev => prev.filter(group => group.id !== groupId));
        toast.success('Saliste del grupo');
      } catch (error: any) {
        const errorMessage = error.message || 'Error al salir del grupo';
        toast.error(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const getGroupMembers = useCallback(async (groupId: string) => {
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select(`
          role,
          joined_at,
          profiles!inner(
            id,
            username,
            avatar_url
          )
        `)
        .eq('group_id', groupId);

      if (error) throw error;
      
      // Transformar la respuesta para que sea más fácil de usar
      const members = (data || []).map(member => ({
        role: member.role,
        joined_at: member.joined_at,
        profile: member.profiles
      }));
      
      return members;
    } catch (error: any) {
      console.error('Error loading group members:', error);
      return [];
    }
  }, []);

  const getGroupMemberCount = useCallback(async (groupId: string) => {
    try {
      const { count, error } = await supabase
        .from('group_members')
        .select('*', { count: 'exact', head: true })
        .eq('group_id', groupId);

      if (error) throw error;
      return count || 0;
    } catch (error: any) {
      console.error('Error loading group member count:', error);
      return 0;
    }
  }, []);

  return {
    groups,
    currentGroup,
    loading,
    error,
    loadGroups,
    loadGroup,
    createGroup,
    joinGroup,
    leaveGroup,
    getGroupMembers,
    getGroupMemberCount,
  };
}