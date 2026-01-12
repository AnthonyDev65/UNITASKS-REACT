import React, { useState, useEffect } from 'react';
import { useFriends } from '@/hooks/useFriends';
import { useAuth } from '@/hooks/useAuth';
import { FollowRelationship } from '@/types';

interface FollowButtonProps {
  targetUserId: string;
  targetUsername: string;
  onRelationshipChange?: (relationship: FollowRelationship) => void;
}

export const FollowButton: React.FC<FollowButtonProps> = ({ 
  targetUserId, 
  targetUsername,
  onRelationshipChange 
}) => {
  const [relationship, setRelationship] = useState<FollowRelationship>({
    is_following: false,
    is_followed_by: false,
    are_friends: false
  });
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const { getRelationship, followUser, unfollowUser } = useFriends();

  // Cargar relación inicial
  useEffect(() => {
    if (user && targetUserId && user.id !== targetUserId) {
      loadRelationship();
    }
  }, [user, targetUserId]);

  const loadRelationship = async () => {
    try {
      const rel = await getRelationship(targetUserId);
      setRelationship(rel);
      onRelationshipChange?.(rel);
    } catch (error) {
      console.error('Error loading relationship:', error);
    }
  };

  const handleFollow = async () => {
    if (!user || loading) return;

    setLoading(true);
    try {
      if (relationship.is_following) {
        await unfollowUser(targetUserId);
        const newRel = { ...relationship, is_following: false, are_friends: false };
        setRelationship(newRel);
        onRelationshipChange?.(newRel);
      } else {
        await followUser(targetUserId);
        const newRel = { 
          ...relationship, 
          is_following: true, 
          are_friends: relationship.is_followed_by 
        };
        setRelationship(newRel);
        onRelationshipChange?.(newRel);
      }
    } catch (error) {
      // Error ya manejado en el hook
    } finally {
      setLoading(false);
    }
  };

  // No mostrar botón si es el mismo usuario
  if (!user || user.id === targetUserId) {
    return null;
  }

  const getButtonContent = () => {
    if (loading) {
      return (
        <>
          <i className="ri-loader-4-line animate-spin"></i>
          <span>Cargando...</span>
        </>
      );
    }

    if (relationship.are_friends) {
      return (
        <>
          <i className="ri-user-heart-fill"></i>
          <span>Amigos</span>
        </>
      );
    }

    if (relationship.is_following) {
      return (
        <>
          <i className="ri-user-unfollow-line"></i>
          <span>Siguiendo</span>
        </>
      );
    }

    return (
      <>
        <i className="ri-user-add-line"></i>
        <span>Seguir</span>
      </>
    );
  };

  const getButtonClass = () => {
    if (relationship.are_friends) {
      return 'btn-friends';
    }
    
    if (relationship.is_following) {
      return 'btn-following';
    }
    
    return 'btn-primary';
  };

  return (
    <button
      className={`follow-btn ${getButtonClass()}`}
      onClick={handleFollow}
      disabled={loading}
      title={
        relationship.are_friends 
          ? `Tú y ${targetUsername} son amigos`
          : relationship.is_following 
            ? `Dejar de seguir a ${targetUsername}`
            : `Seguir a ${targetUsername}`
      }
    >
      {getButtonContent()}
    </button>
  );
};