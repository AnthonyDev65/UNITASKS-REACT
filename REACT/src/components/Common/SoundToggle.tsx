import React, { useState, useEffect } from 'react';
import { useNotificationSound } from '@/hooks/useNotificationSound';

export const SoundToggle: React.FC = () => {
  const { toggleSound, loadSoundPreference, playNotificationSound, isEnabled } = useNotificationSound();
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const enabled = loadSoundPreference();
    setSoundEnabled(enabled);
  }, [loadSoundPreference]);

  const handleToggle = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    toggleSound(newState);
    
    // Reproducir sonido de prueba si se habilita
    if (newState) {
      setTimeout(() => {
        playNotificationSound();
      }, 100);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`sound-toggle-btn ${soundEnabled ? 'enabled' : 'disabled'}`}
      title={soundEnabled ? 'Desactivar sonidos' : 'Activar sonidos'}
    >
      <i className={soundEnabled ? 'ri-volume-up-line' : 'ri-volume-mute-line'}></i>
    </button>
  );
};