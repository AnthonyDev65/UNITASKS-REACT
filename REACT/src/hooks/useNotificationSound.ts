import { useCallback, useRef } from 'react';

export function useNotificationSound() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const isEnabledRef = useRef(true);

  // Inicializar AudioContext
  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (error) {
        console.warn('AudioContext not supported:', error);
      }
    }
  }, []);

  // Generar sonido de notificación usando Web Audio API
  const generateNotificationSound = useCallback(() => {
    if (!audioContextRef.current || !isEnabledRef.current) return;

    try {
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Conectar nodos
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Configurar sonido (tono agradable)
      oscillator.frequency.setValueAtTime(800, ctx.currentTime); // Frecuencia inicial
      oscillator.frequency.setValueAtTime(600, ctx.currentTime + 0.1); // Bajar tono
      
      // Configurar volumen con fade out
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      // Reproducir sonido
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.3);
    } catch (error) {
      console.warn('Error playing notification sound:', error);
    }
  }, []);

  // Reproducir sonido de notificación
  const playNotificationSound = useCallback(() => {
    if (!isEnabledRef.current) return;

    initAudioContext();
    
    // Pequeño delay para asegurar que el contexto esté listo
    setTimeout(() => {
      generateNotificationSound();
    }, 10);
  }, [initAudioContext, generateNotificationSound]);

  // Habilitar/deshabilitar sonidos
  const toggleSound = useCallback((enabled: boolean) => {
    isEnabledRef.current = enabled;
    // Guardar preferencia en localStorage
    localStorage.setItem('notificationSoundEnabled', enabled.toString());
  }, []);

  // Cargar preferencia de sonido desde localStorage
  const loadSoundPreference = useCallback(() => {
    const saved = localStorage.getItem('notificationSoundEnabled');
    if (saved !== null) {
      isEnabledRef.current = saved === 'true';
    }
    return isEnabledRef.current;
  }, []);

  // Reproducir sonido de mensaje/like (más suave)
  const playMessageSound = useCallback(() => {
    if (!isEnabledRef.current) return;

    initAudioContext();
    
    setTimeout(() => {
      if (!audioContextRef.current) return;

      try {
        const ctx = audioContextRef.current;
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        // Sonido más suave para likes/comentarios
        oscillator.frequency.setValueAtTime(500, ctx.currentTime);
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.15);
      } catch (error) {
        console.warn('Error playing message sound:', error);
      }
    }, 10);
  }, [initAudioContext]);

  // Reproducir sonido de nuevo amigo (más alegre)
  const playFriendSound = useCallback(() => {
    if (!isEnabledRef.current) return;

    initAudioContext();
    
    setTimeout(() => {
      if (!audioContextRef.current) return;

      try {
        const ctx = audioContextRef.current;
        
        // Crear una secuencia de tonos para sonido más alegre
        const frequencies = [523, 659, 784]; // Do, Mi, Sol
        
        frequencies.forEach((freq, index) => {
          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();

          oscillator.connect(gainNode);
          gainNode.connect(ctx.destination);

          const startTime = ctx.currentTime + (index * 0.1);
          oscillator.frequency.setValueAtTime(freq, startTime);
          gainNode.gain.setValueAtTime(0.08, startTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);

          oscillator.start(startTime);
          oscillator.stop(startTime + 0.2);
        });
      } catch (error) {
        console.warn('Error playing friend sound:', error);
      }
    }, 10);
  }, [initAudioContext]);

  return {
    playNotificationSound,
    playMessageSound,
    playFriendSound,
    toggleSound,
    loadSoundPreference,
    isEnabled: () => isEnabledRef.current,
  };
}