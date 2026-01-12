-- =============================================
-- Arreglar Restricción de Notificaciones
-- =============================================

-- Ver la restricción actual
SELECT conname, consrc 
FROM pg_constraint 
WHERE conrelid = 'notifications'::regclass 
AND contype = 'c';

-- Eliminar la restricción existente si existe
ALTER TABLE notifications DROP CONSTRAINT IF EXISTS notifications_type_check;

-- Crear nueva restricción que incluya 'friend'
ALTER TABLE notifications 
ADD CONSTRAINT notifications_type_check 
CHECK (type IN ('like', 'comment', 'follow', 'friend', 'group_invite'));

-- Alternativamente, si prefieres no usar 'friend', 
-- puedes actualizar los triggers para usar 'follow' para amistades:

-- Opción 1: Permitir 'friend' (recomendado)
-- Ya se hizo arriba

-- Opción 2: Cambiar triggers para usar 'follow' en lugar de 'friend'
-- (Descomenta las siguientes líneas si prefieres esta opción)

/*
-- Actualizar función de notificación de nueva amistad
CREATE OR REPLACE FUNCTION notify_new_friendship()
RETURNS TRIGGER AS $$
DECLARE
    other_user_id UUID;
    username_text TEXT;
BEGIN
    -- Verificar si ahora son amigos mutuos
    IF are_friends(NEW.follower_id, NEW.following_id) THEN
        -- Obtener información del usuario que siguió de vuelta
        SELECT username INTO username_text 
        FROM profiles 
        WHERE id = NEW.follower_id;
        
        -- Notificar al usuario original que ahora son amigos
        -- Usar 'follow' en lugar de 'friend'
        INSERT INTO notifications (
            user_id,
            type,
            title,
            message,
            follow_id,
            created_at
        ) VALUES (
            NEW.following_id,
            'follow',  -- Cambiar de 'friend' a 'follow'
            'Nuevo amigo',
            username_text || ' y tú ahora son amigos',
            NEW.id,
            NOW()
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
*/