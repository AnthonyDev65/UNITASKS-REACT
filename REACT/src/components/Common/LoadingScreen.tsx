import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete?: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [currentWord, setCurrentWord] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const words = [
    'Conectando...',
    'Cargando grupos...',
    'Sincronizando...',
    '¡Listo!',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => {
        if (prev < words.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setIsVisible(false);
            onComplete?.();
          }, 500);
          return prev;
        }
      });
    }, 800);

    return () => clearInterval(interval);
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-[var(--bg-primary)] flex items-center justify-center z-50">
      <div className="text-center">
        {/* Logo */}
        <div className="w-16 h-16 bg-gradient-to-br from-[var(--accent-blue)] to-[var(--accent-purple)] rounded-2xl flex items-center justify-center mb-6 mx-auto">
          <i className="ri-graduation-cap-line text-3xl text-white" />
        </div>
        
        {/* Title */}
        <h1 className="text-4xl font-bold text-[var(--text-primary)] font-baloo mb-2">
          Unitasks
        </h1>
        <p className="text-[var(--text-muted)] mb-8">
          Plataforma de colaboración universitaria
        </p>
        
        {/* Loading Animation */}
        <div className="mb-4">
          <div className="w-8 h-8 border-2 border-[var(--border-primary)] border-t-[var(--accent-primary)] rounded-full animate-spin mx-auto" />
        </div>
        
        {/* Loading Text */}
        <p className="text-[var(--text-secondary)] font-medium animate-pulse">
          {words[currentWord]}
        </p>
      </div>
    </div>
  );
};