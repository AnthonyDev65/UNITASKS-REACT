import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { AuthForm } from '@/components/Auth/AuthForm';

export const LoginPage: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  // Si hay usuario, no mostrar nada mientras redirige
  if (user) {
    return null;
  }

  return <AuthForm />;
};