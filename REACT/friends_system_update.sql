-- =============================================
-- Sistema de Seguidos/Seguidores y Amigos
-- UniTasks - Actualización de Base de Datos
-- =============================================

-- Tabla para manejar las relaciones de seguimiento
CREATE TABLE IF NOT EXISTS follows (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    follower_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Evitar que un usuario se siga a sí mismo
    CONSTRAINT no_self_follow CHECK (follower_id != following_id),
    
    -- Evitar duplicados
    UNIQUE(follower_id, following_id)
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
CREATE INDEX IF NOT EXISTS idx_follows_created_at ON follows(created_at);

-- Vista para obtener amigos (seguimiento mutuo)
CREATE OR REPLACE VIEW friends AS
SELECT DISTINCT
    CASE 
        WHEN f1.follower_id < f1.following_id THEN f1.follower_id
        ELSE f1.following_id
    END as user1_id,
    CASE 
        WHEN f1.follower_id < f1.following_id THEN f1.following_id
        ELSE f1.follower_id
    END as user2_id,
    LEAST(f1.created_at, f2.created_at) as friendship_started
FROM follows f1
JOIN follows f2 ON f1.follower_id = f2.following_id 
    AND f1.following_id = f2.follower_id;

-- Función para obtener amigos de un usuario
CREATE OR REPLACE FUNCTION get_user_friends(user_uuid UUID)
RETURNS TABLE (
    friend_id UUID,
    username TEXT,
    avatar_url TEXT,
    friendship_started TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        CASE 
            WHEN f.user1_id = user_uuid THEN f.user2_id
            ELSE f.user1_id
        END as friend_id,
        p.username,
        p.avatar_url,
        f.friendship_started
    FROM friends f
    JOIN profiles p ON p.id = CASE 
        WHEN f.user1_id = user_uuid THEN f.user2_id
        ELSE f.user1_id
    END
    WHERE f.user1_id = user_uuid OR f.user2_id = user_uuid
    ORDER BY f.friendship_started DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para verificar si dos usuarios son amigos
CREATE OR REPLACE FUNCTION are_friends(user1_uuid UUID, user2_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM friends 
        WHERE (user1_id = user1_uuid AND user2_id = user2_uuid)
           OR (user1_id = user2_uuid AND user2_id = user1_uuid)
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para obtener estadísticas de seguimiento
CREATE OR REPLACE FUNCTION get_follow_stats(user_uuid UUID)
RETURNS TABLE (
    followers_count BIGINT,
    following_count BIGINT,
    friends_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM follows WHERE following_id = user_uuid) as followers_count,
        (SELECT COUNT(*) FROM follows WHERE follower_id = user_uuid) as following_count,
        (SELECT COUNT(*) FROM friends WHERE user1_id = user_uuid OR user2_id = user_uuid) as friends_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Actualizar tabla de notificaciones para incluir seguimientos
ALTER TABLE notifications 
ADD COLUMN IF NOT EXISTS follow_id UUID REFERENCES follows(id) ON DELETE CASCADE;

-- Trigger para crear notificación cuando alguien te sigue
CREATE OR REPLACE FUNCTION notify_new_follower()
RETURNS TRIGGER AS $$
BEGIN
    -- Solo crear notificación si no son amigos aún (para evitar spam)
    IF NOT are_friends(NEW.follower_id, NEW.following_id) THEN
        INSERT INTO notifications (
            user_id,
            type,
            title,
            message,
            follow_id,
            created_at
        ) VALUES (
            NEW.following_id,
            'follow',
            'Nuevo seguidor',
            (SELECT username FROM profiles WHERE id = NEW.follower_id) || ' comenzó a seguirte',
            NEW.id,
            NOW()
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para notificar cuando se conviertan en amigos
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
        INSERT INTO notifications (
            user_id,
            type,
            title,
            message,
            follow_id,
            created_at
        ) VALUES (
            NEW.following_id,
            'friend',
            'Nuevo amigo',
            username_text || ' y tú ahora son amigos',
            NEW.id,
            NOW()
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear triggers
DROP TRIGGER IF EXISTS trigger_notify_new_follower ON follows;
CREATE TRIGGER trigger_notify_new_follower
    AFTER INSERT ON follows
    FOR EACH ROW
    EXECUTE FUNCTION notify_new_follower();

DROP TRIGGER IF EXISTS trigger_notify_new_friendship ON follows;
CREATE TRIGGER trigger_notify_new_friendship
    AFTER INSERT ON follows
    FOR EACH ROW
    EXECUTE FUNCTION notify_new_friendship();

-- Políticas RLS (Row Level Security)
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Política para ver follows: puedes ver tus propios follows y los de otros
CREATE POLICY "Users can view follows" ON follows
    FOR SELECT USING (true);

-- Política para insertar follows: solo puedes seguir a otros (no a ti mismo)
CREATE POLICY "Users can follow others" ON follows
    FOR INSERT WITH CHECK (
        auth.uid() = follower_id AND 
        auth.uid() != following_id
    );

-- Política para eliminar follows: solo puedes dejar de seguir tus propios follows
CREATE POLICY "Users can unfollow" ON follows
    FOR DELETE USING (auth.uid() = follower_id);

-- Comentarios para documentación
COMMENT ON TABLE follows IS 'Tabla para manejar relaciones de seguimiento entre usuarios';
COMMENT ON VIEW friends IS 'Vista que muestra relaciones de amistad (seguimiento mutuo)';
COMMENT ON FUNCTION get_user_friends(UUID) IS 'Obtiene la lista de amigos de un usuario';
COMMENT ON FUNCTION are_friends(UUID, UUID) IS 'Verifica si dos usuarios son amigos';
COMMENT ON FUNCTION get_follow_stats(UUID) IS 'Obtiene estadísticas de seguimiento de un usuario';