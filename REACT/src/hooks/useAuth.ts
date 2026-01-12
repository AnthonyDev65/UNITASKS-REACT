import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/services/supabase';
import { Profile } from '@/types';
import toast from 'react-hot-toast';

let authInitialized = false;

export function useAuth() {
  const { user, profile, loading, error, setUser, setProfile, setLoading, setError } = useAuthStore();

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (!error && data) {
        setProfile(data);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    }
  };

  // Inicialización - solo una vez
  useEffect(() => {
    if (authInitialized) return;
    authInitialized = true;
    
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          setUser(session.user);
          await loadProfile(session.user.id);
        }
      } catch (err) {
        console.error('Error initializing auth:', err);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Listener para cambios de auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);
        
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        setUser(data.user);
        await loadProfile(data.user.id);
        toast.success('¡Bienvenido de vuelta!');
        setLoading(false);
        return data;
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setLoading(false);
      const errorMessage = err.message === 'Invalid login credentials' 
        ? 'Credenciales inválidas' 
        : err.message || 'Error al iniciar sesión';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  }, []);

  const signup = useCallback(async (email: string, password: string, username: string) => {
    setLoading(true);
    setError(null);
    
    try {
      // Verificar si el username ya existe
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username)
        .maybeSingle();

      if (existingProfile) {
        throw new Error('El nombre de usuario ya está en uso');
      }

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('No se pudo crear el usuario');

      // Crear perfil
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          username,
          created_at: new Date().toISOString(),
        });

      if (profileError) throw profileError;

      setUser(authData.user);
      await loadProfile(authData.user.id);
      toast.success('¡Cuenta creada exitosamente!');
      setLoading(false);
      return authData;
    } catch (err: any) {
      console.error('Signup error:', err);
      setLoading(false);
      const errorMessage = err.message || 'Error al crear la cuenta';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      toast.success('Sesión cerrada');
    } catch (err: any) {
      console.error('Logout error:', err);
      toast.error('Error al cerrar sesión');
    }
  }, []);

  const updateProfile = useCallback(async (updates: Partial<Profile>) => {
    if (!user) throw new Error('No hay usuario autenticado');
    
    setLoading(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      if (profile) {
        setProfile({ ...profile, ...updates });
      }
      
      toast.success('Perfil actualizado');
    } catch (err: any) {
      const errorMessage = err.message || 'Error al actualizar el perfil';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, profile]);

  return {
    user,
    profile,
    loading,
    error,
    login,
    signup,
    logout,
    updateProfile,
  };
}