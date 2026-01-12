import React from 'react';
import { AvatarProps } from '@/types';

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = '',
  size = 'md',
  initials = '',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'avatar-sm',
    md: 'avatar',
    lg: 'avatar-lg',
  };

  const classes = `${sizeClasses[size]} ${className}`;

  if (src) {
    return (
      <div className={classes}>
        <img 
          src={src} 
          alt={alt} 
          className="w-full h-full object-cover rounded-full"
        />
      </div>
    );
  }

  return (
    <div className={classes}>
      <span className={`font-semibold ${size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-sm' : 'text-base'}`}>
        {initials}
      </span>
    </div>
  );
};